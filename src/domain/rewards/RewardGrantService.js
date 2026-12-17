/**
 * @file src/domain/rewards/RewardGrantService.js
 * Authoritative single-writer reward settlement coordinator solving Astra P0-4 & Sections 2.6-2.10,
 * enhanced in W8-B7-04 with Per-World Partial Loot Availability, Cross-World ClaimBox Exemption,
 * Future-Trade Readiness Metadata (`tradeEligibility` + `originWorldDigest`), and Zero-Checklist
 * Personal Travel Journal (`DiscoveryJournalRules`) Witness Recording.
 *
 * Core guarantees:
 * 1. Read-only catalog authority: consumes `createDefaultRewardCatalog()` from `src/core/RewardCatalog.js`.
 * 2. Complete 6+1 category routing (never flattening rare rewards into generic stackable scrolls):
 *    - `weapon`               -> unique `inst_*` `PortableItem` + `ProvenanceStamp` into Inventory / ClaimBox
 *    - `armor_relic`          -> unique `inst_*` `PortableItem` + `ProvenanceStamp` into Inventory / ClaimBox
 *    - `skill_art`            -> character `progression.learnedSkillIds` (and `recipeIds` / `professionProgress`)
 *    - `rare_affix`           -> validated `MechanicAffix` attachment onto target item or unique inscription `inst_*`
 *    - `title`                -> character `possessions.titleIds` (single active display title, 0 combat stats)
 *    - `signature_appearance` -> character `possessions.wardrobe.unlockedAppearanceIds` (`permanentFullBodyGlow: false`)
 *    - `life_masterwork`      -> life domain unlock (`recipeIds`, `blueprintIds`, `companions`, or heirloom tool/seedling `inst_*`)
 * 3. Per-World Partial Loot Pool (`WorldLootAvailability`) & Future-Trade Readiness:
 *    - Enforces `isRewardAvailableInWorld` on native world drops when `WorldLootAvailability` is active
 *      for `worldId` (100% T0/T1 preserved; T2-T4 checked against world subset), while allowing explicit
 *      cross-world / ClaimBox / guest settlements cleanly.
 *    - Tags every granted item, unlock record, and receipt with `tradeEligibility`
 *      (`'tradeable_future' | 'character_bound'`) and 4-char uppercase `originWorldDigest` (0 raw `worldSeed`).
 * 4. World-unique 4-player co-op & Zero-Checklist Personal Travel Journal (`DiscoveryJournalRules`):
 *    - Uses `computeRewardClaimKey({ worldId, opportunityId, stageId, rewardSlotId, scope: 'world' })`
 *      for `world_unique` rewards so `beneficiaryId` is pinned to `__WORLD_SCOPE__:${worldId}`.
 *    - Mints strictly 1 world-unique physical entity while writing pure experienced 《行旅手札》 entries
 *      (`witnessRole: 'primary_recipient'` for the recipient and `witnessRole: 'companion_witness'` for
 *      all accompanying party teammates), guaranteed `assertNoChecklistLeak(view).ok === true`.
 * 5. Atomic Commit-After-Delivery, Full-Bag ClaimBox Protection & Offspring Lineage Separation.
 */

import {
  PROVENANCE_TRUST_DOMAINS,
  REWARD_BINDING_POLICIES,
  validateProvenanceStamp,
  validateTextHygiene,
} from '../../contracts/validators.js';
import {
  assertNoChecklistLeak,
  buildPersonalTravelJournalView,
  isExperiencedJournalEntry,
  normalizeJournalCategory,
  stripChecklistFieldsDeep,
} from '../../core/DiscoveryJournalRules.js';
import {
  assertValidIdentityId,
  computeDeterministicHash128,
  computeRewardClaimKey,
  computeShortDigest,
  createBlueprintId,
  createEncounterId,
  createInstanceId,
  isValidIdentityId,
} from '../../core/IdentityIds.js';
import {
  appendProvenanceTransfer,
  buildProvenanceStamp,
  createDefaultRewardCatalog,
  formatProvenanceSummary,
  normalizeRewardCategory,
  validateRewardPowerBudget,
} from '../../core/RewardCatalog.js';
import {
  classifyRewardTradeEligibility,
  generateWorldLootAvailability,
  isRewardAvailableInWorld,
} from '../../core/WorldLootAvailability.js';
import {
  ClaimBoxService,
  portableItemToInventoryEntrySpec,
} from './ClaimBoxService.js';
import { MechanicAffixRegistry } from './MechanicAffixRegistry.js';
import { professionCatalog } from '../professions/ProfessionCatalog.js';

const QUALITY_TO_CONTRACT_MAP = Object.freeze({
  worn: 'worn',
  common: 'common',
  fine: 'fine',
  superior: 'superior',
  masterwork: 'masterwork',
  heirloom: 'heirloom',
  exquisite: 'heirloom',
});

const PROVENANCE_CLASS_TO_CONTRACT_MAP = Object.freeze({
  mundane: 'mundane',
  standard: 'mundane',
  crafted_signed: 'crafted_signed',
  regional_craft: 'crafted_signed',
  regional_notable: 'regional_notable',
  named_encounter: 'regional_notable',
  world_unique: 'world_unique',
  lineage_descendant: 'lineage_descendant',
  season_verified: 'season_verified',
});

const SUBTYPES_REQUIRING_PHYSICAL_LIFE_ITEM = new Set([
  'rare_crop_strain',
  'heirloom_life_tool',
  'heirloom_instrument',
  'seedling',
  'fermentation_starter',
]);

const CROSS_WORLD_EXEMPT_CHANNELS = new Set([
  'claim_box',
  'cross_world',
  'cross_world_settlement',
  'guest_settlement',
]);

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const AUTH_RECEIPT_LOOKUP_KEYS = new Set(['receiptId', 'claimKey', 'transactionId', 'includeStaged']);

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isStrictPlainObject(v) {
  if (!isPlainObject(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isExactLookupString(v) {
  return typeof v === 'string' && v.length > 0 && v.length <= 512 && v.trim() === v && !DANGEROUS_KEYS.has(v);
}

function appendUniqueString(list, value) {
  if (!isNonEmptyString(value)) return;
  const trimmed = value.trim();
  if (!trimmed || DANGEROUS_KEYS.has(trimmed)) return;
  if (!list.includes(trimmed)) {
    list.push(trimmed);
  }
}

function resolveSkillArtProfession(catalog, rawProfessionId) {
  const trimmed = isNonEmptyString(rawProfessionId) ? rawProfessionId.trim() : '';
  if (!trimmed || DANGEROUS_KEYS.has(trimmed)) {
    return { ok: false, reason: 'INVALID_PROFESSION_ID' };
  }
  let res = null;
  if (catalog && typeof catalog.resolve === 'function') {
    try {
      res = catalog.resolve({ source: 'reward_catalog', id: trimmed });
    } catch {
      res = null;
    }
  }
  if (res && res.ok === true && res.kind === 'exact' && isNonEmptyString(res.professionId)) {
    const canonical = res.professionId.trim();
    return {
      ok: true,
      rawProfessionId: trimmed,
      professionKey: canonical,
      canonicalProfessionId: canonical,
      kind: 'exact',
      unlocksQualification: res.qualification?.unlocksQualification === true,
      roleRef: res.roleRef ?? null,
      ambiguous: Boolean(res.ambiguous),
    };
  }
  if (res && res.ok === true && res.kind === 'legacy_only') {
    const preserved = isNonEmptyString(res.qualification?.preservedKey)
      ? res.qualification.preservedKey.trim()
      : trimmed;
    return {
      ok: true,
      rawProfessionId: trimmed,
      professionKey: preserved,
      canonicalProfessionId: null,
      kind: 'legacy_only',
      unlocksQualification: false,
      roleRef: res.roleRef ?? null,
      ambiguous: Boolean(res.ambiguous),
    };
  }
  return {
    ok: true,
    rawProfessionId: trimmed,
    professionKey: trimmed,
    canonicalProfessionId: null,
    kind: res && res.ok === true && isNonEmptyString(res.kind) ? res.kind : 'unmapped',
    unlocksQualification: false,
    roleRef: null,
    ambiguous: Boolean(res?.ambiguous),
  };
}

function collectSkillArtRecipeAdditions(definition, skillId) {
  const out = [];
  if (
    definition.line === 'life' &&
    (definition.subtype?.includes('culinary') || definition.subtype?.includes('tailoring'))
  ) {
    appendUniqueString(out, skillId);
  }
  if (Array.isArray(definition.skillSpec?.recipeIds)) {
    for (let i = 0; i < definition.skillSpec.recipeIds.length; i += 1) {
      appendUniqueString(out, definition.skillSpec.recipeIds[i]);
    }
  }
  return out;
}

function collectSkillArtMasteryAdditions(definition, skillId) {
  const out = [];
  appendUniqueString(out, skillId);
  if (Array.isArray(definition.skillSpec?.masteryFlags)) {
    for (let i = 0; i < definition.skillSpec.masteryFlags.length; i += 1) {
      appendUniqueString(out, definition.skillSpec.masteryFlags[i]);
    }
  }
  return out;
}

function mergeSkillArtProfessionProgress(list, resolved, masteryAdditions) {
  const matchKeys = new Set([resolved.professionKey]);
  if (resolved.kind === 'exact' && resolved.rawProfessionId !== resolved.professionKey) {
    matchKeys.add(resolved.rawProfessionId);
  }

  let firstMatchIdx = -1;
  let mergedRank = 1;
  let hasRank = false;
  let mergedExperience = 0;
  const mergedFlags = [];
  const nextList = [];

  for (let i = 0; i < list.length; i += 1) {
    const entry = list[i];
    if (entry && isPlainObject(entry) && typeof entry.professionId === 'string' && matchKeys.has(entry.professionId)) {
      if (typeof entry.rank === 'number' && Number.isInteger(entry.rank) && entry.rank >= 0) {
        mergedRank = hasRank ? Math.max(mergedRank, entry.rank) : entry.rank;
        hasRank = true;
      }
      if (typeof entry.experience === 'number' && Number.isFinite(entry.experience) && entry.experience >= 0) {
        mergedExperience = Math.max(mergedExperience, entry.experience);
      }
      if (Array.isArray(entry.masteryFlags)) {
        for (let j = 0; j < entry.masteryFlags.length; j += 1) {
          appendUniqueString(mergedFlags, entry.masteryFlags[j]);
        }
      }
      if (firstMatchIdx < 0) {
        firstMatchIdx = nextList.length;
        nextList.push(null);
      }
      continue;
    }
    nextList.push(entry);
  }

  for (let i = 0; i < masteryAdditions.length; i += 1) {
    appendUniqueString(mergedFlags, masteryAdditions[i]);
  }

  const mergedEntry = {
    professionId: resolved.professionKey,
    rank: hasRank ? mergedRank : 1,
    experience: mergedExperience,
    masteryFlags: mergedFlags,
  };

  if (firstMatchIdx >= 0) {
    nextList[firstMatchIdx] = mergedEntry;
  } else {
    nextList.push(mergedEntry);
  }

  list.length = 0;
  for (let i = 0; i < nextList.length; i += 1) {
    list.push(nextList[i]);
  }
  return mergedEntry;
}

function extractSkillArtMetadata(definition, catalog) {
  if (!isPlainObject(definition) || normalizeRewardCategory(definition.category) !== 'skill_art') {
    return null;
  }
  const skillId = isNonEmptyString(definition.skillSpec?.skillId)
    ? definition.skillSpec.skillId.trim()
    : isNonEmptyString(definition.rewardId)
      ? definition.rewardId.trim()
      : null;
  if (!skillId) return null;
  const hasProfession = isNonEmptyString(definition.skillSpec?.professionId);
  const resolved = hasProfession
    ? resolveSkillArtProfession(catalog, definition.skillSpec.professionId)
    : null;
  if (resolved && !resolved.ok) return null;
  return deepFreeze({
    skillId,
    actionCost: definition.skillSpec?.actionCost || 'action',
    rawProfessionId: resolved ? resolved.rawProfessionId : null,
    professionKey: resolved ? resolved.professionKey : null,
    canonicalProfessionId: resolved ? resolved.canonicalProfessionId : null,
    resolutionKind: resolved ? resolved.kind : null,
    unlocksQualification: resolved ? resolved.unlocksQualification : false,
    masteryOnly: true,
    autoActivate: false,
    masteryFlags: collectSkillArtMasteryAdditions(definition, skillId),
    recipeIds: collectSkillArtRecipeAdditions(definition, skillId),
  });
}

function sanitizeDisplayString(raw, fallback = '') {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/\s+\u00b7\s+|\s+\u00b7|\u00b7\s+/g, ' - ')
    .replace(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/gu, '')
    .trim();
  return cleaned || fallback;
}

function deepCloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function captureObjectState(target) {
  const entries = [];
  for (const key of Object.keys(target)) {
    const val = target[key];
    if (val === undefined) {
      entries.push([key, undefined, false]);
    } else if (typeof val === 'function' || typeof val === 'symbol') {
      entries.push([key, val, false]);
    } else {
      entries.push([key, deepCloneJson(val), true]);
    }
  }
  return entries;
}

function restoreObjectStateInPlace(target, entries) {
  const keep = new Set();
  for (let i = 0; i < entries.length; i += 1) {
    keep.add(entries[i][0]);
  }
  for (const key of Object.keys(target)) {
    if (!keep.has(key)) {
      delete target[key];
    }
  }
  for (let i = 0; i < entries.length; i += 1) {
    const [key, val, isJson] = entries[i];
    target[key] = isJson ? deepCloneJson(val) : val;
  }
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) deepFreeze(value[i], seen);
    return Object.freeze(value);
  }
  for (const key of Object.keys(value)) deepFreeze(value[key], seen);
  return Object.freeze(value);
}

function normalizeFourCharHexDigest(candidate) {
  if (typeof candidate !== 'string') return null;
  const cleaned = candidate.trim().toUpperCase().replace(/[^A-F0-9]/g, '');
  return cleaned.length >= 4 ? cleaned.slice(0, 4) : null;
}

/**
 * Resolves a safe 4-character uppercase `originWorldDigest` without ever leaking raw `worldSeed`.
 */
export function resolveSafeOriginWorldDigest({
  request = null,
  activeWorldAvailability = null,
  provenance = null,
  fallbackSeed = 'CINDER-7042-CROWN',
} = {}) {
  const fromProvenance = normalizeFourCharHexDigest(provenance?.originSeedDigest);
  if (fromProvenance) return fromProvenance;

  const fromReqExplicit = normalizeFourCharHexDigest(
    request?.originWorldDigest || request?.provenanceContext?.originSeedDigest
  );
  if (fromReqExplicit && !isNonEmptyString(request?.worldSeed)) {
    return fromReqExplicit;
  }

  const fromAvail = normalizeFourCharHexDigest(activeWorldAvailability?.originWorldDigest);
  if (fromAvail && !isNonEmptyString(request?.worldSeed)) {
    return fromAvail;
  }

  const seedSource = isNonEmptyString(request?.worldSeed)
    ? request.worldSeed.trim()
    : fromAvail
      ? null
      : String(fallbackSeed || 'CINDER-7042-CROWN');
  if (!seedSource && fromAvail) return fromAvail;
  return computeShortDigest(seedSource, 4);
}

