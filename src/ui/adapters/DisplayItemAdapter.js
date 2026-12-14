/**
 * @file src/ui/adapters/DisplayItemAdapter.js
 * WP-04-06 Unified DisplayItem Adapter (contractVersion = 1).
 *
 * Eliminates the Screenshot 06 nine-"奇珍" field-mismatch defect by mapping
 * heterogeneous domain item / dish / fish / crop / mineral / relic / polity / pet
 * records and catalog registries into canonical `DisplayItem` objects
 * (`src/contracts/UI.d.ts`), while surfacing explicit `UNRESOLVED_ITEM:<rawId>`
 * diagnostics on broken or missing-ID records without ever masking errors behind
 * vague literary fallback labels ("奇珍", "神秘物品", "古老遗物") or default prices.
 */

import {
  COOKING_INGREDIENTS,
  CULINARY_RECIPES,
  DUNGEON_MESHI_RECIPES_BY_ID,
  FISH_BY_ID,
  FISH_ENCYCLOPEDIA,
  FISHING_BAIT_LIST,
  MONSTER_CULINARY_INGREDIENTS,
  OAK_CASK_BEVERAGE_CATALOG,
} from '../../systems/FishingAndCookingSystem.js';
import {
  NINE_POLITY_CULINARY_TERROIRS,
  TABLESIDE_PET_MORSEL_PROFILES,
  TABLEWARE_VESSELS_24_CATALOG,
  V19_EXPANDED_FOOD_AND_DRINK_399,
  V19_FOOD_AND_DRINK_BY_ID,
} from '../../systems/TablewareAndDiningPlating3D.js';
import {
  ALCHEMY_68_RECIPES_CATALOG,
  ALCHEMY_BASE_SOLVENTS,
  ALCHEMY_RECIPES_BY_ID,
  CRAFTABLE_GARMENT_DYES_36,
  MEDICAL_AND_EXPLORATION_POTIONS_20,
  METALLURGY_CASTINGS_BY_ID,
  METALLURGY_CASTING_16_CATALOG,
  MINERAL_VEINS_24_CATALOG,
  REAGENT_ACQUISITION_LEDGER,
  TACTICAL_OILS_AND_SAPPER_TOOLS_12,
} from '../../systems/MiningMetallurgyAndAlchemy3D.js';
import {
  CROP_CATALOG,
  LIVESTOCK_CATALOG,
} from '../../systems/FarmingAndHusbandry3D.js';
import {
  ISEKAI_MONSTER_CORES_CATALOG,
  ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
  ISEKAI_UNAPPRAISED_RELICS_CATALOG,
} from '../../rules/ProgressionLootAndMerchants.js';
import {
  TRADE_COMMODITIES_CATALOG,
} from '../../systems/RegionalTradeAndCaravans.js';
import {
  FIELD_UTILITY_AND_FACTION_PROPS_CATALOG,
  ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG,
} from '../../systems/SwordCoastTradeAndCaravanSystem.js';
import {
  CRAFTING_MATERIALS_V10,
} from '../../rules/CombatMathAndAffixLootV10.js';
import {
  SMELTED_INGOT_AND_CASTING_PROFILES_16,
  listAllRegisteredWeaponBlueprintsV19,
} from '../../world/expansions/WeaponryAndForge12Classes.js';
import {
  resolveItemOrDishToVoxelIconId,
} from '../VoxelIsometricIconRenderer.js';

export const UNRESOLVED_ITEM_PREFIX = 'UNRESOLVED_ITEM:';

/**
 * Vague literary placeholders strictly prohibited from masking missing item names.
 */
export const FORBIDDEN_MASKING_ITEM_NAMES = Object.freeze(
  new Set([
    '奇珍',
    '未知奇珍',
    '神秘物品',
    '古老遗物',
    '未知物品',
    '无名奇珍',
    '神秘奇珍',
  ])
);

const EMOJI_CLEAN_RE =
  /\p{Extended_Pictographic}|\p{Emoji_Presentation}|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu;

