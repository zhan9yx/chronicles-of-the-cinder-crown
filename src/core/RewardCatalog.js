/**
 * @file src/core/RewardCatalog.js
 * Immutable Unified Reward Catalog, Anti-Inflation Power-Budget Validator, and Provenance Stamp Builder.
 *
 * Architectural boundary (Section 3.3):
 * - `RewardCatalog` is strictly read-only for immutable reward definition lookup & validation.
 * - Actual reward granting, inventory mutation, and persistent claim locks are owned by
 *   Track B's `RewardGrantService` so there is never a split reward authority.
 *
 * Covers all 7 reward categories:
 *   'weapon' | 'armor_relic' | 'skill_art' | 'rare_affix' |
 *   'title' | 'signature_appearance' | 'life_masterwork'
 */

import {
  assertValidIdentityId,
  computeDeterministicHash128,
  computeShortDigest,
  isValidIdentityId,
} from './IdentityIds.js';
import { ITEM_QUALITY_TIERS, PROVENANCE_CLASSES } from './RarityTuningConfig.js';
import { defaultI18n } from '../i18n/index.js';

export const REWARD_SCHEMA_VERSION = 1;
export const PROVENANCE_STAMP_VERSION = 1;

export const REWARD_CATEGORIES = Object.freeze([
  'weapon',
  'armor_relic',
  'skill_art',
  'rare_affix',
  'title',
  'signature_appearance',
  'life_masterwork',
]);

export const REWARD_CATEGORY_ALIASES = Object.freeze({
  weapon: 'weapon',
  armor_relic: 'armor_relic',
  equipment: 'armor_relic',
  relic: 'armor_relic',
  skill_art: 'skill_art',
  skill: 'skill_art',
  rare_affix: 'rare_affix',
  affix: 'rare_affix',
  title: 'title',
  signature_appearance: 'signature_appearance',
  appearance: 'signature_appearance',
  life_masterwork: 'life_masterwork',
  life: 'life_masterwork',
});

export const REWARD_UNIQUE_SCOPES = Object.freeze([
  'none',
  'passport',
  'world',
  'season',
]);

export const REWARD_BINDING_MODES = Object.freeze([
  'tradable',
  'bind_on_equip',
  'bind_on_learn',
  'bind_on_acquire',
  'world_bound',
]);

export const REWARD_LINES = Object.freeze(['adventure', 'life', 'hybrid']);

export const PROVENANCE_TRUST_DOMAINS = Object.freeze(['personal', 'friends', 'verified']);

export const SKILL_ACTION_COSTS = Object.freeze([
  'action',
  'bonus_action',
  'reaction',
  'ritual',
  'profession',
]);

/**
 * Unified Anti-Inflation Power Budget Redlines (Section 2.10 + V19_ANTI_INFLATION_CAPS).
 * Rare rewards enter the same bounded final budget rather than stacking an unbounded tier on top.
 */
export const REWARD_POWER_BUDGET_CAPS = Object.freeze({
  maxEnhancementPlus: 3,
  maxSingleSourceAttackBonus: 3,
  maxSingleSourceDamageBonus: 5,
  maxCombinedUpgradeAttackBonus: 5,
  maxCombinedUpgradeDamageBonus: 5,
  maxShieldAndCoreAcBonus: 5,
  maxWeaponSpellDcBonus: 3,
  maxCritChanceBonusPct: 15,
  maxPoiseBreakTotal: 64,
  maxSustainedDpsUpliftPct: 15,
  maxAffixChainDepth: 2,
  maxCoreMechanicAffixesPerItem: 1,
  maxSupportAffixesPerItem: 2,
  allowTitleCombatMultipliers: false,
  allowAppearanceCombatStats: false,
  allowPermanentFullBodyGlow: false,
  allowInfiniteActionLoop: false,
  allowZeroCostInfiniteProduction: false,
});

const EMOJI_CHECK = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT_CHECK = /\s\u00b7|\u00b7\s/;

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

function deepClone(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(deepClone);
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] = deepClone(v);
  }
  return out;
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function checkCleanDisplayText(str, field, errors) {
  if (typeof str !== 'string') return;
  if (EMOJI_CHECK.test(str)) {
    errors.push(Object.freeze({ path: field, code: 'EMOJI_FORBIDDEN', message: 'Display text must not contain emoji' }));
  }
  if (SPACED_MIDDLE_DOT_CHECK.test(str)) {
    errors.push(
      Object.freeze({
        path: field,
        code: 'SPACED_DOT_FORBIDDEN',
        message: 'Display text must not contain spaced middle-dot separators',
      })
    );
  }
}

/**
 * Normalizes a canonical category name or Section 2.6 shorthand alias to one of the 7 canonical categories.
 *
 * @param {unknown} category
 * @returns {string | null}
 */
export function normalizeRewardCategory(category) {
  if (typeof category !== 'string') return null;
  const key = category.trim().toLowerCase();
  return REWARD_CATEGORY_ALIASES[key] ?? null;
}

/**
 * Validates a reward definition against V19 anti-inflation caps and Section 2.10 redlines.
 *
 * @param {object} definition
 * @returns {Readonly<{
 *   valid: boolean,
 *   errors: ReadonlyArray<{ path: string, code: string, message: string }>,
 *   warnings: ReadonlyArray<{ path: string, code: string, message: string }>
 * }>}
 */
