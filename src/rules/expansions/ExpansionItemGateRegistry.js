/**
 * @file src/rules/expansions/ExpansionItemGateRegistry.js
 * Authoritative Tier-2 Expansion & Unwired Static Item Gate Registry (contractVersion = 1).
 *
 * Enforces the V19 Item Reachability & Feature Tiering Iron Law:
 * - Tier 0 (Core) and Tier 1 (Life/Craft) items that possess real triggerable world entry points
 *   are UNGATED in default builds and must achieve L4 (Obtainable + Usable + Save-Roundtrip Verified).
 * - Tier 2 items (maritime, eightIslands, shopkeeping, auction, companions, instruments,
 *   floatingIslands, deepDungeon, multiplayer) are explicitly gated behind FeatureFlags and
 *   excluded from active core loot pools and active player compendiums while disabled.
 * - Legacy or supplemental items lacking any real triggerable gameplay entry point
 *   (hasLiveWorldTrigger === false) remain strictly gated even if feature flags are toggled,
 *   preventing false-green virtual reachability bindings.
 *
 * Hygiene: ZERO Unicode emojis, ZERO spaced middle dots (U+00B7).
 */

import {
  DEFAULT_FEATURE_FLAGS,
  FEATURE_TIERS,
  FeatureFlags,
} from '../../features/FeatureFlags.js';
import { CONTRACT_VERSION, validateTextHygiene } from '../../contracts/validators.js';

export const GATE_REASON_CODES = Object.freeze({
  UNGATED_CORE_OR_TIER1: 'UNGATED_CORE_OR_TIER1',
  FEATURE_FLAG_DISABLED: 'FEATURE_FLAG_DISABLED',
  UNWIRED_STATIC_SOURCE: 'UNWIRED_STATIC_SOURCE',
});

/**
 * 9 legacy V10 Runeforge materials (CombatMathAndAffixLootV10.js) whose supplemental
 * armory shop binding was never mounted on live V19 world counters or monster drop tables.
 */
export const UNWIRED_V10_RUNEFORGE_MATERIAL_IDS = Object.freeze([
  'part_ogre_marrow',
  'part_drake_gland',
  'part_wyvern_stinger',
  'part_wraith_ectoplasm',
  'part_golem_core',
  'ore_cold_iron_ingot',
  'ore_quicksilver_vial',
  'ore_starfall_shard',
  'ore_sanctified_silver',
]);

/**
 * 10 deep-labyrinth Isekai monster quench materials (WeaponBuildsAndSmithingSystem.js)
 * whose supplemental armory binding lacks a live surface world drop/counter trigger.
 */
export const UNWIRED_ISEKAI_QUENCH_MATERIAL_IDS = Object.freeze([
  'adamantite_wok_plate',
  'red_dragon_reverse_scale',
  'azure_slime_gel_membrane',
  'living_armor_amber_sinew',
  'cockatrice_mercury_gizzard',
  'dullahan_nether_spine',
  'mimic_hermit_carapace',
  'barometz_emerald_vine',
  'mandrake_soothing_bell_root',
  'orichalcum_star_ingot',
]);

export const DEDICATED_MARITIME_REPAIR_AND_CHARTER_IDS = Object.freeze([
  'white_ash_shipwright_timber_log',
  'ash_ship_timber_log',
  'waterproof_pine_resin_pitch',
  'hardware_bronze_ship_nails',
  'lateen_merchant_cutter',
  'twin_mast_armed_caravel',
  'coastal_wooden_skiff',
  'dwarven_steam_paddle_barge',
]);

export const DEDICATED_EIGHT_ISLANDS_NODE_HARVEST_IDS = Object.freeze([
  'maritime_brine_gilded_spice_chest',
  'salvaged_unidentified_pelagic_relic',
  'smuggler_aged_black_rum_keg',
  'maritime_volcanic_brimstone_crystal',
  'pelagic_albatross_wind_pinion',
  'elven_astral_silver_string_filament',
  'pelagic_cold_smoked_tuna_cask',
]);

export const DEDICATED_SHOPKEEPING_RENOVATION_IDS = Object.freeze([
  'oak_timber',
  'raw_timber_logs',
  'comm_waterwheel_oak_timber',
  'cut_ashlar_stone',
  'blue_grey_clay_tiles',
  'kiln_roof_tiles',
]);