/**
 * Maps any RewardDefinition into one of the 7 literary `DiscoveryJournalRules` categories:
 * `'encounter' | 'ecology' | 'flora_craft' | 'cuisine' | 'artisan' | 'landmark' | 'relic'`.
 */
export function resolveRewardJournalCategory(definition) {
  if (!isPlainObject(definition)) {
    return normalizeJournalCategory('relic');
  }
  const cat = normalizeRewardCategory(definition.category) || String(definition.category || '');
  const subtype = String(definition.subtype || '').toLowerCase();
  const lifeDomain = String(definition.lifeSpec?.lifeDomain || '').toLowerCase();
  const profId = String(definition.skillSpec?.professionId || '').toLowerCase();

  if (cat === 'weapon' || cat === 'armor_relic' || cat === 'rare_affix') {
    return normalizeJournalCategory('relic');
  }
  if (cat === 'signature_appearance') {
    return normalizeJournalCategory('artisan');
  }
  if (cat === 'title') {
    return normalizeJournalCategory('encounter');
  }
  if (cat === 'skill_art') {
    if (subtype.includes('culinary') || profId.includes('cook')) {
      return normalizeJournalCategory('cuisine');
    }
    if (subtype.includes('horticulture') || profId.includes('farm')) {
      return normalizeJournalCategory('flora_craft');
    }
    if (
      subtype.includes('tailor') ||
      subtype.includes('profession') ||
      profId.includes('tailor') ||
      profId.includes('mason')
    ) {
      return normalizeJournalCategory('artisan');
    }
    return normalizeJournalCategory('encounter');
  }
  if (cat === 'life_masterwork') {
    if (subtype === 'rare_companion' || lifeDomain.includes('husbandry') || lifeDomain.includes('companion')) {
      return normalizeJournalCategory('ecology');
    }
    if (subtype === 'recipe' || lifeDomain.includes('cooking') || lifeDomain.includes('tavern_cooking')) {
      return normalizeJournalCategory('cuisine');
    }
    if (subtype === 'rare_crop_strain' || subtype === 'seedling' || lifeDomain.includes('farm')) {
      return normalizeJournalCategory('flora_craft');
    }
    return normalizeJournalCategory('artisan');
  }
  return normalizeJournalCategory('relic');
}

/**
 * Strips null optional identity/signature properties from `buildProvenanceStamp()` output
 * so the stamp satisfies `validateProvenanceStamp()` in `src/contracts/validators.js` 100%.
 */
export function normalizeContractProvenanceStamp(rawStamp) {
  const copy = deepCloneJson(rawStamp);
  if (copy.creatorPassportId === null) delete copy.creatorPassportId;
  if (copy.creatorDisplayName === null) delete copy.creatorDisplayName;
  if (copy.issuerId === null) delete copy.issuerId;
  if (copy.signature === null) delete copy.signature;
  if (copy.itemDisplayName === null) delete copy.itemDisplayName;
  if (copy.sourceQuestFallbackName === null) delete copy.sourceQuestFallbackName;
  if (copy.sourceLocationFallbackName === null) delete copy.sourceLocationFallbackName;

  const check = validateProvenanceStamp(copy, 'provenance');
  if (!check.ok) {
    throw new Error(
      `ProvenanceStamp failed contract validation: ${check.errors.map((e) => `${e.path}[${e.code}]: ${e.message}`).join('; ')}`
    );
  }
  return deepFreeze(copy);
}

/**
 * Resolves any raw encounter or quest identifier into a valid `enc_*` EncounterId.
 */
export function ensureCanonicalEncounterId(rawEncounterOrQuestId) {
  if (isValidIdentityId(rawEncounterOrQuestId, 'encounter')) {
    return rawEncounterOrQuestId;
  }
  const seed = isNonEmptyString(rawEncounterOrQuestId)
    ? rawEncounterOrQuestId.trim()
    : 'frontier_encounter';
  return createEncounterId({ deterministicSeed: `quest_or_encounter:${seed}` });
}

/**
 * Maps a RewardDefinition into the canonical three-axis `RewardClassification` contract.
 */
export function buildRewardClassification(definition, options = {}) {
  const tier = Math.max(0, Math.min(4, Math.floor(Number(definition?.rarityTier ?? 0))));
  const rawQual = definition?.defaultItemQuality || 'common';
  let itemQuality = QUALITY_TO_CONTRACT_MAP[rawQual] || 'common';
  if (rawQual === 'exquisite' && tier === 3 && definition?.uniqueScope !== 'world') {
    itemQuality = 'superior';
  }
  let provenanceClass =
    PROVENANCE_CLASS_TO_CONTRACT_MAP[definition?.provenanceClass] || 'mundane';
  if (options.isOffspring) {
    provenanceClass = 'lineage_descendant';
  } else if (options.trustDomain === 'verified' && provenanceClass !== 'mundane') {
    provenanceClass = 'season_verified';
  }
  return Object.freeze({
    encounterTier: /** @type {0|1|2|3|4} */ (tier),
    itemQuality,
    provenanceClass,
  });
}

/**
 * Resolves canonical `RewardGrantScope` (`'world_unique' | 'per_player' | 'shared_witness'`)
 * and corresponding `computeRewardClaimKey` scope token (`'world' | 'passport' | 'shared_world'`).
 */
export function resolveGrantAndClaimKeyScope(definition, requestedScope = null) {
  const req = isNonEmptyString(requestedScope) ? requestedScope.trim().toLowerCase() : '';
  const defUnique = isNonEmptyString(definition?.uniqueScope)
    ? definition.uniqueScope.trim().toLowerCase()
    : '';
  const defGrant = isNonEmptyString(definition?.grantScope)
    ? definition.grantScope.trim().toLowerCase()
    : '';

  if (
    req === 'world_unique' ||
    req === 'world' ||
    (!req && (defUnique === 'world' || defGrant === 'world_unique'))
  ) {
    return Object.freeze({
      grantScope: 'world_unique',
      claimKeyScope: 'world',
    });
  }

  if (req === 'shared_witness' || req === 'shared_world' || defGrant === 'shared_witness') {
    return Object.freeze({
      grantScope: 'shared_witness',
      claimKeyScope: 'passport',
    });
  }

  return Object.freeze({
    grantScope: 'per_player',
    claimKeyScope: 'passport',
  });
}

/**
 * Ensures a target character passport object has initialized progression, possessions,
 * wardrobe, claimBox, and provenanceRefs slices so all 6+1 reward categories land cleanly.
 */
export function ensurePassportRewardSlices(passport, fallbackPassportId = null) {
  const target = isPlainObject(passport) ? passport : {};
  if (!isNonEmptyString(target.passportId) && isNonEmptyString(fallbackPassportId)) {
    target.passportId = fallbackPassportId;
  }
  if (!isPlainObject(target.progression)) {
    target.progression = {};
  }
  if (!Array.isArray(target.progression.learnedSkillIds)) {
    target.progression.learnedSkillIds = [];
  }
  if (!Array.isArray(target.progression.professionProgress)) {
    target.progression.professionProgress = [];
  }
  if (!Array.isArray(target.progression.recipeIds)) {
    target.progression.recipeIds = [];
  }
  if (!Array.isArray(target.progression.blueprintIds)) {
    target.progression.blueprintIds = [];
  }

  if (!isPlainObject(target.possessions)) {
    target.possessions = {};
  }
  if (!Array.isArray(target.possessions.inventory)) {
    target.possessions.inventory = [];
  }
  if (!isPlainObject(target.possessions.equippedBySlot)) {
    target.possessions.equippedBySlot = {};
  }
  if (!isPlainObject(target.possessions.wardrobe)) {
    target.possessions.wardrobe = {
      unlockedGarmentIds: [],
      unlockedDyeIds: [],
      unlockedAppearanceIds: [],
      activePresetId: null,
    };
  } else {
    if (!Array.isArray(target.possessions.wardrobe.unlockedGarmentIds)) {
      target.possessions.wardrobe.unlockedGarmentIds = [];
    }
    if (!Array.isArray(target.possessions.wardrobe.unlockedDyeIds)) {
      target.possessions.wardrobe.unlockedDyeIds = [];
    }
    if (!Array.isArray(target.possessions.wardrobe.unlockedAppearanceIds)) {
      target.possessions.wardrobe.unlockedAppearanceIds = [];
    }
  }
  if (!Array.isArray(target.possessions.companions)) {
    target.possessions.companions = [];
  }
  if (!Array.isArray(target.possessions.mounts)) {
    target.possessions.mounts = [];
  }
  if (!Array.isArray(target.possessions.titleIds)) {
    target.possessions.titleIds = [];
  }
  if (target.possessions.activeTitleId === undefined) {
    target.possessions.activeTitleId = null;
  }
  if (!Array.isArray(target.possessions.packedBlueprints)) {
    target.possessions.packedBlueprints = [];
  }

  if (!Array.isArray(target.claimBox)) {
    target.claimBox = [];
  }
  if (!Array.isArray(target.provenanceRefs)) {
    target.provenanceRefs = [];
  }
  return target;
}

export class RewardGrantService {
  /**
   * @param {object} [options]
   * @param {import('../../core/RewardCatalog.js').RewardCatalog} [options.rewardCatalog]
   * @param {ReadonlyArray<object>} [options.extraRewardDefinitions]
   * @param {ClaimBoxService} [options.claimBoxService]
   * @param {MechanicAffixRegistry} [options.mechanicAffixRegistry]
   * @param {import('../inventory/InventoryService.js').InventoryService | null} [options.inventoryService]
   * @param {import('../../core/EventBus.js').EventBus | null} [options.eventBus]
   * @param {string} [options.defaultWorldId]
   * @param {string} [options.defaultWorldName='晨星四国大陆']
   * @param {string} [options.defaultWorldSeed='CINDER-7042-CROWN']
   * @param {object} [options.worldLootAvailability]
   * @param {Record<string, object>} [options.worldLootAvailabilityByWorldId]
   * @param {boolean} [options.enforceWorldLootAvailability=false]
   * @param {number} [options.generatorVersion=3]
   * @param {number} [options.initialWorldRevision=0]
   * @param {'personal' | 'friends' | 'verified'} [options.defaultTrustDomain='personal']
   */
  constructor(options = {}) {
    this._catalog =
      options.rewardCatalog ||
      createDefaultRewardCatalog(options.extraRewardDefinitions || []);
    this._professionCatalog =
      options.professionCatalog && typeof options.professionCatalog.resolve === 'function'
        ? options.professionCatalog
        : professionCatalog;
    this._claimBox = options.claimBoxService || new ClaimBoxService(options);
    this._affixRegistry =
      options.mechanicAffixRegistry ||
      new MechanicAffixRegistry({ rewardCatalog: this._catalog });
    this._inventoryService = options.inventoryService ?? null;
    this._eventBus = options.eventBus ?? null;

    this._defaultWorldId = isValidIdentityId(options.defaultWorldId, 'world')
      ? options.defaultWorldId
      : null;
    this._defaultWorldName = sanitizeDisplayString(options.defaultWorldName, '晨星四国大陆');
    this._defaultWorldSeed = isNonEmptyString(options.defaultWorldSeed)
      ? options.defaultWorldSeed.trim()
      : 'CINDER-7042-CROWN';
    this._generatorVersion =
      Number.isInteger(options.generatorVersion) && options.generatorVersion >= 1
        ? options.generatorVersion
        : 3;
    this._worldRevision =
      Number.isInteger(options.initialWorldRevision) && options.initialWorldRevision >= 0
        ? options.initialWorldRevision
        : 0;
    this._defaultTrustDomain = PROVENANCE_TRUST_DOMAINS.includes(options.defaultTrustDomain)
      ? options.defaultTrustDomain
      : 'personal';
    this._clockUtcFn =
      typeof options.nowUtcFn === 'function' ? options.nowUtcFn : () => new Date().toISOString();

    this._enforceWorldLootAvailability = Boolean(options.enforceWorldLootAvailability);
    this._defaultWorldLootAvailability = isPlainObject(options.worldLootAvailability)
      ? options.worldLootAvailability
      : null;
    /** @type {Map<string, object>} worldId -> WorldLootAvailability */
    this._worldLootAvailabilityByWorld = new Map();
    if (this._defaultWorldLootAvailability) {
      if (isValidIdentityId(this._defaultWorldLootAvailability.worldId, 'world')) {
        this._worldLootAvailabilityByWorld.set(
          this._defaultWorldLootAvailability.worldId,
          this._defaultWorldLootAvailability
        );
      }
      if (this._defaultWorldId) {
        this._worldLootAvailabilityByWorld.set(
          this._defaultWorldId,
          this._defaultWorldLootAvailability
        );
      }
    }
    if (isPlainObject(options.worldLootAvailabilityByWorldId)) {
      for (const [wId, avail] of Object.entries(options.worldLootAvailabilityByWorldId)) {
        if (isValidIdentityId(wId, 'world') && isPlainObject(avail)) {
          this._worldLootAvailabilityByWorld.set(wId, avail);
        }
      }
    }

    /** @type {Map<string, object>} passportId -> CharacterPassport-like slice */
    this._registeredPassports = new Map();
    /** @type {Map<string, Readonly<object>>} claimKey -> RewardGrantReceipt */
    this._receiptsByClaimKey = new Map();
    /** @type {Map<string, Readonly<object>>} transactionId -> RewardGrantReceipt */
    this._receiptsByTransactionId = new Map();
    /** @type {Map<string, Readonly<object>>} receiptId -> RewardGrantReceipt */
    this._receiptsByReceiptId = new Map();
    /** @type {Set<string>} claimKeys currently staged inside an uncommitted deferred savepoint */
    this._stagedClaimKeys = new Set();
    /** @type {Map<string, Set<string>>} worldId -> Set<rewardDefinitionId | claimKey> */
    this._claimedWorldUniquesByWorld = new Map();
    /** @type {Map<string, object>} `${passportId}::${lifeKey}` -> unlocked life masterwork record */
    this._lifeKnowledgeLedger = new Map();
    /** @type {Map<string, object>} passportId -> DiscoveryCodexSummary */
    this._discoveryCodexByPassport = new Map();
    /** @type {Map<string, Array<object>>} passportId -> experienced Personal Travel Journal entries */
    this._journalEntriesByPassport = new Map();

    this._receiptSequence = 0;
    this._deferredPublishStack = [];
    /** @type {Array<object>} */
    this._activeSavepoints = [];
  }

  get catalog() {
    return this._catalog;
  }

  get claimBoxService() {
    return this._claimBox;
  }