const CATEGORY_LABELS_ZH = Object.freeze({
  fish: '鱼获',
  catch: '鱼获',
  seafood: '海产',
  dish: '佳肴',
  meal: '佳肴',
  food: '佳肴',
  beverage: '饮品',
  drink: '饮品',
  vintage: '陈酿',
  ingredient: '食材',
  monster_ingredient: '魔物食材',
  crop: '农产',
  grain: '农产',
  vegetable: '果蔬',
  fruit: '鲜果',
  livestock: '牧产',
  husbandry: '牧产',
  meat: '猎肉',
  game: '猎肉',
  mushroom: '菌菇',
  fungus: '菌菇',
  forage: '山珍',
  herb: '草药',
  reagent: '药材',
  ore: '原矿',
  mineral: '矿产',
  ingot: '金属锭',
  casting: '铸件',
  metallurgy: '冶铸',
  potion: '药剂',
  alchemy: '炼金',
  tactical_oil: '战术油剂',
  dye: '染膏',
  weapon: '兵刃',
  armor: '防具',
  equipment: '装备',
  garment: '服饰',
  relic: '古玩遗物',
  curio: '古玩',
  core: '魔石晶核',
  commodity: '商货',
  trade_good: '商货',
  tool: '器具',
  bait: '鱼饵',
  vessel: '器皿',
  polity_terroir: '地域风味',
  companion_pet: '随行萌宠',
  auction_lot: '皇家拍品',
  unresolved: '未解析条目',
  misc: '行囊物品',
});

const RARITY_ALIASES = Object.freeze({
  common: 'common',
  normal: 'common',
  standard: 'common',
  f: 'common',
  e: 'common',
  uncommon: 'uncommon',
  fine: 'uncommon',
  d: 'uncommon',
  c: 'uncommon',
  rare: 'rare',
  superior: 'rare',
  b: 'rare',
  epic: 'epic',
  masterwork: 'epic',
  a: 'epic',
  s: 'epic',
  legendary: 'legendary',
  mythic: 'legendary',
  artifact: 'legendary',
  ss: 'legendary',
  sss: 'legendary',
});

/**
 * Ordered schema keys used to extract an item's canonical identifier from
 * heterogeneous domain objects across fishing, cooking, dining, farming, mining,
 * trade, guild appraisal, and royal auction modules.
 */
const ID_FIELD_CANDIDATES = Object.freeze([
  'itemId',
  'id',
  'speciesId',
  'fishId',
  'dishId',
  'recipeId',
  'beverageId',
  'cropId',
  'oreId',
  'mineralId',
  'primaryItemId',
  'commodityId',
  'relicId',
  'lotId',
  'weaponId',
  'castingId',
  'ingotId',
  'garmentId',
  'polityId',
  'vesselId',
  'code',
  'key',
]);

/**
 * Ordered schema keys used to extract an item's explicit Chinese display name.
 */
const NAME_FIELD_CANDIDATES = Object.freeze([
  'displayNameZh',
  'itemNameZh',
  'dishNameZh',
  'speciesNameZh',
  'fishNameZh',
  'recipeNameZh',
  'beverageNameZh',
  'cropNameZh',
  'mineralNameZh',
  'primaryItemNameZh',
  'commodityNameZh',
  'relicNameZh',
  'trueNameZh',
  'unappraisedNameZh',
  'polityNameZh',
  'vesselNameZh',
  'weaponNameZh',
  'nameZh',
  'titleZh',
  'labelZh',
  'shortNameZh',
  'displayName',
  'name',
  'title',
  'label',
]);

const DESCRIPTION_FIELD_CANDIDATES = Object.freeze([
  'descriptionZh',
  'shortDescZh',
  'descZh',
  'summaryZh',
  'usageSummaryZh',
  'flavorDesc',
  'flavorZh',
  'buffSummaryZh',
  'morselNameZh',
  'culinaryStyleZh',
  'ecologyNotesZh',
  'description',
]);