export function validateRewardPowerBudget(definition) {
  const errors = [];
  const warnings = [];
  const pushErr = (path, code, message) => errors.push(Object.freeze({ path, code, message }));
  const pushWarn = (path, code, message) => warnings.push(Object.freeze({ path, code, message }));

  if (!definition || typeof definition !== 'object') {
    pushErr('definition', 'INVALID_DEFINITION', 'Reward definition must be an object');
    return Object.freeze({ ok: false, valid: false, errors: Object.freeze(errors), warnings: Object.freeze(warnings) });
  }

  const category = normalizeRewardCategory(definition.category);
  if (!category) {
    pushErr('category', 'UNKNOWN_CATEGORY', `Unknown reward category "${String(definition.category)}"`);
    return Object.freeze({ ok: false, valid: false, errors: Object.freeze(errors), warnings: Object.freeze(warnings) });
  }

  const pb = definition.powerBudget && typeof definition.powerBudget === 'object' ? definition.powerBudget : {};
  const caps = REWARD_POWER_BUDGET_CAPS;

  const numericChecks = [
    ['enhancementPlus', caps.maxEnhancementPlus, 'ENHANCEMENT_CAP_EXCEEDED'],
    ['attackBonus', caps.maxSingleSourceAttackBonus, 'ATTACK_BONUS_CAP_EXCEEDED'],
    ['damageBonus', caps.maxSingleSourceDamageBonus, 'DAMAGE_BONUS_CAP_EXCEEDED'],
    ['combinedAttackBonus', caps.maxCombinedUpgradeAttackBonus, 'COMBINED_ATTACK_CAP_EXCEEDED'],
    ['combinedDamageBonus', caps.maxCombinedUpgradeDamageBonus, 'COMBINED_DAMAGE_CAP_EXCEEDED'],
    ['acBonus', caps.maxShieldAndCoreAcBonus, 'AC_BONUS_CAP_EXCEEDED'],
    ['spellDcBonus', caps.maxWeaponSpellDcBonus, 'SPELL_DC_CAP_EXCEEDED'],
    ['critChanceBonusPct', caps.maxCritChanceBonusPct, 'CRIT_BONUS_CAP_EXCEEDED'],
    ['poiseBreakTotal', caps.maxPoiseBreakTotal, 'POISE_BREAK_CAP_EXCEEDED'],
    ['sustainedDpsUpliftPct', caps.maxSustainedDpsUpliftPct, 'SUSTAINED_DPS_UPLIFT_EXCEEDED'],
  ];

  for (const [field, maxAllowed, code] of numericChecks) {
    if (pb[field] !== undefined) {
      const val = Number(pb[field]);
      if (!Number.isFinite(val) || val < 0) {
        pushErr(`powerBudget.${field}`, 'INVALID_BUDGET_NUMBER', `${field} must be a non-negative finite number`);
      } else if (val > maxAllowed) {
        pushErr(
          `powerBudget.${field}`,
          code,
          `${field} (${val}) exceeds anti-inflation redline (${maxAllowed})`
        );
      }
    }
  }

  if (pb.grantsInfiniteActions === true) {
    pushErr('powerBudget.grantsInfiniteActions', 'INFINITE_ACTIONS_FORBIDDEN', 'Infinite extra actions are strictly forbidden');
  }

  if (category === 'weapon' || category === 'armor_relic') {
    if ((pb.coreMechanicAffixCount ?? 0) > caps.maxCoreMechanicAffixesPerItem) {
      pushErr(
        'powerBudget.coreMechanicAffixCount',
        'TOO_MANY_CORE_AFFIXES',
        `Items may carry at most ${caps.maxCoreMechanicAffixesPerItem} core mechanic affix`
      );
    }
    if ((pb.supportAffixCount ?? 0) > caps.maxSupportAffixesPerItem) {
      pushErr(
        'powerBudget.supportAffixCount',
        'TOO_MANY_SUPPORT_AFFIXES',
        `Items may carry at most ${caps.maxSupportAffixesPerItem} support affixes`
      );
    }
  }

  if (category === 'rare_affix') {
    const spec = definition.affixSpec && typeof definition.affixSpec === 'object' ? definition.affixSpec : null;
    if (!spec) {
      pushErr('affixSpec', 'MISSING_AFFIX_SPEC', 'rare_affix reward requires an affixSpec object');
    } else {
      if (spec.selfTriggerAllowed === true) {
        pushErr('affixSpec.selfTriggerAllowed', 'SELF_TRIGGER_LOOP_FORBIDDEN', 'Affix self-trigger recursion is forbidden');
      }
      if (!Number.isInteger(spec.maxTriggerDepth) || spec.maxTriggerDepth < 1 || spec.maxTriggerDepth > caps.maxAffixChainDepth) {
        pushErr(
          'affixSpec.maxTriggerDepth',
          'AFFIX_CHAIN_DEPTH_EXCEEDED',
          `maxTriggerDepth must be 1..${caps.maxAffixChainDepth}`
        );
      }
      if (spec.oncePerTurn !== true && !(Number(spec.internalCooldown) > 0)) {
        pushErr(
          'affixSpec.oncePerTurn',
          'UNBOUNDED_AFFIX_TRIGGER',
          'rare_affix must enforce oncePerTurn=true or internalCooldown > 0'
        );
      }
      if (!isNonEmptyString(spec.exclusiveGroup)) {
        pushErr('affixSpec.exclusiveGroup', 'MISSING_EXCLUSIVE_GROUP', 'rare_affix requires an exclusiveGroup');
      }
    }
  }

  if (category === 'skill_art') {
    const spec = definition.skillSpec && typeof definition.skillSpec === 'object' ? definition.skillSpec : null;
    if (!spec) {
      pushErr('skillSpec', 'MISSING_SKILL_SPEC', 'skill_art reward requires a skillSpec object');
    } else if (!SKILL_ACTION_COSTS.includes(spec.actionCost)) {
      pushErr(
        'skillSpec.actionCost',
        'INVALID_ACTION_COST',
        `skillSpec.actionCost must be one of: ${SKILL_ACTION_COSTS.join(', ')}`
      );
    }
  }

  if (category === 'title') {
    const forbiddenCombatFields = [
      'attackBonus',
      'damageBonus',
      'acBonus',
      'spellDcBonus',
      'critChanceBonusPct',
      'sustainedDpsUpliftPct',
      'globalCombatMultiplier',
    ];
    for (const field of forbiddenCombatFields) {
      if (Number(pb[field] ?? 0) > 0) {
        pushErr(
          `powerBudget.${field}`,
          'TITLE_COMBAT_STAT_FORBIDDEN',
          `Titles provide social standing and dialogue unlocks, never permanent combat stat "${field}"`
        );
      }
    }
  }

  if (category === 'signature_appearance') {
    const forbiddenCombatFields = [
      'attackBonus',
      'damageBonus',
      'acBonus',
      'spellDcBonus',
      'critChanceBonusPct',
      'sustainedDpsUpliftPct',
    ];
    for (const field of forbiddenCombatFields) {
      if (Number(pb[field] ?? 0) > 0) {
        pushErr(
          `powerBudget.${field}`,
          'APPEARANCE_COMBAT_STAT_FORBIDDEN',
          `Signature appearances are visual-only and must not grant combat stat "${field}"`
        );
      }
    }
    if (definition.appearanceSpec?.permanentFullBodyGlow === true) {
      pushErr(
        'appearanceSpec.permanentFullBodyGlow',
        'PERMANENT_GLOW_FORBIDDEN',
        'Section 2.7E forbids expressing rarity via constant full-body glow'
      );
    }
  }

  if (category === 'life_masterwork') {
    const lifeSpec = definition.lifeSpec && typeof definition.lifeSpec === 'object' ? definition.lifeSpec : null;
    if (!lifeSpec) {
      pushErr('lifeSpec', 'MISSING_LIFE_SPEC', 'life_masterwork reward requires a lifeSpec object');
    } else {
      if (lifeSpec.zeroCostInfiniteCopy === true) {
        pushErr(
          'lifeSpec.zeroCostInfiniteCopy',
          'INFINITE_LIFE_COPY_FORBIDDEN',
          'Zero-cost infinite production/copying is strictly forbidden'
        );
      }
      if (!Array.isArray(lifeSpec.productionConstraints) || lifeSpec.productionConstraints.length === 0) {
        pushErr(
          'lifeSpec.productionConstraints',
          'MISSING_PRODUCTION_CONSTRAINTS',
          'life_masterwork must declare material, time, season, clientele, or transport constraints'
        );
      }
      if (lifeSpec.breedableOrCraftable && lifeSpec.offspringInheritsWorldUnique === true) {
        pushErr(
          'lifeSpec.offspringInheritsWorldUnique',
          'OFFSPRING_UNIQUE_INHERITANCE_FORBIDDEN',
          'Offspring or recrafted copies must not inherit original world-unique status'
        );
      }
    }
  }

  if (definition.rarityTier >= 3 && !definition.provenanceEligible) {
    pushWarn('provenanceEligible', 'HIGH_TIER_WITHOUT_PROVENANCE', 'T3/T4 rewards should typically be provenanceEligible');
  }

  return Object.freeze({
    ok: errors.length === 0,
    valid: errors.length === 0,
    errors: Object.freeze(errors),
    warnings: Object.freeze(warnings),
  });
}

/**
 * Validates the complete schema + power budget + text hygiene of a single RewardDefinition.
 */
export function validateRewardDefinition(entry) {
  const errors = [];
  const push = (path, code, message) => errors.push(Object.freeze({ path, code, message }));

  if (!entry || typeof entry !== 'object') {
    push('entry', 'INVALID_ENTRY', 'Reward definition must be an object');
    return Object.freeze({ ok: false, valid: false, errors: Object.freeze(errors) });
  }

  if (!isNonEmptyString(entry.rewardId)) push('rewardId', 'MISSING_REWARD_ID', 'rewardId is required');
  if (!Number.isInteger(entry.definitionVersion) || entry.definitionVersion < 1) {
    push('definitionVersion', 'INVALID_VERSION', 'definitionVersion must be an integer >= 1');
  }

  const canonicalCategory = normalizeRewardCategory(entry.category);
  if (!canonicalCategory) {
    push('category', 'INVALID_CATEGORY', `category must be one of: ${REWARD_CATEGORIES.join(', ')}`);
  }

  if (!isNonEmptyString(entry.subtype)) push('subtype', 'MISSING_SUBTYPE', 'subtype is required');
  if (!Number.isInteger(entry.rarityTier) || entry.rarityTier < 0 || entry.rarityTier > 4) {
    push('rarityTier', 'INVALID_RARITY_TIER', 'rarityTier must be integer 0..4');
  }
  if (!ITEM_QUALITY_TIERS.includes(entry.defaultItemQuality ?? 'common')) {
    push('defaultItemQuality', 'INVALID_ITEM_QUALITY', `defaultItemQuality must be one of: ${ITEM_QUALITY_TIERS.join(', ')}`);
  }
  if (!PROVENANCE_CLASSES.includes(entry.provenanceClass ?? 'standard')) {
    push('provenanceClass', 'INVALID_PROVENANCE_CLASS', `provenanceClass must be one of: ${PROVENANCE_CLASSES.join(', ')}`);
  }
  if (!isNonEmptyString(entry.familyId)) push('familyId', 'MISSING_FAMILY_ID', 'familyId is required');
  if (!REWARD_UNIQUE_SCOPES.includes(entry.uniqueScope)) {
    push('uniqueScope', 'INVALID_UNIQUE_SCOPE', `uniqueScope must be one of: ${REWARD_UNIQUE_SCOPES.join(', ')}`);
  }
  if (!REWARD_BINDING_MODES.includes(entry.binding)) {
    push('binding', 'INVALID_BINDING', `binding must be one of: ${REWARD_BINDING_MODES.join(', ')}`);
  }
  if (!REWARD_LINES.includes(entry.line ?? 'adventure')) {
    push('line', 'INVALID_LINE', `line must be one of: ${REWARD_LINES.join(', ')}`);
  }
  if (typeof entry.provenanceEligible !== 'boolean') {
    push('provenanceEligible', 'INVALID_BOOLEAN', 'provenanceEligible must be boolean');
  }
  if (!Array.isArray(entry.assetRefs)) {
    push('assetRefs', 'INVALID_ASSET_REFS', 'assetRefs must be an array of asset IDs');
  }
  if (!isNonEmptyString(entry.balanceProfileId)) {
    push('balanceProfileId', 'MISSING_BALANCE_PROFILE', 'balanceProfileId is required');
  }
  if (!isNonEmptyString(entry.nameKey)) push('nameKey', 'MISSING_NAME_KEY', 'nameKey is required');
  if (!isNonEmptyString(entry.descriptionKey)) push('descriptionKey', 'MISSING_DESCRIPTION_KEY', 'descriptionKey is required');

  checkCleanDisplayText(entry.nameZh, 'nameZh', errors);
  checkCleanDisplayText(entry.nameEn, 'nameEn', errors);
  checkCleanDisplayText(entry.descriptionZh, 'descriptionZh', errors);
  checkCleanDisplayText(entry.descriptionEn, 'descriptionEn', errors);

  const budgetCheck = validateRewardPowerBudget(entry);
  if (!budgetCheck.valid) {
    errors.push(...budgetCheck.errors);
  }

  return Object.freeze({
    ok: errors.length === 0,
    valid: errors.length === 0,
    errors: Object.freeze(errors),
  });
}