export const DEDICATED_COMPANION_PET_ADOPTION_DEED_IDS = Object.freeze([
  'tabby_housecat',
  'pack_donkey',
  'mini_walking_shroom',
  'pastoral_hound',
]);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeText(raw, fallback = '') {
  if (typeof raw !== 'string') return fallback;
  return raw
    .replace(/\s\u00b7|\u00b7\s/g, ' - ')
    .replace(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/gu, '')
    .trim() || fallback;
}

const UNWIRED_V10_SET = new Set(UNWIRED_V10_RUNEFORGE_MATERIAL_IDS);
const UNWIRED_QUENCH_SET = new Set(UNWIRED_ISEKAI_QUENCH_MATERIAL_IDS);
const MARITIME_DEDICATED_SET = new Set(DEDICATED_MARITIME_REPAIR_AND_CHARTER_IDS);
const EIGHT_ISLANDS_DEDICATED_SET = new Set(DEDICATED_EIGHT_ISLANDS_NODE_HARVEST_IDS);
const SHOPKEEPING_RENOVATION_SET = new Set(DEDICATED_SHOPKEEPING_RENOVATION_IDS);
const COMPANION_DEED_SET = new Set(DEDICATED_COMPANION_PET_ADOPTION_DEED_IDS);

/**
 * Infers canonical gate specification for an item record or item ID.
 *
 * @param {object | string} itemOrId
 * @returns {{
 *   itemId: string,
 *   requiredFeatureId: string | null,
 *   tier: 0 | 1 | 2,
 *   hasLiveWorldTrigger: boolean,
 *   staticSourceNoteZh: string
 * }}
 */