  get mechanicAffixRegistry() {
    return this._affixRegistry;
  }

  getWorldRevision() {
    return this._worldRevision;
  }

  /**
   * Registers or generates a `WorldLootAvailability` partial loot pool for `worldId`.
   */
  registerWorldLootAvailability(worldId, availabilityOrParams = {}) {
    assertValidIdentityId(worldId, 'world', 'worldId');
    const resolved =
      isPlainObject(availabilityOrParams) && Array.isArray(availabilityOrParams.availableRewardIds)
        ? availabilityOrParams
        : generateWorldLootAvailability({
            ...(isPlainObject(availabilityOrParams) ? availabilityOrParams : {}),
            worldId,
            worldSeed:
              (isPlainObject(availabilityOrParams) && availabilityOrParams.worldSeed) ||
              (typeof availabilityOrParams === 'string' ? availabilityOrParams : this._defaultWorldSeed),
            masterCatalog:
              (isPlainObject(availabilityOrParams) && availabilityOrParams.masterCatalog) ||
              this._catalog,
          });
    this._worldLootAvailabilityByWorld.set(worldId, resolved);
    return resolved;
  }

  getWorldLootAvailability(worldId) {
    if (this._worldLootAvailabilityByWorld.has(worldId)) {
      return this._worldLootAvailabilityByWorld.get(worldId);
    }
    if (worldId && worldId === this._defaultWorldId && this._defaultWorldLootAvailability) {
      return this._defaultWorldLootAvailability;
    }
    return null;
  }

  _resolveActiveWorldLootAvailability(worldId, request = {}) {
    if (isPlainObject(request.worldLootAvailability)) {
      return request.worldLootAvailability;
    }
    const existing = this.getWorldLootAvailability(worldId);
    if (existing) return existing;
    if (this._enforceWorldLootAvailability || request.enforceWorldLootAvailability === true) {
      const generated = generateWorldLootAvailability({
        worldId,
        worldSeed: isNonEmptyString(request.worldSeed)
          ? request.worldSeed.trim()
          : this._defaultWorldSeed,
        masterCatalog: this._catalog,
      });
      this._worldLootAvailabilityByWorld.set(worldId, generated);
      return generated;
    }
    return null;
  }

  registerPassport(passport) {
    if (!isPlainObject(passport)) {
      throw new TypeError('registerPassport requires a passport object');
    }
    assertValidIdentityId(passport.passportId, 'passport', 'passport.passportId');
    this._trackExternalObject(passport);
    ensurePassportRewardSlices(passport);
    this._registeredPassports.set(passport.passportId, passport);
    return passport;
  }

  getPassport(passportId) {
    return this._registeredPassports.get(passportId) || null;
  }

  getReceiptByClaimKey(claimKey) {
    return this._receiptsByClaimKey.get(claimKey) || null;
  }

  getReceiptByTransactionId(transactionId) {
    return this._receiptsByTransactionId.get(transactionId) || null;
  }

  /**
   * Read-only authoritative reward receipt lookup for downstream projections
   * (e.g. ProfessionProgress). Returns `null` while staged inside an uncommitted
   * deferred savepoint unless `lookup.includeStaged === true`.
   */
  getAuthoritativeReceipt(lookup) {
    let receipt = null;
    let includeStaged = false;

    if (typeof lookup === 'string') {
      if (!isExactLookupString(lookup)) return null;
      receipt =
        this._receiptsByReceiptId.get(lookup) ||
        this._receiptsByClaimKey.get(lookup) ||
        this._receiptsByTransactionId.get(lookup) ||
        null;
    } else if (isStrictPlainObject(lookup)) {
      const keys = Reflect.ownKeys(lookup);
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        if (typeof key !== 'string' || DANGEROUS_KEYS.has(key) || !AUTH_RECEIPT_LOOKUP_KEYS.has(key)) {
          return null;
        }
        const desc = Object.getOwnPropertyDescriptor(lookup, key);
        if (!desc || !desc.enumerable || !Object.prototype.hasOwnProperty.call(desc, 'value')) {
          return null;
        }
      }
      if (lookup.includeStaged !== undefined) {
        if (typeof lookup.includeStaged !== 'boolean') return null;
        includeStaged = lookup.includeStaged;
      }
      const hasReceiptId = lookup.receiptId !== undefined && lookup.receiptId !== null;
      const hasClaimKey = lookup.claimKey !== undefined && lookup.claimKey !== null;
      const hasTxId = lookup.transactionId !== undefined && lookup.transactionId !== null;
      if (!hasReceiptId && !hasClaimKey && !hasTxId) return null;
      if (hasReceiptId && !isExactLookupString(lookup.receiptId)) return null;
      if (hasClaimKey && !isExactLookupString(lookup.claimKey)) return null;
      if (hasTxId && !isExactLookupString(lookup.transactionId)) return null;

      if (hasReceiptId) {
        receipt = this._receiptsByReceiptId.get(lookup.receiptId) || null;
        if (!receipt) return null;
      }
      if (hasClaimKey) {
        const byClaim = this._receiptsByClaimKey.get(lookup.claimKey) || null;
        if (!byClaim || (receipt && byClaim.receiptId !== receipt.receiptId)) return null;
        receipt = byClaim;
      }
      if (hasTxId) {
        const byTx = this._receiptsByTransactionId.get(lookup.transactionId) || null;
        if (!byTx || (receipt && byTx.receiptId !== receipt.receiptId)) return null;
        receipt = byTx;
      }
    } else {
      return null;
    }