/**
 * Builds an immutable ProvenanceStampV1 record for a unique item, crafted masterwork,
 * signature garment, or rare companion.
 *
 * Security & privacy guarantees:
 * - Never stores raw world seeds (always hashes `originWorldSeed` into a short uppercase `originSeedDigest`).
 * - Never stores raw platform account tokens or hidden encounter exact coordinates.
 * - Offspring (`parentInstanceIds.length > 0`) retain lineage & breeder credit while setting
 *   `isOffspring: true` and `inheritsWorldUnique: false`.
 *
 * @param {object} input
 */
export function buildProvenanceStamp(input) {
  if (!input || typeof input !== 'object') {
    throw new TypeError('buildProvenanceStamp requires an input object');
  }

  const instanceId = assertValidIdentityId(input.instanceId, 'instance', 'instanceId');
  const definitionId = isNonEmptyString(input.definitionId) ? input.definitionId.trim() : null;
  if (!definitionId) throw new TypeError('definitionId must be a non-empty string');

  const originWorldId = assertValidIdentityId(input.originWorldId, 'world', 'originWorldId');
  const originWorldName = isNonEmptyString(input.originWorldName) ? input.originWorldName.trim() : null;
  if (!originWorldName) throw new TypeError('originWorldName must be a non-empty string');

  let originSeedDigest;
  if (isNonEmptyString(input.originSeedDigest)) {
    originSeedDigest = input.originSeedDigest.trim().toUpperCase().replace(/[^A-F0-9]/g, '').slice(0, 8);
    if (originSeedDigest.length < 4) {
      throw new TypeError('originSeedDigest must contain at least 4 hex characters');
    }
  } else if (isNonEmptyString(input.originWorldSeed)) {
    originSeedDigest = computeShortDigest(input.originWorldSeed.trim(), 4);
  } else {
    originSeedDigest = computeShortDigest(originWorldId, 4);
  }

  const generatorVersion = Number(input.generatorVersion ?? 3);
  if (!Number.isInteger(generatorVersion) || generatorVersion < 1) {
    throw new TypeError('generatorVersion must be a positive integer');
  }

  const sourceEncounterId = isNonEmptyString(input.sourceEncounterId) ? input.sourceEncounterId.trim() : null;
  if (!sourceEncounterId) throw new TypeError('sourceEncounterId must be a non-empty string');

  const sourceQuestNameKey = isNonEmptyString(input.sourceQuestNameKey)
    ? input.sourceQuestNameKey.trim()
    : 'provenance.quest.unnamed';
  const sourceLocationKey = isNonEmptyString(input.sourceLocationKey)
    ? input.sourceLocationKey.trim()
    : 'provenance.location.frontier';

  const firstOwnerPassportId = assertValidIdentityId(
    input.firstOwnerPassportId,
    'passport',
    'firstOwnerPassportId'
  );
  const firstOwnerDisplayName = isNonEmptyString(input.firstOwnerDisplayName)
    ? input.firstOwnerDisplayName.trim()
    : null;
  if (!firstOwnerDisplayName) throw new TypeError('firstOwnerDisplayName must be a non-empty string');

  const acquiredGameDay = Math.max(0, Math.floor(Number(input.acquiredGameDay ?? 1)));
  const acquiredWorldTime = Math.max(0, Number(input.acquiredWorldTime ?? 0));

  const creatorPassportId = input.creatorPassportId
    ? assertValidIdentityId(input.creatorPassportId, 'passport', 'creatorPassportId')
    : null;
  const creatorDisplayName = isNonEmptyString(input.creatorDisplayName)
    ? input.creatorDisplayName.trim()
    : null;

  const parentInstanceIds = Array.isArray(input.parentInstanceIds)
    ? input.parentInstanceIds.map((pid, idx) =>
        assertValidIdentityId(pid, 'instance', `parentInstanceIds[${idx}]`)
      )
    : [];

  const isOffspring = parentInstanceIds.length > 0;
  const trustDomain = PROVENANCE_TRUST_DOMAINS.includes(input.trustDomain)
    ? input.trustDomain
    : 'personal';

  const receiptId = isNonEmptyString(input.receiptId) ? input.receiptId.trim() : null;
  if (!receiptId) throw new TypeError('receiptId must be a non-empty string');

  const textErrors = [];
  checkCleanDisplayText(originWorldName, 'originWorldName', textErrors);
  checkCleanDisplayText(firstOwnerDisplayName, 'firstOwnerDisplayName', textErrors);
  if (creatorDisplayName) checkCleanDisplayText(creatorDisplayName, 'creatorDisplayName', textErrors);
  if (isNonEmptyString(input.itemDisplayName)) checkCleanDisplayText(input.itemDisplayName, 'itemDisplayName', textErrors);
  if (isNonEmptyString(input.sourceQuestFallbackName)) {
    checkCleanDisplayText(input.sourceQuestFallbackName, 'sourceQuestFallbackName', textErrors);
  }
  if (isNonEmptyString(input.sourceLocationFallbackName)) {
    checkCleanDisplayText(input.sourceLocationFallbackName, 'sourceLocationFallbackName', textErrors);
  }
  if (textErrors.length > 0) {
    throw new TypeError(`Provenance text hygiene violation: ${textErrors.map((e) => e.message).join('; ')}`);
  }

  const stamp = {
    version: PROVENANCE_STAMP_VERSION,
    instanceId,
    definitionId,
    itemDisplayName: isNonEmptyString(input.itemDisplayName) ? input.itemDisplayName.trim() : null,
    originWorldId,
    originWorldName,
    originSeedDigest,
    generatorVersion,
    sourceEncounterId,
    sourceQuestNameKey,
    sourceQuestFallbackName: isNonEmptyString(input.sourceQuestFallbackName)
      ? input.sourceQuestFallbackName.trim()
      : null,
    sourceLocationKey,
    sourceLocationFallbackName: isNonEmptyString(input.sourceLocationFallbackName)
      ? input.sourceLocationFallbackName.trim()
      : null,
    firstOwnerPassportId,
    firstOwnerDisplayName,
    currentOwnerDisplayName: isNonEmptyString(input.currentOwnerDisplayName)
      ? input.currentOwnerDisplayName.trim()
      : firstOwnerDisplayName,
    acquiredGameDay,
    acquiredWorldTime,
    creatorPassportId,
    creatorDisplayName,
    parentInstanceIds,
    isOffspring,
    inheritsWorldUnique: !isOffspring && input.inheritsWorldUnique !== false,
    trustDomain,
    receiptId,
    issuerId: trustDomain === 'verified' && isNonEmptyString(input.issuerId) ? input.issuerId.trim() : null,
    signature: trustDomain === 'verified' && isNonEmptyString(input.signature) ? input.signature.trim() : null,
    transferHistory: Array.isArray(input.transferHistory) ? deepClone(input.transferHistory) : [],
  };

  return deepFreeze(stamp);
}

/**
 * Appends a custody transfer or reforge record without ever mutating original Provenance origin fields.
 */
export function appendProvenanceTransfer(stamp, transfer) {
  if (!stamp || typeof stamp !== 'object' || stamp.version !== PROVENANCE_STAMP_VERSION) {
    throw new TypeError('appendProvenanceTransfer requires a valid ProvenanceStampV1');
  }
  if (!transfer || typeof transfer !== 'object') {
    throw new TypeError('transfer record must be an object');
  }
  const toPassportId = assertValidIdentityId(transfer.toPassportId, 'passport', 'transfer.toPassportId');
  const toDisplayName = isNonEmptyString(transfer.toDisplayName) ? transfer.toDisplayName.trim() : null;
  if (!toDisplayName) throw new TypeError('transfer.toDisplayName is required');

  const textErrors = [];
  checkCleanDisplayText(toDisplayName, 'transfer.toDisplayName', textErrors);
  if (textErrors.length > 0) {
    throw new TypeError(`Provenance transfer hygiene error: ${textErrors[0].message}`);
  }

  const entry = {
    transferKind: isNonEmptyString(transfer.transferKind) ? transfer.transferKind.trim() : 'trade',
    toPassportId,
    toDisplayName,
    gameDay: Math.max(0, Math.floor(Number(transfer.gameDay ?? stamp.acquiredGameDay))),
    receiptId: isNonEmptyString(transfer.receiptId) ? transfer.receiptId.trim() : null,
  };

  return deepFreeze({
    ...deepClone(stamp),
    currentOwnerDisplayName: toDisplayName,
    transferHistory: [...deepClone(stamp.transferHistory || []), entry],
  });
}

const TRUST_BADGE_META = Object.freeze({
  personal: Object.freeze({ key: 'provenance.trust.personal', zh: '个人铭刻', en: 'Personal Provenance' }),
  friends: Object.freeze({ key: 'provenance.trust.friends', zh: '好友联机铭刻', en: 'Friends Co-op Provenance' }),
  verified: Object.freeze({ key: 'provenance.trust.verified', zh: '官方认证铭刻', en: 'Verified Season Provenance' }),
});