export function inferIntrinsicExpansionGateSpec(itemOrId) {
  const isObj = isPlainObject(itemOrId);
  const itemId = isObj ? String(itemOrId.id || itemOrId.itemId || '').trim() : String(itemOrId || '').trim();
  const sub = isObj ? String(itemOrId.primarySubsystem || '').trim() : '';
  const dom = isObj ? String(itemOrId.domainCategory || itemOrId.category || '').trim() : '';
  const rawRef = isObj && isPlainObject(itemOrId.rawSourceRef) ? itemOrId.rawSourceRef : null;

  // 1. Unwired static supplemental / legacy entries (no live V19 world trigger)
  if (UNWIRED_V10_SET.has(itemId)) {
    return {
      itemId,
      requiredFeatureId: 'deepDungeon',
      tier: FEATURE_TIERS.EXPERIMENTAL,
      hasLiveWorldTrigger: false,
      staticSourceNoteZh: 'V10 旧版符文熔炉静态素材，当前正式地表世界无实体掉落或柜台触发源',
    };
  }
  if (UNWIRED_QUENCH_SET.has(itemId)) {
    return {
      itemId,
      requiredFeatureId: 'deepDungeon',
      tier: FEATURE_TIERS.EXPERIMENTAL,
      hasLiveWorldTrigger: false,
      staticSourceNoteZh: '深层迷宫异界魔物淬火专属素材，需深层地下城生态开放后方可实地获取',
    };
  }

  // 2. Eight-Islands Pelagic Archipelago (Tier 2: eightIslands)
  if (
    EIGHT_ISLANDS_DEDICATED_SET.has(itemId) ||
    (rawRef && isNonEmptyString(rawRef.islandId)) ||
    itemId.startsWith('tonewood_') ||
    itemId.includes('sea_wind_spruce') ||
    itemId.includes('pelagic_tonewood')
  ) {
    return {
      itemId,
      requiredFeatureId: 'eightIslands',
      tier: FEATURE_TIERS.EXPERIMENTAL,
      hasLiveWorldTrigger: true,
      staticSourceNoteZh: '外海八岛锚泊登岸特产资源，受 eightIslands 扩展门控管理',
    };
  }

  // 3. Maritime Seafaring, Vessel Charters & Deep-Sea Angling (Tier 2: maritime)
  if (
    MARITIME_DEDICATED_SET.has(itemId) ||
    itemId.startsWith('vessel_charter_') ||
    dom === 'seafaring_vessel_charter' ||
    dom === 'maritime_specialty_cargo' ||
    dom === 'maritime_voyage_provision' ||
    dom === 'pelagic_deep_sea_fish'
  ) {
    return {
      itemId,
      requiredFeatureId: 'maritime',
      tier: FEATURE_TIERS.EXPERIMENTAL,
      hasLiveWorldTrigger: true,
      staticSourceNoteZh: '远洋航海船契、海运货舱与深海渔获，受 maritime 扩展门控管理',
    };
  }

  // 4. Leased Premises & Shopkeeping Furnishings / Structural Renovation (Tier 2: shopkeeping)
  if (
    SHOPKEEPING_RENOVATION_SET.has(itemId) ||
    sub === 'premises_furnishings' ||
    dom.startsWith('furnishing_') ||
    dom === 'premises_furnishing'
  ) {
    return {
      itemId,
      requiredFeatureId: 'shopkeeping',
      tier: FEATURE_TIERS.EXPERIMENTAL,
      hasLiveWorldTrigger: true,
      staticSourceNoteZh: '承租商铺室内家具陈设与防雨修缮建材，受 shopkeeping 扩展门控管理',
    };
  }

  // 5. Bardic Musical Instruments & 36 Song Score Scrolls (Tier 2: instruments)
  if (
    sub === 'bardic_instruments_and_songs' ||
    dom === 'musical_instrument_3d' ||
    dom === 'bardic_song_score_scroll' ||
    dom === 'polity_exclusive_luthier' ||
    dom === 'civic_ware_luthier' ||
    itemId.startsWith('song_')
  ) {
    return {
      itemId,
      requiredFeatureId: 'instruments',
      tier: FEATURE_TIERS.EXPERIMENTAL,
      hasLiveWorldTrigger: true,
      staticSourceNoteZh: '吟游乐器与三十六曲谱卷轴，受 instruments 扩展门控管理',
    };
  }

  // 6. Companion Pets, Pet Foods & Bonding Gifts (Tier 2: companions)
  if (
    COMPANION_DEED_SET.has(itemId) ||
    dom === 'pet_taming_food' ||
    dom === 'pet_bonding_souvenir_gift' ||
    dom === 'civic_ware_pet' ||
    dom === 'civic_ware_pet_shop' ||
    dom === 'polity_exclusive_pet' ||
    dom === 'polity_exclusive_pet_shop'
  ) {
    return {
      itemId,
      requiredFeatureId: 'companions',
      tier: FEATURE_TIERS.EXPERIMENTAL,
      hasLiveWorldTrigger: true,
      staticSourceNoteZh: '随行萌宠驯养口粮、领养契牌与亲密回礼，受 companions 扩展门控管理',
    };
  }

  // 7. Royal Octagonal Domed Auction House Exclusives (Tier 2: auction)
  const onlyAuctionChannel =
    rawRef &&
    Array.isArray(rawRef.acquisitionChannels) &&
    rawRef.acquisitionChannels.length > 0 &&
    rawRef.acquisitionChannels.every((c) => c && c.channelType === 'royal_auction_house');

  if (
    onlyAuctionChannel ||
    dom === 'civic_ware_auction' ||
    dom === 'polity_exclusive_auction'
  ) {
    return {
      itemId,
      requiredFeatureId: 'auction',
      tier: FEATURE_TIERS.EXPERIMENTAL,
      hasLiveWorldTrigger: true,
      staticSourceNoteZh: '王都八角穹顶大拍卖行专属竞拍品，受 auction 扩展门控管理',
    };
  }

  // 8. Subterranean Factions & Deep Labyrinth Strata Exclusives (Tier 2: deepDungeon)
  if (
    dom.startsWith('subterranean_') ||
    Boolean(rawRef && rawRef.isDungeonLabyrinthFish === true)
  ) {
    return {
      itemId,
      requiredFeatureId: 'deepDungeon',
      tier: FEATURE_TIERS.EXPERIMENTAL,
      hasLiveWorldTrigger: true,
      staticSourceNoteZh: '地下深层暗河、蕈人林地与深井迷宫专属物产，受 deepDungeon 扩展门控管理',
    };
  }

  // Default: Tier 0 Core / Tier 1 Life-Craft open playable content
  return {
    itemId,
    requiredFeatureId: null,
    tier: FEATURE_TIERS.CORE,
    hasLiveWorldTrigger: true,
    staticSourceNoteZh: '正式开放核心与生活工艺闭环物品',
  };
}

