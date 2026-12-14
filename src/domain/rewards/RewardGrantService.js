/**
 * @file src/domain/rewards/RewardGrantService.js
 * Authoritative single-writer reward settlement coordinator solving Astra P0-4 & Sections 2.6-2.10.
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
 * 3. World-unique 4-player co-op & alt-passport anti-farming:
 *    - Uses `computeRewardClaimKey({ worldId, opportunityId, stageId, rewardSlotId, scope: 'world' })`
 *      for `world_unique` rewards so `beneficiaryId` is pinned to `__WORLD_SCOPE__:${worldId}`.
 *    - 4 concurrent claims or swapping to alt passports mints strictly 1 world-unique entity;
 *      eligible co-op witnesses receive shared discovery codex entries & personal witness records.
 * 4. Atomic Commit-After-Delivery & Full-Bag ClaimBox Protection:
 *    - Claim locks and `worldRevision` commit ONLY after target domain delivery or durable
 *      `ClaimBoxService` persistence succeeds. Repeated `claimKey` or `transactionId` calls
 *      return idempotent replays with zero item loss and zero duplication.
 * 5. Immutable Origin Provenance & Offspring Lineage Separation:
 *    - Uses `buildProvenanceStamp()` & `appendProvenanceTransfer()`, passes `validateProvenanceStamp`
 *      and `validateTextHygiene` (0 emoji, 0 spaced middle-dots). Bred/crafted descendants record
 *      `parentInstanceIds` & creator credit while strictly setting `inheritsWorldUnique: false`
 *      and `provenanceClass: 'lineage_descendant'`.
 */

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
  PROVENANCE_TRUST_DOMAINS,
  REWARD_BINDING_POLICIES,
  validateIdentityId,
  validateProvenanceStamp,
  validateTextHygiene,
} from '../../contracts/validators.js';
import {
  ClaimBoxService,
  portableItemToInventoryEntrySpec,
} from './ClaimBoxService.js';
import { MechanicAffixRegistry } from './MechanicAffixRegistry.js';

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

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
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
   * @param {number} [options.generatorVersion=3]
   * @param {number} [options.initialWorldRevision=0]
   * @param {'personal' | 'friends' | 'verified'} [options.defaultTrustDomain='personal']
   */
  constructor(options = {}) {
    this._catalog =
      options.rewardCatalog ||
      createDefaultRewardCatalog(options.extraRewardDefinitions || []);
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

    /** @type {Map<string, object>} passportId -> CharacterPassport-like slice */
    this._registeredPassports = new Map();
    /** @type {Map<string, Readonly<object>>} claimKey -> RewardGrantReceipt */
    this._receiptsByClaimKey = new Map();
    /** @type {Map<string, Readonly<object>>} transactionId -> RewardGrantReceipt */
    this._receiptsByTransactionId = new Map();
    /** @type {Map<string, Set<string>>} worldId -> Set<rewardDefinitionId | claimKey> */
    this._claimedWorldUniquesByWorld = new Map();
    /** @type {Map<string, object>} `${passportId}::${lifeKey}` -> unlocked life masterwork record */
    this._lifeKnowledgeLedger = new Map();
    /** @type {Map<string, object>} passportId -> DiscoveryCodexSummary */
    this._discoveryCodexByPassport = new Map();

    this._receiptSequence = 0;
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

  registerPassport(passport) {
    if (!isPlainObject(passport)) {
      throw new TypeError('registerPassport requires a passport object');
    }
    assertValidIdentityId(passport.passportId, 'passport', 'passport.passportId');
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

  getDiscoveryCodex(passportId) {
    const rec = this._discoveryCodexByPassport.get(passportId);
    return rec ? deepFreeze(deepCloneJson(rec)) : null;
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
   * Selects at most ONE active displayed social title for a character (Section 2.7D).
   * Never modifies combat stats.
   */
  setDisplayedTitle(passportOrId, titleId) {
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

    const worldId = request.worldId ?? this._defaultWorldId;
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
        : `opp_${rewardDefinitionId}`;
    const canonicalOpportunityId = ensureCanonicalEncounterId(rawOpportunityId);
    const stageId = isNonEmptyString(request.stageId) ? request.stageId.trim() : 'final';
    const rewardSlotId = isNonEmptyString(request.rewardSlotId)
      ? request.rewardSlotId.trim()
      : rewardDefinitionId;

    const { grantScope, claimKeyScope } = resolveGrantAndClaimKeyScope(
      definition,
      request.grantScope ?? request.scope
    );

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

    // Prepare passport slice (auto-register an in-memory representation if caller passed targetPassport or ID)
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
      return this._failure(
        'MISSING_VERIFIED_SIGNATURE',
        'trustDomain="verified" requires valid server issuerId and signature'
      );
    }

    const classification = buildRewardClassification(definition, { trustDomain });
    const category = normalizeRewardCategory(definition.category);
    const shouldStampProvenance = Boolean(
      definition.provenanceEligible || definition.rarityTier >= 2 || grantScope === 'world_unique'
    );

    const candidateInstanceId = this._needsInstanceId(category, definition)
      ? (isValidIdentityId(request.instanceId, 'instance')
          ? request.instanceId
          : createInstanceId(
              request.deterministicInstanceSeed
                ? { deterministicSeed: String(request.deterministicInstanceSeed) }
                : undefined
            ))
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
      const originWorldName = sanitizeDisplayString(
        request.worldName || this._defaultWorldName,
        '晨星四国大陆'
      );
      const worldSeed = isNonEmptyString(request.worldSeed)
        ? request.worldSeed.trim()
        : this._defaultWorldSeed;

      const rawStamp = buildProvenanceStamp({
        instanceId: stampInstanceId,
        definitionId: definition.rewardId,
        itemDisplayName: sanitizeDisplayString(definition.nameZh || definition.nameEn, definition.rewardId),
        originWorldId: worldId,
        originWorldName,
        originWorldSeed: worldSeed,
        generatorVersion: Number.isInteger(request.generatorVersion)
          ? request.generatorVersion
          : this._generatorVersion,
        sourceEncounterId: canonicalOpportunityId,
        sourceQuestNameKey: isNonEmptyString(request.sourceQuestNameKey)
          ? request.sourceQuestNameKey.trim()
          : `quest.${rawOpportunityId}.name`,
        sourceQuestFallbackName: isNonEmptyString(request.sourceQuestName)
          ? sanitizeDisplayString(request.sourceQuestName)
          : undefined,
        sourceLocationKey: isNonEmptyString(request.sourceLocationKey)
          ? request.sourceLocationKey.trim()
          : 'provenance.location.frontier',
        sourceLocationFallbackName: isNonEmptyString(request.sourceLocationName)
          ? sanitizeDisplayString(request.sourceLocationName)
          : undefined,
        firstOwnerPassportId: recipientPassportId,
        firstOwnerDisplayName: firstOwnerName,
        acquiredGameDay: Math.max(0, Math.floor(Number(request.acquiredGameDay ?? 1))),
        acquiredWorldTime: Math.max(0, Number(request.acquiredWorldTime ?? 0)),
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
      request,
    });

    if (!deliveryOutcome.ok) {
      return this._failure(
        deliveryOutcome.code || 'DELIVERY_FAILED',
        deliveryOutcome.message || 'Reward delivery failed; transaction rolled back without locking claimKey'
      );
    }

    // STEP F: Commit locks, worldRevision, provenanceRefs, DiscoveryCodex, and Receipt atomically!
    this._receiptSequence = nextSeq;
    this._worldRevision += 1;
    const grantedAtUtc = isNonEmptyString(request.grantedAtUtc)
      ? request.grantedAtUtc.trim()
      : this._clockUtcFn();

    if (grantScope === 'world_unique') {
      worldUniqueSet.add(rewardDefinitionId);
      this._claimedWorldUniquesByWorld.set(worldId, worldUniqueSet);
      if (isPlainObject(request.worldRarityState)) {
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
      worldSeed: request.worldSeed || this._defaultWorldSeed,
      grantedAtUtc,
    });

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

    this._emitGrantEvent(receipt, deliveryOutcome);

    return deepFreeze({
      ok: true,
      idempotentReplay: false,
      receipt,
      deliveryTarget: deliveryOutcome.deliveryTarget,
      ...(deliveryOutcome.portableItem ? { portableItem: deliveryOutcome.portableItem } : {}),
      ...(deliveryOutcome.claimBoxEntry ? { claimBoxEntry: deliveryOutcome.claimBoxEntry } : {}),
      ...(deliveryOutcome.unlockRecord ? { unlockRecord: deliveryOutcome.unlockRecord } : {}),
    });
  }

  /**
   * Coordinates 4-player co-op completion of a rare encounter/quest (Section 2.9):
   * - Freezes eligible participant passports (`participantPassportIds`).
   * - For `world_unique` rewards: grants the single unique entity to `designatedWinnerPassportId`
   *   (or first eligible participant) and grants `shared_witness` discovery records + optional
   *   `witnessCommemorativeRewardId` to all 4 eligible participants.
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
        targetPassport: passportsById[winnerId] || partyRequest.targetPassport,
        recipientDisplayName:
          partyRequest.displayNamesById?.[winnerId] ||
          passportsById[winnerId]?.identity?.name ||
          partyRequest.recipientDisplayName,
        grantScope: 'world_unique',
      });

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
          primaryReceipt: primaryOutcome.ok ? primaryOutcome.receipt : null,
        });
        witnessRecords.push(witnessOutcome);
      }

      return deepFreeze({
        ok: primaryOutcome.ok,
        grantScope: 'world_unique',
        winnerPassportId: winnerId,
        primaryOutcome,
        witnessRecords,
        mintedUniqueEntityCount: primaryOutcome.ok && !primaryOutcome.idempotentReplay ? 1 : 0,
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
      sourceChannel: 'encounter',
      sourceLocationKey: params.sourceLocationKey || 'provenance.location.wilderness_encounter',
    });
  }

  grantFromCrafting(params = {}) {
    return this.grant({
      ...params,
      sourceChannel: 'crafting',
      creatorPassportId: params.creatorPassportId || params.recipientPassportId,
      creatorDisplayName: params.creatorDisplayName || params.recipientDisplayName,
      sourceLocationKey: params.sourceLocationKey || 'provenance.location.artisan_workshop',
    });
  }

  grantFromProfession(params = {}) {
    return this.grant({
      ...params,
      sourceChannel: 'profession',
      sourceLocationKey: params.sourceLocationKey || 'provenance.location.guild_mentor',
    });
  }

  grantFromWorldEvent(params = {}) {
    return this.grant({
      ...params,
      sourceChannel: 'world_event',
      sourceLocationKey: params.sourceLocationKey || 'provenance.location.regional_event',
    });
  }

  /* ------------------------------------------------------------------------
   * Offspring / Recrafted Lineage & Custody Transfer (Sections 2.7F & 2.8)
   * ---------------------------------------------------------------------- */

  /**
   * Produces a second-generation bred companion, propagated seedling, or recrafted copy
   * from a `life_masterwork` parent instance while strictly enforcing:
   * - `lifeSpec.breedableOrCraftable === true` & non-empty `fulfilledConstraints`
   * - New unique `inst_*` `instanceId`
   * - `parentInstanceIds: [parentInstanceId]`
   * - `isOffspring: true`, `inheritsWorldUnique: false`, `provenanceClass: 'lineage_descendant'`
   *   (NEVER spoofing original `world_unique` first-discovery status!).
   */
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

    const offspringItem = deepFreeze({
      instanceId: offspringInstanceId,
      definitionId: definition.rewardId,
      quantity: 1,
      binding: definition.binding === 'world_bound' ? 'tradable' : definition.binding,
      lifecycleState: 'OWNED',
      originTrustDomain: offspringProvenance.trustDomain,
      provenance: offspringProvenance,
      metadata: {
        isOffspring: true,
        inheritsWorldUnique: false,
        provenanceClass: classification.provenanceClass,
        parentInstanceIds: [...parentInstanceIds],
      },
    });

    return deepFreeze({
      ok: true,
      offspringInstanceId,
      classification,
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

  _buildPortableItem({ definition, instanceId, provenance, trustDomain, mechanicAffixIds = [] }) {
    const binding = REWARD_BINDING_POLICIES.includes(definition.binding)
      ? definition.binding
      : 'tradable';
    const lifecycleState =
      binding === 'bind_on_acquire' || binding === 'world_bound' ? 'BOUND' : 'OWNED';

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
      metadata: {
        category: definition.category,
        subtype: definition.subtype,
        rarityTier: definition.rarityTier,
        familyId: definition.familyId,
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
    const invService = request.inventoryService !== undefined
      ? request.inventoryService
      : this._inventoryService;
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

    // Check optional maxPassportInventorySlots when working solely against passport slice
    const maxPassportSlots = Number.isInteger(request.maxPassportInventorySlots)
      ? request.maxPassportInventorySlots
      : null;

    if (invService && typeof invService.addItems === 'function') {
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
      const skillId = definition.skillSpec?.skillId || definition.rewardId;
      if (!passport.progression.learnedSkillIds.includes(skillId)) {
        passport.progression.learnedSkillIds.push(skillId);
      }
      if (
        definition.line === 'life' &&
        (definition.subtype?.includes('culinary') || definition.subtype?.includes('tailoring'))
      ) {
        if (!passport.progression.recipeIds.includes(skillId)) {
          passport.progression.recipeIds.push(skillId);
        }
      }
      if (isNonEmptyString(definition.skillSpec?.professionId)) {
        const profId = definition.skillSpec.professionId.trim();
        let profEntry = passport.progression.professionProgress.find(
          (p) => p && p.professionId === profId
        );
        if (!profEntry) {
          profEntry = { professionId: profId, rank: 1, experience: 0, masteryFlags: [] };
          passport.progression.professionProgress.push(profEntry);
        }
        if (!Array.isArray(profEntry.masteryFlags)) profEntry.masteryFlags = [];
        if (!profEntry.masteryFlags.includes(skillId)) {
          profEntry.masteryFlags.push(skillId);
        }
      }
      return {
        ok: true,
        deliveryTarget: 'skill_unlock',
        unlockRecord: Object.freeze({
          category: 'skill_art',
          skillId,
          actionCost: definition.skillSpec?.actionCost || 'action',
          professionId: definition.skillSpec?.professionId || null,
        }),
      };
    }

    // 4. RARE_AFFIX -> attach directly to targetItemInstanceId (with 1 core + 2 support & exclusiveGroup check)
    //    or mint a non-stacking signed affix inscription PortableItem (`inst_*`) into Inventory / ClaimBox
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
          }),
        };
      }

      // Standalone affix inscription tablet (`inst_*` PortableItem)
      const inscriptionItem = this._buildPortableItem({
        definition,
        instanceId: candidateInstanceId,
        provenance,
        trustDomain,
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
          }),
        };
      }

      if (SUBTYPES_REQUIRING_PHYSICAL_LIFE_ITEM.has(subtype)) {
        const lifeItem = this._buildPortableItem({
          definition,
          instanceId: candidateInstanceId,
          provenance,
          trustDomain,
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
  }) {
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
        receipt: deepFreeze({ ...deepCloneJson(prev), idempotentReplay: true }),
      });
    }

    const grantedAtUtc = this._clockUtcFn();
    this._recordDiscoveryCodexEntry({
      passportId: recipientPassportId,
      definition,
      worldSeed: request?.worldSeed || this._defaultWorldSeed,
      grantedAtUtc,
    });

    // Optional personal commemorative title/unlock if configured, otherwise witness ClaimBox/codex notice
    let commemorativeOutcome = null;
    const commId = request?.witnessCommemorativeRewardId;
    if (
      isNonEmptyString(commId) &&
      this._catalog.has(commId.trim()) &&
      primaryReceipt?.recipientPassportId !== recipientPassportId
    ) {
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
      classification: buildRewardClassification(definition),
      deliveryTarget: commemorativeOutcome?.deliveryTarget || 'life_knowledge_unlock',
      worldRevision: this._worldRevision,
      idempotentReplay: false,
      grantedAtUtc,
    });

    this._receiptsByClaimKey.set(witnessClaimKey, witnessReceipt);

    return deepFreeze({
      ok: true,
      idempotentReplay: false,
      isWitnessRecord: true,
      worldUniqueEntityMinted: false,
      primaryWinnerPassportId: primaryReceipt?.recipientPassportId || null,
      receipt: witnessReceipt,
      ...(commemorativeOutcome ? { commemorativeOutcome } : {}),
    });
  }

  _recordDiscoveryCodexEntry({ passportId, definition, worldSeed, grantedAtUtc }) {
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
    const seedDigest = computeShortDigest(String(worldSeed || this._defaultWorldSeed), 4);
    if (!codex.visitedWorldSeedDigests.includes(seedDigest)) {
      codex.visitedWorldSeedDigests.push(seedDigest);
    }
    if (added) {
      codex.totalDiscoveries += 1;
    }
    codex.updatedAtUtc = grantedAtUtc;
  }

  _emitGrantEvent(receipt, deliveryOutcome) {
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
      codexByPassport[pId] = deepCloneJson(c);
    }
    return {
      schemaVersion: 1,
      worldRevision: this._worldRevision,
      receiptSequence: this._receiptSequence,
      receipts,
      claimedWorldUniquesByWorld: worldUniques,
      lifeKnowledgeLedger: lifeUnlocks,
      discoveryCodexByPassport: codexByPassport,
      claimBox: this._claimBox.serialize(),
    };
  }

  restore(snapshot) {
    if (!isPlainObject(snapshot)) {
      throw new TypeError('RewardGrantService.restore requires a plain object snapshot');
    }
    this._receiptsByClaimKey.clear();
    this._receiptsByTransactionId.clear();
    this._claimedWorldUniquesByWorld.clear();
    this._lifeKnowledgeLedger.clear();
    this._discoveryCodexByPassport.clear();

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
          this._discoveryCodexByPassport.set(pId, deepCloneJson(c));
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