/**
 * Formats a ProvenanceStampV1 into clean, localized, text-hygiene-compliant UI inscription lines.
 * Strictly zero emoji, zero spaced middle dots, zero leaked raw world seeds or account tokens.
 *
 * @param {object} stamp
 * @param {object} [options]
 * @param {object} [options.i18n=defaultI18n]
 * @param {object} [options.definition] Optional RewardDefinition for localized item name lookup
 */
export function formatProvenanceSummary(stamp, options = {}) {
  if (!stamp || typeof stamp !== 'object' || !isValidIdentityId(stamp.instanceId, 'instance')) {
    throw new TypeError('formatProvenanceSummary requires a valid ProvenanceStampV1');
  }

  const i18n = options.i18n || defaultI18n;
  const locale = typeof i18n?.getLocale === 'function' ? i18n.getLocale() : 'zh-CN';
  const isEn = locale.startsWith('en');
  const def = options.definition || null;

  const resolveText = (key, fallbackZh, fallbackEn) => {
    const fb = isEn ? fallbackEn : fallbackZh;
    return typeof i18n?.t === 'function' ? i18n.t(key, null, fb) : fb;
  };

  const titleLine =
    stamp.itemDisplayName ||
    (def ? resolveText(def.nameKey, def.nameZh, def.nameEn) : stamp.definitionId);

  const questLabel =
    stamp.sourceQuestFallbackName ||
    resolveText(stamp.sourceQuestNameKey, '远行奇遇', 'Frontier Encounter');
  const locationLabel =
    stamp.sourceLocationFallbackName ||
    resolveText(stamp.sourceLocationKey, '外域边境', 'Outer Frontier');

  const trustMeta = TRUST_BADGE_META[stamp.trustDomain] || TRUST_BADGE_META.personal;
  const trustBadgeText = resolveText(trustMeta.key, trustMeta.zh, trustMeta.en);

  const originLine = isEn
    ? `Origin: ${stamp.originWorldName} (${stamp.originSeedDigest})`
    : `出自 ${stamp.originWorldName}（${stamp.originSeedDigest}）`;

  const sourceLine = isEn
    ? `Obtained via ${questLabel} near ${locationLabel}`
    : `得自${locationLabel}的「${questLabel}」`;

  const firstOwnerLine = isEn
    ? `First Owner: ${stamp.firstOwnerDisplayName}`
    : `首位持有人：${stamp.firstOwnerDisplayName}`;

  const currentOwnerLine =
    stamp.currentOwnerDisplayName && stamp.currentOwnerDisplayName !== stamp.firstOwnerDisplayName
      ? isEn
        ? `Current Owner: ${stamp.currentOwnerDisplayName}`
        : `现持有人：${stamp.currentOwnerDisplayName}`
      : null;

  const safeDay =
    Number.isFinite(Number(stamp.acquiredGameDay)) && Number(stamp.acquiredGameDay) > 0
      ? Math.floor(Number(stamp.acquiredGameDay))
      : null;
  const acquiredLine = safeDay
    ? isEn
      ? `Recorded on Day ${safeDay}`
      : `铭刻于第 ${safeDay} 日`
    : isEn
      ? 'Recorded in Chronicle'
      : '载入行旅纪事';

  let lineageLine = null;
  if (stamp.isOffspring) {
    const breeder = stamp.creatorDisplayName || stamp.firstOwnerDisplayName;
    lineageLine = isEn
      ? `Descendant lineage cultivated by ${breeder} (non-original world unique)`
      : `后代血统：由${breeder}培育传承（保留血脉，不继承原始世界唯一资格）`;
  } else if (stamp.creatorDisplayName) {
    lineageLine = isEn
      ? `Crafted by ${stamp.creatorDisplayName}`
      : `制器匠人：${stamp.creatorDisplayName}`;
  }

  const lines = [
    titleLine,
    sourceLine,
    originLine,
    firstOwnerLine,
    ...(currentOwnerLine ? [currentOwnerLine] : []),
    ...(lineageLine ? [lineageLine] : []),
    acquiredLine,
    trustBadgeText,
  ];

  return deepFreeze({
    titleLine,
    sourceLine,
    originLine,
    firstOwnerLine,
    currentOwnerLine,
    lineageLine,
    acquiredLine,
    trustBadgeKey: trustMeta.key,
    trustBadgeText,
    lines,
    text: lines.join('\n'),
  });
}

/**
 * Baseline seed reward definitions spanning all 7 categories and all 5 encounter tiers (T0..T4),
 * covering both adventure/combat and slow-life masterwork loops.
 */