    if (!receipt) return null;
    const isStaged = this._stagedClaimKeys.has(receipt.claimKey);
    if (isStaged && !includeStaged) return null;
    const definition = this._catalog.get(receipt.rewardDefinitionId) || null;
    const skillArt = definition ? extractSkillArtMetadata(definition, this._professionCatalog) : null;
    return deepFreeze({
      ...deepCloneJson(receipt),
      committed: !isStaged,
      staged: isStaged,
      ...(skillArt ? { skillArt } : {}),
    });
  }

  getDiscoveryCodex(passportId) {
    const rec = this._discoveryCodexByPassport.get(passportId);
    if (!rec) return null;
    const clean = stripChecklistFieldsDeep(deepCloneJson(rec));
    const check = assertNoChecklistLeak(clean);
    if (!check.ok) {
      throw new Error(`DiscoveryCodex checklist leak: ${check.violations.join('; ')}`);
    }
    return deepFreeze(clean);
  }

  /**
   * Builds a pure zero-checklist Personal Travel Journal view (`DiscoveryJournalRules`)
   * containing ONLY rewards/encounters actually obtained or co-witnessed by `passportId`.
   */
  getPersonalTravelJournal(passportId, options = {}) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    const rawList = stripChecklistFieldsDeep(this._journalEntriesByPassport.get(passportId) || []);
    const view = buildPersonalTravelJournalView(rawList, {
      ...options,
      passportId,
    });
    const leakCheck = assertNoChecklistLeak(view);
    if (!leakCheck.ok) {
      throw new Error(`PersonalTravelJournal checklist leak: ${leakCheck.violations.join('; ')}`);
    }
    return deepFreeze(view);
  }

  /**
   * Lists raw sanitized experienced journal records for `passportId`, preserving
   * `witnessRole` (`'primary_recipient' | 'companion_witness'`), `tradeEligibility`,
   * and `originWorldDigest`.
   */
  getExperiencedJournalEntries(passportId) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    const list = stripChecklistFieldsDeep(
      (this._journalEntriesByPassport.get(passportId) || []).filter(isExperiencedJournalEntry)
    );
    const leakCheck = assertNoChecklistLeak(list);
    if (!leakCheck.ok) {
      throw new Error(`Experienced journal entries checklist leak: ${leakCheck.violations.join('; ')}`);
    }
    return deepFreeze(list);
  }

  getLifeKnowledgeUnlocks(passportId) {
    const out = [];
    const prefix = `${passportId}::`;
    for (const [k, v] of this._lifeKnowledgeLedger.entries()) {
      if (k.startsWith(prefix)) {
        out.push(deepCloneJson(v));
      }
    }
    return deepFreeze(out);
  }

  listClaimedWorldUniques(worldId) {
    const set = this._claimedWorldUniquesByWorld.get(worldId);
    return Object.freeze(set ? Array.from(set) : []);
  }

  /**
   * Withdraws a pending `ClaimBox` entry while visiting or residing in any world
   * (cross-world ClaimBox exemption: even if the current world's `WorldLootAvailability`
   * does not drop this item natively, previously earned ClaimBox holdings always withdraw cleanly).
   */
  claimFromBoxInAnyWorld(params = {}) {
    const res = this._claimBox.claimEntry(params);
    if (!res.ok) return res;
    const itemInst = res.entry?.itemInstance || res.portableItem || null;
    return deepFreeze({
      ...res,
      ...(itemInst ? { portableItem: itemInst } : {}),
      crossWorldExempt: true,
    });
  }

  /**
   * Selects at most ONE active displayed social title for a character (Section 2.7D).
   * Never modifies combat stats.
   */
  setDisplayedTitle(passportOrId, titleId) {
    if (isPlainObject(passportOrId)) {
      this._trackExternalObject(passportOrId);
    } else {
      this._trackExternalObject(this._registeredPassports.get(passportOrId));
    }
    const passport = isPlainObject(passportOrId)
      ? ensurePassportRewardSlices(passportOrId)
      : this._registeredPassports.get(passportOrId);
    if (!passport) {
      return Object.freeze({ ok: false, code: 'PASSPORT_NOT_FOUND', message: 'Passport not found' });
    }
    if (titleId === null) {
      passport.possessions.activeTitleId = null;
      return Object.freeze({ ok: true, activeTitleId: null });
    }
    const cleanId = isNonEmptyString(titleId) ? titleId.trim() : '';
    if (!passport.possessions.titleIds.includes(cleanId)) {
      return Object.freeze({
        ok: false,
        code: 'TITLE_NOT_UNLOCKED',
        message: `Title "${cleanId}" has not been unlocked by this character`,
      });
    }
    passport.possessions.activeTitleId = cleanId;
    return Object.freeze({ ok: true, activeTitleId: cleanId });
  }

  /**
   * Authoritative idempotent reward grant transaction.
   */
  grant(request = {}) {
    if (!isPlainObject(request)) {
      return this._failure('INVALID_REQUEST', 'RewardGrantService.grant requires a request object');
    }

    const worldId = request.worldId ?? request.provenanceContext?.originWorldId ?? this._defaultWorldId;
    if (!isValidIdentityId(worldId, 'world')) {
      return this._failure('INVALID_WORLD_ID', `Valid world_* worldId is required, received "${String(worldId)}"`);
    }

    const recipientPassportId = request.recipientPassportId;
    if (!isValidIdentityId(recipientPassportId, 'passport')) {
      return this._failure(
        'INVALID_PASSPORT_ID',
        `Valid pass_* recipientPassportId is required, received "${String(recipientPassportId)}"`
      );
    }

    const rewardDefinitionId = isNonEmptyString(request.rewardDefinitionId)
      ? request.rewardDefinitionId.trim()
      : isNonEmptyString(request.rewardId)
        ? request.rewardId.trim()
        : '';
    if (!rewardDefinitionId) {
      return this._failure('MISSING_REWARD_DEFINITION_ID', 'rewardDefinitionId is required');
    }

    const definition = this._catalog.get(rewardDefinitionId);
    if (!definition) {
      return this._failure(
        'UNKNOWN_REWARD_DEFINITION',
        `Reward "${rewardDefinitionId}" is not registered in RewardCatalog`
      );
    }

    const budgetCheck = validateRewardPowerBudget(definition);
    if (!budgetCheck.valid) {
      return this._failure(
        'POWER_BUDGET_VIOLATION',
        budgetCheck.errors.map((e) => e.message).join('; ')
      );
    }

    const { grantScope, claimKeyScope } = resolveGrantAndClaimKeyScope(
      definition,
      request.grantScope ?? request.scope
    );

    const sourceChannelNorm = isNonEmptyString(request.sourceChannel)
      ? request.sourceChannel.trim().toLowerCase()
      : '';
    const isCrossWorldExempt = Boolean(
      request.allowCrossWorldGrant === true ||
        request.isCrossWorldSettlement === true ||
        CROSS_WORLD_EXEMPT_CHANNELS.has(sourceChannelNorm) ||
        grantScope === 'shared_witness'
    );

    const activeWorldAvailability = this._resolveActiveWorldLootAvailability(worldId, request);
    if (
      activeWorldAvailability &&
      !isCrossWorldExempt &&
      definition.rarityTier >= 2 &&
      !isRewardAvailableInWorld(activeWorldAvailability, definition.rewardId)
    ) {
      return this._failure(
        'REWARD_NOT_IN_WORLD_LOOT_SUBSET',
        `当前世界未孕育此稀有奖励 (${definition.rewardId})`,
        {
          worldId,
          rewardDefinitionId: definition.rewardId,
          originWorldDigest: activeWorldAvailability.originWorldDigest,
        }
      );
    }

    const transactionId = isNonEmptyString(request.transactionId)
      ? request.transactionId.trim()
      : null;
    if (transactionId && this._receiptsByTransactionId.has(transactionId)) {
      const prev = this._receiptsByTransactionId.get(transactionId);
      const replayReceipt = deepFreeze({ ...deepCloneJson(prev), idempotentReplay: true });
      return deepFreeze({
        ok: true,
        idempotentReplay: true,
        receipt: replayReceipt,
        deliveryTarget: replayReceipt.deliveryTarget,
      });
    }

    const rawOpportunityId = isNonEmptyString(request.opportunityId)
      ? request.opportunityId.trim()
      : isNonEmptyString(request.sourceEncounterId)
        ? request.sourceEncounterId.trim()
        : isNonEmptyString(request.provenanceContext?.sourceEncounterId)
          ? request.provenanceContext.sourceEncounterId.trim()
          : `opp_${rewardDefinitionId}`;
    const canonicalOpportunityId = ensureCanonicalEncounterId(rawOpportunityId);
    const stageId = isNonEmptyString(request.stageId) ? request.stageId.trim() : 'final';
    const rewardSlotId = isNonEmptyString(request.rewardSlotId)
      ? request.rewardSlotId.trim()
      : rewardDefinitionId;

    const claimKey = isNonEmptyString(request.claimKey)
      ? request.claimKey.trim()
      : computeRewardClaimKey({
          worldId,
          opportunityId: canonicalOpportunityId,
          stageId,
          rewardSlotId,
          scope: claimKeyScope,
          beneficiaryId: recipientPassportId,
        });

    // Also guard per-world unique rewardDefinitionId so changing stageId/portal cannot re-drop a world_unique item
    const worldUniqueSet = this._claimedWorldUniquesByWorld.get(worldId) || new Set();
    const existingByClaimKey = this._receiptsByClaimKey.get(claimKey) || null;

    if (existingByClaimKey) {
      if (existingByClaimKey.recipientPassportId === recipientPassportId) {
        const replayReceipt = deepFreeze({
          ...deepCloneJson(existingByClaimKey),
          idempotentReplay: true,
        });
        if (transactionId) {
          this._receiptsByTransactionId.set(transactionId, existingByClaimKey);
        }
        return deepFreeze({
          ok: true,
          idempotentReplay: true,
          receipt: replayReceipt,
          deliveryTarget: replayReceipt.deliveryTarget,
        });
      }

      // Another player or alt passport attempting to claim an already-claimed world_unique key!
      if (request.allowWitnessFallback === true) {
        return this._issueWitnessDiscoveryRecord({
          worldId,
          canonicalOpportunityId,
          stageId,
          rewardSlotId,
          recipientPassportId,
          definition,
          request,
          primaryReceipt: existingByClaimKey,
          activeWorldAvailability,
        });
      }

      return this._failure(
        'WORLD_UNIQUE_ALREADY_CLAIMED',
        `World-unique reward "${rewardDefinitionId}" has already been claimed in world "${worldId}"`,
        {
          claimKey,
          existingReceiptId: existingByClaimKey.receiptId,
          originalRecipientPassportId: existingByClaimKey.recipientPassportId,
        }
      );
    }

    if (grantScope === 'world_unique' && worldUniqueSet.has(rewardDefinitionId)) {
      if (request.allowWitnessFallback === true) {
        return this._issueWitnessDiscoveryRecord({
          worldId,
          canonicalOpportunityId,
          stageId,
          rewardSlotId,
          recipientPassportId,
          definition,
          request,
          primaryReceipt: null,
          activeWorldAvailability,
        });
      }
      return this._failure(
        'WORLD_UNIQUE_ALREADY_CLAIMED',
        `World-unique reward definition "${rewardDefinitionId}" has already been minted in world "${worldId}"`,
        { claimKey, rewardDefinitionId }
      );
    }

    if (
      request.expectedWorldRevision !== undefined &&
      request.expectedWorldRevision !== null &&
      request.expectedWorldRevision !== this._worldRevision
    ) {
      return this._failure(
        'WORLD_REVISION_CONFLICT',
        `Expected worldRevision ${request.expectedWorldRevision}, current is ${this._worldRevision}`,
        { currentWorldRevision: this._worldRevision }
      );
    }

    // Prepare passport slice inside a reversible savepoint so any partial delivery failure or throw rolls back cleanly
    const internalSavepoint = this.createSavepoint({ deferPublish: true });
    let internalCommitted = false;
    try {
      const existingTarget = isPlainObject(request.targetPassport)
        ? request.targetPassport
        : this._registeredPassports.get(recipientPassportId);
      if (existingTarget) {
        this._trackExternalObject(existingTarget);
      }
      let passport = isPlainObject(request.targetPassport)
        ? ensurePassportRewardSlices(request.targetPassport, recipientPassportId)
        : this._registeredPassports.get(recipientPassportId);
      if (!passport) {
        passport = ensurePassportRewardSlices({ passportId: recipientPassportId }, recipientPassportId);
      }
      this._registeredPassports.set(recipientPassportId, passport);

      const nextSeq = this._receiptSequence + 1;
      const txId =
        transactionId ||
        `tx_rew_${computeDeterministicHash128(`${claimKey}:${recipientPassportId}:${nextSeq}`).slice(0, 20)}`;
      const receiptId = `rcpt_${computeDeterministicHash128(`cinder:receipt:v1:${claimKey}:${txId}`).slice(0, 22)}`;

      const trustDomain = PROVENANCE_TRUST_DOMAINS.includes(request.trustDomain)
        ? request.trustDomain
        : this._defaultTrustDomain;
      if (trustDomain === 'verified' && (!isNonEmptyString(request.issuerId) || !isNonEmptyString(request.signature))) {
        this.rollbackToSavepoint(internalSavepoint);
        return this._failure(
          'MISSING_VERIFIED_SIGNATURE',
          'trustDomain="verified" requires valid server issuerId and signature'
        );
      }

    const classification = buildRewardClassification(definition, { trustDomain });
    const category = normalizeRewardCategory(definition.category);
    const tradeEligibility = classifyRewardTradeEligibility(definition);
    const originWorldName = sanitizeDisplayString(
      request.worldName || request.provenanceContext?.originWorldName || this._defaultWorldName,
      '晨星四国大陆'
    );
    const preResolvedDigest = resolveSafeOriginWorldDigest({
      request,
      activeWorldAvailability,
      provenance: null,
      fallbackSeed: this._defaultWorldSeed,
    });

    const shouldStampProvenance = Boolean(
      definition.provenanceEligible || definition.rarityTier >= 2 || grantScope === 'world_unique'
    );

    const candidateInstanceId = this._needsInstanceId(category, definition)
      ? isValidIdentityId(request.instanceId, 'instance')
        ? request.instanceId
        : createInstanceId(
            request.deterministicInstanceSeed
              ? { deterministicSeed: String(request.deterministicInstanceSeed) }
              : undefined
          )
      : null;

    let provenance = undefined;
    if (shouldStampProvenance) {
      const stampInstanceId =
        candidateInstanceId ||
        createInstanceId({
          deterministicSeed: `unlock_prov:${claimKey}:${recipientPassportId}:${rewardDefinitionId}`,
        });
      const firstOwnerName = sanitizeDisplayString(
        request.recipientDisplayName || passport.identity?.name,
        '远行旅人'
      );
      const sourceQuestNameKey = isNonEmptyString(request.sourceQuestNameKey)
        ? request.sourceQuestNameKey.trim()
        : isNonEmptyString(request.provenanceContext?.sourceQuestNameKey)
          ? request.provenanceContext.sourceQuestNameKey.trim()
          : `quest.${rawOpportunityId}.name`;
      const sourceLocationKey = isNonEmptyString(request.sourceLocationKey)
        ? request.sourceLocationKey.trim()
        : isNonEmptyString(request.provenanceContext?.sourceLocationKey)
          ? request.provenanceContext.sourceLocationKey.trim()
          : 'provenance.location.frontier';

      const rawStamp = buildProvenanceStamp({
        instanceId: stampInstanceId,
        definitionId: definition.rewardId,
        itemDisplayName: sanitizeDisplayString(definition.nameZh || definition.nameEn, definition.rewardId),
        originWorldId: worldId,
        originWorldName,
        originSeedDigest: preResolvedDigest,
        generatorVersion: Number.isInteger(request.generatorVersion)
          ? request.generatorVersion
          : this._generatorVersion,
        sourceEncounterId: canonicalOpportunityId,
        sourceQuestNameKey,
        sourceQuestFallbackName: isNonEmptyString(request.sourceQuestName)
          ? sanitizeDisplayString(request.sourceQuestName)
          : undefined,
        sourceLocationKey,
        sourceLocationFallbackName: isNonEmptyString(request.sourceLocationName)
          ? sanitizeDisplayString(request.sourceLocationName)
          : undefined,
        firstOwnerPassportId: recipientPassportId,
        firstOwnerDisplayName: firstOwnerName,
        acquiredGameDay: Math.max(
          0,
          Math.floor(Number(request.acquiredGameDay ?? request.provenanceContext?.acquiredGameDay ?? 1))
        ),
        acquiredWorldTime: Math.max(
          0,
          Number(request.acquiredWorldTime ?? request.provenanceContext?.acquiredWorldTime ?? 0)
        ),
        ...(isValidIdentityId(request.creatorPassportId, 'passport')
          ? {
              creatorPassportId: request.creatorPassportId,
              creatorDisplayName: sanitizeDisplayString(request.creatorDisplayName, firstOwnerName),
            }
          : {}),
        trustDomain,
        receiptId,
        issuerId: request.issuerId,
        signature: request.signature,
      });
      provenance = normalizeContractProvenanceStamp(rawStamp);
    }

    const originWorldDigest = resolveSafeOriginWorldDigest({
      request,
      activeWorldAvailability,
      provenance,
      fallbackSeed: this._defaultWorldSeed,
    });

    // STEP E: Execute Domain Delivery FIRST (before committing claim locks or advancing worldRevision!)
    const deliveryOutcome = this._deliverToCategoryDomain({
      category,
      definition,
      passport,
      recipientPassportId,
      worldId,
      claimKey,
      candidateInstanceId,
      provenance,
      trustDomain,
      tradeEligibility,
      originWorldDigest,
      request,
    });

    if (!deliveryOutcome.ok) {
      this.rollbackToSavepoint(internalSavepoint);
      return this._failure(
        deliveryOutcome.code || 'DELIVERY_FAILED',
        deliveryOutcome.message || 'Reward delivery failed; transaction rolled back without locking claimKey'
      );
    }

    // STEP F: Commit locks, worldRevision, provenanceRefs, DiscoveryCodex, Personal Travel Journal & Receipt atomically!
    this._receiptSequence = nextSeq;
    this._worldRevision += 1;
    const grantedAtUtc = isNonEmptyString(request.grantedAtUtc)
      ? request.grantedAtUtc.trim()
      : this._clockUtcFn();

    if (grantScope === 'world_unique') {
      worldUniqueSet.add(rewardDefinitionId);
      this._claimedWorldUniquesByWorld.set(worldId, worldUniqueSet);
      if (isPlainObject(request.worldRarityState)) {
        this._trackExternalObject(request.worldRarityState);
        if (!Array.isArray(request.worldRarityState.claimedWorldUniques)) {
          request.worldRarityState.claimedWorldUniques = [];
        }
        if (!request.worldRarityState.claimedWorldUniques.includes(rewardDefinitionId)) {
          request.worldRarityState.claimedWorldUniques.push(rewardDefinitionId);
        }
      }
    }

    if (provenance && !passport.provenanceRefs.includes(provenance.instanceId)) {
      passport.provenanceRefs.push(provenance.instanceId);
    }
    passport.lastCommittedReceiptSeq = Math.max(
      Number(passport.lastCommittedReceiptSeq || 0),
      this._receiptSequence
    );

    this._recordDiscoveryCodexEntry({
      passportId: recipientPassportId,
      definition,
      originWorldDigest,
      grantedAtUtc,
    });

    const journalEntry = this._recordPersonalTravelJournalEntry({
      passportId: recipientPassportId,
      definition,
      worldId,
      worldName: originWorldName,
      originWorldDigest,
      sourceLocationName: request.sourceLocationName || null,
      sourceQuestName: request.sourceQuestName || null,
      grantedAtUtc,
      witnessRole: 'primary_recipient',
      provenance,
    });

    // If a multiplayer party completed a world_unique encounter together and passed eligibleParticipantPassportIds,
    // __WORLD_SCOPE__ mints strictly 1 physical entity while recording experienced companion_witness journal entries for teammates!
    const companionWitnessJournalEntries = [];
    if (grantScope === 'world_unique' && Array.isArray(request.eligibleParticipantPassportIds)) {
      for (const teammateId of request.eligibleParticipantPassportIds) {
        if (teammateId === recipientPassportId || !isValidIdentityId(teammateId, 'passport')) {
          continue;
        }
        this._recordDiscoveryCodexEntry({
          passportId: teammateId,
          definition,
          originWorldDigest,
          grantedAtUtc,
        });
        const witnessEntry = this._recordPersonalTravelJournalEntry({
          passportId: teammateId,
          definition,
          worldId,
          worldName: originWorldName,
          originWorldDigest,
          sourceLocationName: request.sourceLocationName || null,
          sourceQuestName: request.sourceQuestName || null,
          grantedAtUtc,
          witnessRole: 'companion_witness',
          provenance: null,
        });
        if (witnessEntry) {
          companionWitnessJournalEntries.push(witnessEntry);
        }
      }
    }

    const receipt = deepFreeze({
      version: 1,
      receiptId,
      claimKey,
      transactionId: txId,
      worldId,
      opportunityId: canonicalOpportunityId,
      recipientPassportId,
      rewardDefinitionId: definition.rewardId,
      category,
      grantScope,
      classification,
      tradeEligibility,
      originWorldDigest,
      crossWorldExempt: isCrossWorldExempt,
      deliveryTarget: deliveryOutcome.deliveryTarget,
      ...(deliveryOutcome.grantedInstanceId
        ? { grantedInstanceId: deliveryOutcome.grantedInstanceId }
        : {}),
      ...(provenance ? { provenance } : {}),
      worldRevision: this._worldRevision,
      idempotentReplay: false,
      grantedAtUtc,
    });

    const receiptHygiene = validateTextHygiene(receipt, 'rewardGrantReceipt');
    if (!receiptHygiene.ok) {
      throw new Error(`RewardGrantReceipt text hygiene violation: ${receiptHygiene.errors[0].message}`);
    }

    this._receiptsByClaimKey.set(claimKey, receipt);
    this._receiptsByTransactionId.set(txId, receipt);
    this._receiptsByReceiptId.set(receipt.receiptId, receipt);
    if (this._deferredPublishStack.length > 0) {
      this._stagedClaimKeys.add(claimKey);
      this._deferredPublishStack[this._deferredPublishStack.length - 1].stagedClaimKeys.push(claimKey);
    }

    this._emitGrantEvent(receipt, deliveryOutcome);
    internalCommitted = true;
    this.commitSavepoint(internalSavepoint);

    return deepFreeze({
      ok: true,
      idempotentReplay: false,
      receipt,
      deliveryTarget: deliveryOutcome.deliveryTarget,
      tradeEligibility,
      originWorldDigest,
      ...(journalEntry ? { journalEntry } : {}),
      ...(companionWitnessJournalEntries.length > 0
        ? { companionWitnessJournalEntries: Object.freeze(companionWitnessJournalEntries) }
        : {}),
      ...(deliveryOutcome.portableItem ? { portableItem: deliveryOutcome.portableItem } : {}),
      ...(deliveryOutcome.claimBoxEntry ? { claimBoxEntry: deliveryOutcome.claimBoxEntry } : {}),
      ...(deliveryOutcome.unlockRecord ? { unlockRecord: deliveryOutcome.unlockRecord } : {}),
    });
    } finally {
      if (!internalCommitted) {
        this.rollbackToSavepoint(internalSavepoint);
      }
    }
  }

  /**
   * Coordinates 4-player co-op completion of a rare encounter/quest (Section 2.9):
   * - Freezes eligible participant passports (`participantPassportIds`).
   * - For `world_unique` rewards: grants the single unique entity to `designatedWinnerPassportId`
   *   (or first eligible participant) and writes pure experienced 《行旅手札》 witness entries
   *   (`witnessRole: 'companion_witness'`) + optional `witnessCommemorativeRewardId` for all teammates.
   * - For `per_player` rewards: grants once per eligible participant passport.
   */
  grantMultiplayerOpportunity(partyRequest = {}) {
    const worldId = partyRequest.worldId ?? this._defaultWorldId;
    assertValidIdentityId(worldId, 'world', 'worldId');
    const participants = Array.isArray(partyRequest.participantPassportIds)
      ? Array.from(new Set(partyRequest.participantPassportIds))
      : [];
    if (participants.length === 0) {
      return this._failure('NO_ELIGIBLE_PARTICIPANTS', 'participantPassportIds must contain at least 1 passport');
    }
    for (const pid of participants) {
      assertValidIdentityId(pid, 'passport', 'participantPassportId');
    }

    const rewardDefinitionId = partyRequest.rewardDefinitionId || partyRequest.rewardId;
    const definition = this._catalog.get(rewardDefinitionId);
    if (!definition) {
      return this._failure('UNKNOWN_REWARD_DEFINITION', `Unknown reward "${String(rewardDefinitionId)}"`);
    }

    const { grantScope } = resolveGrantAndClaimKeyScope(definition, partyRequest.grantScope);
    const passportsById = isPlainObject(partyRequest.passportsById) ? partyRequest.passportsById : {};
    const activeWorldAvailability = this._resolveActiveWorldLootAvailability(worldId, partyRequest);

    if (grantScope === 'world_unique') {
      const winnerId =
        isValidIdentityId(partyRequest.designatedWinnerPassportId, 'passport') &&
        participants.includes(partyRequest.designatedWinnerPassportId)
          ? partyRequest.designatedWinnerPassportId
          : participants[0];

      const primaryOutcome = this.grant({
        ...partyRequest,
        worldId,
        recipientPassportId: winnerId,
        eligibleParticipantPassportIds: participants,
        targetPassport: passportsById[winnerId] || partyRequest.targetPassport,
        recipientDisplayName:
          partyRequest.displayNamesById?.[winnerId] ||
          passportsById[winnerId]?.identity?.name ||
          partyRequest.recipientDisplayName,
        grantScope: 'world_unique',
      });

      if (!primaryOutcome.ok) {
        return primaryOutcome;
      }

      const witnessRecords = [];
      for (const pid of participants) {
        const witnessOutcome = this._issueWitnessDiscoveryRecord({
          worldId,
          canonicalOpportunityId: ensureCanonicalEncounterId(
            partyRequest.opportunityId || `opp_${definition.rewardId}`
          ),
          stageId: partyRequest.stageId || 'final',
          rewardSlotId: partyRequest.rewardSlotId || definition.rewardId,
          recipientPassportId: pid,
          targetPassport: passportsById[pid],
          definition,
          request: {
            ...partyRequest,
            witnessCommemorativeRewardId: partyRequest.witnessCommemorativeRewardId || null,
            recipientDisplayName: partyRequest.displayNamesById?.[pid] || passportsById[pid]?.identity?.name,
          },
          primaryReceipt: primaryOutcome.receipt,
          activeWorldAvailability,
        });
        witnessRecords.push(witnessOutcome);
      }

      return deepFreeze({
        ok: true,
        grantScope: 'world_unique',
        winnerPassportId: winnerId,
        primaryOutcome,
        witnessRecords,
        mintedUniqueEntityCount: !primaryOutcome.idempotentReplay ? 1 : 0,
      });
    }

    // Per-player / passport-scoped reward: each eligible participant receives their own grant once
    const participantOutcomes = participants.map((pid) =>
      this.grant({
        ...partyRequest,
        worldId,
        recipientPassportId: pid,
        targetPassport: passportsById[pid],
        recipientDisplayName:
          partyRequest.displayNamesById?.[pid] ||
          passportsById[pid]?.identity?.name ||
          partyRequest.recipientDisplayName,
        transactionId: partyRequest.transactionId
          ? `${partyRequest.transactionId}_${pid}`
          : undefined,
      })
    );

    return deepFreeze({
      ok: participantOutcomes.every((o) => o.ok),
      grantScope,
      participantOutcomes,
    });
  }

  /* ------------------------------------------------------------------------
   * Semantic Convenience Entrypoints
   * ---------------------------------------------------------------------- */

  grantFromEncounter(params = {}) {
    return this.grant({
      ...params,
      sourceChannel: params.sourceChannel || 'encounter',
      sourceLocationKey: params.sourceLocationKey || 'provenance.location.wilderness_encounter',
    });
  }

  grantFromCrafting(params = {}) {
    return this.grant({
      ...params,
      sourceChannel: params.sourceChannel || 'crafting',
      creatorPassportId: params.creatorPassportId || params.recipientPassportId,
      creatorDisplayName: params.creatorDisplayName || params.recipientDisplayName,
      sourceLocationKey: params.sourceLocationKey || 'provenance.location.artisan_workshop',
    });
  }

  grantFromProfession(params = {}) {
    return this.grant({
      ...params,
      sourceChannel: params.sourceChannel || 'profession',
      sourceLocationKey: params.sourceLocationKey || 'provenance.location.guild_mentor',
    });
  }

  grantFromWorldEvent(params = {}) {
    return this.grant({
      ...params,
      sourceChannel: params.sourceChannel || 'world_event',
      sourceLocationKey: params.sourceLocationKey || 'provenance.location.regional_event',
    });
  }

  grantFromCrossWorldSettlement(params = {}) {
    return this.grant({
      ...params,
      sourceChannel: 'cross_world_settlement',
      allowCrossWorldGrant: true,
      isCrossWorldSettlement: true,
    });
  }

  /* ------------------------------------------------------------------------
   * Offspring / Recrafted Lineage & Custody Transfer (Sections 2.7F & 2.8)
   * ---------------------------------------------------------------------- */

  deriveOffspringOrCraftedCopy(params = {}) {
    const parentStamp = params.parentProvenance || params.parentItem?.provenance;
    if (!isPlainObject(parentStamp) || !isValidIdentityId(parentStamp.instanceId, 'instance')) {
      return this._failure(
        'MISSING_PARENT_PROVENANCE',
        'deriveOffspringOrCraftedCopy requires a parent item/companion with valid ProvenanceStamp'
      );
    }

    const definitionId = params.rewardDefinitionId || parentStamp.definitionId;
    const definition = this._catalog.get(definitionId);
    if (!definition) {
      return this._failure('UNKNOWN_REWARD_DEFINITION', `Unknown reward "${String(definitionId)}"`);
    }

    const lifeSpec = definition.lifeSpec;
    if (!isPlainObject(lifeSpec) || lifeSpec.breedableOrCraftable !== true) {
      return this._failure(
        'NOT_BREEDABLE_OR_CRAFTABLE',
        `Reward "${definition.rewardId}" does not allow breeding or recrafting copies`
      );
    }

    const requiredConstraints = Array.isArray(lifeSpec.productionConstraints)
      ? lifeSpec.productionConstraints
      : [];
    const fulfilled = Array.isArray(params.fulfilledConstraints) ? params.fulfilledConstraints : [];
    const missingConstraints = requiredConstraints.filter((c) => !fulfilled.includes(c));
    if (missingConstraints.length > 0) {
      return this._failure(
        'PRODUCTION_CONSTRAINTS_UNMET',
        `Missing required production/breeding constraints: ${missingConstraints.join(', ')}`,
        { missingConstraints }
      );
    }

    const breederPassportId = assertValidIdentityId(
      params.breederPassportId || params.recipientPassportId,
      'passport',
      'breederPassportId'
    );
    const breederName = sanitizeDisplayString(params.breederDisplayName, '庄园培育师');
    const worldId = assertValidIdentityId(
      params.worldId || this._defaultWorldId || parentStamp.originWorldId,
      'world',
      'worldId'
    );
    const worldName = sanitizeDisplayString(params.worldName || this._defaultWorldName, '晨星四国大陆');

    const offspringInstanceId = createInstanceId(
      params.deterministicInstanceSeed
        ? { deterministicSeed: String(params.deterministicInstanceSeed) }
        : undefined
    );
    this._receiptSequence += 1;
    const receiptId = `rcpt_lin_${computeDeterministicHash128(`${offspringInstanceId}:${this._receiptSequence}`).slice(0, 20)}`;

    const additionalParents = Array.isArray(params.additionalParentInstanceIds)
      ? params.additionalParentInstanceIds
      : [];
    const parentInstanceIds = [parentStamp.instanceId, ...additionalParents];

    const rawOffspringStamp = buildProvenanceStamp({
      instanceId: offspringInstanceId,
      definitionId: definition.rewardId,
      itemDisplayName: sanitizeDisplayString(
        params.offspringDisplayName || `${definition.nameZh || definition.rewardId}（繁育二代）`
      ),
      originWorldId: worldId,
      originWorldName: worldName,
      originWorldSeed: params.worldSeed || this._defaultWorldSeed,
      generatorVersion: this._generatorVersion,
      sourceEncounterId: ensureCanonicalEncounterId(params.sourceEncounterId || 'lineage_breeding_cycle'),
      sourceQuestNameKey: 'provenance.lineage.cultivated',
      sourceQuestFallbackName: '领地繁育传承',
      sourceLocationKey: params.sourceLocationKey || 'provenance.location.homestead_pasture',
      firstOwnerPassportId: breederPassportId,
      firstOwnerDisplayName: breederName,
      creatorPassportId: breederPassportId,
      creatorDisplayName: breederName,
      parentInstanceIds,
      inheritsWorldUnique: false,
      acquiredGameDay: Math.max(0, Math.floor(Number(params.acquiredGameDay ?? 1))),
      acquiredWorldTime: Math.max(0, Number(params.acquiredWorldTime ?? 0)),
      trustDomain: this._defaultTrustDomain,
      receiptId,
    });

    const offspringProvenance = normalizeContractProvenanceStamp(rawOffspringStamp);
    const classification = buildRewardClassification(definition, { isOffspring: true });
    const tradeEligibility = classifyRewardTradeEligibility(definition);
    const originWorldDigest = offspringProvenance.originSeedDigest;

    const offspringItem = deepFreeze({
      instanceId: offspringInstanceId,
      definitionId: definition.rewardId,
      quantity: 1,
      binding: definition.binding === 'world_bound' ? 'tradable' : definition.binding,
      lifecycleState: 'OWNED',
      originTrustDomain: offspringProvenance.trustDomain,
      tradeEligibility,
      originWorldDigest,
      provenance: offspringProvenance,
      metadata: {
        isOffspring: true,
        inheritsWorldUnique: false,
        provenanceClass: classification.provenanceClass,
        parentInstanceIds: [...parentInstanceIds],
        tradeEligibility,
        originWorldDigest,
      },
    });

    return deepFreeze({
      ok: true,
      offspringInstanceId,
      classification,
      tradeEligibility,
      originWorldDigest,
      provenance: offspringProvenance,
      portableItem: offspringItem,
      formattedSummary: formatProvenanceSummary(offspringProvenance, { definition }),
    });
  }

  /**
   * Transfers custody of a tradable `PortableItem` to a new owner passport, appending to
   * `transferHistory` and updating `currentOwnerDisplayName` while keeping ALL original
   * provenance fields (`originWorldId`, `originSeedDigest`, `firstOwnerPassportId`, etc.)
   * 100% immutable!
   */
  transferItemCustody(portableItem, transfer = {}) {
    if (!isPlainObject(portableItem) || !isValidIdentityId(portableItem.instanceId, 'instance')) {
      return this._failure('INVALID_PORTABLE_ITEM', 'transferItemCustody requires a valid PortableItem');
    }
    if (
      portableItem.binding === 'bind_on_acquire' ||
      portableItem.binding === 'bind_on_learn' ||
      portableItem.binding === 'world_bound' ||
      portableItem.lifecycleState === 'BOUND'
    ) {
      return this._failure(
        'ITEM_BOUND_NON_TRADABLE',
        `Item "${portableItem.instanceId}" has binding "${portableItem.binding}" (${portableItem.lifecycleState}) and cannot be traded`
      );
    }
    if (!portableItem.provenance) {
      return this._failure('MISSING_PROVENANCE', 'Item has no ProvenanceStamp to record custody transfer');
    }

    const updatedRawStamp = appendProvenanceTransfer(portableItem.provenance, {
      transferKind: transfer.transferKind || 'trade',
      toPassportId: transfer.toPassportId,
      toDisplayName: sanitizeDisplayString(transfer.toDisplayName),
      gameDay: transfer.gameDay,
      receiptId: transfer.receiptId || `rcpt_trf_${computeShortDigest(portableItem.instanceId, 6)}`,
    });
    const normalizedStamp = normalizeContractProvenanceStamp(updatedRawStamp);

    const updatedItem = deepFreeze({
      ...deepCloneJson(portableItem),
      provenance: normalizedStamp,
      lifecycleState: 'OWNED',
    });

    return deepFreeze({
      ok: true,
      portableItem: updatedItem,
      provenance: normalizedStamp,
    });
  }

  /* ------------------------------------------------------------------------
   * Internal Category Delivery & Witness Helpers
   * ---------------------------------------------------------------------- */

  _needsInstanceId(category, definition) {
    if (category === 'weapon' || category === 'armor_relic' || category === 'rare_affix') {
      return true;
    }
    if (category === 'life_masterwork') {
      return (
        SUBTYPES_REQUIRING_PHYSICAL_LIFE_ITEM.has(definition.subtype) ||
        definition.subtype === 'rare_companion'
      );
    }
    return false;
  }

  _buildPortableItem({
    definition,
    instanceId,
    provenance,
    trustDomain,
    tradeEligibility,
    originWorldDigest,
    mechanicAffixIds = [],
  }) {
    const binding = REWARD_BINDING_POLICIES.includes(definition.binding)
      ? definition.binding
      : 'tradable';
    const lifecycleState =
      binding === 'bind_on_acquire' || binding === 'world_bound' ? 'BOUND' : 'OWNED';
    const resolvedTradeEligibility = tradeEligibility || classifyRewardTradeEligibility(definition);

    const item = {
      instanceId,
      definitionId: definition.rewardId,
      quantity: 1,
      durability: 100,
      maxDurability: 100,
      ...(mechanicAffixIds.length > 0 ? { mechanicAffixIds: [...mechanicAffixIds] } : {}),
      ...(provenance ? { provenance } : {}),
      binding,
      lifecycleState,
      originTrustDomain: trustDomain,
      tradeEligibility: resolvedTradeEligibility,
      originWorldDigest,
      metadata: {
        category: definition.category,
        subtype: definition.subtype,
        rarityTier: definition.rarityTier,
        familyId: definition.familyId,
        tradeEligibility: resolvedTradeEligibility,
        originWorldDigest,
        ...(definition.gameplayEffectId ? { gameplayEffectId: definition.gameplayEffectId } : {}),
      },
    };
    return item;
  }

  _deliverPortableItemOrFallbackToClaimBox({
    portableItem,
    definition,
    passport,
    recipientPassportId,
    worldId,
    claimKey,
    provenance,
    request,
  }) {
    const isOffline = request.recipientOnline === false;
    const invService =
      request.inventoryService !== undefined ? request.inventoryService : this._inventoryService;
    const targetActorId = isNonEmptyString(request.recipientActorId)
      ? request.recipientActorId.trim()
      : recipientPassportId;

    if (isOffline) {
      const cbRes = this._claimBox.enqueue({
        claimKey,
        recipientPassportId,
        targetPassport: passport,
        originWorldId: worldId,
        rewardDefinitionId: definition.rewardId,
        category: definition.category,
        itemInstance: portableItem,
        provenance,
        reason: 'offline_grant',
      });
      return {
        ok: true,
        deliveryTarget: 'claim_box',
        grantedInstanceId: portableItem.instanceId,
        portableItem: deepFreeze(deepCloneJson(portableItem)),
        claimBoxEntry: cbRes.entry,
      };
    }

    const maxPassportSlots = Number.isInteger(request.maxPassportInventorySlots)
      ? request.maxPassportInventorySlots
      : null;

    if (invService && typeof invService.addItems === 'function') {
      if (invService !== this._inventoryService) {
        this._trackExternalInventory(invService);
      }
      const invSpec = portableItemToInventoryEntrySpec(portableItem);
      const addRes = invService.addItems(targetActorId, [invSpec], {
        commandId: `rew_inv_${claimKey}_${recipientPassportId}`,
      });
      if (!addRes.ok) {
        if (addRes.code === 'INVENTORY_FULL') {
          const cbRes = this._claimBox.enqueue({
            claimKey,
            recipientPassportId,
            targetPassport: passport,
            originWorldId: worldId,
            rewardDefinitionId: definition.rewardId,
            category: definition.category,
            itemInstance: portableItem,
            provenance,
            reason: 'inventory_full',
          });
          return {
            ok: true,
            deliveryTarget: 'claim_box',
            grantedInstanceId: portableItem.instanceId,
            portableItem: deepFreeze(deepCloneJson(portableItem)),
            claimBoxEntry: cbRes.entry,
          };
        }
        return {
          ok: false,
          code: addRes.code || 'INVENTORY_REJECTED',
          message: addRes.reason || 'InventoryService rejected item grant',
        };
      }
    } else if (
      maxPassportSlots !== null &&
      passport.possessions.inventory.length >= maxPassportSlots
    ) {
      const cbRes = this._claimBox.enqueue({
        claimKey,
        recipientPassportId,
        targetPassport: passport,
        originWorldId: worldId,
        rewardDefinitionId: definition.rewardId,
        category: definition.category,
        itemInstance: portableItem,
        provenance,
        reason: 'inventory_full',
      });
      return {
        ok: true,
        deliveryTarget: 'claim_box',
        grantedInstanceId: portableItem.instanceId,
        portableItem: deepFreeze(deepCloneJson(portableItem)),
        claimBoxEntry: cbRes.entry,
      };
    }

    if (!passport.possessions.inventory.some((it) => it.instanceId === portableItem.instanceId)) {
      passport.possessions.inventory.push(deepCloneJson(portableItem));
    }

    return {
      ok: true,
      deliveryTarget: 'inventory',
      grantedInstanceId: portableItem.instanceId,
      portableItem: deepFreeze(deepCloneJson(portableItem)),
    };
  }

  _deliverToCategoryDomain({
    category,
    definition,
    passport,
    recipientPassportId,
    worldId,
    claimKey,
    candidateInstanceId,
    provenance,
    trustDomain,
    tradeEligibility,
    originWorldDigest,
    request,
  }) {
    // 1 & 2. WEAPON and ARMOR_RELIC -> unique inst_* PortableItem + MechanicAffix budget check
    if (category === 'weapon' || category === 'armor_relic') {
      const requestedAffixes = Array.isArray(request.mechanicAffixIds)
        ? request.mechanicAffixIds
        : [];
      if (requestedAffixes.length > 0) {
        const affixCheck = this._affixRegistry.validateItemAffixLoadout(
          requestedAffixes,
          definition.powerBudget
        );
        if (!affixCheck.ok) {
          return {
            ok: false,
            code: affixCheck.errors[0].code,
            message: affixCheck.errors[0].message,
          };
        }
      }
      const portableItem = this._buildPortableItem({
        definition,
        instanceId: candidateInstanceId,
        provenance,
        trustDomain,
        tradeEligibility,
        originWorldDigest,
        mechanicAffixIds: requestedAffixes,
      });
      return this._deliverPortableItemOrFallbackToClaimBox({
        portableItem,
        definition,
        passport,
        recipientPassportId,
        worldId,
        claimKey,
        provenance,
        request,
      });
    }

    // 3. SKILL_ART -> direct character progression unlock (learnedSkillIds / recipeIds / professionProgress)
    if (category === 'skill_art') {
      const skillId = isNonEmptyString(definition.skillSpec?.skillId)
        ? definition.skillSpec.skillId.trim()
        : definition.rewardId;
      appendUniqueString(passport.progression.learnedSkillIds, skillId);

      const recipeAdditions = collectSkillArtRecipeAdditions(definition, skillId);
      for (let i = 0; i < recipeAdditions.length; i += 1) {
        appendUniqueString(passport.progression.recipeIds, recipeAdditions[i]);
      }

      let resolvedProfession = null;
      if (isNonEmptyString(definition.skillSpec?.professionId)) {
        resolvedProfession = resolveSkillArtProfession(
          this._professionCatalog,
          definition.skillSpec.professionId
        );
        if (!resolvedProfession.ok) {
          return {
            ok: false,
            code: resolvedProfession.reason,
            message: 'Reward skillSpec.professionId is invalid',
          };
        }
        const masteryAdditions = collectSkillArtMasteryAdditions(definition, skillId);
        mergeSkillArtProfessionProgress(
          passport.progression.professionProgress,
          resolvedProfession,
          masteryAdditions
        );
      }

      return {
        ok: true,
        deliveryTarget: 'skill_unlock',
        unlockRecord: Object.freeze({
          category: 'skill_art',
          skillId,
          actionCost: definition.skillSpec?.actionCost || 'action',
          professionId: definition.skillSpec?.professionId || null,
          professionKey: resolvedProfession ? resolvedProfession.professionKey : null,
          canonicalProfessionId: resolvedProfession ? resolvedProfession.canonicalProfessionId : null,
          professionResolutionKind: resolvedProfession ? resolvedProfession.kind : null,
          unlocksQualification: resolvedProfession ? resolvedProfession.unlocksQualification : false,
          masteryOnly: true,
          autoActivated: false,
          tradeEligibility,
          originWorldDigest,
        }),
      };
    }

    // 4. RARE_AFFIX -> attach directly to targetItemInstanceId or mint a non-stacking inscription PortableItem (`inst_*`)
    if (category === 'rare_affix') {
      const affixId = definition.affixSpec?.affixId;
      if (!this._affixRegistry.has(affixId)) {
        this._affixRegistry.register({
          ...definition.affixSpec,
          statModifiers: definition.powerBudget || {},
        });
      }

      if (isValidIdentityId(request.targetItemInstanceId, 'instance')) {
        const idx = passport.possessions.inventory.findIndex(
          (it) => it && it.instanceId === request.targetItemInstanceId
        );
        if (idx < 0) {
          return {
            ok: false,
            code: 'TARGET_ITEM_NOT_FOUND',
            message: `Target item "${request.targetItemInstanceId}" not found in passport inventory`,
          };
        }
        const attachRes = this._affixRegistry.attachAffixToPortableItem(
          passport.possessions.inventory[idx],
          affixId,
          request.targetItemBaseBudget || {}
        );
        if (!attachRes.ok) {
          return attachRes;
        }
        passport.possessions.inventory[idx] = attachRes.item;
        return {
          ok: true,
          deliveryTarget: 'inventory',
          grantedInstanceId: attachRes.item.instanceId,
          portableItem: deepFreeze(deepCloneJson(attachRes.item)),
          unlockRecord: Object.freeze({
            category: 'rare_affix',
            affixId,
            attachedToInstanceId: attachRes.item.instanceId,
            boundedBudget: attachRes.boundedBudget,
            tradeEligibility,
            originWorldDigest,
          }),
        };
      }

      // Standalone affix inscription tablet (`inst_*` PortableItem)
      const inscriptionItem = this._buildPortableItem({
        definition,
        instanceId: candidateInstanceId,
        provenance,
        trustDomain,
        tradeEligibility,
        originWorldDigest,
        mechanicAffixIds: [affixId],
      });
      return this._deliverPortableItemOrFallbackToClaimBox({
        portableItem: inscriptionItem,
        definition,
        passport,
        recipientPassportId,
        worldId,
        claimKey,
        provenance,
        request,
      });
    }

    // 5. TITLE -> social standing unlock in possessions.titleIds (single display title, 0 combat stats)
    if (category === 'title') {
      const titleId = definition.rewardId;
      if (!passport.possessions.titleIds.includes(titleId)) {
        passport.possessions.titleIds.push(titleId);
      }
      if (passport.possessions.activeTitleId === null || request.autoEquipTitle === true) {
        passport.possessions.activeTitleId = titleId;
      }
      return {
        ok: true,
        deliveryTarget: 'title_unlock',
        unlockRecord: Object.freeze({
          category: 'title',
          titleId,
          activeTitleId: passport.possessions.activeTitleId,
          socialTags: definition.titleSpec?.socialTags || [],
          combatStatBonusTotal: 0,
          tradeEligibility,
          originWorldDigest,
        }),
      };
    }

    // 6. SIGNATURE_APPEARANCE -> personal wardrobe unlock (`permanentFullBodyGlow: false` enforced!)
    if (category === 'signature_appearance') {
      if (definition.appearanceSpec?.permanentFullBodyGlow === true) {
        return {
          ok: false,
          code: 'PERMANENT_GLOW_FORBIDDEN',
          message: 'Signature appearances must have permanentFullBodyGlow === false',
        };
      }
      const appearanceId = definition.rewardId;
      if (!passport.possessions.wardrobe.unlockedAppearanceIds.includes(appearanceId)) {
        passport.possessions.wardrobe.unlockedAppearanceIds.push(appearanceId);
      }
      for (const ref of definition.assetRefs || []) {
        if (
          typeof ref === 'string' &&
          ref.startsWith('garment_') &&
          !passport.possessions.wardrobe.unlockedGarmentIds.includes(ref)
        ) {
          passport.possessions.wardrobe.unlockedGarmentIds.push(ref);
        }
      }
      return {
        ok: true,
        deliveryTarget: 'appearance_unlock',
        unlockRecord: Object.freeze({
          category: 'signature_appearance',
          appearanceId,
          assetRefs: [...(definition.assetRefs || [])],
          permanentFullBodyGlow: false,
          dualDyeChannels: Boolean(definition.appearanceSpec?.dualDyeChannels),
          softClothAttachment: Boolean(definition.appearanceSpec?.softClothAttachment),
          tradeEligibility,
          originWorldDigest,
        }),
      };
    }

    // 7. LIFE_MASTERWORK -> slow-life system unlock (recipes, blueprints, companions, crops, tools, scores)
    if (category === 'life_masterwork') {
      const lifeDomain = definition.lifeSpec?.lifeDomain || 'general_life';
      const subtype = definition.subtype || 'recipe';
      const ledgerKey = `${recipientPassportId}::${definition.rewardId}`;

      this._lifeKnowledgeLedger.set(ledgerKey, {
        rewardId: definition.rewardId,
        lifeDomain,
        subtype,
        productionConstraints: [...(definition.lifeSpec?.productionConstraints || [])],
        breedableOrCraftable: Boolean(definition.lifeSpec?.breedableOrCraftable),
        offspringInheritsWorldUnique: false,
        provenanceInstanceId: provenance?.instanceId || null,
        tradeEligibility,
        originWorldDigest,
      });

      if (subtype === 'recipe' || lifeDomain === 'tavern_cooking') {
        if (!passport.progression.recipeIds.includes(definition.rewardId)) {
          passport.progression.recipeIds.push(definition.rewardId);
        }
        return {
          ok: true,
          deliveryTarget: 'life_knowledge_unlock',
          unlockRecord: Object.freeze({
            category: 'life_masterwork',
            subtype,
            lifeDomain,
            recipeId: definition.rewardId,
            tradeEligibility,
            originWorldDigest,
          }),
        };
      }

      if (subtype === 'blueprint' || subtype === 'architectural_blueprint' || lifeDomain === 'architecture') {
        const bpId = isValidIdentityId(definition.assetRefs?.[0], 'blueprint')
          ? definition.assetRefs[0]
          : createBlueprintId({ deterministicSeed: `life_bp:${definition.rewardId}` });
        if (!passport.progression.blueprintIds.includes(bpId)) {
          passport.progression.blueprintIds.push(bpId);
        }
        return {
          ok: true,
          deliveryTarget: 'life_knowledge_unlock',
          unlockRecord: Object.freeze({
            category: 'life_masterwork',
            subtype,
            lifeDomain,
            blueprintId: bpId,
            tradeEligibility,
            originWorldDigest,
          }),
        };
      }

      if (subtype === 'rare_companion' || lifeDomain === 'husbandry_companion') {
        const compId = candidateInstanceId;
        const alreadyRegistered = passport.possessions.companions.some(
          (c) => c && c.companionInstanceId === compId
        );
        if (!alreadyRegistered) {
          passport.possessions.companions.push({
            companionInstanceId: compId,
            speciesId: definition.assetRefs?.[0] || definition.rewardId,
            displayName: sanitizeDisplayString(definition.nameZh || definition.nameEn, definition.rewardId),
            kind: 'companion',
            tradeEligibility,
            originWorldDigest,
            ...(provenance ? { provenance } : {}),
          });
        }
        return {
          ok: true,
          deliveryTarget: 'life_knowledge_unlock',
          grantedInstanceId: compId,
          unlockRecord: Object.freeze({
            category: 'life_masterwork',
            subtype,
            lifeDomain,
            companionInstanceId: compId,
            tradeEligibility,
            originWorldDigest,
          }),
        };
      }

      if (SUBTYPES_REQUIRING_PHYSICAL_LIFE_ITEM.has(subtype)) {
        const lifeItem = this._buildPortableItem({
          definition,
          instanceId: candidateInstanceId,
          provenance,
          trustDomain,
          tradeEligibility,
          originWorldDigest,
        });
        const itemDelivery = this._deliverPortableItemOrFallbackToClaimBox({
          portableItem: lifeItem,
          definition,
          passport,
          recipientPassportId,
          worldId,
          claimKey,
          provenance,
          request,
        });
        if (!itemDelivery.ok) return itemDelivery;
        return {
          ...itemDelivery,
          unlockRecord: Object.freeze({
            category: 'life_masterwork',
            subtype,
            lifeDomain,
            instanceId: lifeItem.instanceId,
            tradeEligibility,
            originWorldDigest,
          }),
        };
      }

      // Musical scores, merchant charters, aquaculture methods -> life_knowledge_unlock
      if (!passport.progression.recipeIds.includes(definition.rewardId)) {
        passport.progression.recipeIds.push(definition.rewardId);
      }
      return {
        ok: true,
        deliveryTarget: 'life_knowledge_unlock',
        unlockRecord: Object.freeze({
          category: 'life_masterwork',
          subtype,
          lifeDomain,
          knowledgeId: definition.rewardId,
          tradeEligibility,
          originWorldDigest,
        }),
      };
    }

    return {
      ok: false,
      code: 'UNSUPPORTED_REWARD_CATEGORY',
      message: `Unsupported reward category "${String(category)}"`,
    };
  }

  _issueWitnessDiscoveryRecord({
    worldId,
    canonicalOpportunityId,
    stageId,
    rewardSlotId,
    recipientPassportId,
    targetPassport,
    definition,
    request,
    primaryReceipt,
    activeWorldAvailability = null,
  }) {
    const rawWitnessTarget = isPlainObject(targetPassport)
      ? targetPassport
      : this._registeredPassports.get(recipientPassportId);
    if (rawWitnessTarget) {
      this._trackExternalObject(rawWitnessTarget);
    }
    let passport = isPlainObject(targetPassport)
      ? ensurePassportRewardSlices(targetPassport, recipientPassportId)
      : this._registeredPassports.get(recipientPassportId);
    if (!passport) {
      passport = ensurePassportRewardSlices({ passportId: recipientPassportId }, recipientPassportId);
    }
    this._registeredPassports.set(recipientPassportId, passport);

    const witnessClaimKey = computeRewardClaimKey({
      worldId,
      opportunityId: canonicalOpportunityId,
      stageId,
      rewardSlotId: `witness_${rewardSlotId}`,
      scope: 'passport',
      beneficiaryId: recipientPassportId,
    });

    if (this._receiptsByClaimKey.has(witnessClaimKey)) {
      const prev = this._receiptsByClaimKey.get(witnessClaimKey);
      return deepFreeze({
        ok: true,
        idempotentReplay: true,
        isWitnessRecord: true,
        worldUniqueEntityMinted: false,
        witnessRole: prev.witnessRole || 'companion_witness',
        receipt: deepFreeze({ ...deepCloneJson(prev), idempotentReplay: true }),
      });
    }

    const grantedAtUtc = this._clockUtcFn();
    const originWorldDigest = resolveSafeOriginWorldDigest({
      request,
      activeWorldAvailability,
      provenance: primaryReceipt?.provenance || null,
      fallbackSeed: this._defaultWorldSeed,
    });
    const originWorldName = sanitizeDisplayString(
      request?.worldName || request?.provenanceContext?.originWorldName || this._defaultWorldName,
      '晨星四国大陆'
    );
    const isWinnerSelf = primaryReceipt?.recipientPassportId === recipientPassportId;
    const witnessRole = isWinnerSelf ? 'primary_recipient' : 'companion_witness';
    const tradeEligibility = classifyRewardTradeEligibility(definition);

    this._recordDiscoveryCodexEntry({
      passportId: recipientPassportId,
      definition,
      originWorldDigest,
      grantedAtUtc,
    });

    const journalEntry = this._recordPersonalTravelJournalEntry({
      passportId: recipientPassportId,
      definition,
      worldId,
      worldName: originWorldName,
      originWorldDigest,
      sourceLocationName: request?.sourceLocationName || null,
      sourceQuestName: request?.sourceQuestName || null,
      grantedAtUtc,
      witnessRole,
      provenance: isWinnerSelf ? primaryReceipt?.provenance || null : null,
    });

    // Optional personal commemorative title/unlock if configured
    let commemorativeOutcome = null;
    const commId = request?.witnessCommemorativeRewardId;
    if (isNonEmptyString(commId) && this._catalog.has(commId.trim()) && !isWinnerSelf) {
      const commDef = this._catalog.get(commId.trim());
      if (commDef.uniqueScope !== 'world') {
        commemorativeOutcome = this.grant({
          worldId,
          opportunityId: canonicalOpportunityId,
          stageId,
          rewardSlotId: `comm_${commDef.rewardId}`,
          recipientPassportId,
          targetPassport: passport,
          rewardDefinitionId: commDef.rewardId,
          grantScope: 'shared_witness',
          allowCrossWorldGrant: true,
          recipientDisplayName: request?.recipientDisplayName,
        });
      }
    }

    this._receiptSequence += 1;
    this._worldRevision += 1;
    const witnessReceipt = deepFreeze({
      version: 1,
      receiptId: `rcpt_wit_${computeDeterministicHash128(`${witnessClaimKey}:${this._receiptSequence}`).slice(0, 20)}`,
      claimKey: witnessClaimKey,
      transactionId: `tx_wit_${computeDeterministicHash128(witnessClaimKey).slice(0, 18)}`,
      worldId,
      opportunityId: canonicalOpportunityId,
      recipientPassportId,
      rewardDefinitionId: definition.rewardId,
      category: normalizeRewardCategory(definition.category),
      grantScope: 'shared_witness',
      witnessRole,
      tradeEligibility,
      originWorldDigest,
      classification: buildRewardClassification(definition),
      deliveryTarget: commemorativeOutcome?.deliveryTarget || 'life_knowledge_unlock',
      worldRevision: this._worldRevision,
      idempotentReplay: false,
      grantedAtUtc,
    });

    this._receiptsByClaimKey.set(witnessClaimKey, witnessReceipt);
    this._receiptsByReceiptId.set(witnessReceipt.receiptId, witnessReceipt);
    if (this._deferredPublishStack.length > 0) {
      this._stagedClaimKeys.add(witnessClaimKey);
      this._deferredPublishStack[this._deferredPublishStack.length - 1].stagedClaimKeys.push(witnessClaimKey);
    }

    return deepFreeze({
      ok: true,
      idempotentReplay: false,
      isWitnessRecord: true,
      worldUniqueEntityMinted: false,
      witnessRole,
      primaryWinnerPassportId: primaryReceipt?.recipientPassportId || null,
      receipt: witnessReceipt,
      ...(journalEntry ? { journalEntry } : {}),
      ...(commemorativeOutcome ? { commemorativeOutcome } : {}),
    });
  }

  _recordDiscoveryCodexEntry({ passportId, definition, originWorldDigest, worldSeed, grantedAtUtc }) {
    let codex = this._discoveryCodexByPassport.get(passportId);
    if (!codex) {
      codex = {
        schemaVersion: 1,
        discoveredEncounterFamilyIds: [],
        discoveredRewardDefinitionIds: [],
        discoveredBiomeIds: [],
        discoveredRecipeIds: [],
        discoveredCreatureFamilyIds: [],
        visitedWorldSeedDigests: [],
        totalDiscoveries: 0,
        updatedAtUtc: grantedAtUtc,
      };
      this._discoveryCodexByPassport.set(passportId, codex);
    }

    let added = false;
    if (!codex.discoveredRewardDefinitionIds.includes(definition.rewardId)) {
      codex.discoveredRewardDefinitionIds.push(definition.rewardId);
      added = true;
    }
    if (
      isNonEmptyString(definition.familyId) &&
      !codex.discoveredEncounterFamilyIds.includes(definition.familyId)
    ) {
      codex.discoveredEncounterFamilyIds.push(definition.familyId);
      added = true;
    }
    if (
      definition.category === 'life_masterwork' &&
      definition.subtype === 'recipe' &&
      !codex.discoveredRecipeIds.includes(definition.rewardId)
    ) {
      codex.discoveredRecipeIds.push(definition.rewardId);
    }
    const seedDigest =
      normalizeFourCharHexDigest(originWorldDigest) ||
      computeShortDigest(String(worldSeed || this._defaultWorldSeed), 4);
    if (!codex.visitedWorldSeedDigests.includes(seedDigest)) {
      codex.visitedWorldSeedDigests.push(seedDigest);
    }
    if (added) {
      codex.totalDiscoveries += 1;
    }
    codex.updatedAtUtc = grantedAtUtc;
  }

  /**
   * Records a strictly experienced Personal Travel Journal entry (`DiscoveryJournalRules`).
   * Rejects any checklist denominators, unlit flags, or raw `worldSeed` exposure.
   */
  _recordPersonalTravelJournalEntry({
    passportId,
    definition,
    worldId,
    worldName,
    originWorldDigest,
    sourceLocationName = null,
    sourceQuestName = null,
    grantedAtUtc,
    witnessRole = 'primary_recipient',
    provenance = null,
  }) {
    if (!isValidIdentityId(passportId, 'passport') || !isPlainObject(definition)) {
      return null;
    }

    const category = resolveRewardJournalCategory(definition);
    const cleanTitle = sanitizeDisplayString(definition.nameZh || definition.nameEn, definition.rewardId);
    const cleanDesc = sanitizeDisplayString(definition.descriptionZh || definition.descriptionEn, '');
    const cleanWorld = sanitizeDisplayString(worldName || this._defaultWorldName, '晨星四国大陆');
    const cleanQuest = isNonEmptyString(sourceQuestName) ? sanitizeDisplayString(sourceQuestName) : null;
    const cleanLoc = isNonEmptyString(sourceLocationName) ? sanitizeDisplayString(sourceLocationName) : null;

    const noteZh =
      witnessRole === 'companion_witness'
        ? cleanQuest
          ? `同行亲历「${cleanQuest}」，共同见证奇物现世：${cleanDesc}`
          : `与同伴并肩亲历奇遇，共同见证奇物现世：${cleanDesc}`
        : cleanDesc;

    const rawOriginLabel = cleanLoc
      ? `亲历于${cleanWorld} - ${cleanLoc}`
      : `初见于${cleanWorld} (${originWorldDigest})`;
    const safeOriginLabel = rawOriginLabel.replace(/图鉴/g, '手札');

    const candidate = stripChecklistFieldsDeep({
      entryId: `jrn_rew_${definition.rewardId}`,
      discoveryId: `jrn_rew_${definition.rewardId}`,
      rewardDefinitionId: definition.rewardId,
      category,
      titleZh: cleanTitle,
      noteZh,
      originLabelZh: safeOriginLabel,
      worldLabelZh: cleanWorld,
      firstOriginWorldId: worldId,
      originWorldDigest,
      firstWitnessedAt: grantedAtUtc,
      witnessPassportId: passportId,
      witnessRole,
      tradeEligibility: classifyRewardTradeEligibility(definition),
      rarityTier: definition.rarityTier,
      ...(provenance ? { provenanceStamp: provenance } : {}),
    });

    if (!isExperiencedJournalEntry(candidate)) {
      return null;
    }
    const leakCheck = assertNoChecklistLeak(candidate);
    if (!leakCheck.ok) {
      throw new Error(`Reward journal entry checklist leak: ${leakCheck.violations.join('; ')}`);
    }

    const list = this._journalEntriesByPassport.get(passportId) || [];
    const existingIdx = list.findIndex((e) => e.entryId === candidate.entryId);
    if (existingIdx >= 0) {
      const prev = list[existingIdx];
      const upgradedRole =
        prev.witnessRole === 'primary_recipient' || witnessRole === 'primary_recipient'
          ? 'primary_recipient'
          : 'companion_witness';
      const merged = Object.freeze({
        ...prev,
        witnessRole: upgradedRole,
        noteZh: upgradedRole === 'primary_recipient' && witnessRole === 'primary_recipient' ? candidate.noteZh : prev.noteZh,
        ...(provenance && !prev.provenanceStamp ? { provenanceStamp: provenance } : {}),
      });
      list[existingIdx] = merged;
      this._journalEntriesByPassport.set(passportId, list);
      return merged;
    }

    const frozenEntry = Object.freeze(candidate);
    list.push(frozenEntry);
    this._journalEntriesByPassport.set(passportId, list);
    return frozenEntry;
  }

  _trackExternalObject(obj) {
    if (!isPlainObject(obj) || this._activeSavepoints.length === 0) return;
    for (let i = 0; i < this._activeSavepoints.length; i += 1) {
      const sp = this._activeSavepoints[i];
      if (!sp.externalObjects.has(obj)) {
        sp.externalObjects.set(obj, captureObjectState(obj));
      }
    }
  }

  _trackExternalInventory(inventoryService) {
    if (
      !inventoryService ||
      typeof inventoryService.createSavepoint !== 'function' ||
      typeof inventoryService.rollbackToSavepoint !== 'function' ||
      this._activeSavepoints.length === 0
    ) {
      return;
    }
    for (let i = 0; i < this._activeSavepoints.length; i += 1) {
      const sp = this._activeSavepoints[i];
      if (sp.includeDependencies && !sp.externalInventories.has(inventoryService)) {
        sp.externalInventories.set(inventoryService, inventoryService.createSavepoint(sp.childOpts));
      }
    }
  }

  _enqueueOrPublish(run) {
    if (this._deferredPublishStack.length > 0) {
      const frame = this._deferredPublishStack[this._deferredPublishStack.length - 1];
      frame.entries.push({
        order: frame.nextOrder ? frame.nextOrder() : frame.entries.length,
        run,
      });
      return;
    }
    run();
  }

  _discardDeferredFrame(frame) {
    if (!frame || frame.released) return;
    const idx = this._deferredPublishStack.indexOf(frame);
    if (idx >= 0) {
      const removed = this._deferredPublishStack.splice(idx);
      for (let i = 0; i < removed.length; i += 1) {
        removed[i].released = true;
      }
    } else {
      frame.released = true;
    }
  }

  _commitDeferredFrame(frame) {
    if (!frame || frame.released) return;
    frame.released = true;
    const idx = this._deferredPublishStack.indexOf(frame);
    if (idx < 0) return;
    this._deferredPublishStack.splice(idx, 1);
    if (this._deferredPublishStack.length > 0) {
      const target = idx > 0 ? this._deferredPublishStack[idx - 1] : this._deferredPublishStack[0];
      if (idx > 0) {
        for (let i = 0; i < frame.entries.length; i += 1) {
          target.entries.push(frame.entries[i]);
        }
      } else if (frame.entries.length > 0) {
        target.entries.unshift(...frame.entries);
      }
      if (Array.isArray(frame.stagedClaimKeys)) {
        for (let i = 0; i < frame.stagedClaimKeys.length; i += 1) {
          target.stagedClaimKeys.push(frame.stagedClaimKeys[i]);
        }
      }
      return;
    }
    if (Array.isArray(frame.stagedClaimKeys)) {
      for (let i = 0; i < frame.stagedClaimKeys.length; i += 1) {
        this._stagedClaimKeys.delete(frame.stagedClaimKeys[i]);
      }
    }
    if (Array.isArray(frame.sink)) {
      for (let i = 0; i < frame.entries.length; i += 1) {
        frame.sink.push(frame.entries[i]);
      }
      return;
    }
    for (let i = 0; i < frame.entries.length; i += 1) {
      try {
        frame.entries[i].run();
      } catch (err) {
        if (typeof frame.onError === 'function') {
          try {
            frame.onError(err);
          } catch {
            // Isolate listener error handler failures after commit
          }
        }
      }
    }
  }

  createSavepoint(options = {}) {
    const opts = isPlainObject(options) ? options : {};
    const includeDependencies = opts.includeDependencies !== false;
    const deferPublish = opts.deferPublish === true;
    const outer = this._deferredPublishStack.length > 0 ? this._deferredPublishStack[0] : null;
    const onError = outer && outer.onError
      ? outer.onError
      : (typeof opts.onError === 'function' ? opts.onError : null);

    let ownedSink = null;
    let sink = outer ? outer.sink : (Array.isArray(opts.sink) ? opts.sink : null);
    let nextOrder = outer && outer.nextOrder
      ? outer.nextOrder
      : (typeof opts.nextOrder === 'function' ? opts.nextOrder : null);
    if (deferPublish && includeDependencies && !outer && !sink) {
      ownedSink = [];
      sink = ownedSink;
      if (!nextOrder) {
        let seq = 0;
        nextOrder = () => {
          seq += 1;
          return seq;
        };
      }
    }

    let deferFrame = null;
    if (deferPublish) {
      deferFrame = {
        entries: [],
        stagedClaimKeys: [],
        sink,
        nextOrder,
        onError,
        released: false,
      };
      this._deferredPublishStack.push(deferFrame);
    }

    const childOpts = deferPublish
      ? {
          deferPublish: true,
          includeDependencies,
          ...(sink ? { sink } : {}),
          ...(nextOrder ? { nextOrder } : {}),
          ...(onError ? { onError } : {}),
        }
      : { includeDependencies };

    const claimedWorldUniquesByWorld = new Map();
    for (const [wId, set] of this._claimedWorldUniquesByWorld.entries()) {
      claimedWorldUniquesByWorld.set(wId, new Set(set));
    }
    const lifeKnowledgeLedger = new Map();
    for (const [k, v] of this._lifeKnowledgeLedger.entries()) {
      lifeKnowledgeLedger.set(k, deepCloneJson(v));
    }
    const discoveryCodexByPassport = new Map();
    for (const [pId, c] of this._discoveryCodexByPassport.entries()) {
      discoveryCodexByPassport.set(pId, deepCloneJson(c));
    }
    const journalEntriesByPassport = new Map();
    for (const [pId, list] of this._journalEntriesByPassport.entries()) {
      journalEntriesByPassport.set(pId, list.slice());
    }

    const claimBoxSp = includeDependencies && this._claimBox && typeof this._claimBox.createSavepoint === 'function'
      ? this._claimBox.createSavepoint(childOpts)
      : null;
    const inventorySp = includeDependencies && this._inventoryService && typeof this._inventoryService.createSavepoint === 'function'
      ? this._inventoryService.createSavepoint(childOpts)
      : null;

    const savepoint = {
      worldRevision: this._worldRevision,
      receiptSequence: this._receiptSequence,
      worldLootAvailabilityByWorld: new Map(this._worldLootAvailabilityByWorld),
      registeredPassports: new Map(this._registeredPassports),
      receiptsByClaimKey: new Map(this._receiptsByClaimKey),
      receiptsByTransactionId: new Map(this._receiptsByTransactionId),
      receiptsByReceiptId: new Map(this._receiptsByReceiptId),
      stagedClaimKeys: new Set(this._stagedClaimKeys),
      claimedWorldUniquesByWorld,
      lifeKnowledgeLedger,
      discoveryCodexByPassport,
      journalEntriesByPassport,
      affixRegistryById: this._affixRegistry && this._affixRegistry._byId instanceof Map
        ? new Map(this._affixRegistry._byId)
        : null,
      claimBox: claimBoxSp,
      inventory: inventorySp,
      includeDependencies,
      childOpts,
      externalObjects: new Map(),
      externalInventories: new Map(),
      released: false,
      ...(deferFrame ? { deferFrame } : {}),
      ...(ownedSink ? { ownedSink, onError, ownedSinkFlushed: false } : {}),
    };
    this._activeSavepoints.push(savepoint);
    return savepoint;
  }

  rollbackToSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object') return;
    if (!savepoint.released) {
      const idx = this._activeSavepoints.indexOf(savepoint);
      if (idx >= 0) {
        const removed = this._activeSavepoints.splice(idx);
        for (let i = 0; i < removed.length; i += 1) {
          removed[i].released = true;
        }
      } else {
        savepoint.released = true;
      }
    }
    if (savepoint.deferFrame) {
      this._discardDeferredFrame(savepoint.deferFrame);
    }
    if (savepoint.ownedSink) {
      savepoint.ownedSink.length = 0;
      savepoint.ownedSinkFlushed = true;
    }
    const extInvs = Array.from(savepoint.externalInventories.entries());
    for (let i = extInvs.length - 1; i >= 0; i -= 1) {
      const [inv, invSp] = extInvs[i];
      inv.rollbackToSavepoint(invSp);
    }
    if (savepoint.inventory && this._inventoryService && typeof this._inventoryService.rollbackToSavepoint === 'function') {
      this._inventoryService.rollbackToSavepoint(savepoint.inventory);
    }
    if (savepoint.claimBox && this._claimBox && typeof this._claimBox.rollbackToSavepoint === 'function') {
      this._claimBox.rollbackToSavepoint(savepoint.claimBox);
    }
    for (const [obj, entries] of savepoint.externalObjects.entries()) {
      restoreObjectStateInPlace(obj, entries);
    }
    this._worldRevision = savepoint.worldRevision;
    this._receiptSequence = savepoint.receiptSequence;
    this._worldLootAvailabilityByWorld = new Map(savepoint.worldLootAvailabilityByWorld);
    this._registeredPassports = new Map(savepoint.registeredPassports);
    this._receiptsByClaimKey = new Map(savepoint.receiptsByClaimKey);
    this._receiptsByTransactionId = new Map(savepoint.receiptsByTransactionId);
    this._receiptsByReceiptId = new Map(savepoint.receiptsByReceiptId);
    this._stagedClaimKeys = new Set(savepoint.stagedClaimKeys);
    this._claimedWorldUniquesByWorld = new Map();
    for (const [wId, set] of savepoint.claimedWorldUniquesByWorld.entries()) {
      this._claimedWorldUniquesByWorld.set(wId, new Set(set));
    }
    this._lifeKnowledgeLedger = new Map();
    for (const [k, v] of savepoint.lifeKnowledgeLedger.entries()) {
      this._lifeKnowledgeLedger.set(k, deepCloneJson(v));
    }
    this._discoveryCodexByPassport = new Map();
    for (const [pId, c] of savepoint.discoveryCodexByPassport.entries()) {
      this._discoveryCodexByPassport.set(pId, deepCloneJson(c));
    }
    this._journalEntriesByPassport = new Map();
    for (const [pId, list] of savepoint.journalEntriesByPassport.entries()) {
      this._journalEntriesByPassport.set(pId, list.slice());
    }
    if (savepoint.affixRegistryById && this._affixRegistry && this._affixRegistry._byId instanceof Map) {
      this._affixRegistry._byId.clear();
      for (const [k, v] of savepoint.affixRegistryById.entries()) {
        this._affixRegistry._byId.set(k, v);
      }
    }
  }

  commitSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object' || savepoint.released) return;
    savepoint.released = true;
    const idx = this._activeSavepoints.indexOf(savepoint);
    if (idx >= 0) {
      this._activeSavepoints.splice(idx, 1);
    }
    if (savepoint.claimBox && this._claimBox && typeof this._claimBox.commitSavepoint === 'function') {
      this._claimBox.commitSavepoint(savepoint.claimBox);
    }
    if (savepoint.inventory && this._inventoryService && typeof this._inventoryService.commitSavepoint === 'function') {
      this._inventoryService.commitSavepoint(savepoint.inventory);
    }
    for (const [inv, invSp] of savepoint.externalInventories.entries()) {
      if (typeof inv.commitSavepoint === 'function') {
        inv.commitSavepoint(invSp);
      }
    }
    if (savepoint.deferFrame) {
      this._commitDeferredFrame(savepoint.deferFrame);
    }
    if (savepoint.ownedSink && !savepoint.ownedSinkFlushed) {
      savepoint.ownedSinkFlushed = true;
      const queued = savepoint.ownedSink.slice().sort((a, b) => a.order - b.order);
      savepoint.ownedSink.length = 0;
      for (let i = 0; i < queued.length; i += 1) {
        try {
          queued[i].run();
        } catch (err) {
          if (typeof savepoint.onError === 'function') {
            try {
              savepoint.onError(err);
            } catch {
              // Isolate listener error handler failures after commit
            }
          }
        }
      }
    }
  }

  _emitGrantEvent(receipt, deliveryOutcome) {
    this._enqueueOrPublish(() => this._publishGrantEventNow(receipt, deliveryOutcome));
  }

  _publishGrantEventNow(receipt, deliveryOutcome) {
    if (!this._eventBus || this._eventBus.disposed) return;
    const publishFn =
      typeof this._eventBus.publish === 'function' ? this._eventBus.publish.bind(this._eventBus) : null;
    if (!publishFn) return;
    try {
      const seq =
        typeof this._eventBus.getLastSequence === 'function'
          ? this._eventBus.getLastSequence() + 1
          : this._receiptSequence;
      publishFn({
        eventId: `evt_rew_${receipt.receiptId}`,
        type: 'reward/granted',
        category: 'reward',
        sessionId: this._eventBus.sessionId || 'default',
        sequence: seq,
        revision: receipt.worldRevision,
        timestampMs: Date.now(),
        causedByCommandId: receipt.transactionId,
        actorId: receipt.recipientPassportId,
        payload: {
          receiptId: receipt.receiptId,
          claimKey: receipt.claimKey,
          rewardDefinitionId: receipt.rewardDefinitionId,
          category: receipt.category,
          grantScope: receipt.grantScope,
          tradeEligibility: receipt.tradeEligibility,
          originWorldDigest: receipt.originWorldDigest,
          deliveryTarget: deliveryOutcome.deliveryTarget,
          grantedInstanceId: deliveryOutcome.grantedInstanceId || null,
        },
      });
    } catch {
      // Non-fatal if caller injected a lightweight stub bus
    }
  }

  _failure(code, message, extra = undefined) {
    const out = {
      ok: false,
      code,
      message: sanitizeDisplayString(message, '奖励结算失败'),
      worldRevision: this._worldRevision,
    };
    if (extra !== undefined) {
      out.details = extra;
    }
    return deepFreeze(out);
  }

  serialize() {
    const receipts = Array.from(this._receiptsByClaimKey.values()).map((r) => deepCloneJson(r));
    const worldUniques = {};
    for (const [wId, set] of this._claimedWorldUniquesByWorld.entries()) {
      worldUniques[wId] = Array.from(set);
    }
    const lifeUnlocks = {};
    for (const [k, v] of this._lifeKnowledgeLedger.entries()) {
      lifeUnlocks[k] = deepCloneJson(v);
    }
    const codexByPassport = {};
    for (const [pId, c] of this._discoveryCodexByPassport.entries()) {
      codexByPassport[pId] = stripChecklistFieldsDeep(deepCloneJson(c));
    }
    const journalByPassport = {};
    for (const [pId, entries] of this._journalEntriesByPassport.entries()) {
      journalByPassport[pId] = stripChecklistFieldsDeep(deepCloneJson(entries));
    }
    return {
      schemaVersion: 1,
      worldRevision: this._worldRevision,
      receiptSequence: this._receiptSequence,
      receipts,
      claimedWorldUniquesByWorld: worldUniques,
      lifeKnowledgeLedger: lifeUnlocks,
      discoveryCodexByPassport: codexByPassport,
      journalEntriesByPassport: journalByPassport,
      claimBox: this._claimBox.serialize(),
    };
  }

  restore(snapshot) {
    if (!isPlainObject(snapshot)) {
      throw new TypeError('RewardGrantService.restore requires a plain object snapshot');
    }
    this._receiptsByClaimKey.clear();
    this._receiptsByTransactionId.clear();
    this._receiptsByReceiptId.clear();
    this._stagedClaimKeys.clear();
    this._claimedWorldUniquesByWorld.clear();
    this._lifeKnowledgeLedger.clear();
    this._discoveryCodexByPassport.clear();
    this._journalEntriesByPassport.clear();

    this._worldRevision =
      Number.isInteger(snapshot.worldRevision) && snapshot.worldRevision >= 0
        ? snapshot.worldRevision
        : 0;
    this._receiptSequence =
      Number.isInteger(snapshot.receiptSequence) && snapshot.receiptSequence >= 0
        ? snapshot.receiptSequence
        : 0;

    if (Array.isArray(snapshot.receipts)) {
      for (const raw of snapshot.receipts) {
        if (!isPlainObject(raw) || !isNonEmptyString(raw.claimKey)) continue;
        const frozen = deepFreeze(deepCloneJson(raw));
        this._receiptsByClaimKey.set(frozen.claimKey, frozen);
        if (isNonEmptyString(frozen.transactionId)) {
          this._receiptsByTransactionId.set(frozen.transactionId, frozen);
        }
        if (isNonEmptyString(frozen.receiptId)) {
          this._receiptsByReceiptId.set(frozen.receiptId, frozen);
        }
      }
    }

    if (isPlainObject(snapshot.claimedWorldUniquesByWorld)) {
      for (const [wId, arr] of Object.entries(snapshot.claimedWorldUniquesByWorld)) {
        if (Array.isArray(arr)) {
          this._claimedWorldUniquesByWorld.set(wId, new Set(arr.filter(isNonEmptyString)));
        }
      }
    }

    if (isPlainObject(snapshot.lifeKnowledgeLedger)) {
      for (const [k, v] of Object.entries(snapshot.lifeKnowledgeLedger)) {
        if (isPlainObject(v)) {
          this._lifeKnowledgeLedger.set(k, deepCloneJson(v));
        }
      }
    }

    if (isPlainObject(snapshot.discoveryCodexByPassport)) {
      for (const [pId, c] of Object.entries(snapshot.discoveryCodexByPassport)) {
        if (isPlainObject(c)) {
          this._discoveryCodexByPassport.set(pId, stripChecklistFieldsDeep(deepCloneJson(c)));
        }
      }
    }

    if (isPlainObject(snapshot.journalEntriesByPassport)) {
      for (const [pId, list] of Object.entries(snapshot.journalEntriesByPassport)) {
        if (Array.isArray(list)) {
          const clean = stripChecklistFieldsDeep(list)
            .filter(isExperiencedJournalEntry)
            .map((e) => Object.freeze(e));
          this._journalEntriesByPassport.set(pId, clean);
        }
      }
    }

    if (isPlainObject(snapshot.claimBox)) {
      this._claimBox.restore(snapshot.claimBox);
    }

    return this.serialize();
  }
}

export function createRewardGrantService(options = {}) {
  return new RewardGrantService(options);
}

export default RewardGrantService;
