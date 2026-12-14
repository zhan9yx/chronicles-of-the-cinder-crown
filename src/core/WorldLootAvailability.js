/**
 * @file src/core/WorldLootAvailability.js
 * Master Item Pool + Deterministic Per-World Partial Loot Subset Core.
 *
 * Design mandate:
 * - Preserves genuine world-to-world scarcity, discovery surprise, and future cross-world
 *   trade value without ever exposing a completionist checklist encyclopedia to the player.
 * - Every world always includes 100% of T0 and T1 essentials so core progression and
 *   everyday crafting/combat are never broken.
 * - For rare tiers (T2, T3, T4), each world deterministically draws a partial subset
 *   via 128-bit hashing over `${worldSeed}::loot_subset::${rewardId}`:
 *   * Guarantees >= 1 T2, >= 1 T3, and for T4 guarantees >= 1 slow-life entry AND
 *     >= 1 adventure/combat entry (V20 dual-line guarantee).
 *   * Strictly caps every rare tier (T2..T4) strictly below 100% of the master pool
 *     whenever the master pool has >= 3 entries in that tier so no single world drops
 *     every rare item.
 * - Tags every available reward with future-trade eligibility (`tradeable_future` vs
 *   `character_bound`) and a 4-char uppercase `originWorldDigest` (never exposing raw seeds).
 */

import {
  computeDeterministicHash128,
  computeShortDigest,
  createIdentityId,
} from './IdentityIds.js';
import {
  createDefaultRewardCatalog,
  normalizeRewardCategory,
} from './RewardCatalog.js';
import { ENCOUNTER_TIER_IDS, ENCOUNTER_TIER_META } from './RarityTuningConfig.js';

export const WORLD_LOOT_AVAILABILITY_SCHEMA_VERSION = 1;

export const DEFAULT_WORLD_SUBSET_RATIOS = Object.freeze({
  T0: 1.0,
  T1: 1.0,
  T2: 0.42,
  T3: 0.28,
  T4: 0.22,
});

export const TRADE_ELIGIBILITY = Object.freeze({
  TRADEABLE_FUTURE: 'tradeable_future',
  CHARACTER_BOUND: 'character_bound',
});

const CHARACTER_BOUND_CATEGORIES = new Set(['title', 'skill_art']);

const CHARACTER_BOUND_SUBTYPES = new Set([
  'recipe',
  'blueprint_unlock',
  'permanent_unlock',
  'passive_boon',
  'talent',
  'character_unlock',
]);

const PHYSICAL_TRADEABLE_CATEGORIES = new Set([
  'weapon',
  'armor_relic',
  'signature_appearance',
  'life_masterwork',
  'rare_affix',
  'material',
  'consumable',
]);

let _cachedDefaultCatalog = null;