export class ExpansionItemGateRegistry {
  /**
   * @param {object} [options]
   * @param {FeatureFlags | null} [options.featureFlags=null]
   * @param {Record<string, object>} [options.customRules={}]
   */
  constructor(options = {}) {
    this._featureFlags =
      options.featureFlags instanceof FeatureFlags
        ? options.featureFlags
        : new FeatureFlags();
    /** @type {Map<string, Readonly<object>>} */
    this._explicitRules = new Map();

    if (isPlainObject(options.customRules)) {
      for (const [itemId, spec] of Object.entries(options.customRules)) {
        this.registerGateRule(itemId, spec);
      }
    }
  }

  get contractVersion() {
    return CONTRACT_VERSION;
  }

  get featureFlags() {
    return this._featureFlags;
  }

  setFeatureFlags(featureFlags) {
    if (!(featureFlags instanceof FeatureFlags)) {
      throw new TypeError('ExpansionItemGateRegistry.setFeatureFlags requires a FeatureFlags instance');
    }
    this._featureFlags = featureFlags;
  }

  /**
   * Register or override an explicit item gate rule.
   */
  registerGateRule(itemId, spec = {}) {
    const cleanId = String(itemId || '').trim();
    if (!cleanId) {
      throw new TypeError('ExpansionItemGateRegistry.registerGateRule requires a non-empty itemId');
    }
    const requiredFeatureId = isNonEmptyString(spec.requiredFeatureId)
      ? spec.requiredFeatureId.trim()
      : null;
    if (requiredFeatureId && !DEFAULT_FEATURE_FLAGS[requiredFeatureId] && !this._featureFlags.has(requiredFeatureId)) {
      throw new Error(`Unknown feature flag "${requiredFeatureId}" in ExpansionItemGateRegistry`);
    }
    const tier =
      spec.tier === 0 || spec.tier === 1 || spec.tier === 2
        ? spec.tier
        : requiredFeatureId
          ? (this._featureFlags.getTier(requiredFeatureId) ?? FEATURE_TIERS.EXPERIMENTAL)
          : FEATURE_TIERS.CORE;
    const rule = Object.freeze({
      itemId: cleanId,
      requiredFeatureId,
      tier,
      hasLiveWorldTrigger: spec.hasLiveWorldTrigger !== false,
      staticSourceNoteZh: sanitizeText(
        spec.staticSourceNoteZh || '扩展门控条目',
        '扩展门控条目'
      ),
    });
    const hygiene = validateTextHygiene(rule, `gateRule.${cleanId}`);
    if (!hygiene.ok) {
      throw new Error(`Gate rule for "${cleanId}" failed text hygiene: ${hygiene.errors[0].message}`);
    }
    this._explicitRules.set(cleanId, rule);
    return rule;
  }

  getRule(itemOrId) {
    const id = isPlainObject(itemOrId)
      ? String(itemOrId.id || itemOrId.itemId || '').trim()
      : String(itemOrId || '').trim();
    if (this._explicitRules.has(id)) {
      return this._explicitRules.get(id);
    }
    return inferIntrinsicExpansionGateSpec(itemOrId);
  }