const PRICE_FIELD_CANDIDATES = Object.freeze([
  'unitPriceGp',
  'priceGp',
  'finalPriceGp',
  'buyoutGp',
  'currentBidGp',
  'startingBidGp',
  'basePriceGp',
  'buyUnitGold',
  'sellUnitGold',
  'unitPriceGold',
  'priceGold',
  'valueGold',
  'baseValueGp',
  'baseValue',
  'marketPriceGp',
  'guildExchangeGp',
]);

function sanitizeDisplayText(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(EMOJI_CLEAN_RE, '')
    .replace(/\s+·\s+/g, '·')
    .replace(/[《》]/g, '')
    .trim();
}

function isUsableResolvedName(candidate, rawId = '') {
  const clean = sanitizeDisplayText(candidate);
  if (!clean) return false;
  if (FORBIDDEN_MASKING_ITEM_NAMES.has(clean)) return false;
  if (clean.startsWith(UNRESOLVED_ITEM_PREFIX)) return false;
  // Reject raw snake_case ASCII slugs masquerading as Chinese display names when catalog lookup should run
  if (rawId && clean === rawId && /^[a-z0-9_.:-]+$/i.test(clean)) return false;
  if (/^[a-z]+(?:_[a-z0-9]+){1,}$/i.test(clean)) return false;
  return true;
}

let _defaultCatalogMap = null;

function registerObjectEntries(map, collection, defaultCategory) {
  if (!collection) return;
  if (Array.isArray(collection)) {
    for (const entry of collection) {
      if (!entry || typeof entry !== 'object') continue;
      const id = extractRawIdentifier(entry);
      if (id && !map.has(id)) {
        map.set(id, { ...entry, _catalogCategory: entry.category || defaultCategory });
      }
    }
    return;
  }
  if (collection instanceof Map) {
    for (const [k, entry] of collection.entries()) {
      if (!entry || typeof entry !== 'object') continue;
      const key = String(k || extractRawIdentifier(entry) || '').trim();
      if (key && !map.has(key)) {
        map.set(key, { ...entry, _catalogCategory: entry.category || defaultCategory });
      }
    }
    return;
  }
  if (typeof collection === 'object') {
    for (const [k, entry] of Object.entries(collection)) {
      if (!entry || typeof entry !== 'object') continue;
      const id = extractRawIdentifier(entry) || String(k).trim();
      if (id && !map.has(id)) {
        map.set(id, { ...entry, _catalogCategory: entry.category || defaultCategory });
      }
      const keyStr = String(k).trim();
      if (keyStr && !map.has(keyStr)) {
        map.set(keyStr, { ...entry, _catalogCategory: entry.category || defaultCategory });
      }
    }
  }
}

/**
 * Build (once, lazily) the unified read-only catalog across all V19 item domains.
 * @returns {Map<string, object>}
 */
