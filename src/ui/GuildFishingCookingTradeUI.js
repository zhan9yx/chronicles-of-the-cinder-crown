/* ============================================================================
 * 《烬冠之门》Chronicles of the Cinder Crown — V19 Low-Density Voxel Counter UI
 * src/ui/GuildFishingCookingTradeUI.js
 * 1. 【灰星冒险者公会前台】四栏聚焦业务柜台（悬赏契约/八阶铭牌晋升/魔石兑现/真眼圣遗物鉴定）
 * 2. 【河畔无框 3D 垂钓手账】尺寸品质大字报 + 极简三项渔获属性 (FishingMinigameOverlay)
 * 3. 【野外篝火 vs 室内三脚铁锅双栏料理台】左侧 56x56 体素食谱格 + 右侧 76x76 详情与折叠手记
 * 4. 【面对面实体商贩三区柜台】商贩货架 + 物品检视 + 我的行囊（隐藏好感度自然台词与熟客留货）
 * 5. 【五阶词缀、套装共鸣与架势破防渲染器 + 三维微体素等轴测图标全量桥接器】
 * 严守零 Emoji、零高斯模糊、零带空格中圆点、零手写 polygon 多边形拼贴准则
 * ============================================================================ */

import * as THREE from 'three';
import * as FC_SYS from '../systems/FishingAndCookingSystem.js';
import { t, resolveTerm } from '../i18n/index.js';
import {
  BAKED_OIL_ICON_META,
  BAKED_OIL_PORTRAITS,
  BAKED_OIL_SKILL_ICONS
} from './BakedFantasyArtAtlases.js';
import { renderPolychromeUiIcon } from './PolychromeIconLibrary.js';
import { renderPortraitImgHtml } from './CartographicAtlasAndPortraits.js';
import {
  renderVoxelIconImgHtml,
  getVoxelIconDataUrl,
  resolveItemOrDishToVoxelIconId
} from './VoxelIsometricIconRenderer.js';
import {
  AdventurersGuildSystem,
  BALTO_GOURMET_BUYBACK_TABLE,
  COMMISSION_CATEGORIES,
  GUILD_EXPEDITION_ROUTES,
  GUILD_MERCENARY_ROSTER,
  GUILD_MONSTER_CORE_EXCHANGE_TABLE,
  GUILD_NPCS,
  GUILD_RANKS,
  GUILD_RANK_ORDER,
  GUILD_SECRET_RECIPES,
  HOSTILE_DARK_TERRITORIES_CATALOG,
  HOSTILE_STRONGHOLD_PURIFICATION_COMMISSIONS,
  ISEKAI_GUILD_COMMISSIONS,
  NEUTRAL_ENCLAVE_DIPLOMATIC_COMMISSIONS,
  PROMOTION_TRIALS,
  SIX_NEUTRAL_ENCLAVES_LORE_CATALOG,
  exchangeMonsterCoresAtGuild,
  guildCrystalAppraise
} from '../systems/AdventurersGuildSystem.js';
import {
  BANQUET_COURSE_ROLES,
  CHEF_MASTERY_TITLES,
  COMPANION_FAVORITE_DISHES,
  COOKING_INGREDIENTS,
  COOKING_INGREDIENT_LIST,
  COOKING_TECHNIQUES,
  COOKING_UTENSILS,
  COOKING_UTENSIL_LIST,
  CULINARY_RECIPES,
  CookingSystemV10,
  DUNGEON_MESHI_RECIPES,
  DUNGEON_MESHI_RECIPES_BY_ID,
  FISH_BY_ID,
  FISH_ENCYCLOPEDIA,
  FISHING_BAIT_LIST,
  FISHING_SPOTS,
  FISHING_STATES,
  MONSTER_CULINARY_INGREDIENTS,
  MONSTER_CULINARY_INGREDIENT_LIST,
  OAK_CASK_BEVERAGE_CATALOG,
  brewBeverageInCask,
  normalizeCookingUtensilId,
  preprocessMonsterIngredient,
  resolveRecipePreferredUtensil,
  resolveTablewareDefinition
} from '../systems/FishingAndCookingSystem.js';
import {
  NINE_POLITY_CULINARY_TERROIRS,
  TABLESIDE_PET_MORSEL_PROFILES,
  TABLEWARE_VESSELS_24_CATALOG,
  TABLEWARE_VESSELS_24_LIST,
  TabletopDiningPlatingDirector3D,
  V19_EXPANDED_FOOD_AND_DRINK_399,
  V19_FOOD_AND_DRINK_BY_ID,
  curateRegionalVenueMenu399,
  resolveFoodOrDrinkEntry,
  shareTabletopMorselWithCompanionPet
} from '../systems/TablewareAndDiningPlating3D.js';
import {
  PHYSICAL_ANVIL_PROXIMITY_MAX_METERS,
  SMELTED_INGOT_AND_CASTING_PROFILES_16,
  V19_ANTI_INFLATION_CAPS,
  WEAPON_FAMILIES_12,
  enhanceWeaponAtPhysicalAnvil,
  forgeWeaponOrHardwareFromSmeltedIngotAtAnvil,
  listAllRegisteredWeaponBlueprintsV19,
  recomputeBoundedWeaponTotalBonusesV19
} from '../world/expansions/WeaponryAndForge12Classes.js';
import {
  queryItemDiegeticAcquisitionGuide
} from '../rules/ItemReachabilityGraphAuditor.js';
import {
  ALCHEMY_68_RECIPES_CATALOG,
  ALCHEMY_BASE_SOLVENTS,
  ALCHEMY_FACILITY_TYPES,
  ALCHEMY_RECIPES_BY_ID,
  AlchemyAndDyeDistilleryDirector3D,
  CRAFTABLE_GARMENT_DYES_36,
  FURNACE_THERMAL_ZONES,
  MAX_FACILITY_INTERACTION_DISTANCE_M,
  MEDICAL_AND_EXPLORATION_POTIONS_20,
  METALLURGY_CASTINGS_BY_ID,
  METALLURGY_CASTING_16_CATALOG,
  METALLURGY_FACILITY_TYPES,
  MINERAL_VEINS_24_CATALOG,
  MetallurgySmeltingDirector3D,
  REAGENT_ACQUISITION_LEDGER,
  TACTICAL_OILS_AND_SAPPER_TOOLS_12,
  resolveCraftableGarmentDye
} from '../systems/MiningMetallurgyAndAlchemy3D.js';
import {
  CROP_CATALOG,
  FARMING_MAX_INTERACTION_DISTANCE_M,
  FarmingAndHusbandrySystem,
  LIVESTOCK_CATALOG
} from '../systems/FarmingAndHusbandry3D.js';
import {
  ISEKAI_MONSTER_CORES_CATALOG,
  ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
  ISEKAI_UNAPPRAISED_RELICS_CATALOG,
  appraiseMysteryItem,
  computeEffectiveAppraisalBonus
} from '../rules/ProgressionLootAndMerchants.js';
import {
  CARAVAN_CONTRACT_LIST,
  GLOBAL_REGIONAL_TRADE_SYSTEM,
  REGIONAL_MARKET_LIST,
  TRADE_COMMODITIES_CATALOG
} from '../systems/RegionalTradeAndCaravans.js';
import {
  CANONICAL_WORLD_PHYSICAL_MERCHANTS,
  FIELD_UTILITY_AND_FACTION_PROPS_CATALOG,
  FIELD_UTILITY_AND_FACTION_PROPS_LIST,
  GLOBAL_SWORD_COAST_TRADE_SYSTEM,
  ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG,
  ON_SITE_COUNTER_COMMERCE_GOODS_LIST,
  PHYSICAL_MERCHANT_ARCHETYPES,
  SIX_NEUTRAL_ENCLAVE_MARKETS,
  WAYSTATION_TRANSPORT_BEAST_OFFERS,
  applyFieldUtilityPropEffect,
  executeTransportBeastHireOrPurchase,
  verifyOnSiteMerchantInteraction
} from '../systems/SwordCoastTradeAndCaravanSystem.js';
import {
  AFFIX_RARITY_TIERS_V10,
  ALCHEMY_RECIPES_V10,
  CRAFTING_MATERIALS_V10,
  DIFFICULTY_MODES,
  EQUIPMENT_SET_BONUSES_V10,
  RUNESTONE_RECIPES_V10
} from '../rules/CombatMathAndAffixLootV10.js';
import {
  UNRESOLVED_ITEM_PREFIX,
  toDisplayItem,
  toDisplayItemList,
  formatShortDisplayNameZh,
  resolveAuthoritativeBalanceGp,
  buildPurchaseMealCommand,
  submitPurchaseMealIntent,
  consumeProductionResult,
  submitAuctionSettlementIntent
} from './adapters/index.js';

const EMOJI_STRIP_RE =
  /\p{Extended_Pictographic}|\p{Emoji_Presentation}|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu;

export function sanitizeNoEmoji(text) {
  if (text === null || text === undefined) return '';
  return String(text).replace(EMOJI_STRIP_RE, '');
}

const NON_NAME_DOT_LEFT_SUFFIX_RE =
  /(?:峡谷|裂隙|迷宫|酒馆|总堂|分堂|商行|行会|领主|刺客王|剑姬|伯爵|魔导师|祭司长|游侠王|督军|构装体|骑士|女王|魔神|死神|巨龙|巨像|神机|主脑|推演|阶段|秘谱|风物|阶)$/;

export function sanitizeDiegeticProse(text) {
  const raw = sanitizeNoEmoji(text);
  if (!raw) return '';
  let out = raw;
  out = out.replace(/\s+\u00b7\s+/g, '，').replace(/\s+\u00b7|\u00b7\s+/g, '，');
  out = out.replace(/([^\s\u00b7，。；：、]+)(?:\u00b7([^\s\u00b7，。；：、]+)){2,}/g, (match) =>
    match.split('\u00b7').join('、')
  );
  out = out.replace(/([\u4e00-\u9fa5A-Za-z0-9]{2,14})\u00b7([\u4e00-\u9fa5A-Za-z0-9]{2,14})/g, (full, left, right) => {
    const isLikelyPersonName =
      /^[\u4e00-\u9fa5]{2,5}$/.test(left) &&
      /^[\u4e00-\u9fa5]{2,5}$/.test(right) &&
      !NON_NAME_DOT_LEFT_SUFFIX_RE.test(left);
    if (isLikelyPersonName) return full;
    if (/(?:领主|刺客王|剑姬|伯爵|魔导师|祭司长|游侠王|督军|构装体|骑士|女王|魔神|死神|巨龙|巨像|神机|主脑)$/.test(left)) {
      return `${left}「${right}」`;
    }
    return `${left}（${right}）`;
  });
  return out;
}

export function stripBookQuotes(title) {
  return sanitizeDiegeticProse(title).replace(/^[《「【\s]+|[》」】\s]+$/g, '');
}

function esc(val) {
  return sanitizeDiegeticProse(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return n < lo ? lo : n > hi ? hi : n;
}

/**
 * Counts Chinese characters in a string and trims prose cleanly to <= maxZhChars
 * at natural clause boundaries so card descriptions never turn into essays.
 */
export function trimConciseGameDescZh(rawText, maxZhChars = 25, fallbackZh = '做工扎实的旅途常备物。') {
  const cap = clamp(Math.min(25, Number(maxZhChars) || 25), 8, 25);
  const cleaned = sanitizeDiegeticProse(stripBookQuotes(rawText || fallbackZh))
    .replace(/好感(?:度)?\s*[:：]?\s*[+\-]?\d+(?:\.\d+)?%?/g, '')
    .replace(/亲密(?:度)?\s*[:：]?\s*[+\-]?\d+(?:\.\d+)?%?/g, '')
    .replace(/信赖(?:值|度)?\s*[:：]?\s*[+\-]?\d+(?:\.\d+)?%?/g, '')
    .replace(/[()（）【】「」《》]/g, '')
    .replace(/\s+/g, '');
  if (!cleaned) return fallbackZh.slice(0, cap - 1) + '。';
  const firstSentence = (cleaned.split(/[。！？；]/)[0] || cleaned).replace(/[，、：]+$/, '');
  if (firstSentence.length <= cap - 1) {
    return firstSentence + '。';
  }
  const clauses = firstSentence.split(/[，、：]/).filter(Boolean);
  let acc = '';
  for (const cl of clauses) {
    const next = acc ? `${acc}，${cl}` : cl;
    if (next.length <= cap - 1) {
      acc = next;
    } else {
      break;
    }
  }
  if (acc && acc.length >= 6) {
    return acc.replace(/[，、：]+$/, '') + '。';
  }
  return firstSentence.slice(0, cap - 1).replace(/[，、：]+$/, '') + '。';
}

export function resolveItemFullAcquisitionGuideZh(itemId, fallbackZh = '可在城镇对口店铺与工坊实地获取') {
  const raw = itemId ? queryItemDiegeticAcquisitionGuide(String(itemId)) : '';
  return sanitizeDiegeticProse(raw || fallbackZh).trim();
}

export function formatConciseAcquisitionHintZh(itemId, maxChars = 24) {
  const full = resolveItemFullAcquisitionGuideZh(itemId);
  const cap = clamp(Number(maxChars) || 24, 12, 27);
  const compact = full.replace(/[()（）【】「」《》\s]/g, '');
  if (compact.length <= cap) return compact;
  const firstClause = compact.split(/[，。；]/)[0] || compact;
  if (firstClause.length >= 8 && firstClause.length <= cap) return firstClause;
  return compact.slice(0, cap);
}

export function renderAcquisitionGuideHintHtml(itemId) {
  if (!itemId) return '';
  const full = resolveItemFullAcquisitionGuideZh(itemId);
  const concise = formatConciseAcquisitionHintZh(itemId, 24);
  return `<div class="v19-acq-hint-line" data-acquisition-hint="${esc(String(itemId))}" title="${esc(full)}">${esc(concise)}</div>`;
}

export function trimShortTileNameZh(rawName, maxChars = 6) {
  return formatShortDisplayNameZh(rawName, maxChars);
}

/* ============================================================================
 * V19 100% 3D ISOMETRIC MICRO-VOXEL DOMAIN ICON RESOLVER
 * Maps every dish, raw/monster ingredient, merchant ware, barter good,
 * F~SSS nameplate, monster mana-stone, balance scale, and mystery relic
 * directly to a 3D isometric micro-voxel PNG DataURL (`data:image/png;base64,...`).
 * ============================================================================ */

const DOMAIN_EXACT_VOXEL_OVERRIDES = Object.freeze({
  barter_pure_spring_water_cask: 'furn_oak_ale_barrel',
  barter_fertile_forest_humus_sack: 'item_warmstone_fertilizer',
  good_underdark_myconid_healing_moss: 'ing_moonpetal_healing_herb',
  good_underdark_glowspore_lantern_cap: 'ing_walking_mushroom',
  good_daily_deep_blindfish_jerky: 'furn_drying_meat_fish_rack',
  good_daily_freshwater_canteen: 'item_potion_sapphire_blue',
  good_daily_hot_mutton_soup: 'food_barometz_lamb_chop',
  good_daily_amber_mug_ale: 'food_oak_ale_tankard',
  good_daily_salt_hardtack: 'food_layered_wheat_sandwich',
  good_daily_inn_bunk_voucher: 'furn_cozy_wooden_bed',
  good_daily_rye_bread: 'food_artisan_crusty_bread_loaf',
  good_daily_fresh_carrots_bundle: 'ing_muddy_carrot_bunch',
  good_daily_farm_eggs_basket: 'ing_wicker_egg_basket',
  good_daily_raw_fleece_bundle: 'pet_fluffy_sheep',
  tool_empty_alchemist_vials: 'item_potion_emerald_green',
  tool_herbal_poultice_bandage: 'item_linen_bandage_roll',
  tool_marsh_antidote_draught: 'item_potion_emerald_green',
  tool_dried_harbor_lemons: 'ing_golden_sun_apple',
  tool_ashwood_fishing_rod: 'tool_bamboo_fishing_rod',
  tool_tarred_casting_net: 'tool_bug_catching_net',
  tool_oak_hull_patch_planks: 'furn_wooden_crate_cargo',
  tool_pine_resin_torch: 'tool_torch_lit',
  tool_hemp_climbing_rope: 'tool_grappling_hook_rope',
  tool_curio_brass_pocket_sundial: 'tool_brass_compass',
  monster_core_f_cracked_slime_shard: 'ing_slime_jelly_core',
  monster_core_e_spore_shroom_stone: 'item_hexagram_mana_core',
  monster_core_d_crimson_fang_core: 'item_hexagram_mana_core',
  monster_core_c_living_armor_soulstone: 'item_hexagram_mana_core',
  monster_core_b_cockatrice_petrify_gem: 'item_hexagram_mana_core',
  monster_core_a_mimic_spatial_heart: 'item_hexagram_mana_core',
  monster_core_s_dullahan_nether_core: 'item_hexagram_mana_core',
  monster_core_sss_flame_dragon_heart: 'item_hexagram_mana_core',
  cast_iron_pot: 'furn_cooking_iron_hearth',
  charcoal_grill: 'hud_campfire_rest',
  stone_oven: 'furn_stone_hearth_fireplace',
  copper_skillet: 'food_living_armor_garlic_stirfry',
  town_general_storekeeper: 'furn_oak_shop_counter',
  smithy_hearth_blacksmith: 'furn_blacksmith_iron_anvil',
  apothecary_alchemist: 'furn_alchemy_distiller_table',
  riverside_tavern_keeper: 'food_oak_ale_tankard',
  harbor_fishmonger_shipwright: 'tool_bamboo_fishing_rod',
  highway_donkey_peddler: 'hud_backpack_knapsack',
  cross_polity_caravan_leader: 'furn_caravan_covered_wagon',
  underdark_scavenger_myconid_envoy: 'ing_walking_mushroom',
  rural_farmer_shepherd: 'ing_muddy_carrot_bunch',
  // 24 Tableware Vessels & aliases
  vessel_blue_white_soup_bowl: 'food_orc_miso_dungeon_ramen',
  vessel_walnut_charcuterie_board: 'food_aged_cheese_platter',
  vessel_cast_iron_sizzle_skillet: 'food_roast_red_dragon_steak',
  vessel_copper_charcoal_hotpot: 'food_scorpion_mushroom_hotpot',
  vessel_bamboo_double_steamer: 'food_hippogriff_dumpling_broth',
  vessel_earthenware_casserole: 'food_abyssal_eel_claypot_rice',
  vessel_gilded_porcelain_dinner_plate: 'food_griffon_marbled_sirloin',
  vessel_hinoki_sashimi_boat: 'food_salmon_sashimi_platter',
  vessel_three_tier_silver_dessert_stand: 'food_almiraj_caramel_pudding',
  vessel_lotus_leaf_bamboo_basket: 'food_man_eating_plant_tart',
  vessel_granite_bibimbap_stone_bowl: 'food_kabayaki_eel_rice_don',
  vessel_bronze_footed_compote: 'ing_purple_grape_cluster',
  vessel_wicker_bread_basket: 'food_artisan_crusty_bread_loaf',
  vessel_oak_salad_bowl_with_spoon: 'food_golem_garden_herb_salad',
  vessel_iron_hooped_oak_tankard: 'food_oak_ale_tankard',
  vessel_chased_silver_wine_goblet: 'food_chilled_slime_nectar_goblet',
  vessel_crystal_champagne_flute: 'food_chilled_slime_nectar_goblet',
  vessel_red_clay_sealed_wine_jar_and_bowl: 'furn_oak_ale_barrel',
  vessel_swan_neck_glass_decanter: 'item_potion_ruby_red',
  vessel_dwarven_twin_ear_pewter_cup: 'food_oak_ale_tankard',
  vessel_steppe_oxhorn_kumis_horn: 'food_oak_ale_tankard',
  vessel_celadon_sake_flask_and_cups: 'ing_ceramic_milk_jug',
  vessel_zisha_teapot_and_twin_cups: 'ing_ceramic_milk_jug',
  vessel_sailor_brass_hip_flask: 'item_potion_sapphire_blue',
  silver_stemmed_goblet: 'food_chilled_slime_nectar_goblet',
  crystal_claret_goblet: 'food_chilled_slime_nectar_goblet',
  oak_iron_ale_tankard: 'food_oak_ale_tankard',
  // 16 Metallurgy Castings, Ores, Fuels & Fluxes
  ingot_tin_pewter: 'item_guild_plaque_f',
  ingot_red_copper: 'item_guild_plaque_e',
  ingot_tin_bronze: 'item_guild_plaque_e',
  ingot_naval_brass: 'item_guild_plaque_c',
  ingot_sterling_silver: 'item_guild_plaque_d',
  ingot_fine_gold: 'item_guild_plaque_c',
  ingot_cast_pig_iron: 'item_guild_plaque_f',
  ingot_folded_fine_steel: 'item_guild_plaque_b',
  ingot_damascus_pattern_steel: 'item_guild_plaque_s',
  ingot_deepwell_mithril_alloy: 'item_guild_plaque_a',
  ingot_mantle_orichalcum: 'item_guild_plaque_sss',
  blank_fine_steel_sword: 'wpn_longsword',
  hardware_bronze_ship_rivets: 'ship_iron_anchor',
  hardware_forged_horseshoes: 'pet_armored_warhorse',
  blank_silver_gilded_tableware: 'food_chilled_slime_nectar_goblet',
  glass_clear_apothecary_vials: 'item_potion_sapphire_blue',
  empty_glass_vial: 'item_potion_sapphire_blue',
  ceramic_dye_jar: 'tool_alchemy_mortar_pestle',
  fuel_charcoal: 'hud_campfire_rest',
  fuel_anthracite_coal: 'furn_stone_hearth_fireplace',
  fuel_mana_ember_core: 'item_hexagram_mana_core',
  flux_limestone_chunk: 'tool_whetstone_block',
  flux_borax_crystal: 'hud_spell_ice_crystal',
  solvent_mountain_spring_water: 'item_potion_sapphire_blue',
  solvent_distilled_grain_spirit: 'food_chilled_slime_nectar_goblet',
  solvent_linseed_oil: 'ing_amber_honey_jar',
  solvent_beeswax_salve_base: 'ing_amber_honey_jar',
  // Royal Auction Lots, Oak Cask Vintages & Homestead Tasks
  lot_royal_sunspire_velvet_gown: 'arm_archmage_robe',
  lot_antique_starwood_concert_lute: 'wpn_lute_instrument',
  lot_uncharted_pelagic_astrolabe_crown: 'hud_astrolabe_deduction',
  lot_royal_avenue_corner_shop_deed: 'item_wax_sealed_scroll',
  vintage_cabernet_sauvignon_dry_red: 'food_chilled_slime_nectar_goblet',
  vintage_frost_riesling_ice_wine: 'food_chilled_slime_nectar_goblet',
  vintage_copperanvil_amber_craft_ale: 'food_oak_ale_tankard',
  vintage_ancient_oak_wildflower_mead: 'ing_amber_honey_jar',
  vintage_homestead_crisp_apple_cider: 'ing_homestead_red_apple',
  farm_step1_till_compost: 'item_warmstone_fertilizer',
  farm_step2_canal_water: 'tool_watering_can',
  farm_step3_warmstone_fert: 'item_warmstone_fertilizer',
  farm_step4_sickle_harvest: 'ing_golden_wheat_sheaf',
  husbandry_shear_sheep: 'pet_fluffy_sheep',
  husbandry_harvest_beehive: 'ing_amber_honey_jar'
});

export function resolveDomainVoxelIconId(itemOrEntity, fallbackIconId = 'furn_oak_shop_counter') {
  if (!itemOrEntity) return fallbackIconId;
  const rawId = String(
    typeof itemOrEntity === 'string'
      ? itemOrEntity
      : itemOrEntity.voxelIconId || itemOrEntity.itemId || itemOrEntity.id || itemOrEntity.recipeId || ''
  ).trim();
  if (rawId && DOMAIN_EXACT_VOXEL_OVERRIDES[rawId]) {
    return DOMAIN_EXACT_VOXEL_OVERRIDES[rawId];
  }
  const rankMatch = /^guild_rank_([a-z]+)$/i.exec(rawId);
  if (rankMatch) {
    const rk = rankMatch[1].toLowerCase();
    return `item_guild_plaque_${rk === 'ss' ? 'sss' : rk}`;
  }
  if (typeof itemOrEntity === 'object') {
    const cat = String(itemOrEntity.category || '').toUpperCase();
    if (cat === 'DARK_PURIFICATION' || itemOrEntity.hostileTerritoryId || itemOrEntity.hostileFactionId) {
      return 'hud_attack_crossed_swords';
    }
    if (cat.startsWith('ISEKAI_') || String(rawId).startsWith('comm_isekai_')) {
      return 'hud_labyrinth_stone_gate';
    }
    if (cat === 'NEUTRAL_ENCLAVE_COMMISSION' || itemOrEntity.neutralFactionId) {
      return 'item_wax_sealed_scroll';
    }
    if (itemOrEntity.rankRequired && itemOrEntity.rewards) {
      if (cat.includes('ESCORT') || cat.includes('CARAVAN')) return 'furn_caravan_covered_wagon';
      if (cat.includes('GATHER') || cat.includes('CULINARY')) return 'furn_cooking_iron_hearth';
      if (cat.includes('SUBJUGATION') || cat.includes('HUNT')) return 'wpn_greatsword';
      return 'item_wax_sealed_scroll';
    }
  }
  if (rawId) {
    const low = rawId.toLowerCase();
    if (low.startsWith('concentrated_')) {
      const baseOre = low.replace(/^concentrated_/, '');
      if (DOMAIN_EXACT_VOXEL_OVERRIDES[baseOre]) return DOMAIN_EXACT_VOXEL_OVERRIDES[baseOre];
    }
    if (low.startsWith('ore_') || low.startsWith('mineral_') || low.startsWith('pigment_ore_') || low.startsWith('gem_')) {
      if (low.includes('mithril') || low.includes('fluorite') || low.includes('lapis')) return 'hud_spell_ice_crystal';
      if (low.includes('gold') || low.includes('sulfur') || low.includes('topaz') || low.includes('orichalcum')) return 'item_hexagram_mana_core';
      return 'tool_iron_pickaxe';
    }
    if (low.startsWith('herb_') || low.startsWith('flower_') || low.startsWith('bark_') || low.startsWith('berry_') || low.startsWith('fungus_')) {
      if (low.includes('fungus') || low.includes('myconid')) return 'ing_walking_mushroom';
      if (low.includes('berry') || low.includes('grape')) return 'ing_purple_grape_cluster';
      return 'ing_moonpetal_healing_herb';
    }
    if (low.startsWith('fauna_')) {
      if (low.includes('beeswax')) return 'ing_amber_honey_jar';
      return 'ing_slime_jelly_core';
    }
    if (low.startsWith('potion_')) {
      if (low.includes('heal') || low.includes('styptic') || low.includes('warm') || low.includes('restorative')) return 'item_potion_ruby_red';
      if (low.includes('antidote') || low.includes('calm') || low.includes('pet') || low.includes('stamina')) return 'item_potion_emerald_green';
      return 'item_potion_sapphire_blue';
    }
    if (low.startsWith('tactical_')) {
      if (low.includes('fire') || low.includes('powder') || low.includes('flare') || low.includes('smoke')) return 'item_alchemist_fire_bomb';
      if (low.includes('oil') || low.includes('coating') || low.includes('bowstring')) return 'tool_whetstone_block';
      return 'tool_lockpick_piton_kit';
    }
    if (low.startsWith('dye_')) {
      if (low.includes('crimson') || low.includes('scarlet') || low.includes('ruby') || low.includes('rose') || low.includes('rust')) return 'item_potion_ruby_red';
      if (low.includes('emerald') || low.includes('sage') || low.includes('celadon') || low.includes('forest') || low.includes('olive') || low.includes('mint')) return 'item_potion_emerald_green';
      if (low.includes('indigo') || low.includes('blue') || low.includes('azure') || low.includes('navy') || low.includes('cyan')) return 'item_potion_sapphire_blue';
      return 'tool_alchemy_mortar_pestle';
    }
  }
  const WEAPON_FAMILY_VOXEL_MAP = {
    longswords: 'wpn_longsword',
    greatswords_nodachi: 'wpn_greatsword',
    rapiers: 'wpn_rapier',
    twin_daggers: 'wpn_dagger_twin',
    battleaxes_greataxes: 'wpn_battleaxe',
    warhammers_maces: 'wpn_warhammer',
    polearms: 'wpn_halberd',
    bows: 'wpn_longbow',
    crossbows: 'wpn_heavy_crossbow',
    staves: 'wpn_archmage_staff',
    wands_censers: 'wpn_arcane_wand',
    shields: 'arm_tower_kite_shield'
  };
  const famKey = typeof itemOrEntity === 'object' ? String(itemOrEntity?.familyId || '').trim() : '';
  if (famKey && WEAPON_FAMILY_VOXEL_MAP[famKey]) {
    if (famKey === 'greatswords_nodachi' && /nodachi|katana|太刀|野太刀/i.test(rawId + (itemOrEntity?.nameZh || ''))) return 'wpn_katana';
    if (famKey === 'polearms' && /spear|枪/i.test(rawId + (itemOrEntity?.nameZh || ''))) return 'wpn_spear';
    if (famKey === 'polearms' && /trident|三叉戟/i.test(rawId + (itemOrEntity?.nameZh || ''))) return 'wpn_trident';
    if (famKey === 'polearms' && /glaive|偃月|薙/i.test(rawId + (itemOrEntity?.nameZh || ''))) return 'wpn_glaive';
    if (famKey === 'wands_censers' && /censer|香炉/i.test(rawId + (itemOrEntity?.nameZh || ''))) return 'wpn_holy_censer_mace';
    if (famKey === 'staves' && /druid|藤|木|森/i.test(rawId + (itemOrEntity?.nameZh || ''))) return 'wpn_druid_living_staff';
    if (famKey === 'shields' && /buckler|圆盾/i.test(rawId + (itemOrEntity?.nameZh || ''))) return 'arm_heraldic_iron_round_shield';
    if (famKey === 'shields' && /aegis|镜盾/i.test(rawId + (itemOrEntity?.nameZh || ''))) return 'arm_silver_mirror_aegis';
    return WEAPON_FAMILY_VOXEL_MAP[famKey];
  }
  const lowKey = String(rawId || '').toLowerCase();
  if (WEAPON_FAMILY_VOXEL_MAP[lowKey]) return WEAPON_FAMILY_VOXEL_MAP[lowKey];
  if (lowKey.includes('pastoral_hound') || lowKey.includes('hound')) return 'pet_hound_dog';
  if (lowKey.includes('tabby_housecat') || lowKey.includes('housecat')) return 'pet_tabby_cat';
  if (lowKey.includes('red_fox') || lowKey.includes('ferret')) return 'pet_crimson_fox';
  if (lowKey.includes('harbor_otter') || lowKey.includes('otter')) return 'pet_river_otter';
  if (lowKey.includes('hunting_falcon') || lowKey.includes('tawny_owl') || lowKey.includes('falcon')) return 'pet_hunting_falcon';
  if (lowKey.includes('moss_box_turtle') || lowKey.includes('turtle')) return 'pet_moss_rock_turtle';
  if (lowKey.includes('walking_shroom')) return 'ing_glowing_blue_mushroom';
  if (lowKey.includes('ship_rivet') || lowKey.includes('anchor')) return 'ship_iron_anchor';
  if (lowKey.includes('horseshoe') || lowKey.includes('carriage')) return 'pet_armored_warhorse';
  if (lowKey.includes('honing_oil') || lowKey.includes('whetstone')) return 'tool_whetstone_block';
  if (lowKey.includes('blank_fine_steel_sword')) return 'wpn_longsword';
  if (lowKey.includes('glass_clear_apothecary_vials')) return 'tool_glass_retort_flask';
  const resolved = resolveItemOrDishToVoxelIconId(itemOrEntity);
  if (resolved) return resolved;
  return fallbackIconId;
}

export function renderDomainVoxelIconHtml(itemOrEntity, sizePx = 56, extraClass = '', extraAttrs = '') {
  const iconId = resolveDomainVoxelIconId(itemOrEntity);
  return renderVoxelIconImgHtml(iconId, clamp(Number(sizePx) || 56, 16, 96), extraClass, extraAttrs);
}

const PORTRAIT_ID_TO_OIL_KEY = Object.freeze({
  alicia_starfeather: 'npc_guild_alicia',
  npc_guild_alicia: 'npc_guild_alicia',
  guildmaster_reinhardt: 'npc_guildmaster_reinhardt',
  npc_guildmaster_reinhardt: 'npc_guildmaster_reinhardt',
  chef_balto: 'npc_chef_balto',
  npc_chef_balto: 'npc_chef_balto',
  merc_nyx_felis: 'hero_tabaxi_scout',
  merc_thorgrim_runeshield: 'hero_dwarf_ranger',
  merc_lyra_windharp: 'hero_halfelf_duelist',
  merc_kaelen_astralon: 'hero_dragonborn_fighter',
  merc_seraphina_dawn: 'hero_aasimar_cleric',
  merc_garruk_wildfang: 'hero_human_mercenary',
  hero_elwin: 'hero_human_paladin',
  comp_kallen: 'hero_halfelf_duelist',
  kallen_oathbreaker: 'hero_halfelf_duelist',
  comp_serina: 'hero_high_elf_wizard',
  serina_starash: 'hero_high_elf_wizard',
  comp_thorin: 'hero_dwarf_ranger',
  thorin_copperbeard: 'hero_dwarf_ranger',
  lyra_cindercandle: 'hero_aasimar_cleric',
  velna_duskwhisper: 'hero_drow_rogue',
  balthazar_cinderscale: 'hero_dragonborn_fighter',
  zeth_astralwind: 'hero_tiefling_warlock',
  aurora_oakheart: 'hero_woodelf_druid',
  mount_morningstar_warhorse: 'mount_armored_warhorse',
  mount_golden_chocobo_strider: 'mount_golden_chocobo',
  mount_frostridge_direwolf: 'fauna_red_stag',
  mount_copperanvil_battle_ram: 'fauna_pasture_sheep',
  mount_royal_sky_griffon: 'mount_royal_griffon',
  mount_astral_pegasus: 'mount_royal_griffon',
  mount_crimson_cinder_wyvern: 'mount_crimson_wyvern',
  mount_emerald_cloud_drake: 'mount_crimson_wyvern',
  livestock_fluffy_sheep: 'fauna_pasture_sheep',
  livestock_highland_alpaca: 'fauna_pasture_sheep',
  livestock_spotted_dairy_cow: 'fauna_dairy_cow',
  livestock_pack_donkey: 'fauna_dairy_cow',
  livestock_pasture_slime: 'foe_emerald_slime',
  livestock_golden_hen: 'fauna_red_stag',
  livestock_truffle_piglet: 'fauna_dairy_cow',
  livestock_oak_beehive: 'npc_homestead_farmer',
  boss_sm_shadow_kobold_fang: 'boss_kobold_ilfang',
  boss_md_kobold_sentinel_ilfang: 'boss_kobold_ilfang',
  boss_sm_clockwork_valkyrie: 'boss_clockwork_valkyrie',
  boss_md_six_armed_guardian: 'boss_clockwork_valkyrie',
  boss_lg_seraphim_arbiter: 'boss_clockwork_valkyrie',
  boss_sm_crimson_vampire_duelist: 'boss_vampire_lord',
  boss_md_harpy_storm_queen: 'boss_vampire_lord',
  boss_sm_lich_archmage: 'boss_lich_archmage',
  boss_sm_myconid_plague_lord: 'boss_lich_archmage',
  boss_lg_abyssal_elder_brain: 'boss_lich_archmage',
  boss_sm_frost_goblin_king: 'foe_hobgoblin_warlord',
  boss_md_twin_headed_ogre: 'boss_magma_ogre',
  boss_lg_magma_colossus_titan: 'boss_magma_ogre',
  boss_md_headless_dullahan: 'foe_undead_wight',
  boss_md_crystal_scorpion_king: 'foe_giant_crab',
  boss_lg_gleam_eyes_archdemon: 'boss_gleam_eyes',
  boss_lg_skull_reaper_centipede: 'boss_skull_reaper',
  boss_lg_frostcrown_wyrm: 'boss_frost_wyrm'
});

export function resolveBakedOilIconUri(key, fallbackKey = 'sys_guild_scroll') {
  const voxId = resolveDomainVoxelIconId(key || fallbackKey, 'item_wax_sealed_scroll');
  const voxUrl = getVoxelIconDataUrl(voxId, 64);
  if (voxUrl) return voxUrl;
  if (key && BAKED_OIL_SKILL_ICONS[key]) return BAKED_OIL_SKILL_ICONS[key];
  if (key && typeof BAKED_OIL_ICON_META?.[key] === 'string' && BAKED_OIL_ICON_META[key].startsWith('data:image/')) {
    return BAKED_OIL_ICON_META[key];
  }
  if (fallbackKey && BAKED_OIL_SKILL_ICONS[fallbackKey]) return BAKED_OIL_SKILL_ICONS[fallbackKey];
  return '';
}

export function renderBakedOilIconHtml(key, size = 28, extraClass = '') {
  return renderDomainVoxelIconHtml(key || 'item_wax_sealed_scroll', clamp(size, 14, 96), `v12-oil-icon-img ${extraClass}`.trim());
}

export const COOKING_INGREDIENT_SHORT_NAMES_ZH = Object.freeze({
  ing_rainbow_trout_fillet: '翠峡鲜鳟柳',
  ing_stream_sweetfish: '溪流鲜香鱼',
  ing_sturgeon_iron_cut: '剑鲟厚切腩',
  ing_greyhaven_salmon: '灰港红银鲑',
  ing_blue_claw_prawn: '河湾青钳虾',
  ing_snow_crab_leg: '霜甲雪蟹腿',
  ing_abbey_glow_eel: '沉钟幽光鳗',
  ing_lantern_squid_mantle: '夜光乌贼肉',
  ing_magma_red_snapper: '熔岩红鲷鱼',
  ing_frostridge_crystal_taimen: '冰晶哲罗鲑',
  ing_moonlight_astral_fillet: '灵泉锦鲤片',
  ing_emperor_golden_roe_belly: '黄金鱼王籽',
  ing_wild_boar_ribs: '野猪厚肋排',
  ing_highland_venison_loin: '高地鹿里脊',
  ing_plump_fowl_thigh: '散养肥鸡腿',
  ing_frost_bison_brisket: '雪原牦牛胸',
  ing_basilisk_tenderloin: '魔兽霜纹肉',
  ing_smoked_dwarf_bacon: '烟熏厚培根',
  ing_goldensheaf_flour: '石磨金麦粉',
  ing_sunken_marsh_wild_rice: '芦荡野香米',
  ing_highland_potato: '高山黄心薯',
  ing_sweet_onion_garlic: '蜜葱紫皮蒜',
  ing_lemongrass_rosemary: '翠峡迷迭香',
  ing_starfall_black_truffle: '星陨黑松露',
  ing_myconid_glow_morel: '荧光羊肚菌',
  ing_emerald_wild_berry: '晨露野浆果',
  ing_fresh_cream_butter: '农庄鲜黄油',
  ing_aged_goat_cheese: '陈年山羊酪',
  ing_copperanvil_dark_ale: '矮人黑麦啤',
  ing_greyhaven_sea_salt: '日晒粗海盐',
  ing_cinder_chili_pepper: '烬喉火椒盐',
  ing_golden_wild_honey: '古橡野金蜜',
  ing_fresh_farm_milk: '农庄鲜牛奶',
  ing_golden_hen_egg: '金壳鲜鸡蛋',
  ing_crimson_tomato: '翠峡红番茄',
  ing_honey_pumpkin: '蜜糖金南瓜',
  ing_emerald_strawberry: '翡翠鲜草莓',
  ing_copperanvil_hops: '铜砧啤酒花',
  ing_cinder_hot_chili: '烬冠火辣椒',
  ing_frost_mint: '冰晶鲜薄荷',
  ing_royal_grape: '皇家紫葡萄',
  ing_meadow_rabbit_meat: '牧场鲜兔肉',
  ing_highland_mutton_chop: '高地羊小排',
  ing_spring_crispy_carrot: '春溪脆萝卜',
  ing_golden_sweet_corn: '金穗甜玉米',
  ing_jade_slime_tofu: '山泉冻豆腐',
  ing_highland_wool_cheese_curd: '鲜奶酪凝乳',
  ing_sunflower_golden_oil: '冷榨葵花油'
});

export function resolveShortIngredientNameZh(ingOrId) {
  const id = String(typeof ingOrId === 'string' ? ingOrId : ingOrId?.id || ingOrId?.itemId || '').trim();
  if (id && COOKING_INGREDIENT_SHORT_NAMES_ZH[id]) {
    return COOKING_INGREDIENT_SHORT_NAMES_ZH[id];
  }
  const display = toDisplayItem(ingOrId);
  if (!display.isResolved) {
    return display.displayNameZh;
  }
  const raw = sanitizeDiegeticProse(display.displayNameZh)
    .replace(/^(?:迷宫|深渊|灰港|鸦冠|风车农庄|碎石林|铜砧|翠峡|翠环|古橡林|清晨|晨露|秋收|向日葵|山泉凝脂)/, '')
    .trim();
  const base = raw || display.displayNameZh;
  if (base.length >= 4 && base.length <= 6) return base;
  return base.length > 6 ? base.slice(-5) : base;
}

export const COOKING_INGREDIENT_OIL_ICON_SPECS = Object.freeze(
  Object.fromEntries(
    Object.keys(COOKING_INGREDIENT_SHORT_NAMES_ZH).map((ingId) => [
      ingId,
      Object.freeze({
        oilKey: resolveDomainVoxelIconId(ingId),
        voxelIconId: resolveDomainVoxelIconId(ingId),
        glaze: 'glaze-voxel'
      })
    ])
  )
);

export function resolveCookingIngredientOilSpec(ingOrId) {
  const voxId = resolveDomainVoxelIconId(ingOrId, 'ing_muddy_carrot_bunch');
  return { oilKey: voxId, voxelIconId: voxId, glaze: 'glaze-voxel', badge: 'voxel' };
}

export function renderCookingIngredientOilIconHtml(ingOrId, size = 56) {
  const px = clamp(Number(size) || 56, 18, 88);
  return renderDomainVoxelIconHtml(ingOrId, px, 'v19-voxel-ing-icon');
}

/* ============================================================================
 * V13 TRUE 3D MICRO-VOXEL STOVE STAGE FALLBACK RENDERER (WebGL Three.js)
 * Automatically delegates to FC_SYS.VoxelCookingStageRenderer3D (0.026m 13k-20k tri
 * micro-voxel cast_iron_pot / charcoal_grill / stone_oven / copper_skillet),
 * or drives this genuine 3D micro-voxel turntable stage in standalone mode.
 * ============================================================================ */

export const VOXEL_COOKING_CHIAROSCURO_LIGHTING_PRESET = Object.freeze({
  profileId: 'nocturnal_campfire_chiaroscuro_v14',
  hemisphereSkyHex: 0x284566,
  hemisphereGroundHex: 0x1e0e06,
  hemisphereIntensity: 0.20,
  lowGrazingWarmFillHex: 0xffb066,
  lowGrazingWarmFillIntensity: 0.30,
  primaryCharcoalFireHex: 0xff6b18,
  primaryCharcoalFireIntensity: 5.65,
  upwardHearthBounceHex: 0xff781f,
  upwardHearthBounceIntensity: 1.62,
  nightSkyAzureRimHex: 0x52a8e2,
  nightSkyAzureRimIntensity: 0.64,
  zenithColdSpecHex: 0x74c2f0,
  zenithColdSpecIntensity: 0.32,
  dishGlazeWarmHex: 0xff9e3d,
  dishGlazeBaseIntensity: 0.72
});

class FallbackVoxelCookingStage3D {
  constructor() {
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.rootGroup = null;
    this.utensilGroup = null;
    this.ingGroup = null;
    this.flameGroup = null;
    this.burstGroup = null;
    this.utensilId = 'cast_iron_pot';
    this.ingredientIds = [];
    this._raf = 0;
    this._yaw = 0.44;
    this._pitch = 0.42;
    this._distance = 2.42;
    this._dragging = false;
    this._lastX = 0;
    this._lastY = 0;
    this._burstTimer = 0;
    this._clock = 0;
    this._boundDown = null;
    this._boundMove = null;
    this._boundUp = null;
  }

  mount(canvasEl) {
    if (!canvasEl) return;
    if (this.canvas === canvasEl && this.renderer) return;
    this.dispose();
    this.canvas = canvasEl;

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      return;
    }

    const w = canvasEl.clientWidth || Number(canvasEl.getAttribute('width')) || 680;
    const h = canvasEl.clientHeight || Number(canvasEl.getAttribute('height')) || 410;
    this.renderer.setPixelRatio(Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2));
    this.renderer.setSize(w, h, false);
    if ('outputColorSpace' in this.renderer && THREE.SRGBColorSpace) {
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    if ('toneMapping' in this.renderer && THREE.ACESFilmicToneMapping !== undefined) {
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(31, w / Math.max(1, h), 0.08, 40);
    this.camera.position.set(0, 1.48, 2.42);
    this.camera.lookAt(0, 0.44, 0);

    // Physical nocturnal campfire chiaroscuro rig: zero flat ambient wash, dominant bottom-up firelight & cold azure sky rim
    const hemi = new THREE.HemisphereLight(0x284566, 0x1e0e06, 0.20);
    const lowGrazingFill = new THREE.DirectionalLight(0xffb066, 0.28);
    lowGrazingFill.position.set(1.45, 0.38, 1.88);
    const fireLight = new THREE.PointLight(0xff6b18, 5.45, 5.2, 1.55);
    fireLight.position.set(0, 0.19, 0.10);
    this._fireLight = fireLight;
    const underBounce = new THREE.DirectionalLight(0xff781f, 1.52);
    underBounce.position.set(0.10, -1.68, 0.92);
    this._underBounceLight = underBounce;
    const dishGlazeLight = new THREE.PointLight(0xff9e3d, 0.86, 2.7, 1.45);
    dishGlazeLight.position.set(0.22, 0.35, 0.74);
    this._dishGlazeLight = dishGlazeLight;
    const nightAzureRim = new THREE.DirectionalLight(0x52a8e2, 0.64);
    nightAzureRim.position.set(-2.35, 3.85, -2.45);
    const crownColdSpec = new THREE.DirectionalLight(0x74c2f0, 0.30);
    crownColdSpec.position.set(-1.15, 4.30, -0.85);
    this.hemiLight = hemi;
    this.frontSoftLight = lowGrazingFill;
    this.firePointLight = fireLight;
    this.hearthUnderFillLight = underBounce;
    this.dishAccentLight = dishGlazeLight;
    this.skyRimLight = nightAzureRim;
    this.crownSpecLight = crownColdSpec;
    this.lightingProfile = 'nocturnal_campfire_chiaroscuro_v14';
    this.scene.add(hemi, lowGrazingFill, fireLight, underBounce, dishGlazeLight, nightAzureRim, crownColdSpec);

    this.rootGroup = new THREE.Group();
    this.utensilGroup = new THREE.Group();
    this.ingGroup = new THREE.Group();
    this.flameGroup = new THREE.Group();
    this.burstGroup = new THREE.Group();
    this.rootGroup.add(this.utensilGroup, this.ingGroup, this.flameGroup, this.burstGroup);
    this.scene.add(this.rootGroup);

    this._buildFireHearthVoxels();
    this._rebuildUtensilVoxels();
    this._rebuildIngredientVoxels();

    this._boundDown = (e) => {
      this._dragging = true;
      this._lastX = e.clientX;
      this._lastY = e.clientY;
      try {
        canvasEl.setPointerCapture?.(e.pointerId);
      } catch (_) {}
    };
    this._boundMove = (e) => {
      if (!this._dragging) return;
      const dx = e.clientX - this._lastX;
      const dy = e.clientY - this._lastY;
      this._lastX = e.clientX;
      this._lastY = e.clientY;
      this._yaw += dx * 0.011;
      this._pitch = clamp(this._pitch + dy * 0.006, 0.14, 0.78);
    };
    this._boundUp = () => {
      this._dragging = false;
    };
    canvasEl.addEventListener('pointerdown', this._boundDown);
    canvasEl.addEventListener('pointermove', this._boundMove);
    canvasEl.addEventListener('pointerup', this._boundUp);
    canvasEl.addEventListener('pointercancel', this._boundUp);

    const tick = () => {
      if (!this.renderer || !this.canvas) return;
      this._clock += 0.016;
      if (!this._dragging) {
        this._yaw += 0.0042;
      }
      this.rootGroup.rotation.y = this._yaw;
      this.camera.position.set(
        0,
        0.58 + Math.sin(this._pitch) * this._distance,
        Math.cos(this._pitch) * this._distance
      );
      this.camera.lookAt(0, 0.46, 0);

      if (this._fireLight) {
        const flicker =
          Math.sin(this._clock * 11.7) * 0.44 +
          Math.cos(this._clock * 18.3) * 0.26 +
          Math.sin(this._clock * 26.9) * 0.12;
        const burstBoost = this._burstTimer > 0 ? Math.sin((this._burstTimer / 1.1) * Math.PI) * 2.8 : 0;
        this._fireLight.intensity = 5.45 + flicker + burstBoost;
        this._fireLight.position.x = Math.sin(this._clock * 8.7) * 0.032;
        this._fireLight.position.z = 0.10 + Math.cos(this._clock * 7.4) * 0.032;
        if (this._underBounceLight) {
          this._underBounceLight.intensity = 1.52 + flicker * 0.22 + burstBoost * 0.45;
        }
        if (this._dishGlazeLight) {
          this._dishGlazeLight.intensity = 0.86 + flicker * 0.12 + burstBoost * 0.85;
        }
      }
      this.flameGroup.children.forEach((m, idx) => {
        if (m.userData?.isFlame) {
          m.scale.y = 0.86 + Math.sin(this._clock * 10 + idx * 1.7) * 0.24;
        }
      });
      this.ingGroup.children.forEach((m, idx) => {
        m.position.y = (m.userData.baseY || 0.62) + Math.sin(this._clock * 3.8 + idx * 1.3) * 0.025;
        m.rotation.y += 0.014;
      });

      if (this._burstTimer > 0) {
        this._burstTimer = Math.max(0, this._burstTimer - 0.016);
        const prog = 1 - this._burstTimer / 1.1;
        this.burstGroup.visible = true;
        this.burstGroup.children.forEach((sp, i) => {
          const ang = (i / Math.max(1, this.burstGroup.children.length)) * Math.PI * 2 + prog * 1.6;
          const rad = 0.14 + prog * 0.55;
          sp.position.set(Math.cos(ang) * rad, 0.55 + prog * 0.85 + (i % 3) * 0.08, Math.sin(ang) * rad);
          const sc = Math.max(0.01, 1 - prog * 0.85);
          sp.scale.setScalar(sc);
        });
      } else if (this.burstGroup) {
        this.burstGroup.visible = false;
      }

      this.renderer.render(this.scene, this.camera);
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  _vox(w, h, d, colorHex, x, y, z, emissiveHex = 0x000000, roughness = 0.6, metalness = 0.2) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: emissiveHex,
      emissiveIntensity: emissiveHex ? 0.85 : 0,
      roughness,
      metalness,
      flatShading: true
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    return mesh;
  }

  _clearGroup(grp) {
    if (!grp) return;
    while (grp.children.length > 0) {
      const ch = grp.children.pop();
      ch.geometry?.dispose?.();
      ch.material?.dispose?.();
    }
  }

  _buildFireHearthVoxels() {
    this._clearGroup(this.flameGroup);
    this._clearGroup(this.burstGroup);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const st = this._vox(0.18, 0.12, 0.14, 0x4b423b, Math.cos(a) * 0.56, 0.09, Math.sin(a) * 0.56, 0, 0.88, 0.06);
      st.rotation.y = -a;
      this.flameGroup.add(st);
    }
    const log1 = this._vox(0.84, 0.09, 0.11, 0x4e2f18, 0, 0.11, 0, 0x220800, 0.85, 0.04);
    log1.rotation.y = 0.45;
    const log2 = this._vox(0.84, 0.09, 0.11, 0x432713, 0, 0.12, 0, 0x220800, 0.85, 0.04);
    log2.rotation.y = -0.55;
    this.flameGroup.add(log1, log2);

    const flameSpecs = [
      [0, 0.23, 0, 0.13, 0.24, 0xff6b1a],
      [-0.13, 0.2, 0.08, 0.1, 0.19, 0xff922b],
      [0.14, 0.21, -0.06, 0.1, 0.21, 0xffa94d],
      [0.04, 0.25, 0.1, 0.085, 0.23, 0xffd43b],
      [-0.08, 0.22, -0.09, 0.09, 0.18, 0xff6b1a]
    ];
    for (const [fx, fy, fz, fw, fh, col] of flameSpecs) {
      const fl = this._vox(fw, fh, fw, col, fx, fy, fz, col, 0.32, 0.0);
      fl.userData.isFlame = true;
      this.flameGroup.add(fl);
    }

    for (let i = 0; i < 16; i++) {
      const col = i % 2 === 0 ? 0xfde047 : 0xf97316;
      this.burstGroup.add(this._vox(0.065, 0.065, 0.065, col, 0, 0.6, 0, col, 0.3, 0));
    }
    this.burstGroup.visible = false;
  }

  _rebuildUtensilVoxels() {
    this._clearGroup(this.utensilGroup);
    this.utensilGroup.add(this._vox(1.36, 0.05, 1.36, 0x241a13, 0, 0.025, 0, 0, 0.92, 0.06));
    const ut = this.utensilId;

    if (ut === 'charcoal_grill') {
      for (const sx of [-0.5, 0.5]) {
        for (const sz of [-0.34, 0.34]) {
          this.utensilGroup.add(this._vox(0.075, 0.46, 0.075, 0x272a33, sx, 0.26, sz, 0, 0.45, 0.72));
        }
      }
      this.utensilGroup.add(this._vox(1.14, 0.11, 0.8, 0x1f232b, 0, 0.45, 0, 0, 0.5, 0.68));
      this.utensilGroup.add(this._vox(1.0, 0.055, 0.66, 0xd9480f, 0, 0.51, 0, 0xb91c1c, 0.6, 0.1));
      for (let gx = -0.46; gx <= 0.47; gx += 0.092) {
        this.utensilGroup.add(this._vox(0.028, 0.028, 0.74, 0x9aa3b2, gx, 0.57, 0, 0, 0.35, 0.82));
      }
      this.utensilGroup.add(this._vox(1.18, 0.045, 0.045, 0x525a68, 0, 0.57, 0.37, 0, 0.4, 0.78));
      this.utensilGroup.add(this._vox(1.18, 0.045, 0.045, 0x525a68, 0, 0.57, -0.37, 0, 0.4, 0.78));
    } else if (ut === 'stone_oven') {
      this.utensilGroup.add(this._vox(1.18, 0.32, 1.02, 0x7c3f2c, 0, 0.22, -0.04, 0, 0.86, 0.08));
      this.utensilGroup.add(this._vox(1.04, 0.24, 0.88, 0x8d4932, 0, 0.5, -0.04, 0, 0.85, 0.08));
      this.utensilGroup.add(this._vox(0.8, 0.18, 0.7, 0x9c533b, 0, 0.7, -0.04, 0, 0.85, 0.08));
      this.utensilGroup.add(this._vox(0.2, 0.32, 0.2, 0x5c3426, 0, 0.94, -0.14, 0, 0.85, 0.1));
      this.utensilGroup.add(this._vox(0.5, 0.32, 0.14, 0x261008, 0, 0.38, 0.44, 0x7c2d12, 0.7, 0.1));
      this.utensilGroup.add(this._vox(0.38, 0.055, 0.28, 0xff7b1c, 0, 0.27, 0.4, 0xff6b1a, 0.4, 0));
      this.utensilGroup.add(this._vox(0.34, 0.032, 0.74, 0xa47142, 0, 0.33, 0.58, 0, 0.75, 0.05));
    } else if (ut === 'copper_skillet') {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.3;
        this.utensilGroup.add(this._vox(0.07, 0.4, 0.07, 0x2b303a, Math.cos(a) * 0.36, 0.23, Math.sin(a) * 0.36, 0, 0.45, 0.75));
      }
      this.utensilGroup.add(this._vox(0.88, 0.07, 0.88, 0xb85d34, 0, 0.45, 0, 0, 0.32, 0.82));
      this.utensilGroup.add(this._vox(0.94, 0.13, 0.07, 0xc86a3e, 0, 0.53, 0.43, 0, 0.32, 0.82));
      this.utensilGroup.add(this._vox(0.94, 0.13, 0.07, 0xc86a3e, 0, 0.53, -0.43, 0, 0.32, 0.82));
      this.utensilGroup.add(this._vox(0.07, 0.13, 0.82, 0xc86a3e, 0.43, 0.53, 0, 0, 0.32, 0.82));
      this.utensilGroup.add(this._vox(0.07, 0.13, 0.82, 0xc86a3e, -0.43, 0.53, 0, 0, 0.32, 0.82));
      this.utensilGroup.add(this._vox(0.78, 0.038, 0.78, 0x3b281c, 0, 0.5, 0, 0x331808, 0.48, 0.35));
      const handle = this._vox(0.62, 0.055, 0.09, 0xd4a359, 0.7, 0.6, 0, 0, 0.35, 0.85);
      handle.rotation.z = 0.18;
      this.utensilGroup.add(handle);
    } else {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        const leg = this._vox(0.062, 1.22, 0.062, 0x343a46, Math.cos(a) * 0.46, 0.59, Math.sin(a) * 0.46, 0, 0.48, 0.72);
        leg.rotation.z = -Math.cos(a) * 0.33;
        leg.rotation.x = Math.sin(a) * 0.33;
        this.utensilGroup.add(leg);
      }
      this.utensilGroup.add(this._vox(0.036, 0.3, 0.036, 0x646d7d, 0, 0.94, 0, 0, 0.4, 0.8));
      // Stepped voxel rings for genuine 3D voxel cauldron silhouette
      const ringSpecs = [
        [0.64, 0.09, 0.64, 0.34],
        [0.78, 0.11, 0.78, 0.44],
        [0.88, 0.14, 0.88, 0.56],
        [0.82, 0.1, 0.82, 0.67],
        [0.9, 0.065, 0.9, 0.74]
      ];
      for (const [rw, rh, rd, ry] of ringSpecs) {
        this.utensilGroup.add(this._vox(rw, rh, rd, 0x262b35, 0, ry, 0, 0, 0.5, 0.7));
      }
      this.utensilGroup.add(this._vox(0.74, 0.045, 0.74, 0xf59f00, 0, 0.755, 0, 0x92400e, 0.3, 0.08));
      const ladle = this._vox(0.055, 0.52, 0.055, 0x9c6634, 0.22, 0.9, 0.13, 0, 0.75, 0.06);
      ladle.rotation.z = -0.46;
      this.utensilGroup.add(ladle);
    }
  }

  _colorForIngredient(id = '') {
    const s = String(id).toLowerCase();
    if (s.includes('trout') || s.includes('salmon') || s.includes('snapper')) return 0xfb7185;
    if (s.includes('crab') || s.includes('tomato') || s.includes('chili') || s.includes('berry') || s.includes('strawberry')) return 0xef4444;
    if (s.includes('boar') || s.includes('venison') || s.includes('bison') || s.includes('mutton') || s.includes('bacon')) return 0xb91c1c;
    if (s.includes('herb') || s.includes('rosemary') || s.includes('mint') || s.includes('hops')) return 0x4ade80;
    if (s.includes('morel') || s.includes('eel') || s.includes('tofu')) return 0x2dd4bf;
    if (s.includes('grape') || s.includes('onion') || s.includes('squid')) return 0xc084fc;
    if (s.includes('salt') || s.includes('milk') || s.includes('rice') || s.includes('flour')) return 0xf8fafc;
    if (s.includes('truffle')) return 0x57534e;
    return 0xfacc15;
  }

  _rebuildIngredientVoxels() {
    this._clearGroup(this.ingGroup);
    const list = Array.isArray(this.ingredientIds) ? this.ingredientIds.filter(Boolean) : [];
    const baseY =
      this.utensilId === 'cast_iron_pot'
        ? 0.79
        : this.utensilId === 'stone_oven'
          ? 0.38
          : 0.6;
    const baseZOffset = this.utensilId === 'stone_oven' ? 0.54 : 0;

    list.forEach((id, idx) => {
      const ang = (idx / Math.max(1, list.length)) * Math.PI * 2 + 0.4;
      const rad = list.length === 1 ? 0 : 0.18;
      const col = this._colorForIngredient(id);
      const cluster = new THREE.Group();
      cluster.position.set(Math.cos(ang) * rad, baseY, Math.sin(ang) * rad + baseZOffset);
      cluster.userData.baseY = baseY;
      cluster.add(this._vox(0.11, 0.08, 0.11, col, 0, 0, 0, 0, 0.45, 0.1));
      cluster.add(this._vox(0.075, 0.055, 0.075, col, 0.03, 0.05, 0.02, 0, 0.45, 0.1));
      this.ingGroup.add(cluster);
    });
  }

  setUtensil(utensilId) {
    const next = normalizeCookingUtensilId(utensilId);
    if (next === this.utensilId && this.utensilGroup?.children.length) return;
    this.utensilId = next;
    if (this.utensilGroup) {
      this._rebuildUtensilVoxels();
      this._rebuildIngredientVoxels();
    }
  }

  setIngredients(ingredientIds = []) {
    this.ingredientIds = Array.isArray(ingredientIds) ? [...ingredientIds] : [];
    if (this.ingGroup) {
      this._rebuildIngredientVoxels();
    }
  }

  playCookBurst(_cookedDish = null) {
    this._burstTimer = 1.1;
    return true;
  }

  dispose() {
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    if (this.canvas && this._boundDown) {
      this.canvas.removeEventListener('pointerdown', this._boundDown);
      this.canvas.removeEventListener('pointermove', this._boundMove);
      this.canvas.removeEventListener('pointerup', this._boundUp);
      this.canvas.removeEventListener('pointercancel', this._boundUp);
    }
    this._clearGroup(this.utensilGroup);
    this._clearGroup(this.ingGroup);
    this._clearGroup(this.flameGroup);
    this._clearGroup(this.burstGroup);
    if (this.renderer) {
      try {
        this.renderer.dispose();
      } catch (_) {}
      this.renderer = null;
    }
    this.canvas = null;
    this.scene = null;
    this.camera = null;
  }
}


export function resolveBakedOilPortraitKey(entityOrId) {
  const id = String(
    typeof entityOrId === 'string' ? entityOrId : entityOrId?.oilKey || entityOrId?.id || entityOrId?.bossId || ''
  ).trim();
  const name = String(typeof entityOrId === 'object' ? entityOrId?.name || entityOrId?.nameZh || '' : '');
  if (id && BAKED_OIL_PORTRAITS[id]) return id;
  if (id && PORTRAIT_ID_TO_OIL_KEY[id] && BAKED_OIL_PORTRAITS[PORTRAIT_ID_TO_OIL_KEY[id]]) {
    return PORTRAIT_ID_TO_OIL_KEY[id];
  }
  const hay = `${id.toLowerCase()} ${name}`;
  if (hay.includes('alicia') || hay.includes('艾莉西亚')) return 'npc_guild_alicia';
  if (hay.includes('reinhardt') || hay.includes('雷恩哈特')) return 'npc_guildmaster_reinhardt';
  if (hay.includes('balto') || hay.includes('巴尔托')) return 'npc_chef_balto';
  if (hay.includes('griffon') || hay.includes('狮鹫') || hay.includes('天马') || hay.includes('pegasus')) return 'mount_royal_griffon';
  if (hay.includes('chocobo') || hay.includes('reedhorn') || hay.includes(resolveTerm('mount.reedhorn'))) return 'mount_golden_chocobo';
  if (hay.includes('wyvern') || hay.includes('飞龙') || hay.includes('幼龙') || hay.includes('drake')) return 'mount_crimson_wyvern';
  if (hay.includes('warhorse') || hay.includes('战马')) return 'mount_armored_warhorse';
  if (hay.includes('sheep') || hay.includes('羊')) return 'fauna_pasture_sheep';
  if (hay.includes('cow') || hay.includes('牛') || hay.includes('驴') || hay.includes('猪')) return 'fauna_dairy_cow';
  if (hay.includes('stag') || hay.includes('狼') || hay.includes('鸡')) return 'fauna_red_stag';
  if (hay.includes('slime') || hay.includes('史莱姆')) return 'foe_emerald_slime';
  if (hay.includes('forge') || hay.includes('铁匠') || hay.includes('矮人')) return 'npc_blacksmith';
  if (hay.includes('abbey') || hay.includes('修道院') || hay.includes('学者') || hay.includes('星盘')) return 'npc_abbey_scholar';
  if (hay.includes('guard') || hay.includes('军塞') || hay.includes('骑士')) return 'npc_city_guard';
  if (hay.includes('farm') || hay.includes('农') || hay.includes('庄园')) return 'npc_homestead_farmer';
  if (hay.includes('merchant') || hay.includes('商') || hay.includes('掌柜')) return 'npc_merchant_lord';
  return '';
}

export function renderBakedOilPortraitHtml(entityOrId, extraClass = '') {
  const oilKey = resolveBakedOilPortraitKey(entityOrId);
  const uri = oilKey ? BAKED_OIL_PORTRAITS[oilKey] : '';
  const altName =
    typeof entityOrId === 'object' ? esc(entityOrId?.nameZh || entityOrId?.name || '') : '';
  if (uri) {
    return `<img src="${uri}" class="v12-oil-portrait-img ${esc(extraClass)}" alt="${altName}" loading="eager" decoding="sync" />`;
  }
  const obj = typeof entityOrId === 'object' ? entityOrId : { id: String(entityOrId || 'hero') };
  return renderPortraitImgHtml(obj, extraClass || 'v10-avatar-56');
}

export function renderForgedIronNailSvg(_seedIdx = 0) {
  return renderVoxelIconImgHtml('tool_blacksmith_anvil_hammer', 20, 'v12-forged-nail-svg');
}

export function renderEmbossedWaxSealSvg(tone = 'crimson', rankLetter = 'G') {
  const rk = String(rankLetter || 'G').trim().toUpperCase();
  const iconId =
    tone === 'gold'
      ? 'guild_rank_s_adamantine_plate'
      : tone === 'obsidian'
        ? 'guild_rank_a_mithril_plate'
        : DOMAIN_EXACT_VOXEL_OVERRIDES[`rank_${rk.toLowerCase()}`] || 'item_wax_sealed_scroll';
  return renderVoxelIconImgHtml(iconId, 36, 'v12-embossed-wax-svg');
}

export function renderVermilionStampHtml(label = '奉令讨伐') {
  return `
    <span class="v12-vermilion-stamp" aria-hidden="true">
      <span class="v12-vermilion-stamp-inner">${esc(label)}</span>
    </span>
  `;
}

export function renderBronzeStarRaysHtml(count = 1) {
  const n = clamp(count, 1, 6);
  const star = renderVoxelIconImgHtml('ui_star_crown_gold', 14, 'v12-bronze-star-svg');
  return `<span class="v12-bronze-stars-cluster">${star.repeat(n)}</span>`;
}

export function renderQuillInkCheckSvg(done = false) {
  return renderVoxelIconImgHtml(
    done ? 'ui_checkmark_emerald' : 'item_wax_sealed_scroll',
    16,
    `v12-quill-check-svg${done ? ' is-done' : ''}`
  );
}

export function renderIronCornerBracketsHtml() {
  return `
    <div class="v12-iron-corners-layer" aria-hidden="true">
      <span class="v12-iron-bracket is-tl"></span>
      <span class="v12-iron-bracket is-tr"></span>
      <span class="v12-iron-bracket is-bl"></span>
      <span class="v12-iron-bracket is-br"></span>
    </div>
  `;
}

function renderCrpgCloseMedallionBtnHtml(actionAttr, titleZh = '关闭', extraClasses = '') {
  const cls = extraClasses ? `crpg-close-medallion ${extraClasses}` : 'crpg-close-medallion';
  return `<button type="button" class="${cls}" ${actionAttr} aria-label="关闭" title="${esc(titleZh)}"><svg class="crpg-close-cross" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>`;
}

const CLASSICAL_RANK_TITLES_ZH = Object.freeze({
  F: '灰铁见习',
  E: '青铜新锐',
  D: '赤钢游侠',
  C: '精银百夫',
  B: '耀金猎魔',
  A: '秘银英杰',
  S: '精金剑圣',
  SSS: '山铜神话',
  SS: '山铜神话'
});

export function renderDungeonMeshiDishSvgHtml(recipeOrId, widthPx = 76) {
  const px = clamp(Number(widthPx) || 76, 32, 96);
  return renderDomainVoxelIconHtml(recipeOrId, px, 'v19-voxel-dish-icon');
}

export const DUNGEON_MESHI_STRATUM_FILTER_TABS = Object.freeze([
  { id: 'ALL', label: '全部阶层', shortBadgeZh: '全域阶层' },
  { id: 'F1_F2', label: 'F1-F2 浅层', shortBadgeZh: 'F1-F2 浅层' },
  { id: 'F3_F4', label: 'F3-F4 中层', shortBadgeZh: 'F3-F4 中层' },
  { id: 'F5_F6', label: 'F5-F6 深层', shortBadgeZh: 'F5-F6 深层' }
]);

export function resolveDungeonMeshiStratumBand(ingOrRecipe) {
  if (!ingOrRecipe || typeof ingOrRecipe !== 'object') return 'F1_F2';
  if (ingOrRecipe.dungeonFloorTier !== undefined) {
    const fl = Number(ingOrRecipe.dungeonFloorTier || 1);
    if (fl <= 2) return 'F1_F2';
    if (fl <= 4) return 'F3_F4';
    return 'F5_F6';
  }
  const ingIds = Array.isArray(ingOrRecipe.ingredients) ? ingOrRecipe.ingredients : [];
  let maxFloor = 0;
  for (let i = 0; i < ingIds.length; i++) {
    const m = MONSTER_CULINARY_INGREDIENTS[ingIds[i]];
    if (m && Number(m.dungeonFloorTier) > maxFloor) {
      maxFloor = Number(m.dungeonFloorTier);
    }
  }
  if (maxFloor > 0) {
    if (maxFloor <= 2) return 'F1_F2';
    if (maxFloor <= 4) return 'F3_F4';
    return 'F5_F6';
  }
  const tier = Number(ingOrRecipe.tier || 2);
  if (tier <= 2) return 'F1_F2';
  if (tier === 3) return 'F3_F4';
  return 'F5_F6';
}

export function formatDungeonMeshiStratumBadgeZh(bandId) {
  if (bandId === 'F3_F4') return 'F3-F4 沉河地热';
  if (bandId === 'F5_F6') return 'F5-F6 黄金圣殿';
  return 'F1-F2 浅层森渠';
}

export function resolveMonsterDetoxToolMeta(ing = {}) {
  const gear = String(ing.bypassGearTag || '').toLowerCase();
  const method = String(ing.prepMethodId || '').toLowerCase();
  const hazard = String(ing.rawHazardType || '').toLowerCase();

  if (gear.includes('earmuff') || method.includes('earmuff')) {
    return {
      toolKey: 'earmuff_blade',
      voxelIconId: 'arm_muffled_plush_earmuffs',
      toolNameZh: '蜂蜡绒耳罩与剔骨刀',
      shortToolZh: '蜂蜡耳罩',
      svg: renderVoxelIconImgHtml('arm_muffled_plush_earmuffs', 22)
    };
  }
  if (gear.includes('silver') || method.includes('petrify') || method.includes('silver') || hazard.includes('petrif') || hazard.includes('mana')) {
    return {
      toolKey: 'mercury_mirror',
      voxelIconId: 'arm_silver_mirror_aegis',
      toolNameZh: '水银反射镜与银勺',
      shortToolZh: '水银镜勺',
      svg: renderVoxelIconImgHtml('arm_silver_mirror_aegis', 22)
    };
  }
  if (gear.includes('brush') || gear.includes('ash') || method.includes('spore') || method.includes('stink') || hazard.includes('spore') || hazard.includes('parasite')) {
    return {
      toolKey: 'wormwood_smoke',
      voxelIconId: 'ing_wormwood_incense_bundle',
      toolNameZh: '苦艾烟束与毛刷',
      shortToolZh: '苦艾烟束',
      svg: renderVoxelIconImgHtml('ing_wormwood_incense_bundle', 22)
    };
  }
  if (gear.includes('tong') || method.includes('sulfur') || method.includes('fire_tendon')) {
    return {
      toolKey: 'dragon_tongs_knife',
      voxelIconId: 'tool_blacksmith_tongs_hammer',
      toolNameZh: '隔热龙钳与剔骨刀',
      shortToolZh: '隔热铁钳',
      svg: renderVoxelIconImgHtml('tool_blacksmith_tongs_hammer', 22)
    };
  }
  return {
    toolKey: 'boning_knife',
    voxelIconId: 'wpn_dagger_twin',
    toolNameZh: '秘银精钢剔骨刀',
    shortToolZh: '精钢剔骨刀',
    svg: renderVoxelIconImgHtml('wpn_dagger_twin', 22)
  };
}

export function computeRecipeDetoxResistanceScore(recipe = {}) {
  const eff = recipe?.buffEffects || {};
  const nut = recipe?.nutritionProfile || {};
  let score = 46 + Math.round(Number(nut.moraleBoost || 20) * 0.75);
  if (eff.dungeonDampnessResistance) score += 16;
  if (eff.necroticMiasmaResistancePct) score += 18;
  if (eff.petrificationSaveAdvantage || eff.ghostPossessionImmunity) score += 16;
  if (eff.blizzardSlowImmunity || eff.mountLavaHeatImmunity) score += 14;
  if (Array.isArray(eff.resistances) && eff.resistances.length > 0) {
    score += eff.resistances.length * 10;
  }
  return clamp(score, 52, 99);
}

export function renderDungeonMeshiNutrition4dRadarAndBarsHtml(recipe = {}) {
  const nut = recipe?.nutritionProfile || {
    caloriesKcal: 760,
    manaContentMp: 52,
    satietyScore: 90,
    moraleBoost: 30
  };
  const detoxScore = computeRecipeDetoxResistanceScore(recipe);
  const kcalPct = clamp((Number(nut.caloriesKcal || 0) / 1400) * 100, 14, 100);
  const mpPct = clamp((Number(nut.manaContentMp || 0) / 120) * 100, 14, 100);
  const satPct = clamp(Number(nut.satietyScore || 0), 14, 100);
  const detoxPct = clamp(detoxScore, 14, 100);
  return `
    <div class="v18-nutrition-4d-grid tabular-nums">
      <div class="v18-nutri-bar-cell">
        <div class="v18-nutri-bar-head"><span>热量</span><strong>${Number(nut.caloriesKcal)} kcal</strong></div>
        <div class="v18-nutri-track"><div class="v18-nutri-fill" style="width:${kcalPct.toFixed(1)}%;background:#fb923c;"></div></div>
      </div>
      <div class="v18-nutri-bar-cell">
        <div class="v18-nutri-bar-head"><span>魔素</span><strong>${Number(nut.manaContentMp)} MP</strong></div>
        <div class="v18-nutri-track"><div class="v18-nutri-fill" style="width:${mpPct.toFixed(1)}%;background:#38bdf8;"></div></div>
      </div>
      <div class="v18-nutri-bar-cell">
        <div class="v18-nutri-bar-head"><span>饱腹</span><strong>${Number(nut.satietyScore)}</strong></div>
        <div class="v18-nutri-track"><div class="v18-nutri-fill" style="width:${satPct.toFixed(1)}%;background:#facc15;"></div></div>
      </div>
      <div class="v18-nutri-bar-cell">
        <div class="v18-nutri-bar-head"><span>抗瘴</span><strong>${detoxScore}</strong></div>
        <div class="v18-nutri-track"><div class="v18-nutri-fill" style="width:${detoxPct.toFixed(1)}%;background:#4ade80;"></div></div>
      </div>
    </div>
  `;
}

export function deriveDungeonMeshiTacticalTagsZh(recipe) {
  if (!recipe || typeof recipe !== 'object') return [];
  const eff = recipe.buffEffects || {};
  const tags = [];
  if (eff.instantHealHp) tags.push(`回血 +${Number(eff.instantHealHp)}`);
  if (eff.tempHp) tags.push(`生命上限 +${Number(eff.tempHp)}`);
  if (eff.blizzardSlowImmunity || eff.mountBlizzardSlowImmunity) tags.push('抗寒免减速');
  if (eff.mountLavaHeatImmunity) tags.push('熔岩耐热');
  if (eff.dungeonDampnessResistance || eff.necroticMiasmaResistancePct) tags.push('御瘴抗毒');
  if (eff.ghostPossessionImmunity) tags.push('防怨灵附身');
  if (eff.undeadPurificationRadiantDamage) tags.push(`光耀 +${Number(eff.undeadPurificationRadiantDamage)}`);
  if (eff.trapAndMimicPerceptionBonus) tags.push(`识破陷阱 +${Number(eff.trapAndMimicPerceptionBonus)}`);
  if (eff.petrificationSaveAdvantage) tags.push('防石化');
  if (eff.concentrationAdvantage) tags.push('施法专注');
  if (eff.darkvisionMeters) tags.push(`夜视 +${Number(eff.darkvisionMeters)}m`);
  if (eff.restoreSpellSlotLevel) tags.push(`回${Number(eff.restoreSpellSlotLevel)}环法术位`);
  if (eff.carryWeightBonusKg) tags.push(`负重 +${Number(eff.carryWeightBonusKg)}kg`);
  if (eff.acBonus) tags.push(`护甲 +${Number(eff.acBonus)}`);
  if (eff.allAttackBonus) tags.push(`命中 +${Number(eff.allAttackBonus)}`);
  if (eff.moveSpeedMeters) tags.push(`移速 +${Number(eff.moveSpeedMeters)}m`);
  if (Array.isArray(eff.resistances) && eff.resistances.length > 0) {
    const mapZh = { fire: '耐火', cold: '抗寒', poison: '抗毒', acid: '耐酸', lightning: '避雷', necrotic: '御黯蚀' };
    for (const r of eff.resistances) {
      const lbl = mapZh[String(r).toLowerCase()];
      if (lbl && !tags.includes(lbl)) tags.push(lbl);
    }
  }
  if (eff.saveBonuses && typeof eff.saveBonuses === 'object') {
    const sMap = { str: '力量', dex: '敏捷', con: '体质', int: '智力', wis: '感知', cha: '魅力' };
    for (const [k, v] of Object.entries(eff.saveBonuses)) {
      if (Number(v) > 0) tags.push(`${sMap[k] || k}豁免 +${Number(v)}`);
    }
  }
  if (tags.length === 0) {
    const fallbackClause = sanitizeDiegeticProse(recipe.buffSummaryZh || '饱腹回力')
      .split(/[，。（(]/)[0]
      .trim()
      .slice(0, 8);
    if (fallbackClause) tags.push(fallbackClause);
  }
  return tags.slice(0, 3);
}

const GUILD_METAL_PLATE_GRADIENTS = Object.freeze({
  F: { metalZh: '黑铁', voxelId: 'item_guild_plaque_f' },
  E: { metalZh: '青铜', voxelId: 'item_guild_plaque_e' },
  D: { metalZh: '白银', voxelId: 'item_guild_plaque_d' },
  C: { metalZh: '黄金', voxelId: 'item_guild_plaque_c' },
  B: { metalZh: '白金', voxelId: 'item_guild_plaque_b' },
  A: { metalZh: '秘银', voxelId: 'item_guild_plaque_a' },
  S: { metalZh: '精金', voxelId: 'item_guild_plaque_s' },
  SSS: { metalZh: '山铜', voxelId: 'item_guild_plaque_sss' }
});

export function renderGuildMetalNameplateSvgHtml(rankCode = 'F', size = 56) {
  const rk = String(rankCode || 'F').toUpperCase();
  const pal = GUILD_METAL_PLATE_GRADIENTS[rk] || GUILD_METAL_PLATE_GRADIENTS.F;
  const px = clamp(Number(size || 56), 28, 88);
  return renderVoxelIconImgHtml(pal.voxelId, px, 'v19-voxel-plaque-icon');
}

function renderBrassBalanceScaleSvgHtml(widthPx = 64) {
  const px = clamp(Number(widthPx || 64), 32, 88);
  return renderVoxelIconImgHtml('tool_merchant_balance_scales', px, 'v19-voxel-scale-icon');
}

function extractRevealedRelicStatPillsZh(item = {}) {
  const pills = [];
  if (item.damageDice) pills.push(`伤害 ${item.damageDice}${item.damageBonus ? `+${item.damageBonus}` : ''}`);
  else if (item.damageBonus) pills.push(`伤害 +${item.damageBonus}`);
  if (item.attackBonus) pills.push(`命中 +${item.attackBonus}`);
  if (item.acBonus) pills.push(`护甲 +${item.acBonus}`);
  if (item.spellDcBonus) pills.push(`法术DC +${item.spellDcBonus}`);
  if (item.appraisalSkillBonus) pills.push(`真眼 +${item.appraisalSkillBonus}`);
  if (item.mealBuffPotencyBonusPct) pills.push(`料理强化`);
  if (item.carryCapacityBonusKg || item.carryWeightBonusKg) {
    pills.push(`负重 +${Number(item.carryCapacityBonusKg || item.carryWeightBonusKg)}kg`);
  }
  if (item.passiveTrapPerceptionBonus) pills.push(`识破陷阱 +${item.passiveTrapPerceptionBonus}`);
  if (item.moveSpeedBonus) pills.push(`移速 +${item.moveSpeedBonus}m`);
  return pills.slice(0, 3);
}

export function renderGoldenHexagramAppraisalFrameHtml(reveal) {
  if (!reveal || !reveal.revealedItem) {
    return `
      <div class="v19-appraisal-focus-head">
        ${renderVoxelIconImgHtml('arm_true_eye_gold_monocle', 72, 'v19-focus-voxel-72')}
        <div class="v19-focus-title-col">
          <h4>真眼圣遗物鉴定台</h4>
          <p class="v19-concise-desc">择取左侧蒙尘遗物，以真眼或水晶球破封真名。</p>
        </div>
      </div>
    `;
  }
  const item = reveal.revealedItem;
  const cleanTitle = stripBookQuotes(item.name || reveal.revealedItemId || '异界秘宝');
  const pillsHtml = extractRevealedRelicStatPillsZh(item)
    .map((txt) => `<span class="v19-stat-pill">${esc(txt)}</span>`)
    .join('');
  const conciseLore = trimConciseGameDescZh(item.lore || reveal.loreZh || '破封显圣的异界秘宝。', 32);
  return `
    <article class="v19-appraisal-reveal-box" data-revealed-relic-id="${esc(item.id || '')}">
      <div class="v19-appraisal-focus-head">
        ${renderDomainVoxelIconHtml(item, 72, 'v19-focus-voxel-72')}
        <div class="v19-focus-title-col">
          <span class="v19-kicker-tag">破封显圣｜估值 ${Number(item.baseValue || 0)} 金</span>
          <h4>${esc(cleanTitle)}</h4>
          <p class="v19-concise-desc">${esc(conciseLore)}</p>
        </div>
      </div>
      ${pillsHtml ? `<div class="v19-pill-row">${pillsHtml}</div>` : ''}
    </article>
  `;
}
const CLASSICAL_NPC_TITLES_ZH = Object.freeze({
  alicia_starfeather: {
    officeZh: '首席书记官',
    plaqueNoteZh: '火漆契约与勋阶核验'
  },
  guildmaster_reinhardt: {
    officeZh: '灰星总会首座',
    plaqueNoteZh: '晋升试炼与讨伐征召'
  },
  chef_balto: {
    officeZh: '酒馆庖厨总管',
    plaqueNoteZh: '收购鲜鳞与秘传食谱'
  }
});

const _SEAL_CINDER = Object.freeze({
  canonicalTerritoryId: 'territory_cinder_crown_cult',
  factionId: 'cinder_crown_cult',
  macroFactionId: 'faction_cinder_abyss_cult',
  sealCode: '烬冠',
  sealTagZh: '烬冠教团黑曜暗印',
  territoryZh: '烬冠火山邪神祭坛',
  regionHintZh: '东北裂冠活火山黑曜禁区',
  accentColor: '#e06d3b'
});
const _SEAL_REDFANG = Object.freeze({
  canonicalTerritoryId: 'territory_crimson_fang_orcs',
  factionId: 'redfang_orc_horde',
  macroFactionId: 'faction_redfang_orc_legion',
  sealCode: '赤牙',
  sealTagZh: '赤牙兽人血牙暗印',
  territoryZh: '赤牙兽人掠夺木堡',
  regionHintZh: '西岭断崖商道劫掠木寨',
  accentColor: '#d9534f'
});
const _SEAL_SUNKEN_BELL = Object.freeze({
  canonicalTerritoryId: 'territory_sunken_undead_scourge',
  factionId: 'sunken_bell_scourge',
  macroFactionId: 'faction_sunken_bell_scourge',
  sealCode: '沉钟',
  sealTagZh: '沉钟亡灵冥火暗印',
  territoryZh: '沉钟亡灵天灾墓园',
  regionHintZh: '南境沉钟腐沼古冢群',
  accentColor: '#4fb38e'
});
const _SEAL_FROSTBONE = Object.freeze({
  canonicalTerritoryId: 'territory_frostbone_ice_trolls',
  factionId: 'frostbone_giant_clan',
  macroFactionId: 'faction_frostbone_troll_clan',
  sealCode: '霜骸',
  sealTagZh: '霜骸巨魔寒骨暗印',
  territoryZh: '霜骸雪山巨魔冰寨',
  regionHintZh: '极北霜脊冰瀑洞窟高岭',
  accentColor: '#5aa9d6'
});
const _SEAL_BLACKSAIL = Object.freeze({
  canonicalTerritoryId: 'territory_blacksail_pirate_cove',
  factionId: 'blacksail_corsair_syndicate',
  macroFactionId: 'faction_blacksail_pirate_fleet',
  sealCode: '黑帆',
  sealTagZh: '黑帆海盗沉船暗印',
  territoryZh: '黑帆海湾沉船巢穴',
  regionHintZh: '南洋暗礁沉船海湾',
  accentColor: '#9b87c7'
});

export const HOSTILE_FACTION_DARK_SEAL_META = Object.freeze({
  territory_cinder_crown_cult: _SEAL_CINDER,
  cinder_crown_cult: _SEAL_CINDER,
  faction_cinder_abyss_cult: _SEAL_CINDER,
  domain_cinder_abyss_cult: _SEAL_CINDER,
  territory_crimson_fang_orcs: _SEAL_REDFANG,
  redfang_orc_horde: _SEAL_REDFANG,
  faction_redfang_orc_legion: _SEAL_REDFANG,
  domain_redfang_orc_legion: _SEAL_REDFANG,
  territory_sunken_undead_scourge: _SEAL_SUNKEN_BELL,
  sunken_bell_scourge: _SEAL_SUNKEN_BELL,
  faction_sunken_bell_scourge: _SEAL_SUNKEN_BELL,
  domain_sunken_bell_scourge: _SEAL_SUNKEN_BELL,
  territory_frostbone_ice_trolls: _SEAL_FROSTBONE,
  frostbone_giant_clan: _SEAL_FROSTBONE,
  faction_frostbone_troll_clan: _SEAL_FROSTBONE,
  domain_frostbone_troll_clan: _SEAL_FROSTBONE,
  territory_blacksail_pirate_cove: _SEAL_BLACKSAIL,
  blacksail_corsair_syndicate: _SEAL_BLACKSAIL,
  faction_blacksail_pirate_fleet: _SEAL_BLACKSAIL,
  domain_blacksail_pirate_fleet: _SEAL_BLACKSAIL
});

export function resolveHostileDarkSealMeta(rawIdOrComm) {
  if (!rawIdOrComm) return null;
  const rawId =
    typeof rawIdOrComm === 'string'
      ? rawIdOrComm.trim().toLowerCase()
      : String(
          rawIdOrComm.hostileTerritoryId ||
            rawIdOrComm.hostileFactionId ||
            rawIdOrComm.hostileDomainId ||
            rawIdOrComm.domainId ||
            ''
        )
          .trim()
          .toLowerCase();
  if (!rawId) return null;
  if (HOSTILE_FACTION_DARK_SEAL_META[rawId]) return HOSTILE_FACTION_DARK_SEAL_META[rawId];
  if (rawId.includes('cinder') || rawId.includes('volcan')) return _SEAL_CINDER;
  if (rawId.includes('redfang') || rawId.includes('crimson_fang') || rawId.includes('orc')) return _SEAL_REDFANG;
  if (rawId.includes('sunken') || rawId.includes('undead') || rawId.includes('scourge')) return _SEAL_SUNKEN_BELL;
  if (rawId.includes('frost') || rawId.includes('troll') || rawId.includes('giant')) return _SEAL_FROSTBONE;
  if (rawId.includes('blacksail') || rawId.includes('pirate') || rawId.includes('corsair')) return _SEAL_BLACKSAIL;
  return null;
}

export const WAYSTATION_QUICK_BEAST_CARDS = Object.freeze([
  Object.freeze({
    beastId: 'travel_horse',
    titleZh: '轻捷行旅骏马',
    perkBriefZh: '官道 +115% 极速 / 负重 +25kg',
    activeBadgeZh: '官道极速骑乘中（+115%移速）',
    defaultHireGold: 45,
    defaultPurchaseGold: 210
  }),
  Object.freeze({
    beastId: 'nomad_steppe_courser',
    titleZh: '敕勒草原追风驹',
    perkBriefZh: '无路草原缓丘 +125% 极速 / 负重 +30kg',
    activeBadgeZh: '草原追风驹骑乘中（+125%移速）',
    defaultHireGold: 58,
    defaultPurchaseGold: 285
  }),
  Object.freeze({
    beastId: 'pack_donkey',
    titleZh: '灰耳行商驮驴',
    perkBriefZh: '随行负重 +90kg / 跑商利润 +18% / 陡坡稳行',
    activeBadgeZh: '随行驮运中（+90kg / 利润+18%）',
    defaultHireGold: 38,
    defaultPurchaseGold: 180
  }),
  Object.freeze({
    beastId: 'bactrian_pack_camel',
    titleZh: '荒原双峰行商驮驼',
    perkBriefZh: '随行负重 +105kg / 跑商利润 +24% / 荒原耐旱零减速',
    activeBadgeZh: '双峰驼随行驮运中（+105kg / 利润+24%）',
    defaultHireGold: 64,
    defaultPurchaseGold: 320
  }),
  Object.freeze({
    beastId: 'caravan_mule',
    titleZh: '商队耐力驮骡',
    perkBriefZh: '随行负重 +75kg / 跑商利润 +12% / 采集双倍',
    activeBadgeZh: '随行驮运中（+75kg / 利润+12%）',
    defaultHireGold: 45,
    defaultPurchaseGold: 220
  })
]);

export const NEUTRAL_ALLIANCE_GADGET_FACTIONS = Object.freeze([
  Object.freeze({
    id: 'FEATURED',
    labelZh: '六邦精选秘器',
    aliases: Object.freeze([])
  }),
  Object.freeze({
    id: 'neutral_chile_nomad_horde',
    canonicalId: 'neutral_steppe_nomad_khanate',
    labelZh: '苍风敕勒游牧',
    aliases: Object.freeze(['neutral_chile_nomad_horde', 'neutral_steppe_nomad_khanate'])
  }),
  Object.freeze({
    id: 'neutral_emerald_druid_circle',
    canonicalId: 'neutral_druidic_grove_circle',
    labelZh: '古橡翡翠德鲁伊',
    aliases: Object.freeze(['neutral_emerald_druid_circle', 'neutral_druidic_grove_circle'])
  }),
  Object.freeze({
    id: 'neutral_astral_cloud_monastery',
    canonicalId: 'neutral_astral_monastic_order',
    labelZh: '云顶星穹隐修院',
    aliases: Object.freeze(['neutral_astral_cloud_monastery', 'neutral_astral_monastic_order'])
  }),
  Object.freeze({
    id: 'neutral_free_caravanserai_league',
    canonicalId: 'neutral_free_caravan_harbor_league',
    labelZh: '灰帆自由驿盟',
    aliases: Object.freeze(['neutral_free_caravanserai_league', 'neutral_free_caravan_harbor_league'])
  }),
  Object.freeze({
    id: 'neutral_fen_alchemist_apothecaries',
    canonicalId: 'neutral_mistfen_apothecary_coven',
    labelZh: '草泽炼金药庐',
    aliases: Object.freeze(['neutral_fen_alchemist_apothecaries', 'neutral_mistfen_apothecary_coven'])
  }),
  Object.freeze({
    id: 'neutral_mithril_clockwork_expedition',
    canonicalId: 'neutral_clockwork_relic_expedition',
    labelZh: '秘银发条考古团',
    aliases: Object.freeze(['neutral_mithril_clockwork_expedition', 'neutral_clockwork_relic_expedition'])
  })
]);

const FEATURED_NEUTRAL_GADGET_IDS = Object.freeze([
  'prop_bactrian_persian_heavy_saddle',
  'prop_nomad_fermented_kumis_skin',
  'prop_league_six_realms_taxfree_writ',
  'prop_camp_folding_canvas_pavilion',
  'prop_clockwork_brass_folding_spyglass',
  'prop_alchemist_glowspore_mist_disperser'
]);

const FALLBACK_NEUTRAL_FIELD_GADGETS = Object.freeze([
  Object.freeze({
    id: 'prop_bactrian_persian_heavy_saddle',
    nameZh: '双峰驼波斯重装驮鞍',
    factionId: 'neutral_chile_nomad_horde',
    factionNameZh: '苍风敕勒游牧帐邦',
    baseValue: 145,
    weightKg: 4.2,
    consumable: false,
    usageSummaryZh: '装配后随行驮畜（荒原双峰驼/灰耳驮驴/商骡）负重上限额外 +15kg，碎石陡坡零颠簸货损。'
  }),
  Object.freeze({
    id: 'prop_nomad_fermented_kumis_skin',
    nameZh: '敕勒发酵马奶酒囊',
    factionId: 'neutral_chile_nomad_horde',
    factionNameZh: '苍风敕勒游牧帐邦',
    baseValue: 36,
    weightKg: 1.2,
    consumable: true,
    usageSummaryZh: '饮用立即恢复 35 点行军耐力与 12 点生命，并获得暴风雪抗寒体质。'
  }),
  Object.freeze({
    id: 'prop_league_six_realms_taxfree_writ',
    nameZh: '六国免税通关火漆文书',
    factionId: 'neutral_free_caravanserai_league',
    factionNameZh: '灰帆自由行商驿盟',
    baseValue: 185,
    weightKg: 0.2,
    consumable: false,
    usageSummaryZh: '持有后所有城邦货栈与中立商站跨城跑商结算利润额外 +12%，免征官道过路厘金。'
  }),
  Object.freeze({
    id: 'prop_camp_folding_canvas_pavilion',
    nameZh: '折叠行军帆布帐篷',
    factionId: 'neutral_free_caravanserai_league',
    factionNameZh: '灰帆自由行商驿盟',
    baseValue: 125,
    weightKg: 4.8,
    consumable: false,
    usageSummaryZh: '可在荒野平地搭建防雨抗风宿营点执行完整长休，夜间遇袭率降低 40%。'
  }),
  Object.freeze({
    id: 'prop_clockwork_brass_folding_spyglass',
    nameZh: '黄铜折叠望远镜',
    factionId: 'neutral_mithril_clockwork_expedition',
    factionNameZh: '秘银发条考古勘探团',
    baseValue: 104,
    weightKg: 0.6,
    consumable: false,
    usageSummaryZh: '远距测绘 260m 内敌对据点兵种编成与头目破绽，首轮交战暴击率 +10%。'
  }),
  Object.freeze({
    id: 'prop_alchemist_glowspore_mist_disperser',
    nameZh: '微光孢子驱雾投瓶',
    factionId: 'neutral_fen_alchemist_apothecaries',
    factionNameZh: '迷雾草泽炼金药师泽寨',
    baseValue: 48,
    weightKg: 0.5,
    consumable: true,
    usageSummaryZh: '拔栓瞬间吹散半径 22m 内的沼泽死瘴与硫磺毒云，显形潜伏伏兵。'
  })
]);

/* ============================================================================
 * V13 FRAMELESS CONSOLE & DIEGETIC STYLESHEET INJECTOR (ZERO GAUSSIAN FILTER, 60FPS SAFE)
 * ============================================================================ */

let _v12DiegeticCssInjected = false;

export function ensureV12DiegeticStylesInjected() {
  if (_v12DiegeticCssInjected || typeof document === 'undefined') return;
  if (document.getElementById('v12-diegetic-walnut-and-tomes-css')) {
    _v12DiegeticCssInjected = true;
    return;
  }

  const styleEl = document.createElement('style');
  styleEl.id = 'v12-diegetic-walnut-and-tomes-css';
  styleEl.textContent = `
    /* ==== V12/V13 Diegetic Walnut Noticeboard & Embossed Leather Tome System ==== */
    .v10-modal-panel.v12-diegetic-shell {
      position: relative;
      width: min(1240px, 96vw);
      max-height: min(880px, 94vh);
      display: flex;
      flex-direction: column;
      background-color: #160f0a;
      background-image:
        radial-gradient(ellipse at 16% 18%, rgba(204, 132, 58, 0.16) 0%, transparent 56%),
        radial-gradient(ellipse at 85% 84%, rgba(138, 72, 28, 0.12) 0%, transparent 55%),
        repeating-linear-gradient(90deg, rgba(38, 24, 15, 0.34) 0px, rgba(24, 15, 9, 0.34) 3px, rgba(31, 20, 12, 0.34) 7px),
        linear-gradient(180deg, #21160e 0%, #160f0a 48%, #110b07 100%);
      color: #efe2c8;
      border: 3px solid #6b4e2b;
      box-shadow:
        inset 0 0 0 2px #0b0704,
        inset 0 0 0 5px rgba(177, 134, 72, 0.38),
        inset 0 0 42px rgba(0, 0, 0, 0.85),
        0 28px 68px rgba(0, 0, 0, 0.94);
      overflow: hidden;
    }

    .v12-iron-corners-layer {
      position: absolute;
      inset: 3px;
      pointer-events: none;
      z-index: 12;
    }
    .v12-iron-bracket {
      position: absolute;
    }
    .v12-iron-bracket.is-tl { top: 0; left: 0; }
    .v12-iron-bracket.is-tr { top: 0; right: 0; transform: scaleX(-1); }
    .v12-iron-bracket.is-bl { bottom: 0; left: 0; transform: scaleY(-1); }
    .v12-iron-bracket.is-br { bottom: 0; right: 0; transform: scale(-1, -1); }

    .v12-oil-icon-img {
      display: inline-block;
      object-fit: cover;
      border-radius: 3px;
      border: 1px solid rgba(215, 174, 105, 0.68);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.72);
      vertical-align: middle;
      flex-shrink: 0;
    }

    .v12-oil-portrait-img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 16%;
    }

    /* ---- Top Smoked Oak Crossbeam Header ---- */
    .v12-diegetic-shell .v10-modal-header.v12-oak-crossbeam-header {
      position: relative;
      z-index: 4;
      padding: 12px 24px;
      background:
        repeating-linear-gradient(0deg, rgba(48, 31, 18, 0.25) 0px, rgba(22, 14, 8, 0.25) 2px, transparent 4px),
        linear-gradient(180deg, #281a10 0%, #18100a 62%, #110b07 100%);
      border-bottom: 3px solid #6e4f2a;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.72), inset 0 -1px 0 rgba(238, 198, 128, 0.28);
    }

    .v12-crest-brass-bezel {
      width: 44px;
      height: 44px;
      padding: 3px;
      background: radial-gradient(circle, #46311a 0%, #171009 100%);
      border: 2px solid #c99b52;
      box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.8), 0 3px 10px rgba(0, 0, 0, 0.75);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .v12-crest-brass-bezel .v12-oil-icon-img {
      width: 100%;
      height: 100%;
      border: none;
    }

    .v12-brass-kicker-line {
      font-size: 11px;
      letter-spacing: 0.14em;
      color: #c89f5d;
      font-family: var(--font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
    }
    .v12-engraved-main-title {
      margin: 0;
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #f6deb0;
      text-shadow: 0 2px 6px rgba(0, 0, 0, 0.9);
      font-family: var(--font-serif, "Songti SC", "STZhongsong", Georgia, serif);
    }

    .v12-coffer-plaque {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 5px 12px;
      background: linear-gradient(180deg, #1f160e 0%, #120c07 100%);
      border: 1px solid #9e773e;
      box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.8);
      color: #f5d89a;
      font-size: 12.5px;
    }

    /* ==== 1. GUILD TWO-COLUMN THEATER LAYOUT (LOW-DENSITY BREATHING SPACE) ==== */
    .v12-guild-theater-grid {
      display: grid;
      grid-template-columns: 268px minmax(0, 1fr);
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }

    @media (max-width: 920px) {
      .v12-guild-theater-grid {
        grid-template-columns: 1fr;
        overflow-y: auto;
      }
    }

    .v12-guild-counter-rail {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 14px 14px 14px;
      background:
        radial-gradient(circle at 50% 15%, rgba(198, 128, 53, 0.15) 0%, transparent 60%),
        linear-gradient(180deg, #1d140d 0%, #140e09 55%, #0f0a06 100%);
      border-right: 3px solid #4d361d;
      box-shadow: inset -6px 0 16px rgba(0, 0, 0, 0.72);
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: #6e5233 #16100b;
    }

    .v12-counter-oil-frame {
      position: relative;
      width: 100%;
      height: 164px;
      padding: 4px;
      background: linear-gradient(145deg, #9f783d 0%, #4d3518 48%, #8c6630 100%);
      border: 1px solid #e0ba77;
      box-shadow:
        inset 0 0 0 2px #1a1108,
        0 8px 18px rgba(0, 0, 0, 0.82);
      flex-shrink: 0;
    }

    .v12-counter-oil-canvas {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #120c08;
      border: 1px solid #3c2914;
    }

    .v12-counter-oil-canvas::after {
      content: '';
      position: absolute;
      inset: 0;
      background:
        linear-gradient(180deg, rgba(12, 8, 5, 0.1) 52%, rgba(12, 8, 5, 0.88) 100%),
        radial-gradient(circle at 50% 42%, transparent 54%, rgba(10, 6, 3, 0.56) 100%);
      pointer-events: none;
    }

    .v12-counter-brass-nameplate {
      position: absolute;
      left: 8px;
      right: 8px;
      bottom: 5px;
      z-index: 2;
      padding: 3px 8px;
      background: linear-gradient(180deg, #3a2814 0%, #1e140a 100%);
      border: 1px solid #c99b52;
      box-shadow: 0 3px 9px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 232, 180, 0.28);
      text-align: center;
    }
    .v12-counter-brass-nameplate strong {
      display: block;
      font-size: 13px;
      color: #fae5b8;
      letter-spacing: 0.05em;
    }
    .v12-counter-brass-nameplate small {
      display: block;
      font-size: 10px;
      color: #cba66a;
    }

    .v12-counter-vellum-note {
      position: relative;
      padding: 9px 11px 8px;
      background: linear-gradient(165deg, #e7d7b8 0%, #d8c29a 65%, #cab083 100%);
      color: #291b0e;
      clip-path: polygon(1% 1.5%, 48% 0%, 99% 1.8%, 100% 52%, 98.6% 98.5%, 52% 100%, 0.8% 98.2%, 0% 46%);
      box-shadow: inset 0 0 22px rgba(88, 55, 22, 0.42);
      border-top: 2px solid #8c6839;
    }
    .v12-counter-note-quote {
      margin: 2px 0 0;
      font-size: 11.6px;
      line-height: 1.45;
      color: #281a0d;
      font-family: var(--font-serif, "Kaiti SC", "STKaiti", "Songti SC", serif);
    }
    .v12-counter-feedback-seal {
      margin-top: 6px;
      padding: 3px 7px;
      background: rgba(132, 26, 20, 0.14);
      border-left: 2px solid #841a14;
      color: #6e130e;
      font-size: 11px;
      font-weight: 700;
    }

    .v12-brass-npc-plaque-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .v12-brass-npc-plaque {
      display: flex;
      align-items: center;
      gap: 9px;
      width: 100%;
      padding: 6px 9px;
      background: linear-gradient(90deg, #21170f 0%, #17100a 100%);
      border: 1px solid #5c4324;
      box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.72);
      color: #d7c19c;
      text-align: left;
      cursor: pointer;
      transition: border-color 0.16s ease, transform 0.16s ease;
    }
    .v12-brass-npc-plaque:hover {
      border-color: #b98c46;
    }
    .v12-brass-npc-plaque.is-active {
      background: linear-gradient(90deg, #432c16 0%, #2a1b0d 100%);
      border-color: #e4bd74;
      box-shadow: inset 0 0 10px rgba(228, 189, 116, 0.22), 0 3px 10px rgba(0, 0, 0, 0.65);
      color: #fce7bc;
    }
    .v12-npc-cameo-ring {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      overflow: hidden;
      border: 1.5px solid #b98c46;
      flex-shrink: 0;
      background: #120c08;
    }
    .v12-npc-plaque-copy {
      display: flex;
      flex-direction: column;
      min-width: 0;
      line-height: 1.25;
    }
    .v12-npc-plaque-copy strong {
      font-size: 12.2px;
      color: inherit;
    }
    .v12-npc-plaque-copy small {
      font-size: 10.2px;
      color: #b89867;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .v12-blackiron-squad-plaque {
      margin-top: auto;
      padding: 10px 11px;
      background: linear-gradient(180deg, #1b1e24 0%, #111317 100%);
      border: 1.5px solid #6f5734;
      box-shadow: inset 0 0 14px rgba(0, 0, 0, 0.85), 0 4px 12px rgba(0, 0, 0, 0.65);
      color: #ead9b9;
    }
    .v12-squad-crest-head {
      display: flex;
      align-items: center;
      gap: 9px;
      padding-bottom: 6px;
      border-bottom: 1px solid rgba(176, 136, 76, 0.32);
    }
    .v12-squad-crest-medallion {
      width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle, #2a313d 0%, #101319 100%);
      border: 1px solid #c69a52;
      flex-shrink: 0;
    }
    .v12-squad-title-block strong {
      display: block;
      font-size: 13.5px;
      color: #f7dfb0;
    }
    .v12-squad-rank-sub {
      display: block;
      font-size: 11.2px;
      color: #d3ab68;
    }

    .v12-castiron-rank-notches {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      gap: 3px;
      margin: 7px 0;
    }
    .v12-iron-notch {
      padding: 2px 0;
      text-align: center;
      font-size: 10px;
      font-weight: 800;
      background: #0d0f13;
      border: 1px solid #2e323b;
      color: #676e7a;
    }
    .v12-iron-notch.is-reached {
      color: #cfa563;
      border-color: #6d532d;
      background: #1a1610;
    }
    .v12-iron-notch.is-current {
      background: linear-gradient(180deg, #b5822b 0%, #6d4910 100%);
      border-color: #fce6a6;
      color: #fff9e6;
      box-shadow: 0 0 6px rgba(217, 158, 56, 0.55);
    }

    .v12-brass-merit-counters {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-bottom: 6px;
    }
    .v12-merit-counter-cell {
      padding: 4px 7px;
      background: #14110d;
      border: 1px solid rgba(182, 140, 76, 0.4);
    }
    .v12-merit-counter-cell small {
      display: block;
      font-size: 9.8px;
      color: #a8906a;
    }
    .v12-merit-counter-cell strong {
      font-size: 11.8px;
      color: #f4d89e;
    }

    .v12-castiron-merit-groove {
      height: 5px;
      background: #0a0c0f;
      border: 1px solid #4c3b22;
      overflow: hidden;
    }
    .v12-castiron-merit-fill {
      height: 100%;
      background: linear-gradient(90deg, #7c4f16 0%, #c99238 65%, #f3d285 100%);
    }

    /* ==== Right Wide Smoked Walnut Noticeboard Stage ==== */
    .v12-guild-pinboard-stage {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      background:
        radial-gradient(circle at 50% 6%, rgba(214, 146, 68, 0.14) 0%, transparent 62%),
        repeating-linear-gradient(90deg, #1b120b 0px, #21160e 78px, #110b07 80px, #1d130c 158px);
    }

    .v12-bookmark-mortise-bar {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      padding: 10px 22px 0;
      background: linear-gradient(180deg, #120b07 0%, #1b120b 100%);
      border-bottom: 3px solid #5a3f21;
      box-shadow: inset 0 5px 10px rgba(0, 0, 0, 0.85);
      overflow-x: auto;
      flex-shrink: 0;
    }

    .v12-leather-bookmark-tab {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 16px 9px;
      background: linear-gradient(180deg, #2b1d13 0%, #1c130c 100%);
      border: 1px solid #6f502b;
      border-bottom: none;
      color: #cbb28a;
      font-family: var(--font-serif, "Songti SC", Georgia, serif);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: inset 0 1px 0 rgba(235, 198, 134, 0.2);
      transition: background 0.16s ease, color 0.16s ease;
      white-space: nowrap;
    }
    .v12-leather-bookmark-tab:hover {
      background: linear-gradient(180deg, #3b2719 0%, #261910 100%);
      color: #f4dfb7;
    }
    .v12-leather-bookmark-tab.is-active {
      background: linear-gradient(180deg, #741b16 0%, #4c100d 100%);
      border-color: #deb368;
      color: #fff2d4;
      box-shadow:
        inset 0 0 0 1px rgba(255, 224, 166, 0.25),
        0 -2px 10px rgba(0, 0, 0, 0.65);
    }

    .v12-leather-cat-rail {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 12px 22px 6px;
      align-items: center;
    }
    .v12-leather-cat-clip {
      position: relative;
      padding: 5px 15px 5px 12px;
      background: linear-gradient(90deg, #2a1c12 0%, #382517 100%);
      border: 1px solid #785730;
      color: #d7bf98;
      font-family: var(--font-serif, "Songti SC", Georgia, serif);
      font-size: 12px;
      font-weight: 700;
      clip-path: polygon(0 0, 92% 0, 100% 50%, 92% 100%, 0 100%);
      cursor: pointer;
      box-shadow: 0 3px 7px rgba(0, 0, 0, 0.55);
      transition: transform 0.14s ease, border-color 0.14s ease;
    }
    .v12-leather-cat-clip:hover {
      transform: translateY(-1px);
      border-color: #caa05a;
      color: #fae5b8;
    }
    .v12-leather-cat-clip.is-active {
      background: linear-gradient(90deg, #7c1d18 0%, #58120e 100%);
      border-color: #e6be74;
      color: #fff4da;
    }

    .v12-walnut-pinboard-scroll {
      flex: 1;
      overflow-y: auto;
      padding: 16px 24px 28px;
      scrollbar-width: thin;
      scrollbar-color: #6e5233 #16100b;
    }

    .v12-walnut-pinboard-scroll .v10-commission-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
      gap: 24px 22px;
      padding-top: 8px;
    }

    .v12-unregistered-induction-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      margin: 4px 22px 8px;
      padding: 10px 16px;
      background:
        radial-gradient(circle at 14% 50%, rgba(214, 152, 64, 0.2) 0%, transparent 58%),
        linear-gradient(90deg, #351812 0%, #24150e 60%, #1c120c 100%);
      border: 1.5px solid #d7a657;
      box-shadow:
        inset 0 0 14px rgba(226, 178, 96, 0.16),
        0 6px 16px rgba(0, 0, 0, 0.68);
      color: #f6e3bc;
    }
    .v12-induction-copy {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      font-size: 12.2px;
    }
    .v12-induction-copy strong {
      display: block;
      color: #ffe39e;
      font-size: 13px;
    }
    .v12-register-cta-glow {
      border-color: #f2c977 !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 236, 188, 0.45),
        0 0 12px rgba(218, 162, 72, 0.38) !important;
      flex-shrink: 0;
    }

    /* ==== Deckled Torn Parchment Sheet Pinned on Dark Walnut ==== */
    .v10-parchment-commission-card.v12-pinned-bounty-sheet {
      position: relative;
      background: transparent !important;
      border: none !important;
      padding: 8px 4px 6px !important;
      box-shadow: none !important;
      transform: rotate(var(--sheet-tilt, -0.8deg));
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .v10-parchment-commission-card.v12-pinned-bounty-sheet:hover {
      transform: rotate(0deg) translateY(-5px);
      z-index: 5;
    }

    .v12-parchment-drop-plate {
      position: relative;
      display: flex;
      flex-direction: column;
      height: 100%;
      filter: drop-shadow(0 11px 16px rgba(0, 0, 0, 0.72));
      transition: filter 0.2s ease;
    }
    .v10-parchment-commission-card.v12-pinned-bounty-sheet:hover .v12-parchment-drop-plate {
      filter: drop-shadow(0 16px 26px rgba(0, 0, 0, 0.85));
    }

    .v12-torn-parchment-surface {
      position: relative;
      display: flex;
      flex-direction: column;
      flex: 1;
      padding: 18px 20px 16px;
      background:
        radial-gradient(circle at 18% 20%, rgba(255, 248, 230, 0.45) 0%, transparent 52%),
        repeating-linear-gradient(180deg, rgba(120, 86, 44, 0.04) 0px, rgba(120, 86, 44, 0.04) 1px, transparent 1px, transparent 22px),
        linear-gradient(168deg, #ecdec3 0%, #dfc9a2 54%, #cfb283 100%);
      color: #26180c;
      box-shadow:
        inset 0 0 28px rgba(92, 62, 28, 0.42),
        inset 0 0 6px rgba(58, 35, 12, 0.48);
      clip-path: polygon(
        1.2% 0.9%, 13% 0.2%, 27% 1.1%, 44% 0.1%, 59% 0.9%, 75% 0.2%, 89% 1.0%, 98.8% 0.4%,
        99.7% 14%, 98.9% 31%, 99.8% 49%, 98.7% 68%, 99.6% 85%, 99.1% 99.1%,
        86% 99.8%, 70% 98.8%, 52% 99.7%, 34% 98.9%, 16% 99.8%, 1.0% 99.1%,
        0.2% 83%, 1.1% 64%, 0.2% 45%, 1.0% 24%
      );
    }

    .v10-parchment-commission-card.is-urgent-s .v12-torn-parchment-surface {
      background:
        radial-gradient(circle at 80% 15%, rgba(168, 38, 28, 0.13) 0%, transparent 50%),
        linear-gradient(168deg, #efe0c2 0%, #e1c598 54%, #cfa976 100%);
      box-shadow:
        inset 0 0 32px rgba(120, 42, 22, 0.42),
        inset 0 0 0 2px rgba(146, 36, 26, 0.35);
    }

    .v12-forged-nail-pin {
      position: absolute;
      top: -6px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 6;
      pointer-events: none;
    }

    .v12-wax-seal-corner {
      position: absolute;
      bottom: 10px;
      right: 126px;
      z-index: 4;
      pointer-events: none;
      opacity: 0.95;
      transform: rotate(-6deg);
    }

    .v11-enc-parchment-scroll .v12-wax-seal-corner {
      top: 14px;
      right: 18px;
      bottom: auto;
      transform: rotate(-5deg);
    }

    .v12-vermilion-stamp {
      position: absolute;
      top: 44px;
      right: 14px;
      z-index: 4;
      padding: 3px;
      border: 2px solid rgba(158, 28, 20, 0.74);
      color: rgba(158, 28, 20, 0.82);
      transform: rotate(-12deg);
      pointer-events: none;
      font-family: var(--font-serif, "Kaiti SC", "STKaiti", "Songti SC", serif);
    }
    .v12-vermilion-stamp-inner {
      display: block;
      padding: 2px 7px;
      border: 1px solid rgba(158, 28, 20, 0.62);
      font-size: 12px;
      font-weight: 900;
      letter-spacing: 0.14em;
    }

    .v12-bounty-rubric-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 6px;
      border-bottom: 1px solid rgba(98, 66, 32, 0.35);
    }
    .v12-bounty-cat-rubric {
      font-size: 11.5px;
      font-weight: 800;
      color: #7c1d18;
      letter-spacing: 0.06em;
      font-family: var(--font-serif, "Songti SC", serif);
    }
    .v12-bounty-tier-cluster {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11.5px;
      font-weight: 800;
      color: #5c370e;
    }
    .v12-bronze-stars-cluster {
      display: inline-flex;
      align-items: center;
      gap: 1px;
    }

    .v12-bounty-ink-title {
      margin: 8px 0 10px;
      font-size: 16.5px;
      font-weight: 900;
      color: #211308;
      letter-spacing: 0.04em;
      line-height: 1.32;
      font-family: var(--font-serif, "Songti SC", "STZhongsong", Georgia, serif);
    }

    .v12-bounty-quill-ledger {
      margin-top: auto;
      padding: 8px 8px 8px 4px;
      border-top: 3px double rgba(88, 58, 28, 0.52);
      border-bottom: 1px solid rgba(88, 58, 28, 0.36);
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .v12-quill-tally-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
      color: #2b1b0e;
    }
    .v12-quill-tally-left {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }
    .v12-quill-tally-row.is-done .v12-quill-tally-left span {
      text-decoration: line-through;
      color: #6b4c2b;
    }
    .v12-quill-tally-count {
      font-weight: 800;
      color: #6e1c16;
      white-space: nowrap;
      font-family: Georgia, "Songti SC", serif;
    }

    .v12-bounty-stipend-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: 42px;
      margin-top: 12px;
    }
    .v12-torn-parchment-surface .v10-comm-actions .crpg-brass-btn {
      padding: 6px 14px;
      font-size: 12.4px;
      letter-spacing: 0.05em;
    }
    .v12-torn-parchment-surface .v10-stamped-complete-badge {
      display: inline-flex;
      align-items: center;
      padding: 5px 10px;
      font-size: 11.4px;
      font-weight: 700;
      color: #6e1c16;
      border: 1px solid rgba(120, 32, 24, 0.45);
      background: rgba(120, 32, 24, 0.08);
    }
    .v12-stipend-ledger {
      display: flex;
      align-items: baseline;
      gap: 8px;
      font-size: 12px;
      color: #3a2512;
    }
    .v12-stipend-ledger strong {
      color: #781c16;
      font-size: 14px;
    }
    .v12-stipend-sub {
      font-size: 11px;
      color: #5c4022;
    }

    /* Dark Walnut Sub-Panels for Promotion, Mercenaries, Leaderboard & Empty Notice */
    .v12-diegetic-shell .v10-empty-parchment-notice {
      padding: 32px 24px;
      text-align: center;
      background: linear-gradient(170deg, #e5d4b3 0%, #d4bc92 100%);
      color: #2c1d0f;
      box-shadow: inset 0 0 26px rgba(88, 56, 22, 0.4), 0 10px 24px rgba(0, 0, 0, 0.65);
    }

    .v12-diegetic-shell .v10-promo-card,
    .v12-diegetic-shell .v10-promo-showcase {
      background: linear-gradient(170deg, #e7d7b8 0%, #d7c097 100%);
      color: #281a0d;
      border: 2px solid #8a6638;
      box-shadow: inset 0 0 30px rgba(88, 56, 22, 0.38), 0 14px 28px rgba(0, 0, 0, 0.72);
    }
    .v12-diegetic-shell .v10-promo-badge-box {
      background: #20160e;
      border: 1.5px solid #b58945;
      color: #f4deb2;
    }

    .v12-diegetic-shell .v10-merc-sec-heading,
    .v12-diegetic-shell .v10-sec-heading {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 6px 0 14px;
      padding-bottom: 7px;
      border-bottom: 1px solid rgba(196, 152, 82, 0.4);
      color: #f3d9a4;
      font-size: 15px;
    }

    .v12-diegetic-shell .v10-merc-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 16px;
      margin-bottom: 22px;
    }
    .v12-diegetic-shell .v10-merc-card {
      padding: 14px 16px;
      background: linear-gradient(180deg, #241911 0%, #18100a 100%);
      border: 1.5px solid #6e512c;
      box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.75), 0 8px 18px rgba(0, 0, 0, 0.65);
      color: #ead8b8;
    }
    .v12-merc-oil-frame {
      width: 60px;
      height: 60px;
      border: 2px solid #c69a52;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.75);
      overflow: hidden;
      flex-shrink: 0;
      background: #120c08;
    }
    .v12-diegetic-shell .v10-merc-sub,
    .v12-diegetic-shell .v10-merc-stats {
      color: #c5ae88;
    }
    .v12-diegetic-shell .v10-merc-passive {
      color: #7ee2a8;
      margin: 8px 0 10px;
      font-size: 12px;
    }

    .v12-diegetic-shell .v10-expedition-row {
      padding: 12px 16px;
      background: linear-gradient(90deg, #231810 0%, #19110b 100%);
      border: 1px solid #6b4e2a;
      color: #efe0c2;
    }
    .v12-diegetic-shell .v10-exp-meta {
      color: #c3ab84;
    }

    .v12-diegetic-shell .v10-guild-table {
      background: #1b130d;
      color: #ead9ba;
      border: 1.5px solid #6f522c;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.7);
    }
    .v12-diegetic-shell .v10-guild-table th {
      background: linear-gradient(180deg, #2f2013 0%, #1f150c 100%);
      color: #f5dba4;
      border-bottom: 2px solid #8a6738;
    }
    .v12-diegetic-shell .v10-guild-table td {
      border-bottom: 1px solid rgba(142, 106, 58, 0.28);
      color: #e7d5b4;
    }
    .v12-diegetic-shell .v10-guild-table tr.is-player-squad {
      background: rgba(180, 118, 32, 0.24);
    }

    /* ==== 2. SECONDARY MODALS: EMBOSSED OXHIDE LEATHER TOME ==== */
    .v12-diegetic-shell .v10-subtab-bar {
      background: linear-gradient(180deg, #130d08 0%, #1d140c 100%);
      border-bottom: 2px solid #6b4f2b;
      padding: 10px 24px 0;
      gap: 8px;
    }
    .v12-diegetic-shell .v10-subtab-btn {
      background: linear-gradient(180deg, #271b11 0%, #19110b 100%);
      border: 1px solid #6a4d29;
      border-bottom: none;
      color: #cbb28a;
      padding: 8px 18px;
    }
    .v12-diegetic-shell .v10-subtab-btn.is-active {
      background: linear-gradient(180deg, #6e1a15 0%, #48100d 100%);
      border-color: #e0b76d;
      color: #fff2d6;
    }

    .v12-diegetic-shell .v10-market-select {
      background: #17100a;
      color: #f2ddb3;
      border: 1px solid #8a6738;
      padding: 6px 11px;
      font-family: var(--font-serif, "Songti SC", serif);
    }

    /* ==========================================================================
     * ==== V13 WAVE-3 FRAMELESS BOTW ASYMMETRIC 3D VOXEL CAMPFIRE COOKING HUD ====
     * ========================================================================== */

    .v10-fullscreen-modal.v13-frameless-cooking-host {
      background:
        radial-gradient(ellipse at 60% 52%, rgba(255, 134, 34, 0.16) 0%, rgba(16, 10, 5, 0.42) 48%, rgba(6, 5, 4, 0.68) 100%) !important;
      padding: 18px 24px !important;
    }

    .v10-modal-panel.v13-botw-cooking-shell {
      position: relative;
      width: min(1180px, 96vw) !important;
      height: min(760px, 92vh);
      max-height: 92vh !important;
      display: grid !important;
      grid-template-columns: 320px minmax(0, 1fr);
      gap: 28px;
      align-items: stretch;
      background: transparent !important;
      background-image: none !important;
      border: none !important;
      box-shadow: none !important;
      overflow: visible !important;
      pointer-events: none;
      color: #efe2c8;
    }

    @media (max-width: 920px) {
      .v10-modal-panel.v13-botw-cooking-shell {
        grid-template-columns: 1fr;
        height: auto;
        overflow-y: auto !important;
        pointer-events: auto;
      }
    }

    /* ---- Left Floating Walnut Ingredient Satchel (~320px) ---- */
    .v13-pantry-satchel-col {
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      width: 320px;
      max-width: 100%;
      min-height: 0;
      padding: 14px 13px 14px;
      background:
        radial-gradient(circle at 20% 8%, rgba(212, 142, 62, 0.16) 0%, transparent 54%),
        linear-gradient(180deg, rgba(31, 21, 14, 0.95) 0%, rgba(18, 12, 8, 0.96) 100%);
      border: 1.5px solid rgba(164, 122, 66, 0.78);
      border-radius: 14px;
      box-shadow:
        inset 0 1px 0 rgba(248, 214, 152, 0.24),
        0 20px 44px rgba(0, 0, 0, 0.82);
    }

    .v13-satchel-head-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
      padding: 0 2px;
    }
    .v13-satchel-head-row h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 800;
      color: #f6ddb0;
      font-family: var(--font-serif, "Songti SC", Georgia, serif);
      letter-spacing: 0.06em;
    }
    .v13-active-buff-mini {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      background: rgba(98, 60, 24, 0.55);
      border: 1px solid rgba(224, 178, 98, 0.55);
      border-radius: 999px;
      font-size: 11px;
      color: #fae2b0;
      max-width: 165px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .v13-pantry-cat-tabs {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 5px;
      margin-bottom: 11px;
    }
    .v13-pantry-cat-tab {
      padding: 5px 0;
      background: rgba(18, 12, 7, 0.85);
      border: 1px solid rgba(114, 82, 44, 0.68);
      border-radius: 6px;
      color: #cbb288;
      font-size: 11.5px;
      text-align: center;
      cursor: pointer;
      transition: border-color 130ms ease, background 130ms ease, color 130ms ease;
    }
    .v13-pantry-cat-tab:hover {
      border-color: #c2934c;
      color: #f5e1b9;
    }
    .v13-pantry-cat-tab.is-active {
      background: linear-gradient(180deg, #6d2219 0%, #43120d 100%);
      border-color: #edc478;
      color: #fff4da;
      font-weight: 700;
    }

    .v13-pantry-tile-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 9px;
      overflow-y: auto;
      padding: 2px 3px 4px 1px;
      align-content: start;
      flex: 1;
      min-height: 0;
    }

    .v13-pantry-ing-tile {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 12px 4px 9px;
      min-height: 94px;
      background: linear-gradient(180deg, rgba(42, 28, 18, 0.9) 0%, rgba(24, 16, 10, 0.94) 100%);
      border: 1px solid rgba(116, 84, 46, 0.72);
      border-radius: 9px;
      color: #f1dfc0;
      cursor: pointer;
      box-shadow: inset 0 1px 0 rgba(255, 224, 168, 0.12), 0 4px 10px rgba(0, 0, 0, 0.45);
      transition: transform 120ms ease, border-color 140ms ease, background 140ms ease;
    }
    .v13-pantry-ing-tile.has-stock:hover {
      border-color: #f2c572;
      background: linear-gradient(180deg, rgba(64, 41, 24, 0.96) 0%, rgba(35, 22, 13, 0.98) 100%);
      transform: translateY(-2px);
    }
    .v13-pantry-ing-tile.is-queued {
      border-color: #f7cf80;
      box-shadow:
        inset 0 0 0 1px rgba(247, 207, 128, 0.42),
        0 0 12px rgba(235, 142, 46, 0.3);
    }
    .v13-pantry-ing-tile.no-stock {
      opacity: 0.34;
      cursor: not-allowed;
      border-color: rgba(70, 50, 28, 0.45);
    }

    .v13-tile-qty-badge {
      position: absolute;
      top: 4px;
      right: 5px;
      z-index: 2;
      padding: 1px 5px;
      background: rgba(14, 9, 5, 0.88);
      border: 1px solid rgba(204, 158, 86, 0.55);
      border-radius: 999px;
      font-size: 10.5px;
      font-weight: 700;
      color: #fae0a8;
      line-height: 1.25;
    }
    .v13-tile-queued-dot {
      position: absolute;
      top: 5px;
      left: 6px;
      z-index: 2;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(180deg, #b83324 0%, #731810 100%);
      border: 1px solid #f6cf82;
      font-size: 9.5px;
      font-weight: 800;
      color: #fff6e0;
    }

    .v13-tile-icon-well {
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 4px;
    }
    .v13-tile-name {
      font-size: 11.5px;
      font-weight: 600;
      line-height: 1.2;
      text-align: center;
      color: inherit;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }

    .v13-ing-oil-medallion {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 7px;
      border: 1.5px solid #dba95b;
      background: #140d07;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.76), inset 0 0 0 1px rgba(255, 232, 178, 0.22);
      overflow: visible;
      flex-shrink: 0;
    }
    .v13-ing-oil-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 5.5px;
      display: block;
    }
    .v13-ing-oil-medallion.glaze-gold .v13-ing-oil-img { filter: saturate(1.18) sepia(0.16) brightness(1.06); }
    .v13-ing-oil-medallion.glaze-crimson .v13-ing-oil-img { filter: hue-rotate(-14deg) saturate(1.24) contrast(1.04); }
    .v13-ing-oil-medallion.glaze-emerald .v13-ing-oil-img { filter: hue-rotate(18deg) saturate(1.22) brightness(1.04); }
    .v13-ing-oil-medallion.glaze-frost .v13-ing-oil-img { filter: hue-rotate(8deg) saturate(1.12) brightness(1.1); }
    .v13-ing-oil-medallion.glaze-amber .v13-ing-oil-img { filter: sepia(0.24) saturate(1.25) brightness(1.03); }
    .v13-ing-oil-medallion.glaze-violet .v13-ing-oil-img { filter: hue-rotate(24deg) saturate(1.2); }
    .v13-ing-oil-medallion.glaze-ocean .v13-ing-oil-img { filter: saturate(1.18) contrast(1.05); }
    .v13-ing-oil-medallion.glaze-cream .v13-ing-oil-img { filter: saturate(0.88) brightness(1.14) contrast(1.02); }
    .v13-ing-oil-medallion.glaze-ember .v13-ing-oil-img { filter: hue-rotate(-8deg) saturate(1.3) contrast(1.06); }
    .v13-ing-oil-medallion.glaze-truffle .v13-ing-oil-img { filter: sepia(0.32) contrast(1.12) brightness(0.94); }

    .v13-ing-corner-emblem {
      position: absolute;
      right: -4px;
      bottom: -4px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle, #2a1b0e 0%, #120b05 100%);
      border: 1px solid #eab968;
      border-radius: 50%;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.9);
      pointer-events: none;
    }

    /* ---- Center-Right Open Frameless 3D Micro-Voxel Campfire Stage ---- */
    .v13-campfire-stage-col {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      min-width: 0;
      min-height: 0;
      padding: 2px 0;
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      pointer-events: none;
    }

    /* Top Minimalist Floating 4-Utensil Plaques + Subtle Journal & Close Controls */
    .v13-utensil-top-hud-bar {
      pointer-events: auto;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-shrink: 0;
    }

    .v13-utensil-switcher-bar {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 9px;
      background: transparent;
      border: none;
      padding: 0;
    }

    .v13-utensil-plaque-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px 7px 10px;
      background: linear-gradient(180deg, rgba(34, 23, 15, 0.92) 0%, rgba(20, 13, 8, 0.95) 100%);
      border: 1.5px solid rgba(132, 96, 52, 0.76);
      border-radius: 999px;
      color: #d9c29b;
      cursor: pointer;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(244, 206, 140, 0.18);
      transition: transform 120ms ease, border-color 150ms ease, background 150ms ease, box-shadow 150ms ease;
    }
    .v13-utensil-plaque-btn:hover {
      border-color: #d4a459;
      color: #fae6bd;
      transform: translateY(-1px);
    }
    .v13-utensil-plaque-btn.is-active {
      background:
        radial-gradient(circle at 22% 50%, rgba(242, 132, 42, 0.32) 0%, transparent 70%),
        linear-gradient(180deg, rgba(72, 41, 19, 0.96) 0%, rgba(38, 21, 10, 0.98) 100%);
      border-color: #f6ce7c;
      color: #fff4d8;
      box-shadow:
        0 0 18px rgba(235, 132, 38, 0.38),
        0 10px 24px rgba(0, 0, 0, 0.76),
        inset 0 1px 0 rgba(255, 236, 188, 0.42);
    }
    .v13-utensil-emblem-box {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(212, 166, 94, 0.72);
      background: #140c07;
      flex-shrink: 0;
    }
    .v13-utensil-emblem-box .v12-oil-icon-img {
      width: 100%;
      height: 100%;
      border: none;
      border-radius: 50%;
    }
    .v13-utensil-plaque-copy strong {
      font-size: 13.8px;
      font-weight: 800;
      font-family: var(--font-serif, "Songti SC", Georgia, serif);
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    .v13-stage-top-right-tools {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .v13-journal-subtle-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 13px;
      background: linear-gradient(180deg, rgba(34, 23, 15, 0.92) 0%, rgba(19, 13, 8, 0.95) 100%);
      border: 1px solid rgba(146, 108, 58, 0.78);
      border-radius: 999px;
      color: #dfc698;
      font-size: 12px;
      font-family: var(--font-serif, "Songti SC", Georgia, serif);
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.62);
      transition: border-color 140ms ease, color 140ms ease;
    }
    .v13-journal-subtle-btn:hover,
    .v13-journal-subtle-btn.is-open {
      border-color: #f0c878;
      color: #fff3d4;
    }

    /* Center Extra-Large Frameless 3D Micro-Voxel Stove Stage (680x410, Feathered Ellipse, ZERO Box Border!) */
    .v13-stage-utensil-showcase {
      position: relative;
      width: 100%;
      flex: 1;
      min-height: 416px;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }

    .v13-voxel-stove-stage-box {
      pointer-events: auto;
      position: relative;
      width: min(704px, 100%);
      height: 428px;
      display: flex;
      align-items: center;
      justify-content: center;
      background:
        radial-gradient(ellipse 40% 34% at 50% 66%, rgba(255, 114, 24, 0.34) 0%, rgba(186, 62, 12, 0.14) 44%, rgba(48, 16, 6, 0.04) 68%, transparent 78%),
        radial-gradient(ellipse 48% 44% at 50% 42%, rgba(10, 16, 28, 0.34) 0%, rgba(8, 12, 20, 0.16) 54%, transparent 76%);
      border: none !important;
      box-shadow: none !important;
      cursor: grab;
      user-select: none;
    }
    .v13-voxel-stove-stage-box:active {
      cursor: grabbing;
    }
    .v13-voxel-stove-canvas {
      width: 680px;
      max-width: 100%;
      height: 410px;
      display: block;
      background: transparent;
      border: none !important;
      -webkit-mask-image: radial-gradient(ellipse 50% 49% at 50% 50%, #000 76%, rgba(0, 0, 0, 0) 100%);
      mask-image: radial-gradient(ellipse 50% 49% at 50% 50%, #000 76%, rgba(0, 0, 0, 0) 100%);
    }
    .v13-voxel-orbit-hint {
      position: absolute;
      left: 50%;
      bottom: 4px;
      transform: translateX(-50%);
      z-index: 3;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 3px 13px;
      border-radius: 999px;
      background: rgba(20, 12, 7, 0.88);
      border: 1px solid rgba(226, 179, 108, 0.34);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.42);
      font-size: 11px;
      line-height: 1.35;
      color: rgba(248, 226, 184, 0.84);
      white-space: nowrap;
      pointer-events: none;
      letter-spacing: 0.08em;
    }

    /* Elegant Side-Popping Steaming Dish Card Beside the 3D Voxel Utensil */
    @keyframes v13DishRevealFloatIn {
      from { opacity: 0; transform: translate3d(14px, -46%, 0) scale(0.96); }
      to { opacity: 1; transform: translate3d(0, -50%, 0) scale(1); }
    }
    .v13-dish-reveal-card.v13-dish-side-popover {
      pointer-events: auto;
      position: absolute;
      right: 4px;
      top: 50%;
      transform: translate3d(0, -50%, 0);
      width: min(296px, 86%);
      z-index: 9;
      padding: 16px 18px 15px;
      background:
        radial-gradient(circle at 50% 10%, rgba(255, 246, 224, 0.62) 0%, transparent 58%),
        linear-gradient(170deg, #efe2c8 0%, #dfc89e 58%, #cfb17f 100%);
      border: 2px solid #b58640;
      border-radius: 12px;
      color: #26180b;
      box-shadow:
        inset 0 0 0 1px rgba(255, 244, 216, 0.5),
        0 20px 46px rgba(0, 0, 0, 0.88);
      text-align: center;
      animation: v13DishRevealFloatIn 200ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .v13-dish-reveal-card.is-royal-crit {
      border-color: #f6ca6e;
      box-shadow:
        0 0 28px rgba(242, 174, 58, 0.46),
        0 20px 46px rgba(0, 0, 0, 0.9);
    }
    .v13-reveal-kicker-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 11px;
      background: linear-gradient(180deg, #6e1b14 0%, #460f0b 100%);
      border: 1px solid #dfb062;
      border-radius: 999px;
      color: #fde9be;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
    }
    .v13-reveal-title-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 11px;
      margin: 10px 0 8px;
    }
    .v13-reveal-dish-icon {
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle, #382413 0%, #191008 100%);
      border: 2px solid #b58642;
      border-radius: 10px;
      flex-shrink: 0;
    }
    .v13-reveal-title-copy {
      text-align: left;
      min-width: 0;
    }
    .v13-reveal-title-copy h3 {
      margin: 0;
      font-size: 17px;
      font-weight: 800;
      color: #241407;
      font-family: var(--font-serif, "Songti SC", Georgia, serif);
      line-height: 1.25;
    }
    .v13-reveal-utensil-meta {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 3px;
    }
    .v13-reveal-buff-plaque {
      padding: 7px 10px;
      margin-bottom: 12px;
      background: rgba(112, 26, 18, 0.11);
      border: 1px solid rgba(124, 52, 26, 0.36);
      border-radius: 7px;
      color: #5e150e;
      font-size: 12.2px;
      font-weight: 700;
      line-height: 1.38;
    }
    .v13-reveal-actions-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
    }

    /* Bottom Floating Dock: 5 Rounded Wooden Trays + Prominent Copper Ignite Button */
    .v13-hearth-bottom-dock {
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      width: 100%;
      flex-shrink: 0;
    }

    .v13-trays-and-ignite-bar {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 16px;
      padding: 10px 20px;
      background: linear-gradient(180deg, rgba(30, 20, 13, 0.88) 0%, rgba(17, 11, 7, 0.92) 100%);
      border: 1.5px solid rgba(152, 112, 60, 0.68);
      border-radius: 999px;
      box-shadow:
        0 16px 36px rgba(0, 0, 0, 0.78),
        inset 0 1px 0 rgba(248, 212, 148, 0.2);
    }

    .v13-toss-plates-row {
      display: flex;
      align-items: center;
      gap: 11px;
    }

    .v13-toss-plate-slot {
      position: relative;
      width: 68px;
      height: 68px;
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 0;
      background:
        radial-gradient(circle at 50% 44%, #2d1d11 0%, #1a1009 68%, #120b06 100%);
      border: 2px solid #75552e;
      box-shadow:
        inset 0 4px 10px rgba(0, 0, 0, 0.86),
        inset 0 -1px 0 rgba(235, 192, 122, 0.24),
        0 4px 10px rgba(0, 0, 0, 0.62);
      color: #8f744e;
      cursor: default;
      transition: transform 120ms ease, border-color 140ms ease, box-shadow 140ms ease;
    }
    .v13-toss-plate-slot::after {
      content: '';
      position: absolute;
      inset: 5px;
      border-radius: 50%;
      border: 1px dashed rgba(178, 136, 76, 0.34);
      pointer-events: none;
    }
    .v13-toss-plate-slot.is-filled {
      background:
        radial-gradient(circle at 50% 42%, #59351a 0%, #2a180b 75%, #190f07 100%);
      border-color: #f0c26e;
      cursor: pointer;
      box-shadow:
        inset 0 0 10px rgba(246, 188, 92, 0.24),
        0 0 14px rgba(226, 132, 38, 0.32),
        0 5px 12px rgba(0, 0, 0, 0.74);
    }
    .v13-toss-plate-slot.is-filled::after {
      display: none;
    }
    .v13-toss-plate-slot.is-filled:hover {
      border-color: #ffe3a4;
      transform: translateY(-3px);
    }
    .v13-plate-short-tag {
      position: absolute;
      bottom: -8px;
      left: 50%;
      transform: translateX(-50%);
      padding: 1px 6px;
      background: rgba(20, 13, 8, 0.94);
      border: 1px solid rgba(218, 172, 96, 0.65);
      border-radius: 999px;
      font-size: 10px;
      color: #fae3b4;
      white-space: nowrap;
      pointer-events: none;
    }

    .v13-hearth-cta-cluster {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding-left: 6px;
    }
    .v13-btn-withdraw {
      padding: 8px 14px !important;
      border-radius: 999px !important;
      font-size: 12.5px !important;
    }
    .v13-btn-ignite-cook {
      min-width: 168px;
      padding: 12px 24px !important;
      border-radius: 999px !important;
      font-size: 15.5px !important;
      font-weight: 800 !important;
      letter-spacing: 0.08em !important;
      background: linear-gradient(180deg, #b8431e 0%, #7c220d 58%, #541407 100%) !important;
      border: 1.5px solid #f7cf80 !important;
      color: #fff6e0 !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 236, 190, 0.55),
        0 0 22px rgba(235, 102, 34, 0.48),
        0 8px 18px rgba(0, 0, 0, 0.82) !important;
    }
    .v13-btn-ignite-cook:hover:not(:disabled) {
      filter: brightness(1.08);
      transform: translateY(-1px);
    }
    .v13-btn-ignite-cook:disabled {
      opacity: 0.42;
      box-shadow: none !important;
    }

    /* Slim Floating Meal Box Capsule Row (Hidden when empty) */
    .v13-mealbox-floating-row {
      display: flex;
      align-items: center;
      gap: 8px;
      max-width: 100%;
      overflow-x: auto;
      padding: 4px 12px;
      background: rgba(20, 13, 8, 0.82);
      border: 1px solid rgba(138, 102, 54, 0.55);
      border-radius: 999px;
    }
    .v13-mealbox-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 3px 8px 3px 6px;
      background: rgba(38, 25, 16, 0.92);
      border: 1px solid rgba(146, 108, 58, 0.65);
      border-radius: 999px;
      color: #f2e1c0;
      font-size: 11.5px;
      flex-shrink: 0;
    }
    .v13-mealbox-pill.is-royal {
      border-color: #ecc06c;
    }
    .v13-mealbox-pill strong {
      font-size: 11.5px;
      color: #fae5b8;
      white-space: nowrap;
    }

    /* Floating Recipe Notes Popover Drawer */
    .v13-comprehended-drawer-popover {
      pointer-events: auto;
      position: absolute;
      top: 52px;
      right: 0;
      width: min(320px, 92vw);
      max-height: 460px;
      z-index: 14;
      display: flex;
      flex-direction: column;
      background: linear-gradient(180deg, rgba(33, 22, 14, 0.98) 0%, rgba(19, 13, 8, 0.98) 100%);
      border: 1.5px solid #c69850;
      border-radius: 12px;
      box-shadow: 0 22px 48px rgba(0, 0, 0, 0.92);
      color: #eedbb8;
      overflow: hidden;
    }
    .v13-drawer-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
      background: rgba(45, 30, 18, 0.95);
      border-bottom: 1px solid #6e512c;
    }
    .v13-drawer-head strong {
      font-size: 13.8px;
      color: #f7deb0;
      font-family: var(--font-serif, "Songti SC", Georgia, serif);
    }
    .v13-drawer-body {
      flex: 1;
      overflow-y: auto;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .v13-drawer-note-card {
      padding: 9px 11px;
      background: linear-gradient(170deg, #e7d7b8 0%, #d7c097 100%);
      border: 1px solid #8c6839;
      border-radius: 7px;
      color: #281a0d;
    }
    .v13-drawer-note-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 4px;
    }
    .v13-drawer-note-top strong {
      font-size: 13px;
      color: #231408;
    }
    .v13-drawer-note-utensil {
      font-size: 10.5px;
      padding: 1px 6px;
      background: rgba(68, 42, 18, 0.14);
      border: 1px solid rgba(108, 70, 30, 0.4);
      border-radius: 999px;
      color: #5b3816;
      font-weight: 700;
    }
    .v13-drawer-note-ings {
      font-size: 11px;
      color: #4a3118;
      margin-bottom: 6px;
    }
    .v13-drawer-empty-hint {
      padding: 22px 12px;
      text-align: center;
      font-size: 12px;
      line-height: 1.5;
      color: #bba27b;
    }

    /* ==========================================================================
     * ==== V13 LOW-DENSITY REGIONAL TRADE COUNTER & FISHING CATCH POSTER ====
     * ========================================================================== */

    .v12-diegetic-shell .v10-trade-header {
      background: linear-gradient(180deg, #23170f 0%, #160f0a 100%);
    }
    .v12-merchant-oil-portrait {
      width: 52px;
      height: 52px;
      border: 2px solid #c89b52;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.8);
      overflow: hidden;
      flex-shrink: 0;
      background: #120c08;
    }

    .v12-diegetic-shell .v10-trade-body {
      padding: 20px 24px 26px !important;
    }
    .v12-diegetic-shell .v10-trade-item-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(268px, 1fr));
      gap: 16px !important;
    }

    .v12-diegetic-shell .v10-trade-item-card.v13-low-density-trade-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      padding: 16px 18px !important;
      background: linear-gradient(180deg, #241911 0%, #17100a 100%);
      border: 1.5px solid #6b4e2a;
      border-radius: 8px;
      box-shadow: inset 0 1px 0 rgba(244, 206, 140, 0.14), 0 8px 20px rgba(0, 0, 0, 0.56);
      color: #efe0c2;
      transition: transform 130ms ease, border-color 140ms ease;
    }
    .v12-diegetic-shell .v10-trade-item-card.v13-low-density-trade-card:hover {
      border-color: #cfa058;
      transform: translateY(-2px);
    }
    .v12-diegetic-shell .v10-trade-item-card.is-origin-abundant {
      border-color: rgba(62, 201, 128, 0.62);
    }
    .v12-diegetic-shell .v10-trade-item-card.is-high-demand-gold {
      border-color: rgba(242, 192, 92, 0.78);
    }

    .v13-trade-card-head {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .v13-trade-card-title-wrap {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .v13-trade-card-name-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .v13-trade-card-name-row strong {
      font-size: 14.5px;
      font-weight: 800;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .v13-trade-price-meta-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .v13-trade-unit-price {
      font-size: 15px;
      font-weight: 800;
      color: #f7d996;
    }
    .v13-trade-pct-badge {
      display: inline-flex;
      align-items: center;
      padding: 1px 7px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.02em;
    }
    .v13-trade-pct-badge.is-discount {
      background: rgba(22, 101, 52, 0.42);
      border: 1px solid rgba(74, 222, 128, 0.65);
      color: #86efac;
    }
    .v13-trade-pct-badge.is-surge {
      background: rgba(146, 64, 14, 0.45);
      border: 1px solid rgba(251, 191, 36, 0.72);
      color: #fde047;
    }
    .v13-trade-pct-badge.is-neutral {
      background: rgba(68, 50, 32, 0.45);
      border: 1px solid rgba(168, 132, 84, 0.45);
      color: #cbb48c;
    }
    .v13-trade-stock-tag {
      margin-left: auto;
      font-size: 11px;
      color: #a9906a;
    }

    .v13-trade-card-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-top: 10px;
      border-top: 1px solid rgba(142, 104, 56, 0.26);
    }

    .v13-arb-compact-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 18px;
      padding: 12px 16px;
      background: rgba(22, 15, 9, 0.85);
      border: 1px solid rgba(148, 110, 60, 0.5);
      border-radius: 8px;
    }
    .v13-arb-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 11px;
      background: rgba(42, 28, 17, 0.9);
      border: 1px solid rgba(218, 172, 92, 0.45);
      border-radius: 999px;
      font-size: 12px;
      color: #eedab5;
    }
    .v13-arb-chip em {
      font-style: normal;
      font-weight: 800;
      color: #fde047;
    }

    .v12-diegetic-shell .v10-craft-col,
    .v12-diegetic-shell .v10-craft-recipe-row,
    .v12-diegetic-shell .v10-socketing-workbench {
      background: linear-gradient(180deg, #231810 0%, #17100a 100%);
      border: 1.5px solid #6a4d29;
      border-radius: 7px;
      box-shadow: inset 0 0 16px rgba(0, 0, 0, 0.72);
      color: #ebd9b9;
    }
    .v12-diegetic-shell .v10-caravan-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
      gap: 18px;
    }
    .v12-diegetic-shell .v10-caravan-card {
      padding: 16px 18px;
      background: linear-gradient(168deg, #e7d7b8 0%, #d6be94 100%);
      border: 1.5px solid #8c6839;
      border-radius: 8px;
      box-shadow: inset 0 0 24px rgba(88, 56, 22, 0.36), 0 8px 18px rgba(0, 0, 0, 0.6);
      color: #27190c;
    }

    /* ---- 3D Fishing Tackle Console & Size-Quality Hero Catch Poster ---- */
    .v10-fishing-dock-console.v12-oak-tackle-box {
      padding: 16px 18px;
      background:
        radial-gradient(circle at 15% 15%, rgba(196, 132, 60, 0.16) 0%, transparent 55%),
        linear-gradient(180deg, rgba(29, 21, 14, 0.95) 0%, rgba(17, 12, 8, 0.96) 100%);
      border: 1.5px solid #96703d;
      border-radius: 12px;
      box-shadow:
        inset 0 1px 0 rgba(248, 214, 152, 0.22),
        0 20px 48px rgba(0, 0, 0, 0.88);
      color: #efe0c2;
    }

    .v13-fish-catch-poster {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 16px;
      margin-top: 10px;
      background:
        radial-gradient(circle at 16% 50%, rgba(235, 172, 64, 0.18) 0%, transparent 62%),
        linear-gradient(180deg, #271b11 0%, #18100a 100%);
      border: 1.5px solid #a87e43;
      border-radius: 10px;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.72);
    }
    .v13-fish-catch-poster.is-crown-catch {
      border-color: #f7cf78;
      box-shadow:
        0 0 20px rgba(242, 184, 68, 0.34),
        0 10px 26px rgba(0, 0, 0, 0.8);
    }
    .v13-catch-poster-body {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .v13-catch-poster-headline {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .v13-catch-name-cluster {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .v13-catch-quality-stamp {
      padding: 2px 8px;
      background: linear-gradient(180deg, #741e16 0%, #4a100b 100%);
      border: 1px solid #e4b768;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 800;
      color: #fff2d2;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }
    .v13-fish-catch-poster.is-crown-catch .v13-catch-quality-stamp {
      background: linear-gradient(180deg, #b57d1e 0%, #744c0c 100%);
      border-color: #fef08a;
      color: #fffbeb;
    }
    .v13-catch-fish-title {
      font-size: 17px;
      font-weight: 900;
      color: #fae5b8;
      font-family: var(--font-serif, "Songti SC", Georgia, serif);
      letter-spacing: 0.04em;
    }
    .v13-catch-size-hero {
      font-size: 22px;
      font-weight: 900;
      color: #fde047;
      letter-spacing: 0.02em;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.85);
    }
    .v13-catch-size-hero small {
      font-size: 12px;
      font-weight: 700;
      margin-left: 2px;
      color: #e5c378;
    }

    .v13-catch-tri-stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }
    .v13-catch-stat-cell {
      padding: 5px 9px;
      background: rgba(16, 11, 7, 0.78);
      border: 1px solid rgba(162, 122, 66, 0.42);
      border-radius: 6px;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
    }
    .v13-catch-stat-cell small {
      font-size: 10.5px;
      color: #b59a70;
    }
    .v13-catch-stat-cell strong {
      font-size: 12.5px;
      color: #f6dfb2;
    }

    .v12-oak-tackle-box .v10-fish-dex-grid {
      gap: 10px !important;
    }
    .v12-oak-tackle-box .v10-fish-dex-card {
      padding: 9px 11px;
      background: linear-gradient(180deg, #241910 0%, #18110b 100%);
      border: 1px solid #6a4e2a;
      border-radius: 7px;
      color: #ebd9b8;
    }

    /* ==== 3. V11 EXPANSION PANELS SHARED DIEGETIC SURFACES ==== */
    .v12-diegetic-shell .v11-lab-gate-card,
    .v12-diegetic-shell .v11-forge-section,
    .v12-diegetic-shell .v11-forge-bottom-bar,
    .v12-diegetic-shell .v11-mount-card,
    .v12-diegetic-shell .v11-homestead-toolbar,
    .v12-diegetic-shell .v11-plot-card,
    .v12-diegetic-shell .v11-livestock-card,
    .v12-diegetic-shell .v11-buy-livestock-box,
    .v12-diegetic-shell .v11-buy-species-card,
    .v12-diegetic-shell .v11-artisan-card,
    .v12-diegetic-shell .v11-seed-shop-item,
    .v12-diegetic-shell .v11-overskill-card,
    .v12-diegetic-shell .v11-dividend-header-box,
    .v12-diegetic-shell .v11-contract-card,
    .v12-diegetic-shell .v11-kingdom-card {
      background: linear-gradient(180deg, #231810 0%, #17100a 100%) !important;
      border: 1.5px solid #6d502b !important;
      box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.76), 0 8px 18px rgba(0, 0, 0, 0.62);
      color: #ecdbb9 !important;
    }

    .v12-diegetic-shell .v11-forge-option-card {
      background: #1a120c !important;
      border: 1px solid #5f4524 !important;
      color: #dbc39c !important;
    }
    .v12-diegetic-shell .v11-forge-option-card.is-selected {
      background: linear-gradient(180deg, #5c1813 0%, #380e0b 100%) !important;
      border-color: #e4bc72 !important;
      color: #fff3d6 !important;
    }

    .v12-diegetic-shell .v11-lab-gate-lore,
    .v12-diegetic-shell .v11-lab-theme-sub,
    .v12-diegetic-shell .v11-mount-lore,
    .v12-diegetic-shell .v11-kingdom-lore,
    .v12-diegetic-shell .v11-overskill-effect,
    .v12-diegetic-shell .v11-overskill-quote {
      color: #cbb48e !important;
    }

    .v12-boss-oil-frame {
      position: relative;
      width: 68px;
      height: 68px;
      border: 2px solid #c99b52;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.82);
      overflow: hidden;
      flex-shrink: 0;
      background: #120c08;
    }

    .v12-mount-oil-frame {
      position: relative;
      width: 98px;
      height: 98px;
      border: 2px solid #c99b52;
      box-shadow: 0 6px 14px rgba(0, 0, 0, 0.82);
      overflow: hidden;
      flex-shrink: 0;
      background: #120c08;
    }

    .v12-livestock-oil-frame {
      width: 64px;
      height: 64px;
      border: 1.5px solid #b98c46;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.75);
      overflow: hidden;
      flex-shrink: 0;
      background: #120c08;
    }

    .v12-diegetic-shell .v11-enc-sidebar {
      background: #160f0a !important;
      border: 1px solid #5f4524 !important;
    }
    .v12-diegetic-shell .v11-enc-list-item {
      background: #21160f !important;
      border-bottom: 1px solid rgba(138, 102, 56, 0.32) !important;
      color: #dec7a0 !important;
    }
    .v12-diegetic-shell .v11-enc-list-item.is-selected {
      background: linear-gradient(90deg, #681914 0%, #3d0e0b 100%) !important;
      color: #fff2d5 !important;
      border-left: 3px solid #e5bd73 !important;
    }
    .v12-diegetic-shell .v11-enc-parchment-scroll {
      position: relative;
      background:
        radial-gradient(circle at 20% 18%, rgba(255, 248, 232, 0.42) 0%, transparent 55%),
        linear-gradient(168deg, #eadbc0 0%, #dcc59d 56%, #ccb082 100%);
      color: #26180c;
      border: 2px solid #8c6838;
      box-shadow: inset 0 0 32px rgba(88, 56, 22, 0.42), 0 12px 28px rgba(0, 0, 0, 0.75);
    }
    .v12-enc-vignette-banner {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 12px;
      padding-bottom: 10px;
      border-bottom: 3px double rgba(88, 58, 28, 0.48);
    }
    .v12-enc-oil-portrait {
      width: 84px;
      height: 84px;
      border: 2px solid #7c5627;
      box-shadow: 0 5px 12px rgba(36, 22, 10, 0.45);
      overflow: hidden;
      flex-shrink: 0;
      background: #18100a;
    }
    .v12-diegetic-shell .v11-enc-choice-btn {
      background: linear-gradient(90deg, #241810 0%, #312015 100%) !important;
      border: 1.5px solid #8a6738 !important;
      color: #f4e0b6 !important;
    }
    .v12-diegetic-shell .v11-enc-choice-btn:hover {
      border-color: #f0ca7d !important;
      background: linear-gradient(90deg, #5e1712 0%, #3b0e0b 100%) !important;
    }

    .v11-celestial-wheel-inner.v12-astrolabe-popover {
      background:
        radial-gradient(circle at 50% 20%, rgba(196, 142, 68, 0.16) 0%, transparent 62%),
        linear-gradient(180deg, #171310 0%, #0e0b09 100%);
      border: 2px solid #9e7840;
      box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.88), 0 20px 50px rgba(0, 0, 0, 0.92);
      color: #efe0c2;
    }

    /* ==== 4. 6PX DARK WALNUT & ANTIQUE BRONZE CUSTOM SCROLLBARS ==== */
    .v12-diegetic-shell,
    .v12-diegetic-shell *,
    .v13-botw-cooking-shell,
    .v13-botw-cooking-shell *,
    .v12-walnut-scroll,
    .v12-oak-tackle-box,
    .v12-oak-tackle-box *,
    .v12-astrolabe-popover,
    .v12-astrolabe-popover * {
      scrollbar-width: thin;
      scrollbar-color: #6e5233 #16100b;
    }
    .v12-diegetic-shell::-webkit-scrollbar,
    .v12-diegetic-shell ::-webkit-scrollbar,
    .v13-botw-cooking-shell ::-webkit-scrollbar,
    .v12-walnut-scroll::-webkit-scrollbar,
    .v12-oak-tackle-box ::-webkit-scrollbar,
    .v12-astrolabe-popover ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    .v12-diegetic-shell::-webkit-scrollbar-track,
    .v12-diegetic-shell ::-webkit-scrollbar-track,
    .v13-botw-cooking-shell ::-webkit-scrollbar-track,
    .v12-walnut-scroll::-webkit-scrollbar-track,
    .v12-oak-tackle-box ::-webkit-scrollbar-track,
    .v12-astrolabe-popover ::-webkit-scrollbar-track {
      background: #16100b;
      border-left: 1px solid rgba(180, 140, 82, 0.18);
    }
    .v12-diegetic-shell::-webkit-scrollbar-thumb,
    .v12-diegetic-shell ::-webkit-scrollbar-thumb,
    .v13-botw-cooking-shell ::-webkit-scrollbar-thumb,
    .v12-walnut-scroll::-webkit-scrollbar-thumb,
    .v12-oak-tackle-box ::-webkit-scrollbar-thumb,
    .v12-astrolabe-popover ::-webkit-scrollbar-thumb {
      background: linear-gradient(180deg, #7a5c38, #4e3922);
      border-radius: 3px;
      border: 1px solid rgba(224, 185, 115, 0.35);
    }

    /* ==== 5. WROUGHT-IRON & BRONZE EMBOSSED CLOSE BADGE ==== */
    .codex-close-btn:not(.crpg-brass-btn):not(.crpg-close-medallion),
    .v12-forged-close-badge:not(.crpg-close-medallion) {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      padding: 0;
      appearance: none;
      -webkit-appearance: none;
      background: linear-gradient(180deg, #2b1e16, #17100b);
      border: 1px solid #9c7a44;
      border-radius: 50%;
      color: #e8cfa1;
      box-shadow:
        inset 0 1px 0 rgba(242, 210, 152, 0.28),
        inset 0 -1px 0 rgba(10, 6, 4, 0.85),
        0 4px 12px rgba(0, 0, 0, 0.76);
      cursor: pointer;
      flex-shrink: 0;
      transition: background 150ms ease, border-color 150ms ease, color 150ms ease, transform 120ms ease;
    }
    .codex-close-btn:not(.crpg-brass-btn):not(.crpg-close-medallion):hover,
    .v12-forged-close-badge:not(.crpg-close-medallion):hover {
      background: linear-gradient(180deg, #631a16, #350c0a);
      border-color: #f0ca78;
      color: #fff4d8;
      transform: translateY(-1px);
    }

    /* ==== 6. V15 WAYSTATION TRANSPORT BEAST HIRE BAR & GUILD DARK-TERRITORY PURIFICATION BOUNTIES ==== */
    .v15-waystation-beast-strip {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
      padding: 12px 14px;
      background: linear-gradient(180deg, #21160e 0%, #160f0a 100%);
      border: 1.5px solid #7d5c32;
      border-radius: 8px;
      box-shadow: inset 0 1px 0 rgba(245, 212, 148, 0.16), 0 6px 16px rgba(0, 0, 0, 0.56);
    }
    .v15-waystation-beast-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }
    .v15-waystation-beast-title {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 13.5px;
      font-weight: 800;
      color: #f3dfb6;
      letter-spacing: 0.03em;
    }
    .v15-waystation-active-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 700;
      background: rgba(34, 62, 42, 0.55);
      border: 1px solid rgba(134, 239, 172, 0.52);
      color: #bbf7d0;
    }
    .v15-waystation-active-pill.is-idle {
      background: rgba(58, 42, 26, 0.55);
      border-color: rgba(176, 138, 82, 0.45);
      color: #cbb38a;
    }
    .v15-waystation-beast-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    @media (max-width: 860px) {
      .v15-waystation-beast-grid {
        grid-template-columns: 1fr;
      }
    }
    .v15-beast-offer-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 12px;
      background: linear-gradient(180deg, #2a1d13 0%, #1b120c 100%);
      border: 1px solid rgba(152, 114, 62, 0.62);
      border-radius: 7px;
      color: #eedbc0;
      transition: border-color 140ms ease, transform 120ms ease;
    }
    .v15-beast-offer-card:hover {
      border-color: #e4b96b;
    }
    .v15-beast-offer-card.is-active-companion {
      border-color: #86efac;
      box-shadow: inset 0 0 0 1px rgba(134, 239, 172, 0.28);
    }
    .v15-beast-offer-top {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
    }
    .v15-beast-offer-top strong {
      font-size: 13.5px;
      font-weight: 800;
      color: #fae6be;
    }
    .v15-beast-state-tag {
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 10.5px;
      font-weight: 700;
      background: rgba(24, 82, 46, 0.65);
      border: 1px solid rgba(134, 239, 172, 0.6);
      color: #dcfce7;
      white-space: nowrap;
    }
    .v15-beast-perk-line {
      font-size: 11.5px;
      line-height: 1.35;
      color: #d6be96;
    }
    .v15-beast-cta-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .v15-beast-cta-row .crpg-brass-btn {
      flex: 1;
      justify-content: center;
      padding: 4px 8px;
      font-size: 11.5px;
    }

    /* Guild Noticeboard — Five Hostile Dark-Territory Purification Commissions */
    .v12-leather-cat-clip.is-dark-purification-clip {
      border-color: #8b6b43;
      background: linear-gradient(180deg, #241d29 0%, #151118 100%);
      color: #e6cfa8;
    }
    .v12-leather-cat-clip.is-dark-purification-clip.is-active {
      border-color: #e2b870;
      background: linear-gradient(180deg, #3a2434 0%, #1e131c 100%);
      color: #fff3d6;
    }
    .v15-dark-territories-overview-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin: 0 0 14px;
      padding: 8px 11px;
      background: linear-gradient(90deg, #17131c 0%, #1d1614 100%);
      border: 1px solid rgba(154, 122, 78, 0.52);
      border-radius: 7px;
    }
    .v15-dark-territory-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 9px;
      background: rgba(16, 13, 20, 0.88);
      border: 1px solid rgba(164, 132, 88, 0.44);
      border-radius: 999px;
      font-size: 11px;
      color: #dfd0b4;
    }
    .v15-dark-territory-chip strong {
      color: #f3d7a2;
      font-weight: 700;
    }
    .v12-pinned-bounty-sheet.is-dark-purification .v12-torn-parchment-surface {
      background:
        radial-gradient(circle at 86% 14%, rgba(36, 26, 42, 0.16) 0%, transparent 48%),
        linear-gradient(168deg, #e5d6bb 0%, #d5be99 58%, #c4a87e 100%);
      border: 1.5px solid #4a3933;
      box-shadow:
        inset 0 0 22px rgba(34, 22, 28, 0.32),
        0 10px 22px rgba(0, 0, 0, 0.68);
    }
    .v15-dark-territory-plaque {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 5px;
      margin: 2px 0 7px;
      padding: 4px 8px;
      background: linear-gradient(90deg, #1d1722 0%, #2a1f24 100%);
      border: 1px solid #6e543b;
      border-left: 3px solid var(--dark-faction-accent, #c89d5c);
      border-radius: 4px;
      color: #ead8b8;
      font-size: 11px;
      line-height: 1.3;
    }
    .v15-dark-wax-faction-tag {
      font-weight: 800;
      color: #f5deb3;
      letter-spacing: 0.03em;
    }
    .v15-dark-region-hint {
      color: #c9b596;
      font-size: 10.5px;
    }
    .v12-leather-cat-clip.is-neutral-enclave-clip {
      border-color: #9e824d;
      background: linear-gradient(180deg, #2d2417 0%, #1d170e 100%);
      color: #f3dfb8;
    }
    .v12-leather-cat-clip.is-neutral-enclave-clip.is-active {
      border-color: #e6ba6c;
      background: linear-gradient(180deg, #4b381f 0%, #2c2011 100%);
      color: #fff8e8;
    }
    .v16-neutral-comm-plaque {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 5px;
      margin: 2px 0 7px;
      padding: 4px 8px;
      background: linear-gradient(90deg, #2b2216 0%, #1f1911 100%);
      border: 1px solid #967744;
      border-left: 3px solid #c99a4e;
      border-radius: 4px;
      color: #f2e1c0;
      font-size: 11px;
      line-height: 1.3;
    }
    .v16-neutral-gadget-counter {
      margin: 12px 0 16px;
      padding: 12px 14px;
      background: linear-gradient(180deg, #221911 0%, #16100b 100%);
      border: 1.5px solid rgba(192, 150, 84, 0.54);
      border-radius: 7px;
      box-shadow: inset 0 1px 0 rgba(246, 218, 165, 0.14), 0 8px 20px rgba(0, 0, 0, 0.56);
    }
    .v16-ngc-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 9px;
    }
    .v16-ngc-title {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13.5px;
      font-weight: 800;
      color: #f5dfaf;
      letter-spacing: 0.03em;
    }
    .v16-ngc-filter-bar {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 5px;
      margin-bottom: 10px;
    }
    .v16-ngc-filter-pill {
      padding: 3px 9px;
      background: #271d14;
      border: 1px solid rgba(182, 140, 76, 0.44);
      border-radius: 999px;
      color: #dfcba7;
      font-family: inherit;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .v16-ngc-filter-pill:hover,
    .v16-ngc-filter-pill.is-active {
      background: #4e331b;
      border-color: #eab763;
      color: #fff8ea;
    }
    .v16-ngc-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 10px;
    }
    .v16-ngc-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 11px;
      background: linear-gradient(180deg, #291e14 0%, #1b140d 100%);
      border: 1px solid rgba(178, 136, 74, 0.44);
      border-radius: 5px;
    }
    .v16-ngc-card-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .v16-ngc-card-top strong {
      font-size: 13px;
      color: #f7e6c4;
    }
    .v16-ngc-faction-tag {
      display: inline-block;
      margin-top: 2px;
      font-size: 10.5px;
      color: #cba972;
    }
    .v16-ngc-desc {
      margin: 4px 0 0;
      font-size: 11.3px;
      line-height: 1.4;
      color: #d8c6a6;
    }
    .v16-ngc-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
      padding-top: 6px;
      border-top: 1px solid rgba(178, 136, 74, 0.2);
    }

    /* V17 (W11-09): 万邦盟约与跨城产业链看板 (Crisp Walnut & Aged Parchment Board) */
    .v17-alliance-chain-board {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 4px 2px 12px;
      color: #efe0c4;
    }
    .v17-acb-hero-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      padding: 10px 14px;
      background: linear-gradient(180deg, #241910 0%, #160f0a 100%);
      border: 1px solid #a87e43;
      border-left: 4px solid #deb062;
      border-radius: 5px;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.65);
    }
    .v17-acb-hero-titles strong {
      display: block;
      font-size: 15px;
      color: #f8dfa8;
      letter-spacing: 0.04em;
    }
    .v17-acb-hero-titles span {
      display: block;
      margin-top: 2px;
      font-size: 11.5px;
      color: #cfb994;
    }
    .v17-acb-sim-toggles {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
    }
    .v17-acb-sim-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 30px;
      padding: 0 10px;
      background: #1a120c;
      border: 1px solid #856334;
      border-radius: 4px;
      color: #dfd0b4;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .v17-acb-sim-pill.is-active {
      background: linear-gradient(180deg, #4b2b12 0%, #2b1709 100%);
      border-color: #ebb963;
      color: #fff3d6;
    }
    .v17-acb-section-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      padding-bottom: 5px;
      border-bottom: 1px solid rgba(188, 143, 78, 0.35);
    }
    .v17-acb-section-head h4 {
      margin: 0;
      font-size: 13.5px;
      color: #f5d79b;
      letter-spacing: 0.04em;
    }
    .v17-acb-section-head small {
      color: #c7b18c;
      font-size: 11px;
    }
    .v17-treaty-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
      gap: 10px;
    }
    .v17-treaty-card {
      display: flex;
      flex-direction: column;
      gap: 7px;
      padding: 10px 12px;
      background: linear-gradient(180deg, #21170f 0%, #150e09 100%);
      border: 1px solid rgba(182, 139, 76, 0.48);
      border-radius: 5px;
      box-shadow: inset 0 1px 0 rgba(255, 224, 166, 0.08);
    }
    .v17-treaty-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .v17-treaty-top strong {
      font-size: 13px;
      color: #f8e5c0;
    }
    .v17-treaty-tier-badge {
      padding: 2px 7px;
      border-radius: 3px;
      background: #2f2011;
      border: 1px solid #cf9d4c;
      color: #ffdca0;
      font-size: 10.5px;
      font-weight: 800;
      white-space: nowrap;
    }
    .v17-treaty-bar-track {
      height: 7px;
      background: #0d0906;
      border: 1px solid rgba(182, 139, 76, 0.36);
      border-radius: 3px;
      overflow: hidden;
    }
    .v17-treaty-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #8e6129 0%, #e4b25c 100%);
    }
    .v17-treaty-meta {
      font-size: 11px;
      line-height: 1.38;
      color: #d3bfa0;
    }
    .v17-treaty-perk {
      font-size: 11px;
      font-weight: 700;
      color: #a6d9a8;
    }
    .v17-treaty-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-top: auto;
      padding-top: 5px;
      border-top: 1px solid rgba(182, 139, 76, 0.2);
    }
    .v17-chain-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .v17-chain-card {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      background: linear-gradient(180deg, #1f160e 0%, #140d08 100%);
      border: 1px solid rgba(190, 146, 80, 0.5);
      border-radius: 5px;
    }
    .v17-chain-stages {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 5px;
    }
    .v17-chain-node {
      padding: 4px 8px;
      background: #281c12;
      border: 1px solid rgba(188, 144, 78, 0.42);
      border-radius: 3px;
      font-size: 11px;
      color: #f0dfc2;
    }
    .v17-chain-node small {
      display: block;
      font-size: 9.8px;
      color: #c5ab82;
    }
    .v17-chain-arrow {
      color: #deb062;
      font-weight: 900;
      font-size: 12px;
    }
    .v17-chain-profit-box {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
      min-width: 158px;
      padding-left: 10px;
      border-left: 1px solid rgba(188, 144, 78, 0.28);
    }
    .v17-chain-net-gold {
      font-size: 15px;
      font-weight: 900;
      color: #fbd38d;
    }
    .v17-chain-roi-tag {
      padding: 1px 6px;
      background: #152919;
      border: 1px solid #5aa369;
      border-radius: 3px;
      color: #b9f3c3;
      font-size: 10.5px;
      font-weight: 800;
    }

    /* V18 (R3-05): 迷宫饭魔物预处理与大铁锅料理手札 + 异界公会 F~SSS 铭牌/魔石天平/真眼水晶祭坛 (60FPS Solid Walnut & Black-Iron) */
    .v18-cook-mode-switch-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 32px;
      padding: 0 12px;
      background: linear-gradient(180deg, #2a1b10 0%, #170f09 100%);
      border: 1px solid #b58947;
      border-radius: 5px;
      color: #f6dfb2;
      font-family: inherit;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.65);
    }
    .v18-cook-mode-switch-pill.is-active {
      background: linear-gradient(180deg, #613513 0%, #361b08 100%);
      border-color: #facc15;
      color: #fffbeb;
      box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.35), 0 4px 12px rgba(0, 0, 0, 0.72);
    }
    .v18-dm-codex-shell {
      width: min(1320px, 96vw);
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      background: linear-gradient(180deg, #1d140d 0%, #120c08 100%);
      border: 2px solid #9d753d;
      border-radius: 8px;
      box-shadow: 0 22px 54px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(255, 229, 174, 0.18);
      color: #efe0c4;
      overflow: hidden;
      position: relative;
    }
    .v18-dm-codex-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      padding: 10px 16px;
      background: linear-gradient(180deg, #281b11 0%, #170f0a 100%);
      border-bottom: 1.5px solid #8c6634;
    }
    .v18-dm-title-cluster {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .v18-dm-title-cluster h2 {
      margin: 0;
      font-size: 17px;
      color: #fbe2ae;
      letter-spacing: 0.04em;
    }
    .v18-dm-step-tabs {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .v18-dm-step-btn {
      height: 30px;
      padding: 0 11px;
      background: #18100a;
      border: 1px solid #7c5b2f;
      border-radius: 4px;
      color: #d9c5a0;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .v18-dm-step-btn.is-active {
      background: linear-gradient(180deg, #523014 0%, #2d1809 100%);
      border-color: #f4c468;
      color: #fff6de;
    }
    .v18-dm-codex-shell {
      background: #10151f !important;
      border: 2px solid #d4a454 !important;
      box-shadow: inset 0 0 0 1px rgba(248, 216, 148, 0.25), 0 18px 46px rgba(0, 0, 0, 0.92) !important;
    }
    .v18-dm-stratum-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      padding: 7px 14px;
      background: #0d121a;
      border-bottom: 1px solid rgba(212, 164, 84, 0.42);
    }
    .v18-dm-stratum-tabs {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }
    .v18-stratum-tab-btn {
      padding: 4px 11px;
      background: #151c28;
      border: 1px solid rgba(206, 162, 88, 0.52);
      border-radius: 4px;
      color: #e8d8b9;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .v18-stratum-tab-btn.is-active {
      background: linear-gradient(180deg, #4b2d12 0%, #2a1708 100%);
      border-color: #facc15;
      box-shadow: inset 0 1px 0 rgba(255, 240, 194, 0.35);
      color: #fff7df;
    }
    .v18-detox-tool-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px;
      background: #141d2b;
      border: 1px solid #eab308;
      border-radius: 3px;
      color: #fef08a;
      font-size: 10.5px;
      font-weight: 800;
    }
    .v18-stratum-mini-tag {
      display: inline-block;
      padding: 1px 6px;
      background: #172232;
      border: 1px solid rgba(147, 197, 253, 0.48);
      border-radius: 3px;
      color: #dbeafe;
      font-size: 10px;
      font-weight: 700;
    }
    .v18-nutri-radar-combo {
      display: grid;
      grid-template-columns: 112px 1fr;
      gap: 10px;
      align-items: center;
      padding: 7px 9px;
      background: #0d121b;
      border: 1px solid rgba(210, 164, 88, 0.44);
      border-radius: 5px;
      margin-top: 3px;
    }
    .v18-nutri-radar-box {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .v18-brass-market-ticker-board {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 10px 11px;
      background: linear-gradient(180deg, #151c28 0%, #0d121b 100%);
      border: 1.5px solid #d4a454;
      box-shadow: inset 0 0 0 1px rgba(250, 204, 21, 0.22);
      border-radius: 6px;
      text-align: center;
    }
    .v18-dm-codex-grid {
      display: grid;
      grid-template-columns: 424px 1fr;
      gap: 11px;
      padding: 10px 14px 12px;
      overflow-y: auto;
      max-height: calc(90vh - 102px);
    }
    .v18-dm-codex-grid.is-single-step {
      grid-template-columns: 1fr;
    }
    @media (max-width: 1040px) {
      .v18-dm-codex-grid {
        grid-template-columns: 1fr;
      }
    }
    .v18-dm-prep-column,
    .v18-dm-feast-column {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    .v18-walnut-subpanel {
      background: linear-gradient(180deg, #22170f 0%, #160f09 100%);
      border: 1px solid rgba(186, 142, 76, 0.52);
      border-radius: 6px;
      padding: 10px 12px;
      box-shadow: inset 0 1px 0 rgba(255, 232, 185, 0.08);
    }
    .v18-panel-head-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      padding-bottom: 6px;
      border-bottom: 1px solid rgba(186, 142, 76, 0.3);
      margin-bottom: 8px;
    }
    .v18-panel-head-row h3 {
      margin: 0;
      font-size: 14px;
      color: #f8dea7;
    }
    .v18-filter-chip-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-bottom: 8px;
    }
    .v18-filter-chip {
      padding: 3px 9px;
      background: #17100a;
      border: 1px solid #75552c;
      border-radius: 3px;
      color: #d6c29f;
      font-family: inherit;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .v18-filter-chip.is-active {
      background: #462810;
      border-color: #eab308;
      color: #fff7dd;
    }
    .v18-monster-ing-scroll {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(186px, 1fr));
      gap: 7px;
      max-height: 280px;
      overflow-y: auto;
      padding-right: 3px;
    }
    .v18-monster-ing-card {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 7px 9px;
      background: #19110b;
      border: 1px solid rgba(176, 134, 72, 0.42);
      border-radius: 5px;
      color: #efe0c4;
      text-align: left;
      font-family: inherit;
      cursor: pointer;
    }
    .v18-monster-ing-card.is-selected {
      border-color: #facc15;
      background: linear-gradient(180deg, #2f1d0e 0%, #1b1109 100%);
      box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.32);
    }
    .v18-monster-ing-card.is-prepped {
      border-left: 3px solid #eab308;
    }
    .v18-gold-2x-seal {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px;
      background: linear-gradient(180deg, #5c3b09 0%, #331f04 100%);
      border: 1px solid #facc15;
      border-radius: 3px;
      color: #fef08a;
      font-size: 10.5px;
      font-weight: 900;
      letter-spacing: 0.02em;
    }
    .v18-raw-hazard-tag {
      display: inline-flex;
      align-items: center;
      padding: 2px 6px;
      background: #331311;
      border: 1px solid #b91c1c;
      border-radius: 3px;
      color: #fecaca;
      font-size: 10.5px;
      font-weight: 700;
    }
    .v18-prep-inspector-parchment {
      background: linear-gradient(180deg, #2b1e13 0%, #1d140c 100%);
      border: 1px solid #c5974d;
      border-left: 4px solid #eab308;
      border-radius: 5px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .v18-prep-rule-line {
      font-size: 11.5px;
      line-height: 1.45;
      color: #ead8b8;
    }
    .v18-prep-rule-line strong {
      color: #fde68a;
    }
    .v18-dm-recipe-strip {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(205px, 1fr));
      gap: 7px;
      max-height: 215px;
      overflow-y: auto;
      padding-right: 3px;
    }
    .v18-dm-recipe-pick-card {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 8px;
      background: #18100a;
      border: 1px solid rgba(176, 134, 72, 0.44);
      border-radius: 5px;
      color: #f1e2c6;
      text-align: left;
      font-family: inherit;
      cursor: pointer;
    }
    .v18-dm-recipe-pick-card.is-selected {
      background: linear-gradient(180deg, #35200f 0%, #1d1209 100%);
      border-color: #facc15;
    }
    .v18-dm-featured-showcase {
      display: grid;
      grid-template-columns: 205px 1fr;
      gap: 14px;
      padding: 12px;
      background: linear-gradient(180deg, #271b11 0%, #18100a 100%);
      border: 1.5px solid #c7984e;
      border-radius: 6px;
    }
    @media (max-width: 760px) {
      .v18-dm-featured-showcase {
        grid-template-columns: 1fr;
      }
    }
    .v18-dm-flavor-prose {
      margin: 4px 0;
      padding: 8px 10px;
      background: rgba(15, 10, 6, 0.66);
      border-left: 3px solid #deb062;
      border-radius: 3px;
      font-size: 12px;
      line-height: 1.55;
      color: #f2e4ca;
    }
    .v18-nutrition-4d-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px 12px;
      margin-top: 4px;
    }
    .v18-nutri-bar-cell {
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 11px;
    }
    .v18-nutri-bar-head {
      display: flex;
      justify-content: space-between;
      color: #e6d3b3;
      font-weight: 700;
    }
    .v18-nutri-track {
      height: 7px;
      background: #0d0805;
      border: 1px solid rgba(188, 144, 78, 0.36);
      border-radius: 3px;
      overflow: hidden;
    }
    .v18-nutri-fill {
      height: 100%;
    }
    .v18-tactical-resist-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 6px;
    }
    .v18-tactical-resist-pill {
      padding: 2px 8px;
      background: #172722;
      border: 1px solid #34d399;
      border-radius: 3px;
      color: #bbf7d0;
      font-size: 10.8px;
      font-weight: 800;
    }
    .v18-tasting-roundtable-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    @media (max-width: 760px) {
      .v18-tasting-roundtable-grid {
        grid-template-columns: 1fr;
      }
    }
    .v18-companion-taste-card {
      display: flex;
      gap: 9px;
      padding: 8px 10px;
      background: linear-gradient(180deg, #161e2c 0%, #0f141e 100%);
      border: 1.5px solid #d9a94e;
      box-shadow: inset 0 0 0 1px rgba(250, 204, 21, 0.22), 0 4px 12px rgba(0, 0, 0, 0.65);
      border-radius: 5px;
    }
    .v18-companion-taste-avatar {
      width: 44px;
      height: 44px;
      flex-shrink: 0;
      border-radius: 50%;
      overflow: hidden;
      border: 1.5px solid #d9a44e;
      background: #120c08;
    }
    .v18-companion-taste-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .v18-taste-attitude-badge {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 3px;
      background: #3d2210;
      border: 1px solid #eab308;
      color: #fde68a;
      font-size: 10px;
      font-weight: 800;
      margin-left: 5px;
    }
    .v18-companion-taste-line {
      margin: 4px 0 0;
      font-size: 11.5px;
      line-height: 1.46;
      color: #efe0c4;
    }

    /* Guild Isekai Counter: F~SSS Metal Nameplates, Brass Core Balance & Golden Hexagram Appraisal Altar */
    @keyframes v18HexagramSpin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .v18-hex-spin-ring {
      transform-origin: 50% 50%;
      transform-box: view-box;
      animation: v18HexagramSpin 26s linear infinite;
    }
    .v18-isekai-guild-hub {
      display: flex;
      flex-direction: column;
      gap: 9px;
      padding: 2px 2px 10px;
      color: #efe0c4;
    }
    .v18-isekai-guild-hub .v18-walnut-subpanel {
      padding: 7px 10px;
    }
    .v18-isekai-guild-hub .v18-panel-head-row {
      padding-bottom: 4px;
      margin-bottom: 6px;
      gap: 6px;
    }
    .v18-isekai-guild-hub .v18-panel-head-row h3 {
      font-size: 13px;
    }
    .v18-isekai-dual-pillars {
      display: grid;
      grid-template-columns: 1.05fr 1fr;
      gap: 12px;
      align-items: stretch;
    }
    @media (max-width: 1020px) {
      .v18-isekai-dual-pillars {
        grid-template-columns: 1fr;
      }
    }
    .v18-rank-plate-gallery {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
    }
    @media (max-width: 960px) {
      .v18-rank-plate-gallery {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    .v18-rank-plate-card {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-height: 98px;
      max-height: 105px;
      padding: 6px 8px;
      background: linear-gradient(180deg, #221810 0%, #140d09 100%);
      border: 1px solid rgba(182, 140, 76, 0.45);
      border-radius: 5px;
      position: relative;
      overflow: hidden;
    }
    .v18-rank-plate-card.is-current {
      border: 1.5px solid #facc15;
      background: linear-gradient(180deg, #332110 0%, #1a1008 100%);
      box-shadow: 0 0 0 1px rgba(250, 204, 21, 0.32);
    }
    .v18-rank-plate-card.is-locked {
      opacity: 0.82;
    }
    .v18-core-exchange-layout {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .v18-isekai-guild-hub .v18-brass-market-ticker-board {
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
      text-align: left;
      gap: 10px;
      padding: 6px 9px;
    }
    .v18-core-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
      max-height: 256px;
      overflow-y: auto;
      padding-right: 3px;
    }
    .v18-core-item-card {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 6px 8px;
      background: #1a120c;
      border: 1px solid rgba(182, 140, 76, 0.44);
      border-radius: 5px;
    }
    .v18-appraisal-altar-layout {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .v18-unappraised-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
      max-height: 238px;
      overflow-y: auto;
      padding-right: 3px;
    }
    .v18-unappraised-relic-row {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 6px 9px;
      background: #19110b;
      border: 1px solid rgba(182, 140, 76, 0.45);
      border-radius: 5px;
    }
    .v18-golden-hexagram-reveal-card {
      display: grid;
      grid-template-columns: 92px 1fr;
      gap: 10px;
      padding: 8px 10px;
      background: linear-gradient(180deg, #2b1d0e 0%, #170f08 100%);
      border: 1.5px solid #facc15;
      border-radius: 6px;
      box-shadow: inset 0 0 18px rgba(250, 204, 21, 0.14), 0 6px 18px rgba(0, 0, 0, 0.68);
    }
    @media (max-width: 700px) {
      .v18-golden-hexagram-reveal-card {
        grid-template-columns: 1fr;
      }
    }
    .v18-hexagram-seal-column {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .v18-hex-rarity-crest {
      padding: 2px 8px;
      background: #422006;
      border: 1px solid #fde047;
      border-radius: 3px;
      color: #fef08a;
      font-size: 10.5px;
      font-weight: 900;
      text-align: center;
    }
    .v18-hex-method-kicker {
      font-size: 11px;
      color: #fcd34d;
      font-weight: 800;
    }
    .v18-hex-title-line small {
      display: block;
      font-size: 11px;
      color: #cbb592;
    }
    .v18-hex-title-line h4 {
      margin: 2px 0 4px;
      font-size: 17px;
      color: #fff7d6;
    }
    .v18-hex-value-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 12px;
      color: #f3dfc1;
    }
    .v18-hex-gain-tag {
      padding: 1px 7px;
      background: #14301c;
      border: 1px solid #4ade80;
      border-radius: 3px;
      color: #bbf7d0;
      font-size: 11px;
      font-weight: 800;
    }
    .v18-hex-stat-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin: 7px 0;
    }
    .v18-hex-stat-pill {
      padding: 2px 8px;
      background: #2f1f10;
      border: 1px solid #eab308;
      border-radius: 3px;
      color: #fef08a;
      font-size: 11px;
      font-weight: 800;
    }
    .v18-hex-lore-text {
      margin: 5px 0;
      font-size: 12px;
      line-height: 1.5;
      color: #ead8b8;
    }
    .v18-hex-isekai-backstory {
      margin-top: 6px;
      padding: 7px 10px;
      background: #140d07;
      border-left: 3px solid #facc15;
      border-radius: 3px;
      font-size: 11.5px;
      line-height: 1.46;
      color: #fde68a;
    }
    .v18-hexagram-empty-altar {
      display: grid;
      grid-template-columns: 86px 1fr;
      align-items: center;
      gap: 10px;
      min-height: 94px;
      padding: 7px 10px;
      background: linear-gradient(180deg, #22170b 0%, #140d07 100%);
      border: 1.5px solid rgba(234, 179, 8, 0.65);
      border-radius: 6px;
      text-align: left;
      color: #d6c2a1;
      font-size: 11.5px;
    }
    .v18-story-echo-seal {
      margin-top: 6px;
      padding: 5px 8px;
      background: rgba(54, 32, 13, 0.14);
      border-left: 3px solid #b45309;
      border-radius: 2px;
      font-size: 11px;
      line-height: 1.4;
      color: #4a2c11;
    }
    .v18-story-echo-seal strong {
      color: #7c2d12;
    }
    /* ==== V19 Low-Density Game Counter & 3D Isometric Voxel Icon Grid ==== */
    .v19-counter-shell {
      position: relative;
      width: min(980px, 94vw);
      max-height: min(680px, 90vh);
      margin: auto;
      display: flex;
      flex-direction: column;
      background: linear-gradient(180deg, #1b1510 0%, #110d0a 100%);
      border: 2px solid #8c6a3b;
      border-radius: 8px;
      box-shadow: 0 22px 54px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 224, 163, 0.22);
      color: #f4e6cc;
      overflow: hidden;
    }
    .v10-fullscreen-modal.v19-right-drawer-backdrop,
    .v10-fullscreen-modal:has(.v19-right-docked-drawer) {
      justify-content: flex-end !important;
      align-items: center !important;
      padding: 16px 0 !important;
      background: rgba(12, 10, 8, 0.18) !important;
    }
    .v19-counter-shell.v19-right-docked-drawer {
      width: min(680px, calc(100vw - 56px)) !important;
      max-width: 680px !important;
      max-height: min(668px, calc(100vh - 36px)) !important;
      margin-top: auto !important;
      margin-bottom: auto !important;
      margin-left: auto !important;
      margin-right: 28px !important;
      box-sizing: border-box;
    }
    .v19-counter-shell.v19-right-docked-drawer .v19-counter-header {
      padding: 10px 14px;
    }
    .v19-counter-shell.v19-right-docked-drawer .v19-header-titles h2 {
      font-size: 16px;
    }
    .v19-counter-shell.v19-right-docked-drawer .v19-top-tabs {
      padding: 6px 14px;
    }
    .v19-counter-shell.v19-right-docked-drawer > .v19-subchip-strip,
    .v19-counter-shell.v19-right-docked-drawer > .v19-step-strip,
    .v19-counter-shell.v19-right-docked-drawer > .v19-thermal-bar {
      padding-left: 14px;
      padding-right: 14px;
    }
    .v19-counter-shell.v19-right-docked-drawer .v19-two-col-body {
      grid-template-columns: 294px minmax(0, 1fr);
      gap: 12px;
      padding: 10px 14px 12px;
      flex: 1 1 auto;
      min-height: 0;
    }
    .v19-counter-shell.v19-right-docked-drawer .v19-zone-box {
      padding: 10px;
      gap: 8px;
      min-width: 0;
    }
    .v19-counter-shell.v19-right-docked-drawer .v19-focus-card {
      padding: 12px;
      gap: 9px;
      min-width: 0;
    }
    .v19-counter-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 18px;
      background: linear-gradient(180deg, #271d14 0%, #19120c 100%);
      border-bottom: 1.5px solid rgba(184, 141, 78, 0.45);
    }
    .v19-header-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .v19-header-titles {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }
    .v19-header-titles h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 800;
      color: #fff2d0;
      letter-spacing: 0.5px;
    }
    .v19-greeting-line {
      margin: 0;
      font-size: 12.5px;
      color: #e6cfa8;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .v19-header-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .v19-purse-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      background: #140f0a;
      border: 1px solid rgba(212, 164, 84, 0.55);
      border-radius: 4px;
      font-size: 12.5px;
      font-weight: 700;
      color: #fde68a;
    }
    .v19-top-tabs {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 18px;
      background: #15100b;
      border-bottom: 1px solid rgba(154, 118, 66, 0.34);
      flex-wrap: wrap;
    }
    .v19-tab-group {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .v19-tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 13px;
      background: #211811;
      border: 1px solid rgba(154, 118, 66, 0.45);
      border-radius: 5px;
      color: #d9c39e;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .v19-tab-btn.is-active {
      background: linear-gradient(180deg, #5e3f19 0%, #3a260f 100%);
      border-color: #facc15;
      color: #fff8dc;
    }
    .v19-two-col-body {
      display: grid;
      grid-template-columns: 390px 1fr;
      gap: 16px;
      padding: 16px 18px;
      overflow-y: auto;
      align-items: start;
    }
    .v19-three-zone-body {
      display: grid;
      grid-template-columns: 1fr 310px 1fr;
      gap: 14px;
      padding: 16px 18px;
      overflow-y: auto;
      align-items: start;
    }
    .v19-zone-box {
      background: #17110c;
      border: 1px solid rgba(168, 128, 72, 0.38);
      border-radius: 6px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .v19-zone-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .v19-zone-head h3 {
      margin: 0;
      font-size: 14px;
      color: #f7e2b8;
    }
    .v19-voxel-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }
    .v19-voxel-grid.cols-4 {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    .v19-voxel-tile {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 8px 5px 7px;
      background: #211811;
      border: 1.5px solid rgba(145, 110, 62, 0.42);
      border-radius: 6px;
      color: #efe0c4;
      cursor: pointer;
      text-align: center;
    }
    .v19-voxel-tile.is-selected {
      background: #332414;
      border-color: #facc15;
      box-shadow: inset 0 0 0 1px rgba(250, 204, 21, 0.4);
    }
    .v19-tile-name {
      font-size: 11.8px;
      font-weight: 700;
      line-height: 1.2;
      max-width: 100%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .v19-tile-sub {
      font-size: 10.8px;
      color: #fcd34d;
      font-weight: 700;
    }
    .v19-regular-tag {
      position: absolute;
      top: 3px;
      left: 3px;
      padding: 1px 4px;
      background: #7c2d12;
      border: 1px solid #fb923c;
      border-radius: 3px;
      font-size: 9.5px;
      font-weight: 800;
      color: #ffedd5;
    }
    .v19-focus-card {
      background: linear-gradient(180deg, #221912 0%, #16100b 100%);
      border: 1.5px solid rgba(206, 158, 86, 0.56);
      border-radius: 7px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .v19-focus-top {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .v19-focus-title-col {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }
    .v19-focus-title-col h3,
    .v19-focus-title-col h4 {
      margin: 0;
      font-size: 17px;
      color: #fff4d4;
    }
    .v19-kicker-tag {
      font-size: 11px;
      font-weight: 700;
      color: #f59e0b;
    }
    .v19-concise-desc {
      margin: 0;
      font-size: 13px;
      line-height: 1.48;
      color: #e5d2b2;
    }
    .v19-acq-hint-line {
      font-size: 11.5px;
      line-height: 1.35;
      color: #c8ad7f;
      padding: 3px 8px;
      background: rgba(20, 14, 9, 0.72);
      border-left: 2px solid #c9963b;
      border-radius: 3px;
    }
    .v19-subchip-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      align-items: center;
      padding: 4px 0;
    }
    .v19-subchip-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 8px;
      background: #1a120c;
      border: 1px solid rgba(186, 142, 78, 0.42);
      border-radius: 999px;
      color: #dcc59e;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .v19-subchip-btn.is-active {
      background: #432810;
      border-color: #facc15;
      color: #fef08a;
    }
    .v19-pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .v19-stat-pill {
      padding: 3px 9px;
      background: #2b1e11;
      border: 1px solid rgba(234, 179, 8, 0.55);
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 700;
      color: #fef08a;
    }
    .v19-ing-slot-row {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      align-items: center;
    }
    .v19-ing-mini-slot {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 7px;
      background: #17110c;
      border: 1px solid rgba(168, 128, 72, 0.45);
      border-radius: 5px;
      font-size: 11.5px;
      color: #ebd8b7;
    }
    .v19-cta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding-top: 4px;
    }
    .v19-pager-row {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
      font-size: 11.5px;
      color: #cbb592;
    }
    .v19-notes-drawer {
      padding: 10px 12px;
      background: #130e09;
      border-top: 1px solid rgba(184, 141, 78, 0.35);
      border-radius: 5px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 12px;
      line-height: 1.45;
      color: #dcc7a3;
    }
    .v19-gate-notice-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 12px;
      padding: 38px 24px;
    }
    .v19-gate-notice-box h3 {
      margin: 0;
      font-size: 19px;
      color: #fff3d1;
    }
    .v19-feedback-toast {
      margin: 0 18px;
      padding: 6px 12px;
      background: #291c0e;
      border-left: 3px solid #facc15;
      font-size: 12px;
      color: #fef08a;
    }
    .v19-pure-corner-frame {
      box-shadow:
        inset 0 0 0 2px #0b0704,
        inset 0 0 0 4px rgba(184, 141, 78, 0.28),
        0 18px 44px rgba(0, 0, 0, 0.72);
    }
    .v19-step-strip {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 18px;
      background: rgba(15, 10, 6, 0.72);
      border-bottom: 1px solid rgba(184, 141, 78, 0.28);
      flex-wrap: wrap;
    }
    .v19-step-node {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      background: #1c140d;
      border: 1px solid rgba(168, 128, 72, 0.38);
      color: #cbb592;
    }
    .v19-step-node.is-done {
      border-color: #4ade80;
      color: #bbf7d0;
      background: #13261a;
    }
    .v19-step-node.is-current {
      border-color: #facc15;
      color: #fef08a;
      background: #2b1f0f;
      font-weight: 700;
    }
    .v19-thermal-bar {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      padding: 6px 18px 10px;
      background: rgba(15, 10, 6, 0.55);
      border-bottom: 1px solid rgba(184, 141, 78, 0.24);
    }
    .v19-thermal-seg {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 5px 8px;
      border-radius: 5px;
      border: 1px solid rgba(184, 141, 78, 0.35);
      font-size: 11.5px;
      cursor: pointer;
      color: #efe2c8;
      background: #1b130c;
    }
    .v19-thermal-seg.is-target {
      outline: 2px solid #facc15;
    }
    .v19-thermal-seg.is-heated {
      font-weight: 700;
      color: #fff7ed;
    }
    .v19-dye-swatch-pip {
      display: inline-block;
      width: 14px;
      height: 14px;
      border-radius: 3px;
      border: 1px solid rgba(255, 245, 220, 0.72);
      vertical-align: middle;
    }
    .v19-auction-spotlight-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      padding: 16px 20px 20px;
    }
    .v19-auction-lot-strip {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      justify-content: center;
    }
    .v19-auction-card {
      width: min(560px, 92%);
      background: #1c130c;
      border: 2px solid #b88d4e;
      border-radius: 8px;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .v19-auction-rival-line {
      margin: 0;
      padding: 6px 10px;
      background: #140e09;
      border-left: 3px solid #eab308;
      font-size: 12.5px;
      color: #fde68a;
    }
    .v19-soil-meter-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .v19-soil-meter {
      background: #140e09;
      border: 1px solid rgba(168, 128, 72, 0.4);
      border-radius: 5px;
      padding: 5px 8px;
      font-size: 11.5px;
    }
    .v19-soil-track {
      height: 6px;
      background: #271c12;
      border-radius: 3px;
      margin-top: 4px;
      overflow: hidden;
    }
  `;
  document.head.appendChild(styleEl);
  _v12DiegeticCssInjected = true;
}

/* ============================================================================
 * PART 0: V10 RARITY, AFFIX LOOT, SET RESONANCE & POISE/WEAKNESS HELPERS
 * ============================================================================ */

export const V10_RARITY_COLORS = Object.freeze({
  common: '#C8CCD4',
  uncommon: '#3CCB7F',
  rare: '#38BDF8',
  very_rare: '#A855F7',
  epic: '#A855F7',
  legendary: '#F59E0B',
  treasure: '#F59E0B'
});

export const V10_RARITY_LABELS_ZH = Object.freeze({
  common: '普通',
  uncommon: '精良',
  rare: '稀有',
  very_rare: '极稀有',
  epic: '史诗',
  legendary: '传世',
  treasure: '秘宝'
});

export const DAMAGE_TYPE_META_ZH = Object.freeze({
  Slashing: { label: '挥砍', color: '#cbd5e1' },
  Piercing: { label: '穿刺', color: '#94a3b8' },
  Bludgeoning: { label: '钝击', color: '#eab308' },
  Fire: { label: '火焰', color: '#f97316' },
  Cold: { label: '寒冷', color: '#38bdf8' },
  Lightning: { label: '闪电', color: '#60a5fa' },
  Thunder: { label: '雷鸣', color: '#818cf8' },
  Acid: { label: '强酸', color: '#4ade80' },
  Poison: { label: '毒素', color: '#22c55e' },
  Necrotic: { label: '黯蚀', color: '#a855f7' },
  Radiant: { label: '光耀', color: '#fde047' },
  Force: { label: '力场', color: '#f472b6' },
  Psychic: { label: '心灵', color: '#e879f9' }
});

export function resolveItemRarityKey(item = {}) {
  const raw = String(item?.rarity || item?.rarityId || item?.tierRarity || 'common')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_');
  if (V10_RARITY_COLORS[raw]) return raw;
  if (raw.includes('legend') || raw.includes('传世') || raw.includes('金')) return 'legendary';
  if (raw.includes('very_rare') || raw.includes('epic') || raw.includes('极稀有') || raw.includes('史诗')) return 'very_rare';
  if (raw.includes('rare') || raw.includes('稀有')) return 'rare';
  if (raw.includes('uncommon') || raw.includes('精良')) return 'uncommon';
  return 'common';
}

export function resolveItemRarityColor(item = {}) {
  const key = typeof item === 'string' ? resolveItemRarityKey({ rarity: item }) : resolveItemRarityKey(item);
  return AFFIX_RARITY_TIERS_V10?.[key]?.colorHex || V10_RARITY_COLORS[key] || '#C8CCD4';
}

export function resolveItemRarityLabelZh(item = {}) {
  const key = typeof item === 'string' ? resolveItemRarityKey({ rarity: item }) : resolveItemRarityKey(item);
  return AFFIX_RARITY_TIERS_V10?.[key]?.name || V10_RARITY_LABELS_ZH[key] || '普通';
}

/**
 * Builds rich HTML lines for V10 5-tier affix gear, socketed runestones, and 3-piece set bonuses.
 */
export function buildV10AffixAndSetDetailHtml(item = {}, equippedSetCounts = {}) {
  if (!item || typeof item !== 'object') return '';
  const rarityKey = resolveItemRarityKey(item);
  const rarityColor = resolveItemRarityColor(rarityKey);
  const rarityLabel = resolveItemRarityLabelZh(rarityKey);

  const affixLines = [];
  if (Array.isArray(item.affixes)) {
    for (const af of item.affixes) {
      if (!af) continue;
      const lbl = typeof af === 'string' ? af : af.description || af.labelZh || af.label || af.name || '';
      if (lbl) affixLines.push(lbl);
    }
  }
  if (Array.isArray(item.rolledAffixes)) {
    for (const af of item.rolledAffixes) {
      const lbl = typeof af === 'string' ? af : af?.description || af?.label || af?.name || '';
      if (lbl && !affixLines.includes(lbl)) affixLines.push(lbl);
    }
  }
  if (item.prefix && typeof item.prefix === 'object' && (item.prefix.description || item.prefix.name)) {
    const pTxt = `${item.prefix.name ? `【${item.prefix.name}】` : ''}${item.prefix.description || ''}`;
    if (!affixLines.includes(pTxt)) affixLines.push(pTxt);
  }
  if (item.suffix && typeof item.suffix === 'object' && (item.suffix.description || item.suffix.name)) {
    const sTxt = `${item.suffix.name ? `【${item.suffix.name}】` : ''}${item.suffix.description || ''}`;
    if (!affixLines.includes(sTxt)) affixLines.push(sTxt);
  }
  if (Array.isArray(item.affixDescriptions)) {
    for (const line of item.affixDescriptions) {
      if (line && !affixLines.includes(line)) affixLines.push(line);
    }
  }

  const runeSlotsTotal = Number(
    item.maxRuneSockets ?? item.runeSocketCount ?? (Array.isArray(item.runeSockets) ? item.runeSockets.length : 0)
  );
  const socketedList = [];
  if (Array.isArray(item.socketedRunes)) {
    socketedList.push(...item.socketedRunes);
  } else if (Array.isArray(item.runeSockets)) {
    for (const rs of item.runeSockets) {
      if (rs) socketedList.push(rs);
    }
  } else if (item.socketedRunestoneId || item.runestoneId) {
    socketedList.push(item.socketedRunestoneId || item.runestoneId);
  }

  let runeHtml = '';
  if (runeSlotsTotal > 0 || socketedList.length > 0) {
    const total = Math.max(runeSlotsTotal, socketedList.length);
    const pips = [];
    for (let i = 0; i < total; i++) {
      const entry = socketedList[i];
      if (entry) {
        const rId = typeof entry === 'string' ? entry : entry.id || entry.runeId;
        const rDef = RUNESTONE_RECIPES_V10?.[rId] || (typeof entry === 'object' ? entry : null);
        const rName = rDef?.name || rId || '已嵌符石';
        pips.push(
          `<div class="v10-rune-socket-line is-filled">${renderBakedOilIconHtml('sys_rune_stone', 15)}<span><strong>${esc(rName)}</strong></span></div>`
        );
      } else {
        pips.push(
          `<div class="v10-rune-socket-line is-empty">${renderPolychromeUiIcon('icon_runestone', 14)}<span>空置符槽</span></div>`
        );
      }
    }
    runeHtml = `<div class="v10-item-rune-block">${pips.join('')}</div>`;
  }

  const setId = item.setId || item.equipmentSetId || '';
  const setDef = setId ? EQUIPMENT_SET_BONUSES_V10?.[setId] : null;
  let setHtml = '';
  if (setDef) {
    const count = Number(equippedSetCounts?.[setId] ?? item.equippedSetCount ?? 1);
    const twoLit = count >= 2;
    const threeLit = count >= 3;
    setHtml = `
      <div class="v10-item-set-block">
        <div class="v10-set-title-row">
          <span>${esc(setDef.name)}</span>
          <span class="v10-set-count-pill tabular-nums">${clamp(count, 0, 3)} / 3 件</span>
        </div>
        ${
          setDef.twoPieceBonus?.label
            ? `<div class="v10-set-tier-line ${twoLit ? 'is-active' : ''}">${esc(setDef.twoPieceBonus.label)}</div>`
            : ''
        }
        ${
          setDef.threePieceBonus?.label
            ? `<div class="v10-set-tier-line ${threeLit ? 'is-active' : ''}">${esc(setDef.threePieceBonus.label)}</div>`
            : ''
        }
      </div>
    `;
  }

  const poiseBonus = Number(item.poiseDamage || item.poiseDamageBonus || 0);
  const poiseChip = poiseBonus > 0 ? `<span class="v10-poise-dmg-chip">破韧 +${poiseBonus}</span>` : '';

  return `
    <div class="v10-affix-meta-wrap" data-rarity="${esc(rarityKey)}">
      <div class="v10-rarity-header-line">
        <span class="v10-rarity-pill" style="color:${rarityColor};border-color:${rarityColor}66;">${esc(rarityLabel)}</span>
        ${poiseChip}
      </div>
      ${
        affixLines.length > 0
          ? `<ul class="v10-affix-line-list">${affixLines
              .map((l) => `<li style="color:${rarityColor};">${esc(l)}</li>`)
              .join('')}</ul>`
          : ''
      }
      ${runeHtml}
      ${setHtml}
    </div>
  `;
}

/**
 * Renders Poise Shield Bar (poise / maxPoise), colored Weakness Mini-Badges & Flashing Stagger Break tag.
 */
export function buildPoiseAndWeaknessHudHtml(target = {}, opts = {}) {
  if (!target || typeof target !== 'object') return '';
  const maxPoise = Number(target.maxPoise ?? target.poiseMax ?? 0);
  const poise = clamp(Number(target.poise ?? target.currentPoise ?? maxPoise), 0, Math.max(1, maxPoise));
  const isBroken = Boolean(
    target.isPoiseBroken ||
      target.poiseBroken ||
      (maxPoise > 0 && poise <= 0 && Number(target.poiseBreakTurns ?? target.breakTurnsRemaining ?? 0) > 0)
  );
  const weaknesses = Array.isArray(target.weaknesses)
    ? target.weaknesses
    : Array.isArray(target.vulnerabilities)
      ? target.vulnerabilities
      : [];

  if (maxPoise <= 0 && weaknesses.length === 0 && !isBroken) return '';

  const compact = Boolean(opts.compact);
  const pct = maxPoise > 0 ? clamp((poise / maxPoise) * 100, 0, 100) : 0;

  const weakBadges = weaknesses
    .slice(0, compact ? 3 : 6)
    .map((w) => {
      const key = String(w || '').trim();
      const normalized =
        Object.keys(DAMAGE_TYPE_META_ZH).find((k) => k.toLowerCase() === key.toLowerCase()) || key;
      const meta = DAMAGE_TYPE_META_ZH[normalized] || { label: key, color: '#fbbf24' };
      return `<span class="v10-weakness-mini-badge" style="border-color:${meta.color};color:${meta.color};" title="弱点：${esc(meta.label)}">${esc(meta.label)}</span>`;
    })
    .join('');

  if (compact) {
    return `
      <div class="v10-poise-compact-strip ${isBroken ? 'is-broken' : ''}">
        ${
          isBroken
            ? `<span class="v10-break-flash-tag">破防失衡</span>`
            : maxPoise > 0
              ? `<span class="v10-poise-mini-track" title="架势 ${Math.round(poise)}/${Math.round(maxPoise)}"><span class="v10-poise-mini-fill" style="width:${pct.toFixed(1)}%"></span></span>`
              : ''
        }
        ${weakBadges ? `<span class="v10-weak-mini-row">${weakBadges}</span>` : ''}
      </div>
    `;
  }

  return `
    <div class="v10-target-poise-row ${isBroken ? 'is-poise-broken' : ''}">
      ${
        maxPoise > 0
          ? `
            <div class="v10-poise-shield-bar-wrap">
              <span class="v10-poise-icon">${renderPolychromeUiIcon(isBroken ? 'icon_poise_break' : 'icon_poise_shield', 16)}</span>
              <div class="v10-poise-bar-track">
                <div class="v10-poise-bar-fill" style="width:${pct.toFixed(1)}%"></div>
                <span class="v10-poise-bar-label tabular-nums">${
                  isBroken ? '破防失衡' : `护甲架势 ${Math.round(poise)} / ${Math.round(maxPoise)}`
                }</span>
              </div>
            </div>
          `
          : ''
      }
      ${isBroken ? `<span class="v10-break-banner-badge">【架势崩解】</span>` : ''}
      ${weakBadges ? `<div class="v10-weakness-strip"><span class="v10-weakness-kicker">弱点</span>${weakBadges}</div>` : ''}
    </div>
  `;
}

/* ============================================================================
 * PART 1: UNIFIED V13 FRAMELESS COOKING, 3D FISHING, TRADE & GUILD CONTROLLER
 * ============================================================================ */


export const SIX_NEUTRAL_TREATY_TIERS_CATALOG = Object.freeze([
  Object.freeze({
    factionId: 'neutral_steppe_nomad_khanate',
    nameZh: '苍风敕勒游牧帐邦',
    enclaveZh: '风马敖包金帐大营',
    iconKey: 'mount_griffon_call',
    defaultStanding: 48,
    specialtyGoodZh: '陈酿马奶酒、风干牧肉、毡帐皮草',
    treatyPrivilegeZh: '解锁荒原双峰行商驮驼 (+105kg 负重 / +24% 远贸红利)',
    targetMarketId: 'market_high_town_square'
  }),
  Object.freeze({
    factionId: 'neutral_druidic_grove_circle',
    nameZh: '古橡翡翠德鲁伊环盟',
    enclaveZh: '萤灯古树灵泉圣环',
    iconKey: 'spell_healing_lotus',
    defaultStanding: 58,
    specialtyGoodZh: '晨露月光草、活木愈伤膏、林间野蜜',
    treatyPrivilegeZh: '农庄良种催熟效率 +15%，森林猎径免除荆棘减速',
    targetMarketId: 'market_emerald_grove_circle'
  }),
  Object.freeze({
    factionId: 'neutral_astral_monastic_order',
    nameZh: '云顶星穹苦修隐修院',
    enclaveZh: '悬崖梵钟浑天星台',
    iconKey: 'sys_chronicle_tome',
    defaultStanding: 42,
    specialtyGoodZh: '浑天星历卷、定心檀香、星陨研墨',
    treatyPrivilegeZh: '长休专注豁免 +2，高岭雪线跋涉体力消耗减免',
    targetMarketId: 'market_starfall_tower'
  }),
  Object.freeze({
    factionId: 'neutral_free_caravan_harbor_league',
    nameZh: '灰帆自由行商驿盟',
    enclaveZh: '四方天井驼马总栈',
    iconKey: 'sys_trade_scales',
    defaultStanding: 64,
    specialtyGoodZh: '六国免税火漆文书、行军野炊帐篷、丝路香料',
    treatyPrivilegeZh: '持六国免税通关文书跨城倾销额外 +12% 净利',
    targetMarketId: 'market_greyhaven_wharf'
  }),
  Object.freeze({
    factionId: 'neutral_mistfen_apothecary_coven',
    nameZh: '迷雾草泽炼金药师泽寨',
    enclaveZh: '架空木栈紫铜药庐',
    iconKey: 'sys_alchemy_flask',
    defaultStanding: 36,
    specialtyGoodZh: '辟瘴灵剂、樟脑驱虫油、微光菌孢油',
    treatyPrivilegeZh: '炼金丹炉产出双倍药剂概率 +20%，沼泽毒瘴免疫',
    targetMarketId: 'market_sunken_abbey_relic'
  }),
  Object.freeze({
    factionId: 'neutral_clockwork_relic_expedition',
    nameZh: '秘银发条考古勘探团',
    enclaveZh: '黄铜齿轮遗迹探方营',
    iconKey: 'sys_turn_hourglass',
    defaultStanding: 52,
    specialtyGoodZh: '遗迹共鸣罗盘、折叠望远镜、野战修甲工具箱',
    treatyPrivilegeZh: '工坊锻造精良词缀率提升，迷宫古机关侦测 +3',
    targetMarketId: 'market_copperanvil_foundry'
  })
]);

export const CROSS_CITY_SUPPLY_CHAIN_ROUTES_CATALOG = Object.freeze([
  Object.freeze({
    routeId: 'chain_wheat_hearth_frostgate',
    titleZh: '河湾金穗烘焙北境军粮链',
    stage1FarmZh: '田园农庄：金穗冬麦 + 高山岩羊奶',
    stage2CraftZh: '篝火石窑：金穗奶香炙肉派 (饱腹增益)',
    stage3TradeZh: '双峰驮驼北运：铁荆霜关重城军需署',
    originCostGold: 42,
    processedBaseGold: 98,
    destScarcityMult: 1.55,
    batchWeightKg: 96,
    allyFactionId: 'neutral_steppe_nomad_khanate',
    destMarketId: 'market_high_town_square'
  }),
  Object.freeze({
    routeId: 'chain_coldiron_forge_royal',
    titleZh: '冷铁秘银精锻王都军械链',
    stage1FarmZh: '农庄亚麻籽油 + 深脉生冷铁原矿',
    stage2CraftZh: '矮人铁砧锻坊：秘银淬火重剑胚 / 胸甲',
    stage3TradeZh: '双峰驮驼东运：晨辉圣冠王都禁卫军械司',
    originCostGold: 68,
    processedBaseGold: 152,
    destScarcityMult: 1.62,
    batchWeightKg: 105,
    allyFactionId: 'neutral_clockwork_relic_expedition',
    destMarketId: 'market_mill_gorge_forge'
  }),
  Object.freeze({
    routeId: 'chain_herb_alembic_abbey',
    titleZh: '灵草丹炉圣愈前线济世链',
    stage1FarmZh: '向阳药圃月光草 + 草泽微光菌孢',
    stage2CraftZh: '紫铜蒸馏工坊：辟瘴圣愈灵药箱',
    stage3TradeZh: '双峰驮驼驰援：沉钟修道院净化前线',
    originCostGold: 54,
    processedBaseGold: 126,
    destScarcityMult: 1.68,
    batchWeightKg: 84,
    allyFactionId: 'neutral_mistfen_apothecary_coven',
    destMarketId: 'market_sunken_abbey_relic'
  }),
  Object.freeze({
    routeId: 'chain_steppe_skillet_harbor',
    titleZh: '敕勒牧肉猛火远洋船粮链',
    stage1FarmZh: '敕勒牧场风干肉 + 农庄椒盐香草',
    stage2CraftZh: '秘银铜煎锅：瀚海椒香驼峰行军脯',
    stage3TradeZh: '双峰驮驼南下：白鸥运河海港远洋船队',
    originCostGold: 48,
    processedBaseGold: 114,
    destScarcityMult: 1.58,
    batchWeightKg: 92,
    allyFactionId: 'neutral_free_caravan_harbor_league',
    destMarketId: 'market_greyhaven_wharf'
  })
]);

export function resolveNeutralTreatyTierMeta(standing = 0) {
  const s = Math.max(0, Math.min(100, Number(standing) || 0));
  if (s >= 85) {
    return { tierIndex: 4, tierTitleZh: '四阶「铁券世交」', discountPct: 18, tradeBonusPct: 8, nextThreshold: 100 };
  }
  if (s >= 55) {
    return { tierIndex: 3, tierTitleZh: '三阶「金兰盟约」', discountPct: 12, tradeBonusPct: 5, nextThreshold: 85 };
  }
  if (s >= 25) {
    return { tierIndex: 2, tierTitleZh: '二阶「互市通商」', discountPct: 6, tradeBonusPct: 2, nextThreshold: 55 };
  }
  return { tierIndex: 1, tierTitleZh: '一阶「初识停战」', discountPct: 0, tradeBonusPct: 0, nextThreshold: 25 };
}

export function computeSupplyChainArbitrageEstimate(route, modifiers = {}) {
  const originCost = Math.max(1, Number(route?.originCostGold || 45));
  const processedBase = Math.max(originCost, Number(route?.processedBaseGold || 100));
  const scarcityMult = Math.max(1.0, Number(route?.destScarcityMult || 1.5));

  const useCamel = modifiers.useBactrianCamel !== false;
  const useTaxWrit = Boolean(modifiers.useTaxFreeWrit ?? true);
  const treatyBonusPct = Math.max(0, Number(modifiers.treatyBonusPct ?? 5));

  const camelBonusPct = useCamel ? 24 : 18;
  const taxWritBonusPct = useTaxWrit ? 12 : 0;
  const totalBonusPct = camelBonusPct + taxWritBonusPct + treatyBonusPct;

  const grossRevenueGold = Math.round(
    processedBase * scarcityMult * (1 + totalBonusPct / 100)
  );
  const netProfitGold = Math.max(0, grossRevenueGold - originCost);
  const roiPct = Math.round((netProfitGold / originCost) * 100);
  const effectiveCarryCapKg = 105 + (useCamel ? 105 : 90) + (modifiers.hasSaddlebag !== false ? 30 : 0);

  return {
    routeId: route?.routeId || '',
    originCostGold: originCost,
    processedBaseGold: processedBase,
    grossRevenueGold,
    netProfitGold,
    roiPct,
    camelBonusPct,
    taxWritBonusPct,
    treatyBonusPct,
    totalBonusPct,
    effectiveCarryCapKg
  };
}

export class GuildFishingCookingTradeUI {
  constructor(options = {}) {
    this.hud = options.hud || null;
    this.dom = options.dom || {};
    this.getBaseCallbacks = options.getCallbacks || (() => ({}));

    ensureV12DiegeticStylesInjected();

    this._previewGuild = new AdventurersGuildSystem();
    this._previewGuild.registerAdventurer({ heroName: '艾尔文', squadName: '烬冠远征团' });
    this._previewCooking = new CookingSystemV10();
    for (const mIng of MONSTER_CULINARY_INGREDIENT_LIST) {
      if (Number(this._previewCooking.ingredients[mIng.id] || 0) < 2) {
        this._previewCooking.addIngredient(mIng.id, 3);
      }
    }
    for (const dmRec of DUNGEON_MESHI_RECIPES) {
      for (const reqId of dmRec.ingredients || []) {
        if (Number(this._previewCooking.ingredients[reqId] || 0) < 2) {
          this._previewCooking.addIngredient(reqId, 3);
        }
      }
    }

    this._guildOpen = false;
    this._fishingOpen = false;
    this._cookingOpen = false;
    this._tradeOpen = false;

    this._guildData = {};
    this._guildCallbacks = {};
    this._guildActiveNpcId = 'alicia_starfeather';
    this._guildActiveTab = 'board';
    this._guildCategoryFilter = 'ALL';
    this._guildPage = 0;
    this._selectedGuildCommId = '';
    this._selectedGuildRankCode = '';
    this._selectedGuildCoreId = '';
    this._selectedGuildRelicId = '';
    this._guildExpeditionRouteId = GUILD_EXPEDITION_ROUTES[0]?.id || '';
    this._guildFeedbackMsg = '';

    this._fishingData = {};
    this._fishingCallbacks = {};
    this._fishDomRefs = null;
    this._fishEncyclopediaOpen = false;
    this._lastShownCatchSignature = '';
    this._isReelingHeld = false;

    this._cookingData = {};
    this._cookingCallbacks = {};
    this._cookingSlots = [null, null, null, null, null];
    this._activeUtensilId = 'cast_iron_pot';
    this._cookingPantryTab = 'all';
    this._cookingStationKind = 'campfire';
    this._cookingSubTab = 'recipes';
    this._cookingPage = 0;
    this._selectedCookRecipeId = CULINARY_RECIPES[0]?.id || '';
    this._recipeNotesDrawerOpen = false;
    this._revealedCookResult = null;
    this._comprehendedDrawerOpen = false;
    this._lastCookingBanner = null;
    this._voxelStoveStage = null;
    this._voxelStoveCanvasEl = null;
    this._cookingMode = 'freeform_hearth';
    this._dmCodexStep = 'dual';
    this._dmStratumFilter = 'ALL';
    this._dmMonsterFamilyFilter = 'ALL';
    this._dmCourseFilter = 'ALL';
    this._selectedMonsterIngId = MONSTER_CULINARY_INGREDIENT_LIST[0]?.id || 'giant_scorpion_white_meat';
    this._selectedDmRecipeId = DUNGEON_MESHI_RECIPES[0]?.id || 'dm_recipe_01_scorpion_walking_mushroom_slime_hotpot';
    this._lastDmCookResult = null;
    this._dmFeedbackMsg = '';

    this._isekaiCoreInventory = {
      monster_core_f_cracked_slime_shard: 4,
      monster_core_e_spore_shroom_stone: 3,
      monster_core_d_crimson_fang_core: 2,
      monster_core_c_living_armor_soulstone: 2,
      monster_core_b_cockatrice_petrify_gem: 1,
      monster_core_a_mimic_spatial_heart: 1,
      monster_core_s_dullahan_nether_core: 1,
      monster_core_sss_flame_dragon_heart: 1,
      emerald_slime_gel: 2,
      walking_mushroom_truffle_cap: 2
    };
    this._isekaiUnappraisedCounts = {};
    for (const relId of Object.keys(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {})) {
      this._isekaiUnappraisedCounts[relId] = 1;
    }
    this._isekaiAppraisalMode = 'true_eye';
    this._isekaiMonocleEquipped = true;
    this._lastAppraisalReveal = null;
    this._appraisedRelicHistory = [];
    this._guildWalletDeltaGold = 0;

    this._tradeData = {};
    this._tradeCallbacks = {};
    this._tradeActiveTab = 'buy';
    this._activeMarketId = 'market_mill_gorge_forge';
    this._tradeQtyByItem = {};
    this._merchantShelfPage = 0;
    this._merchantBagPage = 0;
    this._selectedMerchantItemSource = 'shelf';
    this._selectedMerchantItemId = '';
    this._selectedSocketUnitId = '';
    this._selectedSocketSlot = 'mainHand';
    this._selectedSocketRuneId = Object.keys(RUNESTONE_RECIPES_V10)[0] || 'rune_cinder_flame';
    this._tradeFeedbackMsg = '';
    this._guildNeutralFactionFilter = '';
    this._neutralGadgetFactionFilter = 'FEATURED';
    this._neutralGadgetOwnedCounts = {};
    this._neutralGadgetEquippedSet = new Set();
    this._transportBeastState = {
      activeBeastId: '',
      ownedIds: new Set(),
      hiredIds: new Set(),
      carryWeightBonusKg: 0,
      tradeProfitBonusPct: 0
    };
    this._neutralTreatyStandings = {};
    for (const fac of SIX_NEUTRAL_TREATY_TIERS_CATALOG) {
      this._neutralTreatyStandings[fac.factionId] = fac.defaultStanding;
    }
    this._supplyChainSimCamel = true;
    this._supplyChainSimTaxWrit = true;
    this._v19ActiveFacilityModalKind = '';
    this._v19RestaurantState = null;
    this._v19RestaurantCallbacks = {};
    this._v19MetallurgyState = null;
    this._v19MetallurgyCallbacks = {};
    this._v19AlchemyState = null;
    this._v19AlchemyCallbacks = {};
    this._v19AuctionState = null;
    this._v19AuctionCallbacks = {};
    this._v19BrewFarmState = null;
    this._v19BrewFarmCallbacks = {};
    this._modalPriorFocusMap = new Map();
    this._fishingKeyListenersAttached = false;

    this._bindContainers();
    this._initFishingKeyHandlers();
  }

  _cb(localMap, name) {
    if (localMap && typeof localMap[name] === 'function') return localMap[name];
    const base = this.getBaseCallbacks() || {};
    if (typeof base[name] === 'function') return base[name];
    return null;
  }

  _notify(msg) {
    const clean = sanitizeDiegeticProse(msg);
    if (!clean) return;
    if (this.hud && typeof this.hud.pushNotification === 'function') {
      this.hud.pushNotification(clean);
    }
  }

  _bindContainers() {
    if (this.dom.guildModal) {
      this.dom.guildModal.addEventListener('click', (e) => this._onGuildModalClick(e));
    }
    if (this.dom.fishingOverlay) {
      this.dom.fishingOverlay.addEventListener('click', (e) => this._onFishingOverlayClick(e));
      this.dom.fishingOverlay.addEventListener('pointerdown', (e) => {
        const reelBtn = e.target.closest('[data-fish-hold-reel]');
        if (reelBtn) {
          e.preventDefault();
          this._setReelingHold(true);
        }
      });
      const stopReel = () => {
        if (this._isReelingHeld) this._setReelingHold(false);
      };
      this.dom.fishingOverlay.addEventListener('pointerup', stopReel);
      this.dom.fishingOverlay.addEventListener('pointercancel', stopReel);
      this.dom.fishingOverlay.addEventListener('pointerleave', stopReel);
    }
    if (this.dom.cookingModal) {
      this.dom.cookingModal.addEventListener('click', (e) => this._onCookingModalClick(e));
      this.dom.cookingModal.addEventListener('change', (e) => this._onCookingModalChange(e));
    }
    if (this.dom.tradeModal) {
      this.dom.tradeModal.addEventListener('click', (e) => this._onTradeModalClick(e));
      this.dom.tradeModal.addEventListener('change', (e) => this._onTradeModalChange(e));
    }
  }

  _initFishingKeyHandlers() {
    this._onKeyDown = (e) => {
      if (!this._fishingOpen) return;
      if (e.code === 'Space') {
        const snap = this._normalizeFishingSnapshot(this._fishingData);
        if (snap.state === FISHING_STATES.HOOKED_MINIGAME || snap.state === 'HOOKED_MINIGAME') {
          e.preventDefault();
          if (!this._isReelingHeld) this._setReelingHold(true);
        } else if (snap.biteSplashActive || snap.state === 'WAITING_BITE') {
          e.preventDefault();
          const fn = this._cb(this._fishingCallbacks, 'onHook');
          if (fn) fn();
        }
      }
    };
    this._onKeyUp = (e) => {
      if (!this._fishingOpen) return;
      if (e.code === 'Space' && this._isReelingHeld) {
        e.preventDefault();
        this._setReelingHold(false);
      }
    };
  }

  _attachFishingKeyListeners() {
    if (this._fishingKeyListenersAttached) return;
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    if (!this._onKeyDown || !this._onKeyUp) this._initFishingKeyHandlers();
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this._fishingKeyListenersAttached = true;
  }

  _detachFishingKeyListeners() {
    if (!this._fishingKeyListenersAttached) return;
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      if (this._onKeyDown) window.removeEventListener('keydown', this._onKeyDown);
      if (this._onKeyUp) window.removeEventListener('keyup', this._onKeyUp);
    }
    this._fishingKeyListenersAttached = false;
  }

  _enterModalFocus(modalKey, containerEl) {
    if (typeof document !== 'undefined' && document.activeElement) {
      this._modalPriorFocusMap.set(modalKey, document.activeElement);
    }
    if (containerEl && typeof containerEl.querySelector === 'function') {
      const target =
        containerEl.querySelector('button:not([disabled]), [tabindex]:not([tabindex="-1"])') ||
        containerEl;
      if (target && typeof target.focus === 'function') {
        try {
          target.focus({ preventScroll: true });
        } catch (_err) {
          target.focus();
        }
      }
    }
  }

  _exitModalFocus(modalKey) {
    const prev = this._modalPriorFocusMap.get(modalKey);
    this._modalPriorFocusMap.delete(modalKey);
    if (prev && typeof prev.focus === 'function') {
      try {
        prev.focus({ preventScroll: true });
      } catch (_err) {
        prev.focus();
      }
    }
  }

  dispose() {
    this.closeAllModals();
    this._detachFishingKeyListeners();
    this._modalPriorFocusMap.clear();
  }

  _setReelingHold(active) {
    this._isReelingHeld = Boolean(active);
    if (this._fishDomRefs?.reelHoldBtn) {
      this._fishDomRefs.reelHoldBtn.classList.toggle('is-active', this._isReelingHeld);
    }
    const fn = this._cb(this._fishingCallbacks, 'onSetReeling');
    if (fn) {
      fn(this._isReelingHeld);
    } else {
      const sys = this._fishingData?.fishing || this._fishingData?.system || this._fishingData;
      if (sys && typeof sys.setReelingInput === 'function') {
        sys.setReelingInput(this._isReelingHeld);
      }
    }
  }

  closeAllModals() {
    let closedAny = false;
    if (this._guildOpen) {
      this.closeGuildBoardModal();
      closedAny = true;
    }
    if (this._cookingOpen) {
      this.closeCookingModal();
      closedAny = true;
    }
    if (this._tradeOpen) {
      this.closeRegionalTradeModal();
      closedAny = true;
    }
    if (this._fishingOpen) {
      this.closeFishingOverlay();
      closedAny = true;
    }
    if (this._v19ActiveFacilityModalKind) {
      this.closeV19FacilityModal();
      closedAny = true;
    }
    return closedAny;
  }

  /* ==========================================================================
   * 1. 【灰星冒险者公会前台柜台】四栏单屏聚焦（悬赏契约/八阶铭牌晋升/魔石兑现/真眼圣遗物鉴定）
   * 100% 3D 微体素图标 (56x56 / 72x72) + <= 36 字精炼描述，一次只显示一项业务
   * ========================================================================== */

  openGuildBoardModal(guildViewData = {}, callbacks = {}) {
    if (!this.dom.guildModal) return;
    ensureV12DiegeticStylesInjected();
    if (this._cookingOpen) this.closeCookingModal();
    if (this._tradeOpen) this.closeRegionalTradeModal();
    this._guildData = guildViewData || {};
    if (guildViewData?.tab) {
      this._guildActiveTab = this._normalizeGuildTabKey(guildViewData.tab);
    }
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._guildCallbacks = { ...this._guildCallbacks, ...callbacks };
    }
    this._guildOpen = true;
    this.dom.guildModal.classList.remove('is-hidden');
    this.renderGuildBoardModal();
    this._enterModalFocus('guild', this.dom.guildModal);
  }

  closeGuildBoardModal() {
    this._guildOpen = false;
    if (this.dom.guildModal) {
      this.dom.guildModal.classList.add('is-hidden');
    }
    this._exitModalFocus('guild');
    const fn = this._cb(this._guildCallbacks, 'onCloseGuildBoard');
    if (fn) fn();
  }

  toggleGuildBoardModal(guildViewData = {}, callbacks = {}) {
    if (this._guildOpen) {
      this.closeGuildBoardModal();
    } else {
      this.openGuildBoardModal(guildViewData, callbacks);
    }
    return this._guildOpen;
  }

  isGuildBoardOpen() {
    return Boolean(this._guildOpen);
  }

  _normalizeGuildTabKey(rawTab = 'board') {
    const t = String(rawTab || 'board').trim().toLowerCase();
    if (t === 'isekai_counter' || t === 'cores' || t === 'core_exchange') return 'cores';
    if (t === 'appraisal' || t === 'true_eye' || t === 'relics') return 'appraisal';
    if (t === 'promotion' || t === 'plates' || t === 'ranks') return 'promotion';
    if (t === 'active') {
      this._guildCategoryFilter = 'ACTIVE_ONLY';
      return 'board';
    }
    if (t === 'mercenaries' || t === 'leaderboard' || t === 'alliance_chain') return t;
    return 'board';
  }

  _normalizeGuildView(raw = {}) {
    const sys =
      typeof raw?.getAdventurerLicense === 'function'
        ? raw
        : typeof raw?.guildSystem?.getAdventurerLicense === 'function'
          ? raw.guildSystem
          : typeof raw?.system?.getAdventurerLicense === 'function'
            ? raw.system
            : null;

    const src = sys || this._previewGuild;
    if (!sys && raw?.currentRank) {
      this._previewGuild.currentRank = String(raw.currentRank).toUpperCase();
    }
    const isRegistered =
      raw?.isRegistered !== undefined ? Boolean(raw.isRegistered) : Boolean(src.isRegistered);
    const license = raw?.license || src.getAdventurerLicense();
    const rankCode = String(raw?.currentRank || license?.rank || 'F').toUpperCase();
    const rankDef = GUILD_RANKS[rankCode] || GUILD_RANKS.F;

    const rawBoard = Array.isArray(raw?.commissions)
      ? raw.commissions
      : Array.isArray(raw?.board)
        ? raw.board
        : src.getCommissionBoard({});
    const darkPurificationList = Array.isArray(raw?.hostilePurificationCommissions)
      ? raw.hostilePurificationCommissions
      : typeof src.getHostilePurificationCommissions === 'function'
        ? src.getHostilePurificationCommissions()
        : HOSTILE_STRONGHOLD_PURIFICATION_COMMISSIONS;
    const seenCommIds = new Set(rawBoard.map((c) => c.id));
    const board = [...rawBoard];
    for (const dc of darkPurificationList) {
      if (!dc || seenCommIds.has(dc.id)) continue;
      if (dc.chainUnlocked === false) continue;
      if (dc.chainPrerequisiteId && dc.chainUnlocked === undefined) continue;
      seenCommIds.add(dc.id);
      board.push(dc);
    }
    const neutralDiplomaticList = Array.isArray(raw?.neutralEnclaveCommissions)
      ? raw.neutralEnclaveCommissions
      : typeof src.getNeutralEnclaveCommissions === 'function'
        ? src.getNeutralEnclaveCommissions()
        : Array.isArray(NEUTRAL_ENCLAVE_DIPLOMATIC_COMMISSIONS)
          ? NEUTRAL_ENCLAVE_DIPLOMATIC_COMMISSIONS
          : [];
    for (const nc of neutralDiplomaticList) {
      if (!nc || seenCommIds.has(nc.id)) continue;
      seenCommIds.add(nc.id);
      board.push(nc);
    }
    const isekaiCommList = Array.isArray(raw?.isekaiCommissions)
      ? raw.isekaiCommissions
      : typeof src.getIsekaiGuildCommissions === 'function'
        ? src.getIsekaiGuildCommissions()
        : Array.isArray(ISEKAI_GUILD_COMMISSIONS)
          ? ISEKAI_GUILD_COMMISSIONS
          : [];
    for (const ic of isekaiCommList) {
      if (!ic || seenCommIds.has(ic.id)) continue;
      seenCommIds.add(ic.id);
      board.push(ic);
    }

    const activeCommissions = Array.isArray(raw?.activeCommissions)
      ? raw.activeCommissions
      : typeof src.getActiveCommissions === 'function'
        ? src.getActiveCommissions()
        : board.filter((c) => c.status === 'ACCEPTED' || c.status === 'READY_TO_TURN_IN');

    const promotion =
      raw?.promotion ||
      (typeof src.evaluatePromotionEligibility === 'function'
        ? src.evaluatePromotionEligibility()
        : {});

    const mercenaries = Array.isArray(raw?.mercenaries)
      ? raw.mercenaries
      : typeof src.getMercenaryRoster === 'function'
        ? src.getMercenaryRoster()
        : GUILD_MERCENARY_ROSTER;

    const activeExpeditions = Array.isArray(raw?.activeExpeditions)
      ? raw.activeExpeditions
      : Array.isArray(src.activeExpeditions)
        ? src.activeExpeditions
        : [];

    const rawLb =
      raw?.leaderboard ||
      (typeof src.getGuildRankingLeaderboard === 'function' ? src.getGuildRankingLeaderboard() : null);
    const leaderboardEntries = Array.isArray(rawLb)
      ? rawLb
      : Array.isArray(rawLb?.entries)
        ? rawLb.entries
        : Array.isArray(rawLb?.topTen)
          ? rawLb.topTen
          : [];

    if (raw?.monsterCoreCounts && typeof raw.monsterCoreCounts === 'object') {
      for (const [cid, cnt] of Object.entries(raw.monsterCoreCounts)) {
        this._isekaiCoreInventory[cid] = Math.max(0, Number(cnt || 0));
      }
    }
    if (raw?.unappraisedRelicCounts && typeof raw.unappraisedRelicCounts === 'object') {
      for (const [rid, cnt] of Object.entries(raw.unappraisedRelicCounts)) {
        this._isekaiUnappraisedCounts[rid] = Math.max(0, Number(cnt || 0));
      }
    }
    const baseGold = Number(raw?.gold ?? raw?.partyGold ?? sys?.partyGold ?? 240);
    const gold = Math.max(0, baseGold + Number(this._guildWalletDeltaGold || 0));

    return {
      sys: src,
      isRegistered,
      license,
      rankCode,
      rankDef,
      board,
      activeCommissions,
      promotion,
      mercenaries,
      activeExpeditions,
      leaderboardEntries,
      gold,
      learnedRecipes: new Set(
        Array.isArray(raw?.learnedSecretRecipes)
          ? raw.learnedSecretRecipes
          : sys?.learnedSecretRecipes instanceof Set
            ? Array.from(sys.learnedSecretRecipes)
            : []
      )
    };
  }

  renderGuildBoardModal() {
    if (!this.dom.guildModal || !this._guildOpen) return;
    const g = this._normalizeGuildView(this._guildData);
    const lic = g.license || {};
    const gp = Number(lic.gp ?? 0);
    const activeTab = this._normalizeGuildTabKey(this._guildActiveTab);
    this._guildActiveTab = activeTab;
    const rankLabel = CLASSICAL_RANK_TITLES_ZH[g.rankCode] || `${g.rankCode}阶`;

    const tabs = [
      { id: 'board', label: '悬赏契约', icon: 'item_wax_sealed_scroll' },
      { id: 'promotion', label: '八阶铭牌晋升', icon: `item_guild_plaque_${g.rankCode === 'SS' ? 'sss' : g.rankCode.toLowerCase()}` },
      { id: 'cores', label: '魔石兑现', icon: 'tool_merchant_balance_scales' },
      { id: 'appraisal', label: '真眼圣遗物鉴定', icon: 'arm_true_eye_gold_monocle' }
    ];

    const tabsHtml = tabs
      .map(
        (tb) => `
          <button type="button" class="v19-tab-btn ${activeTab === tb.id ? 'is-active' : ''}" data-guild-tab="${esc(tb.id)}">
            ${renderVoxelIconImgHtml(tb.icon, 22)}
            <span>${esc(tb.label)}</span>
          </button>
        `
      )
      .join('');

    this.dom.guildModal.innerHTML = `
      <div class="v10-modal-panel v19-counter-shell" role="dialog" aria-label="${esc(t('place.guildHall', null, '冒险者公会'))}前台">
        ${renderIronCornerBracketsHtml()}
        <header class="v19-counter-header">
          <div class="v19-header-left">
            ${renderGuildMetalNameplateSvgHtml(g.rankCode, 48)}
            <div class="v19-header-titles">
              <h2>${esc(t('place.guildHall', null, '冒险者公会'))}前台</h2>
              <p class="v19-greeting-line">${esc(rankLabel)}（${esc(g.rankCode)}阶）｜功绩 ${gp} GP</p>
            </div>
          </div>
          <div class="v19-header-right">
            <span class="v19-purse-pill">${renderVoxelIconImgHtml('item_gold_coin_pouch', 20)}<span class="tabular-nums">${Math.round(g.gold)} 金</span></span>
            ${
              !g.isRegistered
                ? `<button type="button" class="crpg-brass-btn btn-crimson v10-xs-btn" data-guild-action="register"><span>登记入册</span></button>`
                : ''
            }
            ${renderCrpgCloseMedallionBtnHtml('data-guild-action="close"', '关闭公会前台')}
          </div>
        </header>

        <nav class="v19-top-tabs" aria-label="公会前台业务">
          <div class="v19-tab-group">${tabsHtml}</div>
        </nav>

        ${this._guildFeedbackMsg ? `<div class="v19-feedback-toast">${esc(this._guildFeedbackMsg)}</div>` : ''}

        ${this._renderActiveGuildSubtabHtml(g)}
      </div>
    `;
  }

  _buildBaltoCounterStripHtml(_g) {
    return '';
  }

  _renderActiveGuildSubtabHtml(g) {
    const tab = this._normalizeGuildTabKey(this._guildActiveTab);
    if (tab === 'promotion') return this._renderGuildPromotionTabHtml(g);
    if (tab === 'cores') return this._renderGuildCoresCounterTabHtml(g);
    if (tab === 'appraisal') return this._renderGuildAppraisalCounterTabHtml(g);
    if (tab === 'mercenaries') return this._renderGuildMercenaryAndExpeditionHtml(g);
    if (tab === 'leaderboard') return this._renderGuildLeaderboardHtml(g);
    if (tab === 'alliance_chain') {
      return `<div class="v19-two-col-body" style="grid-template-columns:1fr;">${this.renderAlliancePactAndSupplyChainBoardHtml({ sourceModal: 'guild', guildView: g })}</div>`;
    }
    return this._renderGuildCommissionBoardHtml(g, this._guildCategoryFilter === 'ACTIVE_ONLY');
  }

  _isIsekaiEmergencyCommission(c) {
    return Boolean(
      c &&
        (String(c.id || '').startsWith('comm_isekai_') ||
          c.isekaiSubTheme ||
          c.storyEchoTag ||
          String(c.category || '').toUpperCase().startsWith('ISEKAI_'))
    );
  }

  _isDarkPurificationCommission(c) {
    return Boolean(
      c &&
        (c.hostileTerritoryId ||
          c.hostileFactionId ||
          c.hostileDomainId ||
          String(c.category || '').toUpperCase() === 'DARK_PURIFICATION')
    );
  }

  _isNeutralEnclaveCommission(c) {
    return Boolean(
      c &&
        (String(c.category || '').toUpperCase() === 'NEUTRAL_ENCLAVE_COMMISSION' ||
          c.neutralFactionId ||
          c.neutralEnclaveId ||
          c.isNeutralCommission ||
          String(c.id || '').startsWith('comm_neutral_'))
    );
  }

  _renderGuildCommissionBoardHtml(g, onlyActive = false) {
    const filters = [
      { id: 'ALL', label: '全部' },
      { id: 'ACTIVE_ONLY', label: '在身' },
      { id: 'ISEKAI_EMERGENCY_ALL', label: '迷宫' },
      { id: 'DARK_PURIFICATION', label: '讨伐' },
      { id: 'NEUTRAL_ENCLAVE_COMMISSION', label: '盟邦' }
    ];
    const curFilter = onlyActive ? 'ACTIVE_ONLY' : this._guildCategoryFilter || 'ALL';

    const filtered = g.board.filter((c) => {
      if (curFilter === 'ACTIVE_ONLY') {
        return c.status === 'ACCEPTED' || c.status === 'READY_TO_TURN_IN';
      }
      if (curFilter === 'ISEKAI_EMERGENCY_ALL') return this._isIsekaiEmergencyCommission(c);
      if (curFilter === 'DARK_PURIFICATION') return this._isDarkPurificationCommission(c);
      if (curFilter === 'NEUTRAL_ENCLAVE_COMMISSION') return this._isNeutralEnclaveCommission(c);
      return true;
    });

    const list = filtered.length > 0 ? filtered : g.board.slice(0, 6);
    const pageSize = 6;
    const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
    const page = clamp(this._guildPage, 0, totalPages - 1);
    const pageItems = list.slice(page * pageSize, (page + 1) * pageSize);

    const selected =
      list.find((c) => c.id === this._selectedGuildCommId) ||
      pageItems[0] ||
      list[0] ||
      null;
    if (selected) this._selectedGuildCommId = selected.id;

    const filterBtnsHtml = filters
      .map(
        (f) => `
          <button type="button" class="v19-tab-btn ${curFilter === f.id ? 'is-active' : ''}" style="padding:3px 9px;font-size:11.5px;" data-guild-cat="${esc(f.id)}">
            <span>${esc(f.label)}</span>
          </button>
        `
      )
      .join('');

    const tilesHtml = pageItems
      .map((c) => {
        const isSel = selected && c.id === selected.id;
        const shortName = trimShortTileNameZh(c.titleZh || c.title || '悬赏契约', 6);
        const rk = String(c.rankRequired || c.rank || 'F').toUpperCase();
        return `
          <button type="button" class="v19-voxel-tile ${isSel ? 'is-selected' : ''}" data-guild-select-comm="${esc(c.id)}">
            ${renderDomainVoxelIconHtml(c, 56)}
            <span class="v19-tile-name">${esc(shortName)}</span>
            <span class="v19-tile-sub">${esc(rk)}阶</span>
          </button>
        `;
      })
      .join('');

    let detailHtml = '<div class="v19-focus-card v19-detail-card"><p class="v19-concise-desc">当前分类暂无悬赏契约。</p></div>';
    if (selected) {
      const titleZh = stripBookQuotes(selected.titleZh || selected.title || '公会契约');
      const rk = String(selected.rankRequired || selected.rank || 'F').toUpperCase();
      const goldReward = Number(selected.rewards?.gold ?? selected.rewardGold ?? 85);
      const gpReward = Number(selected.rewards?.gp ?? selected.rewardGp ?? 25);
      const descZh = trimConciseGameDescZh(
        selected.summaryZh || selected.descriptionZh || selected.description || selected.epilogueEchoZh,
        34,
        '清剿指定目标并携信物回前台核验领赏。'
      );
      const status = String(selected.status || 'OPEN').toUpperCase();
      let ctaBtnHtml = `
        <button type="button" class="crpg-brass-btn btn-crimson" data-guild-action="accept-comm" data-comm-id="${esc(selected.id)}">
          <span>揭下契约</span>
        </button>
      `;
      if (status === 'READY_TO_TURN_IN') {
        ctaBtnHtml = `
          <button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn" data-guild-action="turnin-comm" data-comm-id="${esc(selected.id)}">
            <span>交付领赏</span>
          </button>
        `;
      } else if (status === 'ACCEPTED') {
        ctaBtnHtml = `
          <button type="button" class="crpg-brass-btn" data-guild-action="abandon-comm" data-comm-id="${esc(selected.id)}">
            <span>退回契约</span>
          </button>
          <button type="button" class="crpg-brass-btn btn-crimson" data-guild-action="turnin-comm" data-comm-id="${esc(selected.id)}">
            <span>核验交付</span>
          </button>
        `;
      }

      detailHtml = `
        <article class="v19-focus-card v19-detail-card" data-comm-focus="${esc(selected.id)}">
          <div class="v19-focus-top">
            ${renderDomainVoxelIconHtml(selected, 72)}
            <div class="v19-focus-title-col">
              <span class="v19-kicker-tag">${esc(rk)}阶契约</span>
              <h3>${esc(titleZh)}</h3>
            </div>
          </div>
          <div class="v19-pill-row">
            <span class="v19-stat-pill">赏金 +${goldReward} 金</span>
            <span class="v19-stat-pill">功绩 +${gpReward} GP</span>
          </div>
          <p class="v19-concise-desc" title="${esc(selected.summaryZh || selected.descriptionZh || selected.description || descZh)}">${esc(descZh)}</p>
          <div class="v19-cta-row">${ctaBtnHtml}</div>
        </article>
      `;
    }

    return `
      <div class="v19-two-col-body">
        <section class="v19-zone-box" aria-label="悬赏契约列表">
          <div class="v19-zone-head">
            <div class="v19-tab-group">${filterBtnsHtml}</div>
          </div>
          <div class="v19-voxel-grid">${tilesHtml}</div>
          <div class="v19-pager-row">
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-guild-page-delta="-1" ${page <= 0 ? 'disabled' : ''}><span>上一页</span></button>
            <span class="tabular-nums">${page + 1}/${totalPages}</span>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-guild-page-delta="1" ${page >= totalPages - 1 ? 'disabled' : ''}><span>下一页</span></button>
          </div>
        </section>
        ${detailHtml}
      </div>
    `;
  }

  _renderGuildPromotionTabHtml(g) {
    const curRank = String(g.rankCode || 'F').toUpperCase();
    const curIdx = Math.max(0, GUILD_RANK_ORDER.indexOf(curRank));
    const promo = g.promotion || {};
    const nextRank = promo.nextRank || GUILD_RANK_ORDER[curIdx + 1] || 'SSS';
    const selectedRk = String(this._selectedGuildRankCode || nextRank || curRank).toUpperCase();
    this._selectedGuildRankCode = selectedRk;

    const tilesHtml = GUILD_RANK_ORDER.map((rk, idx) => {
      const pal = GUILD_METAL_PLATE_GRADIENTS[rk] || GUILD_METAL_PLATE_GRADIENTS.F;
      const isSel = rk === selectedRk;
      const tag = rk === curRank ? '当前' : idx < curIdx ? '已授' : `${Number(GUILD_RANKS[rk]?.gpRequired || 0)}GP`;
      return `
        <button type="button" class="v19-voxel-tile ${isSel ? 'is-selected' : ''}" data-guild-select-rank="${esc(rk)}">
          ${renderGuildMetalNameplateSvgHtml(rk, 56)}
          <span class="v19-tile-name">${esc(rk)}阶${esc(pal.metalZh)}</span>
          <span class="v19-tile-sub">${esc(tag)}</span>
        </button>
      `;
    }).join('');

    const rDef = GUILD_RANKS[selectedRk] || GUILD_RANKS.F;
    const pal = GUILD_METAL_PLATE_GRADIENTS[selectedRk] || GUILD_METAL_PLATE_GRADIENTS.F;
    const selIdx = Math.max(0, GUILD_RANK_ORDER.indexOf(selectedRk));
    const isNext = selectedRk === nextRank && curRank !== 'SSS';
    const gpNow = Number(g.license?.gp ?? 0);
    const gpReq = Number(rDef.gpRequired || 0);
    const trial =
      Object.values(PROMOTION_TRIALS || {}).find((t) => t.targetRank === selectedRk) || null;
    const conciseDesc = trimConciseGameDescZh(
      trial?.titleZh
        ? `完成试炼「${stripBookQuotes(trial.titleZh)}」即可授勋${pal.metalZh}铭牌。`
        : rDef.exclusiveGearReward?.nameZh
          ? `晋升后授发专属信物「${stripBookQuotes(rDef.exclusiveGearReward.nameZh)}」。`
          : `凭累计讨伐功绩换授${pal.metalZh}铭牌与高阶悬赏权限。`,
      34
    );

    return `
      <div class="v19-two-col-body">
        <section class="v19-zone-box" aria-label="八阶金属铭牌">
          <div class="v19-zone-head"><h3>八阶铭牌架</h3></div>
          <div class="v19-voxel-grid cols-4">${tilesHtml}</div>
        </section>
        <article class="v19-focus-card v19-detail-card" data-rank-focus="${esc(selectedRk)}">
          <div class="v19-focus-top">
            ${renderGuildMetalNameplateSvgHtml(selectedRk, 72)}
            <div class="v19-focus-title-col">
              <span class="v19-kicker-tag">${esc(pal.metalZh)}铭牌</span>
              <h3>${esc(CLASSICAL_RANK_TITLES_ZH[selectedRk] || selectedRk)}（${esc(selectedRk)}阶）</h3>
            </div>
          </div>
          <div class="v19-pill-row">
            <span class="v19-stat-pill">功绩 ${gpNow} / ${gpReq} GP</span>
            ${rDef.exclusiveGearReward ? `<span class="v19-stat-pill">${esc(trimShortTileNameZh(rDef.exclusiveGearReward.nameZh, 7))}</span>` : ''}
          </div>
          <p class="v19-concise-desc">${esc(conciseDesc)}</p>
          <div class="v19-cta-row">
            ${
              selectedRk === curRank
                ? '<span class="v19-stat-pill">当前佩挂中</span>'
                : isNext
                  ? `<button type="button" class="crpg-brass-btn" data-guild-action="start-trial" ${promo.trialActive ? 'disabled' : ''}><span>${promo.trialActive ? '试炼进行中' : '领受试炼'}</span></button>
                     <button type="button" class="crpg-brass-btn btn-crimson" data-guild-action="complete-promo"><span>核验晋升</span></button>`
                  : selIdx < curIdx
                    ? '<span class="v19-stat-pill">已授勋归档</span>'
                    : '<span class="v19-stat-pill">需先晋升前序阶位</span>'
            }
          </div>
        </article>
      </div>
    `;
  }

  _renderGuildIsekaiCounterTabHtml(g) {
    return this._renderGuildCoresCounterTabHtml(g);
  }

  _renderGuildCoresCounterTabHtml(g) {
    const curRankDef = GUILD_RANKS[g.rankCode] || GUILD_RANKS.F;
    const buybackBonusPct = Number(curRankDef.coreBuybackBonusPct || 0);
    const coreEntries = Object.values(GUILD_MONSTER_CORE_EXCHANGE_TABLE || {});
    let totalCores = 0;
    let totalGold = 0;
    for (const ce of coreEntries) {
      const qty = Math.max(0, Number(this._isekaiCoreInventory[ce.itemId] || 0));
      totalCores += qty;
      totalGold += Math.round(Number(ce.baseGold || 10) * (1 + buybackBonusPct / 100)) * qty;
    }

    const selected =
      coreEntries.find((ce) => ce.itemId === this._selectedGuildCoreId) ||
      coreEntries.find((ce) => Number(this._isekaiCoreInventory[ce.itemId] || 0) > 0) ||
      coreEntries[0];
    if (selected) this._selectedGuildCoreId = selected.itemId;

    const tilesHtml = coreEntries
      .map((ce) => {
        const qty = Math.max(0, Number(this._isekaiCoreInventory[ce.itemId] || 0));
        const isSel = selected && ce.itemId === selected.itemId;
        const shortName = trimShortTileNameZh(ce.nameZh, 5);
        return `
          <button type="button" class="v19-voxel-tile ${isSel ? 'is-selected' : ''}" data-guild-select-core="${esc(ce.itemId)}">
            ${renderDomainVoxelIconHtml(ce.itemId, 56)}
            <span class="v19-tile-name">${esc(shortName)}</span>
            <span class="v19-tile-sub">${esc(ce.coreRank)}阶 ×${qty}</span>
          </button>
        `;
      })
      .join('');

    const selQty = selected ? Math.max(0, Number(this._isekaiCoreInventory[selected.itemId] || 0)) : 0;
    const selUnitGold = selected
      ? Math.round(Number(selected.baseGold || 10) * (1 + buybackBonusPct / 100))
      : 0;
    const conciseOrigin = trimConciseGameDescZh(
      selected ? `讨伐${selected.monsterOriginZh || '迷宫魔物'}所得魔核，可过秤兑现赏银与功绩。` : '',
      34
    );

    return `
      <div class="v19-two-col-body">
        <section class="v19-zone-box" aria-label="迷宫魔石行囊">
          <div class="v19-zone-head">
            <h3>魔石托盘</h3>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-guild-action="restock-monster-cores"><span>清点行囊</span></button>
          </div>
          <div class="v19-voxel-grid cols-4">${tilesHtml}</div>
        </section>
        <article class="v19-focus-card v19-detail-card" data-core-focus="${esc(selected?.itemId || '')}">
          <div class="v19-focus-top">
            ${renderBrassBalanceScaleSvgHtml(72)}
            <div class="v19-focus-title-col">
              <span class="v19-kicker-tag">黄铜天平收购台</span>
              <h3>${esc(stripBookQuotes(selected?.nameZh || '迷宫魔石'))}</h3>
            </div>
          </div>
          <div class="v19-pill-row">
            <span class="v19-stat-pill">单枚 ${selUnitGold} 金</span>
            <span class="v19-stat-pill">功绩 +${Number(selected?.baseGp || 5)} GP</span>
            <span class="v19-stat-pill">持有 ×${selQty}</span>
          </div>
          <p class="v19-concise-desc">${esc(conciseOrigin)}</p>
          <div class="v19-cta-row">
            <button type="button" class="crpg-brass-btn" data-guild-action="exchange-single-core" data-core-id="${esc(selected?.itemId || '')}" ${selQty <= 0 ? 'disabled' : ''}>
              <span>兑现本项</span>
            </button>
            <button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn" data-guild-action="exchange-all-cores" ${totalCores <= 0 ? 'disabled' : ''}>
              <span>全部兑现（+${totalGold}金）</span>
            </button>
          </div>
        </article>
      </div>
    `;
  }

  _renderGuildAppraisalCounterTabHtml(g) {
    const curRankDef = GUILD_RANKS[g.rankCode] || GUILD_RANKS.F;
    const crystalDiscountPct = Number(curRankDef.crystalAppraisalDiscountPct || 0);
    const relicEntries = Object.values(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {});
    const pageSize = 6;
    const totalPages = Math.max(1, Math.ceil(relicEntries.length / pageSize));
    const page = clamp(this._guildPage, 0, totalPages - 1);
    const pageItems = relicEntries.slice(page * pageSize, (page + 1) * pageSize);

    const selected =
      relicEntries.find((r) => r.id === this._selectedGuildRelicId) ||
      pageItems.find((r) => Number(this._isekaiUnappraisedCounts[r.id] || 0) > 0) ||
      pageItems[0] ||
      relicEntries[0];
    if (selected) this._selectedGuildRelicId = selected.id;

    const tilesHtml = pageItems
      .map((rel) => {
        const cnt = Math.max(0, Number(this._isekaiUnappraisedCounts[rel.id] ?? 0));
        const isSel = selected && rel.id === selected.id;
        const shortName = trimShortTileNameZh(rel.name, 5);
        return `
          <button type="button" class="v19-voxel-tile ${isSel ? 'is-selected' : ''}" data-guild-select-relic="${esc(rel.id)}">
            ${renderDomainVoxelIconHtml(rel.id, 56)}
            <span class="v19-tile-name">${esc(shortName)}</span>
            <span class="v19-tile-sub">DC${Number(rel.appraisalDifficultyDC || 14)} ×${cnt}</span>
          </button>
        `;
      })
      .join('');

    const selCount = selected ? Math.max(0, Number(this._isekaiUnappraisedCounts[selected.id] ?? 0)) : 0;
    const isEyeMode = this._isekaiAppraisalMode === 'true_eye';
    const crystalFee = selected
      ? Math.max(5, Math.round(Number(selected.guildCrystalFeeGold || 50) * (1 - crystalDiscountPct / 100)))
      : 35;
    const selDesc = trimConciseGameDescZh(
      selected?.surfaceHintZh || selected?.lore || '迷宫出土的蒙尘器物，需真眼破封真名。',
      34
    );

    const revealMatch =
      this._lastAppraisalReveal &&
      this._lastAppraisalReveal.unappraisedItemId === selected?.id &&
      this._lastAppraisalReveal.revealedItem
        ? this._lastAppraisalReveal
        : null;

    return `
      <div class="v19-two-col-body">
        <section class="v19-zone-box" aria-label="待鉴定圣遗物">
          <div class="v19-zone-head">
            <h3>蒙尘圣遗物</h3>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-guild-action="restock-unappraised-relics"><span>取出行囊</span></button>
          </div>
          <div class="v19-voxel-grid">${tilesHtml}</div>
          <div class="v19-pager-row">
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-guild-page-delta="-1" ${page <= 0 ? 'disabled' : ''}><span>上一页</span></button>
            <span class="tabular-nums">${page + 1}/${totalPages}</span>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-guild-page-delta="1" ${page >= totalPages - 1 ? 'disabled' : ''}><span>下一页</span></button>
          </div>
        </section>

        <div class="v19-focus-card v19-detail-card">
          ${
            revealMatch
              ? renderGoldenHexagramAppraisalFrameHtml(revealMatch)
              : `
                <div class="v19-focus-top">
                  ${renderDomainVoxelIconHtml(selected?.id || 'arm_true_eye_gold_monocle', 72)}
                  <div class="v19-focus-title-col">
                    <span class="v19-kicker-tag">鉴定难度 DC ${Number(selected?.appraisalDifficultyDC || 14)}｜存量 ×${selCount}</span>
                    <h3>${esc(stripBookQuotes(selected?.name || '蒙尘遗物'))}</h3>
                  </div>
                </div>
                <p class="v19-concise-desc">${esc(selDesc)}</p>
              `
          }
          <div class="v19-pill-row">
            <button type="button" class="v19-tab-btn ${isEyeMode ? 'is-active' : ''}" style="padding:3px 10px;font-size:11.5px;" data-guild-action="set-appraisal-mode" data-mode="true_eye">
              <span>自主真眼（免费）</span>
            </button>
            <button type="button" class="v19-tab-btn ${!isEyeMode ? 'is-active' : ''}" style="padding:3px 10px;font-size:11.5px;" data-guild-action="set-appraisal-mode" data-mode="crystal_orb">
              <span>水晶球（${crystalFee}金）</span>
            </button>
          </div>
          <div class="v19-cta-row">
            <button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn" data-guild-action="appraise-relic" data-relic-id="${esc(selected?.id || '')}" ${selCount <= 0 ? 'disabled' : ''}>
              <span>${isEyeMode ? '真眼破封鉴定' : `水晶球破译（${crystalFee}金）`}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  _renderGuildMercenaryAndExpeditionHtml(g) {
    const cards = g.mercenaries
      .slice(0, 4)
      .map((m) => {
        const isHired = Boolean(m.isHired || m.inActiveParty);
        return `
          <div class="v19-voxel-tile">
            ${renderVoxelIconImgHtml('arm_knight_greathelm', 56)}
            <span class="v19-tile-name">${esc(trimShortTileNameZh(m.nameZh, 5))}</span>
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-guild-action="${isHired ? 'dismiss-merc' : 'hire-merc'}" data-merc-id="${esc(m.id)}">
              <span>${isHired ? '解雇' : `${Number(m.effectiveHireFeeGold ?? m.hireFeeGold ?? 95)}金`}</span>
            </button>
          </div>
        `;
      })
      .join('');
    return `<div class="v19-two-col-body" style="grid-template-columns:1fr;"><div class="v19-zone-box"><div class="v19-voxel-grid cols-4">${cards}</div></div></div>`;
  }

  _renderGuildLeaderboardHtml(g) {
    const rows = g.leaderboardEntries
      .slice(0, 5)
      .map(
        (entry, idx) => `
          <div class="v19-ing-mini-slot" style="justify-content:space-between;width:100%;">
            <span>#${Number(entry.position || idx + 1)} ${esc(trimShortTileNameZh(entry.squadNameZh || entry.squadName || '冒险团', 6))}</span>
            <span>${esc(String(entry.guildRank || 'F').toUpperCase())}阶｜${Number(entry.gp || 0)} GP</span>
          </div>
        `
      )
      .join('');
    return `<div class="v19-two-col-body" style="grid-template-columns:1fr;"><div class="v19-zone-box">${rows}</div></div>`;
  }

  _onGuildModalClick(e) {
    if (e.target === this.dom.guildModal) {
      this.closeGuildBoardModal();
      return;
    }
    const npcBtn = e.target.closest('[data-guild-npc]');
    if (npcBtn) {
      this._guildActiveNpcId = npcBtn.getAttribute('data-guild-npc') || 'alicia_starfeather';
      this.renderGuildBoardModal();
      return;
    }
    const tabBtn = e.target.closest('[data-guild-tab]');
    if (tabBtn) {
      this._guildActiveTab = this._normalizeGuildTabKey(tabBtn.getAttribute('data-guild-tab') || 'board');
      this._guildPage = 0;
      this.renderGuildBoardModal();
      return;
    }
    const pageBtn = e.target.closest('[data-guild-page-delta]');
    if (pageBtn) {
      this._guildPage = Math.max(0, this._guildPage + Number(pageBtn.getAttribute('data-guild-page-delta') || 0));
      this.renderGuildBoardModal();
      return;
    }
    const selComm = e.target.closest('[data-guild-select-comm]');
    if (selComm) {
      this._selectedGuildCommId = selComm.getAttribute('data-guild-select-comm') || '';
      this.renderGuildBoardModal();
      return;
    }
    const selRank = e.target.closest('[data-guild-select-rank]');
    if (selRank) {
      this._selectedGuildRankCode = selRank.getAttribute('data-guild-select-rank') || 'F';
      this.renderGuildBoardModal();
      return;
    }
    const selCore = e.target.closest('[data-guild-select-core]');
    if (selCore) {
      this._selectedGuildCoreId = selCore.getAttribute('data-guild-select-core') || '';
      this.renderGuildBoardModal();
      return;
    }
    const selRelic = e.target.closest('[data-guild-select-relic]');
    if (selRelic) {
      this._selectedGuildRelicId = selRelic.getAttribute('data-guild-select-relic') || '';
      this.renderGuildBoardModal();
      return;
    }
    if (this._handleAllianceSupplyChainClick(e, 'guild')) {
      return;
    }
    const catBtn = e.target.closest('[data-guild-cat]');
    if (catBtn) {
      this._guildCategoryFilter = catBtn.getAttribute('data-guild-cat') || 'ALL';
      this._guildPage = 0;
      this.renderGuildBoardModal();
      return;
    }

    const actBtn = e.target.closest('[data-guild-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-guild-action');
    const g = this._normalizeGuildView(this._guildData);

    if (act === 'close') {
      this.closeGuildBoardModal();
      return;
    }
    if (act === 'register') {
      const fn = this._cb(this._guildCallbacks, 'onRegisterAdventurer');
      const res = fn ? fn() : g.sys?.registerAdventurer?.({});
      this._guildFeedbackMsg = trimConciseGameDescZh(res?.messageZh || '已登记入册，授发黑铁铭牌。', 26);
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'claim-daily') {
      const fn = this._cb(this._guildCallbacks, 'onClaimDailySupplies');
      const res = fn ? fn() : g.sys?.claimDailyGuildSupplies?.();
      this._guildFeedbackMsg = trimConciseGameDescZh(res?.messageZh || res?.reasonZh || '已支领今日公会配给。', 26);
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'accept-comm') {
      const id = actBtn.getAttribute('data-comm-id');
      const fn = this._cb(this._guildCallbacks, 'onAcceptCommission');
      let res;
      if (fn) {
        res = fn(id);
      } else {
        if (!g.isRegistered && typeof g.sys?.registerAdventurer === 'function') {
          g.sys.registerAdventurer({});
          if (this._guildData && typeof this._guildData === 'object') {
            this._guildData.isRegistered = true;
          }
        }
        res = g.sys?.acceptCommission?.(id);
      }
      this._guildFeedbackMsg = trimConciseGameDescZh(res?.messageZh || res?.reasonZh || '已揭下悬赏契约。', 26);
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'abandon-comm') {
      const id = actBtn.getAttribute('data-comm-id');
      const fn = this._cb(this._guildCallbacks, 'onAbandonCommission');
      const res = fn ? fn(id) : g.sys?.abandonCommission?.(id);
      this._guildFeedbackMsg = trimConciseGameDescZh(res?.messageZh || '已退回悬赏契约。', 26);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'turnin-comm') {
      const id = actBtn.getAttribute('data-comm-id');
      const fn = this._cb(this._guildCallbacks, 'onTurnInCommission');
      const res = fn ? fn(id) : g.sys?.turnInCommission?.(id);
      this._guildFeedbackMsg = trimConciseGameDescZh(res?.messageZh || '赏金与功绩已核验入册。', 26);
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'start-trial') {
      const fn = this._cb(this._guildCallbacks, 'onStartPromotionTrial');
      const res = fn ? fn() : g.sys?.startPromotionTrial?.();
      this._guildFeedbackMsg = trimConciseGameDescZh(res?.messageZh || res?.reasonZh || '已领受晋升试炼令。', 26);
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'complete-promo') {
      const fn = this._cb(this._guildCallbacks, 'onCompletePromotion');
      const res = fn ? fn() : g.sys?.completePromotionTrialAndPromote?.();
      this._guildFeedbackMsg = trimConciseGameDescZh(res?.messageZh || res?.reasonZh || '晋升核验完成。', 26);
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'hire-merc') {
      const mercId = actBtn.getAttribute('data-merc-id');
      const fn = this._cb(this._guildCallbacks, 'onHireMercenary');
      const res = fn
        ? fn(mercId)
        : (() => {
            const r1 = g.sys?.hireMercenary?.(mercId);
            g.sys?.assignMercenaryToParty?.(mercId);
            return r1;
          })();
      this._guildFeedbackMsg = trimConciseGameDescZh(res?.messageZh || '佣兵已入列随行。', 26);
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'dismiss-merc') {
      const mercId = actBtn.getAttribute('data-merc-id');
      const fn = this._cb(this._guildCallbacks, 'onDismissMercenary');
      const res = fn ? fn(mercId) : g.sys?.unassignMercenaryFromParty?.(mercId);
      this._guildFeedbackMsg = trimConciseGameDescZh(res?.messageZh || '已解除随行编组。', 26);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'restock-monster-cores') {
      for (const ce of Object.values(GUILD_MONSTER_CORE_EXCHANGE_TABLE || {})) {
        this._isekaiCoreInventory[ce.itemId] = Number(this._isekaiCoreInventory[ce.itemId] || 0) + 1;
      }
      this._guildFeedbackMsg = '已清点行囊内狩猎所得魔石。';
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'exchange-single-core' || act === 'exchange-all-cores') {
      const submissions = [];
      if (act === 'exchange-single-core') {
        const coreId = actBtn.getAttribute('data-core-id') || '';
        const avail = Math.max(0, Number(this._isekaiCoreInventory[coreId] || 0));
        if (coreId && avail > 0) submissions.push({ itemId: coreId, count: avail });
      } else {
        for (const [coreId, cnt] of Object.entries(this._isekaiCoreInventory)) {
          const avail = Math.max(0, Number(cnt || 0));
          if (avail > 0 && GUILD_MONSTER_CORE_EXCHANGE_TABLE[coreId]) {
            submissions.push({ itemId: coreId, count: avail });
          }
        }
      }
      if (submissions.length === 0) {
        this._guildFeedbackMsg = '行囊内暂无可兑现魔石。';
        this.renderGuildBoardModal();
        return;
      }
      if (!g.isRegistered && typeof g.sys?.registerAdventurer === 'function') {
        g.sys.registerAdventurer({});
      }
      const fnEx = this._cb(this._guildCallbacks, 'onExchangeMonsterCores');
      const res = fnEx
        ? fnEx(submissions)
        : typeof g.sys?.exchangeMonsterCoresAtGuild === 'function'
          ? g.sys.exchangeMonsterCoresAtGuild(submissions)
          : exchangeMonsterCoresAtGuild(g.sys, submissions);
      if (res?.ok) {
        for (const sub of submissions) {
          this._isekaiCoreInventory[sub.itemId] = Math.max(
            0,
            Number(this._isekaiCoreInventory[sub.itemId] || 0) - Number(sub.count || 0)
          );
        }
        this._guildWalletDeltaGold += Number(res.totalGoldEarned || 0);
      }
      this._guildFeedbackMsg = `魔石过秤兑讫：+${Number(res?.totalGoldEarned || 0)} 金，+${Number(res?.totalGpEarned || 0)} GP。`;
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'set-appraisal-mode') {
      const mode = actBtn.getAttribute('data-mode');
      this._isekaiAppraisalMode = mode === 'crystal_orb' ? 'crystal_orb' : 'true_eye';
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'toggle-appraisal-monocle') {
      this._isekaiMonocleEquipped = !this._isekaiMonocleEquipped;
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'restock-unappraised-relics') {
      for (const relId of Object.keys(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {})) {
        if (Number(this._isekaiUnappraisedCounts[relId] || 0) < 1) {
          this._isekaiUnappraisedCounts[relId] = 1;
        }
      }
      this._guildFeedbackMsg = '已从行囊取出待鉴定遗物。';
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
      return;
    }
    if (act === 'appraise-relic') {
      const relicId = actBtn.getAttribute('data-relic-id') || this._selectedGuildRelicId || '';
      const count = Math.max(0, Number(this._isekaiUnappraisedCounts[relicId] || 0));
      if (!relicId || count <= 0) return;

      const fnApp = this._cb(this._guildCallbacks, 'onAppraiseRelic');
      let res = null;
      if (fnApp) {
        res = fnApp(relicId, this._isekaiAppraisalMode);
      } else if (this._isekaiAppraisalMode === 'crystal_orb') {
        res = guildCrystalAppraise(g.sys, relicId, { partyGold: g.gold });
        if (res?.ok && res?.appraised) {
          this._guildWalletDeltaGold -= Number(res.feePaid || 0);
        }
      } else {
        res = appraiseMysteryItem(relicId, 6, false, {
          hasMonocle: this._isekaiMonocleEquipped,
          fixedNaturalRoll: 16
        });
      }

      if (res?.ok && res?.appraised) {
        this._isekaiUnappraisedCounts[relicId] = Math.max(0, count - 1);
        this._lastAppraisalReveal = res;
        this._appraisedRelicHistory.unshift(res);
      }
      this._guildFeedbackMsg = trimConciseGameDescZh(res?.messageZh || res?.reasonZh || '圣遗物真名已破封。', 26);
      this._notify(this._guildFeedbackMsg);
      this.renderGuildBoardModal();
    }
  }


  /* ==========================================================================
   * 2. 【河畔无框 3D 垂钓手账】尺寸品质大字报 + 极简三项属性 (FishingMinigameOverlay)
   * ========================================================================== */

  openFishingOverlay(fishingViewData = {}, callbacks = {}) {
    if (!this.dom.fishingOverlay) return;
    ensureV12DiegeticStylesInjected();
    this._fishingData = fishingViewData || {};
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._fishingCallbacks = { ...this._fishingCallbacks, ...callbacks };
    }
    this._fishingOpen = true;
    this._attachFishingKeyListeners();
    this.dom.fishingOverlay.classList.remove('is-hidden');
    this._buildFishingOverlaySkeleton();
    this.updateFishingOverlay(this._fishingData);
    this._enterModalFocus('fishing', this.dom.fishingOverlay);
  }

  closeFishingOverlay() {
    if (this._isReelingHeld) this._setReelingHold(false);
    this._fishingOpen = false;
    this._detachFishingKeyListeners();
    if (this.dom.fishingOverlay) {
      this.dom.fishingOverlay.classList.add('is-hidden');
    }
    this._exitModalFocus('fishing');
    const fn = this._cb(this._fishingCallbacks, 'onCloseFishing');
    if (fn) fn();
  }

  isFishingOverlayOpen() {
    return Boolean(this._fishingOpen);
  }

  _normalizeFishingSnapshot(raw = {}) {
    const sys =
      typeof raw?.getSnapshot === 'function'
        ? raw
        : typeof raw?.fishing?.getSnapshot === 'function'
          ? raw.fishing
          : null;
    const snap = sys ? sys.getSnapshot() : raw?.snapshot || raw || {};
    const spotObj =
      FISHING_SPOTS.find((s) => s.id === (snap.spotId || raw.spotId)) || FISHING_SPOTS[0];
    const encyc =
      raw?.encyclopedia ||
      (sys && typeof sys.getEncyclopediaProgress === 'function'
        ? sys.getEncyclopediaProgress()
        : {
            totalSpecies: FISH_ENCYCLOPEDIA.length,
            discoveredCount: 0,
            crownCount: 0,
            anglerLevel: 1,
            entries: FISH_ENCYCLOPEDIA.map((f) => ({ ...f, record: { discovered: false, caughtCount: 0 } }))
          });

    return {
      sys,
      state: String(snap.state || 'IDLE').toUpperCase(),
      spotId: snap.spotId || spotObj?.id || 'spot_mill_arch_pool',
      spotName: sanitizeDiegeticProse(snap.spotName || spotObj?.name || '碎石水车碧潭'),
      activeBaitId: snap.activeBaitId || raw.activeBaitId || 'bait_earthworm',
      activeTackleId: snap.activeTackleId || raw.activeTackleId || '',
      biteSplashActive: Boolean(snap.biteSplashActive),
      fakeNibbleActive: Boolean(snap.fakeNibbleActive),
      barPos: clamp(Number(snap.barPos ?? 18), 0, 100),
      barWidth: clamp(Number(snap.barWidth ?? 26), 10, 65),
      fishPos: clamp(Number(snap.fishPos ?? 30), 0, 100),
      fishBurstActive: Boolean(snap.fishBurstActive),
      captureProgress: clamp(Number(snap.captureProgress ?? 0), 0, 100),
      lineTension: clamp(Number(snap.lineTension ?? 0), 0, 100),
      goldenShoalActive: Boolean(
        snap.goldenShoalActive ||
          raw.goldenShoalActive ||
          (Array.isArray(snap.activeFishShoalState?.activeSpotIds) &&
            snap.activeFishShoalState.activeSpotIds.includes(snap.spotId || spotObj?.id || 'spot_mill_arch_pool'))
      ),
      perfectHoldSec: Number(snap.perfectHoldSec ?? raw.perfectHoldSec ?? 0),
      perfectComboActive: Boolean(
        snap.perfectComboActive ||
          raw.perfectComboActive ||
          Number(snap.perfectComboMultiplier ?? 1) > 1 ||
          Number(snap.perfectHoldSec ?? 0) >= 1.35
      ),
      perfectComboMultiplier: Math.max(2, Math.round(Number(snap.perfectComboMultiplier ?? raw.perfectComboMultiplier ?? 2))),
      seasonId: String(snap.seasonId || raw.seasonId || 'spring'),
      weatherId: String(snap.weatherId || raw.weatherId || 'clear'),
      isDungeonLabyrinth: Boolean(snap.isDungeonLabyrinth || raw.isDungeonLabyrinth),
      canQuickReel: snap.canQuickReel !== undefined ? Boolean(snap.canQuickReel) : true,
      lastResult: snap.lastResult || raw.lastResult || null,
      encyclopedia: encyc,
      baitCounts: raw.baitCounts || null
    };
  }

  _buildFishingOverlaySkeleton() {
    if (!this.dom.fishingOverlay) return;
    const snap = this._normalizeFishingSnapshot(this._fishingData);

    const baitBtnsHtml = FISHING_BAIT_LIST.map((b) => {
      const active = b.id === snap.activeBaitId || b.id === snap.activeTackleId;
      const countTxt =
        snap.baitCounts && snap.baitCounts[b.id] !== undefined ? `×${snap.baitCounts[b.id]}` : '';
      return `
        <button type="button" class="v10-bait-slot-btn ${active ? 'is-selected' : ''}" data-fish-bait="${esc(b.id)}" title="${esc(b.name)}">
          ${renderPolychromeUiIcon(b.id, 20, { category: 'bait', name: b.name })}
          <span class="v10-bait-name">${esc(b.name.replace(/普通饵|拟饵|钓组/g, ''))}</span>
          ${countTxt ? `<small class="tabular-nums">${esc(countTxt)}</small>` : ''}
        </button>
      `;
    }).join('');

    this.dom.fishingOverlay.innerHTML = `
      <aside class="v10-fishing-dock-console v12-oak-tackle-box" aria-label="河畔垂钓手账">
        <header class="v10-fish-header">
          <div class="v10-fish-spot-title">
            ${renderBakedOilIconHtml('fishing_rod', 28)}
            <div>
              <strong data-fish-ref="spotName">${esc(snap.spotName)}</strong>
            </div>
          </div>
          <div class="v10-fish-head-btns">
            <button type="button" class="crpg-brass-btn v10-xs-btn" data-fish-action="toggle-encyc">
              ${renderBakedOilIconHtml('sys_golden_fish', 15)}
              <span>鱼拓 (${FISH_ENCYCLOPEDIA.length})</span>
            </button>
            ${renderCrpgCloseMedallionBtnHtml('data-fish-action="close"', '收竿离开', 'codex-close-btn v12-forged-close-badge')}
          </div>
        </header>

        <div class="v11-golden-shoal-banner ${snap.goldenShoalActive ? '' : 'is-hidden'}" data-fish-ref="goldenShoalBanner">
          ${renderBakedOilIconHtml('sys_golden_fish', 20)}
          <div class="v11-shoal-banner-copy">
            <strong>黄金鱼潮（金冠率倍增）</strong>
          </div>
        </div>

        <div class="v10-bait-quick-bar" data-fish-ref="baitBar">${baitBtnsHtml}</div>

        <div class="v10-fish-arena-grid">
          <div class="v10-fish-water-column" data-fish-ref="waterTrack">
            <div class="v10-catch-emerald-zone" data-fish-ref="catchZone"></div>
            <div class="v10-swimming-fish-marker" data-fish-ref="fishMarker">
              ${renderPolychromeUiIcon('icon_fish_trout', 22)}
            </div>
          </div>

          <div class="v10-fish-meters-col">
            <div class="v11-fish-status-top-row">
              <div class="v10-fish-state-banner" data-fish-ref="stateBanner">择饵挥竿</div>
              <span class="v11-perfect-combo-badge tabular-nums ${snap.perfectComboActive ? '' : 'is-hidden'}" data-fish-ref="perfectComboBadge">
                ${renderPolychromeUiIcon('icon_crown_size', 14)}
                <span data-fish-ref="perfectComboText">连贯 ×${snap.perfectComboMultiplier}</span>
              </span>
            </div>

            <div class="v10-meter-group">
              <div class="v10-meter-label-row">
                <span>收线进度</span>
                <strong class="tabular-nums" data-fish-ref="capturePct">0%</strong>
              </div>
              <div class="v10-meter-track is-capture">
                <div class="v10-meter-fill" data-fish-ref="captureFill" style="width:0%"></div>
              </div>
            </div>

            <div class="v10-meter-group">
              <div class="v10-meter-label-row">
                <span>钓线张力</span>
                <strong class="tabular-nums" data-fish-ref="tensionPct">0%</strong>
              </div>
              <div class="v10-meter-track is-tension">
                <div class="v10-meter-fill" data-fish-ref="tensionFill" style="width:0%"></div>
              </div>
            </div>

            <div class="v10-fish-cta-row">
              <button type="button" class="crpg-brass-btn btn-crimson" data-fish-action="cast" data-fish-ref="castBtn">
                ${renderPolychromeUiIcon('icon_bobber', 16)}<span>挥竿</span>
              </button>
              <button type="button" class="crpg-brass-btn v10-urgent-hook-btn is-hidden" data-fish-action="hook" data-fish-ref="hookBtn">
                ${renderPolychromeUiIcon('icon_bobber', 18)}<span>提竿 [Space]</span>
              </button>
              <button type="button" class="crpg-brass-btn v10-reel-hold-btn is-hidden" data-fish-hold-reel="1" data-fish-ref="reelHoldBtn">
                <span>按住收线 [Space]</span>
              </button>
              <button type="button" class="crpg-brass-btn" data-fish-action="quick-reel" data-fish-ref="quickReelBtn">
                ${renderPolychromeUiIcon('icon_d20', 16)}<span>D20 速钓</span>
              </button>
            </div>
          </div>
        </div>

        <div class="v10-catch-appreciation-slot is-hidden" data-fish-ref="catchCard"></div>

        <div class="v10-fish-encyclopedia-drawer ${this._fishEncyclopediaOpen ? '' : 'is-hidden'}" data-fish-ref="encycDrawer">
          ${this._buildFishEncyclopediaHtml(snap.encyclopedia)}
        </div>
      </aside>
    `;

    const q = (sel) => this.dom.fishingOverlay.querySelector(sel);
    this._fishDomRefs = {
      spotName: q('[data-fish-ref="spotName"]'),
      goldenShoalBanner: q('[data-fish-ref="goldenShoalBanner"]'),
      perfectComboBadge: q('[data-fish-ref="perfectComboBadge"]'),
      perfectComboText: q('[data-fish-ref="perfectComboText"]'),
      baitBar: q('[data-fish-ref="baitBar"]'),
      waterTrack: q('[data-fish-ref="waterTrack"]'),
      catchZone: q('[data-fish-ref="catchZone"]'),
      fishMarker: q('[data-fish-ref="fishMarker"]'),
      stateBanner: q('[data-fish-ref="stateBanner"]'),
      capturePct: q('[data-fish-ref="capturePct"]'),
      captureFill: q('[data-fish-ref="captureFill"]'),
      tensionPct: q('[data-fish-ref="tensionPct"]'),
      tensionFill: q('[data-fish-ref="tensionFill"]'),
      castBtn: q('[data-fish-ref="castBtn"]'),
      hookBtn: q('[data-fish-ref="hookBtn"]'),
      reelHoldBtn: q('[data-fish-ref="reelHoldBtn"]'),
      quickReelBtn: q('[data-fish-ref="quickReelBtn"]'),
      catchCard: q('[data-fish-ref="catchCard"]'),
      encycDrawer: q('[data-fish-ref="encycDrawer"]')
    };
  }

  /**
   * High-frequency 60FPS zero-flicker partial DOM updater.
   */
  updateFishingOverlay(tickState = {}) {
    if (!this._fishingOpen || !this.dom.fishingOverlay) return;
    if (!this._fishDomRefs) {
      this._buildFishingOverlaySkeleton();
    }
    this._fishingData = tickState && Object.keys(tickState).length > 0 ? tickState : this._fishingData;
    const s = this._normalizeFishingSnapshot(this._fishingData);
    const refs = this._fishDomRefs;
    if (!refs) return;

    if (refs.spotName && refs.spotName.textContent !== s.spotName) {
      refs.spotName.textContent = sanitizeDiegeticProse(s.spotName);
    }
    if (refs.goldenShoalBanner) {
      refs.goldenShoalBanner.classList.toggle('is-hidden', !s.goldenShoalActive);
    }
    if (refs.perfectComboBadge) {
      const showCombo = Boolean(s.perfectComboActive && s.state === 'HOOKED_MINIGAME');
      refs.perfectComboBadge.classList.toggle('is-hidden', !showCombo);
      if (showCombo && refs.perfectComboText) {
        const comboLbl = `连贯 ×${s.perfectComboMultiplier}`;
        if (refs.perfectComboText.textContent !== comboLbl) {
          refs.perfectComboText.textContent = comboLbl;
        }
      }
    }

    const trackH = 168;
    const zoneH = clamp((s.barWidth / 100) * trackH, 24, trackH - 8);
    const maxBottomPx = Math.max(1, trackH - zoneH);
    const zoneOffsetBottom = clamp((s.barPos / Math.max(1, 100 - s.barWidth)) * maxBottomPx, 0, maxBottomPx);
    if (refs.catchZone) {
      refs.catchZone.style.height = `${zoneH.toFixed(1)}px`;
      refs.catchZone.style.transform = `translate3d(0, ${(-zoneOffsetBottom).toFixed(1)}px, 0)`;
    }

    const fishBottomPx = clamp((s.fishPos / 100) * (trackH - 26), 0, trackH - 26);
    if (refs.fishMarker) {
      refs.fishMarker.style.transform = `translate3d(0, ${(-fishBottomPx).toFixed(1)}px, 0)`;
      refs.fishMarker.classList.toggle('is-bursting', s.fishBurstActive);
    }

    const capRounded = `${Math.round(s.captureProgress)}%`;
    if (refs.capturePct && refs.capturePct.textContent !== capRounded) {
      refs.capturePct.textContent = capRounded;
    }
    if (refs.captureFill) {
      refs.captureFill.style.width = `${s.captureProgress.toFixed(1)}%`;
    }

    const tenRounded = `${Math.round(s.lineTension)}%`;
    if (refs.tensionPct && refs.tensionPct.textContent !== tenRounded) {
      refs.tensionPct.textContent = tenRounded;
    }
    if (refs.tensionFill) {
      refs.tensionFill.style.width = `${s.lineTension.toFixed(1)}%`;
      refs.tensionFill.classList.toggle('is-danger', s.lineTension >= 78);
    }

    if (refs.baitBar) {
      const btns = refs.baitBar.querySelectorAll('[data-fish-bait]');
      for (let i = 0; i < btns.length; i++) {
        const bid = btns[i].getAttribute('data-fish-bait');
        btns[i].classList.toggle('is-selected', bid === s.activeBaitId || bid === s.activeTackleId);
      }
    }

    let bannerTxt = '准备挥竿';
    if (s.state === 'CASTING') bannerTxt = '浮漂入水';
    else if (s.state === 'WAITING_BITE') {
      if (s.biteSplashActive) bannerTxt = '咬钩！速提竿！';
      else if (s.fakeNibbleActive) bannerTxt = '试探轻啄，稳住';
      else bannerTxt = '静候咬钩';
    } else if (s.state === 'HOOKED_MINIGAME') {
      bannerTxt = s.fishBurstActive ? '大鱼冲刺，适度松线' : '控框锁住游鱼';
    } else if (s.state === 'CAUGHT') {
      bannerTxt = '起竿得手';
    } else if (s.state === 'ESCAPED') {
      bannerTxt = '脱钩潜逃';
    }

    if (refs.stateBanner) {
      if (refs.stateBanner.textContent !== bannerTxt) {
        refs.stateBanner.textContent = bannerTxt;
      }
      refs.stateBanner.classList.toggle('is-bite-alert', s.biteSplashActive);
    }

    const canCast = s.state === 'IDLE' || s.state === 'CAUGHT' || s.state === 'ESCAPED';
    const showHook = s.biteSplashActive || (s.state === 'WAITING_BITE' && s.biteSplashActive);
    const inMinigame = s.state === 'HOOKED_MINIGAME';

    refs.castBtn?.classList.toggle('is-hidden', !canCast);
    refs.hookBtn?.classList.toggle('is-hidden', !showHook);
    refs.reelHoldBtn?.classList.toggle('is-hidden', !inMinigame);
    refs.quickReelBtn?.classList.toggle('is-hidden', !(inMinigame || showHook));

    // Hero Size & Quality Catch Poster + Minimalist 3-Stat Row
    if (s.lastResult && (s.lastResult.fish || s.lastResult.fishId) && refs.catchCard) {
      const fishObj = s.lastResult.fish || FISH_BY_ID[s.lastResult.fishId] || s.lastResult || {};
      const fishDisplay = toDisplayItem(fishObj);
      const lenCm = Number(s.lastResult.lengthCm ?? s.lastResult.sizeCm ?? fishObj.maxLengthCm ?? 42);
      const sig = `${fishDisplay.itemId}_${lenCm}_${s.lastResult.timestamp || s.state}`;
      if (sig !== this._lastShownCatchSignature) {
        this._lastShownCatchSignature = sig;
        const isCrown = Boolean(
          s.lastResult.isCrownSize ||
            s.lastResult.crownSize ||
            (fishObj.crownThresholdCm && lenCm >= fishObj.crownThresholdCm)
        );
        const rarityShort = sanitizeDiegeticProse(
          fishObj.rarityLabelZh || resolveItemRarityLabelZh(fishObj)
        ).replace(/(?:白装|翠装|湛蓝|紫装|金装)$/, '');
        const qualityHeadline = isCrown ? '金冠巨物' : `${rarityShort}品质`;
        const marketPrice = fishDisplay.hasExplicitPrice ? fishDisplay.unitPriceGp : Number(fishObj.marketPriceGp || 0);
        const fishOilBadgeHtml = renderCookingIngredientOilIconHtml(
          fishObj.cookingIngredientId || fishDisplay.itemId,
          52
        );

        refs.catchCard.innerHTML = `
          <div class="v13-fish-catch-poster ${isCrown ? 'is-crown-catch' : ''}">
            ${fishOilBadgeHtml}
            <div class="v13-catch-poster-body">
              <div class="v13-catch-poster-headline">
                <div class="v13-catch-name-cluster">
                  <span class="v13-catch-quality-stamp">${esc(qualityHeadline)}</span>
                  <strong class="v13-catch-fish-title">${esc(fishDisplay.displayNameZh)}</strong>
                </div>
                <span class="v13-catch-size-hero tabular-nums">${lenCm.toFixed(1)}<small>cm</small></span>
              </div>
              <div class="v13-catch-tri-stats">
                <div class="v13-catch-stat-cell">
                  <small>尺幅</small>
                  <strong class="tabular-nums">${lenCm.toFixed(1)} cm</strong>
                </div>
                <div class="v13-catch-stat-cell">
                  <small>品阶</small>
                  <strong>${esc(isCrown ? `${rarityShort}金冠` : rarityShort)}</strong>
                </div>
                <div class="v13-catch-stat-cell">
                  <small>估值</small>
                  <strong class="tabular-nums">${marketPrice} 金</strong>
                </div>
              </div>
            </div>
          </div>
        `;
        refs.catchCard.classList.remove('is-hidden');
      }
    }
  }

  _buildFishEncyclopediaHtml(encyc = {}) {
    const entries = Array.isArray(encyc.entries) && encyc.entries.length > 0 ? encyc.entries : FISH_ENCYCLOPEDIA;
    const totalCount = Number(encyc.totalSpecies || entries.length || FISH_ENCYCLOPEDIA.length);
    const cards = entries
      .map((f) => {
        const rec = f.record || {};
        const discovered = Boolean(rec.discovered || rec.caughtCount > 0);
        const crown = Boolean(rec.hasCrownSize);
        return `
          <div class="v10-fish-dex-card ${discovered ? 'is-discovered' : 'is-unknown'}">
            <span class="v10-fish-dex-icon">${renderPolychromeUiIcon(f.id, 24, { category: 'fish', name: f.name, rarity: f.rarity })}</span>
            <div class="v10-fish-dex-info">
              <div class="v10-fish-dex-name">
                <strong>${esc(discovered ? f.name : '未录潜鳞')}</strong>
                ${crown ? `<span class="v10-crown-mini" title="金冠纪录">${renderPolychromeUiIcon('icon_crown_size', 14)}</span>` : ''}
              </div>
              <small class="tabular-nums">
                ${
                  discovered
                    ? `${Number(rec.maxLengthCm || f.minLengthCm).toFixed(1)} cm ｜ ${rec.caughtCount || 1} 尾`
                    : `金冠 ${f.crownThresholdCm} cm ｜ ${Number(f.marketPriceGp || 18)} 金`
                }
              </small>
            </div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="v10-fish-dex-header">
        <strong>${renderBakedOilIconHtml('sys_golden_fish', 17)} 鱼拓录（${Number(encyc.discoveredCount || 0)}/${totalCount}）</strong>
        <span class="tabular-nums">金冠 ${Number(encyc.crownCount || 0)} ｜ Lv.${Number(encyc.anglerLevel || 1)}</span>
      </div>
      <div class="v10-fish-dex-grid">${cards}</div>
    `;
  }

  _onFishingOverlayClick(e) {
    const baitBtn = e.target.closest('[data-fish-bait]');
    if (baitBtn) {
      const baitId = baitBtn.getAttribute('data-fish-bait');
      const fn = this._cb(this._fishingCallbacks, 'onSelectBait');
      if (fn) fn(baitId);
      else {
        const s = this._normalizeFishingSnapshot(this._fishingData);
        s.sys?.equipBaitOrTackle?.(baitId);
        this._fishingData.activeBaitId = baitId;
      }
      this.updateFishingOverlay(this._fishingData);
      return;
    }

    const actBtn = e.target.closest('[data-fish-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-fish-action');
    const s = this._normalizeFishingSnapshot(this._fishingData);

    if (act === 'close') {
      this.closeFishingOverlay();
      return;
    }
    if (act === 'toggle-encyc') {
      this._fishEncyclopediaOpen = !this._fishEncyclopediaOpen;
      if (this._fishDomRefs?.encycDrawer) {
        if (this._fishEncyclopediaOpen) {
          this._fishDomRefs.encycDrawer.innerHTML = this._buildFishEncyclopediaHtml(s.encyclopedia);
          this._fishDomRefs.encycDrawer.classList.remove('is-hidden');
        } else {
          this._fishDomRefs.encycDrawer.classList.add('is-hidden');
        }
      }
      return;
    }
    if (act === 'cast') {
      const fn = this._cb(this._fishingCallbacks, 'onCast');
      if (fn) fn(s.spotId);
      else s.sys?.startCast?.(s.spotId);
      this.updateFishingOverlay(this._fishingData);
      return;
    }
    if (act === 'hook') {
      const fn = this._cb(this._fishingCallbacks, 'onHook');
      if (fn) fn();
      else s.sys?.attemptHook?.();
      this.updateFishingOverlay(this._fishingData);
      return;
    }
    if (act === 'quick-reel') {
      const fn = this._cb(this._fishingCallbacks, 'onQuickReel');
      if (fn) fn();
      else s.sys?.attemptQuickCheckReel?.();
      this.updateFishingOverlay(this._fishingData);
    }
  }
  /* ==========================================================================
   * 3. 【野外篝火 vs 室内三脚铁锅低密度双栏料理台】
   * 左栏：56x56 三维体素食谱/去毒食材格；右栏：76x76 菜肴详情 + <=3增益胶囊 + <=34字风味 + 折叠手记
   * ========================================================================== */

  openCookingModal(cookingViewData = {}, callbacks = {}) {
    if (!this.dom.cookingModal) return;
    ensureV12DiegeticStylesInjected();
    if (this._guildOpen) this.closeGuildBoardModal();
    if (this._tradeOpen) this.closeRegionalTradeModal();
    this._cookingData = cookingViewData || {};
    this._recipeNotesDrawerOpen = false;
    this._cookingPage = 0;

    const detectedStation = this._detectCookingStationKind(cookingViewData);
    this._cookingStationKind = detectedStation;
    if (cookingViewData?.mode === 'dungeon_meshi_codex') {
      this._cookingMode = 'dungeon_meshi_codex';
      this._cookingStationKind = 'kitchen';
      this._cookingSubTab = cookingViewData?.subTab === 'detox' ? 'detox' : 'monster_feast';
    } else {
      this._cookingMode = 'freeform_hearth';
      if (this._cookingStationKind === 'campfire') {
        this._cookingSubTab = 'campfire_simple';
      } else if (this._cookingSubTab === 'campfire_simple') {
        this._cookingSubTab = 'recipes';
      }
    }

    if (callbacks && Object.keys(callbacks).length > 0) {
      this._cookingCallbacks = { ...this._cookingCallbacks, ...callbacks };
    }
    const sys = this._resolveCookingSystemRef(this._cookingData);
    if (sys?.activeUtensilId) {
      this._activeUtensilId = normalizeCookingUtensilId(sys.activeUtensilId);
    }
    if (!Array.isArray(this._cookingSlots) || this._cookingSlots.length !== 5) {
      this._cookingSlots = [null, null, null, null, null];
    }
    this._cookingOpen = true;
    this.dom.cookingModal.classList.remove('is-hidden');
    this.renderCookingModal();
    this._enterModalFocus('cooking', this.dom.cookingModal);
  }

  closeCookingModal() {
    this._cookingOpen = false;
    this._revealedCookResult = null;
    this._comprehendedDrawerOpen = false;
    this._recipeNotesDrawerOpen = false;
    if (this._voxelStoveStage) {
      try {
        this._voxelStoveStage.dispose?.();
      } catch (_) {}
      this._voxelStoveStage = null;
    }
    this._voxelStoveCanvasEl = null;
    if (this.dom.cookingModal) {
      this.dom.cookingModal.classList.add('is-hidden');
    }
    this._exitModalFocus('cooking');
    const fn = this._cb(this._cookingCallbacks, 'onCloseCooking');
    if (fn) fn();
  }

  toggleCookingModal(cookingViewData = {}, callbacks = {}) {
    if (this._cookingOpen) {
      this.closeCookingModal();
    } else {
      this.openCookingModal(cookingViewData, callbacks);
    }
    return this._cookingOpen;
  }

  isCookingModalOpen() {
    return Boolean(this._cookingOpen);
  }

  _detectCookingStationKind(raw = {}) {
    if (!raw || typeof raw !== 'object') return 'campfire';
    if (raw.stationKind === 'kitchen' || raw.isIndoorKitchen === true || raw.mode === 'dungeon_meshi_codex') {
      return 'kitchen';
    }
    if (raw.stationKind === 'campfire' || raw.isCampfire === true) {
      return 'campfire';
    }
    const hay = `${raw.station?.id || ''} ${raw.stationId || ''} ${raw.station?.type || ''} ${raw.station?.name || ''} ${raw.stationName || ''}`.toLowerCase();
    if (/tavern|inn|kitchen|cauldron|hearth|guild|homestead|酒馆|厨房|铁锅|客栈|庄园|公会/.test(hay)) {
      return 'kitchen';
    }
    return 'campfire';
  }

  _resolveCookingSystemRef(raw = {}) {
    if (typeof raw?.cookByRecipe === 'function') return raw;
    if (typeof raw?.cookingSystem?.cookByRecipe === 'function') return raw.cookingSystem;
    if (typeof raw?.manager?.cooking?.cookByRecipe === 'function') return raw.manager.cooking;
    if (typeof raw?.cooking?.cookByRecipe === 'function') return raw.cooking;
    return this._previewCooking || null;
  }

  _syncCookingSnapshotFromSys(sys) {
    if (!sys || !this._cookingData || typeof this._cookingData !== 'object') return;
    if (sys.ingredients && typeof sys.ingredients === 'object') {
      this._cookingData.ingredientsInventory = { ...sys.ingredients };
    }
    if (Array.isArray(sys.cookedDishes)) {
      this._cookingData.cookedDishes = [...sys.cookedDishes];
    }
    if (sys.comprehendedRecipes instanceof Set) {
      this._cookingData.comprehendedRecipeIds = Array.from(sys.comprehendedRecipes);
    }
    this._cookingData.activeMealBuff = sys.activeMealBuff || null;
  }

  _normalizeCookingView(raw = {}) {
    const sys = this._resolveCookingSystemRef(raw);
    const rawIngMap =
      (sys?.ingredients && Object.keys(sys.ingredients).length > 0 ? sys.ingredients : null) ||
      raw?.ingredientsInventory ||
      raw?.ingredients ||
      sys?.ingredients ||
      {};
    const pantryCounts = {};
    if (rawIngMap instanceof Map) {
      for (const [k, v] of rawIngMap.entries()) pantryCounts[k] = Number(v || 0);
    } else if (Array.isArray(rawIngMap)) {
      for (const it of rawIngMap) {
        if (it?.id) pantryCounts[it.id] = Number(it.count ?? it.quantity ?? 1);
      }
    } else if (typeof rawIngMap === 'object') {
      for (const [k, v] of Object.entries(rawIngMap)) pantryCounts[k] = Number(v || 0);
    }

    const cookedDishes = Array.isArray(sys?.cookedDishes)
      ? sys.cookedDishes
      : Array.isArray(raw?.cookedDishes)
        ? raw.cookedDishes
        : [];
    const activeMealBuff = sys?.activeMealBuff ?? raw?.activeMealBuff ?? null;
    return {
      sys,
      pantryCounts,
      cookedDishes,
      activeMealBuff,
      lockStationKind: Boolean(raw?.lockStationKind)
    };
  }

  _resolveCompanionResonanceForRecipe(recipeId, category, isGreatSuccess = false) {
    const comps = Object.values(COMPANION_FAVORITE_DISHES || {});
    const exact = recipeId
      ? comps.find((c) => Array.isArray(c.favoriteRecipeIds) && c.favoriteRecipeIds.includes(recipeId))
      : null;
    const liked =
      exact ||
      comps.find((c) => Array.isArray(c.likedCategories) && c.likedCategories.includes(category));
    const chosen = liked || comps[0];
    if (!chosen) return null;
    return {
      companionId: chosen.companionId,
      companionName: chosen.companionName,
      roleTitle: chosen.roleTitle,
      isGreatSuccess,
      isFavorite: Boolean(exact),
      lineZh: isGreatSuccess ? chosen.greatSuccessLineZh : chosen.tastingLineZh
    };
  }

  _matchesPantryCategoryTab(ing, tabKey) {
    if (!ing || tabKey === 'all') return true;
    return true;
  }

  _resolveUtensilFourCharTitle(ut) {
    const map = {
      cast_iron_pot: '铸铁汤锅',
      charcoal_grill: '果木炭烤',
      stone_oven: '红砖石窑',
      copper_skillet: '红铜煎锅'
    };
    return (ut?.id && map[ut.id]) || '铸铁汤锅';
  }

  _resolveUtensilOilIconHtml(utensilId, size = 28) {
    return renderDomainVoxelIconHtml(utensilId || 'cast_iron_pot', size);
  }

  _applyPhysicalHearthChiaroscuroLighting() {}
  _applyMacroVoxelCameraFraming() {}
  _syncVoxelStoveCanvasStage() {}

  _getPreparedCountForMonsterIng(sys, ingId) {
    if (!ingId) return 0;
    if (sys && typeof sys.getPreprocessedIngredientCount === 'function') {
      return Math.max(0, Number(sys.getPreprocessedIngredientCount(ingId) || 0));
    }
    return 0;
  }

  _matchesMonsterFamilyFilter() {
    return true;
  }

  _formatTasteAttitudeLabelZh(tag = '') {
    const map = {
      reluctant_then_two_bowls: '连盛两碗',
      praise_hearth_heat: '盛赞火候',
      steady_approval: '认可扎实',
      warm_gratitude: '暖心驱寒'
    };
    return map[tag] || '圆桌好评';
  }

  _renderDungeonMeshiCodexModalHtml(c) {
    this._cookingStationKind = 'kitchen';
    if (this._cookingSubTab === 'campfire_simple') this._cookingSubTab = 'monster_feast';
    return this._buildUnifiedCookingPanelHtml(c);
  }

  renderCookingModal() {
    if (!this.dom.cookingModal || !this._cookingOpen) return;
    const c = this._normalizeCookingView(this._cookingData);
    this.dom.cookingModal.innerHTML = this._buildUnifiedCookingPanelHtml(c);
  }

  _buildUnifiedCookingPanelHtml(c) {
    const isKitchen = this._cookingStationKind === 'kitchen';
    const stationTitle = isKitchen ? '室内三脚铁锅' : '野外路旁篝火';
    const stationSub = isKitchen ? `全系精烹与${resolveTerm('system.underland_cooking')}` : '简易炙烤与热汤';
    const stationIcon = isKitchen ? 'furn_cooking_iron_hearth' : 'hud_campfire_rest';

    const campfireRecipes = CULINARY_RECIPES.filter(
      (r) => !r.isDungeonMeshiRecipe && Number(r.tier || 1) <= 2
    );
    const standardKitchenRecipes = CULINARY_RECIPES.filter((r) => !r.isDungeonMeshiRecipe);
    const monsterFeastRecipes = DUNGEON_MESHI_RECIPES;

    let subTab = this._cookingSubTab;
    if (!isKitchen) {
      subTab = 'campfire_simple';
    } else if (!['recipes', 'monster_feast', 'detox'].includes(subTab)) {
      subTab = 'recipes';
    }
    this._cookingSubTab = subTab;

    const topSubTabsHtml = isKitchen
      ? `
        <button type="button" class="v19-tab-btn ${subTab === 'recipes' ? 'is-active' : ''}" data-cook-subtab="recipes">
          ${renderVoxelIconImgHtml('food_crispy_roast_whole_chicken', 20)}<span>精烹菜谱</span>
        </button>
        <button type="button" class="v19-tab-btn ${subTab === 'monster_feast' ? 'is-active' : ''}" data-cook-subtab="monster_feast">
          ${renderVoxelIconImgHtml('food_scorpion_mushroom_hotpot', 20)}<span>${esc(resolveTerm('system.underland_cooking'))}</span>
        </button>
        <button type="button" class="v19-tab-btn ${subTab === 'detox' ? 'is-active' : ''}" data-cook-subtab="detox">
          ${renderVoxelIconImgHtml('wpn_dagger_twin', 20)}<span>食材去毒台</span>
        </button>
      `
      : `
        <button type="button" class="v19-tab-btn is-active" data-cook-subtab="campfire_simple">
          ${renderVoxelIconImgHtml('food_grilled_fish_skewer', 20)}<span>简易炙烤汤食</span>
        </button>
      `;

    const stationSwitchHtml = c.lockStationKind
      ? ''
      : `
        <div class="v19-tab-group">
          <button type="button" class="v19-tab-btn ${!isKitchen ? 'is-active' : ''}" style="padding:4px 9px;font-size:11.5px;" data-cook-station="campfire"><span>野外篝火</span></button>
          <button type="button" class="v19-tab-btn ${isKitchen ? 'is-active' : ''}" style="padding:4px 9px;font-size:11.5px;" data-cook-station="kitchen"><span>酒馆铁锅</span></button>
        </div>
      `;

    if (subTab === 'detox') {
      return this._buildDetoxStationBodyHtml(c, {
        stationTitle,
        stationSub,
        stationIcon,
        topSubTabsHtml,
        stationSwitchHtml
      });
    }

    const activeList =
      subTab === 'campfire_simple'
        ? campfireRecipes
        : subTab === 'monster_feast'
          ? monsterFeastRecipes
          : standardKitchenRecipes;

    const pageSize = 6;
    const totalPages = Math.max(1, Math.ceil(activeList.length / pageSize));
    const page = clamp(this._cookingPage, 0, totalPages - 1);
    const pageRecipes = activeList.slice(page * pageSize, (page + 1) * pageSize);

    const selected =
      activeList.find((r) => r.id === this._selectedCookRecipeId) ||
      pageRecipes[0] ||
      activeList[0];
    if (selected) this._selectedCookRecipeId = selected.id;

    const gridTilesHtml = pageRecipes
      .map((rec) => {
        const isSel = selected && rec.id === selected.id;
        const shortName = trimShortTileNameZh(rec, 6);
        return `
          <button type="button" class="v19-voxel-tile ${isSel ? 'is-selected' : ''}" data-cook-select-recipe="${esc(rec.id)}">
            ${renderDomainVoxelIconHtml(rec, 56)}
            <span class="v19-tile-name">${esc(shortName)}</span>
          </button>
        `;
      })
      .join('');

    const reqIngs = Array.isArray(selected?.ingredients) ? selected.ingredients : [];
    const ingSlotsHtml = reqIngs
      .slice(0, 4)
      .map((ingId) => {
        const qty = Math.max(0, Number(c.pantryCounts[ingId] || 0));
        const prepped = MONSTER_CULINARY_INGREDIENTS[ingId]
          ? this._getPreparedCountForMonsterIng(c.sys, ingId) > 0
          : false;
        const shortIng = resolveShortIngredientNameZh(ingId);
        return `
          <span class="v19-ing-mini-slot" title="${esc(shortIng)}">
            ${renderDomainVoxelIconHtml(ingId, 28)}
            <span class="tabular-nums">×${qty}${prepped ? '净' : ''}</span>
          </span>
        `;
      })
      .join('');

    const buffPills = deriveDungeonMeshiTacticalTagsZh(selected).slice(0, 3);
    const buffPillsHtml = buffPills
      .map((tag) => `<span class="v19-stat-pill">${esc(tag)}</span>`)
      .join('');

    const oneLineFlavor = trimConciseGameDescZh(
      selected?.flavorDesc,
      30,
      '火候恰到好处，热香驱散旅途寒意与疲惫。'
    );

    let notesDrawerHtml = '';
    if (this._recipeNotesDrawerOpen && selected) {
      const reactions = Array.isArray(selected.companionTasteReactions)
        ? selected.companionTasteReactions.slice(0, 4)
        : [];
      const reactionLines =
        reactions.length > 0
          ? reactions
              .map(
                (rc) =>
                  `<div><strong>${esc(trimShortTileNameZh(rc.companionName, 4))}：</strong>${esc(trimConciseGameDescZh(rc.dialogueLineZh, 28))}</div>`
              )
              .join('')
          : (() => {
              const comp = this._resolveCompanionResonanceForRecipe(selected.id, selected.category, false);
              return comp
                ? `<div><strong>${esc(trimShortTileNameZh(comp.companionName, 4))}：</strong>${esc(trimConciseGameDescZh(comp.lineZh, 28))}</div>`
                : '<div>同伴围坐火旁分食热汤，士气振奋。</div>';
            })();
      const monsterIng = reqIngs.map((id) => MONSTER_CULINARY_INGREDIENTS[id]).find(Boolean);
      const detoxTip = monsterIng
        ? `<div><strong>去毒要诀：</strong>${esc(trimConciseGameDescZh(monsterIng.prepStepsZh || monsterIng.prepMethodLabelZh, 30))}</div>`
        : '';
      notesDrawerHtml = `
        <div class="v19-notes-drawer">
          ${detoxTip}
          ${reactionLines}
        </div>
      `;
    }

    const justCookedDish = this._revealedCookResult?.dish || null;

    return `
      <div class="v10-modal-panel v19-counter-shell" role="dialog" aria-label="${esc(stationTitle)}">
        ${renderIronCornerBracketsHtml()}
        <header class="v19-counter-header">
          <div class="v19-header-left">
            ${renderVoxelIconImgHtml(stationIcon, 46)}
            <div class="v19-header-titles">
              <h2>${esc(stationTitle)}</h2>
              <p class="v19-greeting-line">${esc(stationSub)}</p>
            </div>
          </div>
          <div class="v19-header-right">
            ${stationSwitchHtml}
            ${renderCrpgCloseMedallionBtnHtml('data-cook-action="close"', '离开灶台')}
          </div>
        </header>

        <nav class="v19-top-tabs" aria-label="料理分类">
          <div class="v19-tab-group">${topSubTabsHtml}</div>
        </nav>

        ${this._dmFeedbackMsg ? `<div class="v19-feedback-toast">${esc(this._dmFeedbackMsg)}</div>` : ''}

        <div class="v19-two-col-body">
          <section class="v19-zone-box" aria-label="食谱格">
            <div class="v19-voxel-grid">${gridTilesHtml}</div>
            <div class="v19-pager-row">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-cook-page-delta="-1" ${page <= 0 ? 'disabled' : ''}><span>上一页</span></button>
              <span class="tabular-nums">${page + 1}/${totalPages}</span>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-cook-page-delta="1" ${page >= totalPages - 1 ? 'disabled' : ''}><span>下一页</span></button>
            </div>
          </section>

          <article class="v19-focus-card v19-detail-card" data-cook-focus="${esc(selected?.id || '')}">
            <div class="v19-focus-top">
              ${renderDomainVoxelIconHtml(selected, 76)}
              <div class="v19-focus-title-col">
                <h3>${esc(selected ? toDisplayItem(selected).displayNameZh : '')}</h3>
                <div class="v19-ing-slot-row">${ingSlotsHtml}</div>
              </div>
            </div>
            <div class="v19-pill-row">${buffPillsHtml}</div>
            <p class="v19-concise-desc">${esc(oneLineFlavor)}</p>
            <div class="v19-cta-row">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-cook-action="toggle-recipe-notes" aria-expanded="${this._recipeNotesDrawerOpen ? 'true' : 'false'}">
                <span>${this._recipeNotesDrawerOpen ? '收起食谱手记' : '查看食谱手记'}</span>
              </button>
              <div style="display:flex;gap:8px;align-items:center;">
                ${
                  justCookedDish
                    ? `<button type="button" class="crpg-brass-btn" data-cook-action="eat-revealed-dish" data-dish-uid="${esc(justCookedDish.uid || '')}"><span>立即享用</span></button>`
                    : ''
                }
                <button type="button" class="crpg-brass-btn btn-crimson v10-gilded-turnin-btn" data-cook-action="cook-selected-recipe" data-recipe-id="${esc(selected?.id || '')}">
                  <span>生火烹制</span>
                </button>
              </div>
            </div>
            ${notesDrawerHtml}
          </article>
        </div>
      </div>
    `;
  }

  _buildDetoxStationBodyHtml(c, meta) {
    const list = MONSTER_CULINARY_INGREDIENT_LIST;
    const pageSize = 6;
    const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
    const page = clamp(this._cookingPage, 0, totalPages - 1);
    const pageItems = list.slice(page * pageSize, (page + 1) * pageSize);

    const selected =
      list.find((m) => m.id === this._selectedMonsterIngId) ||
      pageItems[0] ||
      list[0];
    if (selected) this._selectedMonsterIngId = selected.id;

    const tilesHtml = pageItems
      .map((ing) => {
        const isSel = selected && ing.id === selected.id;
        const prepped = this._getPreparedCountForMonsterIng(c.sys, ing.id) > 0;
        return `
          <button type="button" class="v19-voxel-tile ${isSel ? 'is-selected' : ''}" data-cook-select-dm-ing="${esc(ing.id)}">
            ${prepped ? '<span class="v19-regular-tag">已净制</span>' : ''}
            ${renderDomainVoxelIconHtml(ing.id, 56)}
            <span class="v19-tile-name">${esc(trimShortTileNameZh(ing, 6))}</span>
          </button>
        `;
      })
      .join('');

    const toolMeta = resolveMonsterDetoxToolMeta(selected || {});
    const preppedCnt = selected ? this._getPreparedCountForMonsterIng(c.sys, selected.id) : 0;
    const ownedCnt = selected ? Math.max(0, Number(c.pantryCounts[selected.id] || 0)) : 0;
    const conciseSteps = trimConciseGameDescZh(
      selected?.prepStepsZh || selected?.ecologyNotesZh,
      30,
      '剔除毒腺与杂质，激发双倍鲜味。'
    );

    return `
      <div class="v10-modal-panel v19-counter-shell" role="dialog" aria-label="食材去毒台">
        ${renderIronCornerBracketsHtml()}
        <header class="v19-counter-header">
          <div class="v19-header-left">
            ${renderVoxelIconImgHtml(meta.stationIcon, 46)}
            <div class="v19-header-titles">
              <h2>${esc(meta.stationTitle)}</h2>
              <p class="v19-greeting-line">庖丁食材去毒案板</p>
            </div>
          </div>
          <div class="v19-header-right">
            ${meta.stationSwitchHtml}
            ${renderCrpgCloseMedallionBtnHtml('data-cook-action="close"', '离开灶台')}
          </div>
        </header>

        <nav class="v19-top-tabs" aria-label="料理分类">
          <div class="v19-tab-group">${meta.topSubTabsHtml}</div>
        </nav>

        ${this._dmFeedbackMsg ? `<div class="v19-feedback-toast">${esc(this._dmFeedbackMsg)}</div>` : ''}

        <div class="v19-two-col-body">
          <section class="v19-zone-box" aria-label="魔物食材格">
            <div class="v19-voxel-grid">${tilesHtml}</div>
            <div class="v19-pager-row">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-cook-page-delta="-1" ${page <= 0 ? 'disabled' : ''}><span>上一页</span></button>
              <span class="tabular-nums">${page + 1}/${totalPages}</span>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-cook-page-delta="1" ${page >= totalPages - 1 ? 'disabled' : ''}><span>下一页</span></button>
            </div>
          </section>

          <article class="v19-focus-card v19-detail-card" data-detox-focus="${esc(selected?.id || '')}">
            <div class="v19-focus-top">
              ${renderDomainVoxelIconHtml(selected?.id, 76)}
              <div class="v19-focus-title-col">
                <h3>${esc(stripBookQuotes(selected?.name || '魔物食材'))}</h3>
                <div class="v19-ing-slot-row">
                  <span class="v19-ing-mini-slot">${renderVoxelIconImgHtml(toolMeta.voxelIconId, 24)}<span>${esc(toolMeta.shortToolZh)}</span></span>
                </div>
              </div>
            </div>
            <div class="v19-pill-row">
              <span class="v19-stat-pill">生材 ×${ownedCnt}</span>
              <span class="v19-stat-pill">${preppedCnt > 0 ? `已净制 ×${preppedCnt}` : '待去毒'}</span>
              <span class="v19-stat-pill">效力翻倍</span>
            </div>
            <p class="v19-concise-desc">${esc(conciseSteps)}</p>
            <div class="v19-cta-row">
              <button type="button" class="crpg-brass-btn btn-crimson" data-cook-action="preprocess-monster-ing" data-ing-id="${esc(selected?.id || '')}">
                <span>庖丁去毒</span>
              </button>
            </div>
          </article>
        </div>
      </div>
    `;
  }

  _onCookingModalClick(e) {
    if (e.target === this.dom.cookingModal) {
      this.closeCookingModal();
      return;
    }
    const c = this._normalizeCookingView(this._cookingData);

    const stBtn = e.target.closest('[data-cook-station]');
    if (stBtn) {
      const nextSt = stBtn.getAttribute('data-cook-station') === 'kitchen' ? 'kitchen' : 'campfire';
      this._cookingStationKind = nextSt;
      this._cookingSubTab = nextSt === 'kitchen' ? 'recipes' : 'campfire_simple';
      this._cookingPage = 0;
      this._recipeNotesDrawerOpen = false;
      this.renderCookingModal();
      return;
    }

    const subBtn = e.target.closest('[data-cook-subtab]');
    if (subBtn) {
      this._cookingSubTab = subBtn.getAttribute('data-cook-subtab') || 'recipes';
      this._cookingPage = 0;
      this._recipeNotesDrawerOpen = false;
      this.renderCookingModal();
      return;
    }

    const pageBtn = e.target.closest('[data-cook-page-delta]');
    if (pageBtn) {
      this._cookingPage = Math.max(0, this._cookingPage + Number(pageBtn.getAttribute('data-cook-page-delta') || 0));
      this.renderCookingModal();
      return;
    }

    const recBtn = e.target.closest('[data-cook-select-recipe]');
    if (recBtn) {
      this._selectedCookRecipeId = recBtn.getAttribute('data-cook-select-recipe') || '';
      this._recipeNotesDrawerOpen = false;
      this.renderCookingModal();
      return;
    }

    const dmIngPick = e.target.closest('[data-cook-select-dm-ing]');
    if (dmIngPick) {
      this._selectedMonsterIngId = dmIngPick.getAttribute('data-cook-select-dm-ing') || '';
      this.renderCookingModal();
      return;
    }

    const actBtn = e.target.closest('[data-cook-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-cook-action');

    if (act === 'close') {
      this.closeCookingModal();
      return;
    }
    if (act === 'toggle-recipe-notes') {
      this._recipeNotesDrawerOpen = !this._recipeNotesDrawerOpen;
      this.renderCookingModal();
      return;
    }
    if (act === 'preprocess-monster-ing') {
      const ingId = actBtn.getAttribute('data-ing-id') || this._selectedMonsterIngId;
      if (!ingId) return;
      const cbPrep = this._cb(this._cookingCallbacks, 'onPreprocessMonsterIngredient');
      let res = null;
      if (cbPrep) {
        res = cbPrep(ingId);
      } else if (Number(c.pantryCounts[ingId] || 0) <= 0) {
        res = { ok: false, code: 'MISSING_MATERIALS', reason: '行囊缺少该生材，无法去毒净制。' };
      } else if (c.sys && typeof c.sys.preprocessMonsterIngredient === 'function') {
        res = c.sys.preprocessMonsterIngredient(ingId, { autoSuccess: true, hasChefKnife: true, hasCottonEarmuffs: true, count: 1 });
      } else {
        res = preprocessMonsterIngredient(ingId, { autoSuccess: true, hasChefKnife: true, hasCottonEarmuffs: true, count: 1 });
      }
      if (c.sys) this._syncCookingSnapshotFromSys(c.sys);
      const ingDisplay = toDisplayItem(MONSTER_CULINARY_INGREDIENTS[ingId] || ingId);
      this._dmFeedbackMsg = trimConciseGameDescZh(
        res?.ok ? `已净制「${ingDisplay.displayNameZh}」，无毒鲜度翻倍。` : (res?.reason || res?.messageZh || '原料不足，未产出净制食材。'),
        28
      );
      this._notify(this._dmFeedbackMsg);
      this.renderCookingModal();
      return;
    }

    if (act === 'cook-selected-recipe' || act === 'cook-dungeon-meshi' || act === 'start-cooking') {
      const recId = actBtn.getAttribute('data-recipe-id') || this._selectedCookRecipeId;
      const rec =
        CULINARY_RECIPES.find((r) => r.id === recId) ||
        DUNGEON_MESHI_RECIPES_BY_ID?.[recId] ||
        null;
      if (!rec) {
        this._revealedCookResult = null;
        this._dmFeedbackMsg = '未找到有效食谱，未产出菜肴。';
        this.renderCookingModal();
        return;
      }
      const fnProduceCmd = this._cb(this._cookingCallbacks, 'onSubmitProduceCommand');
      const fnRecipe = this._cb(this._cookingCallbacks, 'onCookRecipe');
      let rawRes = null;
      if (fnProduceCmd) {
        rawRes = fnProduceCmd({
          stationId: this._cookingStationKind === 'kitchen' ? 'cooking_iron_hearth' : 'field_campfire',
          recipeId: rec.id,
        });
      } else if (fnRecipe) {
        rawRes = fnRecipe(rec.id);
      } else if (c.sys && typeof c.sys.cookByRecipe === 'function') {
        rawRes = c.sys.cookByRecipe(rec.id);
      } else {
        rawRes = { ok: false, code: 'INVALID_STATION', produced: [], reason: '未绑定权威烹饪产出服务，未发放入袋。' };
      }

      const prodView = consumeProductionResult(rawRes);
      if (prodView.ok && !prodView.isZeroOutput) {
        const firstProduced = prodView.producedDisplayItems[0];
        const dish = rawRes?.dish
          ? { ...rawRes.dish, displayName: firstProduced.displayNameZh, name: firstProduced.displayNameZh }
          : {
              uid: String(firstProduced.instanceId || firstProduced.id),
              recipeId: rec.id,
              itemId: firstProduced.itemId,
              name: firstProduced.displayNameZh,
              displayName: firstProduced.displayNameZh,
              quantity: firstProduced.quantity
            };
        this._revealedCookResult = { ...rawRes, dish, produced: prodView.produced };
        if (c.sys) this._syncCookingSnapshotFromSys(c.sys);
        this._dmFeedbackMsg = `热气出锅：「${stripBookQuotes(firstProduced.displayNameZh)}」。`;
        this._notify(this._dmFeedbackMsg);
      } else {
        this._revealedCookResult = null;
        this._dmFeedbackMsg = trimConciseGameDescZh(
          prodView.feedbackZh || '本次烹饪无产出。',
          26
        );
        this._notify(this._dmFeedbackMsg);
      }
      this.renderCookingModal();
      return;
    }

    if (act === 'eat-revealed-dish' || act === 'eat-dish') {
      const uid = actBtn.getAttribute('data-dish-uid');
      const dishObj = this._revealedCookResult?.dish || uid;
      const fnEat = this._cb(this._cookingCallbacks, 'onApplyMealToParty');
      if (fnEat) {
        fnEat(dishObj);
      } else if (c.sys?.consumeMeal && typeof dishObj === 'object' && dishObj.uid) {
        c.sys.consumeMeal(dishObj.uid);
        this._syncCookingSnapshotFromSys(c.sys);
      }
      this._revealedCookResult = null;
      this._dmFeedbackMsg = '全队已享用热食，增益生效。';
      this._notify(this._dmFeedbackMsg);
      this.renderCookingModal();
    }
  }

  _onCookingModalChange(_e) {}

  /* ==========================================================================
   * 4. 【面对面实体商贩三区柜台 & 隐藏好感度表现】
   * 废除全局跨城贸易大表！仅在与具体杂货铺、铁匠、码头鱼贩、牵驴货郎、地下蕈人当面交互时开启；
   * 隐藏好感度零数值、零等级、零折扣百分比外露，仅体现在自然寒暄与柜底「熟客留货」。
   * ========================================================================== */

  openOnSiteMerchantCounterModal(merchantContext = {}, callbacks = {}) {
    return this.openRegionalTradeModal(merchantContext || {}, callbacks);
  }

  closeOnSiteMerchantCounterModal() {
    return this.closeRegionalTradeModal();
  }

  toggleOnSiteMerchantCounterModal(merchantContext = {}, callbacks = {}) {
    return this.toggleRegionalTradeModal(merchantContext || {}, callbacks);
  }

  isOnSiteMerchantCounterOpen() {
    return this.isRegionalTradeModalOpen();
  }

  renderOnSiteMerchantCounterModal() {
    return this.renderRegionalTradeModal();
  }

  openRegionalTradeModal(tradeViewData = {}, callbacks = {}) {
    if (!this.dom.tradeModal) return;
    ensureV12DiegeticStylesInjected();
    if (this._guildOpen) this.closeGuildBoardModal();
    if (this._cookingOpen) this.closeCookingModal();
    this._tradeData = tradeViewData || {};
    this._merchantShelfPage = 0;
    this._merchantBagPage = 0;
    this._tradeFeedbackMsg = '';
    if (callbacks && Object.keys(callbacks).length > 0) {
      this._tradeCallbacks = { ...this._tradeCallbacks, ...callbacks };
    }
    this._tradeOpen = true;
    this.dom.tradeModal.classList.remove('is-hidden');
    this.renderRegionalTradeModal();
    this._enterModalFocus('trade', this.dom.tradeModal);
  }

  closeRegionalTradeModal() {
    this._tradeOpen = false;
    if (this.dom.tradeModal) {
      this.dom.tradeModal.classList.add('is-hidden');
    }
    this._exitModalFocus('trade');
    const fn = this._cb(this._tradeCallbacks, 'onCloseTrade') || this._cb(this._tradeCallbacks, 'onClose');
    if (fn) fn();
  }

  toggleRegionalTradeModal(tradeViewData = {}, callbacks = {}) {
    if (this._tradeOpen) {
      this.closeRegionalTradeModal();
    } else {
      this.openRegionalTradeModal(tradeViewData, callbacks);
    }
    return this._tradeOpen;
  }

  isRegionalTradeModalOpen() {
    return Boolean(this._tradeOpen);
  }

  _stripAnyAffinityNumbersOrPercent(line = '') {
    return sanitizeDiegeticProse(line)
      .replace(/[+\-]?\d+(?:\.\d+)?\s*%/g, '')
      .replace(/好感(?:度)?\s*[:：]?\s*\d+/g, '')
      .replace(/Lv\.?\s*\d+/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  _resolveNaturalShopkeeperGreetingZh(merchant, demeanor = {}) {
    if (merchant.barterOnlyNoGold) {
      return '孢雾轻漾，蕈环不收俗世金币，唯换山泉净水与腐殖菌肥。';
    }
    const td = demeanor?.tradeDisposition || {};
    if (td.refusesTrade) {
      return '小店今日不便迎客，请回吧。';
    }
    if (td.revealsUnderCounterRareStock) {
      return '老主顾来了，柜底给你留着紧俏私货，零头也抹了。';
    }
    if (td.roundsDownSmallChange) {
      return '常来照顾生意，零头给你抹了。';
    }
    if (td.attitudeKey === 'surcharge_stiff') {
      return '小本买卖概不赊欠，看准现银结清。';
    }
    const arch = String(merchant.archetypeId || '');
    if (arch === 'smithy_hearth_blacksmith') return '炉火正旺，挑件趁手家伙，受损兵甲也能当场锤修。';
    if (arch === 'harbor_fishmonger_shipwright') return '刚靠岸的鲜货与修船木料，客官随便挑。';
    if (arch === 'highway_donkey_peddler') return '官道歇脚看看，毛驴驮的都是赶路急用行货。';
    if (arch === 'riverside_tavern_keeper') return '锅里温着热羊肉汤与麦酒，楼上暖铺彻夜迎客。';
    if (arch === 'apothecary_alchemist') return '草膏药散皆是今日新捣，入林下洞备几瓶保平安。';
    if (arch === 'rural_farmer_shepherd') return '刚从菜畦拔的鲜蔬和土鸡蛋，随便挑几样吧。';
    return '客官随便看，柜上摆的货色都实在。';
  }

  _resolveOnSiteMerchantSession(raw = {}) {
    if (
      !raw ||
      typeof raw !== 'object' ||
      raw.isRemote === true ||
      raw.onSite === false ||
      raw.merchantContext?.isRemote === true ||
      raw.merchantContext?.onSite === false ||
      raw.playerState?.isRemoteUiCall === true ||
      (Number.isFinite(Number(raw.distanceM ?? raw.merchantContext?.distanceM)) &&
        Number(raw.distanceM ?? raw.merchantContext?.distanceM) > 4.5)
    ) {
      return {
        onSiteOk: false,
        gateTitleZh: '请前往商店或商贩处当面交易',
        gateHintZh: '需走近柜台四点五米内当面交易。'
      };
    }

    const tradeSys =
      typeof raw.tradeSystem?.getPhysicalMerchantEntity === 'function'
        ? raw.tradeSystem
        : typeof raw.getPhysicalMerchantEntity === 'function'
          ? raw
          : GLOBAL_SWORD_COAST_TRADE_SYSTEM;

    const ctx = raw.merchantContext && typeof raw.merchantContext === 'object' ? raw.merchantContext : raw;
    let merchant = null;

    if (ctx.merchantEntity && typeof ctx.merchantEntity === 'object') {
      merchant = tradeSys.getPhysicalMerchantEntity(ctx.merchantEntity.merchantId) || ctx.merchantEntity;
    } else if (ctx.merchantId) {
      merchant = tradeSys.getPhysicalMerchantEntity(ctx.merchantId);
      if (!merchant && ctx.archetypeId) {
        merchant = tradeSys.spawnPhysicalMerchantEntity(ctx.archetypeId, ctx);
      }
    } else if (ctx.archetypeId) {
      const canonical = CANONICAL_WORLD_PHYSICAL_MERCHANTS.find((m) => m.archetypeId === ctx.archetypeId);
      merchant = canonical
        ? tradeSys.getPhysicalMerchantEntity(canonical.merchantId)
        : tradeSys.spawnPhysicalMerchantEntity(ctx.archetypeId, ctx);
    } else if (ctx.npcId) {
      for (const cand of tradeSys.physicalMerchants.values()) {
        if (cand.npcId === ctx.npcId) {
          merchant = cand;
          break;
        }
      }
    } else if (ctx.onSite === true || ctx.isOnSiteMerchant === true) {
      const byMkt = ctx.marketId
        ? CANONICAL_WORLD_PHYSICAL_MERCHANTS.find((m) => m.linkedMarketId === ctx.marketId)
        : CANONICAL_WORLD_PHYSICAL_MERCHANTS[0];
      merchant = tradeSys.getPhysicalMerchantEntity(byMkt?.merchantId || CANONICAL_WORLD_PHYSICAL_MERCHANTS[0]?.merchantId);
    } else {
      // Check if live 3D party leader is physically within <= 4.0m of a world merchant
      const liveLeader = raw.playerState || (Array.isArray(raw.partyMembers) ? raw.partyMembers[0] : null);
      if (liveLeader && (liveLeader.position || liveLeader.worldPos || (Number.isFinite(liveLeader.x) && Number.isFinite(liveLeader.z)))) {
        const nearby = tradeSys.listPhysicalMerchantsNearPlayer(liveLeader, 4.0);
        if (nearby.length > 0 && nearby[0].withinCounterReach4m) {
          merchant = tradeSys.getPhysicalMerchantEntity(nearby[0].merchantId);
        }
      }
    }

    if (!merchant) {
      return {
        onSiteOk: false,
        gateTitleZh: '请前往商店或商贩处当面交易',
        gateHintZh: '需走近柜台四点五米内当面交易。'
      };
    }
    const actorCoords =
      ctx.actorPos ||
      ctx.playerPos ||
      raw.actorPos ||
      raw.playerPos ||
      ctx.playerState?.worldPos ||
      ctx.playerState?.position;
    const merchCoords = ctx.anchorPos || ctx.counterPos || merchant.worldPos;
    if (actorCoords && merchCoords) {
      const dx = (Number(actorCoords.x) || 0) - (Number(merchCoords.x) || 0);
      const dy = (Number(actorCoords.y) || 0) - (Number(merchCoords.y) || 0);
      const dz = (Number(actorCoords.z) || 0) - (Number(merchCoords.z) || 0);
      if (Math.hypot(dx, dy, dz) > 4.5) {
        return {
          onSiteOk: false,
          gateTitleZh: '距离商铺柜台过远',
          gateHintZh: '需走近柜台四点五米内当面交易。'
        };
      }
    }

    const explicitPlayerCoords =
      ctx.playerState &&
      (ctx.playerState.position ||
        ctx.playerState.worldPos ||
        (Number.isFinite(Number(ctx.playerState.x)) && Number.isFinite(Number(ctx.playerState.z))));

    const effectivePlayerState = explicitPlayerCoords
      ? ctx.playerState
      : {
          playerId: ctx.playerId || 'party_leader',
          spatialLayer: merchant.spatialLayer || 'surface',
          floorNumber: Number(merchant.floorNumber || 0),
          worldPos: {
            x: Number(merchant.worldPos?.x || 0) + 1.2,
            y: Number(merchant.worldPos?.y || 5),
            z: Number(merchant.worldPos?.z || 0) + 1.0
          },
          gold: Number(raw.partyGold ?? raw.gold ?? ctx.gold ?? tradeSys.gold ?? 320),
          inventory: ctx.inventory || raw.inventory || null
        };

    const clockHour = Number(
      ctx.worldClock ??
        raw.worldClock ??
        (merchant.allNightOpen ? 12.0 : Math.max(8.0, Number(merchant.openHourStart || 7.0) + 2.0))
    );

    if (explicitPlayerCoords || ctx.worldClock !== undefined || merchant.underAmbush || merchant.isStationedAtCampOrWaystation === false) {
      const gate = tradeSys.verifyOnSiteMerchantInteraction(effectivePlayerState, merchant, clockHour);
      if (!gate.ok) {
        return {
          onSiteOk: false,
          gateTitleZh: '请前往商店或商贩处当面交易',
          gateHintZh: trimConciseGameDescZh(gate.hint, 28, '铺面暂未迎客或距离过远，请走近柜台当面交易。')
        };
      }
    }

    if (Array.isArray(ctx.deeds) && !ctx._deedsApplied) {
      for (const deed of ctx.deeds) {
        tradeSys.recordMerchantHiddenRapportDeed(merchant.merchantId, deed);
      }
      ctx._deedsApplied = true;
    } else if (typeof ctx.recordDeed === 'string' && !ctx._deedsApplied) {
      tradeSys.recordMerchantHiddenRapportDeed(merchant.merchantId, ctx.recordDeed);
      ctx._deedsApplied = true;
    }

    const inspection = tradeSys.inspectOnSiteMerchantCounter(merchant.merchantId, effectivePlayerState, clockHour);
    if (!inspection?.ok) {
      return {
        onSiteOk: false,
        gateTitleZh: '请前往商店或商贩处当面交易',
        gateHintZh: trimConciseGameDescZh(inspection?.hint, 28, '请走近商店柜台或行商摊位当面交易。')
      };
    }

    const demeanor = tradeSys.hiddenAffinityEngine.evaluateOrganicNpcDemeanor(merchant.npcId, {
      npcNameZh: merchant.npcNameZh,
      occupationId: merchant.occupationId
    });
    if (ctx.hiddenAffinityStage === 'trusted') {
      demeanor.tradeDisposition = {
        ...demeanor.tradeDisposition,
        roundsDownSmallChange: true,
        revealsUnderCounterRareStock: true
      };
    } else if (ctx.hiddenAffinityStage === 'familiar') {
      demeanor.tradeDisposition = {
        ...demeanor.tradeDisposition,
        roundsDownSmallChange: true
      };
    }

    const shelfItems = (inspection.shelfStock || []).map((it) => {
      const disp = toDisplayItem(it);
      return {
        ...it,
        itemId: disp.itemId,
        nameZh: disp.displayNameZh,
        displayItem: disp,
        isUnderCounterSecret: false
      };
    });

    const underCounterList =
      inspection.underCounterStock && inspection.underCounterStock.length > 0
        ? inspection.underCounterStock
        : demeanor.tradeDisposition?.revealsUnderCounterRareStock
          ? Array.from(merchant.underCounterStock?.values?.() || [])
              .filter((u) => u.quantity > 0)
              .map((u) => {
                const cat = ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[u.itemId] || FIELD_UTILITY_AND_FACTION_PROPS_CATALOG?.[u.itemId] || {};
                const q = tradeSys.quoteOnSiteMerchantItem(merchant.merchantId, u.itemId, { action: 'buy', quantity: 1 });
                return {
                  itemId: u.itemId,
                  nameZh: cat.nameZh || cat.name || q.itemNameZh || u.itemId,
                  stockQuantity: u.quantity,
                  buyUnitGold: merchant.barterOnlyNoGold ? null : Number(q.unitPriceGold || cat.baseValue || 28),
                  requiredBarterUnits: merchant.barterOnlyNoGold ? 2 : null
                };
              })
          : [];

    for (let i = underCounterList.length - 1; i >= 0; i--) {
      const uc = underCounterList[i];
      if (!shelfItems.some((s) => s.itemId === uc.itemId)) {
        shelfItems.unshift({
          ...uc,
          isUnderCounterSecret: true
        });
      }
    }

    const explicitCallerBagProvided =
      Array.isArray(raw.sellableInventory) || Array.isArray(ctx.bagItems);
    const rawBag = Array.isArray(raw.sellableInventory)
      ? raw.sellableInventory
      : Array.isArray(ctx.bagItems)
        ? ctx.bagItems
        : typeof tradeSys.getPartySellableInventory === 'function'
          ? tradeSys.getPartySellableInventory(merchant.linkedMarketId || 'market_mill_gorge_forge')
          : [];

    const bagItems = rawBag
      .map((b) => {
        const disp = toDisplayItem(b);
        const itemId = disp.itemId;
        const qty = Math.max(0, Number(b?.quantity ?? b?.count ?? b?.qty ?? disp.quantity ?? 0));
        if (!itemId || qty <= 0) return null;
        const cat =
          ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[itemId] ||
          FIELD_UTILITY_AND_FACTION_PROPS_CATALOG?.[itemId] ||
          TRADE_COMMODITIES_CATALOG?.[itemId] ||
          b ||
          {};
        const qSell = merchant.barterOnlyNoGold
          ? null
          : tradeSys.quoteOnSiteMerchantItem(merchant.merchantId, itemId, { action: 'sell', quantity: 1 });
        return {
          itemId,
          nameZh: disp.displayNameZh,
          displayItem: disp,
          quantity: qty,
          sellUnitGold: merchant.barterOnlyNoGold
            ? null
            : Math.max(
                1,
                Math.round(
                  Number(
                    qSell?.unitPriceGold ??
                      b?.sellPrice ??
                      (disp.hasExplicitPrice ? disp.unitPriceGp : 1)
                  )
                )
              ),
          isMyconidAcceptedBarter: Boolean(cat.isMyconidAcceptedBarter)
        };
      })
      .filter(Boolean);

    if (bagItems.length === 0 && !explicitCallerBagProvided) {
      const seedIds = merchant.barterOnlyNoGold
        ? ['barter_pure_spring_water_cask', 'barter_fertile_forest_humus_sack']
        : ['good_daily_fresh_carrots_bundle', 'good_daily_raw_fleece_bundle', 'tool_pine_resin_torch'];
      for (const sid of seedIds) {
        const cat = ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[sid];
        if (!cat) continue;
        if (tradeSys.getPartyItemQuantity(sid) <= 0) {
          tradeSys.addItemToParty(cat, 2);
        }
        const qSell = merchant.barterOnlyNoGold
          ? null
          : tradeSys.quoteOnSiteMerchantItem(merchant.merchantId, sid, { action: 'sell', quantity: 1 });
        bagItems.push({
          itemId: sid,
          nameZh: cat.nameZh || cat.name || sid,
          quantity: Math.max(1, tradeSys.getPartyItemQuantity(sid)),
          sellUnitGold: merchant.barterOnlyNoGold ? null : Math.max(1, Math.round(Number(qSell?.unitPriceGold || 2))),
          isMyconidAcceptedBarter: Boolean(cat.isMyconidAcceptedBarter)
        });
      }
    }

    const playerGold = Math.max(
      0,
      Math.round(Number(effectivePlayerState.gold ?? raw.partyGold ?? raw.gold ?? tradeSys.gold ?? 320))
    );

    return {
      onSiteOk: true,
      tradeSys,
      merchant,
      effectivePlayerState,
      clockHour,
      inspection,
      demeanor,
      greetingZh: this._stripAnyAffinityNumbersOrPercent(
        this._resolveNaturalShopkeeperGreetingZh(merchant, demeanor)
      ),
      shelfItems,
      bagItems,
      playerGold
    };
  }

  _lookupFullTradeItemDescZh(itemId = '') {
    const cat =
      ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[itemId] ||
      FIELD_UTILITY_AND_FACTION_PROPS_CATALOG?.[itemId] ||
      TRADE_COMMODITIES_CATALOG?.[itemId] ||
      COOKING_INGREDIENTS?.[itemId] ||
      {};
    return sanitizeDiegeticProse(
      cat.summaryZh || cat.usageSummaryZh || cat.descriptionZh || cat.description || cat.flavorZh || '商铺当面验看的实用货品。'
    );
  }

  _lookupConciseTradeItemDescZh(itemId = '') {
    return trimConciseGameDescZh(
      this._lookupFullTradeItemDescZh(itemId),
      25,
      '当面验看的实用商货。'
    );
  }

  renderRegionalTradeModal() {
    if (!this.dom.tradeModal || !this._tradeOpen) return;
    const session = this._resolveOnSiteMerchantSession(this._tradeData);

    if (!session.onSiteOk) {
      this.dom.tradeModal.innerHTML = `
        <div class="v10-modal-panel v19-counter-shell" role="dialog" aria-label="当面交易提示">
          ${renderIronCornerBracketsHtml()}
          <div class="v19-gate-notice-box">
            ${renderVoxelIconImgHtml('furn_for_rent_wooden_sign', 72)}
            <h3>${esc(session.gateTitleZh)}</h3>
            <p class="v19-concise-desc">${esc(session.gateHintZh)}</p>
            ${renderCrpgCloseMedallionBtnHtml('data-trade-action="close"', '关闭')}
          </div>
        </div>
      `;
      return;
    }

    const { merchant, shelfItems, bagItems, playerGold, greetingZh, inspection } = session;
    const pageSize = 6;

    const shelfTotalPages = Math.max(1, Math.ceil(shelfItems.length / pageSize));
    const shelfPage = clamp(this._merchantShelfPage, 0, shelfTotalPages - 1);
    const shelfPageList = shelfItems.slice(shelfPage * pageSize, (shelfPage + 1) * pageSize);

    const bagTotalPages = Math.max(1, Math.ceil(bagItems.length / pageSize));
    const bagPage = clamp(this._merchantBagPage, 0, bagTotalPages - 1);
    const bagPageList = bagItems.slice(bagPage * pageSize, (bagPage + 1) * pageSize);

    let activeSource = this._selectedMerchantItemSource === 'bag' ? 'bag' : 'shelf';
    let focusedItem =
      activeSource === 'bag'
        ? bagItems.find((b) => b.itemId === this._selectedMerchantItemId)
        : shelfItems.find((s) => s.itemId === this._selectedMerchantItemId);

    if (!focusedItem) {
      if (shelfItems.length > 0) {
        activeSource = 'shelf';
        focusedItem = shelfPageList[0] || shelfItems[0];
      } else if (bagItems.length > 0) {
        activeSource = 'bag';
        focusedItem = bagPageList[0] || bagItems[0];
      }
    }
    this._selectedMerchantItemSource = activeSource;
    if (focusedItem) this._selectedMerchantItemId = focusedItem.itemId;

    const shelfTilesHtml =
      shelfPageList.length > 0
        ? shelfPageList
            .map((it) => {
              const isSel = activeSource === 'shelf' && focusedItem?.itemId === it.itemId;
              const priceLabel = merchant.barterOnlyNoGold
                ? `易物×${Number(it.requiredBarterUnits || 2)}`
                : `${Math.round(Number(it.buyUnitGold || 2))}金`;
              return `
                <button type="button" class="v19-voxel-tile ${isSel ? 'is-selected' : ''}" data-merchant-pick="shelf" data-item-id="${esc(it.itemId)}">
                  ${it.isUnderCounterSecret ? '<span class="v19-regular-tag">熟客留货</span>' : ''}
                  ${renderDomainVoxelIconHtml(it.itemId, 56)}
                  <span class="v19-tile-name">${esc(trimShortTileNameZh(it.nameZh, 5))}</span>
                  <span class="v19-tile-sub tabular-nums">${esc(priceLabel)}</span>
                </button>
              `;
            })
            .join('')
        : '<p class="v19-concise-desc">今日货架已售罄。</p>';

    const bagTilesHtml =
      bagPageList.length > 0
        ? bagPageList
            .map((it) => {
              const isSel = activeSource === 'bag' && focusedItem?.itemId === it.itemId;
              const subTxt = merchant.barterOnlyNoGold
                ? `×${it.quantity}`
                : `${it.sellUnitGold}金 ×${it.quantity}`;
              return `
                <button type="button" class="v19-voxel-tile ${isSel ? 'is-selected' : ''}" data-merchant-pick="bag" data-item-id="${esc(it.itemId)}">
                  ${renderDomainVoxelIconHtml(it.itemId, 56)}
                  <span class="v19-tile-name">${esc(trimShortTileNameZh(it.nameZh, 5))}</span>
                  <span class="v19-tile-sub tabular-nums">${esc(subTxt)}</span>
                </button>
              `;
            })
            .join('')
        : '<p class="v19-concise-desc">行囊暂无可售物。</p>';

    let centerCardHtml = '<div class="v19-focus-card v19-detail-card"><p class="v19-concise-desc">点选左右货格检视物品。</p></div>';
    if (focusedItem) {
      const descZh = this._lookupConciseTradeItemDescZh(focusedItem.itemId);
      const countPill =
        activeSource === 'shelf'
          ? `货架存量 ×${Number(focusedItem.stockQuantity || 1)}`
          : `行囊持有 ×${Number(focusedItem.quantity || 1)}`;
      let tradeBtnHtml = '';
      if (activeSource === 'shelf') {
        if (merchant.barterOnlyNoGold) {
          tradeBtnHtml = `
            <button type="button" class="crpg-brass-btn btn-crimson" data-trade-action="onsite-barter" data-item-id="${esc(focusedItem.itemId)}">
              <span>以物易物（需×${Number(focusedItem.requiredBarterUnits || 2)}）</span>
            </button>
          `;
        } else {
          const buyPrice = Math.round(Number(focusedItem.buyUnitGold || 2));
          tradeBtnHtml = `
            <button type="button" class="crpg-brass-btn btn-crimson" data-trade-action="onsite-buy" data-item-id="${esc(focusedItem.itemId)}">
              <span>买入（${buyPrice}金）</span>
            </button>
          `;
        }
      } else if (merchant.barterOnlyNoGold) {
        tradeBtnHtml = '<span class="v19-stat-pill">请点选左架菌产易物</span>';
      } else {
        const sellPrice = Math.round(Number(focusedItem.sellUnitGold || 1));
        tradeBtnHtml = `
          <button type="button" class="crpg-brass-btn btn-crimson" data-trade-action="onsite-sell" data-item-id="${esc(focusedItem.itemId)}">
            <span>卖出（+${sellPrice}金）</span>
          </button>
        `;
      }

      const extraServiceBtns = [];
      if (merchant.supportsEquipmentRepair) {
        extraServiceBtns.push(
          `<button type="button" class="crpg-brass-btn v10-xs-btn" data-trade-action="repair-on-site"><span>现场修缮装备</span></button>`
        );
      }
      if (merchant.supportsRoomBedRental) {
        extraServiceBtns.push(
          `<button type="button" class="crpg-brass-btn v10-xs-btn" data-trade-action="rent-bed-on-site"><span>投宿歇息（4金）</span></button>`
        );
      }
      if (Number(inspection?.outstandingTabGold || 0) > 0) {
        extraServiceBtns.push(
          `<button type="button" class="crpg-brass-btn v10-xs-btn" data-trade-action="settle-tab-on-site"><span>清偿欠账（${Math.round(inspection.outstandingTabGold)}金）</span></button>`
        );
      }

      centerCardHtml = `
        <article class="v19-focus-card v19-detail-card" data-merchant-inspect="${esc(focusedItem.itemId)}">
          <div class="v19-focus-top">
            ${renderDomainVoxelIconHtml(focusedItem.itemId, 72)}
            <div class="v19-focus-title-col">
              ${focusedItem.isUnderCounterSecret ? '<span class="v19-kicker-tag">柜底熟客留货</span>' : ''}
              <h3>${esc(stripBookQuotes(focusedItem.nameZh || focusedItem.itemId))}</h3>
              <span class="v19-stat-pill" style="align-self:flex-start;">${esc(countPill)}</span>
            </div>
          </div>
          <p class="v19-concise-desc" title="${esc(this._lookupFullTradeItemDescZh(focusedItem.itemId))}">${esc(descZh)}</p>
          ${renderAcquisitionGuideHintHtml(focusedItem.itemId)}
          <div class="v19-cta-row">
            ${tradeBtnHtml}
            ${extraServiceBtns.join('')}
          </div>
        </article>
      `;
    }

    const merchantPurseBadgeHtml = merchant.barterOnlyNoGold
      ? `<span class="v19-purse-pill">${renderVoxelIconImgHtml('furn_oak_ale_barrel', 20)}<span>以物易物：收山泉水或菌肥</span></span>`
      : `<span class="v19-purse-pill">${renderVoxelIconImgHtml('tool_merchant_balance_scales', 20)}<span class="tabular-nums">掌柜现银 ${Math.round(Number(merchant.merchantPurseGold || 0))} 金</span></span>`;

    this.dom.tradeModal.innerHTML = `
      <div class="v10-modal-panel v19-counter-shell" role="dialog" aria-label="${esc(merchant.shopTitleZh)}">
        ${renderIronCornerBracketsHtml()}
        <header class="v19-counter-header">
          <div class="v19-header-left">
            ${renderDomainVoxelIconHtml(merchant.archetypeId || 'furn_oak_shop_counter', 48)}
            <div class="v19-header-titles">
              <h2>${esc(merchant.npcNameZh)}｜${esc(merchant.shopTitleZh)}</h2>
              <p class="v19-greeting-line">“${esc(greetingZh)}”</p>
            </div>
          </div>
          <div class="v19-header-right">
            ${merchantPurseBadgeHtml}
            <span class="v19-purse-pill">${renderVoxelIconImgHtml('item_gold_coin_pouch', 20)}<span class="tabular-nums">行囊 ${playerGold} 金</span></span>
            ${renderCrpgCloseMedallionBtnHtml('data-trade-action="close"', '关闭')}
          </div>
        </header>

        ${this._tradeFeedbackMsg ? `<div class="v19-feedback-toast">${esc(this._stripAnyAffinityNumbersOrPercent(this._tradeFeedbackMsg))}</div>` : ''}

        <div class="v19-three-zone-body">
          <section class="v19-zone-box" aria-label="商贩货架">
            <div class="v19-zone-head"><h3>商贩货架</h3></div>
            <div class="v19-voxel-grid">${shelfTilesHtml}</div>
            ${
              shelfTotalPages > 1
                ? `<div class="v19-pager-row">
                     <button type="button" class="crpg-brass-btn v10-xs-btn" data-merchant-shelf-page="-1" ${shelfPage <= 0 ? 'disabled' : ''}><span>上一页</span></button>
                     <span class="tabular-nums">${shelfPage + 1}/${shelfTotalPages}</span>
                     <button type="button" class="crpg-brass-btn v10-xs-btn" data-merchant-shelf-page="1" ${shelfPage >= shelfTotalPages - 1 ? 'disabled' : ''}><span>下一页</span></button>
                   </div>`
                : ''
            }
          </section>

          ${centerCardHtml}

          <section class="v19-zone-box" aria-label="我的行囊">
            <div class="v19-zone-head"><h3>我的行囊</h3></div>
            <div class="v19-voxel-grid">${bagTilesHtml}</div>
            ${
              bagTotalPages > 1
                ? `<div class="v19-pager-row">
                     <button type="button" class="crpg-brass-btn v10-xs-btn" data-merchant-bag-page="-1" ${bagPage <= 0 ? 'disabled' : ''}><span>上一页</span></button>
                     <span class="tabular-nums">${bagPage + 1}/${bagTotalPages}</span>
                     <button type="button" class="crpg-brass-btn v10-xs-btn" data-merchant-bag-page="1" ${bagPage >= bagTotalPages - 1 ? 'disabled' : ''}><span>下一页</span></button>
                   </div>`
                : ''
            }
          </section>
        </div>
      </div>
    `;
  }

  _onTradeModalChange(_e) {}

  _onTradeModalClick(e) {
    if (e.target === this.dom.tradeModal) {
      this.closeRegionalTradeModal();
      return;
    }

    const pickBtn = e.target.closest('[data-merchant-pick]');
    if (pickBtn) {
      this._selectedMerchantItemSource = pickBtn.getAttribute('data-merchant-pick') === 'bag' ? 'bag' : 'shelf';
      this._selectedMerchantItemId = pickBtn.getAttribute('data-item-id') || '';
      this.renderRegionalTradeModal();
      return;
    }

    const shelfPgBtn = e.target.closest('[data-merchant-shelf-page]');
    if (shelfPgBtn) {
      this._merchantShelfPage = Math.max(0, this._merchantShelfPage + Number(shelfPgBtn.getAttribute('data-merchant-shelf-page') || 0));
      this.renderRegionalTradeModal();
      return;
    }

    const bagPgBtn = e.target.closest('[data-merchant-bag-page]');
    if (bagPgBtn) {
      this._merchantBagPage = Math.max(0, this._merchantBagPage + Number(bagPgBtn.getAttribute('data-merchant-bag-page') || 0));
      this.renderRegionalTradeModal();
      return;
    }

    if (this._handleAllianceSupplyChainClick(e, 'trade')) {
      return;
    }

    const actBtn = e.target.closest('[data-trade-action]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-trade-action');

    if (act === 'close') {
      this.closeRegionalTradeModal();
      return;
    }

    const session = this._resolveOnSiteMerchantSession(this._tradeData);
    if (!session.onSiteOk) {
      this.renderRegionalTradeModal();
      return;
    }
    const { tradeSys, merchant, effectivePlayerState, clockHour } = session;

    if (act === 'onsite-buy' || act === 'buy') {
      const itemId = actBtn.getAttribute('data-item-id') || this._selectedMerchantItemId;
      const res = tradeSys.executeOnSiteMerchantTrade({
        merchantId: merchant.merchantId,
        action: 'buy',
        itemId,
        quantity: 1,
        playerState: effectivePlayerState,
        worldClock: clockHour
      });
      if (res?.ok) {
        tradeSys.recordMerchantHiddenRapportDeed(merchant.merchantId, 'fair_repeat_patronage');
        const authBalBuy = Number(res.balanceAfterGp ?? res.remainingPlayerGold);
        if (Number.isFinite(authBalBuy) && this._tradeData && typeof this._tradeData === 'object') {
          this._tradeData.balanceAfterGp = authBalBuy;
          this._tradeData.partyGold = authBalBuy;
        }
        const cbBuy = this._cb(this._tradeCallbacks, 'onOnSiteMerchantTrade');
        if (cbBuy) cbBuy(res);
      }
      this._tradeFeedbackMsg = trimConciseGameDescZh(
        res?.shopkeeperLineZh || res?.hint || (res?.ok ? '一手交钱一手交货，已收入行囊。' : '银钱或存货不足。'),
        28
      );
      this._notify(this._tradeFeedbackMsg);
      this.renderRegionalTradeModal();
      return;
    }

    if (act === 'onsite-sell' || act === 'sell') {
      const itemId = actBtn.getAttribute('data-item-id') || this._selectedMerchantItemId;
      const res = tradeSys.executeOnSiteMerchantTrade({
        merchantId: merchant.merchantId,
        action: 'sell',
        itemId,
        quantity: 1,
        playerState: effectivePlayerState,
        worldClock: clockHour
      });
      if (res?.ok) {
        tradeSys.recordMerchantHiddenRapportDeed(merchant.merchantId, 'fair_repeat_patronage');
        const authBalSell = Number(res.balanceAfterGp ?? res.remainingPlayerGold);
        if (Number.isFinite(authBalSell) && this._tradeData && typeof this._tradeData === 'object') {
          this._tradeData.balanceAfterGp = authBalSell;
          this._tradeData.partyGold = authBalSell;
        }
        const cbSell = this._cb(this._tradeCallbacks, 'onOnSiteMerchantTrade');
        if (cbSell) cbSell(res);
      }
      this._tradeFeedbackMsg = trimConciseGameDescZh(
        res?.shopkeeperLineZh || res?.hint || (res?.ok ? '掌柜验货过秤，现银已点清入袋。' : '掌柜现银或行囊存货不足。'),
        28
      );
      this._notify(this._tradeFeedbackMsg);
      this.renderRegionalTradeModal();
      return;
    }

    if (act === 'onsite-barter') {
      const itemId = actBtn.getAttribute('data-item-id') || this._selectedMerchantItemId;
      const waterOwned = tradeSys.getPartyItemQuantity('barter_pure_spring_water_cask');
      const payId = waterOwned >= 2 ? 'barter_pure_spring_water_cask' : 'barter_fertile_forest_humus_sack';
      const res = tradeSys.executeOnSiteMerchantTrade({
        merchantId: merchant.merchantId,
        action: 'barter',
        itemId,
        quantity: 1,
        barterPaymentItemId: payId,
        playerState: effectivePlayerState,
        worldClock: clockHour
      });
      this._tradeFeedbackMsg = trimConciseGameDescZh(
        res?.shopkeeperLineZh || res?.hint || '易物交割完成。',
        28
      );
      this._notify(this._tradeFeedbackMsg);
      this.renderRegionalTradeModal();
      return;
    }

    if (act === 'repair-on-site') {
      const gearTarget = this._tradeData?.damagedEquipment || { id: 'equipped_arms', durability: 58, maxDurability: 100 };
      const res = tradeSys.repairEquipmentOnSite(merchant.merchantId, gearTarget, effectivePlayerState, clockHour);
      const authBalRepair = Number(res?.balanceAfterGp ?? effectivePlayerState.gold);
      if (res?.ok && Number.isFinite(authBalRepair) && this._tradeData && typeof this._tradeData === 'object') {
        this._tradeData.balanceAfterGp = authBalRepair;
        this._tradeData.partyGold = authBalRepair;
      }
      this._tradeFeedbackMsg = trimConciseGameDescZh(
        res?.shopkeeperLineZh || res?.hint || '铁匠已当场锤修受损兵甲耐久。',
        28
      );
      this._notify(this._tradeFeedbackMsg);
      this.renderRegionalTradeModal();
      return;
    }

    if (act === 'rent-bed-on-site') {
      const res = tradeSys.rentTavernRoomBedOnSite(merchant.merchantId, effectivePlayerState, clockHour);
      const authBalRent = Number(res?.balanceAfterGp ?? effectivePlayerState.gold);
      if (res?.ok && Number.isFinite(authBalRent) && this._tradeData && typeof this._tradeData === 'object') {
        this._tradeData.balanceAfterGp = authBalRent;
        this._tradeData.partyGold = authBalRent;
      }
      this._tradeFeedbackMsg = trimConciseGameDescZh(
        res?.shopkeeperLineZh || res?.hint || '已在酒馆二楼暖炕歇息恢复。',
        28
      );
      this._notify(this._tradeFeedbackMsg);
      this.renderRegionalTradeModal();
      return;
    }

    if (act === 'settle-tab-on-site') {
      const res = tradeSys.settleMerchantFriendlyTabOnSite(merchant.merchantId, effectivePlayerState, clockHour, 1);
      const authBalTab = Number(res?.balanceAfterGp ?? effectivePlayerState.gold);
      if (res?.ok && Number.isFinite(authBalTab) && this._tradeData && typeof this._tradeData === 'object') {
        this._tradeData.balanceAfterGp = authBalTab;
        this._tradeData.partyGold = authBalTab;
      }
      this._tradeFeedbackMsg = trimConciseGameDescZh(
        res?.shopkeeperLineZh || res?.messageZh || '已结清木牌人情账。',
        28
      );
      this._notify(this._tradeFeedbackMsg);
      this.renderRegionalTradeModal();
    }
  }

  /* ==========================================================================
   * 5. 【六邦盟约快照兼容桥接器（100% 三维体素图标）】
   * ========================================================================== */

  getAlliancePactAndSupplyChainSnapshot() {
    const treaties = SIX_NEUTRAL_TREATY_TIERS_CATALOG.map((fac) => {
      const standing = Number(this._neutralTreatyStandings[fac.factionId] ?? fac.defaultStanding);
      const tierMeta = resolveNeutralTreatyTierMeta(standing);
      return { ...fac, standing, ...tierMeta };
    });
    const avgTreatyBonus =
      treaties.reduce((acc, item) => acc + item.tradeBonusPct, 0) / Math.max(1, treaties.length);
    const supplyChains = CROSS_CITY_SUPPLY_CHAIN_ROUTES_CATALOG.map((route) => {
      const ally = treaties.find((tr) => tr.factionId === route.allyFactionId);
      const est = computeSupplyChainArbitrageEstimate(route, {
        useBactrianCamel: this._supplyChainSimCamel,
        useTaxFreeWrit: this._supplyChainSimTaxWrit,
        treatyBonusPct: ally ? ally.tradeBonusPct : Math.round(avgTreatyBonus)
      });
      return {
        ...route,
        allyTreatyTitleZh: ally ? ally.tierTitleZh : '二阶「互市通商」',
        estimate: est
      };
    });
    return {
      useBactrianCamel: Boolean(this._supplyChainSimCamel),
      useTaxFreeWrit: Boolean(this._supplyChainSimTaxWrit),
      effectiveCarryCapKg: supplyChains[0]?.estimate?.effectiveCarryCapKg || 240,
      treaties,
      supplyChains
    };
  }

  openAllianceSupplyChainBoard(targetModal = 'guild', viewData = null, callbacks = {}) {
    if (targetModal === 'guild') {
      this._guildActiveTab = 'alliance_chain';
      if (viewData || !this._guildOpen) {
        this.openGuildBoardModal(viewData || this._guildData || {}, callbacks);
      } else {
        this.renderGuildBoardModal();
      }
      return this.getAlliancePactAndSupplyChainSnapshot();
    }
    return this.getAlliancePactAndSupplyChainSnapshot();
  }

  renderAlliancePactAndSupplyChainBoardHtml() {
    const snap = this.getAlliancePactAndSupplyChainSnapshot();
    const cards = snap.treaties
      .map(
        (tr) => `
          <article class="v19-voxel-tile">
            ${renderDomainVoxelIconHtml('item_wax_sealed_scroll', 56)}
            <span class="v19-tile-name">${esc(trimShortTileNameZh(tr.nameZh, 6))}</span>
            <span class="v19-tile-sub">${esc(tr.tierTitleZh)}</span>
          </article>
        `
      )
      .join('');
    return `<section class="v19-zone-box"><div class="v19-voxel-grid">${cards}</div></section>`;
  }

  _handleAllianceSupplyChainClick(e, sourceModal = 'guild') {
    const btn = e.target.closest('[data-alliance-action]');
    if (!btn) return false;
    const action = btn.getAttribute('data-alliance-action');
    if (action === 'toggle-camel-sim') {
      this._supplyChainSimCamel = !this._supplyChainSimCamel;
      if (sourceModal === 'guild') this.renderGuildBoardModal();
      return true;
    }
    if (action === 'toggle-tax-writ-sim') {
      this._supplyChainSimTaxWrit = !this._supplyChainSimTaxWrit;
      if (sourceModal === 'guild') this.renderGuildBoardModal();
      return true;
    }
    return false;
  }

  /* ==========================================================================
   * 6. V19 R5-06 四大低密度实体设施交互面板（餐馆上桌/鼓风高炉/炼药制染/拍卖行与酿酒农牧）
   * ========================================================================== */

  _resolveV19FacilityHostEl(preferredKey = '') {
    if (preferredKey && this.dom[preferredKey]) return this.dom[preferredKey];
    return (
      this.dom.v19FacilityModal ||
      this.dom.facilityModal ||
      this.dom.cookingModal ||
      this.dom.tradeModal ||
      null
    );
  }

  enforceAllOpenOnSiteModalsProximity(playerWorldPos, maxDistM = 4.5) {
    if (!playerWorldPos || typeof playerWorldPos !== 'object') return { closed: [] };
    const limit = Number.isFinite(Number(maxDistM)) ? Number(maxDistM) : 4.5;
    const closed = [];
    const distTo = (anchor) => {
      if (!anchor || typeof anchor !== 'object') return 0;
      const dx = (Number(playerWorldPos.x) || 0) - (Number(anchor.x) || 0);
      const dy = (Number(playerWorldPos.y) || 0) - (Number(anchor.y) || 0);
      const dz = (Number(playerWorldPos.z) || 0) - (Number(anchor.z) || 0);
      return Math.hypot(dx, dy, dz);
    };
    if (this._tradeOpen && this._tradeData) {
      const mAnchor =
        this._tradeData?.anchorPos ||
        this._tradeData?.merchantContext?.anchorPos ||
        this._tradeData?.merchantEntity?.worldPos;
      if (mAnchor && distTo(mAnchor) > limit) {
        this.closeRegionalTradeModal();
        closed.push('trade');
      }
    }
    const kind = this._v19ActiveFacilityModalKind;
    if (kind) {
      const stMap = {
        restaurant: this._v19RestaurantState,
        metallurgy: this._v19MetallurgyState,
        alchemy: this._v19AlchemyState,
        auction: this._v19AuctionState,
        brew_farm: this._v19BrewFarmState
      };
      const st = stMap[kind];
      const fAnchor = st?.anchorPos || st?.facilityPos || st?.tableWorldPos;
      if (fAnchor && distTo(fAnchor) > limit) {
        this.closeV19FacilityModal();
        closed.push(kind);
      }
    }
    return { closed };
  }

  closeV19FacilityModal() {
    const prevKind = this._v19ActiveFacilityModalKind;
    this._v19ActiveFacilityModalKind = '';
    const host = this._resolveV19FacilityHostEl();
    if (host && host.classList) {
      host.classList.add('is-hidden');
      host.classList.remove('v19-right-drawer-backdrop');
    }
    if (prevKind) this._exitModalFocus(`v19_${prevKind}`);
    if (prevKind === 'restaurant') this._cb(this._v19RestaurantCallbacks, 'onClose')?.();
    if (prevKind === 'metallurgy') this._cb(this._v19MetallurgyCallbacks, 'onClose')?.();
    if (prevKind === 'alchemy') this._cb(this._v19AlchemyCallbacks, 'onClose')?.();
    if (prevKind === 'auction') this._cb(this._v19AuctionCallbacks, 'onClose')?.();
    if (prevKind === 'brew_farm') this._cb(this._v19BrewFarmCallbacks, 'onClose')?.();
  }

  openRestaurantTableOrderingModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    this._v19RestaurantState = { ...(this._v19RestaurantState || {}), ...(viewData || {}) };
    this._v19RestaurantCallbacks = { ...(this._v19RestaurantCallbacks || {}), ...(callbacks || {}) };
    this._v19ActiveFacilityModalKind = 'restaurant';
    const host = this._resolveV19FacilityHostEl('restaurantModal');
    if (host && host.classList) {
      host.classList.add('v19-right-drawer-backdrop');
      host.classList.remove('is-hidden');
    }
    const html = this.renderRestaurantTableOrderingModal();
    this._enterModalFocus('v19_restaurant', host);
    return html;
  }

  closeRestaurantTableOrderingModal() {
    this.closeV19FacilityModal();
  }

  renderRestaurantTableOrderingModal(overrideState = null, overrideCallbacks = null) {
    if (overrideState && typeof overrideState === 'object' && !isDomContainerLike(overrideState)) {
      this._v19RestaurantState = { ...(this._v19RestaurantState || {}), ...overrideState };
    }
    if (overrideCallbacks && typeof overrideCallbacks === 'object') {
      this._v19RestaurantCallbacks = { ...(this._v19RestaurantCallbacks || {}), ...overrideCallbacks };
    }
    const host = isDomContainerLike(overrideState)
      ? overrideState
      : this._resolveV19FacilityHostEl('restaurantModal');
    if (!this._v19RestaurantState) this._v19RestaurantState = {};
    return renderRestaurantTableOrderingModal(host || this._v19RestaurantState, {
      state: this._v19RestaurantState,
      callbacks: {
        ...this._v19RestaurantCallbacks,
        onClose: () => this.closeRestaurantTableOrderingModal()
      }
    });
  }

  openBlastFurnaceMetallurgyModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    this._v19MetallurgyState = { ...(this._v19MetallurgyState || {}), ...(viewData || {}) };
    this._v19MetallurgyCallbacks = { ...(this._v19MetallurgyCallbacks || {}), ...(callbacks || {}) };
    this._v19ActiveFacilityModalKind = 'metallurgy';
    const host = this._resolveV19FacilityHostEl('metallurgyModal');
    if (host && host.classList) {
      host.classList.add('v19-right-drawer-backdrop');
      host.classList.remove('is-hidden');
    }
    return this.renderBlastFurnaceMetallurgyModal();
  }

  closeBlastFurnaceMetallurgyModal() {
    this.closeV19FacilityModal();
  }

  renderBlastFurnaceMetallurgyModal(overrideState = null, overrideCallbacks = null) {
    if (overrideState && typeof overrideState === 'object' && !isDomContainerLike(overrideState)) {
      this._v19MetallurgyState = { ...(this._v19MetallurgyState || {}), ...overrideState };
    }
    if (overrideCallbacks && typeof overrideCallbacks === 'object') {
      this._v19MetallurgyCallbacks = { ...(this._v19MetallurgyCallbacks || {}), ...overrideCallbacks };
    }
    const host = isDomContainerLike(overrideState)
      ? overrideState
      : this._resolveV19FacilityHostEl('metallurgyModal');
    if (!this._v19MetallurgyState) this._v19MetallurgyState = {};
    return renderBlastFurnaceMetallurgyModal(host || this._v19MetallurgyState, {
      state: this._v19MetallurgyState,
      callbacks: {
        ...this._v19MetallurgyCallbacks,
        onClose: () => this.closeBlastFurnaceMetallurgyModal()
      }
    });
  }

  openAlchemyAndDyeDistilleryModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    this._v19AlchemyState = { ...(this._v19AlchemyState || {}), ...(viewData || {}) };
    this._v19AlchemyCallbacks = { ...(this._v19AlchemyCallbacks || {}), ...(callbacks || {}) };
    this._v19ActiveFacilityModalKind = 'alchemy';
    const host = this._resolveV19FacilityHostEl('alchemyModal');
    if (host && host.classList) {
      host.classList.add('v19-right-drawer-backdrop');
      host.classList.remove('is-hidden');
    }
    return this.renderAlchemyAndDyeDistilleryModal();
  }

  closeAlchemyAndDyeDistilleryModal() {
    this.closeV19FacilityModal();
  }

  renderAlchemyAndDyeDistilleryModal(overrideState = null, overrideCallbacks = null) {
    if (overrideState && typeof overrideState === 'object' && !isDomContainerLike(overrideState)) {
      this._v19AlchemyState = { ...(this._v19AlchemyState || {}), ...overrideState };
    }
    if (overrideCallbacks && typeof overrideCallbacks === 'object') {
      this._v19AlchemyCallbacks = { ...(this._v19AlchemyCallbacks || {}), ...overrideCallbacks };
    }
    const host = isDomContainerLike(overrideState)
      ? overrideState
      : this._resolveV19FacilityHostEl('alchemyModal');
    if (!this._v19AlchemyState) this._v19AlchemyState = {};
    return renderAlchemyAndDyeDistilleryModal(host || this._v19AlchemyState, {
      state: this._v19AlchemyState,
      callbacks: {
        ...this._v19AlchemyCallbacks,
        onClose: () => this.closeAlchemyAndDyeDistilleryModal()
      }
    });
  }

  openRoyalAuctionHouseModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    this._v19AuctionState = { ...(this._v19AuctionState || {}), ...(viewData || {}) };
    this._v19AuctionCallbacks = { ...(this._v19AuctionCallbacks || {}), ...(callbacks || {}) };
    this._v19ActiveFacilityModalKind = 'auction';
    const host = this._resolveV19FacilityHostEl('auctionModal');
    if (host && host.classList) {
      host.classList.remove('v19-right-drawer-backdrop');
      host.classList.remove('is-hidden');
    }
    return this.renderRoyalAuctionHouseModal();
  }

  closeRoyalAuctionHouseModal() {
    this.closeV19FacilityModal();
  }

  renderRoyalAuctionHouseModal(overrideState = null, overrideCallbacks = null) {
    if (overrideState && typeof overrideState === 'object' && !isDomContainerLike(overrideState)) {
      this._v19AuctionState = { ...(this._v19AuctionState || {}), ...overrideState };
    }
    if (overrideCallbacks && typeof overrideCallbacks === 'object') {
      this._v19AuctionCallbacks = { ...(this._v19AuctionCallbacks || {}), ...overrideCallbacks };
    }
    const host = isDomContainerLike(overrideState)
      ? overrideState
      : this._resolveV19FacilityHostEl('auctionModal');
    if (!this._v19AuctionState) this._v19AuctionState = {};
    return renderRoyalAuctionHouseModal(host || this._v19AuctionState, {
      state: this._v19AuctionState,
      callbacks: {
        ...this._v19AuctionCallbacks,
        onClose: () => this.closeRoyalAuctionHouseModal()
      }
    });
  }

  openOakCaskBrewingAndFarmCareModal(viewData = {}, callbacks = {}) {
    ensureV12DiegeticStylesInjected();
    this._v19BrewFarmState = { ...(this._v19BrewFarmState || {}), ...(viewData || {}) };
    this._v19BrewFarmCallbacks = { ...(this._v19BrewFarmCallbacks || {}), ...(callbacks || {}) };
    this._v19ActiveFacilityModalKind = 'brew_farm';
    const host = this._resolveV19FacilityHostEl('brewFarmModal');
    if (host && host.classList) {
      host.classList.add('v19-right-drawer-backdrop');
      host.classList.remove('is-hidden');
    }
    return this.renderOakCaskBrewingAndFarmCareModal();
  }

  closeOakCaskBrewingAndFarmCareModal() {
    this.closeV19FacilityModal();
  }

  renderOakCaskBrewingAndFarmCareModal(overrideState = null, overrideCallbacks = null) {
    if (overrideState && typeof overrideState === 'object' && !isDomContainerLike(overrideState)) {
      this._v19BrewFarmState = { ...(this._v19BrewFarmState || {}), ...overrideState };
    }
    if (overrideCallbacks && typeof overrideCallbacks === 'object') {
      this._v19BrewFarmCallbacks = { ...(this._v19BrewFarmCallbacks || {}), ...overrideCallbacks };
    }
    const host = isDomContainerLike(overrideState)
      ? overrideState
      : this._resolveV19FacilityHostEl('brewFarmModal');
    if (!this._v19BrewFarmState) this._v19BrewFarmState = {};
    return renderOakCaskBrewingAndFarmCareModal(host || this._v19BrewFarmState, {
      state: this._v19BrewFarmState,
      callbacks: {
        ...this._v19BrewFarmCallbacks,
        onClose: () => this.closeOakCaskBrewingAndFarmCareModal()
      }
    });
  }
}

/* ============================================================================
 * PART 6: V19 R9-02 THIRD-WAVE MINIMALIST VOXEL COUNTER & WORKBENCH MODALS
 * - 100% 3D Isometric Voxel PNG Icons (data:image/png;base64,...)
 * - Zero polygon/ellipse/svg icons, zero Emoji, zero spaced middle-dots, zero affinity numbers
 * - Strict On-Site Proximity Gates (<= 4.5m across Dining/Furnace+Anvil/Alchemy/Brew+Farm/Auction)
 * - Ultra-Concise Card Descriptions (<= 25 chars + hover title) & Acquisition Hints (<= 28 chars)
 * ============================================================================ */

function isDomContainerLike(obj) {
  return Boolean(
    obj &&
      typeof obj === 'object' &&
      (typeof obj.tagName === 'string' || obj.nodeType === 1 || typeof obj.addEventListener === 'function')
  );
}

function stripAffinityNumbersAndCleanZh(rawText = '') {
  return sanitizeDiegeticProse(rawText)
    .replace(/好感(?:度)?\s*[:：]?\s*[+\-]?\d+(?:\.\d+)?%?/g, '')
    .replace(/亲密(?:度)?\s*[:：]?\s*[+\-]?\d+(?:\.\d+)?%?/g, '')
    .replace(/信赖(?:值|度)?\s*[:：]?\s*[+\-]?\d+(?:\.\d+)?%?/g, '')
    .replace(/Lv\.?\s*\d+/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function clampStrictCharsZh(rawText, maxChars = 25, fallbackZh = '做工讲究，旅途佳品。') {
  const cap = clamp(Math.min(25, Number(maxChars) || 25), 8, 25);
  const cleaned = stripAffinityNumbersAndCleanZh(stripBookQuotes(rawText || fallbackZh))
    .replace(/[()（）【】「」《》]/g, '')
    .replace(/\s+/g, '');
  if (!cleaned) return fallbackZh.slice(0, cap - 1) + '。';
  const firstClause = (cleaned.split(/[。！？；]/)[0] || cleaned).replace(/[，、：]+$/, '');
  if (firstClause.length <= cap - 1) {
    return firstClause + '。';
  }
  return firstClause.slice(0, cap - 1).replace(/[，、：]+$/, '') + '。';
}

function computeDistance3D(a, b) {
  if (!a || !b) return 0;
  const dx = (Number(a.x) || 0) - (Number(b.x) || 0);
  const dy = (Number(a.y) || 0) - (Number(b.y) || 0);
  const dz = (Number(a.z) || 0) - (Number(b.z) || 0);
  return Math.hypot(dx, dy, dz);
}

function computeEffectiveFacilityDistanceM(state = {}) {
  if (Number.isFinite(Number(state.distanceM))) return Math.max(0, Number(state.distanceM));
  const actorPos = state.actorPos || state.playerPos || state.playerState?.worldPos || state.playerState?.position;
  const anchorPos = state.anchorPos || state.facilityPos || state.tableWorldPos;
  if (actorPos && anchorPos) return computeDistance3D(actorPos, anchorPos);
  return 1.2;
}

function verifyOnSiteFacilityGate(state = {}, maxDistM = 4.5, gateMeta = {}) {
  const limitM = Math.min(4.5, Number.isFinite(Number(maxDistM)) ? Number(maxDistM) : 4.5);
  if (state.isRemote === true || state.onSite === false || state.playerState?.isRemoteUiCall === true) {
    return {
      ok: false,
      titleZh: gateMeta.titleZh || '请前往实体设施处当面操作',
      hintZh: clampStrictCharsZh(gateMeta.hintZh || '请亲临现场桌席或工坊台前互动。', 25)
    };
  }
  if (Number.isFinite(Number(state.distanceM)) && Number(state.distanceM) > limitM) {
    return {
      ok: false,
      titleZh: gateMeta.titleZh || '距离设施过远',
      hintZh: clampStrictCharsZh(`需走近至${limitM}米内实地交互。`, 25)
    };
  }
  const actorPos = state.actorPos || state.playerPos || state.playerState?.worldPos || state.playerState?.position;
  const anchorPos = state.anchorPos || state.facilityPos || state.tableWorldPos;
  if (actorPos && anchorPos) {
    const d = computeDistance3D(actorPos, anchorPos);
    if (d > limitM) {
      return {
        ok: false,
        titleZh: gateMeta.titleZh || '距离设施过远',
        hintZh: clampStrictCharsZh(`需走近至${limitM}米内实地交互。`, 25)
      };
    }
  }
  if (gateMeta.requireSeated && state.isSeated === false) {
    return {
      ok: false,
      titleZh: '请先在酒馆餐桌旁入座',
      hintZh: clampStrictCharsZh('入座餐椅后即可点菜上桌。', 25)
    };
  }
  if (
    gateMeta.requireRoyalCapital &&
    state.polityId &&
    !String(state.polityId).includes('royal') &&
    !String(state.polityId).includes('sunspire') &&
    !String(state.polityId).includes('dawncrest') &&
    !String(state.polityNameZh || '').includes('王都')
  ) {
    return {
      ok: false,
      titleZh: '仅限晨辉王都皇家大拍卖行现场竞拍',
      hintZh: clampStrictCharsZh('请亲临王都八角大拍卖行举牌。', 25)
    };
  }
  return { ok: true };
}

function renderV19GateBlockedCardHtml(gate, closeAttrName) {
  const safeHint = clampStrictCharsZh(gate.hintZh, 25);
  return `
    <div class="v10-modal-panel v19-counter-shell v19-pure-corner-frame" role="dialog" aria-label="${esc(gate.titleZh)}">
      <div class="v19-gate-notice-box">
        ${renderVoxelIconImgHtml('furn_for_rent_wooden_sign', 64)}
        <h3>${esc(gate.titleZh)}</h3>
        <p class="v19-concise-desc" data-inspector-desc="gate" title="${esc(gate.hintZh || safeHint)}">${esc(safeHint)}</p>
        ${renderCrpgCloseMedallionBtnHtml(`${closeAttrName}="close"`, '关闭')}
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
 * 6.1 餐馆 / 大酒楼 / 驿站【399 菜酒四栏极简酒牌 + 九大地域招牌 + 24 器皿上桌 + 随行萌宠分食】
 * -------------------------------------------------------------------------- */

export const RESTAURANT_MENU_CATEGORIES_6 = Object.freeze([
  Object.freeze({ id: 'roast_hard', labelZh: '炙烤硬菜', iconId: 'food_roast_red_dragon_steak' }),
  Object.freeze({ id: 'river_seafood', labelZh: '河海鲜珍', iconId: 'food_salmon_sashimi_platter' }),
  Object.freeze({ id: 'soup_staple', labelZh: '汤面主食', iconId: 'food_orc_miso_dungeon_ramen' }),
  Object.freeze({ id: 'dessert_cold', labelZh: '甜点冷盘', iconId: 'food_almiraj_caramel_pudding' }),
  Object.freeze({ id: 'ale_wine', labelZh: '麦酒果酒', iconId: 'food_oak_ale_tankard' }),
  Object.freeze({ id: 'spirit_tea', labelZh: '烈酒茗茶', iconId: 'food_chilled_slime_nectar_goblet' })
]);

export const RESTAURANT_MENU_TABS_4 = Object.freeze([
  Object.freeze({ id: 'main_dishes', labelZh: '主菜硬肴', iconId: 'food_roast_red_dragon_steak' }),
  Object.freeze({ id: 'soup_staple', labelZh: '汤羹主食', iconId: 'food_orc_miso_dungeon_ramen' }),
  Object.freeze({ id: 'bakery_cold', labelZh: '烘焙甜冷', iconId: 'food_almiraj_caramel_pudding' }),
  Object.freeze({ id: 'wine_tea', labelZh: '美酒香茗', iconId: 'food_oak_ale_tankard' })
]);

const SEAFOOD_KEYWORD_RE = /鱼|鳟|鲑|鲷|鳗|鲟|蟹|虾|贝|蛤|乌贼|章鱼|刺身|海鲜|河鲜|sashimi|trout|salmon|crab|prawn|eel|squid|clam/i;
const SOUP_STAPLE_KEYWORD_RE = /汤|羹|煲|锅|炖|面|饭|粥|粉|饺|馄饨|soup|bisque|stew|hotpot|ramen|risotto|claypot|paella/i;
const DESSERT_COLD_KEYWORD_RE = /甜|糕|饼|派|塔|布丁|奶酪|沙拉|冷盘|面包|果盘|tart|pie|pudding|bread|salad|cheese|souffle|pancake/i;

export function classifyFoodOrDrinkInto6Tab(entry = {}) {
  const sub = String(entry.subCategory || '').toLowerCase();
  if (sub === 'ales_and_beers' || sub === 'wines_and_ciders') return 'ale_wine';
  if (sub === 'meads_spirits_and_exotics' || sub === 'teas_and_non_alcoholic' || entry.isBeverage) return 'spirit_tea';
  if (sub === 'roast_and_meats') return 'roast_hard';
  if (sub === 'river_and_seafood') return 'river_seafood';
  if (sub === 'soups_hotpots_and_staples') return 'soup_staple';
  if (sub === 'desserts_coldcuts_and_snacks') return 'dessert_cold';

  const hay = `${entry.id || ''} ${entry.nameZh || entry.name || ''} ${entry.category || ''}`;
  if (SEAFOOD_KEYWORD_RE.test(hay)) return 'river_seafood';
  if (SOUP_STAPLE_KEYWORD_RE.test(hay)) return 'soup_staple';
  if (DESSERT_COLD_KEYWORD_RE.test(hay)) return 'dessert_cold';
  return 'roast_hard';
}

export function classifyFoodOrDrinkInto4Tab(entry = {}) {
  const cat6 = classifyFoodOrDrinkInto6Tab(entry);
  if (cat6 === 'roast_hard' || cat6 === 'river_seafood') return 'main_dishes';
  if (cat6 === 'soup_staple') return 'soup_staple';
  if (cat6 === 'dessert_cold') return 'bakery_cold';
  return 'wine_tea';
}

function normalizeRestaurantCategoryTabId(catId = '') {
  const raw = String(catId || '').trim();
  if (RESTAURANT_MENU_TABS_4.some((t) => t.id === raw)) return raw;
  if (RESTAURANT_MENU_CATEGORIES_6.some((t) => t.id === raw)) return raw;
  return 'main_dishes';
}

function matchesRestaurantTabFilter(entry, activeTabId) {
  if (RESTAURANT_MENU_CATEGORIES_6.some((t) => t.id === activeTabId) && activeTabId !== 'soup_staple') {
    return classifyFoodOrDrinkInto6Tab(entry) === activeTabId;
  }
  return classifyFoodOrDrinkInto4Tab(entry) === activeTabId;
}

const NINE_POLITY_TERROIR_LIST = Object.values(NINE_POLITY_CULINARY_TERROIRS || {});
const TABLESIDE_PET_PROFILE_LIST = Object.values(TABLESIDE_PET_MORSEL_PROFILES || {});

function matchesEstablishmentSpecialty(entry, polityHint = '晨辉王都', activeTerroirId = 'ALL') {
  if (activeTerroirId && activeTerroirId !== 'ALL') {
    const ter =
      NINE_POLITY_CULINARY_TERROIRS?.[activeTerroirId] ||
      NINE_POLITY_TERROIR_LIST.find((t) => (t.id || t.polityId) === activeTerroirId);
    if (ter) {
      const origin = String(entry?.originRegionZh || '');
      if (Array.isArray(ter.signatureFoodIds) && ter.signatureFoodIds.includes(entry.id)) return true;
      if (Array.isArray(ter.signatureDrinkIds) && ter.signatureDrinkIds.includes(entry.id)) return true;
      const regions = Array.isArray(ter.matchRegionsZh) ? ter.matchRegionsZh : ter.originKeywordsZh;
      if (Array.isArray(regions) && regions.some((kw) => origin.includes(kw))) return true;
      return false;
    }
  }
  const origin = String(entry?.originRegionZh || '');
  const hint = String(polityHint || '晨辉王都');
  if (!origin || !hint) return false;
  if (origin.includes(hint) || hint.includes(origin)) return true;
  if (hint.includes('王都') && (origin.includes('王都') || origin.includes('日耀') || origin.includes('金穗'))) return true;
  if (hint.includes('铜砧') && (origin.includes('铜砧') || origin.includes('铁炉') || origin.includes('碎石'))) return true;
  if (hint.includes('灰港') && (origin.includes('灰港') || origin.includes('海港') || origin.includes('白崖') || origin.includes('南洋'))) return true;
  if (hint.includes('草原') && (origin.includes('敕勒') || origin.includes('北境'))) return true;
  if (hint.includes('霜脊') && (origin.includes('霜脊') || origin.includes('雪漫'))) return true;
  if (hint.includes('红岩') && (origin.includes('红岩') || origin.includes('绿洲'))) return true;
  if (hint.includes('迷雾') && (origin.includes('迷雾') || origin.includes('银叶'))) return true;
  if (hint.includes('地下') && origin.includes('地下')) return true;
  return false;
}

function buildConciseDishCardLineZh(entry = {}) {
  const tags = deriveDungeonMeshiTacticalTagsZh(entry);
  const tagPart = tags[0] || (entry.isBeverage ? `解渴+${Number(entry.hydration || 18)}` : `饱腹+${Number(entry.satiety || 25)}`);
  const flavorRaw = stripAffinityNumbersAndCleanZh(entry.shortDescZh || entry.flavorDesc || '现点现做，香气四溢');
  const shortFlavor = (flavorRaw.split(/[，。！？；]/)[0] || '火候地道').slice(0, 10);
  return clampStrictCharsZh(`${shortFlavor}，${tagPart}`, 25, '现烹热食，暖胃回力。');
}

const _SHARED_UI_DINING_DIRECTOR_3D = new TabletopDiningPlatingDirector3D();
const _DOM_MODAL_BINDINGS = new WeakMap();

function resolveDiningCatalogOrMenuEntry(state = {}, itemId = '') {
  const cleanId = String(itemId || '').trim();
  if (!cleanId) return null;
  if (Array.isArray(state.customMenuEntries)) {
    const customHit = state.customMenuEntries.find(
      (it) => it && (it.id === cleanId || it.itemId === cleanId || it.recipeId === cleanId)
    );
    if (customHit) return customHit;
  }
  return resolveFoodOrDrinkEntry(cleanId);
}

export function dispatchRestaurantOrderingAction(state = {}, action = '', payload = {}, callbacks = {}) {
  const gate = verifyOnSiteFacilityGate(state, 4.5, { requireSeated: true });
  if (!gate.ok && (action === 'serve-order' || action === 'savor-order' || action === 'share-pet-morsel')) {
    state.feedbackZh = gate.hintZh;
    return { ok: false, reason: 'out_of_range_or_unseated', state };
  }
  state.activeCategory = normalizeRestaurantCategoryTabId(state.activeCategory);
  if (!state.activeTerroirId) state.activeTerroirId = 'ALL';
  if (!state.companionPetSpeciesId) {
    state.companionPetSpeciesId = TABLESIDE_PET_PROFILE_LIST[0]?.speciesId || 'pastoral_hound';
  }
  if (!Number.isFinite(state.page)) state.page = 0;
  const director =
    state.diningDirector && typeof state.diningDirector.serveOrderOntoDiningTable3D === 'function'
      ? state.diningDirector
      : _SHARED_UI_DINING_DIRECTOR_3D;
  state.diningDirector = director;

  if (action === 'select-category') {
    state.activeCategory = normalizeRestaurantCategoryTabId(payload.categoryId);
    state.page = 0;
    state.focusedItemId = '';
    return { ok: true, state };
  }
  if (action === 'select-polity-terroir') {
    const tid = String(payload.terroirId || 'ALL');
    const validTerroir =
      tid === 'ALL' ||
      Boolean(NINE_POLITY_CULINARY_TERROIRS?.[tid]) ||
      NINE_POLITY_TERROIR_LIST.some((t) => (t.id || t.polityId) === tid);
    state.activeTerroirId = validTerroir ? tid : 'ALL';
    state.page = 0;
    state.focusedItemId = '';
    return { ok: true, state };
  }
  if (action === 'select-companion-pet') {
    if (TABLESIDE_PET_MORSEL_PROFILES?.[payload.petSpeciesId]) {
      state.companionPetSpeciesId = payload.petSpeciesId;
    }
    return { ok: true, state };
  }
  if (action === 'page-delta') {
    state.page = Math.max(0, (Number(state.page) || 0) + (Number(payload.delta) || 0));
    return { ok: true, state };
  }
  if (action === 'pick-item') {
    const entry = resolveDiningCatalogOrMenuEntry(state, payload.itemId);
    if (entry) {
      const entryId = entry.id || entry.itemId || entry.recipeId;
      state.focusedItemId = entryId;
      if (entry.isBeverage) state.selectedDrinkId = entryId;
      else state.selectedDishId = entryId;
    }
    return { ok: true, state };
  }
  if (action === 'serve-order') {
    const targetId = payload.itemId || state.focusedItemId;
    const focused = targetId
      ? resolveDiningCatalogOrMenuEntry(state, targetId)
      : V19_EXPANDED_FOOD_AND_DRINK_399[0];
    if (!focused) {
      state.feedbackZh = '未找到所选菜品记录，未扣款。';
      return { ok: false, code: 'UNKNOWN_RECIPE', reason: 'unknown_recipe', state };
    }
    const focusedId = focused.id || focused.itemId || focused.recipeId;
    if (focused.isBeverage) state.selectedDrinkId = focusedId;
    else state.selectedDishId = focusedId;

    const dishEntry =
      resolveDiningCatalogOrMenuEntry(state, state.selectedDishId) ||
      V19_EXPANDED_FOOD_AND_DRINK_399.find((x) => !x.isBeverage);
    const drinkEntry =
      resolveDiningCatalogOrMenuEntry(state, state.selectedDrinkId) ||
      V19_EXPANDED_FOOD_AND_DRINK_399.find((x) => x.isBeverage);

    const purchaseOutcome = submitPurchaseMealIntent(
      state,
      {
        recipeEntry: focused,
        recipeId: focusedId,
        commandId: payload.commandId,
        debounceKey: payload.debounceKey,
        quantity: payload.quantity ?? 1,
        expectedRevision: payload.expectedRevision,
        distanceMeters: computeEffectiveFacilityDistanceM(state),
        maxDistanceMeters: 4.5,
        plateVisualOnce: (mealRes) =>
          director.serveOrderOntoDiningTable3D({
            tableId: state.tableId || 'tavern_main_table_01',
            seatIndex: Number(state.seatIndex ?? 0) | 0,
            tableWorldPos: state.tableWorldPos || { x: 0, y: 0, z: 0 },
            customerId: state.customerId || state.actorId || 'player_leader',
            polityId: state.activeTerroirId !== 'ALL' ? state.activeTerroirId : state.polityId,
            dishId: dishEntry.id || dishEntry.itemId,
            drinkId: drinkEntry.id || drinkEntry.itemId,
            dishVesselId: dishEntry.vesselId,
            drinkVesselId: drinkEntry.vesselId,
            orderId: mealRes.servingIds?.[0]
          })
      },
      callbacks
    );

    if (!purchaseOutcome.ok) {
      const code = purchaseOutcome.code || 'PURCHASE_MEAL_REJECTED';
      const reasonMap = {
        INSUFFICIENT_FUNDS: '囊中金币不足点此佳肴。',
        OUT_OF_RANGE: '请落座餐桌旁再点单。',
        INVALID_RECIPE_PRICE: '菜牌标价缺失，已拒绝扣款。',
        COMMAND_IN_FLIGHT: '点单处理中，请勿连点。'
      };
      state.feedbackZh = clampStrictCharsZh(
        reasonMap[code] || purchaseOutcome.reason || '点单未通过账本校验。',
        25
      );
      return {
        ok: false,
        code,
        reason: code === 'INSUFFICIENT_FUNDS' ? 'insufficient_gold' : String(code).toLowerCase(),
        command: purchaseOutcome.command,
        result: purchaseOutcome.result,
        state
      };
    }

    if (purchaseOutcome.servedRecord) {
      state.activeServedOrder = purchaseOutcome.servedRecord;
    } else if (!state.activeServedOrder && purchaseOutcome.result?.servingIds?.[0]) {
      state.activeServedOrder = {
        orderId: purchaseOutcome.result.servingIds[0],
        tableId: state.tableId || 'tavern_main_table_01',
        remainingRatio: 1
      };
    }

    const vesselDef = TABLEWARE_VESSELS_24_CATALOG[focused.vesselId] || TABLEWARE_VESSELS_24_LIST[0];
    const focusedDisplay = toDisplayItem(focused);
    state.feedbackZh = clampStrictCharsZh(
      `伙计托盘上桌：${vesselDef.nameZh}盛${focusedDisplay.displayNameZh}`,
      25
    );
    return {
      ok: true,
      command: purchaseOutcome.command,
      mealResult: purchaseOutcome.result,
      servedRecord: state.activeServedOrder,
      idempotentReplay: Boolean(purchaseOutcome.idempotentReplay),
      state
    };
  }
  if (action === 'savor-order') {
    if (!state.activeServedOrder) {
      state.feedbackZh = '请先点单上桌后再举箸品尝。';
      return { ok: false, reason: 'no_active_served_order', state };
    }
    const updated = director.advanceSeatConsumption3D(state.activeServedOrder.orderId, 0.35);
    if (updated) state.activeServedOrder = updated;
    state.feedbackZh =
      updated && updated.currentStage === 0
        ? '杯盘尽欢，酒足饭饱精神抖擞。'
        : '举箸慢品佳肴美酒，暖意盈怀。';
    if (typeof callbacks.onSavorTableOrder === 'function') callbacks.onSavorTableOrder(updated);
    return { ok: true, savoredRecord: updated, state };
  }
  if (action === 'share-pet-morsel') {
    if (!state.activeServedOrder) {
      state.feedbackZh = '请先点单上桌后再分食爱宠。';
      return { ok: false, reason: 'no_active_served_order', state };
    }
    const petSpeciesId = payload.petSpeciesId || state.companionPetSpeciesId || 'pastoral_hound';
    const petRes = shareTabletopMorselWithCompanionPet(
      {
        orderId: state.activeServedOrder.orderId,
        tableId: state.activeServedOrder.tableId,
        petSpeciesId,
        pet: state.companionPet || null
      },
      director
    );
    state.lastPetMorselShare = petRes;
    state.feedbackZh = clampStrictCharsZh(
      petRes?.narrativeZh || '桌边爱宠欢快叼走美味小食。',
      25
    );
    if (typeof callbacks.onSharePetMorsel === 'function') callbacks.onSharePetMorsel(petRes);
    return { ok: Boolean(petRes?.ok), petResult: petRes, state };
  }
  return { ok: true, state };
}

export function renderRestaurantTableOrderingModal(stateOrContainer = {}, maybeOptions = {}) {
  const isDom = isDomContainerLike(stateOrContainer);
  const state = isDom ? (maybeOptions.state || maybeOptions || {}) : (stateOrContainer || {});
  const callbacks = isDom ? (maybeOptions.callbacks || maybeOptions || {}) : (maybeOptions || {});

  const gate = verifyOnSiteFacilityGate(state, 4.5, {
    requireSeated: true,
    titleZh: '请前往餐馆酒楼餐桌入座点单',
    hintZh: '在酒馆或大酒楼餐椅落座后即可点菜上桌。'
  });
  let html = '';
  if (!gate.ok) {
    html = renderV19GateBlockedCardHtml(gate, 'data-v19-dining-action');
  } else {
    const venueNameZh = stripBookQuotes(state.venueNameZh || '金穗迎宾大酒楼');
    const polityNameZh = stripBookQuotes(state.polityNameZh || '晨辉王都');
    const activeCat = normalizeRestaurantCategoryTabId(state.activeCategory);
    state.activeCategory = activeCat;
    if (!state.activeTerroirId) state.activeTerroirId = 'ALL';
    if (!state.companionPetSpeciesId) {
      state.companionPetSpeciesId = TABLESIDE_PET_PROFILE_LIST[0]?.speciesId || 'pastoral_hound';
    }
    const balanceView = resolveAuthoritativeBalanceGp(state);

    const baseMenuPool =
      Array.isArray(state.customMenuEntries) && state.customMenuEntries.length > 0
        ? state.customMenuEntries
        : V19_EXPANDED_FOOD_AND_DRINK_399;

    let categoryEntries = baseMenuPool
      .filter((item) =>
        Array.isArray(state.customMenuEntries) && state.customMenuEntries.length > 0
          ? true
          : matchesRestaurantTabFilter(item, activeCat)
      )
      .slice();

    if (state.activeTerroirId !== 'ALL') {
      const terFiltered = categoryEntries.filter((it) =>
        matchesEstablishmentSpecialty(it, polityNameZh, state.activeTerroirId)
      );
      if (terFiltered.length > 0) categoryEntries = terFiltered;
    }

    categoryEntries.sort((a, b) => {
      const sa = matchesEstablishmentSpecialty(a, polityNameZh, state.activeTerroirId) ? 1 : 0;
      const sb = matchesEstablishmentSpecialty(b, polityNameZh, state.activeTerroirId) ? 1 : 0;
      return sb - sa || a.index - b.index;
    });

    const pageSize = 8;
    const totalPages = Math.max(1, Math.ceil(categoryEntries.length / pageSize));
    const page = clamp(Number(state.page) || 0, 0, totalPages - 1);
    state.page = page;
    const pageItems = categoryEntries.slice(page * pageSize, (page + 1) * pageSize);

    const focused =
      categoryEntries.find((e) => (e.id || e.itemId) === state.focusedItemId) ||
      pageItems[0] ||
      categoryEntries[0] ||
      V19_EXPANDED_FOOD_AND_DRINK_399[0];
    const focusedDisplay = toDisplayItem(focused);
    const focusedId = focused.id || focused.itemId || focusedDisplay.itemId;
    state.focusedItemId = focusedId;
    if (focused.isBeverage && !state.selectedDrinkId) state.selectedDrinkId = focusedId;
    if (!focused.isBeverage && !state.selectedDishId) state.selectedDishId = focusedId;

    const vesselSpec =
      TABLEWARE_VESSELS_24_CATALOG[focused.vesselId] ||
      TABLEWARE_VESSELS_24_CATALOG.vessel_gilded_porcelain_dinner_plate;
    const isSpecialty = matchesEstablishmentSpecialty(focused, polityNameZh, state.activeTerroirId);
    const conciseLineZh = buildConciseDishCardLineZh(focused);
    const fullDishLoreZh = stripAffinityNumbersAndCleanZh(
      `${focusedDisplay.displayNameZh}（${focused.originRegionZh || polityNameZh}，器皿：${vesselSpec.nameZh}）：${focusedDisplay.descriptionZh || conciseLineZh}`
    );

    const activeFourTabId = classifyFoodOrDrinkInto4Tab(focused);
    const chipsHtml = RESTAURANT_MENU_TABS_4.map((cat) => {
      const isAct = activeCat === cat.id || (!RESTAURANT_MENU_TABS_4.some((t) => t.id === activeCat) && activeFourTabId === cat.id);
      return `
        <button type="button" class="v19-tab-btn ${isAct ? 'is-active' : ''}" data-v19-dining-cat="${esc(cat.id)}">
          ${renderDomainVoxelIconHtml(cat.iconId, 20)}
          <span>${esc(cat.labelZh)}</span>
        </button>
      `;
    }).join('');

    const terroirChipsHtml = [
      `<button type="button" class="v19-subchip-btn ${state.activeTerroirId === 'ALL' ? 'is-active' : ''}" data-v19-dining-polity="ALL"><span>九邦全谱(399)</span></button>`,
      ...NINE_POLITY_TERROIR_LIST.map((ter) => {
        const terId = ter.id || ter.polityId;
        const terDisplay = toDisplayItem(ter);
        const shortPolity = formatShortDisplayNameZh(terDisplay.displayNameZh, 4);
        const terTitle = Array.isArray(ter.matchRegionsZh)
          ? ter.matchRegionsZh.join('、')
          : ter.culinaryStyleZh || terDisplay.displayNameZh;
        return `<button type="button" class="v19-subchip-btn ${state.activeTerroirId === terId ? 'is-active' : ''}" data-v19-dining-polity="${esc(terId)}" title="${esc(terTitle)}"><span>${esc(shortPolity)}</span></button>`;
      })
    ].join('');

    const petProfile =
      TABLESIDE_PET_MORSEL_PROFILES?.[state.companionPetSpeciesId] ||
      TABLESIDE_PET_PROFILE_LIST[0] ||
      { speciesId: 'pastoral_hound', speciesNameZh: '田园猎犬' };
    const petProfileDisplay = toDisplayItem(petProfile);
    const petChipsHtml = TABLESIDE_PET_PROFILE_LIST.slice(0, 5)
      .map((p) => {
        const pDisplay = toDisplayItem(p);
        const pMorsel = p.morselNameZh || p.morselZh || pDisplay.descriptionZh;
        return `
          <button type="button" class="v19-subchip-btn ${p.speciesId === petProfile.speciesId ? 'is-active' : ''}" data-v19-dining-pet="${esc(p.speciesId)}" title="${esc(pMorsel)}">
            ${renderDomainVoxelIconHtml(p.speciesId, 16)}
            <span>${esc(formatShortDisplayNameZh(pDisplay.displayNameZh, 4))}</span>
          </button>
        `;
      })
      .join('');

    const tilesHtml = pageItems
      .map((entry) => {
        const disp = toDisplayItem(entry);
        const entryId = entry.id || entry.itemId || disp.itemId;
        const sel = entryId === focusedId;
        const specFlag = matchesEstablishmentSpecialty(entry, polityNameZh, state.activeTerroirId);
        const tilePriceText = disp.hasExplicitPrice ? `${disp.unitPriceGp} GP` : '--';
        return `
          <button type="button" class="v19-voxel-tile ${sel ? 'is-selected' : ''}" data-v19-dining-pick="${esc(entryId)}" title="${esc(disp.displayNameZh)}">
            ${specFlag ? '<span class="v19-regular-tag">招牌</span>' : ''}
            ${renderDomainVoxelIconHtml(entry, 48)}
            <span class="v19-tile-name">${esc(formatShortDisplayNameZh(entry, 6))}</span>
            <span class="v19-tile-sub tabular-nums">${esc(tilePriceText)}</span>
          </button>
        `;
      })
      .join('');

    const servedBadgeHtml = state.activeServedOrder
      ? `<span class="v19-stat-pill">已摆盘（余${Math.round(Number(state.activeServedOrder.remainingRatio ?? 1) * 100)}%）</span>`
      : '';
    const focusedPriceLabel = focusedDisplay.hasExplicitPrice ? `${focusedDisplay.unitPriceGp} GP` : '--';

    html = `
      <div class="v10-modal-panel v19-counter-shell v19-right-docked-drawer v19-pure-corner-frame" role="dialog" aria-label="${esc(venueNameZh)}入座点单">
        <header class="v19-counter-header">
          <div class="v19-header-left">
            ${renderDomainVoxelIconHtml('furn_dining_table_chair', 48)}
            <div class="v19-header-titles">
              <h2>${esc(venueNameZh)}｜入座点单</h2>
              <p class="v19-greeting-line">${esc(polityNameZh)}鲜庖｜399道地方菜酒与器皿摆盘</p>
            </div>
          </div>
          <div class="v19-header-right">
            <span class="v19-purse-pill">${renderDomainVoxelIconHtml('item_gold_coin_pouch', 20)}<span class="tabular-nums">${esc(balanceView.displayBalanceZh)}</span></span>
            ${renderCrpgCloseMedallionBtnHtml('data-v19-dining-action="close"', '离席')}
          </div>
        </header>

        <nav class="v19-top-tabs" aria-label="酒楼四大精简分类">
          <div class="v19-tab-group">${chipsHtml}</div>
        </nav>
        <div class="v19-subchip-strip" aria-label="九大地域风味推荐">${terroirChipsHtml}</div>

        ${state.feedbackZh ? `<div class="v19-feedback-toast">${esc(stripAffinityNumbersAndCleanZh(state.feedbackZh))}</div>` : ''}

        <div class="v19-two-col-body">
          <section class="v19-zone-box" aria-label="菜肴美酒体素格">
            <div class="v19-voxel-grid">${tilesHtml}</div>
            <div class="v19-pager-row">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-dining-page="-1" ${page <= 0 ? 'disabled' : ''}><span>上一页</span></button>
              <span class="tabular-nums">${page + 1}/${totalPages}</span>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-dining-page="1" ${page >= totalPages - 1 ? 'disabled' : ''}><span>下一页</span></button>
            </div>
          </section>

          <article class="v19-focus-card v19-detail-card" data-dining-focus-id="${esc(focusedId)}">
            <div class="v19-focus-top">
              ${renderDomainVoxelIconHtml(focused, 64)}
              <div class="v19-focus-title-col">
                ${isSpecialty ? `<span class="v19-kicker-tag">${esc(focused.originRegionZh || polityNameZh)}招牌</span>` : ''}
                <h3>${esc(focusedDisplay.displayNameZh)}</h3>
                <div class="v19-ing-slot-row">
                  <span class="v19-ing-mini-slot" data-vessel-id="${esc(vesselSpec.id)}">
                    ${renderDomainVoxelIconHtml(vesselSpec.id, 24)}
                    <span>${esc(vesselSpec.nameZh)}</span>
                  </span>
                  <span class="v19-stat-pill tabular-nums">${esc(focusedPriceLabel)}</span>
                  ${servedBadgeHtml}
                </div>
              </div>
            </div>
            <p class="v19-concise-desc" data-inspector-desc="restaurant" title="${esc(fullDishLoreZh)}">${esc(conciseLineZh)}</p>
            ${renderAcquisitionGuideHintHtml(focusedId)}
            <div class="v19-subchip-strip" aria-label="桌边随行萌宠">${petChipsHtml}</div>
            <div class="v19-cta-row">
              <button type="button" class="crpg-brass-btn btn-crimson" data-v19-dining-action="serve-order" data-item-id="${esc(focusedId)}">
                <span>点单上桌</span>
              </button>
              <button type="button" class="crpg-brass-btn" data-v19-dining-action="savor-order">
                <span>举杯慢享</span>
              </button>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-dining-action="share-pet-morsel">
                <span>分食${esc(formatShortDisplayNameZh(petProfileDisplay.displayNameZh, 4))}</span>
              </button>
            </div>
          </article>
        </div>
      </div>
    `;
  }

  if (isDom) {
    stateOrContainer.innerHTML = html;
    bindDelegatedFacilityEvents(stateOrContainer, 'restaurant', state, callbacks);
  } else if (isDomContainerLike(maybeOptions.containerEl)) {
    maybeOptions.containerEl.innerHTML = html;
    bindDelegatedFacilityEvents(maybeOptions.containerEl, 'restaurant', state, callbacks);
  }
  return html;
}

/* --------------------------------------------------------------------------
 * 6.2 实体【鼓风高炉 16 铸件 + 铁砧 91 兵刃(<=+5) + 船钉马蹄铁修缮一体化台面】
 * -------------------------------------------------------------------------- */

const BLAST_FURNACE_AND_ANVIL_TABS_3 = Object.freeze([
  Object.freeze({ id: 'smelt_castings_16', labelZh: '高炉熔铸(16)', iconId: 'item_copper_ingot' }),
  Object.freeze({ id: 'anvil_weapons_91', labelZh: '铁砧锻兵(91)', iconId: 'furn_blacksmith_iron_anvil' }),
  Object.freeze({ id: 'anvil_hardware_repair', labelZh: '船钉马具修缮', iconId: 'ship_iron_anchor' })
]);

const ANVIL_WEAPON_INGOT_CHOICES = Object.freeze([
  'blank_fine_steel_sword',
  'ingot_folded_fine_steel',
  'ingot_damascus_pattern_steel',
  'ingot_deepwell_mithril_alloy',
  'ingot_mantle_orichalcum',
  'ingot_tin_bronze',
  'ingot_sterling_silver',
  'ingot_cast_pig_iron'
]);

const ANVIL_HARDWARE_TASKS_3 = Object.freeze([
  Object.freeze({
    id: 'repair_ship',
    nameZh: '青铜船钉固壳',
    iconId: 'ship_iron_anchor',
    materialId: 'hardware_bronze_ship_rivets',
    materialNameZh: '青铜船钉',
    ctaZh: '铆固远洋船壳',
    descZh: '耗青铜船钉铆固龙骨，修复船壳耐久。'
  }),
  Object.freeze({
    id: 'repair_carriage_or_shoe_mount',
    nameZh: '铁箍马蹄钉掌',
    iconId: 'pet_armored_warhorse',
    materialId: 'hardware_forged_horseshoes',
    materialNameZh: '精铁马蹄铁',
    ctaZh: '加固轮箍钉蹄',
    descZh: '耗马蹄铁加固驿车轮箍并护坐骑铁蹄。'
  }),
  Object.freeze({
    id: 'maintain_with_honing_oil',
    nameZh: '磨刀石剑油保养',
    iconId: 'tool_whetstone_block',
    materialId: 'tactical_antirust_honing_oil',
    materialNameZh: '防锈磨刀油',
    ctaZh: '涂油精磨锋刃',
    descZh: '以防锈剑油打磨刃口，恢复兵刃满耐久。'
  })
]);

const CASTING_SHORT_DESC_MAP = Object.freeze({
  ingot_tin_pewter: '低温易熔白镴锭，适制器皿与焊料。',
  ingot_red_copper: '纯正赤铜母锭，导热延展俱佳。',
  ingot_tin_bronze: '铜锡黄金配比，坚韧耐海水侵蚀。',
  ingot_naval_brass: '抗盐雾海事黄铜，适造六分仪船件。',
  ingot_sterling_silver: '硼砂提纯亮银锭，破邪首饰良材。',
  ingot_fine_gold: '足赤真金铸锭，皇家礼器硬通货。',
  ingot_cast_pig_iron: '高炉脱氧生铁锭，重甲铁器基石。',
  ingot_folded_fine_steel: '无烟煤高温脱碳，千锤百炼精钢。',
  ingot_damascus_pattern_steel: '融入黑曜碳晶，流水暗纹削铁如泥。',
  ingot_deepwell_mithril_alloy: '地热极温熔铸秘银，轻若羽翼坚逾钢。',
  ingot_mantle_orichalcum: '神代山铜重铸金锭，蕴藏熔岩余威。',
  blank_fine_steel_sword: '一体浇铸精钢剑坯，铁砧开刃成兵。',
  hardware_bronze_ship_rivets: '远洋船体龙骨铆钉，抗浪防锈固船。',
  hardware_forged_horseshoes: '耐磨精铁马蹄铁，加固驿车护马蹄。',
  blank_silver_gilded_tableware: '鎏金纯银餐具器坯，王都宴席雅器。',
  glass_clear_apothecary_vials: '高纯石英硅砂烧制，一炉出四药瓶。'
});

const SHORT_METALLURGY_ITEM_LABELS = Object.freeze({
  ore_cuprite_copper: '赤铜矿',
  ore_cassiterite_tin: '锡石矿',
  ore_hematite_iron: '赤铁矿',
  ore_galena_sphalerite: '铅锌矿',
  ore_native_silver: '白银矿',
  ore_gold_quartz: '砂金矿',
  ore_deepwell_mithril: '秘银矿',
  ore_mantle_orichalcum: '山铜矿',
  mineral_obsidian_shard: '黑曜晶',
  mineral_quartz_silica_sand: '石英砂',
  flux_limestone_chunk: '石灰石',
  flux_borax_crystal: '硼砂晶',
  fuel_charcoal: '硬木炭',
  fuel_anthracite_coal: '无烟煤',
  fuel_mana_ember_core: '地热核',
  blank_fine_steel_sword: '精钢剑坯',
  ingot_folded_fine_steel: '百炼钢锭',
  ingot_damascus_pattern_steel: '花纹钢锭',
  ingot_deepwell_mithril_alloy: '秘银锭',
  ingot_mantle_orichalcum: '山铜锭',
  ingot_tin_bronze: '青铜锭',
  ingot_sterling_silver: '纯银锭',
  ingot_cast_pig_iron: '生铁锭'
});

function ensureMetallurgySessionReady(state = {}) {
  if (!state.metallurgyDirector) {
    state.metallurgyDirector = new MetallurgySmeltingDirector3D();
  }
  const facType = METALLURGY_FACILITY_TYPES[state.facilityType]
    ? state.facilityType
    : 'royal_capital_foundry';
  state.facilityType = facType;
  if (!state.facilityId || !state.metallurgyDirector.facilities.has(state.facilityId)) {
    const pos = state.facilityPos || state.anchorPos || { x: 0, y: 0, z: 0 };
    const st = state.metallurgyDirector.registerSmeltingFacility(facType, pos, {
      facilityId: state.facilityId || 'ui_furnace_station_1'
    });
    state.facilityId = st.facilityId;
    state.facilityPos = st.position;
  }
  if (!state.inventory || typeof state.inventory !== 'object') {
    state.inventory = {
      ore_cuprite_copper: 6,
      ore_cassiterite_tin: 4,
      ore_hematite_iron: 6,
      ore_galena_sphalerite: 3,
      ore_native_silver: 4,
      ore_gold_quartz: 3,
      ore_deepwell_mithril: 3,
      ore_mantle_orichalcum: 3,
      mineral_obsidian_shard: 3,
      mineral_quartz_silica_sand: 6,
      flux_limestone_chunk: 8,
      flux_borax_crystal: 6,
      fuel_charcoal: 8,
      fuel_anthracite_coal: 8,
      fuel_mana_ember_core: 4,
      blank_fine_steel_sword: 2,
      ingot_folded_fine_steel: 2,
      hardware_bronze_ship_rivets: 2,
      hardware_forged_horseshoes: 2,
      tactical_antirust_honing_oil: 2
    };
  }
  if (!state.activeWorkbenchTab || !BLAST_FURNACE_AND_ANVIL_TABS_3.some((t) => t.id === state.activeWorkbenchTab)) {
    state.activeWorkbenchTab = 'smelt_castings_16';
  }
  if (!state.selectedCastingId || !METALLURGY_CASTINGS_BY_ID[state.selectedCastingId]) {
    state.selectedCastingId = 'ingot_tin_bronze';
  }
  const allWeapons = listAllRegisteredWeaponBlueprintsV19();
  if (!state.anvilFamilyFilter) state.anvilFamilyFilter = 'ALL';
  if (!state.selectedWeaponId || !allWeapons.some((w) => w.id === state.selectedWeaponId)) {
    state.selectedWeaponId = allWeapons[0]?.id || 'longsword_iron_standard';
  }
  if (!state.selectedAnvilIngotId || !SMELTED_INGOT_AND_CASTING_PROFILES_16[state.selectedAnvilIngotId]) {
    state.selectedAnvilIngotId = 'blank_fine_steel_sword';
  }
  if (!state.forgedWeaponsById || typeof state.forgedWeaponsById !== 'object') {
    state.forgedWeaponsById = {};
  }
  if (!state.selectedHardwareTaskId || !ANVIL_HARDWARE_TASKS_3.some((h) => h.id === state.selectedHardwareTaskId)) {
    state.selectedHardwareTaskId = 'repair_ship';
  }
  if (!state.vesselTarget || typeof state.vesselTarget !== 'object') {
    state.vesselTarget = { hullHp: 68, maxHullHp: 120 };
  }
  if (!state.mountOrCarriageTarget || typeof state.mountOrCarriageTarget !== 'object') {
    state.mountOrCarriageTarget = { durability: 62, maxDurability: 100 };
  }
  if (!Number.isFinite(state.stepCompleted)) state.stepCompleted = 0;
  if (!Number.isFinite(state.page)) state.page = 0;
  if (!Number.isFinite(state.anvilPage)) state.anvilPage = 0;
  return state.metallurgyDirector.facilities.get(state.facilityId);
}

export function dispatchBlastFurnaceAction(state = {}, action = '', payload = {}, callbacks = {}) {
  const gate = verifyOnSiteFacilityGate(state, PHYSICAL_ANVIL_PROXIMITY_MAX_METERS);
  if (!gate.ok) {
    state.feedbackZh = gate.hintZh;
    return { ok: false, reason: 'out_of_anvil_or_furnace_reach', state };
  }
  const station = ensureMetallurgySessionReady(state);
  const benchReachPos = { x: station.position.x + 1.0, y: station.position.y, z: station.position.z + 0.8 };
  const anvilDistM = Math.min(PHYSICAL_ANVIL_PROXIMITY_MAX_METERS, computeEffectiveFacilityDistanceM(state));
  const recipe = METALLURGY_CASTINGS_BY_ID[payload.castingId || state.selectedCastingId] || METALLURGY_CASTING_16_CATALOG[0];
  state.selectedCastingId = recipe.id;

  if (action === 'select-workbench-tab') {
    if (BLAST_FURNACE_AND_ANVIL_TABS_3.some((t) => t.id === payload.tabId)) {
      state.activeWorkbenchTab = payload.tabId;
    }
    return { ok: true, state };
  }
  if (action === 'pick-casting') {
    state.selectedCastingId = recipe.id;
    state.stepCompleted = 0;
    return { ok: true, state };
  }
  if (action === 'page-delta') {
    if (state.activeWorkbenchTab === 'anvil_weapons_91') {
      state.anvilPage = Math.max(0, (Number(state.anvilPage) || 0) + (Number(payload.delta) || 0));
    } else {
      state.page = Math.max(0, (Number(state.page) || 0) + (Number(payload.delta) || 0));
    }
    return { ok: true, state };
  }
  if (action === 'select-weapon-family') {
    state.anvilFamilyFilter = payload.familyId || 'ALL';
    state.anvilPage = 0;
    return { ok: true, state };
  }
  if (action === 'pick-weapon-91') {
    if (payload.weaponId) state.selectedWeaponId = payload.weaponId;
    return { ok: true, state };
  }
  if (action === 'pick-anvil-ingot') {
    if (SMELTED_INGOT_AND_CASTING_PROFILES_16[payload.ingotId]) {
      state.selectedAnvilIngotId = payload.ingotId;
    }
    return { ok: true, state };
  }
  if (action === 'pick-hardware-task') {
    if (ANVIL_HARDWARE_TASKS_3.some((h) => h.id === payload.taskId)) {
      state.selectedHardwareTaskId = payload.taskId;
    }
    return { ok: true, state };
  }
  if (action === 'forge-weapon-91') {
    const weaponId = payload.weaponId || state.selectedWeaponId;
    const ingotId = payload.ingotId || state.selectedAnvilIngotId;
    const forgeRes = forgeWeaponOrHardwareFromSmeltedIngotAtAnvil({
      weaponId,
      primaryIngotId: ingotId,
      inventory: state.inventory,
      anvilDistanceM: anvilDistM,
      requiresPhysicalAnvilProximity: true
    });
    state.feedbackZh = clampStrictCharsZh(forgeRes.messageZh || '铁砧锻打成型。', 25);
    if (forgeRes.ok && forgeRes.forgedWeapon) {
      state.forgedWeaponsById[weaponId] = forgeRes.forgedWeapon;
      state.lastForgedWeapon = forgeRes.forgedWeapon;
      callbacks.onWeaponForgedAtAnvil?.(forgeRes);
    }
    return { ok: Boolean(forgeRes.ok), result: forgeRes, state };
  }
  if (action === 'temper-weapon-plus') {
    const weaponId = payload.weaponId || state.selectedWeaponId;
    const allWeapons = listAllRegisteredWeaponBlueprintsV19();
    const bp = allWeapons.find((w) => w.id === weaponId) || allWeapons[0];
    let inst = state.forgedWeaponsById[weaponId];
    if (!inst) {
      const curLv = Number(bp.enhanceLevel ?? bp.enhancementLevel ?? 0);
      inst = { ...bp, enhanceLevel: curLv, enhancementLevel: curLv, durability: 100, maxDurability: 100 };
      state.forgedWeaponsById[weaponId] = inst;
    }
    const curPlus = Number(inst.enhanceLevel ?? inst.enhancementLevel ?? 0);
    const nextPlus = Math.min(V19_ANTI_INFLATION_CAPS.maxEnhancementPlus, curPlus + 1);
    const enhRes = enhanceWeaponAtPhysicalAnvil(inst, nextPlus, {
      anvilDistanceM: anvilDistM,
      requiresPhysicalAnvilProximity: true,
      partyContext: state.partyContext || {
        materials: { iron_ingot: 8, fine_steel_ingot: 8, mithral_ingot: 8, aether_crystal: 8, ingot_folded_fine_steel: 6, flux_borax_crystal: 6 },
        gold: 999
      }
    });
    inst.enhancementLevel = Number(inst.enhanceLevel ?? nextPlus);
    const bounded = recomputeBoundedWeaponTotalBonusesV19(inst);
    state.feedbackZh = clampStrictCharsZh(
      enhRes?.messageZh || `铁砧淬火+${inst.enhanceLevel || nextPlus}，总加值<=${V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus}`,
      25
    );
    callbacks.onWeaponTemperedAtAnvil?.({ weapon: inst, bounded, enhRes });
    return { ok: enhRes?.ok !== false, weapon: inst, bounded, result: enhRes, state };
  }
  if (action === 'exec-hardware-task') {
    const mode = payload.taskId || state.selectedHardwareTaskId || 'repair_ship';
    let targetWeapon = state.lastForgedWeapon || Object.values(state.forgedWeaponsById)[0];
    if (!targetWeapon) {
      const bp0 = listAllRegisteredWeaponBlueprintsV19()[0];
      targetWeapon = { ...bp0, durability: 64, maxDurability: 100 };
    }
    const hwRes = forgeWeaponOrHardwareFromSmeltedIngotAtAnvil({
      mode,
      inventory: state.inventory,
      vesselTarget: state.vesselTarget,
      mountOrCarriageTarget: state.mountOrCarriageTarget,
      weaponInstance: targetWeapon,
      anvilDistanceM: anvilDistM,
      requiresPhysicalAnvilProximity: true
    });
    state.feedbackZh = clampStrictCharsZh(hwRes.messageZh || '现场修缮保养完毕。', 25);
    if (hwRes.ok) callbacks.onAnvilHardwareAction?.(hwRes);
    return { ok: Boolean(hwRes.ok), result: hwRes, state };
  }
  if (action === 'step1-crush') {
    for (const [concId, reqQty] of Object.entries(recipe.requiredConcentrates)) {
      const rawId = concId.replace(/^concentrated_/, '');
      const res = state.metallurgyDirector.crushAndBeneficiateOre(
        state.facilityId,
        benchReachPos,
        state.inventory,
        rawId,
        reqQty
      );
      if (!res.ok) {
        state.feedbackZh = clampStrictCharsZh(res.messageZh, 25);
        return { ok: false, result: res, state };
      }
    }
    state.stepCompleted = Math.max(state.stepCompleted, 1);
    state.feedbackZh = '已完成碎矿筛洗，脉石杂质尽除。';
    callbacks.onCrushOre?.({ recipeId: recipe.id, inventory: state.inventory });
    return { ok: true, step: 1, state };
  }
  if (action === 'step2-charge') {
    const preferredFuel =
      recipe.requiredFuelIds.find((fid) => Number(state.inventory[fid] || 0) > 0) || recipe.requiredFuelIds[0];
    const res = state.metallurgyDirector.chargeFurnaceFuelAndFlux(
      state.facilityId,
      benchReachPos,
      state.inventory,
      {
        fuelItemId: preferredFuel,
        fluxItemId: recipe.requiredFluxId,
        concentrates: recipe.requiredConcentrates
      }
    );
    state.feedbackZh = clampStrictCharsZh(res.messageZh, 25);
    if (res.ok) {
      state.stepCompleted = Math.max(state.stepCompleted, 2);
      callbacks.onChargeFurnace?.(res);
    }
    return { ok: res.ok, result: res, step: 2, state };
  }
  if (action === 'step3-bellows') {
    const zone = FURNACE_THERMAL_ZONES[payload.zoneId || recipe.thermalZoneId] || FURNACE_THERMAL_ZONES.mid_1080c;
    const targetTemp = Number(payload.targetTempC || zone.targetTempC);
    const res = state.metallurgyDirector.pumpBellowsToTemperature(state.facilityId, benchReachPos, targetTemp);
    state.feedbackZh = clampStrictCharsZh(res.messageZh, 25);
    if (res.ok) {
      state.stepCompleted = Math.max(state.stepCompleted, 3);
      callbacks.onPumpBellows?.(res);
    }
    return { ok: res.ok, result: res, step: 3, state };
  }
  if (action === 'step4-pour') {
    const res =
      typeof callbacks.onSubmitProduceCommand === 'function'
        ? callbacks.onSubmitProduceCommand({ stationId: state.facilityId, recipeId: recipe.id })
        : state.productionService && typeof state.productionService.commit === 'function'
          ? state.productionService.commit({
              commandId: payload.commandId,
              actorId: state.actorId || 'player_leader',
              stationId: state.facilityId,
              recipeId: recipe.id,
              produced: payload.produced
            })
          : state.metallurgyDirector.pourCrucibleIntoSandMold(
              state.facilityId,
              benchReachPos,
              state.inventory,
              recipe.id
            );
    const prodView = consumeProductionResult(res);
    state.feedbackZh = clampStrictCharsZh(prodView.feedbackZh, 25);
    if (prodView.ok && !prodView.isZeroOutput) {
      state.stepCompleted = 4;
      state.lastCastOutput = { ...res, produced: prodView.produced, displayItems: prodView.producedDisplayItems };
      callbacks.onCastComplete?.(state.lastCastOutput);
    } else {
      state.lastCastOutput = null;
    }
    return { ok: prodView.ok, isZeroOutput: prodView.isZeroOutput, productionView: prodView, result: res, step: 4, state };
  }
  return { ok: true, state };
}

export function renderBlastFurnaceMetallurgyModal(stateOrContainer = {}, maybeOptions = {}) {
  const isDom = isDomContainerLike(stateOrContainer);
  const state = isDom ? (maybeOptions.state || maybeOptions || {}) : (stateOrContainer || {});
  const callbacks = isDom ? (maybeOptions.callbacks || maybeOptions || {}) : (maybeOptions || {});

  const gate = verifyOnSiteFacilityGate(state, PHYSICAL_ANVIL_PROXIMITY_MAX_METERS, {
    titleZh: '请走近鼓风高炉与铁砧实地锻铸',
    hintZh: '需站在高炉或铁匠铁砧四点五米内操作。'
  });
  let html = '';
  if (!gate.ok) {
    html = renderV19GateBlockedCardHtml(gate, 'data-v19-furnace-action');
  } else {
    const station = ensureMetallurgySessionReady(state);
    const wbTabsHtml = BLAST_FURNACE_AND_ANVIL_TABS_3.map(
      (tb) => `
        <button type="button" class="v19-tab-btn ${tb.id === state.activeWorkbenchTab ? 'is-active' : ''}" data-v19-furnace-tab="${esc(tb.id)}">
          ${renderDomainVoxelIconHtml(tb.iconId, 20)}
          <span>${esc(tb.labelZh)}</span>
        </button>
      `
    ).join('');

    let bodySectionHtml = '';

    if (state.activeWorkbenchTab === 'anvil_weapons_91') {
      const allWeapons91 = listAllRegisteredWeaponBlueprintsV19();
      const filteredWeapons =
        state.anvilFamilyFilter === 'ALL'
          ? allWeapons91
          : allWeapons91.filter((w) => w.familyId === state.anvilFamilyFilter);
      const listToUse = filteredWeapons.length > 0 ? filteredWeapons : allWeapons91;

      const pageSize = 8;
      const totalPages = Math.max(1, Math.ceil(listToUse.length / pageSize));
      const page = clamp(Number(state.anvilPage) || 0, 0, totalPages - 1);
      state.anvilPage = page;
      const pageWeapons = listToUse.slice(page * pageSize, (page + 1) * pageSize);

      const focusedWpn =
        listToUse.find((w) => w.id === state.selectedWeaponId) ||
        pageWeapons[0] ||
        listToUse[0];
      state.selectedWeaponId = focusedWpn.id;

      const forgedInst = state.forgedWeaponsById[focusedWpn.id] || focusedWpn;
      const boundedStats = recomputeBoundedWeaponTotalBonusesV19({ ...forgedInst });
      const atkTotal = Number(boundedStats.totalWeaponAttackBonus ?? boundedStats.totalAttackBonus ?? 0);
      const dmgTotal = Number(boundedStats.totalWeaponDamageBonus ?? boundedStats.totalDamageBonus ?? 0);
      const plusLv = Math.min(V19_ANTI_INFLATION_CAPS.maxEnhancementPlus, Number(forgedInst.enhanceLevel ?? forgedInst.enhancementLevel ?? 0));
      const diceStr = focusedWpn.baseDamageDice || focusedWpn.damageDice || '1d8';

      const familyEntries = Object.values(WEAPON_FAMILIES_12 || {});
      const famChipsHtml = [
        `<button type="button" class="v19-subchip-btn ${state.anvilFamilyFilter === 'ALL' ? 'is-active' : ''}" data-v19-anvil-family="ALL"><span>全谱(${allWeapons91.length})</span></button>`,
        ...familyEntries.map((fm) => {
          const fid = fm.id || fm.familyId;
          const flabel = trimShortTileNameZh(fm.nameZh || fm.labelZh || fid, 3);
          return `<button type="button" class="v19-subchip-btn ${state.anvilFamilyFilter === fid ? 'is-active' : ''}" data-v19-anvil-family="${esc(fid)}"><span>${esc(flabel)}</span></button>`;
        })
      ].join('');

      const ingotChipsHtml = ANVIL_WEAPON_INGOT_CHOICES.map((ingId) => {
        const own = Number(state.inventory[ingId] || 0);
        const lbl = SHORT_METALLURGY_ITEM_LABELS[ingId] || trimShortTileNameZh(ingId, 4);
        return `
          <button type="button" class="v19-subchip-btn ${state.selectedAnvilIngotId === ingId ? 'is-active' : ''}" data-v19-anvil-ingot="${esc(ingId)}">
            ${renderDomainVoxelIconHtml(ingId, 16)}
            <span class="tabular-nums">${esc(lbl)}×${own}</span>
          </button>
        `;
      }).join('');

      const weaponTilesHtml = pageWeapons
        .map((wpn) => {
          const isSel = wpn.id === focusedWpn.id;
          const inst = state.forgedWeaponsById[wpn.id];
          const pTag = inst ? `+${Number(inst.enhanceLevel ?? inst.enhancementLevel ?? 0)}` : (wpn.baseDamageDice || wpn.damageDice || '1d8');
          return `
            <button type="button" class="v19-voxel-tile ${isSel ? 'is-selected' : ''}" data-v19-anvil-weapon="${esc(wpn.id)}" title="${esc(wpn.nameZh || wpn.name)}">
              ${inst ? '<span class="v19-regular-tag">已锻</span>' : ''}
              ${renderDomainVoxelIconHtml(wpn, 48)}
              <span class="v19-tile-name">${esc(trimShortTileNameZh(wpn.nameZh || wpn.name, 6))}</span>
              <span class="v19-tile-sub tabular-nums">${esc(pTag)}</span>
            </button>
          `;
        })
        .join('');

      const wpnFullLore = stripAffinityNumbersAndCleanZh(
        `${focusedWpn.nameZh || focusedWpn.name}：${focusedWpn.tacticalSummaryZh || focusedWpn.structuralDescZh || focusedWpn.shortSummaryZh || '铁砧千锤锻打成刃。'}`
      );
      const wpnShortDesc = clampStrictCharsZh(
        focusedWpn.shortSummaryZh || `${diceStr}伤，总加值+${atkTotal}/+${dmgTotal}封顶+5`,
        25
      );

      bodySectionHtml = `
        <div class="v19-subchip-strip" aria-label="十二兵种筛选">${famChipsHtml}</div>
        <div class="v19-two-col-body">
          <section class="v19-zone-box" aria-label="91件锻造兵刃与盾牌">
            <div class="v19-voxel-grid">${weaponTilesHtml}</div>
            <div class="v19-pager-row">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-furnace-page="-1" ${page <= 0 ? 'disabled' : ''}><span>上一页</span></button>
              <span class="tabular-nums">${page + 1}/${totalPages}</span>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-furnace-page="1" ${page >= totalPages - 1 ? 'disabled' : ''}><span>下一页</span></button>
            </div>
          </section>

          <article class="v19-focus-card v19-detail-card" data-anvil-weapon-focus="${esc(focusedWpn.id)}">
            <div class="v19-focus-top">
              ${renderDomainVoxelIconHtml(focusedWpn, 64)}
              <div class="v19-focus-title-col">
                <span class="v19-kicker-tag tabular-nums">淬火 +${plusLv}/${V19_ANTI_INFLATION_CAPS.maxEnhancementPlus}｜总加值上限 +5</span>
                <h3>${esc(focusedWpn.nameZh || focusedWpn.name)}</h3>
                <div class="v19-pill-row tabular-nums">
                  <span class="v19-stat-pill">骰伤 ${esc(diceStr)}</span>
                  <span class="v19-stat-pill">命中 +${atkTotal}</span>
                  <span class="v19-stat-pill">伤害 +${dmgTotal}</span>
                </div>
              </div>
            </div>
            <div class="v19-subchip-strip" aria-label="择取高炉铸锭开刃">${ingotChipsHtml}</div>
            <p class="v19-concise-desc" data-inspector-desc="anvil_weapon" title="${esc(wpnFullLore)}">${esc(wpnShortDesc)}</p>
            ${renderAcquisitionGuideHintHtml(focusedWpn.id)}
            <div class="v19-cta-row">
              <button type="button" class="crpg-brass-btn btn-crimson" data-v19-furnace-action="forge-weapon-91">
                <span>铸锭开刃锻造</span>
              </button>
              <button type="button" class="crpg-brass-btn" data-v19-furnace-action="temper-weapon-plus" ${plusLv >= V19_ANTI_INFLATION_CAPS.maxEnhancementPlus ? 'disabled' : ''}>
                <span>铁砧淬火 (+1)</span>
              </button>
            </div>
          </article>
        </div>
      `;
    } else if (state.activeWorkbenchTab === 'anvil_hardware_repair') {
      const hwTask = ANVIL_HARDWARE_TASKS_3.find((h) => h.id === state.selectedHardwareTaskId) || ANVIL_HARDWARE_TASKS_3[0];
      const matOwn = Number(state.inventory[hwTask.materialId] || 0);
      const hwTilesHtml = ANVIL_HARDWARE_TASKS_3.map(
        (h) => `
          <button type="button" class="v19-voxel-tile ${h.id === hwTask.id ? 'is-selected' : ''}" data-v19-hardware-pick="${esc(h.id)}">
            ${renderDomainVoxelIconHtml(h.iconId, 48)}
            <span class="v19-tile-name">${esc(h.nameZh)}</span>
            <span class="v19-tile-sub tabular-nums">存×${Number(state.inventory[h.materialId] || 0)}</span>
          </button>
        `
      ).join('');
      const hwConcise = clampStrictCharsZh(hwTask.descZh, 25);

      bodySectionHtml = `
        <div class="v19-two-col-body">
          <section class="v19-zone-box" aria-label="船壳与马车五金修缮">
            <div class="v19-voxel-grid">${hwTilesHtml}</div>
          </section>
          <article class="v19-focus-card v19-detail-card" data-anvil-hardware-focus="${esc(hwTask.id)}">
            <div class="v19-focus-top">
              ${renderDomainVoxelIconHtml(hwTask.iconId, 64)}
              <div class="v19-focus-title-col">
                <span class="v19-kicker-tag">高炉铸件直连船坞驿车</span>
                <h3>${esc(hwTask.nameZh)}</h3>
                <div class="v19-ing-slot-row">
                  <span class="v19-ing-mini-slot">
                    ${renderDomainVoxelIconHtml(hwTask.materialId, 24)}
                    <span>${esc(hwTask.materialNameZh)} ×${matOwn}</span>
                  </span>
                  <span class="v19-stat-pill tabular-nums">船壳 ${state.vesselTarget.hullHp}/${state.vesselTarget.maxHullHp}</span>
                </div>
              </div>
            </div>
            <p class="v19-concise-desc" data-inspector-desc="anvil_hardware" title="${esc(hwTask.descZh)}">${esc(hwConcise)}</p>
            ${renderAcquisitionGuideHintHtml(hwTask.materialId)}
            <div class="v19-cta-row">
              <button type="button" class="crpg-brass-btn btn-crimson" data-v19-furnace-action="exec-hardware-task" data-task-id="${esc(hwTask.id)}">
                <span>${esc(hwTask.ctaZh)}</span>
              </button>
            </div>
          </article>
        </div>
      `;
    } else {
      const recipe = METALLURGY_CASTINGS_BY_ID[state.selectedCastingId] || METALLURGY_CASTING_16_CATALOG[0];
      const reqZone = FURNACE_THERMAL_ZONES[recipe.thermalZoneId];

      const pageSize = 8;
      const totalPages = Math.ceil(METALLURGY_CASTING_16_CATALOG.length / pageSize);
      const page = clamp(Number(state.page) || 0, 0, totalPages - 1);
      state.page = page;
      const pageList = METALLURGY_CASTING_16_CATALOG.slice(page * pageSize, (page + 1) * pageSize);

      const stepLabels = ['1.碎矿选矿', '2.添煤与助熔剂', '3.拉风箱控温', '4.倾倒砂模出锭'];
      const stepsHtml = stepLabels
        .map((lbl, idx) => {
          const sNum = idx + 1;
          const cls = state.stepCompleted >= sNum ? 'is-done' : state.stepCompleted + 1 === sNum ? 'is-current' : '';
          return `<span class="v19-step-node ${cls}">${esc(lbl)}</span>`;
        })
        .join('');

      const zonePalette = [
        { id: 'low_650c', label: '650°C 锡铅', bg: '#78350f' },
        { id: 'mid_1080c', label: '1080°C 铜银金', bg: '#9a3412' },
        { id: 'high_1380c', label: '1380°C 精钢玻瓶', bg: '#991b1b' },
        { id: 'extreme_1620c', label: '1620°C 秘银山铜', bg: '#1e3a8a' }
      ];
      const thermalBarHtml = zonePalette
        .map((z) => {
          const zDef = FURNACE_THERMAL_ZONES[z.id];
          const isTarget = recipe.thermalZoneId === z.id;
          const isHeated = station.currentTempC >= zDef.minTempC && station.currentTempC <= zDef.maxTempC;
          return `
            <button type="button" class="v19-thermal-seg ${isTarget ? 'is-target' : ''} ${isHeated ? 'is-heated' : ''}"
              style="${isHeated ? `background:${z.bg};` : ''}"
              data-v19-furnace-action="step3-bellows" data-zone-id="${esc(z.id)}">
              <span>${esc(z.label)}</span>
            </button>
          `;
        })
        .join('');

      const gridHtml = pageList
        .map((c) => {
          const z = FURNACE_THERMAL_ZONES[c.thermalZoneId];
          return `
            <button type="button" class="v19-voxel-tile ${c.id === recipe.id ? 'is-selected' : ''}" data-v19-furnace-pick="${esc(c.id)}">
              ${renderDomainVoxelIconHtml(c.outputItemId || c.id, 48)}
              <span class="v19-tile-name">${esc(trimShortTileNameZh(c.nameZh, 6))}</span>
              <span class="v19-tile-sub tabular-nums">${z.targetTempC}°C</span>
            </button>
          `;
        })
        .join('');

      const reqSlots = [];
      for (const [concId, q] of Object.entries(recipe.requiredConcentrates)) {
        const rawId = concId.replace(/^concentrated_/, '');
        const rawOwn = Number(state.inventory[rawId] || 0);
        const concOwn = Number(state.inventory[concId] || 0);
        const lbl = SHORT_METALLURGY_ITEM_LABELS[rawId] || trimShortTileNameZh(rawId, 4);
        reqSlots.push(`
          <span class="v19-ing-mini-slot">
            ${renderDomainVoxelIconHtml(rawId, 24)}
            <span>${esc(lbl)} 需${q}（矿${rawOwn}/精${concOwn}）</span>
          </span>
        `);
      }
      const fluxLbl = SHORT_METALLURGY_ITEM_LABELS[recipe.requiredFluxId] || '助熔剂';
      reqSlots.push(`
        <span class="v19-ing-mini-slot">
          ${renderDomainVoxelIconHtml(recipe.requiredFluxId, 24)}
          <span>${esc(fluxLbl)} ×${Number(state.inventory[recipe.requiredFluxId] || 0)}</span>
        </span>
      `);
      const fuelId = recipe.requiredFuelIds[0];
      const fuelLbl = SHORT_METALLURGY_ITEM_LABELS[fuelId] || '燃料';
      reqSlots.push(`
        <span class="v19-ing-mini-slot">
          ${renderDomainVoxelIconHtml(fuelId, 24)}
          <span>${esc(fuelLbl)} ×${Number(state.inventory[fuelId] || 0)}</span>
        </span>
      `);

      const fullCastLore = CASTING_SHORT_DESC_MAP[recipe.id] || '高炉精炼脱渣，砂模浇铸成锭。';
      const conciseDesc = clampStrictCharsZh(fullCastLore, 25, '高炉精炼脱渣，砂模浇铸成锭。');

      bodySectionHtml = `
        <div class="v19-step-strip" aria-label="冶金四步工序">${stepsHtml}</div>
        <div class="v19-thermal-bar" aria-label="四档炉温控制带">${thermalBarHtml}</div>
        <div class="v19-two-col-body">
          <section class="v19-zone-box" aria-label="16类金属铸件与玻璃器">
            <div class="v19-voxel-grid">${gridHtml}</div>
            <div class="v19-pager-row">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-furnace-page="-1" ${page <= 0 ? 'disabled' : ''}><span>上一页</span></button>
              <span class="tabular-nums">${page + 1}/${totalPages}</span>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-furnace-page="1" ${page >= totalPages - 1 ? 'disabled' : ''}><span>下一页</span></button>
            </div>
          </section>

          <article class="v19-focus-card v19-detail-card" data-furnace-focus-id="${esc(recipe.id)}">
            <div class="v19-focus-top">
              ${renderDomainVoxelIconHtml(recipe.outputItemId || recipe.id, 64)}
              <div class="v19-focus-title-col">
                <span class="v19-kicker-tag tabular-nums">目标温区 ${reqZone.targetTempC}°C｜单炉产出 ×${recipe.outputQty}</span>
                <h3>${esc(recipe.nameZh)}</h3>
                <div class="v19-ing-slot-row">${reqSlots.join('')}</div>
              </div>
            </div>
            <p class="v19-concise-desc" data-inspector-desc="metallurgy" title="${esc(fullCastLore)}">${esc(conciseDesc)}</p>
            ${renderAcquisitionGuideHintHtml(recipe.outputItemId || recipe.id)}
            <div class="v19-cta-row">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-furnace-action="step1-crush"><span>1.碎矿选矿</span></button>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-furnace-action="step2-charge"><span>2.添煤助熔</span></button>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-furnace-action="step3-bellows" data-zone-id="${esc(recipe.thermalZoneId)}"><span>3.鼓风 ${reqZone.targetTempC}°C</span></button>
              <button type="button" class="crpg-brass-btn btn-crimson" data-v19-furnace-action="step4-pour"><span>4.倾倒砂模出锭</span></button>
            </div>
          </article>
        </div>
      `;
    }

    html = `
      <div class="v10-modal-panel v19-counter-shell v19-right-docked-drawer v19-pure-corner-frame" role="dialog" aria-label="${esc(station.nameZh)}">
        <header class="v19-counter-header">
          <div class="v19-header-left">
            ${renderDomainVoxelIconHtml('furn_blacksmith_iron_anvil', 48)}
            <div class="v19-header-titles">
              <h2>${esc(station.nameZh)}｜高炉与铁砧</h2>
              <p class="v19-greeting-line tabular-nums">当前炉膛 ${Math.round(station.currentTempC)}°C｜91兵刃总加值封顶+5</p>
            </div>
          </div>
          <div class="v19-header-right">
            ${renderCrpgCloseMedallionBtnHtml('data-v19-furnace-action="close"', '离开高炉')}
          </div>
        </header>

        <nav class="v19-top-tabs" aria-label="高炉与铁砧工作台切换">
          <div class="v19-tab-group">${wbTabsHtml}</div>
        </nav>

        ${state.feedbackZh ? `<div class="v19-feedback-toast">${esc(stripAffinityNumbersAndCleanZh(state.feedbackZh))}</div>` : ''}
        ${bodySectionHtml}
      </div>
    `;
  }

  if (isDom) {
    stateOrContainer.innerHTML = html;
    bindDelegatedFacilityEvents(stateOrContainer, 'metallurgy', state, callbacks);
  } else if (isDomContainerLike(maybeOptions.containerEl)) {
    maybeOptions.containerEl.innerHTML = html;
    bindDelegatedFacilityEvents(maybeOptions.containerEl, 'metallurgy', state, callbacks);
  }
  return html;
}

/* --------------------------------------------------------------------------
 * 6.3 实体【百草炼药与 36 色天然染膏蒸馏台界面】（3标签 + 3步工序 + 68种配方）
 * -------------------------------------------------------------------------- */

const ALCHEMY_TABS_3 = Object.freeze([
  Object.freeze({ id: 'medical_potions', labelZh: '医疗探索药剂', iconId: 'item_potion_ruby_red' }),
  Object.freeze({ id: 'tactical_oils', labelZh: '战术剑油工兵', iconId: 'item_alchemist_fire_bomb' }),
  Object.freeze({ id: 'garment_dyes_36', labelZh: '36色天然染膏', iconId: 'tool_alchemy_mortar_pestle' })
]);

function buildConciseAlchemyEffectLineZh(recipe = {}) {
  if (recipe.category === 'garment_dye') {
    return clampStrictCharsZh('天然花草矿物研膏，供裁缝台双通道染衣', 25);
  }
  const eff = recipe.boundedEffect || {};
  if (eff.healDice) return clampStrictCharsZh(`饮用恢复${eff.healDice}生命，上限${eff.maxHealCap}点`, 25);
  if (eff.curesPoisoned) return clampStrictCharsZh('中和体内蛇虫毒素与腐沼瘴气', 25);
  if (eff.coldResistance) return clampStrictCharsZh('驱散高岭寒气，赋寒冷抗性', 25);
  if (eff.waterBreathingMinutes) return clampStrictCharsZh(`水下呼吸${eff.waterBreathingMinutes}分钟，深潜必备`, 25);
  if (eff.darkvisionM) return clampStrictCharsZh(`微光夜视延伸至${eff.darkvisionM}米`, 25);
  if (eff.countsAsSilvered) return clampStrictCharsZh('涂刃视作镀银，克制亡灵邪祟', 25);
  if (eff.flatWeaponDamageBonus) return clampStrictCharsZh('隔绝海雾防锈，兵刃伤害+1', 25);
  if (eff.aoeFireDice) return clampStrictCharsZh(`投掷爆燃造成${eff.aoeFireDice}火焰伤害`, 25);
  if (eff.breachesCrackedRockWall) return clampStrictCharsZh(`爆破裂岩并造成${eff.blastDice}轰击`, 25);
  if (eff.illuminationRadiusM) return clampStrictCharsZh(`强光驱暗，照亮周围${eff.illuminationRadiusM}米`, 25);
  if (eff.smokeRadiusM) return clampStrictCharsZh('浓烟遮蔽视线，安全脱离近战', 25);
  return clampStrictCharsZh('青石细研文火冷凝，旅途良方', 25);
}

function resolveReagentShortLabelZh(itemId = '') {
  if (REAGENT_ACQUISITION_LEDGER[itemId]) {
    return trimShortTileNameZh(REAGENT_ACQUISITION_LEDGER[itemId].nameZh, 5);
  }
  const vein = MINERAL_VEINS_24_CATALOG.find((v) => v.primaryItemId === itemId);
  if (vein) return trimShortTileNameZh(vein.primaryItemNameZh, 5);
  return trimShortTileNameZh(itemId, 5);
}

function ensureAlchemySessionReady(state = {}) {
  if (!state.alchemyDirector) {
    state.alchemyDirector = new AlchemyAndDyeDistilleryDirector3D();
  }
  const facType = ALCHEMY_FACILITY_TYPES[state.facilityType]
    ? state.facilityType
    : 'city_apothecary_shop';
  state.facilityType = facType;
  if (!state.benchId || !state.alchemyDirector.facilities.has(state.benchId)) {
    const pos = state.facilityPos || state.anchorPos || { x: 0, y: 0, z: 0 };
    const b = state.alchemyDirector.registerAlchemyBench(facType, pos, {
      benchId: state.benchId || 'ui_alchemy_bench_1'
    });
    state.benchId = b.benchId;
    state.facilityPos = b.position;
  }
  if (!state.inventory || typeof state.inventory !== 'object') {
    state.inventory = {};
    for (const k of Object.keys(REAGENT_ACQUISITION_LEDGER)) state.inventory[k] = 6;
    for (const v of MINERAL_VEINS_24_CATALOG) state.inventory[v.primaryItemId] = 6;
  }
  if (!state.activeTab || !ALCHEMY_TABS_3.some((t) => t.id === state.activeTab)) {
    state.activeTab = 'medical_potions';
  }
  if (!Number.isFinite(state.page)) state.page = 0;
  if (!Number.isFinite(state.stepCompleted)) state.stepCompleted = 0;
  return state.alchemyDirector.facilities.get(state.benchId);
}

export function dispatchAlchemyDistilleryAction(state = {}, action = '', payload = {}, callbacks = {}) {
  const gate = verifyOnSiteFacilityGate(state, 4.5);
  if (!gate.ok) {
    state.feedbackZh = gate.hintZh;
    return { ok: false, reason: 'out_of_bench_reach', state };
  }
  const bench = ensureAlchemySessionReady(state);
  const benchReachPos = { x: bench.position.x + 0.9, y: bench.position.y, z: bench.position.z + 0.7 };

  if (action === 'select-tab') {
    state.activeTab = payload.tabId || 'medical_potions';
    state.page = 0;
    state.selectedRecipeId = '';
    state.stepCompleted = 0;
    return { ok: true, state };
  }
  if (action === 'page-delta') {
    state.page = Math.max(0, (Number(state.page) || 0) + (Number(payload.delta) || 0));
    return { ok: true, state };
  }
  if (action === 'pick-recipe') {
    const rec = ALCHEMY_RECIPES_BY_ID[payload.recipeId] || resolveCraftableGarmentDye(payload.recipeId);
    if (rec) {
      state.selectedRecipeId = rec.id;
      state.chosenSolventId = rec.solventId;
      state.stepCompleted = 0;
    }
    return { ok: true, state };
  }
  if (action === 'pick-solvent') {
    if (ALCHEMY_BASE_SOLVENTS[payload.solventId]) {
      state.chosenSolventId = payload.solventId;
    }
    return { ok: true, state };
  }

  const recipe =
    ALCHEMY_RECIPES_BY_ID[payload.recipeId || state.selectedRecipeId] ||
    resolveCraftableGarmentDye(payload.recipeId || state.selectedRecipeId) ||
    MEDICAL_AND_EXPLORATION_POTIONS_20[0];
  state.selectedRecipeId = recipe.id;

  if (action === 'step1-sort') {
    const counts = {};
    for (const rId of recipe.rawReagents) counts[rId] = (counts[rId] || 0) + 1;
    const res = state.alchemyDirector.sortRawReagentsOntoTray(state.benchId, benchReachPos, state.inventory, counts);
    state.feedbackZh = clampStrictCharsZh(res.messageZh, 25);
    if (res.ok) {
      state.stepCompleted = Math.max(state.stepCompleted, 1);
      callbacks.onSortReagents?.(res);
    }
    return { ok: res.ok, result: res, step: 1, state };
  }
  if (action === 'step2-grind') {
    for (const rId of recipe.rawReagents) {
      const res = state.alchemyDirector.grindOrDryReagentsInMortar(
        state.benchId,
        benchReachPos,
        rId,
        recipe.processMethod,
        1
      );
      if (!res.ok) {
        state.feedbackZh = clampStrictCharsZh(res.messageZh, 25);
        return { ok: false, result: res, step: 2, state };
      }
    }
    state.stepCompleted = Math.max(state.stepCompleted, 2);
    state.feedbackZh =
      recipe.processMethod === 'gentle_dry'
        ? '已完成药材文火慢烘，药香凝练。'
        : '青石药臼细捣成粉，细腻无渣。';
    callbacks.onGrindReagents?.({ recipeId: recipe.id });
    return { ok: true, step: 2, state };
  }
  if (action === 'step3-distill') {
    const solventId = payload.solventId || state.chosenSolventId || recipe.solventId;
    const res =
      typeof callbacks.onSubmitProduceCommand === 'function'
        ? callbacks.onSubmitProduceCommand({ stationId: state.benchId, recipeId: recipe.id, solventId })
        : state.productionService && typeof state.productionService.commit === 'function'
          ? state.productionService.commit({
              commandId: payload.commandId,
              actorId: state.actorId || 'player_leader',
              stationId: state.benchId,
              recipeId: recipe.id,
              produced: payload.produced
            })
          : state.alchemyDirector.distillOrSimmerRecipe(
              state.benchId,
              benchReachPos,
              state.inventory,
              recipe.id,
              solventId
            );
    const prodView = consumeProductionResult(res);
    state.feedbackZh = clampStrictCharsZh(prodView.feedbackZh, 25);
    if (prodView.ok && !prodView.isZeroOutput) {
      state.stepCompleted = 3;
      state.lastDistilledOutput = { ...res, produced: prodView.produced, displayItems: prodView.producedDisplayItems };
      callbacks.onDistillComplete?.(state.lastDistilledOutput);
    } else {
      state.lastDistilledOutput = null;
    }
    return { ok: prodView.ok, isZeroOutput: prodView.isZeroOutput, productionView: prodView, result: res, step: 3, state };
  }
  return { ok: true, state };
}

export function renderAlchemyAndDyeDistilleryModal(stateOrContainer = {}, maybeOptions = {}) {
  const isDom = isDomContainerLike(stateOrContainer);
  const state = isDom ? (maybeOptions.state || maybeOptions || {}) : (stateOrContainer || {});
  const callbacks = isDom ? (maybeOptions.callbacks || maybeOptions || {}) : (maybeOptions || {});

  const gate = verifyOnSiteFacilityGate(state, 4.5, {
    titleZh: '请走近炼金蒸馏台实地配药制染',
    hintZh: '需站在药铺药臼或蒸馏台四点五米内操作。'
  });
  let html = '';
  if (!gate.ok) {
    html = renderV19GateBlockedCardHtml(gate, 'data-v19-alchemy-action');
  } else {
    const bench = ensureAlchemySessionReady(state);
    const listForTab =
      state.activeTab === 'tactical_oils'
        ? TACTICAL_OILS_AND_SAPPER_TOOLS_12
        : state.activeTab === 'garment_dyes_36'
          ? CRAFTABLE_GARMENT_DYES_36
          : MEDICAL_AND_EXPLORATION_POTIONS_20;

    const pageSize = 8;
    const totalPages = Math.max(1, Math.ceil(listForTab.length / pageSize));
    const page = clamp(Number(state.page) || 0, 0, totalPages - 1);
    state.page = page;
    const pageItems = listForTab.slice(page * pageSize, (page + 1) * pageSize);

    const recipe =
      listForTab.find((r) => r.id === state.selectedRecipeId) ||
      pageItems[0] ||
      listForTab[0];
    state.selectedRecipeId = recipe.id;
    if (!state.chosenSolventId) state.chosenSolventId = recipe.solventId;

    const tabsHtml = ALCHEMY_TABS_3.map(
      (tb) => `
        <button type="button" class="v19-tab-btn ${tb.id === state.activeTab ? 'is-active' : ''}" data-v19-alchemy-tab="${esc(tb.id)}">
          ${renderDomainVoxelIconHtml(tb.iconId, 20)}
          <span>${esc(tb.labelZh)}</span>
        </button>
      `
    ).join('');

    const stepLabels = [
      '1.净选上盘',
      recipe.processMethod === 'gentle_dry' ? '2.文火慢烘' : '2.青石药臼研磨',
      '3.选溶剂文火蒸馏灌瓶'
    ];
    const stepsHtml = stepLabels
      .map((lbl, idx) => {
        const sNum = idx + 1;
        const cls = state.stepCompleted >= sNum ? 'is-done' : state.stepCompleted + 1 === sNum ? 'is-current' : '';
        return `<span class="v19-step-node ${cls}">${esc(lbl)}</span>`;
      })
      .join('');

    const tilesHtml = pageItems
      .map((item) => {
        const sel = item.id === recipe.id;
        const swatchHtml = item.colorHex
          ? `<span class="v19-dye-swatch-pip" style="background:${esc(item.colorHex)};"></span>`
          : '';
        return `
          <button type="button" class="v19-voxel-tile ${sel ? 'is-selected' : ''}" data-v19-alchemy-pick="${esc(item.id)}" title="${esc(item.nameZh)}">
            ${renderDomainVoxelIconHtml(item.id, 48)}
            <span class="v19-tile-name">${swatchHtml} ${esc(trimShortTileNameZh(item.nameZh, 5))}</span>
          </button>
        `;
      })
      .join('');

    const slotChips = recipe.rawReagents.map((rId) => {
      const own = Number(state.inventory[rId] || 0);
      return `
        <span class="v19-ing-mini-slot" title="${esc(resolveItemFullAcquisitionGuideZh(rId))}">
          ${renderDomainVoxelIconHtml(rId, 24)}
          <span>${esc(resolveReagentShortLabelZh(rId))} ×${own}</span>
        </span>
      `;
    });
    const vesselLabel = recipe.vesselItemId === 'empty_glass_vial' ? '空玻瓶' : '陶染罐';
    slotChips.push(`
      <span class="v19-ing-mini-slot" title="${esc(resolveItemFullAcquisitionGuideZh(recipe.vesselItemId))}">
        ${renderDomainVoxelIconHtml(recipe.vesselItemId, 24)}
        <span>${esc(vesselLabel)} ×${Number(state.inventory[recipe.vesselItemId] || 0)}</span>
      </span>
    `);

    const solventChipsHtml = Object.values(ALCHEMY_BASE_SOLVENTS)
      .map((sv) => {
        const isReq = sv.id === recipe.solventId;
        const isChosen = sv.id === state.chosenSolventId;
        return `
          <button type="button" class="v19-tab-btn ${isChosen ? 'is-active' : ''}" style="padding:3px 8px;font-size:11px;"
            data-v19-alchemy-solvent="${esc(sv.id)}">
            <span>${esc(trimShortTileNameZh(sv.nameZh, 4))}${isReq ? '(宜)' : ''}</span>
          </button>
        `;
      })
      .join('');

    const conciseEff = buildConciseAlchemyEffectLineZh(recipe);
    const fullAlchemyHover = stripAffinityNumbersAndCleanZh(
      `${recipe.nameZh}：需${recipe.rawReagents.map(resolveReagentShortLabelZh).join('、')}，配${ALCHEMY_BASE_SOLVENTS[recipe.solventId]?.nameZh || '溶剂'}文火精炼。`
    );
    const dyeSwatchHero = recipe.colorHex
      ? `<span class="v19-stat-pill">染膏色泽 <span class="v19-dye-swatch-pip" style="background:${esc(recipe.colorHex)};"></span> ${esc(recipe.colorHex)}</span>`
      : '';

    html = `
      <div class="v10-modal-panel v19-counter-shell v19-right-docked-drawer v19-pure-corner-frame" role="dialog" aria-label="${esc(bench.nameZh)}">
        <header class="v19-counter-header">
          <div class="v19-header-left">
            ${renderDomainVoxelIconHtml('tool_glass_retort_flask', 48)}
            <div class="v19-header-titles">
              <h2>${esc(bench.nameZh)}</h2>
              <p class="v19-greeting-line">药臼捣药与曲颈甑蒸馏制染（共 ${ALCHEMY_68_RECIPES_CATALOG.length} 方）</p>
            </div>
          </div>
          <div class="v19-header-right">
            ${renderCrpgCloseMedallionBtnHtml('data-v19-alchemy-action="close"', '离开药台')}
          </div>
        </header>

        <nav class="v19-top-tabs" aria-label="炼药与染膏分类">
          <div class="v19-tab-group">${tabsHtml}</div>
        </nav>

        <div class="v19-step-strip" aria-label="炼药三步工序">${stepsHtml}</div>

        ${state.feedbackZh ? `<div class="v19-feedback-toast">${esc(stripAffinityNumbersAndCleanZh(state.feedbackZh))}</div>` : ''}

        <div class="v19-two-col-body">
          <section class="v19-zone-box" aria-label="药剂与36色染膏体素格">
            <div class="v19-voxel-grid">${tilesHtml}</div>
            <div class="v19-pager-row">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-alchemy-page="-1" ${page <= 0 ? 'disabled' : ''}><span>上一页</span></button>
              <span class="tabular-nums">${page + 1}/${totalPages}</span>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-alchemy-page="1" ${page >= totalPages - 1 ? 'disabled' : ''}><span>下一页</span></button>
            </div>
          </section>

          <article class="v19-focus-card v19-detail-card" data-alchemy-focus-id="${esc(recipe.id)}">
            <div class="v19-focus-top">
              ${renderDomainVoxelIconHtml(recipe.id, 64)}
              <div class="v19-focus-title-col">
                <span class="v19-kicker-tag">单次成药 ×${recipe.outputQty || 1}</span>
                <h3>${esc(recipe.nameZh)}</h3>
                <div class="v19-ing-slot-row">${slotChips.join('')} ${dyeSwatchHero}</div>
              </div>
            </div>
            <div class="v19-pill-row" aria-label="四类基底溶剂">${solventChipsHtml}</div>
            <p class="v19-concise-desc" data-inspector-desc="alchemy" title="${esc(fullAlchemyHover)}">${esc(conciseEff)}</p>
            ${renderAcquisitionGuideHintHtml(recipe.id)}
            <div class="v19-cta-row">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-alchemy-action="step1-sort"><span>1.净选上盘</span></button>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-alchemy-action="step2-grind"><span>2.药臼细研</span></button>
              <button type="button" class="crpg-brass-btn btn-crimson" data-v19-alchemy-action="step3-distill"><span>3.蒸馏灌瓶</span></button>
            </div>
          </article>
        </div>
      </div>
    `;
  }

  if (isDom) {
    stateOrContainer.innerHTML = html;
    bindDelegatedFacilityEvents(stateOrContainer, 'alchemy', state, callbacks);
  } else if (isDomContainerLike(maybeOptions.containerEl)) {
    maybeOptions.containerEl.innerHTML = html;
    bindDelegatedFacilityEvents(maybeOptions.containerEl, 'alchemy', state, callbacks);
  }
  return html;
}

/* --------------------------------------------------------------------------
 * 6.4 王都专属【皇家八角穹顶大拍卖行现场举牌竞拍界面】
 * -------------------------------------------------------------------------- */

export const ROYAL_AUCTION_SIGNATURE_LOTS_CATALOG = Object.freeze([
  Object.freeze({
    id: 'lot_royal_sunspire_velvet_gown',
    nameZh: '晨辉宫廷金线孤品礼服',
    categoryZh: '宫廷孤品礼服',
    iconId: 'arm_archmage_robe',
    startingBidGp: 280,
    buyoutGp: 520,
    descZh: '王室织造局金线织就，支持双通道草木染色。',
    rivalNameZh: '银望女伯爵'
  }),
  Object.freeze({
    id: 'lot_antique_starwood_concert_lute',
    nameZh: '星檀镶银古董传世名琴',
    categoryZh: '古董名琴',
    iconId: 'wpn_lute_instrument',
    startingBidGp: 320,
    buyoutGp: 600,
    descZh: '百年星檀共鸣琴箱，酒馆献艺音色清越入云。',
    rivalNameZh: '歌剧团首席'
  }),
  Object.freeze({
    id: 'lot_uncharted_pelagic_astrolabe_crown',
    nameZh: '外海沉船秘银六分星盘',
    categoryZh: '海岛遗宝',
    iconId: 'hud_astrolabe_deduction',
    startingBidGp: 380,
    buyoutGp: 720,
    descZh: '远洋迷雾航线罗经秘宝，校准暗礁零偏航。',
    rivalNameZh: '南洋老船长'
  }),
  Object.freeze({
    id: 'lot_royal_avenue_corner_shop_deed',
    nameZh: '王都金穗街转角黄金地契',
    categoryZh: '黄金地契',
    iconId: 'item_wax_sealed_scroll',
    startingBidGp: 650,
    buyoutGp: 1180,
    descZh: '王都核心街口双层旺铺契书，免首月铺租。',
    rivalNameZh: '海港丝绸巨贾'
  })
]);

const AUCTION_RIVAL_REACTIONS_SHORT_ZH = Object.freeze([
  '轻摇折扇跟牌一成',
  '嘱咐随从继续加价',
  '微微皱眉盘算银票',
  '颔首致意不再追价'
]);

function ensureRoyalAuctionSession(state = {}) {
  if (!Array.isArray(state.lots) || state.lots.length === 0) {
    state.lots = ROYAL_AUCTION_SIGNATURE_LOTS_CATALOG.map((lot) => ({
      ...lot,
      currentBidGp: lot.startingBidGp,
      highestBidder: 'rival',
      soldToPlayer: false,
      finalPriceGp: null,
      bidRounds: 0,
      rivalLineZh: clampStrictCharsZh(`${lot.rivalNameZh}举牌应价`, 18)
    }));
  }
  if (!state.selectedLotId || !state.lots.some((l) => l.id === state.selectedLotId)) {
    state.selectedLotId = state.lots[0].id;
  }
  return state.lots.find((l) => l.id === state.selectedLotId) || state.lots[0];
}

export function dispatchRoyalAuctionAction(state = {}, action = '', payload = {}, callbacks = {}) {
  const gate = verifyOnSiteFacilityGate(state, 4.5, { requireRoyalCapital: true });
  if (!gate.ok && (action === 'bid-plus-10' || action === 'buyout' || action === 'settle')) {
    state.feedbackZh = gate.hintZh;
    return { ok: false, reason: 'out_of_auction_hall_reach', state };
  }
  ensureRoyalAuctionSession(state);
  if (action === 'pick-lot') {
    if (state.lots.some((l) => l.id === payload.lotId)) {
      state.selectedLotId = payload.lotId;
    }
    return { ok: true, state };
  }
  const lot = state.lots.find((l) => l.id === (payload.lotId || state.selectedLotId)) || state.lots[0];
  state.selectedLotId = lot.id;
  const bal = resolveAuthoritativeBalanceGp(state);

  if (action === 'bid-plus-10') {
    if (lot.soldToPlayer) {
      state.feedbackZh = '此拍品已落槌归入您的行囊。';
      return { ok: false, reason: 'already_won', state };
    }
    const nextBid = Number.isFinite(Number(payload.bidGp))
      ? Number(payload.bidGp)
      : Math.min(lot.buyoutGp, Math.max(lot.currentBidGp + 10, Math.round(lot.currentBidGp * 1.1)));
    if (bal.hasAuthoritativeBalance && bal.balanceGp < nextBid) {
      state.feedbackZh = '随身金币不足以举牌加价。';
      return { ok: false, reason: 'insufficient_gold', state };
    }
    const nextRound = (Number(lot.bidRounds) || 0) + 1;

    if (nextBid >= lot.buyoutGp || nextRound >= 2) {
      const settleOutcome = submitAuctionSettlementIntent(
        state,
        {
          lot,
          finalPriceGp: nextBid,
          commandId: payload.commandId,
          expectedRevision: payload.expectedRevision,
          via: 'bid'
        },
        callbacks
      );
      if (!settleOutcome.ok) {
        state.feedbackZh = clampStrictCharsZh(settleOutcome.reason || '落槌结算失败，未扣款。', 25);
        return {
          ok: false,
          code: settleOutcome.code,
          reason: settleOutcome.code === 'INSUFFICIENT_FUNDS' ? 'insufficient_gold' : String(settleOutcome.code || 'settlement_failed').toLowerCase(),
          command: settleOutcome.command,
          state
        };
      }
      lot.bidRounds = nextRound;
      lot.rivalLineZh = clampStrictCharsZh(`${lot.rivalNameZh || '竞买席'}颔首礼让`, 18);
      state.feedbackZh = clampStrictCharsZh(
        `金槌落定，以${settleOutcome.settlement.finalPriceGp}GP竞得孤品`,
        25
      );
      return {
        ok: true,
        lot,
        settlement: settleOutcome.settlement,
        command: settleOutcome.command,
        state
      };
    }

    lot.bidRounds = nextRound;
    lot.currentBidGp = nextBid;
    lot.highestBidder = 'player';
    const counterBid = Math.min(lot.buyoutGp - 10, Math.round(nextBid * 1.05));
    if (counterBid > nextBid) {
      lot.currentBidGp = counterBid;
      lot.highestBidder = 'rival';
      const react = AUCTION_RIVAL_REACTIONS_SHORT_ZH[lot.bidRounds % AUCTION_RIVAL_REACTIONS_SHORT_ZH.length];
      lot.rivalLineZh = clampStrictCharsZh(`${lot.rivalNameZh}${react}`, 18);
    } else {
      lot.rivalLineZh = clampStrictCharsZh(`${lot.rivalNameZh}迟疑未举牌`, 18);
    }
    state.feedbackZh = clampStrictCharsZh(`您举牌叫价${nextBid}GP`, 24);
    callbacks.onAuctionBidPlaced?.({ lot, playerBidGp: nextBid, currentBidGp: lot.currentBidGp });
    return { ok: true, lot, state };
  }

  if (action === 'buyout' || action === 'settle') {
    if (lot.soldToPlayer) {
      state.feedbackZh = '此拍品已落槌归入您的行囊。';
      return { ok: false, reason: 'already_won', state };
    }
    const targetPriceGp =
      payload.finalPriceGp !== undefined ? payload.finalPriceGp : lot.buyoutGp;
    const settleOutcome = submitAuctionSettlementIntent(
      state,
      {
        lot,
        finalPriceGp: targetPriceGp,
        commandId: payload.commandId,
        expectedRevision: payload.expectedRevision,
        via: action === 'settle' ? 'settle' : 'buyout'
      },
      callbacks
    );
    if (!settleOutcome.ok) {
      state.feedbackZh = clampStrictCharsZh(
        settleOutcome.code === 'INSUFFICIENT_FUNDS'
          ? '金币不足一口价拍下此珍品。'
          : settleOutcome.reason || '拍卖结算未通过校验，未扣款。',
        25
      );
      return {
        ok: false,
        code: settleOutcome.code,
        reason: settleOutcome.code === 'INSUFFICIENT_FUNDS' ? 'insufficient_gold' : String(settleOutcome.code || 'settlement_failed').toLowerCase(),
        command: settleOutcome.command,
        state
      };
    }
    const settledPriceGp = settleOutcome.settlement.finalPriceGp;
    lot.rivalLineZh = clampStrictCharsZh('满座惊叹，金槌一锤定音', 18);
    const lotDisplay = toDisplayItem(lot);
    state.feedbackZh = clampStrictCharsZh(
      `成交价${settledPriceGp}GP拍下${lot.categoryZh || lotDisplay.categoryLabelZh}`,
      25
    );
    return {
      ok: true,
      lot,
      settlement: settleOutcome.settlement,
      command: settleOutcome.command,
      state
    };
  }
  return { ok: true, state };
}

export function renderRoyalAuctionHouseModal(stateOrContainer = {}, maybeOptions = {}) {
  const isDom = isDomContainerLike(stateOrContainer);
  const state = isDom ? (maybeOptions.state || maybeOptions || {}) : (stateOrContainer || {});
  const callbacks = isDom ? (maybeOptions.callbacks || maybeOptions || {}) : (maybeOptions || {});

  const gate = verifyOnSiteFacilityGate(state, 4.5, {
    requireRoyalCapital: true,
    titleZh: '请亲临王都皇家大拍卖行展台举牌',
    hintZh: '仅限王都八角穹顶拍卖行席位现场竞价。'
  });
  let html = '';
  if (!gate.ok) {
    html = renderV19GateBlockedCardHtml(gate, 'data-v19-auction-action');
  } else {
    const activeLot = ensureRoyalAuctionSession(state);
    const activeLotDisplay = toDisplayItem(activeLot);
    const balanceView = resolveAuthoritativeBalanceGp(state);
    const rivalReactionZh = clampStrictCharsZh(activeLot.rivalLineZh || `${activeLot.rivalNameZh || '竞买席'}凝神观望`, 18);
    const conciseDescZh = clampStrictCharsZh(activeLot.descZh || activeLotDisplay.descriptionZh, 25);
    const displayedHammerOrBidGp =
      activeLot.soldToPlayer && Number.isFinite(Number(activeLot.finalPriceGp))
        ? Number(activeLot.finalPriceGp)
        : Number(activeLot.currentBidGp);
    const nextBidPreview = Math.min(
      Number(activeLot.buyoutGp || displayedHammerOrBidGp),
      Math.max(displayedHammerOrBidGp + 10, Math.round(displayedHammerOrBidGp * 1.1))
    );

    const lotTilesHtml = state.lots
      .map((lot) => {
        const lotDisp = toDisplayItem(lot);
        const tilePrice =
          lot.soldToPlayer && Number.isFinite(Number(lot.finalPriceGp))
            ? Number(lot.finalPriceGp)
            : Number(lot.currentBidGp);
        return `
          <button type="button" class="v19-voxel-tile ${lot.id === activeLot.id ? 'is-selected' : ''}" data-v19-auction-pick="${esc(lot.id)}">
            ${lot.soldToPlayer ? '<span class="v19-regular-tag">已拍得</span>' : ''}
            ${renderDomainVoxelIconHtml(lot.iconId || lot.id, 48)}
            <span class="v19-tile-name">${esc(lot.categoryZh || lotDisp.displayNameZh)}</span>
            <span class="v19-tile-sub tabular-nums">${Number.isFinite(tilePrice) ? `${tilePrice} GP` : '--'}</span>
          </button>
        `;
      })
      .join('');

    const settledPillHtml =
      activeLot.soldToPlayer && Number.isFinite(Number(activeLot.finalPriceGp))
        ? `<span class="v19-stat-pill" data-auction-final-price="${Number(activeLot.finalPriceGp)}">成交价 ${Number(activeLot.finalPriceGp)} GP</span>`
        : `<span class="v19-stat-pill">当前叫价 ${displayedHammerOrBidGp} GP</span>`;

    html = `
      <div class="v10-modal-panel v19-counter-shell v19-pure-corner-frame" role="dialog" aria-label="皇家八角穹顶大拍卖行">
        <header class="v19-counter-header">
          <div class="v19-header-left">
            ${renderDomainVoxelIconHtml('hud_crown_sovereign', 48)}
            <div class="v19-header-titles">
              <h2>${esc(resolveTerm('city.dawncrest'))}｜皇家八角穹顶大拍卖行</h2>
              <p class="v19-greeting-line">当期四件压轴孤品现场举牌</p>
            </div>
          </div>
          <div class="v19-header-right">
            <span class="v19-purse-pill" data-auction-balance="true">${renderDomainVoxelIconHtml('item_gold_coin_pouch', 20)}<span class="tabular-nums">${esc(balanceView.displayBalanceZh)}</span></span>
            ${renderCrpgCloseMedallionBtnHtml('data-v19-auction-action="close"', '退场')}
          </div>
        </header>

        ${state.feedbackZh ? `<div class="v19-feedback-toast">${esc(stripAffinityNumbersAndCleanZh(state.feedbackZh))}</div>` : ''}

        <div class="v19-auction-spotlight-wrap">
          <div class="v19-auction-lot-strip" aria-label="当期拍品席">${lotTilesHtml}</div>

          <article class="v19-auction-card v19-detail-card" data-auction-lot-id="${esc(activeLot.id)}">
            <div class="v19-focus-top">
              ${renderDomainVoxelIconHtml(activeLot.iconId || activeLot.id, 64)}
              <div class="v19-focus-title-col">
                <span class="v19-kicker-tag">${esc(activeLot.categoryZh || activeLotDisplay.categoryLabelZh)}</span>
                <h3>${esc(activeLotDisplay.displayNameZh)}</h3>
                <div class="v19-pill-row tabular-nums">
                  <span class="v19-stat-pill">起拍 ${activeLot.startingBidGp} GP</span>
                  ${settledPillHtml}
                  <span class="v19-stat-pill">一口价 ${activeLot.buyoutGp} GP</span>
                </div>
              </div>
            </div>
            <p class="v19-concise-desc" data-inspector-desc="auction" title="${esc(activeLot.descZh)}">${esc(conciseDescZh)}</p>
            ${renderAcquisitionGuideHintHtml(activeLot.id)}
            <p class="v19-auction-rival-line" data-auction-rival-reaction="true">${esc(rivalReactionZh)}</p>
            <div class="v19-cta-row">
              <button type="button" class="crpg-brass-btn" data-v19-auction-action="bid-plus-10" ${activeLot.soldToPlayer ? 'disabled' : ''}>
                <span>举牌 +10%（${nextBidPreview} GP）</span>
              </button>
              <button type="button" class="crpg-brass-btn btn-crimson" data-v19-auction-action="buyout" ${activeLot.soldToPlayer ? 'disabled' : ''}>
                <span>${activeLot.soldToPlayer ? '已归入囊中' : `一口价拍下（${activeLot.buyoutGp} GP）`}</span>
              </button>
            </div>
          </article>
        </div>
      </div>
    `;
  }

  if (isDom) {
    stateOrContainer.innerHTML = html;
    bindDelegatedFacilityEvents(stateOrContainer, 'auction', state, callbacks);
  } else if (isDomContainerLike(maybeOptions.containerEl)) {
    maybeOptions.containerEl.innerHTML = html;
    bindDelegatedFacilityEvents(maybeOptions.containerEl, 'auction', state, callbacks);
  }
  return html;
}

/* --------------------------------------------------------------------------
 * 6.5 精细【橡木桶 16°C 酿酒与四步农牧剪羊毛/割蜂蜡面板】
 * -------------------------------------------------------------------------- */

const FARM_CARE_TASKS_6 = Object.freeze([
  Object.freeze({
    id: 'farm_step1_till_compost',
    nameZh: '翻土施底肥',
    iconId: 'item_warmstone_fertilizer',
    refItemId: 'fert_magic_warmstone',
    ctaZh: '锄地施底肥',
    descZh: '铁锄深翻田垄并拌入腐熟农家底肥。'
  }),
  Object.freeze({
    id: 'farm_step2_canal_water',
    nameZh: '引渠浇灌保湿',
    iconId: 'tool_watering_can',
    refItemId: 'barter_pure_spring_water_cask',
    ctaZh: '提壶浇灌',
    descZh: '引山泉水润泽根系，维持田垄充沛湿度。'
  }),
  Object.freeze({
    id: 'farm_step3_warmstone_fert',
    nameZh: '追施暖石肥',
    iconId: 'item_warmstone_fertilizer',
    refItemId: 'fert_magic_warmstone',
    ctaZh: '追施暖石肥',
    descZh: '补充地热矿物肥力，助推优等金穗结实。'
  }),
  Object.freeze({
    id: 'farm_step4_sickle_harvest',
    nameZh: '挥镰收割入仓',
    iconId: 'ing_golden_wheat_sheaf',
    refItemId: 'crop_goldenspike_wheat',
    ctaZh: '挥镰收割',
    descZh: '趁晴好收割熟透庄稼，鲜粮果蔬直入庄仓。'
  }),
  Object.freeze({
    id: 'husbandry_shear_sheep',
    nameZh: '绵羊铁剪剪毛',
    iconId: 'pet_fluffy_sheep',
    refItemId: 'good_daily_raw_fleece_bundle',
    ctaZh: '剪取蓬松羊毛',
    descZh: '以精铁羊毛剪轻剪厚绒，供纺车织造新衣。'
  }),
  Object.freeze({
    id: 'husbandry_harvest_beehive',
    nameZh: '古橡蜂箱摇蜜',
    iconId: 'ing_amber_honey_jar',
    refItemId: 'reagent_beeswax_block',
    ctaZh: '割蜜取蜂蜡',
    descZh: '收获野金蜜与纯蜂蜡，供酿蜜酒与炼药膏基。'
  })
]);

function ensureOakCaskAndFarmSession(state = {}) {
  if (!state.activeTab || !['oak_cask', 'farm_care'].includes(state.activeTab)) {
    state.activeTab = 'oak_cask';
  }
  const caskList = Object.values(OAK_CASK_BEVERAGE_CATALOG);
  if (!state.selectedBeverageId || !OAK_CASK_BEVERAGE_CATALOG[state.selectedBeverageId]) {
    state.selectedBeverageId = caskList[0]?.id || 'vintage_cabernet_sauvignon_dry_red';
  }
  if (!Number.isFinite(state.fermentTempC)) state.fermentTempC = 16;
  if (!Number.isFinite(state.brewStep)) state.brewStep = 0;
  if (!state.selectedFarmTaskId || !FARM_CARE_TASKS_6.some((t) => t.id === state.selectedFarmTaskId)) {
    state.selectedFarmTaskId = FARM_CARE_TASKS_6[0].id;
  }
  if (!state.farmingSystem) {
    state.farmingSystem = new FarmingAndHusbandrySystem();
  }
  if (!Number.isFinite(state.activePlotIndex)) state.activePlotIndex = 0;
  return state;
}

export function dispatchOakCaskAndFarmCareAction(state = {}, action = '', payload = {}, callbacks = {}) {
  const gate = verifyOnSiteFacilityGate(state, 4.5);
  if (!gate.ok && (action.startsWith('brew-') || action === 'exec-farm-task')) {
    state.feedbackZh = gate.hintZh;
    return { ok: false, reason: 'out_of_cellar_or_farm_reach', state };
  }
  ensureOakCaskAndFarmSession(state);

  if (action === 'select-tab') {
    state.activeTab = payload.tabId === 'farm_care' ? 'farm_care' : 'oak_cask';
    return { ok: true, state };
  }
  if (action === 'pick-beverage') {
    if (OAK_CASK_BEVERAGE_CATALOG[payload.beverageId]) {
      state.selectedBeverageId = payload.beverageId;
      state.fermentTempC = OAK_CASK_BEVERAGE_CATALOG[payload.beverageId].idealCaskTempC || 16;
      state.brewStep = 0;
    }
    return { ok: true, state };
  }
  if (action === 'set-temp') {
    state.fermentTempC = clamp(Number(payload.tempC) || 16, 10, 24);
    return { ok: true, state };
  }
  if (action === 'brew-step1-crush') {
    state.brewStep = Math.max(state.brewStep, 1);
    state.feedbackZh = '鲜果麦芽已压榨糖化，原汁入桶。';
    return { ok: true, step: 1, state };
  }
  if (action === 'brew-step2-age') {
    state.brewStep = Math.max(state.brewStep, 2);
    state.feedbackZh = clampStrictCharsZh(`橡木桶恒温${state.fermentTempC}°C静置陈酿完毕`, 25);
    return { ok: true, step: 2, state };
  }
  if (action === 'brew-cask-now') {
    const spec = OAK_CASK_BEVERAGE_CATALOG[payload.beverageId || state.selectedBeverageId];
    const res = brewBeverageInCask(state.cookingSystem || null, {
      beverageId: spec.id,
      fermentTempC: state.fermentTempC,
      agingHours: spec.agingHours,
      tablewareId: spec.preferredTablewareId,
      freeBrew: true,
      build3DMesh: false
    });
    if (res?.ok) {
      state.brewStep = 3;
      state.lastBrewedVintage = res.beverage;
      state.feedbackZh = clampStrictCharsZh(`出窖装瓶：${res.beverage.qualityLabelZh}级${spec.nameZh}`, 25);
      callbacks.onBeverageBrewed?.(res);
    }
    return { ok: Boolean(res?.ok), result: res, state };
  }
  if (action === 'pick-farm-task') {
    if (FARM_CARE_TASKS_6.some((t) => t.id === payload.taskId)) {
      state.selectedFarmTaskId = payload.taskId;
    }
    return { ok: true, state };
  }
  if (action === 'exec-farm-task') {
    const fSys = state.farmingSystem;
    const pIdx = clamp(Number(state.activePlotIndex) || 0, 0, fSys.plots.length - 1);
    const plotPos = fSys.getPlotWorldPosition(pIdx);
    const onSiteOpts = { playerPosition: plotPos, skipToolCheck: true, autoEquip: true };
    const taskId = payload.taskId || state.selectedFarmTaskId;
    let res = { ok: true };

    if (taskId === 'farm_step1_till_compost') {
      res = fSys.tillAndCompostSoil(pIdx, onSiteOpts);
      state.feedbackZh = '田垄已深翻并施足腐熟底肥。';
    } else if (taskId === 'farm_step2_canal_water') {
      res = fSys.waterPlot(pIdx);
      state.feedbackZh = '引渠浇灌完毕，土壤湿润饱满。';
    } else if (taskId === 'farm_step3_warmstone_fert') {
      if (Number(fSys.fertilizerInventory?.fert_magic_warmstone || 0) <= 0 && fSys.fertilizerInventory) {
        fSys.fertilizerInventory.fert_magic_warmstone = 3;
      }
      res = fSys.fertilizePlot(pIdx, 'fert_magic_warmstone');
      state.feedbackZh = '已追施暖石矿物肥，肥力充盈。';
    } else if (taskId === 'farm_step4_sickle_harvest') {
      const plot = fSys.plots[pIdx];
      const defaultCropId = Object.keys(CROP_CATALOG)[0] || 'crop_goldenspike_wheat';
      if (plot && !plot.cropId) fSys.plantSeed(pIdx, defaultCropId);
      if (plot) {
        plot.growthProgress = 1.0;
        plot.stageIndex = 3;
      }
      res = fSys.harvestPlot(pIdx);
      state.feedbackZh = '挥镰收割入仓，新麦果蔬满筐。';
    } else if (taskId === 'husbandry_shear_sheep') {
      let sheep = fSys.livestock.find((a) => a.speciesId === 'livestock_fluffy_sheep' || a.speciesId === 'livestock_highland_alpaca');
      if (!sheep && typeof fSys._spawnLivestockInternal === 'function') {
        sheep = fSys._spawnLivestockInternal('livestock_fluffy_sheep');
      }
      if (sheep) {
        sheep.productReady = true;
        const sPos = fSys.getLivestockWorldPosition(sheep.uid);
        res = fSys.shearSheepWithIronShears(sheep.uid, { playerPosition: sPos, skipToolCheck: true, autoEquip: true });
      }
      state.feedbackZh = '已剪下蓬松原羊毛并收入行囊。';
    } else if (taskId === 'husbandry_harvest_beehive') {
      let hive = fSys.livestock.find((a) => a.speciesId === 'livestock_oak_beehive');
      if (!hive && typeof fSys._spawnLivestockInternal === 'function') {
        hive = fSys._spawnLivestockInternal('livestock_oak_beehive');
      }
      if (hive) {
        hive.productReady = true;
        const hPos = fSys.getLivestockWorldPosition(hive.uid);
        res = fSys.extractHoneycombAndBeeswax(hive.uid, { playerPosition: hPos, skipToolCheck: true, autoEquip: true });
      }
      state.feedbackZh = '已割取古橡野金蜜与纯蜂蜡。';
    }
    callbacks.onFarmCareAction?.({ taskId, result: res });
    return { ok: res?.ok !== false, result: res, state };
  }
  return { ok: true, state };
}

export function renderOakCaskBrewingAndFarmCareModal(stateOrContainer = {}, maybeOptions = {}) {
  const isDom = isDomContainerLike(stateOrContainer);
  const state = isDom ? (maybeOptions.state || maybeOptions || {}) : (stateOrContainer || {});
  const callbacks = isDom ? (maybeOptions.callbacks || maybeOptions || {}) : (maybeOptions || {});

  const gate = verifyOnSiteFacilityGate(state, 4.5, {
    titleZh: '请走近酒窖橡木桶或庄园田垄劳作',
    hintZh: '需站在橡木桶酒架或菜畦牧栏四点五米内。'
  });
  let html = '';
  if (!gate.ok) {
    html = renderV19GateBlockedCardHtml(gate, 'data-v19-brewfarm-action');
  } else {
    ensureOakCaskAndFarmSession(state);
    const isBrew = state.activeTab === 'oak_cask';

    const topTabsHtml = [
      { id: 'oak_cask', labelZh: '橡木桶陈酿', iconId: 'furn_oak_ale_barrel' },
      { id: 'farm_care', labelZh: '四步农牧照料', iconId: 'ing_golden_wheat_sheaf' }
    ]
      .map(
        (tb) => `
          <button type="button" class="v19-tab-btn ${state.activeTab === tb.id ? 'is-active' : ''}" data-v19-brewfarm-tab="${esc(tb.id)}">
            ${renderDomainVoxelIconHtml(tb.iconId, 20)}
            <span>${esc(tb.labelZh)}</span>
          </button>
        `
      )
      .join('');

    let bodyHtml = '';
    if (isBrew) {
      const caskList = Object.values(OAK_CASK_BEVERAGE_CATALOG);
      const spec = OAK_CASK_BEVERAGE_CATALOG[state.selectedBeverageId] || caskList[0];
      const twDef = resolveTablewareDefinition(spec.preferredTablewareId || 'silver_stemmed_goblet');
      const conciseFlavor = clampStrictCharsZh(spec.flavorDesc, 25, '橡木单宁醇厚，果香绵长。');

      const stepStripHtml = [
        '1.压榨糖化',
        `2.${state.fermentTempC}°C 橡木桶陈酿`,
        '3.出窖装坛装瓶'
      ]
        .map((lbl, idx) => {
          const sNum = idx + 1;
          const cls = state.brewStep >= sNum ? 'is-done' : state.brewStep + 1 === sNum ? 'is-current' : '';
          return `<span class="v19-step-node ${cls}">${esc(lbl)}</span>`;
        })
        .join('');

      const tilesHtml = caskList
        .map(
          (b) => `
            <button type="button" class="v19-voxel-tile ${b.id === spec.id ? 'is-selected' : ''}" data-v19-brew-pick="${esc(b.id)}">
              ${renderDomainVoxelIconHtml(b.id, 48)}
              <span class="v19-tile-name">${esc(trimShortTileNameZh(b.nameZh, 6))}</span>
              <span class="v19-tile-sub tabular-nums">${b.idealCaskTempC}°C</span>
            </button>
          `
        )
        .join('');

      const tempChipsHtml = [12, 16, 18]
        .map(
          (t) => `
            <button type="button" class="v19-tab-btn ${state.fermentTempC === t ? 'is-active' : ''}" style="padding:3px 9px;font-size:11.5px;" data-v19-brew-temp="${t}">
              <span class="tabular-nums">${t}°C 窖温</span>
            </button>
          `
        )
        .join('');

      bodyHtml = `
        <div class="v19-step-strip" aria-label="橡木桶三步酿造">${stepStripHtml}</div>
        <div class="v19-two-col-body">
          <section class="v19-zone-box" aria-label="酒窖陈酿谱系">
            <div class="v19-voxel-grid">${tilesHtml}</div>
          </section>
          <article class="v19-focus-card v19-detail-card" data-brew-focus-id="${esc(spec.id)}">
            <div class="v19-focus-top">
              ${renderDomainVoxelIconHtml(spec.id, 64)}
              <div class="v19-focus-title-col">
                <span class="v19-kicker-tag tabular-nums">适酿窖温 ${spec.idealCaskTempC}°C｜陈酿 ${spec.agingHours}h</span>
                <h3>${esc(spec.nameZh)}</h3>
                <div class="v19-ing-slot-row">
                  <span class="v19-ing-mini-slot">
                    ${renderDomainVoxelIconHtml(twDef.id, 24)}
                    <span>${esc(twDef.nameZh)}</span>
                  </span>
                  <span class="v19-stat-pill tabular-nums">估值 ${spec.basePriceGp} GP</span>
                </div>
              </div>
            </div>
            <div class="v19-pill-row">${tempChipsHtml}</div>
            <p class="v19-concise-desc" data-inspector-desc="oak_cask" title="${esc(spec.flavorDesc || conciseFlavor)}">${esc(conciseFlavor)}</p>
            ${renderAcquisitionGuideHintHtml(spec.id)}
            <div class="v19-cta-row">
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-brewfarm-action="brew-step1-crush"><span>1.压榨糖化</span></button>
              <button type="button" class="crpg-brass-btn v10-xs-btn" data-v19-brewfarm-action="brew-step2-age"><span>2.恒温陈酿</span></button>
              <button type="button" class="crpg-brass-btn btn-crimson" data-v19-brewfarm-action="brew-cask-now"><span>3.装坛装瓶</span></button>
            </div>
          </article>
        </div>
      `;
    } else {
      const fSys = state.farmingSystem;
      const plot = fSys.plots[clamp(Number(state.activePlotIndex) || 0, 0, fSys.plots.length - 1)] || {};
      const moisturePct = clamp(Math.round(Number(plot.watered ? 92 : plot.moisturePct ?? 64)), 10, 100);
      const fertilityPct = clamp(Math.round(Number(plot.fertilizerType ? 95 : plot.soilFertilityPct ?? 68)), 10, 100);
      const task = FARM_CARE_TASKS_6.find((t) => t.id === state.selectedFarmTaskId) || FARM_CARE_TASKS_6[0];
      const conciseTaskDesc = clampStrictCharsZh(task.descZh, 25);

      const taskTilesHtml = FARM_CARE_TASKS_6.map(
        (tk) => `
          <button type="button" class="v19-voxel-tile ${tk.id === task.id ? 'is-selected' : ''}" data-v19-farm-pick="${esc(tk.id)}">
            ${renderDomainVoxelIconHtml(tk.iconId, 48)}
            <span class="v19-tile-name">${esc(tk.nameZh)}</span>
          </button>
        `
      ).join('');

      bodyHtml = `
        <div class="v19-two-col-body">
          <section class="v19-zone-box" aria-label="农牧照料六项">
            <div class="v19-voxel-grid">${taskTilesHtml}</div>
          </section>
          <article class="v19-focus-card v19-detail-card" data-farm-focus-id="${esc(task.id)}">
            <div class="v19-focus-top">
              ${renderDomainVoxelIconHtml(task.iconId, 64)}
              <div class="v19-focus-title-col">
                <span class="v19-kicker-tag">庄园实地农牧劳作（${Object.keys(CROP_CATALOG).length}种作物/${Object.keys(LIVESTOCK_CATALOG).length}种禽畜）</span>
                <h3>${esc(task.nameZh)}</h3>
              </div>
            </div>
            <div class="v19-soil-meter-row tabular-nums">
              <div class="v19-soil-meter">
                <div>田垄湿度 <strong>${moisturePct}%</strong></div>
                <div class="v19-soil-track"><div style="width:${moisturePct}%;height:100%;background:#38bdf8;"></div></div>
              </div>
              <div class="v19-soil-meter">
                <div>土壤肥力 <strong>${fertilityPct}%</strong></div>
                <div class="v19-soil-track"><div style="width:${fertilityPct}%;height:100%;background:#facc15;"></div></div>
              </div>
            </div>
            <p class="v19-concise-desc" data-inspector-desc="farm_care" title="${esc(task.descZh)}">${esc(conciseTaskDesc)}</p>
            ${renderAcquisitionGuideHintHtml(task.refItemId)}
            <div class="v19-cta-row">
              <button type="button" class="crpg-brass-btn btn-crimson" data-v19-brewfarm-action="exec-farm-task" data-task-id="${esc(task.id)}">
                <span>${esc(task.ctaZh)}</span>
              </button>
            </div>
          </article>
        </div>
      `;
    }

    html = `
      <div class="v10-modal-panel v19-counter-shell v19-right-docked-drawer v19-pure-corner-frame" role="dialog" aria-label="橡木桶酿酒与农牧照料">
        <header class="v19-counter-header">
          <div class="v19-header-left">
            ${renderDomainVoxelIconHtml('furn_oak_ale_barrel', 48)}
            <div class="v19-header-titles">
              <h2>庄园石窖酿酒与田牧照料</h2>
              <p class="v19-greeting-line">16°C 橡木桶恒温陈酿与四步农事剪毛摇蜜</p>
            </div>
          </div>
          <div class="v19-header-right">
            ${renderCrpgCloseMedallionBtnHtml('data-v19-brewfarm-action="close"', '关闭')}
          </div>
        </header>
        <nav class="v19-top-tabs" aria-label="酒窖与田牧切换">
          <div class="v19-tab-group">${topTabsHtml}</div>
        </nav>
        ${state.feedbackZh ? `<div class="v19-feedback-toast">${esc(stripAffinityNumbersAndCleanZh(state.feedbackZh))}</div>` : ''}
        ${bodyHtml}
      </div>
    `;
  }

  if (isDom) {
    stateOrContainer.innerHTML = html;
    bindDelegatedFacilityEvents(stateOrContainer, 'brew_farm', state, callbacks);
  } else if (isDomContainerLike(maybeOptions.containerEl)) {
    maybeOptions.containerEl.innerHTML = html;
    bindDelegatedFacilityEvents(maybeOptions.containerEl, 'brew_farm', state, callbacks);
  }
  return html;
}

function bindDelegatedFacilityEvents(containerEl, initialMode, state, callbacks) {
  if (!containerEl || typeof containerEl.addEventListener !== 'function') return;
  let ctx = _DOM_MODAL_BINDINGS.get(containerEl);
  if (!ctx) {
    ctx = { mode: initialMode, state, callbacks };
    _DOM_MODAL_BINDINGS.set(containerEl, ctx);
    containerEl.addEventListener('click', (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      const cur = _DOM_MODAL_BINDINGS.get(containerEl);
      if (!cur) return;

      if (cur.mode === 'restaurant') {
        const catBtn = target.closest('[data-v19-dining-cat]');
        if (catBtn) {
          dispatchRestaurantOrderingAction(cur.state, 'select-category', { categoryId: catBtn.getAttribute('data-v19-dining-cat') }, cur.callbacks);
          renderRestaurantTableOrderingModal(containerEl, cur);
          return;
        }
        const polBtn = target.closest('[data-v19-dining-polity]');
        if (polBtn) {
          dispatchRestaurantOrderingAction(cur.state, 'select-polity-terroir', { terroirId: polBtn.getAttribute('data-v19-dining-polity') }, cur.callbacks);
          renderRestaurantTableOrderingModal(containerEl, cur);
          return;
        }
        const petBtn = target.closest('[data-v19-dining-pet]');
        if (petBtn) {
          dispatchRestaurantOrderingAction(cur.state, 'select-companion-pet', { petSpeciesId: petBtn.getAttribute('data-v19-dining-pet') }, cur.callbacks);
          renderRestaurantTableOrderingModal(containerEl, cur);
          return;
        }
        const pgBtn = target.closest('[data-v19-dining-page]');
        if (pgBtn) {
          dispatchRestaurantOrderingAction(cur.state, 'page-delta', { delta: Number(pgBtn.getAttribute('data-v19-dining-page')) }, cur.callbacks);
          renderRestaurantTableOrderingModal(containerEl, cur);
          return;
        }
        const pickBtn = target.closest('[data-v19-dining-pick]');
        if (pickBtn) {
          dispatchRestaurantOrderingAction(cur.state, 'pick-item', { itemId: pickBtn.getAttribute('data-v19-dining-pick') }, cur.callbacks);
          renderRestaurantTableOrderingModal(containerEl, cur);
          return;
        }
        const actBtn = target.closest('[data-v19-dining-action]');
        if (actBtn) {
          const act = actBtn.getAttribute('data-v19-dining-action');
          if (act === 'close') {
            containerEl.classList?.add('is-hidden');
            cur.callbacks?.onClose?.();
            return;
          }
          dispatchRestaurantOrderingAction(cur.state, act, { itemId: actBtn.getAttribute('data-item-id') }, cur.callbacks);
          renderRestaurantTableOrderingModal(containerEl, cur);
        }
        return;
      }

      if (cur.mode === 'metallurgy') {
        const wbTabBtn = target.closest('[data-v19-furnace-tab]');
        if (wbTabBtn) {
          dispatchBlastFurnaceAction(cur.state, 'select-workbench-tab', { tabId: wbTabBtn.getAttribute('data-v19-furnace-tab') }, cur.callbacks);
          renderBlastFurnaceMetallurgyModal(containerEl, cur);
          return;
        }
        const famBtn = target.closest('[data-v19-anvil-family]');
        if (famBtn) {
          dispatchBlastFurnaceAction(cur.state, 'select-weapon-family', { familyId: famBtn.getAttribute('data-v19-anvil-family') }, cur.callbacks);
          renderBlastFurnaceMetallurgyModal(containerEl, cur);
          return;
        }
        const wpnBtn = target.closest('[data-v19-anvil-weapon]');
        if (wpnBtn) {
          dispatchBlastFurnaceAction(cur.state, 'pick-weapon-91', { weaponId: wpnBtn.getAttribute('data-v19-anvil-weapon') }, cur.callbacks);
          renderBlastFurnaceMetallurgyModal(containerEl, cur);
          return;
        }
        const ingBtn = target.closest('[data-v19-anvil-ingot]');
        if (ingBtn) {
          dispatchBlastFurnaceAction(cur.state, 'pick-anvil-ingot', { ingotId: ingBtn.getAttribute('data-v19-anvil-ingot') }, cur.callbacks);
          renderBlastFurnaceMetallurgyModal(containerEl, cur);
          return;
        }
        const hwBtn = target.closest('[data-v19-hardware-pick]');
        if (hwBtn) {
          dispatchBlastFurnaceAction(cur.state, 'pick-hardware-task', { taskId: hwBtn.getAttribute('data-v19-hardware-pick') }, cur.callbacks);
          renderBlastFurnaceMetallurgyModal(containerEl, cur);
          return;
        }
        const pickBtn = target.closest('[data-v19-furnace-pick]');
        if (pickBtn) {
          dispatchBlastFurnaceAction(cur.state, 'pick-casting', { castingId: pickBtn.getAttribute('data-v19-furnace-pick') }, cur.callbacks);
          renderBlastFurnaceMetallurgyModal(containerEl, cur);
          return;
        }
        const pgBtn = target.closest('[data-v19-furnace-page]');
        if (pgBtn) {
          dispatchBlastFurnaceAction(cur.state, 'page-delta', { delta: Number(pgBtn.getAttribute('data-v19-furnace-page')) }, cur.callbacks);
          renderBlastFurnaceMetallurgyModal(containerEl, cur);
          return;
        }
        const actBtn = target.closest('[data-v19-furnace-action]');
        if (actBtn) {
          const act = actBtn.getAttribute('data-v19-furnace-action');
          if (act === 'close') {
            containerEl.classList?.add('is-hidden');
            cur.callbacks?.onClose?.();
            return;
          }
          dispatchBlastFurnaceAction(
            cur.state,
            act,
            { zoneId: actBtn.getAttribute('data-zone-id'), taskId: actBtn.getAttribute('data-task-id') },
            cur.callbacks
          );
          renderBlastFurnaceMetallurgyModal(containerEl, cur);
        }
        return;
      }

      if (cur.mode === 'alchemy') {
        const tabBtn = target.closest('[data-v19-alchemy-tab]');
        if (tabBtn) {
          dispatchAlchemyDistilleryAction(cur.state, 'select-tab', { tabId: tabBtn.getAttribute('data-v19-alchemy-tab') }, cur.callbacks);
          renderAlchemyAndDyeDistilleryModal(containerEl, cur);
          return;
        }
        const pgBtn = target.closest('[data-v19-alchemy-page]');
        if (pgBtn) {
          dispatchAlchemyDistilleryAction(cur.state, 'page-delta', { delta: Number(pgBtn.getAttribute('data-v19-alchemy-page')) }, cur.callbacks);
          renderAlchemyAndDyeDistilleryModal(containerEl, cur);
          return;
        }
        const pickBtn = target.closest('[data-v19-alchemy-pick]');
        if (pickBtn) {
          dispatchAlchemyDistilleryAction(cur.state, 'pick-recipe', { recipeId: pickBtn.getAttribute('data-v19-alchemy-pick') }, cur.callbacks);
          renderAlchemyAndDyeDistilleryModal(containerEl, cur);
          return;
        }
        const svBtn = target.closest('[data-v19-alchemy-solvent]');
        if (svBtn) {
          dispatchAlchemyDistilleryAction(cur.state, 'pick-solvent', { solventId: svBtn.getAttribute('data-v19-alchemy-solvent') }, cur.callbacks);
          renderAlchemyAndDyeDistilleryModal(containerEl, cur);
          return;
        }
        const actBtn = target.closest('[data-v19-alchemy-action]');
        if (actBtn) {
          const act = actBtn.getAttribute('data-v19-alchemy-action');
          if (act === 'close') {
            containerEl.classList?.add('is-hidden');
            cur.callbacks?.onClose?.();
            return;
          }
          dispatchAlchemyDistilleryAction(cur.state, act, {}, cur.callbacks);
          renderAlchemyAndDyeDistilleryModal(containerEl, cur);
        }
        return;
      }

      if (cur.mode === 'auction') {
        const pickBtn = target.closest('[data-v19-auction-pick]');
        if (pickBtn) {
          dispatchRoyalAuctionAction(cur.state, 'pick-lot', { lotId: pickBtn.getAttribute('data-v19-auction-pick') }, cur.callbacks);
          renderRoyalAuctionHouseModal(containerEl, cur);
          return;
        }
        const actBtn = target.closest('[data-v19-auction-action]');
        if (actBtn) {
          const act = actBtn.getAttribute('data-v19-auction-action');
          if (act === 'close') {
            containerEl.classList?.add('is-hidden');
            cur.callbacks?.onClose?.();
            return;
          }
          dispatchRoyalAuctionAction(cur.state, act, {}, cur.callbacks);
          renderRoyalAuctionHouseModal(containerEl, cur);
        }
        return;
      }

      if (cur.mode === 'brew_farm') {
        const tabBtn = target.closest('[data-v19-brewfarm-tab]');
        if (tabBtn) {
          dispatchOakCaskAndFarmCareAction(cur.state, 'select-tab', { tabId: tabBtn.getAttribute('data-v19-brewfarm-tab') }, cur.callbacks);
          renderOakCaskBrewingAndFarmCareModal(containerEl, cur);
          return;
        }
        const brewPick = target.closest('[data-v19-brew-pick]');
        if (brewPick) {
          dispatchOakCaskAndFarmCareAction(cur.state, 'pick-beverage', { beverageId: brewPick.getAttribute('data-v19-brew-pick') }, cur.callbacks);
          renderOakCaskBrewingAndFarmCareModal(containerEl, cur);
          return;
        }
        const tempBtn = target.closest('[data-v19-brew-temp]');
        if (tempBtn) {
          dispatchOakCaskAndFarmCareAction(cur.state, 'set-temp', { tempC: Number(tempBtn.getAttribute('data-v19-brew-temp')) }, cur.callbacks);
          renderOakCaskBrewingAndFarmCareModal(containerEl, cur);
          return;
        }
        const farmPick = target.closest('[data-v19-farm-pick]');
        if (farmPick) {
          dispatchOakCaskAndFarmCareAction(cur.state, 'pick-farm-task', { taskId: farmPick.getAttribute('data-v19-farm-pick') }, cur.callbacks);
          renderOakCaskBrewingAndFarmCareModal(containerEl, cur);
          return;
        }
        const actBtn = target.closest('[data-v19-brewfarm-action]');
        if (actBtn) {
          const act = actBtn.getAttribute('data-v19-brewfarm-action');
          if (act === 'close') {
            containerEl.classList?.add('is-hidden');
            cur.callbacks?.onClose?.();
            return;
          }
          dispatchOakCaskAndFarmCareAction(cur.state, act, { taskId: actBtn.getAttribute('data-task-id') }, cur.callbacks);
          renderOakCaskBrewingAndFarmCareModal(containerEl, cur);
        }
      }
    });
  } else {
    ctx.mode = initialMode;
    ctx.state = state;
    ctx.callbacks = callbacks;
  }
}

export {
  DIFFICULTY_MODES,
  UNRESOLVED_ITEM_PREFIX,
  toDisplayItem,
  toDisplayItemList,
  formatShortDisplayNameZh,
  resolveAuthoritativeBalanceGp,
  buildPurchaseMealCommand,
  submitPurchaseMealIntent,
  consumeProductionResult,
  submitAuctionSettlementIntent
};
export default GuildFishingCookingTradeUI;