function getDefaultMasterCatalog() {
  if (!_cachedDefaultCatalog) {
    _cachedDefaultCatalog = createDefaultRewardCatalog();
  }
  return _cachedDefaultCatalog;
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

function compareAscii(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function normalizeWorldSeed(worldSeed) {
  if (typeof worldSeed === 'number' && Number.isFinite(worldSeed)) {
    return String(worldSeed);
  }
  if (typeof worldSeed === 'string' && worldSeed.trim().length > 0) {
    return worldSeed.trim();
  }
  throw new TypeError('worldSeed must be a non-empty string or finite number');
}

function resolveCatalogEntries(masterCatalog) {
  if (masterCatalog === undefined || masterCatalog === null) {
    return getDefaultMasterCatalog().listAll();
  }
  if (typeof masterCatalog.listAll === 'function') {
    const entries = masterCatalog.listAll();
    if (!Array.isArray(entries)) {
      throw new TypeError('masterCatalog.listAll() must return an array');
    }
    return entries;
  }
  if (Array.isArray(masterCatalog)) {
    return masterCatalog;
  }
  throw new TypeError('masterCatalog must be a RewardCatalog instance or an array of reward definitions');
}

function resolveSubsetRatios(overrides) {
  const merged = {
    T0: 1.0,
    T1: 1.0,
    T2: DEFAULT_WORLD_SUBSET_RATIOS.T2,
    T3: DEFAULT_WORLD_SUBSET_RATIOS.T3,
    T4: DEFAULT_WORLD_SUBSET_RATIOS.T4,
  };

  if (overrides && typeof overrides === 'object') {
    for (const tier of [2, 3, 4]) {
      const code = ENCOUNTER_TIER_META[tier].code;
      const raw = overrides[code] ?? overrides[tier] ?? overrides[String(tier)];
      if (raw !== undefined && raw !== null) {
        const val = Number(raw);
        if (!Number.isFinite(val) || val < 0 || val > 1) {
          throw new RangeError(`subsetRatios.${code} must be a finite number in [0, 1]`);
        }
        merged[code] = val;
      }
    }
  }

  return Object.freeze(merged);
}

function extractRewardId(candidate) {
  if (typeof candidate === 'string') {
    const trimmed = candidate.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (candidate && typeof candidate === 'object') {
    const raw = candidate.rewardId ?? candidate.definitionId ?? candidate.id ?? null;
    if (typeof raw === 'string' && raw.trim().length > 0) {
      return raw.trim();
    }
  }
  return null;
}

/**
 * Classifies a reward definition for future cross-world trading readiness.
 *
 * - Titles, skills, learned recipes, and permanent character unlocks -> `character_bound`
 * - Physical weapons, armor/relics, garments, crafted masterworks, rare affixes,
 *   and materials -> `tradeable_future`
 *
 * @param {object} entry
 * @returns {'tradeable_future' | 'character_bound'}
 */
export function classifyRewardTradeEligibility(entry) {
  if (!entry || typeof entry !== 'object') {
    return TRADE_ELIGIBILITY.CHARACTER_BOUND;
  }

  const rawCategory = typeof entry.category === 'string' ? entry.category.trim().toLowerCase() : '';
  const canonicalCategory = normalizeRewardCategory(rawCategory) || rawCategory;
  const subtype = typeof entry.subtype === 'string' ? entry.subtype.trim().toLowerCase() : '';
  const binding = typeof entry.binding === 'string' ? entry.binding.trim().toLowerCase() : '';

  if (entry.characterBound === true) {
    return TRADE_ELIGIBILITY.CHARACTER_BOUND;
  }
  if (CHARACTER_BOUND_CATEGORIES.has(canonicalCategory)) {
    return TRADE_ELIGIBILITY.CHARACTER_BOUND;
  }
  if (CHARACTER_BOUND_SUBTYPES.has(subtype)) {
    return TRADE_ELIGIBILITY.CHARACTER_BOUND;
  }
  if (binding === 'world_bound') {
    return TRADE_ELIGIBILITY.CHARACTER_BOUND;
  }
  if (PHYSICAL_TRADEABLE_CATEGORIES.has(canonicalCategory)) {
    return TRADE_ELIGIBILITY.TRADEABLE_FUTURE;
  }
  if (binding === 'bind_on_learn' || binding === 'bind_on_acquire') {
    return TRADE_ELIGIBILITY.CHARACTER_BOUND;
  }
  return TRADE_ELIGIBILITY.TRADEABLE_FUTURE;
}

function rankTierEntriesDeterministically(worldSeed, entries) {
  return entries
    .map((entry) => ({
      entry,
      scoreHex: computeDeterministicHash128(`${worldSeed}::loot_subset::${entry.rewardId}`),
    }))
    .sort((a, b) => {
      const cmp = compareAscii(a.scoreHex, b.scoreHex);
      if (cmp !== 0) return cmp;
      return compareAscii(a.entry.rewardId, b.entry.rewardId);
    });
}

function isSlowLifeEntry(entry) {
  return entry.line === 'life' || entry.category === 'life_masterwork';
}

function isAdventureEntry(entry) {
  return entry.line === 'adventure';
}

function selectTierSubset(tier, worldSeed, tierEntries, ratio) {
  const n = tierEntries.length;
  if (n === 0) return [];

  // T0 and T1 essentials are ALWAYS 100% available so core gameplay never breaks.
  if (tier <= 1) {
    return tierEntries.slice().sort((a, b) => compareAscii(a.rewardId, b.rewardId));
  }

  const ranked = rankTierEntriesDeterministically(worldSeed, tierEntries);

  const maxAllowed = n >= 3 ? n - 1 : n;

  if (tier === 4) {
    const lifeCandidates = ranked.filter((item) => isSlowLifeEntry(item.entry));
    const adventureCandidates = ranked.filter((item) => isAdventureEntry(item.entry));
    const hybridCandidates = ranked.filter((item) => item.entry.line === 'hybrid');

    const chosen = [];
    const chosenIds = new Set();

    const pickFirstUnselected = (pool) => {
      for (let i = 0; i < pool.length; i += 1) {
        const candidate = pool[i].entry;
        if (!chosenIds.has(candidate.rewardId)) {
          chosen.push(candidate);
          chosenIds.add(candidate.rewardId);
          return true;
        }
      }
      return false;
    };

    // Enforce V20 dual-line guarantee: >= 1 slow-life AND >= 1 adventure/combat T4.
    const pickedLife = pickFirstUnselected(lifeCandidates) || pickFirstUnselected(hybridCandidates);
    const pickedAdventure =
      pickFirstUnselected(adventureCandidates) || pickFirstUnselected(hybridCandidates);

    const minRequired = Math.min(maxAllowed, Math.max(1, (pickedLife ? 1 : 0) + (pickedAdventure ? 1 : 0)));
    const rawTarget = Math.round(n * ratio);
    const targetCount = Math.min(maxAllowed, Math.max(minRequired, rawTarget));

    for (let i = 0; i < ranked.length && chosen.length < targetCount; i += 1) {
      const candidate = ranked[i].entry;
      if (!chosenIds.has(candidate.rewardId)) {
        chosen.push(candidate);
        chosenIds.add(candidate.rewardId);
      }
    }

    return chosen.sort((a, b) => compareAscii(a.rewardId, b.rewardId));
  }

  // T2 and T3 partial subset selection (>= 1 guaranteed, strictly < 100% whenever n >= 3).
  const minRequired = 1;
  const rawTarget = Math.round(n * ratio);
  const targetCount = Math.min(maxAllowed, Math.max(minRequired, rawTarget));

  return ranked
    .slice(0, targetCount)
    .map((item) => item.entry)
    .sort((a, b) => compareAscii(a.rewardId, b.rewardId));
}

/**
 * Generates the deterministic per-world partial loot availability table from the master
 * reward pool. Never exposes raw `worldSeed` and explicitly sets
 * `isChecklistExposedToPlayer: false`.
 *
 * @param {object} params
 * @param {string | number} params.worldSeed
 * @param {string} [params.worldId]
 * @param {string} [params.worldMode='free_random']
 * @param {Partial<Record<'T0'|'T1'|'T2'|'T3'|'T4'|number, number>>} [params.subsetRatios]
 * @param {object | ReadonlyArray<object>} [params.masterCatalog]
 */
export function generateWorldLootAvailability(params) {
  if (!params || typeof params !== 'object') {
    throw new TypeError('generateWorldLootAvailability requires a params object');
  }

  const normalizedSeed = normalizeWorldSeed(params.worldSeed);
  const worldMode =
    typeof params.worldMode === 'string' && params.worldMode.trim().length > 0
      ? params.worldMode.trim()
      : 'free_random';

  const worldId =
    typeof params.worldId === 'string' && params.worldId.trim().length > 0
      ? params.worldId.trim()
      : createIdentityId('world', {
          deterministicSeed: `world_loot_avail:${normalizedSeed}:${worldMode}`,
        });

  const ratios = resolveSubsetRatios(params.subsetRatios);
  const masterEntries = resolveCatalogEntries(params.masterCatalog);
  const originWorldDigest = computeShortDigest(normalizedSeed, 4);

  /** @type {Record<number, object[]>} */
  const entriesByTier = { 0: [], 1: [], 2: [], 3: [], 4: [] };
  const seenMasterIds = new Set();

  for (let i = 0; i < masterEntries.length; i += 1) {
    const entry = masterEntries[i];
    if (!entry || typeof entry !== 'object') continue;
    const rewardId = extractRewardId(entry);
    if (!rewardId || seenMasterIds.has(rewardId)) continue;
    const tier = Number(entry.rarityTier);
    if (!Number.isInteger(tier) || tier < 0 || tier > 4) continue;
    seenMasterIds.add(rewardId);
    entriesByTier[tier].push(entry);
  }

  const availableRewardIds = [];
  const availableByTier = {};
  const tradeMetadataById = {};

  for (const tier of ENCOUNTER_TIER_IDS) {
    const code = ENCOUNTER_TIER_META[tier].code;
    const selected = selectTierSubset(tier, normalizedSeed, entriesByTier[tier], ratios[code]);
    const tierIds = selected.map((e) => e.rewardId);
    availableByTier[code] = Object.freeze(tierIds);

    for (let i = 0; i < selected.length; i += 1) {
      const entry = selected[i];
      availableRewardIds.push(entry.rewardId);
      const canonicalCategory =
        normalizeRewardCategory(entry.category) || String(entry.category || 'unknown');
      tradeMetadataById[entry.rewardId] = Object.freeze({
        rewardId: entry.rewardId,
        category: canonicalCategory,
        rarityTier: entry.rarityTier,
        line: entry.line ?? 'adventure',
        binding: entry.binding ?? 'tradable',
        tradeEligibility: classifyRewardTradeEligibility(entry),
        originWorldDigest,
        provenanceEligible: Boolean(entry.provenanceEligible),
      });
    }
  }

  return deepFreeze({
    schemaVersion: WORLD_LOOT_AVAILABILITY_SCHEMA_VERSION,
    worldId,
    worldMode,
    originWorldDigest,
    subsetRatios: ratios,
    availableRewardIds,
    availableByTier,
    tradeMetadataById,
    isChecklistExposedToPlayer: false,
  });
}

/**
 * Checks whether a given reward definition ID is available in this world's loot pool.
 *
 * @param {object} availability
 * @param {string | object} rewardDefinitionId
 * @returns {boolean}
 */
export function isRewardAvailableInWorld(availability, rewardDefinitionId) {
  if (!availability || typeof availability !== 'object') return false;
  const rewardId = extractRewardId(rewardDefinitionId);
  if (!rewardId) return false;

  if (availability.tradeMetadataById && typeof availability.tradeMetadataById === 'object') {
    return Object.prototype.hasOwnProperty.call(availability.tradeMetadataById, rewardId);
  }
  if (Array.isArray(availability.availableRewardIds)) {
    return availability.availableRewardIds.includes(rewardId);
  }
  return false;
}

/**
 * Filters a list of candidate reward IDs or reward objects to those available in this world,
 * preserving exact original candidate order.
 *
 * @template T
 * @param {object} availability
 * @param {ReadonlyArray<T>} candidates
 * @returns {T[]}
 */
export function filterRewardsForWorld(availability, candidates) {
  if (!Array.isArray(candidates) || !availability || typeof availability !== 'object') {
    return [];
  }
  const filtered = [];
  for (let i = 0; i < candidates.length; i += 1) {
    const candidate = candidates[i];
    if (isRewardAvailableInWorld(availability, candidate)) {
      filtered.push(candidate);
    }
  }
  return filtered;
}

function getTierIdsFromAvailability(availability, tier) {
  const code = ENCOUNTER_TIER_META[tier].code;
  const raw =
    availability?.availableByTier?.[code] ??
    availability?.availableByTier?.[tier] ??
    availability?.availableByTier?.[String(tier)];
  return Array.isArray(raw) ? raw : [];
}

function computeSetOverlap(idsA, idsB) {
  const setA = new Set(idsA);
  const setB = new Set(idsB);
  const sharedIds = [];
  let onlyACount = 0;
  let onlyBCount = 0;

  for (const id of setA) {
    if (setB.has(id)) {
      sharedIds.push(id);
    } else {
      onlyACount += 1;
    }
  }
  for (const id of setB) {
    if (!setA.has(id)) {
      onlyBCount += 1;
    }
  }

  sharedIds.sort(compareAscii);
  const sharedCount = sharedIds.length;
  const unionCount = sharedCount + onlyACount + onlyBCount;
  const minSize = Math.min(setA.size, setB.size);
  const jaccard = unionCount > 0 ? sharedCount / unionCount : 0;
  const overlapCoefficient = minSize > 0 ? sharedCount / minSize : 0;

  return Object.freeze({
    countA: setA.size,
    countB: setB.size,
    sharedCount,
    unionCount,
    onlyACount,
    onlyBCount,
    jaccard,
    overlapCoefficient,
    sharedIds: Object.freeze(sharedIds),
  });
}

/**
 * Computes pairwise pool overlap metrics (Jaccard index, overlap coefficient, per-tier counts)
 * between two world loot availability snapshots to verify genuine world-to-world scarcity
 * and rare-pool diversity across seeds.
 *
 * @param {object} availA
 * @param {object} availB
 */
export function computeWorldLootOverlapMetrics(availA, availB) {
  if (!availA || typeof availA !== 'object' || !availB || typeof availB !== 'object') {
    throw new TypeError('computeWorldLootOverlapMetrics requires two availability objects');
  }

  const allA = Array.isArray(availA.availableRewardIds) ? availA.availableRewardIds : [];
  const allB = Array.isArray(availB.availableRewardIds) ? availB.availableRewardIds : [];

  const byTier = {};
  const rareA = [];
  const rareB = [];

  for (const tier of ENCOUNTER_TIER_IDS) {
    const code = ENCOUNTER_TIER_META[tier].code;
    const tierA = getTierIdsFromAvailability(availA, tier);
    const tierB = getTierIdsFromAvailability(availB, tier);
    byTier[code] = computeSetOverlap(tierA, tierB);
    if (tier >= 2) {
      rareA.push(...tierA);
      rareB.push(...tierB);
    }
  }

  const overall = computeSetOverlap(allA, allB);
  const rareTiers = computeSetOverlap(rareA, rareB);

  return deepFreeze({
    worldIdA: availA.worldId ?? null,
    worldIdB: availB.worldId ?? null,
    overall,
    rareTiers,
    byTier,
    overallJaccard: overall.jaccard,
    rareJaccard: rareTiers.jaccard,
    sameRarePool: rareTiers.unionCount > 0 && rareTiers.jaccard === 1,
  });
}