  /**
   * Evaluate live gate status against the active (or override) FeatureFlags instance.
   *
   * @param {object | string} itemOrId
   * @param {FeatureFlags | null} [overrideFlags=null]
   */
  evaluateItemGate(itemOrId, overrideFlags = null) {
    const flags = overrideFlags instanceof FeatureFlags ? overrideFlags : this._featureFlags;
    const rule = this.getRule(itemOrId);

    if (!rule.hasLiveWorldTrigger) {
      return Object.freeze({
        itemId: rule.itemId,
        isGated: true,
        gateReason: GATE_REASON_CODES.UNWIRED_STATIC_SOURCE,
        requiredFeatureId: rule.requiredFeatureId,
        tier: rule.tier,
        hasLiveWorldTrigger: false,
        excludedFromActiveLootPool: true,
        excludedFromActiveCompendium: true,
        preserveSaveSliceOnDisable: true,
        noteZh: rule.staticSourceNoteZh,
      });
    }

    if (rule.requiredFeatureId && !flags.isEnabled(rule.requiredFeatureId)) {
      return Object.freeze({
        itemId: rule.itemId,
        isGated: true,
        gateReason: GATE_REASON_CODES.FEATURE_FLAG_DISABLED,
        requiredFeatureId: rule.requiredFeatureId,
        tier: rule.tier,
        hasLiveWorldTrigger: true,
        excludedFromActiveLootPool: true,
        excludedFromActiveCompendium: true,
        preserveSaveSliceOnDisable: flags.shouldPreserveSaveSlice(rule.requiredFeatureId),
        noteZh: rule.staticSourceNoteZh,
      });
    }

    return Object.freeze({
      itemId: rule.itemId,
      isGated: false,
      gateReason: GATE_REASON_CODES.UNGATED_CORE_OR_TIER1,
      requiredFeatureId: rule.requiredFeatureId,
      tier: rule.tier,
      hasLiveWorldTrigger: true,
      excludedFromActiveLootPool: false,
      excludedFromActiveCompendium: false,
      preserveSaveSliceOnDisable: true,
      noteZh: rule.staticSourceNoteZh,
    });
  }

  isItemGated(itemOrId, overrideFlags = null) {
    return this.evaluateItemGate(itemOrId, overrideFlags).isGated;
  }

  /**
   * Returns strictly ungated core / enabled Tier-1 items eligible for active gameplay.
   */
  filterUngatedCoreItems(items = [], overrideFlags = null) {
    const list = Array.isArray(items) ? items : [];
    return list.filter((it) => !this.isItemGated(it, overrideFlags));
  }

  /**
   * Filters a loot pool or shop stock array so gated Tier-2 / unwired items never
   * masquerade as obtainable drops while their feature is disabled.
   */
  filterActiveLootPool(lootEntries = [], overrideFlags = null) {
    const list = Array.isArray(lootEntries) ? lootEntries : [];
    return list.filter((entry) => {
      if (typeof entry === 'string') {
        return !this.isItemGated(entry, overrideFlags);
      }
      if (isPlainObject(entry)) {
        const target = entry.id || entry.itemId ? entry : null;
        if (!target) return false;
        return !this.isItemGated(target, overrideFlags);
      }
      return false;
    });
  }

  /**
   * Filters player-facing Compendium entries to active ungated items unless includeGatedPreview is requested.
   */
  filterActiveCompendiumItems(items = [], options = {}) {
    const { featureFlags = null, includeGatedPreview = false } = options;
    const list = Array.isArray(items) ? items : [];
    if (includeGatedPreview) {
      return list.map((it) => ({
        item: it,
        gate: this.evaluateItemGate(it, featureFlags),
      }));
    }
    return this.filterUngatedCoreItems(list, featureFlags);
  }

  /**
   * Produces an aggregate gate breakdown across a full item catalog.
   */
  summarizeCatalogGates(items = [], overrideFlags = null) {
    const byFeature = {};
    const byReason = {
      [GATE_REASON_CODES.UNGATED_CORE_OR_TIER1]: 0,
      [GATE_REASON_CODES.FEATURE_FLAG_DISABLED]: 0,
      [GATE_REASON_CODES.UNWIRED_STATIC_SOURCE]: 0,
    };
    let ungatedCount = 0;
    let gatedCount = 0;

    for (const it of items) {
      const ev = this.evaluateItemGate(it, overrideFlags);
      byReason[ev.gateReason] = (byReason[ev.gateReason] || 0) + 1;
      if (ev.isGated) {
        gatedCount += 1;
        const fKey = ev.requiredFeatureId || 'unassigned_expansion';
        byFeature[fKey] = (byFeature[fKey] || 0) + 1;
      } else {
        ungatedCount += 1;
      }
    }

    return Object.freeze({
      contractVersion: CONTRACT_VERSION,
      totalEvaluated: items.length,
      ungatedCount,
      gatedCount,
      byReason: Object.freeze({ ...byReason }),
      gatedByFeature: Object.freeze({ ...byFeature }),
    });
  }
}

export const GLOBAL_EXPANSION_ITEM_GATE_REGISTRY = new ExpansionItemGateRegistry();

export function createExpansionItemGateRegistry(options = {}) {
  return new ExpansionItemGateRegistry(options);
}

export default ExpansionItemGateRegistry;