export function getDefaultDisplayItemCatalog() {
  if (_defaultCatalogMap) return _defaultCatalogMap;
  const map = new Map();

  registerObjectEntries(map, FISH_BY_ID, 'fish');
  registerObjectEntries(map, FISH_ENCYCLOPEDIA, 'fish');
  registerObjectEntries(map, FISHING_BAIT_LIST, 'bait');
  registerObjectEntries(map, COOKING_INGREDIENTS, 'ingredient');
  registerObjectEntries(map, MONSTER_CULINARY_INGREDIENTS, 'monster_ingredient');
  registerObjectEntries(map, CULINARY_RECIPES, 'dish');
  registerObjectEntries(map, DUNGEON_MESHI_RECIPES_BY_ID, 'dish');
  registerObjectEntries(map, OAK_CASK_BEVERAGE_CATALOG, 'vintage');
  registerObjectEntries(map, V19_FOOD_AND_DRINK_BY_ID, 'dish');
  registerObjectEntries(map, V19_EXPANDED_FOOD_AND_DRINK_399, 'dish');
  registerObjectEntries(map, TABLEWARE_VESSELS_24_CATALOG, 'vessel');
  registerObjectEntries(map, NINE_POLITY_CULINARY_TERROIRS, 'polity_terroir');
  registerObjectEntries(map, TABLESIDE_PET_MORSEL_PROFILES, 'companion_pet');
  registerObjectEntries(map, CROP_CATALOG, 'crop');
  registerObjectEntries(map, LIVESTOCK_CATALOG, 'livestock');
  registerObjectEntries(map, METALLURGY_CASTINGS_BY_ID, 'casting');
  registerObjectEntries(map, METALLURGY_CASTING_16_CATALOG, 'casting');
  registerObjectEntries(map, SMELTED_INGOT_AND_CASTING_PROFILES_16, 'ingot');
  registerObjectEntries(map, ALCHEMY_RECIPES_BY_ID, 'potion');
  registerObjectEntries(map, ALCHEMY_68_RECIPES_CATALOG, 'potion');
  registerObjectEntries(map, MEDICAL_AND_EXPLORATION_POTIONS_20, 'potion');
  registerObjectEntries(map, TACTICAL_OILS_AND_SAPPER_TOOLS_12, 'tactical_oil');
  registerObjectEntries(map, CRAFTABLE_GARMENT_DYES_36, 'dye');
  registerObjectEntries(map, REAGENT_ACQUISITION_LEDGER, 'reagent');
  registerObjectEntries(map, ALCHEMY_BASE_SOLVENTS, 'reagent');
  registerObjectEntries(map, ISEKAI_MONSTER_CORES_CATALOG, 'core');
  registerObjectEntries(map, ISEKAI_UNAPPRAISED_RELICS_CATALOG, 'relic');
  registerObjectEntries(map, ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG, 'relic');
  registerObjectEntries(map, TRADE_COMMODITIES_CATALOG, 'commodity');
  registerObjectEntries(map, ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG, 'trade_good');
  registerObjectEntries(map, FIELD_UTILITY_AND_FACTION_PROPS_CATALOG, 'tool');
  registerObjectEntries(map, CRAFTING_MATERIALS_V10, 'mineral');

  if (Array.isArray(MINERAL_VEINS_24_CATALOG)) {
    for (const vein of MINERAL_VEINS_24_CATALOG) {
      if (!vein || typeof vein !== 'object') continue;
      if (vein.id && !map.has(vein.id)) {
        map.set(vein.id, { ...vein, _catalogCategory: 'mineral' });
      }
      if (vein.primaryItemId && !map.has(vein.primaryItemId)) {
        map.set(vein.primaryItemId, {
          id: vein.primaryItemId,
          itemId: vein.primaryItemId,
          nameZh: vein.primaryItemNameZh || vein.nameZh,
          descriptionZh: vein.geologyDescZh || vein.summaryZh || '',
          _catalogCategory: 'ore',
        });
      }
    }
  }

  try {
    const weapons = listAllRegisteredWeaponBlueprintsV19?.() || [];
    registerObjectEntries(map, weapons, 'weapon');
  } catch (_err) {
    // Optional weapon blueprint expansion guard in isolated environments
  }

  // Royal Auction signature lots
  const royalLots = [
    {
      id: 'lot_royal_sunspire_velvet_gown',
      nameZh: '晨辉宫廷金线孤品礼服',
      category: 'auction_lot',
      categoryZh: '宫廷孤品礼服',
      iconId: 'arm_archmage_robe',
      priceGp: 520,
      rarity: 'legendary',
      descZh: '王室织造局金线织就，支持双通道草木染色。',
    },
    {
      id: 'lot_antique_starwood_concert_lute',
      nameZh: '星檀镶银古董传世名琴',
      category: 'auction_lot',
      categoryZh: '古董名琴',
      iconId: 'wpn_lute_instrument',
      priceGp: 600,
      rarity: 'legendary',
      descZh: '百年星檀共鸣琴箱，酒馆献艺音色清越入云。',
    },
    {
      id: 'lot_uncharted_pelagic_astrolabe_crown',
      nameZh: '外海沉船秘银六分星盘',
      category: 'auction_lot',
      categoryZh: '海岛遗宝',
      iconId: 'hud_astrolabe_deduction',
      priceGp: 720,
      rarity: 'legendary',
      descZh: '远洋迷雾航线罗经秘宝，校准暗礁零偏航。',
    },
    {
      id: 'lot_royal_avenue_corner_shop_deed',
      nameZh: '王都金穗街转角黄金地契',
      category: 'auction_lot',
      categoryZh: '黄金地契',
      iconId: 'item_wax_sealed_scroll',
      priceGp: 1180,
      rarity: 'legendary',
      descZh: '王都核心街口双层旺铺契书，免首月铺租。',
    },
  ];
  registerObjectEntries(map, royalLots, 'auction_lot');

  _defaultCatalogMap = map;
  return _defaultCatalogMap;
}