export const DEFAULT_REWARD_DEFINITIONS = deepFreeze([
  // ---------------- 1. WEAPON ----------------
  {
    rewardId: 'rew_wpn_t0_militia_billhook',
    definitionVersion: 1,
    category: 'weapon',
    subtype: 'polearm',
    line: 'adventure',
    rarityTier: 0,
    defaultItemQuality: 'common',
    provenanceClass: 'standard',
    familyId: 'fam_wpn_frontier_militia',
    gameplayEffectId: 'eff_wpn_hook_pull_basic',
    uniqueScope: 'none',
    binding: 'tradable',
    provenanceEligible: false,
    assetRefs: ['wpn_militia_billhook_v1'],
    balanceProfileId: 'bal_wpn_t0_standard',
    nameKey: 'reward.wpn.militia_billhook.name',
    nameZh: '民团钩镰枪',
    nameEn: 'Militia Billhook',
    descriptionKey: 'reward.wpn.militia_billhook.desc',
    descriptionZh: '边镇常见长柄农兵兼备钩镰，可稳健牵制轻装敌人。',
    descriptionEn: 'Dependable frontier billhook forged for both brush-clearing and line defense.',
    powerBudget: {
      enhancementPlus: 0,
      attackBonus: 0,
      damageBonus: 0,
      sustainedDpsUpliftPct: 0,
      coreMechanicAffixCount: 0,
      supportAffixCount: 0,
    },
  },
  {
    rewardId: 'rew_wpn_t2_marsh_reed_glaive',
    definitionVersion: 1,
    category: 'weapon',
    subtype: 'glaive',
    line: 'adventure',
    rarityTier: 2,
    defaultItemQuality: 'masterwork',
    provenanceClass: 'named_encounter',
    familyId: 'fam_wpn_wetland_strider',
    gameplayEffectId: 'eff_wpn_shallow_water_vault',
    uniqueScope: 'none',
    binding: 'bind_on_equip',
    provenanceEligible: true,
    assetRefs: ['wpn_marsh_reed_glaive_v1'],
    balanceProfileId: 'bal_wpn_t2_tactical',
    nameKey: 'reward.wpn.marsh_reed_glaive.name',
    nameZh: '苇泽轻月戟',
    nameEn: 'Marsh Reed Glaive',
    descriptionKey: 'reward.wpn.marsh_reed_glaive.desc',
    descriptionZh: '轻韧长杆适配浅水涉行，在湿地中可借杆跨步换位。',
    descriptionEn: 'Balanced reed-ash glaive enabling agile pole-vault repositioning across shallow water.',
    powerBudget: {
      enhancementPlus: 1,
      attackBonus: 1,
      damageBonus: 2,
      poiseBreakTotal: 22,
      sustainedDpsUpliftPct: 6,
      coreMechanicAffixCount: 1,
      supportAffixCount: 1,
    },
  },
  {
    rewardId: 'rew_wpn_t3_saltflat_glassray_spear',
    definitionVersion: 1,
    category: 'weapon',
    subtype: 'spear',
    line: 'adventure',
    rarityTier: 3,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'named_encounter',
    familyId: 'fam_wpn_saltflat_apex',
    gameplayEffectId: 'eff_wpn_brine_refraction_thrust',
    uniqueScope: 'world',
    binding: 'bind_on_equip',
    provenanceEligible: true,
    assetRefs: ['wpn_glassray_spear_v1', 'mat_boss_glassray_fin'],
    balanceProfileId: 'bal_wpn_t3_apex',
    nameKey: 'reward.wpn.saltflat_glassray_spear.name',
    nameZh: '盐晶鳐鳍枪',
    nameEn: 'Saltflat Glassray Spear',
    descriptionKey: 'reward.wpn.saltflat_glassray_spear.desc',
    descriptionZh: '以盐滩迁徙玻璃鳐透明棘骨打磨，远看呈折光棱锋，破水势无滞。',
    descriptionEn: 'Honed from translucent glassray fin-bone, keeping its unmistakable prism profile in motion.',
    powerBudget: {
      enhancementPlus: 2,
      attackBonus: 2,
      damageBonus: 3,
      critChanceBonusPct: 6,
      poiseBreakTotal: 34,
      sustainedDpsUpliftPct: 10,
      coreMechanicAffixCount: 1,
      supportAffixCount: 2,
    },
  },
  {
    rewardId: 'rew_wpn_t4_cinder_bell_halberd',
    definitionVersion: 1,
    category: 'weapon',
    subtype: 'halberd',
    line: 'adventure',
    rarityTier: 4,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_wpn_deepwell_heirloom',
    gameplayEffectId: 'eff_wpn_bell_resonance_guard',
    uniqueScope: 'world',
    binding: 'bind_on_equip',
    provenanceEligible: true,
    assetRefs: ['wpn_cinder_bell_halberd_v1'],
    balanceProfileId: 'bal_wpn_t4_heirloom',
    nameKey: 'reward.wpn.cinder_bell_halberd.name',
    nameZh: '余烬鸣钟戟',
    nameEn: 'Cinder Bell Halberd',
    descriptionKey: 'reward.wpn.cinder_bell_halberd.desc',
    descriptionZh: '戟颈铸有古铜鸣钟，格挡反震可打断重甲敌人的蓄力姿态。',
    descriptionEn: 'A cast-bronze chime sits beneath the halberd head, disrupting heavy stances on timed parries.',
    powerBudget: {
      enhancementPlus: 3,
      attackBonus: 2,
      damageBonus: 4,
      critChanceBonusPct: 8,
      poiseBreakTotal: 48,
      sustainedDpsUpliftPct: 12,
      coreMechanicAffixCount: 1,
      supportAffixCount: 2,
    },
  },

  // ---------------- 2. ARMOR_RELIC ----------------
  {
    rewardId: 'rew_rel_t1_ferryman_oilskin_boots',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'boots',
    line: 'hybrid',
    rarityTier: 1,
    defaultItemQuality: 'fine',
    provenanceClass: 'regional_craft',
    familyId: 'fam_rel_river_ferry',
    gameplayEffectId: 'eff_rel_shallow_footing',
    uniqueScope: 'none',
    binding: 'tradable',
    provenanceEligible: true,
    assetRefs: ['arm_ferryman_boots_v1'],
    balanceProfileId: 'bal_rel_t1_utility',
    nameKey: 'reward.rel.ferryman_oilskin_boots.name',
    nameZh: '渡夫油革靴',
    nameEn: 'Ferryman Oilskin Boots',
    descriptionKey: 'reward.rel.ferryman_oilskin_boots.desc',
    descriptionZh: '河岸老船匠涂蜡缝制，涉过泥滩浅流时脚步更稳。',
    descriptionEn: 'Wax-sealed river boots keeping footing steady through wet silt and ford crossings.',
    powerBudget: {
      acBonus: 1,
      sustainedDpsUpliftPct: 0,
      coreMechanicAffixCount: 1,
      supportAffixCount: 0,
    },
  },
  {
    rewardId: 'rew_rel_t2_ridge_crab_carapace_buckler',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'shield',
    line: 'adventure',
    rarityTier: 2,
    defaultItemQuality: 'masterwork',
    provenanceClass: 'named_encounter',
    familyId: 'fam_rel_ridge_crab',
    gameplayEffectId: 'eff_rel_brace_shove_guard',
    uniqueScope: 'none',
    binding: 'bind_on_equip',
    provenanceEligible: true,
    assetRefs: ['arm_ridge_crab_buckler_v1', 'mat_boss_ridge_crab_shell'],
    balanceProfileId: 'bal_rel_t2_shield',
    nameKey: 'reward.rel.ridge_crab_buckler.name',
    nameZh: '搬山蟹甲圆盾',
    nameEn: 'Ridge Crab Carapace Buckler',
    descriptionKey: 'reward.rel.ridge_crab_buckler.desc',
    descriptionZh: '保留搬山蟹厚重岩纹甲壳轮廓，架盾抵御冲撞时可稳住身位。',
    descriptionEn: 'Shaped from ridged stone-crab shell, bracing cleanly against charging beasts.',
    powerBudget: {
      acBonus: 2,
      poiseBreakTotal: 18,
      sustainedDpsUpliftPct: 2,
      coreMechanicAffixCount: 1,
      supportAffixCount: 1,
    },
  },
  {
    rewardId: 'rew_rel_t3_ember_surface_signet',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'ring',
    line: 'adventure',
    rarityTier: 3,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'named_encounter',
    familyId: 'fam_rel_surface_alchemy',
    gameplayEffectId: 'eff_rel_elemental_surface_hold',
    uniqueScope: 'world',
    binding: 'bind_on_equip',
    provenanceEligible: true,
    assetRefs: ['rel_ember_surface_signet_v1'],
    balanceProfileId: 'bal_rel_t3_ring',
    nameKey: 'reward.rel.ember_surface_signet.name',
    nameZh: '凝焰地表印戒',
    nameEn: 'Ember Surface Signet',
    descriptionKey: 'reward.rel.ember_surface_signet.desc',
    descriptionZh: '改变战场地表元素留存节律，令水汽与灼土多延续一回合战术窗口。',
    descriptionEn: 'Alters how elemental ground surfaces linger, opening deliberate tactical terrain control.',
    powerBudget: {
      spellDcBonus: 1,
      sustainedDpsUpliftPct: 7,
      coreMechanicAffixCount: 1,
      supportAffixCount: 1,
    },
  },
  {
    rewardId: 'rew_rel_t4_deepwell_lantern_compass',
    definitionVersion: 1,
    category: 'armor_relic',
    subtype: 'relic_trinket',
    line: 'hybrid',
    rarityTier: 4,
    defaultItemQuality: 'masterwork',
    provenanceClass: 'world_unique',
    familyId: 'fam_rel_deepwell_survey',
    gameplayEffectId: 'eff_rel_draft_sense_and_ally_ward',
    uniqueScope: 'world',
    binding: 'bind_on_equip',
    provenanceEligible: true,
    assetRefs: ['rel_deepwell_lantern_compass_v1'],
    balanceProfileId: 'bal_rel_t4_relic',
    nameKey: 'reward.rel.deepwell_lantern_compass.name',
    nameZh: '深井风向灯盘',
    nameEn: 'Deepwell Draft Compass',
    descriptionKey: 'reward.rel.deepwell_lantern_compass.desc',
    descriptionZh: '以青纹银针感知地下暗风与侧井入口，援护同伴时提供一次战术挡拆反应。',
    descriptionEn: 'Veinsilver needle detects hidden subterranean drafts and grants a protective ally reaction.',
    powerBudget: {
      acBonus: 1,
      sustainedDpsUpliftPct: 5,
      coreMechanicAffixCount: 1,
      supportAffixCount: 2,
    },
  },

  // ---------------- 3. SKILL_ART ----------------
  {
    rewardId: 'rew_skl_t1_river_channel_masonry',
    definitionVersion: 1,
    category: 'skill_art',
    subtype: 'profession_art',
    line: 'life',
    rarityTier: 1,
    defaultItemQuality: 'common',
    provenanceClass: 'regional_craft',
    familyId: 'fam_skl_mill_irrigation',
    gameplayEffectId: 'eff_skl_irrigation_channel_craft',
    uniqueScope: 'passport',
    binding: 'bind_on_learn',
    provenanceEligible: true,
    assetRefs: ['bp_irrigation_sluice_v1'],
    balanceProfileId: 'bal_skl_t1_life',
    nameKey: 'reward.skl.river_channel_masonry.name',
    nameZh: '支渠砌石法',
    nameEn: 'Sluice Channel Masonry',
    descriptionKey: 'reward.skl.river_channel_masonry.desc',
    descriptionZh: '修缮废弃灌溉支渠与木闸的乡间工术，改善领地农田蓄水效率。',
    descriptionEn: 'Practical stone-channel engineering that restores fallow irrigation ditches on plots.',
    skillSpec: {
      skillId: 'skl_river_channel_masonry',
      professionId: 'masonry_farming',
      actionCost: 'profession',
      exclusiveGroup: 'irrigation_engineering',
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_skl_t2_dry_cure_caravan_provisions',
    definitionVersion: 1,
    category: 'skill_art',
    subtype: 'culinary_art',
    line: 'life',
    rarityTier: 2,
    defaultItemQuality: 'fine',
    provenanceClass: 'named_encounter',
    familyId: 'fam_skl_caravan_pantry',
    gameplayEffectId: 'eff_skl_long_haul_cure',
    uniqueScope: 'passport',
    binding: 'bind_on_learn',
    provenanceEligible: true,
    assetRefs: ['dish_caravan_dry_cured_ham_v1'],
    balanceProfileId: 'bal_skl_t2_life',
    nameKey: 'reward.skl.dry_cure_provisions.name',
    nameZh: '商道风干腌法',
    nameEn: 'Caravan Dry-Cure Craft',
    descriptionKey: 'reward.skl.dry_cure_provisions.desc',
    descriptionZh: '跨国驮队秘传的盐椒腌制手艺，可制成耐长途运输与高价寄售的干粮。',
    descriptionEn: 'Seasoned caravan preservation method yielding spoilage-resistant travel provisions.',
    skillSpec: {
      skillId: 'skl_dry_cure_caravan_provisions',
      professionId: 'cooking',
      actionCost: 'profession',
      exclusiveGroup: 'food_preservation',
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_skl_t3_orchard_dual_grafting',
    definitionVersion: 1,
    category: 'skill_art',
    subtype: 'horticulture_art',
    line: 'life',
    rarityTier: 3,
    defaultItemQuality: 'masterwork',
    provenanceClass: 'named_encounter',
    familyId: 'fam_skl_sylvan_orchard',
    gameplayEffectId: 'eff_skl_dual_fruit_graft',
    uniqueScope: 'passport',
    binding: 'bind_on_learn',
    provenanceEligible: true,
    assetRefs: ['flora_grafted_orchard_tree_v1'],
    balanceProfileId: 'bal_skl_t3_life',
    nameKey: 'reward.skl.orchard_dual_grafting.name',
    nameZh: '双果枝接秘术',
    nameEn: 'Dual-Bough Orchard Grafting',
    descriptionKey: 'reward.skl.orchard_dual_grafting.desc',
    descriptionZh: '在同一株果树上嫁接两种相容果枝，随季节轮番结出风味迥异的珍果。',
    descriptionEn: 'Grafts two compatible fruit cultivars onto one orchard trunk for seasonal dual harvests.',
    skillSpec: {
      skillId: 'skl_orchard_dual_grafting',
      professionId: 'farming',
      actionCost: 'profession',
      exclusiveGroup: 'orchard_grafting',
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_skl_t4_layered_cloak_tailoring',
    definitionVersion: 1,
    category: 'skill_art',
    subtype: 'tailoring_heirloom_art',
    line: 'life',
    rarityTier: 4,
    defaultItemQuality: 'masterwork',
    provenanceClass: 'named_encounter',
    familyId: 'fam_skl_old_tailor_legacy',
    gameplayEffectId: 'eff_skl_double_lined_cloak_craft',
    uniqueScope: 'passport',
    binding: 'bind_on_learn',
    provenanceEligible: true,
    assetRefs: ['garment_double_lined_travel_cloak_v1'],
    balanceProfileId: 'bal_skl_t4_life',
    nameKey: 'reward.skl.layered_cloak_tailoring.name',
    nameZh: '双层披风裁法',
    nameEn: 'Layered Cloak Tailoring',
    descriptionKey: 'reward.skl.layered_cloak_tailoring.desc',
    descriptionZh: '习自退隐老裁缝的独家剪裁技艺，可缝制内外双染并绣入制衣者纹样的披风。',
    descriptionEn: 'Heirloom tailoring method enabling dual-dyed lined cloaks stitched with the maker emblem.',
    skillSpec: {
      skillId: 'skl_layered_cloak_tailoring',
      professionId: 'tailoring',
      actionCost: 'profession',
      exclusiveGroup: 'heirloom_cloak_cut',
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_skl_t4_frostgate_breaker_stance',
    definitionVersion: 1,
    category: 'skill_art',
    subtype: 'martial_stance',
    line: 'adventure',
    rarityTier: 4,
    defaultItemQuality: 'masterwork',
    provenanceClass: 'named_encounter',
    familyId: 'fam_skl_frostgate_vanguard',
    gameplayEffectId: 'eff_skl_frostgate_counter_brace',
    uniqueScope: 'passport',
    binding: 'bind_on_learn',
    provenanceEligible: true,
    assetRefs: ['vfx_frostgate_breaker_stance_v1'],
    balanceProfileId: 'bal_skl_t4_martial',
    nameKey: 'reward.skl.frostgate_breaker_stance.name',
    nameZh: '霜关破冲架势',
    nameEn: 'Frostgate Breaker Stance',
    descriptionKey: 'reward.skl.frostgate_breaker_stance.desc',
    descriptionZh: '消耗反应与耐力架定重心，在大型魔物突进瞬间卸力反破其下盘。',
    descriptionEn: 'Spends a reaction and stamina to brace against an apex charge and destabilize its footing.',
    skillSpec: {
      skillId: 'skl_frostgate_breaker_stance',
      professionId: 'martial',
      actionCost: 'reaction',
      rechargeRule: 'short_rest',
      exclusiveGroup: 'apex_counter_stance',
    },
    powerBudget: {
      poiseBreakTotal: 28,
      sustainedDpsUpliftPct: 9,
      grantsInfiniteActions: false,
    },
  },

  // ---------------- 4. RARE_AFFIX ----------------
  {
    rewardId: 'rew_afx_t2_shallow_stride',
    definitionVersion: 1,
    category: 'rare_affix',
    subtype: 'terrain_mobility_affix',
    line: 'adventure',
    rarityTier: 2,
    defaultItemQuality: 'fine',
    provenanceClass: 'regional_craft',
    familyId: 'fam_afx_wetland_motion',
    gameplayEffectId: 'eff_afx_shallow_stride',
    uniqueScope: 'none',
    binding: 'tradable',
    provenanceEligible: false,
    assetRefs: [],
    balanceProfileId: 'bal_afx_t2_mobility',
    nameKey: 'reward.afx.shallow_stride.name',
    nameZh: '浅水轻涉',
    nameEn: 'Shallow Stride',
    descriptionKey: 'reward.afx.shallow_stride.desc',
    descriptionZh: '每回合一次，涉过浅水或湿泥地形时不消耗额外移动距离。',
    descriptionEn: 'Once per turn, cross shallow water or marsh mud without extra movement cost.',
    affixSpec: {
      affixId: 'afx_shallow_stride',
      triggerEvent: 'on_move_enter_shallow_water',
      conditionId: 'cond_terrain_shallow_water',
      effectId: 'eff_afx_shallow_stride',
      oncePerTurn: true,
      internalCooldown: 1,
      exclusiveGroup: 'terrain_stride',
      budgetCost: 2,
      maxTriggerDepth: 1,
      selfTriggerAllowed: false,
    },
    powerBudget: { sustainedDpsUpliftPct: 3 },
  },
  {
    rewardId: 'rew_afx_t3_companion_ward_echo',
    definitionVersion: 1,
    category: 'rare_affix',
    subtype: 'protection_reaction_affix',
    line: 'adventure',
    rarityTier: 3,
    defaultItemQuality: 'masterwork',
    provenanceClass: 'named_encounter',
    familyId: 'fam_afx_vanguard_bond',
    gameplayEffectId: 'eff_afx_ally_ward_step',
    uniqueScope: 'none',
    binding: 'bind_on_equip',
    provenanceEligible: true,
    assetRefs: [],
    balanceProfileId: 'bal_afx_t3_guard',
    nameKey: 'reward.afx.companion_ward_echo.name',
    nameZh: '同行援护',
    nameEn: 'Companion Ward',
    descriptionKey: 'reward.afx.companion_ward_echo.desc',
    descriptionZh: '为邻近同伴承伤或格挡后，每回合一次可顺势调整半步站位并稳固防线。',
    descriptionEn: 'Once per turn after intercepting a blow for an adjacent ally, shift half a pace to seal the line.',
    affixSpec: {
      affixId: 'afx_companion_ward_echo',
      triggerEvent: 'on_ally_protected',
      conditionId: 'cond_adjacent_ally',
      effectId: 'eff_afx_ally_ward_step',
      oncePerTurn: true,
      internalCooldown: 1,
      exclusiveGroup: 'ally_protection_reaction',
      budgetCost: 3,
      maxTriggerDepth: 2,
      selfTriggerAllowed: false,
    },
    powerBudget: { acBonus: 1, sustainedDpsUpliftPct: 4 },
  },
  {
    rewardId: 'rew_afx_t4_saltwind_surface_shift',
    definitionVersion: 1,
    category: 'rare_affix',
    subtype: 'surface_rule_affix',
    line: 'adventure',
    rarityTier: 4,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_afx_saltwind_ecology',
    gameplayEffectId: 'eff_afx_brine_surface_crystallize',
    uniqueScope: 'none',
    binding: 'bind_on_equip',
    provenanceEligible: true,
    assetRefs: [],
    balanceProfileId: 'bal_afx_t4_rule_bend',
    nameKey: 'reward.afx.saltwind_surface_shift.name',
    nameZh: '盐风凝壳',
    nameEn: 'Saltwind Crust',
    descriptionKey: 'reward.afx.saltwind_surface_shift.desc',
    descriptionZh: '每回合一次将接触到的潮湿地表凝成脆盐薄壳，改变双方站位与滑行判定。',
    descriptionEn: 'Once per turn crystallizes an adjacent wet surface into a brittle salt crust, reshaping footing.',
    affixSpec: {
      affixId: 'afx_saltwind_surface_shift',
      triggerEvent: 'on_elemental_surface_contact',
      conditionId: 'cond_surface_wet_or_brine',
      effectId: 'eff_afx_brine_surface_crystallize',
      oncePerTurn: true,
      internalCooldown: 1,
      exclusiveGroup: 'surface_alteration',
      budgetCost: 4,
      maxTriggerDepth: 2,
      selfTriggerAllowed: false,
    },
    powerBudget: { sustainedDpsUpliftPct: 8 },
  },

  // ---------------- 5. TITLE (strictly social/narrative, ZERO combat stat stacking) ----------------
  {
    rewardId: 'rew_ttl_t1_harbor_seasoned_captain',
    definitionVersion: 1,
    category: 'title',
    subtype: 'maritime_standing',
    line: 'life',
    rarityTier: 1,
    defaultItemQuality: 'common',
    provenanceClass: 'regional_craft',
    familyId: 'fam_ttl_southbay_sailors',
    gameplayEffectId: 'eff_ttl_port_rumor_access',
    uniqueScope: 'passport',
    binding: 'bind_on_acquire',
    provenanceEligible: false,
    assetRefs: [],
    balanceProfileId: 'bal_ttl_social_only',
    nameKey: 'reward.ttl.seasoned_captain.name',
    nameZh: '老船长',
    nameEn: 'Seasoned Captain',
    descriptionKey: 'reward.ttl.seasoned_captain.desc',
    descriptionZh: '海湾港口的水手与船老大更愿意分享潮汛与远航见闻。',
    descriptionEn: 'Harbor skippers and dockhands gladly share tide readings and distant sea-lane rumors.',
    titleSpec: { socialTags: ['harbor_respect', 'maritime_rumors'] },
    powerBudget: { attackBonus: 0, damageBonus: 0, sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_ttl_t2_mill_accord_mediator',
    definitionVersion: 1,
    category: 'title',
    subtype: 'civic_standing',
    line: 'life',
    rarityTier: 2,
    defaultItemQuality: 'common',
    provenanceClass: 'named_encounter',
    familyId: 'fam_ttl_mill_water_dispute',
    gameplayEffectId: 'eff_ttl_rural_council_trust',
    uniqueScope: 'passport',
    binding: 'bind_on_acquire',
    provenanceEligible: true,
    assetRefs: [],
    balanceProfileId: 'bal_ttl_social_only',
    nameKey: 'reward.ttl.mill_accord_mediator.name',
    nameZh: '河渠调停人',
    nameEn: 'Sluice Mediator',
    descriptionKey: 'reward.ttl.mill_accord_mediator.desc',
    descriptionZh: '乡间农户与磨坊行会认可你的公道名声，愿优先托付农事与供货事务。',
    descriptionEn: 'Millers and growers remember your fair mediation and share local harvest affairs.',
    titleSpec: { socialTags: ['rural_trust', 'guild_mediation'] },
    powerBudget: { attackBonus: 0, damageBonus: 0, sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_ttl_t3_hundred_feast_chef',
    definitionVersion: 1,
    category: 'title',
    subtype: 'culinary_standing',
    line: 'life',
    rarityTier: 3,
    defaultItemQuality: 'common',
    provenanceClass: 'named_encounter',
    familyId: 'fam_ttl_grand_banquet',
    gameplayEffectId: 'eff_ttl_special_banquet_guests',
    uniqueScope: 'passport',
    binding: 'bind_on_acquire',
    provenanceEligible: true,
    assetRefs: [],
    balanceProfileId: 'bal_ttl_social_only',
    nameKey: 'reward.ttl.hundred_feast_chef.name',
    nameZh: '百宴主厨',
    nameEn: 'Chef of a Hundred Feasts',
    descriptionKey: 'reward.ttl.hundred_feast_chef.desc',
    descriptionZh: '举办酒馆宴席或领地庆典时，可能引来四方名流与挑剔食客慕名赴约。',
    descriptionEn: 'Hosting tavern feasts or estate banquets draws notable travelers and rare patrons.',
    titleSpec: { socialTags: ['banquet_renown', 'rare_guest_attraction'] },
    powerBudget: { attackBonus: 0, damageBonus: 0, sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_ttl_t4_deepwell_pathfinder',
    definitionVersion: 1,
    category: 'title',
    subtype: 'expedition_standing',
    line: 'adventure',
    rarityTier: 4,
    defaultItemQuality: 'common',
    provenanceClass: 'named_encounter',
    familyId: 'fam_ttl_deepwell_guides',
    gameplayEffectId: 'eff_ttl_deepwell_camp_routes',
    uniqueScope: 'passport',
    binding: 'bind_on_acquire',
    provenanceEligible: true,
    assetRefs: [],
    balanceProfileId: 'bal_ttl_social_only',
    nameKey: 'reward.ttl.deepwell_pathfinder.name',
    nameZh: '深井领路人',
    nameEn: 'Deepwell Pathfinder',
    descriptionKey: 'reward.ttl.deepwell_pathfinder.desc',
    descriptionZh: '百层深井营地的守卫与探险队会在交谈中开放捷径与侧井路况询问。',
    descriptionEn: 'Subterranean expedition camps unlock shortcut route briefings and side-shaft advisories.',
    titleSpec: { socialTags: ['deepwell_veteran', 'camp_route_intel'] },
    powerBudget: { attackBonus: 0, damageBonus: 0, sustainedDpsUpliftPct: 0 },
  },

  // ---------------- 6. SIGNATURE_APPEARANCE (strictly visual, zero glow, zero combat stats) ----------------
  {
    rewardId: 'rew_app_t2_whitebirch_dyed_shawl',
    definitionVersion: 1,
    category: 'signature_appearance',
    subtype: 'shoulder_shawl',
    line: 'life',
    rarityTier: 2,
    defaultItemQuality: 'fine',
    provenanceClass: 'regional_craft',
    familyId: 'fam_app_whitebirch_dyes',
    uniqueScope: 'passport',
    binding: 'bind_on_learn',
    provenanceEligible: true,
    assetRefs: ['garment_whitebirch_shawl_v1'],
    balanceProfileId: 'bal_app_visual_only',
    nameKey: 'reward.app.whitebirch_shawl.name',
    nameZh: '桦叶草染披肩',
    nameEn: 'Birch-Dyed Woven Shawl',
    descriptionKey: 'reward.app.whitebirch_shawl.desc',
    descriptionZh: '以林地草木双通道染色织就的斜纹披肩，行走间衣摆轻扬。',
    descriptionEn: 'Botanically dual-dyed diagonal twill shawl crafted for soft cloth movement.',
    appearanceSpec: {
      silhouetteTier: 'distinctive_shoulder_drape',
      dualDyeChannels: true,
      softClothAttachment: true,
      permanentFullBodyGlow: false,
    },
    powerBudget: { attackBonus: 0, damageBonus: 0, acBonus: 0, sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_app_t4_double_lined_travel_cloak',
    definitionVersion: 1,
    category: 'signature_appearance',
    subtype: 'heirloom_cloak',
    line: 'life',
    rarityTier: 4,
    defaultItemQuality: 'masterwork',
    provenanceClass: 'named_encounter',
    familyId: 'fam_app_old_tailor_cloak',
    uniqueScope: 'passport',
    binding: 'tradable',
    provenanceEligible: true,
    assetRefs: ['garment_double_lined_travel_cloak_v1'],
    balanceProfileId: 'bal_app_visual_only',
    nameKey: 'reward.app.double_lined_travel_cloak.name',
    nameZh: '双层旅行披风',
    nameEn: 'Double-Lined Travel Cloak',
    descriptionKey: 'reward.app.double_lined_travel_cloak.desc',
    descriptionZh: '林地织布配铜扣与独立染色内衬，披肩适配各族体型，背部绣有制衣者小型纹样。',
    descriptionEn: 'Woodland weave with brass clasp, independently dyed lining, multi-race drape, and maker emblem.',
    appearanceSpec: {
      silhouetteTier: 'heirloom_double_layered_cloak',
      dualDyeChannels: true,
      softClothAttachment: true,
      makerBackEmblem: true,
      permanentFullBodyGlow: false,
    },
    powerBudget: { attackBonus: 0, damageBonus: 0, acBonus: 0, sustainedDpsUpliftPct: 0 },
  },

  // ---------------- 7. LIFE_MASTERWORK (full slow-life progression, bounded economy) ----------------
  {
    rewardId: 'rew_lif_t0_stone_hearth_sourdough',
    definitionVersion: 1,
    category: 'life_masterwork',
    subtype: 'recipe',
    line: 'life',
    rarityTier: 0,
    defaultItemQuality: 'common',
    provenanceClass: 'standard',
    familyId: 'fam_lif_hearth_baking',
    gameplayEffectId: 'eff_lif_hearth_bread_recipe',
    uniqueScope: 'passport',
    binding: 'bind_on_learn',
    provenanceEligible: false,
    assetRefs: ['dish_stone_hearth_bread_v1'],
    balanceProfileId: 'bal_lif_t0_recipe',
    nameKey: 'reward.lif.stone_hearth_sourdough.name',
    nameZh: '石炉酵面方',
    nameEn: 'Stone-Hearth Sourdough Recipe',
    descriptionKey: 'reward.lif.stone_hearth_sourdough.desc',
    descriptionZh: '乡间面包坊常用的慢发酵面方，麦香扎实，适合酒馆日常供应。',
    descriptionEn: 'Honest village sourdough method prized for hearty tavern loaves.',
    lifeSpec: {
      lifeDomain: 'tavern_cooking',
      productionConstraints: ['wheat_flour_supply', 'oven_bake_cycle'],
      breedableOrCraftable: true,
      offspringInheritsWorldUnique: false,
      zeroCostInfiniteCopy: false,
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_lif_t2_drought_heirloom_seedling',
    definitionVersion: 1,
    category: 'life_masterwork',
    subtype: 'rare_crop_strain',
    line: 'life',
    rarityTier: 2,
    defaultItemQuality: 'fine',
    provenanceClass: 'named_encounter',
    familyId: 'fam_lif_mill_water_dispute',
    gameplayEffectId: 'eff_lif_drought_tolerant_harvest',
    uniqueScope: 'none',
    binding: 'tradable',
    provenanceEligible: true,
    assetRefs: ['crop_drought_heirloom_grain_v1'],
    balanceProfileId: 'bal_lif_t2_crop',
    nameKey: 'reward.lif.drought_heirloom_seedling.name',
    nameZh: '耐旱老种麦苗',
    nameEn: 'Drought-Hardy Heritage Seedling',
    descriptionKey: 'reward.lif.drought_heirloom_seedling.desc',
    descriptionZh: '磨坊争水事件中重拾的耐旱老品种，旱季仍能结穗并催生新菜式。',
    descriptionEn: 'Resilient heritage grain recovered during the Mill Water Dispute, thriving even in dry seasons.',
    lifeSpec: {
      lifeDomain: 'farming',
      productionConstraints: ['arable_plot_slots', 'seasonal_growth_days', 'seed_stock_replenish'],
      breedableOrCraftable: true,
      offspringInheritsWorldUnique: false,
      zeroCostInfiniteCopy: false,
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_lif_t3_white_eared_reedhorn_fawn',
    definitionVersion: 1,
    category: 'life_masterwork',
    subtype: 'rare_companion',
    line: 'life',
    rarityTier: 3,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_lif_saltflat_companion',
    gameplayEffectId: 'eff_lif_companion_reedhorn_morph',
    uniqueScope: 'world',
    binding: 'bind_on_acquire',
    provenanceEligible: true,
    assetRefs: ['pet_white_eared_reedhorn_v1'],
    balanceProfileId: 'bal_lif_t3_companion',
    nameKey: 'reward.lif.white_eared_reedhorn.name',
    nameZh: '白耳苇角幼鹿',
    nameEn: 'White-Eared Reedhorn Fawn',
    descriptionKey: 'reward.lif.white_eared_reedhorn.desc',
    descriptionZh: '罕见雪耳色型的苇角鹿伙伴，可随角色跨世界同行；其繁育后代保留血统但不继承原始唯一资格。',
    descriptionEn: 'Rare white-eared reedhorn companion portable across worlds; offspring keep pedigree without original uniqueness.',
    lifeSpec: {
      lifeDomain: 'husbandry_companion',
      productionConstraints: ['pasture_feed_upkeep', 'breeding_season_cooldown'],
      breedableOrCraftable: true,
      offspringInheritsWorldUnique: false,
      zeroCostInfiniteCopy: false,
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_lif_t4_old_tailor_brass_shears',
    definitionVersion: 1,
    category: 'life_masterwork',
    subtype: 'heirloom_life_tool',
    line: 'life',
    rarityTier: 4,
    defaultItemQuality: 'fine',
    provenanceClass: 'world_unique',
    familyId: 'fam_lif_old_tailor_legacy',
    gameplayEffectId: 'eff_lif_seamless_lining_cut',
    uniqueScope: 'world',
    binding: 'tradable',
    provenanceEligible: true,
    assetRefs: ['tool_old_tailor_brass_shears_v1'],
    balanceProfileId: 'bal_lif_t4_tool',
    nameKey: 'reward.lif.old_tailor_brass_shears.name',
    nameZh: '老裁缝铜剪',
    nameEn: 'Old Tailor Brass Shears',
    descriptionKey: 'reward.lif.old_tailor_brass_shears.desc',
    descriptionZh: '看似朴素的精良旧剪刀，却是传世奇遇留下的唯一生活工具，裁布落剪极少损耗珍稀布料。',
    descriptionEn: 'A modest fine-quality pair of brass shears yet a world-unique heirloom preserving rare bolts when tailoring.',
    lifeSpec: {
      lifeDomain: 'tailoring',
      productionConstraints: ['rare_fabric_supply', 'workbench_craft_time', 'artisan_commission_demand'],
      breedableOrCraftable: false,
      offspringInheritsWorldUnique: false,
      zeroCostInfiniteCopy: false,
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  },
  {
    rewardId: 'rew_lif_t4_freeport_luthier_cedar_lute',
    definitionVersion: 1,
    category: 'life_masterwork',
    subtype: 'heirloom_instrument',
    line: 'life',
    rarityTier: 4,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_lif_harbor_music',
    gameplayEffectId: 'eff_lif_amphitheater_recital_charm',
    uniqueScope: 'world',
    binding: 'tradable',
    provenanceEligible: true,
    assetRefs: ['inst_cedar_veinsilver_lute_v1'],
    balanceProfileId: 'bal_lif_t4_instrument',
    nameKey: 'reward.lif.cedar_veinsilver_lute.name',
    nameZh: '雪松银弦鲁特',
    nameEn: 'Cedar Veinsilver Lute',
    descriptionKey: 'reward.lif.cedar_veinsilver_lute.desc',
    descriptionZh: '以老雪松木与青纹银丝张弦制成的传世乐器，在自由港临海剧场演奏可触发特殊听众反响。',
    descriptionEn: 'Aged cedar lute strung with veinsilver wire, unlocking special audience reactions at harbor amphitheaters.',
    lifeSpec: {
      lifeDomain: 'music_tavern',
      productionConstraints: ['recital_schedule_window', 'audience_capacity'],
      breedableOrCraftable: false,
      offspringInheritsWorldUnique: false,
      zeroCostInfiniteCopy: false,
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  },
]);

/**
 * Immutable Read-Only Unified Reward Registry.
 */
export class RewardCatalog {
  /**
   * @param {ReadonlyArray<object>} entries
   */
  constructor(entries = []) {
    if (!Array.isArray(entries)) {
      throw new TypeError('RewardCatalog requires an array of reward definitions');
    }

    /** @type {Map<string, Readonly<object>>} */
    const byId = new Map();
    for (const raw of entries) {
      const check = validateRewardDefinition(raw);
      if (!check.valid) {
        const msg = check.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
        throw new RangeError(`Invalid reward definition "${raw?.rewardId ?? 'unknown'}": ${msg}`);
      }
      const normalized = deepFreeze({
        ...deepClone(raw),
        category: normalizeRewardCategory(raw.category),
      });
      if (byId.has(normalized.rewardId)) {
        throw new RangeError(`Duplicate rewardId "${normalized.rewardId}" in RewardCatalog`);
      }
      byId.set(normalized.rewardId, normalized);
    }

    const sortedList = Object.freeze(
      Array.from(byId.values()).sort((a, b) => a.rewardId.localeCompare(b.rewardId))
    );

    const hashInput = sortedList
      .map((e) => `${e.rewardId}@${e.definitionVersion}:${e.category}:T${e.rarityTier}:${e.familyId}`)
      .join('|');

    this._byId = byId;
    this._sortedList = sortedList;
    this._catalogHash = computeDeterministicHash128(`cinder:reward_catalog:v1:${hashInput}`);
    Object.freeze(this);
  }

  get size() {
    return this._sortedList.length;
  }

  getCatalogHash() {
    return this._catalogHash;
  }

  has(rewardId) {
    return typeof rewardId === 'string' && this._byId.has(rewardId);
  }

  get(rewardId) {
    if (typeof rewardId !== 'string') return null;
    return this._byId.get(rewardId) ?? null;
  }

  listAll() {
    return this._sortedList;
  }

  getByCategory(category) {
    const canonical = normalizeRewardCategory(category);
    if (!canonical) return Object.freeze([]);
    return Object.freeze(this._sortedList.filter((e) => e.category === canonical));
  }

  getByFamily(familyId) {
    if (!isNonEmptyString(familyId)) return Object.freeze([]);
    return Object.freeze(this._sortedList.filter((e) => e.familyId === familyId.trim()));
  }

  getByTier(rarityTier) {
    const t = Number(rarityTier);
    return Object.freeze(this._sortedList.filter((e) => e.rarityTier === t));
  }

  /**
   * Deterministic filtered query across the immutable catalog.
   */
  query(filter = {}) {
    if (!filter || typeof filter !== 'object') return this._sortedList;
    const cat = filter.category !== undefined ? normalizeRewardCategory(filter.category) : null;
    if (filter.category !== undefined && !cat) return Object.freeze([]);

    const out = this._sortedList.filter((entry) => {
      if (cat && entry.category !== cat) return false;
      if (filter.rarityTier !== undefined && entry.rarityTier !== Number(filter.rarityTier)) return false;
      if (filter.minTier !== undefined && entry.rarityTier < Number(filter.minTier)) return false;
      if (filter.maxTier !== undefined && entry.rarityTier > Number(filter.maxTier)) return false;
      if (filter.familyId !== undefined && entry.familyId !== filter.familyId) return false;
      if (filter.uniqueScope !== undefined && entry.uniqueScope !== filter.uniqueScope) return false;
      if (filter.binding !== undefined && entry.binding !== filter.binding) return false;
      if (filter.line !== undefined && entry.line !== filter.line) return false;
      if (
        filter.provenanceEligible !== undefined &&
        entry.provenanceEligible !== Boolean(filter.provenanceEligible)
      ) {
        return false;
      }
      return true;
    });
    return Object.freeze(out);
  }
}

/**
 * Creates the canonical default read-only RewardCatalog (optionally extended with extra validated definitions).
 *
 * @param {ReadonlyArray<object>} [extraEntries=[]]
 */
export function createDefaultRewardCatalog(extraEntries = []) {
  const extras = Array.isArray(extraEntries) ? extraEntries : [];
  return new RewardCatalog([...DEFAULT_REWARD_DEFINITIONS, ...extras]);
}