function extractRawIdentifier(entry) {
  if (typeof entry === 'string') return entry.trim();
  if (!entry || typeof entry !== 'object') return '';
  for (const field of ID_FIELD_CANDIDATES) {
    const val = entry[field];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return '';
}

function queryExternalCatalog(itemId, catalogLookup) {
  if (!itemId || !catalogLookup) return null;
  if (typeof catalogLookup === 'function') {
    return catalogLookup(itemId) || null;
  }
  if (catalogLookup instanceof Map) {
    return catalogLookup.get(itemId) || null;
  }
  if (Array.isArray(catalogLookup)) {
    return (
      catalogLookup.find((entry) => entry && extractRawIdentifier(entry) === itemId) || null
    );
  }
  if (typeof catalogLookup === 'object') {
    return catalogLookup[itemId] || null;
  }
  return null;
}

function extractCandidateName(source, rawId = '') {
  if (!source || typeof source !== 'object') return '';
  for (const field of NAME_FIELD_CANDIDATES) {
    const val = source[field];
    if (typeof val === 'string' && isUsableResolvedName(val, rawId)) {
      return sanitizeDisplayText(val);
    }
  }
  return '';
}

function extractCandidateDescription(rawObj, catalogObj) {
  for (const src of [rawObj, catalogObj]) {
    if (!src || typeof src !== 'object') continue;
    for (const field of DESCRIPTION_FIELD_CANDIDATES) {
      const val = src[field];
      if (typeof val === 'string' && val.trim().length > 0) {
        return sanitizeDisplayText(val);
      }
    }
  }
  return '';
}

function inferCategorySlug(rawObj, catalogObj, itemId = '') {
  const explicit =
    rawObj?.category ||
    rawObj?.itemCategory ||
    rawObj?.kind ||
    catalogObj?.category ||
    catalogObj?._catalogCategory ||
    '';
  if (typeof explicit === 'string' && explicit.trim()) {
    const norm = explicit.trim().toLowerCase();
    if (rawObj?.isBeverage || catalogObj?.isBeverage) return 'beverage';
    if (CATEGORY_LABELS_ZH[norm]) return norm;
  }
  if (rawObj?.isBeverage || catalogObj?.isBeverage) return 'beverage';
  if (rawObj?.speciesNameZh || rawObj?.fishNameZh || itemId.startsWith('fish_')) return 'fish';
  if (rawObj?.dishNameZh || itemId.startsWith('dish_') || itemId.startsWith('food_')) return 'dish';
  if (itemId.startsWith('vintage_') || itemId.startsWith('drink_')) return 'beverage';
  if (itemId.startsWith('crop_')) return 'crop';
  if (itemId.startsWith('ore_') || itemId.startsWith('mineral_')) return 'mineral';
  if (itemId.startsWith('ingot_')) return 'ingot';
  if (itemId.startsWith('dye_')) return 'dye';
  if (itemId.startsWith('potion_') || itemId.startsWith('elixir_')) return 'potion';
  if (itemId.startsWith('relic_')) return 'relic';
  if (itemId.startsWith('monster_core_')) return 'core';
  if (itemId.startsWith('lot_')) return 'auction_lot';
  if (itemId.startsWith('good_') || itemId.startsWith('barter_')) return 'trade_good';
  return 'misc';
}

function resolveCategoryLabelZh(categorySlug, rawObj, catalogObj) {
  const customZh =
    rawObj?.categoryLabelZh ||
    rawObj?.categoryZh ||
    catalogObj?.categoryLabelZh ||
    catalogObj?.categoryZh;
  if (typeof customZh === 'string' && customZh.trim()) {
    const clean = sanitizeDisplayText(customZh);
    if (clean && !FORBIDDEN_MASKING_ITEM_NAMES.has(clean)) return clean;
  }
  return CATEGORY_LABELS_ZH[categorySlug] || CATEGORY_LABELS_ZH.misc;
}

function resolveRarity(rawObj, catalogObj) {
  const raw =
    rawObj?.rarity ||
    rawObj?.rarityTier ||
    rawObj?.rank ||
    rawObj?.grade ||
    catalogObj?.rarity ||
    catalogObj?.rarityTier ||
    catalogObj?.rank ||
    'common';
  const key = String(raw || 'common').trim().toLowerCase();
  return RARITY_ALIASES[key] || 'common';
}

function resolveExplicitUnitPriceGp(rawObj, catalogObj) {
  for (const src of [rawObj, catalogObj]) {
    if (!src || typeof src !== 'object') continue;
    for (const field of PRICE_FIELD_CANDIDATES) {
      if (src[field] !== undefined && src[field] !== null && src[field] !== '') {
        const num = Number(src[field]);
        if (Number.isFinite(num) && num >= 0) {
          return { hasExplicitPrice: true, unitPriceGp: Math.round(num * 100) / 100 };
        }
      }
    }
  }
  return { hasExplicitPrice: false, unitPriceGp: 0 };
}

function resolveQuantity(rawObj) {
  if (!rawObj || typeof rawObj !== 'object') return 1;
  const candidates = [
    rawObj.quantity,
    rawObj.count,
    rawObj.qty,
    rawObj.stockQuantity,
    rawObj.amount,
  ];
  for (const val of candidates) {
    if (val !== undefined && val !== null && val !== '') {
      const num = Number(val);
      if (Number.isFinite(num) && num >= 0) {
        return num;
      }
    }
  }
  return 1;
}

function resolveIconKey(itemId, rawObj, catalogObj) {
  const direct =
    rawObj?.iconKey ||
    rawObj?.iconId ||
    rawObj?.voxelIconId ||
    catalogObj?.iconKey ||
    catalogObj?.iconId ||
    catalogObj?.voxelIconId;
  if (typeof direct === 'string' && direct.trim()) {
    return direct.trim();
  }
  if (itemId && typeof resolveItemOrDishToVoxelIconId === 'function') {
    const resolved = resolveItemOrDishToVoxelIconId(rawObj || catalogObj || itemId);
    if (typeof resolved === 'string' && resolved.trim()) {
      return resolved.trim();
    }
  }
  return itemId || 'item_unresolved_placeholder';
}

/**
 * Convert any heterogeneous domain entry or itemId into a canonical `DisplayItem`.
 *
 * Satisfies both `src/contracts/UI.d.ts` (`DisplayItem`) and WP-04-06 adapter fields:
 * `{ id, itemId, instanceId, name, displayNameZh, category, categoryLabelZh,
 *    quantity, priceGp, unitPriceGp, rarity, iconId, iconKey, icon,
 *    description, descriptionZh, isResolved, isFallbackMissingName, diagnosticCode }`.
 *
 * Never falls back to "奇珍", default balance 360, default auction price 80, or default bill 12.
 *
 * @param {unknown} rawEntry
 * @param {Function|Map<string, any>|Record<string, any>|Array<any>|null} [catalogLookup=null]
 * @param {{
 *   strict?: boolean,
 *   warnOnUnresolved?: boolean,
 *   onUnresolved?: (diagnostic: { diagnosticCode: string, rawId: string, rawEntry: unknown }) => void,
 *   useDefaultCatalog?: boolean,
 * }} [options={}]
 */
export function toDisplayItem(rawEntry, catalogLookup = null, options = {}) {
  const useDefaultCatalog = options.useDefaultCatalog !== false;
  const isStringEntry = typeof rawEntry === 'string';
  const rawObj = !isStringEntry && rawEntry && typeof rawEntry === 'object' ? rawEntry : null;

  const extractedId = isStringEntry ? rawEntry.trim() : extractRawIdentifier(rawObj);
  const instanceId =
    rawObj && typeof rawObj.instanceId === 'string' && rawObj.instanceId.trim()
      ? rawObj.instanceId.trim()
      : rawObj && typeof rawObj.uid === 'string' && rawObj.uid.trim()
        ? rawObj.uid.trim()
        : undefined;

  const catalogFromCustom = extractedId ? queryExternalCatalog(extractedId, catalogLookup) : null;
  const catalogFromDefault =
    !catalogFromCustom && extractedId && useDefaultCatalog
      ? getDefaultDisplayItemCatalog().get(extractedId) || null
      : null;
  const catalogObj = catalogFromCustom || catalogFromDefault;

  const resolvedItemId =
    extractedId ||
    (catalogObj ? extractRawIdentifier(catalogObj) : '') ||
    '';

  const directNameZh = extractCandidateName(rawObj, resolvedItemId);
  const catalogNameZh = extractCandidateName(catalogObj, resolvedItemId);
  const resolvedNameZh = directNameZh || catalogNameZh;

  const hasValidIdentity = Boolean(resolvedItemId || instanceId || directNameZh);
  const isResolved = Boolean(hasValidIdentity && resolvedNameZh);

  if (!isResolved) {
    const rawToken =
      resolvedItemId ||
      (isStringEntry ? sanitizeDisplayText(rawEntry) : '') ||
      instanceId ||
      'MISSING_ID';
    const safeToken = String(rawToken || 'MISSING_ID').replace(/\s+/g, '_') || 'MISSING_ID';
    const diagnosticCode = `${UNRESOLVED_ITEM_PREFIX}${safeToken}`;

    if (typeof options.onUnresolved === 'function') {
      options.onUnresolved({ diagnosticCode, rawId: safeToken, rawEntry });
    } else if (options.warnOnUnresolved === true && typeof console !== 'undefined' && typeof console.warn === 'function') {
      console.warn(`[DisplayItemAdapter] Unresolved display item: ${diagnosticCode}`);
    }

    if (options.strict === true) {
      const err = new Error(`[DisplayItemAdapter] Failed to resolve display item (${diagnosticCode})`);
      err.code = 'UNRESOLVED_DISPLAY_ITEM';
      err.diagnosticCode = diagnosticCode;
      throw err;
    }

    const fallbackIconKey = 'item_unresolved_diagnostic';
    return Object.freeze({
      id: resolvedItemId || instanceId || diagnosticCode,
      itemId: resolvedItemId || safeToken,
      ...(instanceId ? { instanceId } : {}),
      name: diagnosticCode,
      displayNameZh: diagnosticCode,
      category: 'unresolved',
      categoryLabelZh: CATEGORY_LABELS_ZH.unresolved,
      quantity: resolveQuantity(rawObj),
      priceGp: 0,
      unitPriceGp: 0,
      hasExplicitPrice: false,
      rarity: 'common',
      iconId: fallbackIconKey,
      iconKey: fallbackIconKey,
      icon: Object.freeze({ id: fallbackIconKey, kind: 'atlas' }),
      description: `未解析物品记录 (${diagnosticCode})`,
      descriptionZh: `未解析物品记录 (${diagnosticCode})`,
      isResolved: false,
      isFallbackMissingName: true,
      diagnosticCode,
    });
  }

  const canonicalId = resolvedItemId || instanceId || resolvedNameZh;
  const category = inferCategorySlug(rawObj, catalogObj, canonicalId);
  const categoryLabelZh = resolveCategoryLabelZh(category, rawObj, catalogObj);
  const quantity = resolveQuantity(rawObj);
  const { hasExplicitPrice, unitPriceGp } = resolveExplicitUnitPriceGp(rawObj, catalogObj);
  const rarity = resolveRarity(rawObj, catalogObj);
  const iconKey = resolveIconKey(canonicalId, rawObj, catalogObj);
  const descriptionZh =
    extractCandidateDescription(rawObj, catalogObj) ||
    `${categoryLabelZh}：${resolvedNameZh}`;
  const summaryStat =
    typeof rawObj?.summaryStat === 'string' && rawObj.summaryStat.trim()
      ? sanitizeDisplayText(rawObj.summaryStat)
      : typeof catalogObj?.buffSummaryZh === 'string' && catalogObj.buffSummaryZh.trim()
        ? sanitizeDisplayText(catalogObj.buffSummaryZh)
        : undefined;

  return Object.freeze({
    id: instanceId || canonicalId,
    itemId: canonicalId,
    ...(instanceId ? { instanceId } : {}),
    name: resolvedNameZh,
    displayNameZh: resolvedNameZh,
    category,
    categoryLabelZh,
    quantity,
    priceGp: unitPriceGp,
    unitPriceGp,
    hasExplicitPrice,
    rarity,
    iconId: iconKey,
    iconKey,
    icon: Object.freeze({ id: iconKey, kind: 'atlas' }),
    ...(summaryStat ? { summaryStat } : {}),
    description: descriptionZh,
    descriptionZh,
    isResolved: true,
    isFallbackMissingName: false,
    diagnosticCode: null,
  });
}

/**
 * Batch-convert an array of raw domain items into canonical `DisplayItem[]`.
 */
export function toDisplayItemList(entries = [], catalogLookup = null, options = {}) {
  if (!Array.isArray(entries)) return [];
  return entries.map((entry) => toDisplayItem(entry, catalogLookup, options));
}

/**
 * Resolve a concise tile label for compact UI grids while strictly prohibiting
 * any `"奇珍"` fallback and preserving `UNRESOLVED_ITEM:<rawId>` diagnostics intact.
 */
export function formatShortDisplayNameZh(rawEntryOrName, maxChars = 6, catalogLookup = null, options = {}) {
  const limit = Math.max(1, Number(maxChars) || 6);

  if (typeof rawEntryOrName === 'string') {
    const trimmed = sanitizeDisplayText(rawEntryOrName);
    if (!trimmed || FORBIDDEN_MASKING_ITEM_NAMES.has(trimmed)) {
      const unresolved = toDisplayItem(null, catalogLookup, options);
      return unresolved.displayNameZh;
    }
    if (trimmed.startsWith(UNRESOLVED_ITEM_PREFIX)) {
      return trimmed;
    }
    // If it looks like an ASCII itemId slug, attempt catalog resolution first
    if (/^[a-z0-9_.:-]+$/i.test(trimmed) && /[a-z_]/i.test(trimmed)) {
      const item = toDisplayItem(trimmed, catalogLookup, { ...options, strict: false });
      if (item.isResolved) {
        return shortenResolvedChineseTitle(item.displayNameZh, limit);
      }
      if (options.strict === true) {
        toDisplayItem(trimmed, catalogLookup, options);
      }
      return item.displayNameZh;
    }
    return shortenResolvedChineseTitle(trimmed, limit);
  }

  const displayItem = toDisplayItem(rawEntryOrName, catalogLookup, options);
  if (!displayItem.isResolved) {
    return displayItem.displayNameZh;
  }
  return shortenResolvedChineseTitle(displayItem.displayNameZh, limit);
}

function shortenResolvedChineseTitle(fullTitleZh, maxChars = 6) {
  const base = sanitizeDisplayText(fullTitleZh)
    .replace(/（[^）]*）/g, '')
    .replace(/\([^)]*\)/g, '')
    .trim();
  if (!base) return `${UNRESOLVED_ITEM_PREFIX}EMPTY_NAME`;
  if (base.length <= maxChars) return base;
  const stripped = base
    .replace(/^(?:沾满青苔的|异界|迷宫深层|深渊暗域)/, '')
    .trim();
  const candidate = stripped.length > 0 ? stripped : base;
  return candidate.length <= maxChars ? candidate : candidate.slice(0, maxChars);
}
