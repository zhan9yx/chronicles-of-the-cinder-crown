/**
 * @file src/domain/professions/ProfessionProgress.js
 * Authoritative, replay-safe sub-profession proficiency projection and receipt
 * ledger (Turn 21 WP-21P, docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md
 * section 4 and section 7.2).
 *
 * Exports (1):
 * - `createProfessionProgress(options)` -> consumed by WP-21W (`GrowthSlice` /
 *   `SeedSession`), WP-21X (`ProfessionRoster`), WP-21AF (`GrowthRuntime` /
 *   `GrowthEvents`), and WP-21AG (`WorldSystemBinding` / completion port).
 *
 * Architectural guarantees:
 * - Zero mutable module state, zero clocks, zero RNG, zero DOM/Three.js/fs/
 *   network imports, and zero mutation of caller inputs.
 * - Own enumerable data descriptors only; never invokes getters/accessors;
 *   rejects dangerous keys, symbol keys, non-enumerable properties, non-plain
 *   objects, sparse/extra-key arrays, non-finite numbers, thenables, and
 *   async/generator functions or callbacks.
 * - Never trusts caller-supplied XP, rank, quantity, produced items, mastery
 *   flags, or activation flags. Every production or reward completion is
 *   verified synchronously against a trusted producer or authoritative reader.
 * - Deduplicates completions by `(worldId, actorId, sourceId, commandId,
 *   operation, stationId, revision)` and rejects command-ID payload conflicts,
 *   cross-actor, cross-station, cross-world, staged/uncommitted, failed-but-
 *   charged, preview, empty-output, duplicate-source, unwired-profession, and
 *   stale/expired receipts.
 * - Enforces bounded receipt capacity per instance (`maxReceipts`) without
 *   silently evicting recorded receipts (fails closed with
 *   `receipt_capacity_exceeded` when full).
 * - Uses the exact legacy rank formulas from `FishingAndCookingSystem.js` and
 *   `FarmingAndHusbandry3D.js` (`cooking`: cap 10, divisor 50; `fishing`: cap
 *   10, divisor 45; `farming`: min 1, divisor 45), supports once-only legacy
 *   baseline migration with explicit ownership, and caps per-receipt yield and
 *   XP increments.
 * - Reward skill unlocks merge recipes and `masteryFlags` under canonical
 *   catalog keys, preserve legacy/unknown entries and existing flags without
 *   splitting compound keys, add zero XP, and never auto-activate a profession.
 * - Provides lossless `createSavepoint` / `rollbackToSavepoint` /
 *   `commitSavepoint` with deferred publication compatible with `RegionActions`,
 *   plus pure `validateSnapshot` and two-phase `prepareRestore` (`apply` /
 *   `rollback`) for WP-21W, and strict `Passport.d.ts:107` high-water-mark
 *   merging (`mergeForPassport`) for WP-21X.
 */

import { parseIdentityId } from '../../core/IdentityIds.js';
import { professionCatalog as defaultProfessionCatalog } from './ProfessionCatalog.js';

const SCHEMA_VERSION = 1;
const MAX_ID_LENGTH = 256;
const MAX_SOURCE_ID_LENGTH = 512;
const DEFAULT_MAX_RECEIPTS = 4096;
const HARD_MAX_RECEIPTS = 65536;
const DEFAULT_MAX_YIELD_PER_RECEIPT = 64;
const HARD_MAX_YIELD_PER_RECEIPT = 10000;
const DEFAULT_MAX_XP_PER_RECEIPT = 5000;
const HARD_MAX_XP_PER_RECEIPT = 1000000;
const MAX_SUBJECTS = 4096;
const MAX_ENTRIES_PER_SUBJECT = 256;
const MAX_FLAGS_PER_ENTRY = 256;
const MAX_RECIPES_PER_SUBJECT = 1024;
const MAX_COMPACTED_FLOORS = 4096;

const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_SUBJECT_KINDS = new Set(['player', 'resident']);
const VALID_FLOOR_SCOPES = new Set(['station', 'source']);
const VALID_ENTRY_SOURCE_KINDS = new Set(['production', 'reward', 'legacy_baseline', 'mixed']);

const DEFAULT_XP_PER_UNIT = Object.freeze({
  cooking: 15,
  farming: 12,
  fishing: 18,
});

const OPTIONS_KEYS = new Set([
  'catalog',
  'worldId',
  'productionService',
  'rewardGrantService',
  'readSourceReceipt',
  'readLegacyXp',
  'readRewardReceipt',
  'maxReceipts',
  'maxYieldPerReceipt',
  'maxXpPerReceipt',
  'maxReceiptAgeRevisions',
  'xpPerUnit',
  'onProjected',
]);

const FORBIDDEN_CALLER_FIELDS = new Set([
  'xp',
  'xpDelta',
  'xpGained',
  'experience',
  'experienceDelta',
  'points',
  'rank',
  'level',
  'amount',
  'quantity',
  'produced',
  'yields',
  'consumed',
  'masteryFlags',
  'recipeIds',
  'recipes',
  'active',
  'activate',
  'autoActivate',
  'activeProfessionId',
  'bonusXp',
  'grantXp',
  'override',
  'professionId',
  'authoritative',
  'ok',
  'committed',
  'qualified',
]);

const COMPLETION_KEYS = new Set([
  'worldId',
  'actorId',
  'commandId',
  'operation',
  'stationId',
  'stationRevision',
  'sourceId',
  'sourceRevision',
  'domain',
  'subjectKind',
  'passportId',
  'preview',
  'dryRun',
]);

const REWARD_KEYS = new Set([
  'worldId',
  'actorId',
  'passportId',
  'receiptId',
  'claimKey',
  'transactionId',
  'subjectKind',
]);

const BASELINE_KEYS = new Set([
  'worldId',
  'actorId',
  'ownerId',
  'passportId',
  'professionId',
  'xp',
  'level',
  'source',
  'subjectKind',
]);

const SUBJECT_QUERY_KEYS = new Set(['worldId', 'actorId', 'passportId']);

const SET_ACTIVE_KEYS = new Set(['worldId', 'actorId', 'professionId', 'expectedRevision']);

const ACK_SYNC_KEYS = new Set(['worldId', 'actorId', 'passportId', 'revision']);

const RECEIPT_LOOKUP_KEYS = new Set(['worldId', 'commandId', 'receiptId', 'claimKey', 'transactionId']);

const PASSPORT_ENTRY_KEYS = new Set(['professionId', 'rank', 'experience', 'masteryFlags']);

const SNAPSHOT_TOP_KEYS = new Set(['version', 'worldId', 'professions', 'receipts']);
const SNAPSHOT_PROFESSIONS_KEYS = new Set(['subjects', 'legacyBaselines']);
const SNAPSHOT_RECEIPTS_KEYS = new Set(['entries', 'compactedFloors']);
const SNAPSHOT_SUBJECT_KEYS = new Set([
  'worldId',
  'actorId',
  'passportId',
  'subjectKind',
  'revision',
  'syncedRevision',
  'activeProfessionId',
  'recipeIds',
  'entries',
  'lastLegacyXpByProfession',
]);
const SNAPSHOT_ENTRY_KEYS = new Set([
  'professionId',
  'rank',
  'experience',
  'masteryFlags',
  'qualified',
  'canonical',
  'sourceKind',
]);
const SNAPSHOT_BASELINE_KEYS = new Set([
  'worldId',
  'actorId',
  'ownerId',
  'passportId',
  'professionId',
  'xp',
  'rank',
  'source',
]);
const SNAPSHOT_COMPLETION_RECEIPT_KEYS = new Set([
  'kind',
  'worldId',
  'actorId',
  'commandId',
  'operation',
  'domain',
  'stationId',
  'stationRevision',
  'sourceId',
  'professionId',
  'xpDelta',
  'producedQuantity',
  'effectiveQuantity',
]);
const SNAPSHOT_REWARD_RECEIPT_KEYS = new Set([
  'kind',
  'worldId',
  'actorId',
  'passportId',
  'receiptId',
  'claimKey',
  'transactionId',
  'rewardDefinitionId',
  'professionKey',
  'canonicalProfessionId',
  'resolutionKind',
  'skillId',
  'unlocksQualification',
]);
const SNAPSHOT_FLOOR_KEYS = new Set(['worldId', 'scope', 'key', 'floorRevision']);
const VALIDATE_OPTIONS_KEYS = new Set(['worldId', 'requireSorted']);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isSafeInt = (v) => typeof v === 'number' && Number.isSafeInteger(v);
const isNonNegSafeInt = (v) => isSafeInt(v) && v >= 0;
const isPosSafeInt = (v) => isSafeInt(v) && v >= 1;

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

function compareTuples(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const cmp = compareCodePoint(String(a[i] ?? ''), String(b[i] ?? ''));
    if (cmp !== 0) return cmp;
  }
  return a.length - b.length;
}

function tupleKey(parts) {
  return JSON.stringify(parts);
}

function fail(reason, extra = undefined) {
  return Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
}

function configError(path, code, message, ErrorCtor = TypeError) {
  const err = new ErrorCtor(`ProfessionProgress config error at ${path}: ${message}`);
  err.code = code;
  err.path = path;
  return err;
}

function isStrictPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function isAsyncOrGeneratorFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag === '[object AsyncFunction]' ||
    tag === '[object GeneratorFunction]' ||
    tag === '[object AsyncGeneratorFunction]'
  );
}

function isSyncFunction(fn) {
  return typeof fn === 'function' && !isAsyncOrGeneratorFunction(fn);
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
  let cursor = value;
  while (cursor !== null) {
    const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
    if (desc) {
      if (!hasOwn(desc, 'value')) return true;
      return typeof desc.value === 'function';
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return false;
}

function isExactString(value, maxLen = MAX_ID_LENGTH) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value.trim() === value &&
    !CONTROL_CHAR_RE.test(value) &&
    !DANGEROUS_KEYS.has(value)
  );
}

function isValidTypedId(value, expectedKind, maxLen = MAX_ID_LENGTH) {
  if (!isExactString(value, maxLen)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === expectedKind;
}

function readPlainRecord(value, invalidReason, options = {}) {
  const { allowedKeys = null, forbiddenKeys = null, maxKeys = 64 } = options;
  if (!isStrictPlainObject(value)) {
    return fail(invalidReason);
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length > maxKeys) {
    return fail(invalidReason);
  }
  const out = Object.create(null);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property', { field: key });
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc) return fail(invalidReason);
    if (!hasOwn(desc, 'value')) return fail('accessor_property', { field: key });
    if (!desc.enumerable) return fail('non_enumerable_property', { field: key });
    if (forbiddenKeys && forbiddenKeys.has(key)) {
      return fail('caller_value_forbidden', { field: key });
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      return fail('unknown_field', { field: key });
    }
    out[key] = desc.value;
  }
  return { ok: true, value: out };
}

function readSafeStringArray(raw, maxLen, itemMaxLen = MAX_ID_LENGTH, { allowDuplicates = false } = {}) {
  if (!isDensePlainArray(raw) || raw.length > maxLen) {
    return null;
  }
  const seen = new Set();
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isExactString(item, itemMaxLen)) return null;
    if (seen.has(item)) {
      if (!allowDuplicates) return null;
      continue;
    }
    seen.add(item);
    out.push(item);
  }
  return out;
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreeze(value[i], seen);
    }
    return Object.freeze(value);
  }
  for (const key of Object.keys(value)) {
    deepFreeze(value[key], seen);
  }
  return Object.freeze(value);
}

/**
 * Computes canonical profession rank using the exact repository legacy rules:
 * - cooking: `FishingAndCookingSystem.js:17267` (`Math.min(10, 1 + Math.floor(Math.sqrt(xp / 50)))`)
 * - fishing: `FishingAndCookingSystem.js:16008` (`Math.min(10, 1 + Math.floor(Math.sqrt(xp / 45)))`)
 * - farming: `FarmingAndHusbandry3D.js:7932` (`Math.max(1, 1 + Math.floor(Math.sqrt(xp / 45)))`)
 */
function computeLegacyRank(professionId, experience) {
  const xp = Math.max(0, experience);
  if (professionId === 'cooking') {
    return Math.min(10, 1 + Math.floor(Math.sqrt(xp / 50)));
  }
  if (professionId === 'fishing') {
    return Math.min(10, 1 + Math.floor(Math.sqrt(xp / 45)));
  }
  if (professionId === 'farming') {
    return Math.max(1, 1 + Math.floor(Math.sqrt(xp / 45)));
  }
  return 1;
}

function hasLiveRankFormula(professionId) {
  return professionId === 'cooking' || professionId === 'fishing' || professionId === 'farming';
}

function isValidLiveRank(professionId, experience, rank) {
  if (!isNonNegSafeInt(rank)) return false;
  if (experience === 0) return rank === 0 || rank === 1;
  return rank === computeLegacyRank(professionId, experience);
}

function appendUnique(list, value) {
  if (!list.includes(value)) {
    list.push(value);
    return true;
  }
  return false;
}

function combineSourceKind(prev, incoming) {
  if (!prev || prev === incoming) return incoming;
  return 'mixed';
}

function cloneSubjectRecord(subject) {
  const entries = new Map();
  for (const [k, v] of subject.entries.entries()) {
    entries.set(k, {
      professionId: v.professionId,
      rank: v.rank,
      experience: v.experience,
      masteryFlags: v.masteryFlags.slice(),
      qualified: v.qualified,
      canonical: v.canonical,
      sourceKind: v.sourceKind,
    });
  }
  return {
    worldId: subject.worldId,
    actorId: subject.actorId,
    passportId: subject.passportId,
    subjectKind: subject.subjectKind,
    revision: subject.revision,
    syncedRevision: subject.syncedRevision,
    activeProfessionId: subject.activeProfessionId,
    recipeIds: subject.recipeIds.slice(),
    entries,
    lastLegacyXpByProfession: new Map(subject.lastLegacyXpByProfession),
  };
}

function cloneBaseline(b) {
  return deepFreeze({
    worldId: b.worldId,
    actorId: b.actorId,
    ownerId: b.ownerId,
    passportId: b.passportId,
    professionId: b.professionId,
    xp: b.xp,
    rank: b.rank,
    source: b.source,
  });
}

function createEmptySubject(worldId, actorId, subjectKind, passportId) {
  return {
    worldId,
    actorId,
    passportId: passportId ?? null,
    subjectKind: subjectKind ?? 'player',
    revision: 0,
    syncedRevision: 0,
    activeProfessionId: null,
    recipeIds: [],
    entries: new Map(),
    lastLegacyXpByProfession: new Map(),
  };
}

function extractEvidenceProducedQuantity(evidence) {
  const hasProduced = hasOwn(evidence, 'produced') && evidence.produced !== undefined;
  const hasTotal =
    hasOwn(evidence, 'totalProducedQuantity') && evidence.totalProducedQuantity !== undefined;
  if (!hasProduced && !hasTotal) {
    return { ok: false, reason: 'missing_evidence_output' };
  }
  let summed = null;
  if (hasProduced) {
    if (!isDensePlainArray(evidence.produced) || evidence.produced.length > HARD_MAX_YIELD_PER_RECEIPT) {
      return { ok: false, reason: 'invalid_evidence_output' };
    }
    summed = 0;
    for (let i = 0; i < evidence.produced.length; i += 1) {
      const itemCheck = readPlainRecord(evidence.produced[i], 'invalid_evidence_output');
      if (!itemCheck.ok) return { ok: false, reason: 'invalid_evidence_output' };
      const qty = itemCheck.value.quantity;
      if (!isPosSafeInt(qty)) return { ok: false, reason: 'invalid_evidence_output' };
      const next = summed + qty;
      if (!Number.isSafeInteger(next)) return { ok: false, reason: 'invalid_evidence_output' };
      summed = next;
    }
  }
  let total = null;
  if (hasTotal) {
    if (!isNonNegSafeInt(evidence.totalProducedQuantity)) {
      return { ok: false, reason: 'invalid_evidence_output' };
    }
    total = evidence.totalProducedQuantity;
  }
  if (summed !== null && total !== null && summed !== total) {
    return { ok: false, reason: 'invalid_evidence_output' };
  }
  const finalQty = summed !== null ? summed : total;
  if (finalQty <= 0) {
    return { ok: false, reason: 'empty_production_output' };
  }
  return { ok: true, quantity: finalQty };
}

function safeResolveCatalog(catalog, query) {
  let res;
  try {
    res = catalog.resolve(query);
  } catch {
    return { ok: false, reason: 'catalog_resolve_failed' };
  }
  if (isThenable(res)) {
    return { ok: false, reason: 'async_catalog_not_supported' };
  }
  if (!isStrictPlainObject(res)) {
    return { ok: false, reason: 'invalid_catalog_result' };
  }
  const check = readPlainRecord(res, 'invalid_catalog_result');
  if (!check.ok) {
    return { ok: false, reason: 'invalid_catalog_result' };
  }
  return { ok: true, value: check.value };
}

function safeGetProfession(catalog, professionId) {
  if (typeof catalog.getProfession !== 'function') return null;
  let def;
  try {
    def = catalog.getProfession(professionId);
  } catch {
    return null;
  }
  if (isThenable(def) || !isStrictPlainObject(def)) return null;
  const check = readPlainRecord(def, 'invalid_profession_def');
  return check.ok ? check.value : null;
}

function formatPassportEntry(entry, forceMasteryFlags = false) {
  const out = {
    professionId: entry.professionId,
    rank: entry.rank,
    experience: entry.experience,
  };
  if (entry.masteryFlags.length > 0 || forceMasteryFlags) {
    out.masteryFlags = entry.masteryFlags.slice();
  }
  return out;
}

function samePassportEntries(rawList, nextList) {
  if (!Array.isArray(rawList) || rawList.length !== nextList.length) return false;
  for (let i = 0; i < rawList.length; i += 1) {
    const a = rawList[i];
    const b = nextList[i];
    if (!a || a.professionId !== b.professionId || a.rank !== b.rank || a.experience !== b.experience) {
      return false;
    }
    const aHas = hasOwn(a, 'masteryFlags') && a.masteryFlags !== undefined;
    const bHas = hasOwn(b, 'masteryFlags') && b.masteryFlags !== undefined;
    if (aHas !== bHas) return false;
    if (aHas) {
      if (!Array.isArray(a.masteryFlags) || a.masteryFlags.length !== b.masteryFlags.length) {
        return false;
      }
      for (let j = 0; j < a.masteryFlags.length; j += 1) {
        if (a.masteryFlags[j] !== b.masteryFlags[j]) return false;
      }
    }
  }
  return true;
}

function isObjectOrFunction(value) {
  return value !== null && (typeof value === 'object' || typeof value === 'function');
}

function validateOptions(rawOptions) {
  const optsInput = rawOptions === undefined ? {} : rawOptions;
  if (isThenable(optsInput)) {
    throw configError('options', 'async_not_supported', 'options must not be a Promise/thenable');
  }
  const checked = readPlainRecord(optsInput, 'invalid_options', { allowedKeys: OPTIONS_KEYS });
  if (!checked.ok) {
    throw configError(
      checked.field ? `options.${checked.field}` : 'options',
      checked.reason,
      `invalid options (${checked.reason})`
    );
  }
  const opts = checked.value;

  const catalog = opts.catalog === undefined ? defaultProfessionCatalog : opts.catalog;
  if (
    !isObjectOrFunction(catalog) ||
    !isSyncFunction(catalog.resolve) ||
    !isSyncFunction(catalog.getProfession)
  ) {
    throw configError('options.catalog', 'invalid_catalog', 'catalog must expose sync resolve() and getProfession()');
  }

  let worldId = null;
  if (opts.worldId !== undefined && opts.worldId !== null) {
    if (!isValidTypedId(opts.worldId, 'world')) {
      throw configError('options.worldId', 'invalid_world_id', 'worldId must be a valid non-empty world identifier');
    }
    worldId = opts.worldId;
  }

  let productionService = null;
  if (opts.productionService !== undefined && opts.productionService !== null) {
    if (
      !isObjectOrFunction(opts.productionService) ||
      !isSyncFunction(opts.productionService.getAuthoritativeReceipt)
    ) {
      throw configError(
        'options.productionService',
        'invalid_production_service',
        'productionService must expose sync getAuthoritativeReceipt()'
      );
    }
    productionService = opts.productionService;
  }

  let rewardGrantService = null;
  if (opts.rewardGrantService !== undefined && opts.rewardGrantService !== null) {
    if (
      !isObjectOrFunction(opts.rewardGrantService) ||
      !isSyncFunction(opts.rewardGrantService.getAuthoritativeReceipt)
    ) {
      throw configError(
        'options.rewardGrantService',
        'invalid_reward_grant_service',
        'rewardGrantService must expose sync getAuthoritativeReceipt()'
      );
    }
    rewardGrantService = opts.rewardGrantService;
  }

  const readOptionalSyncFn = (name) => {
    const val = opts[name];
    if (val === undefined || val === null) return null;
    if (!isSyncFunction(val)) {
      throw configError(`options.${name}`, 'invalid_callback', `${name} must be a synchronous function`);
    }
    return val;
  };

  const readSourceReceipt = readOptionalSyncFn('readSourceReceipt');
  const readLegacyXp = readOptionalSyncFn('readLegacyXp');
  const readRewardReceipt = readOptionalSyncFn('readRewardReceipt');
  const onProjected = readOptionalSyncFn('onProjected');

  const readBoundedPosInt = (name, defaultVal, hardMax) => {
    const val = opts[name];
    if (val === undefined) return defaultVal;
    if (!isPosSafeInt(val) || val > hardMax) {
      throw configError(
        `options.${name}`,
        'invalid_bound',
        `${name} must be a safe integer in [1, ${hardMax}]`,
        RangeError
      );
    }
    return val;
  };

  const maxReceipts = readBoundedPosInt('maxReceipts', DEFAULT_MAX_RECEIPTS, HARD_MAX_RECEIPTS);
  const maxYieldPerReceipt = readBoundedPosInt(
    'maxYieldPerReceipt',
    DEFAULT_MAX_YIELD_PER_RECEIPT,
    HARD_MAX_YIELD_PER_RECEIPT
  );
  const maxXpPerReceipt = readBoundedPosInt(
    'maxXpPerReceipt',
    DEFAULT_MAX_XP_PER_RECEIPT,
    HARD_MAX_XP_PER_RECEIPT
  );

  let maxReceiptAgeRevisions = null;
  if (opts.maxReceiptAgeRevisions !== undefined && opts.maxReceiptAgeRevisions !== null) {
    if (!isNonNegSafeInt(opts.maxReceiptAgeRevisions)) {
      throw configError(
        'options.maxReceiptAgeRevisions',
        'invalid_bound',
        'maxReceiptAgeRevisions must be a non-negative safe integer',
        RangeError
      );
    }
    maxReceiptAgeRevisions = opts.maxReceiptAgeRevisions;
  }

  const xpPerUnit = { ...DEFAULT_XP_PER_UNIT };
  if (opts.xpPerUnit !== undefined) {
    const xpCheck = readPlainRecord(opts.xpPerUnit, 'invalid_xp_per_unit', { maxKeys: 32 });
    if (!xpCheck.ok) {
      throw configError('options.xpPerUnit', xpCheck.reason, 'xpPerUnit must be a plain object');
    }
    for (const [profId, val] of Object.entries(xpCheck.value)) {
      if (!isExactString(profId)) {
        throw configError(`options.xpPerUnit.${profId}`, 'invalid_profession_id', 'invalid professionId');
      }
      if (!isPosSafeInt(val) || val > HARD_MAX_XP_PER_RECEIPT) {
        throw configError(
          `options.xpPerUnit.${profId}`,
          'invalid_xp_value',
          'xpPerUnit value must be a positive safe integer',
          RangeError
        );
      }
      xpPerUnit[profId] = val;
    }
  }

  return {
    catalog,
    worldId,
    productionService,
    rewardGrantService,
    readSourceReceipt,
    readLegacyXp,
    readRewardReceipt,
    maxReceipts,
    maxYieldPerReceipt,
    maxXpPerReceipt,
    maxReceiptAgeRevisions,
    xpPerUnit: Object.freeze(xpPerUnit),
    onProjected,
  };
}

/**
 * Creates a deterministic, replay-safe profession progression store and receipt
 * ledger bound to the canonical `professionCatalog` and trusted producer ports.
 *
 * @param {object} [options]
 */
export function createProfessionProgress(options = {}) {
  const cfg = validateOptions(options);
  const {
    catalog,
    worldId: boundWorldId,
    productionService,
    rewardGrantService,
    readSourceReceipt,
    readLegacyXp,
    readRewardReceipt,
    maxReceipts,
    maxYieldPerReceipt,
    maxXpPerReceipt,
    maxReceiptAgeRevisions,
    xpPerUnit,
  } = cfg;

  let projectedListener = cfg.onProjected;
  let disposed = false;
  let busy = false;
  let subjects = new Map();
  let receiptsByDedupKey = new Map();
  let receiptsByCommandKey = new Map();
  let receiptsBySourceKey = new Map();
  let receiptsByRewardLookupKey = new Map();
  let legacyBaselines = new Map();
  let sourceHighRevisions = new Map();
  let compactedFloors = new Map();
  let deferredPublishStack = [];
  let activeSavepoints = [];
  const ownerToken = Symbol('profession_progress_owner');

  function makeStateCopy() {
    const subjectsCopy = new Map();
    for (const [k, v] of subjects.entries()) {
      subjectsCopy.set(k, cloneSubjectRecord(v));
    }
    return {
      subjects: subjectsCopy,
      receiptsByDedupKey: new Map(receiptsByDedupKey),
      receiptsByCommandKey: new Map(receiptsByCommandKey),
      receiptsBySourceKey: new Map(receiptsBySourceKey),
      receiptsByRewardLookupKey: new Map(receiptsByRewardLookupKey),
      legacyBaselines: new Map(legacyBaselines),
      sourceHighRevisions: new Map(sourceHighRevisions),
      compactedFloors: new Map(compactedFloors),
    };
  }

  function applyStateCopy(copy) {
    const subjectsCopy = new Map();
    for (const [k, v] of copy.subjects.entries()) {
      subjectsCopy.set(k, cloneSubjectRecord(v));
    }
    subjects = subjectsCopy;
    receiptsByDedupKey = new Map(copy.receiptsByDedupKey);
    receiptsByCommandKey = new Map(copy.receiptsByCommandKey);
    receiptsBySourceKey = new Map(copy.receiptsBySourceKey);
    receiptsByRewardLookupKey = new Map(copy.receiptsByRewardLookupKey);
    legacyBaselines = new Map(copy.legacyBaselines);
    sourceHighRevisions = new Map(copy.sourceHighRevisions);
    compactedFloors = new Map(copy.compactedFloors);
  }

  function enqueueOrPublish(event) {
    if (!projectedListener || disposed) return;
    const listener = projectedListener;
    const run = () => {
      if (disposed || !projectedListener) return;
      listener(event);
    };
    if (deferredPublishStack.length > 0) {
      const frame = deferredPublishStack[deferredPublishStack.length - 1];
      frame.entries.push({
        order: frame.nextOrder ? frame.nextOrder() : frame.entries.length,
        run,
      });
      return;
    }
    try {
      run();
    } catch {
      // Isolate post-commit observer exceptions
    }
  }

  function discardDeferredFrame(frame) {
    if (!frame || frame.released) return;
    const idx = deferredPublishStack.indexOf(frame);
    if (idx >= 0) {
      const removed = deferredPublishStack.splice(idx);
      for (let i = 0; i < removed.length; i += 1) {
        removed[i].released = true;
      }
    } else {
      frame.released = true;
    }
  }

  function commitDeferredFrame(frame) {
    if (!frame || frame.released) return;
    frame.released = true;
    const idx = deferredPublishStack.indexOf(frame);
    if (idx < 0) return;
    deferredPublishStack.splice(idx, 1);
    if (deferredPublishStack.length > 0) {
      const target = idx > 0 ? deferredPublishStack[idx - 1] : deferredPublishStack[0];
      if (idx > 0) {
        for (let i = 0; i < frame.entries.length; i += 1) {
          target.entries.push(frame.entries[i]);
        }
      } else if (frame.entries.length > 0) {
        target.entries.unshift(...frame.entries);
      }
      return;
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
            // Isolate observer error handler failures after commit
          }
        }
      }
    }
  }

  function resolveWorldIdField(rawWorldId) {
    if (rawWorldId === undefined || rawWorldId === null) {
      if (boundWorldId !== null) return { ok: true, worldId: boundWorldId };
      return fail('missing_world_id');
    }
    if (!isValidTypedId(rawWorldId, 'world')) return fail('invalid_world_id');
    if (boundWorldId !== null && rawWorldId !== boundWorldId) return fail('world_mismatch');
    return { ok: true, worldId: rawWorldId };
  }

  function snapshotEntryView(entry) {
    const profDef = entry.canonical ? safeGetProfession(catalog, entry.professionId) : null;
    return deepFreeze({
      professionId: entry.professionId,
      rank: entry.rank,
      experience: entry.experience,
      masteryFlags: entry.masteryFlags.slice(),
      qualified: entry.qualified,
      canonical: entry.canonical,
      activatable: Boolean(profDef && profDef.activatable === true),
      hasLiveProgress: Boolean(profDef && profDef.hasLiveProgress === true),
      roleRef: profDef ? (profDef.roleRef ?? null) : null,
      sourceKind: entry.sourceKind,
    });
  }

  function buildSubjectReadView(worldId, actorId, subject) {
    if (!subject) {
      return deepFreeze({
        ok: true,
        exists: false,
        worldId,
        actorId,
        passportId: null,
        subjectKind: 'player',
        revision: 0,
        syncedRevision: 0,
        pendingSync: { hasPending: false, revision: 0, syncedRevision: 0 },
        activeProfessionId: null,
        qualifiedIds: [],
        entries: [],
        entriesById: {},
        passportEntries: [],
        recipeIds: [],
        legacyBaselines: [],
      });
    }
    const sortedEntries = Array.from(subject.entries.values()).sort((a, b) =>
      compareCodePoint(a.professionId, b.professionId)
    );
    const entries = [];
    const entriesById = {};
    const passportEntries = [];
    const qualifiedIds = [];
    for (let i = 0; i < sortedEntries.length; i += 1) {
      const e = sortedEntries[i];
      const view = snapshotEntryView(e);
      entries.push(view);
      entriesById[e.professionId] = view;
      passportEntries.push(formatPassportEntry(e));
      if (e.qualified) {
        qualifiedIds.push(e.professionId);
      }
    }
    const baselines = [];
    for (const b of legacyBaselines.values()) {
      if (b.worldId === worldId && b.actorId === actorId) {
        baselines.push(b);
      }
    }
    baselines.sort((a, b) => compareCodePoint(a.professionId, b.professionId));
    return deepFreeze({
      ok: true,
      exists: true,
      worldId: subject.worldId,
      actorId: subject.actorId,
      passportId: subject.passportId,
      subjectKind: subject.subjectKind,
      revision: subject.revision,
      syncedRevision: subject.syncedRevision,
      pendingSync: {
        hasPending: subject.revision > subject.syncedRevision,
        revision: subject.revision,
        syncedRevision: subject.syncedRevision,
      },
      activeProfessionId: subject.activeProfessionId,
      qualifiedIds,
      entries,
      entriesById,
      passportEntries,
      recipeIds: subject.recipeIds.slice(),
      legacyBaselines: baselines,
    });
  }

  function parseSubjectRef(subject) {
    if (typeof subject === 'string') {
      if (!isValidTypedId(subject, 'actor')) return fail('invalid_actor_id');
      if (boundWorldId === null) return fail('missing_world_id');
      return { ok: true, worldId: boundWorldId, actorId: subject, passportId: undefined };
    }
    const check = readPlainRecord(subject, 'invalid_subject', { allowedKeys: SUBJECT_QUERY_KEYS });
    if (!check.ok) return check;
    const raw = check.value;
    const wRes = resolveWorldIdField(raw.worldId);
    if (!wRes.ok) return wRes;
    if (!isValidTypedId(raw.actorId, 'actor')) return fail('invalid_actor_id');
    let passportId = undefined;
    if (raw.passportId !== undefined) {
      if (raw.passportId !== null && !isValidTypedId(raw.passportId, 'passport')) {
        return fail('invalid_passport_id');
      }
      passportId = raw.passportId;
    }
    return { ok: true, worldId: wRes.worldId, actorId: raw.actorId, passportId };
  }

  function readSubject(subject) {
    const parsed = parseSubjectRef(subject);
    if (!parsed.ok) return parsed;
    const key = tupleKey([parsed.worldId, parsed.actorId]);
    const rec = subjects.get(key) ?? null;
    if (
      rec &&
      parsed.passportId !== undefined &&
      parsed.passportId !== null &&
      rec.passportId !== null &&
      rec.passportId !== parsed.passportId
    ) {
      return fail('passport_mismatch');
    }
    return buildSubjectReadView(parsed.worldId, parsed.actorId, rec);
  }

  function recordCompletion(receipt) {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call_rejected');
    if (isThenable(receipt)) return fail('invalid_receipt');

    const check = readPlainRecord(receipt, 'invalid_receipt', {
      allowedKeys: COMPLETION_KEYS,
      forbiddenKeys: FORBIDDEN_CALLER_FIELDS,
    });
    if (!check.ok) return check;
    const raw = check.value;

    if (raw.preview !== undefined) {
      if (typeof raw.preview !== 'boolean') return fail('invalid_preview_flag');
      if (raw.preview === true) return fail('preview_not_allowed');
    }
    if (raw.dryRun !== undefined) {
      if (typeof raw.dryRun !== 'boolean') return fail('invalid_preview_flag');
      if (raw.dryRun === true) return fail('preview_not_allowed');
    }

    if (!hasOwn(raw, 'worldId') || raw.worldId === undefined || raw.worldId === null) {
      return fail('missing_world_id');
    }
    const wRes = resolveWorldIdField(raw.worldId);
    if (!wRes.ok) return wRes;
    const worldId = wRes.worldId;

    if (!isValidTypedId(raw.actorId, 'actor')) return fail('invalid_actor_id');
    const actorId = raw.actorId;
    if (!isExactString(raw.commandId)) return fail('invalid_command_id');
    const commandId = raw.commandId;
    if (!isExactString(raw.operation)) return fail('invalid_operation');
    const operation = raw.operation;
    if (!isExactString(raw.sourceId, MAX_SOURCE_ID_LENGTH)) return fail('invalid_source_id');
    const sourceId = raw.sourceId;

    if (!hasOwn(raw, 'stationId') || raw.stationId === undefined) {
      return fail('missing_station_id');
    }
    let stationId = null;
    if (raw.stationId !== null) {
      if (!isExactString(raw.stationId)) return fail('invalid_station_id');
      stationId = raw.stationId;
    }

    let effectiveRevision = null;
    if (stationId !== null) {
      if (!isPosSafeInt(raw.stationRevision)) return fail('invalid_station_revision');
      if (raw.sourceRevision !== undefined && raw.sourceRevision !== null) {
        if (!isPosSafeInt(raw.sourceRevision) || raw.sourceRevision !== raw.stationRevision) {
          return fail('revision_mismatch');
        }
      }
      effectiveRevision = raw.stationRevision;
    } else {
      const hasSrcRev = raw.sourceRevision !== undefined && raw.sourceRevision !== null;
      const hasStRev = raw.stationRevision !== undefined && raw.stationRevision !== null;
      if (!hasSrcRev && !hasStRev) return fail('invalid_source_revision');
      if (hasSrcRev && !isPosSafeInt(raw.sourceRevision)) return fail('invalid_source_revision');
      if (hasStRev && !isPosSafeInt(raw.stationRevision)) return fail('invalid_source_revision');
      if (hasSrcRev && hasStRev && raw.sourceRevision !== raw.stationRevision) {
        return fail('revision_mismatch');
      }
      effectiveRevision = hasSrcRev ? raw.sourceRevision : raw.stationRevision;
    }

    let domain = undefined;
    if (raw.domain !== undefined && raw.domain !== null) {
      if (!isExactString(raw.domain)) return fail('invalid_domain');
      domain = raw.domain;
    }

    let subjectKind = 'player';
    if (raw.subjectKind !== undefined) {
      if (!VALID_SUBJECT_KINDS.has(raw.subjectKind)) return fail('invalid_subject_kind');
      subjectKind = raw.subjectKind;
    }

    let passportId = null;
    if (raw.passportId !== undefined && raw.passportId !== null) {
      if (!isValidTypedId(raw.passportId, 'passport')) return fail('invalid_passport_id');
      passportId = raw.passportId;
    }
    if (subjectKind === 'resident' && passportId !== null) {
      return fail('resident_cannot_have_passport');
    }

    const subjectKey = tupleKey([worldId, actorId]);
    const existingSubject = subjects.get(subjectKey) ?? null;
    if (existingSubject) {
      if (existingSubject.subjectKind !== subjectKind) return fail('subject_kind_mismatch');
      if (
        passportId !== null &&
        existingSubject.passportId !== null &&
        existingSubject.passportId !== passportId
      ) {
        return fail('passport_mismatch');
      }
    }

    const commandKey = tupleKey([worldId, 'cmd', commandId]);
    if (receiptsByCommandKey.has(commandKey)) {
      const prev = receiptsByCommandKey.get(commandKey);
      if (prev.kind !== 'completion') return fail('command_conflict', { mismatch: 'kind' });
      if (prev.actorId !== actorId) return fail('command_conflict', { mismatch: 'actorId' });
      if (prev.stationId !== stationId) return fail('command_conflict', { mismatch: 'stationId' });
      if (prev.sourceId !== sourceId) return fail('command_conflict', { mismatch: 'sourceId' });
      if (prev.operation !== operation) return fail('command_conflict', { mismatch: 'operation' });
      if (prev.stationRevision !== effectiveRevision) {
        return fail('command_conflict', { mismatch: 'revision' });
      }
      if (domain !== undefined && domain !== prev.domain) {
        return fail('command_conflict', { mismatch: 'domain' });
      }
      const entry = existingSubject?.entries.get(prev.professionId) ?? null;
      return deepFreeze({
        ok: true,
        idempotentReplay: true,
        receipt: prev,
        professionId: prev.professionId,
        domain: prev.domain,
        xpDelta: 0,
        recordedXpDelta: prev.xpDelta,
        producedQuantity: prev.producedQuantity,
        effectiveQuantity: prev.effectiveQuantity,
        entry: entry ? snapshotEntryView(entry) : null,
        autoActivated: false,
      });
    }

    const sourceKey =
      stationId !== null
        ? tupleKey([worldId, 'station_source', stationId, sourceId])
        : tupleKey([worldId, 'non_station_source', sourceId, effectiveRevision]);
    if (receiptsBySourceKey.has(sourceKey)) {
      return fail('source_already_recorded');
    }

    if (stationId !== null) {
      const floor = compactedFloors.get(tupleKey([worldId, 'station', stationId]));
      if (floor !== undefined && effectiveRevision <= floor) {
        return fail('receipt_expired');
      }
    } else {
      const high = sourceHighRevisions.get(tupleKey([worldId, sourceId]));
      if (high !== undefined && effectiveRevision <= high) {
        return fail('stale_source_revision');
      }
      const floor = compactedFloors.get(tupleKey([worldId, 'source', sourceId]));
      if (floor !== undefined && effectiveRevision <= floor) {
        return fail('receipt_expired');
      }
    }

    if (receiptsByDedupKey.size >= maxReceipts) {
      return fail('receipt_capacity_exceeded', { maxReceipts });
    }

    const retryReceipt = deepFreeze({
      worldId,
      actorId,
      commandId,
      operation,
      stationId,
      stationRevision: effectiveRevision,
      sourceId,
      ...(domain !== undefined ? { domain } : {}),
    });

    let projectedEvent = null;
    let outcome = null;
    busy = true;
    try {
      let rawEvidence;
      if (stationId !== null) {
        if (productionService) {
          try {
            rawEvidence = productionService.getAuthoritativeReceipt({
              commandId,
              sourceId,
              includeStaged: true,
            });
          } catch {
            return fail('producer_read_failed', { retryable: true, retryReceipt });
          }
        } else if (readSourceReceipt) {
          try {
            rawEvidence = readSourceReceipt(retryReceipt);
          } catch {
            return fail('producer_read_failed', { retryable: true, retryReceipt });
          }
        } else {
          return fail('missing_trusted_producer');
        }
      } else if (readSourceReceipt) {
        try {
          rawEvidence = readSourceReceipt(
            deepFreeze({
              worldId,
              actorId,
              commandId,
              operation,
              stationId: null,
              sourceRevision: effectiveRevision,
              sourceId,
              ...(domain !== undefined ? { domain } : {}),
            })
          );
        } catch {
          return fail('producer_read_failed', { retryable: true, retryReceipt });
        }
      } else {
        return fail('missing_trusted_producer');
      }

      if (isThenable(rawEvidence)) return fail('async_producer_not_supported');
      if (rawEvidence === null || rawEvidence === undefined) return fail('receipt_not_found');

      const evCheck = readPlainRecord(rawEvidence, 'invalid_evidence');
      if (!evCheck.ok) return fail('invalid_evidence');
      const evidence = evCheck.value;

      if (evidence.preview === true || evidence.dryRun === true) return fail('preview_not_allowed');
      if (evidence.staged === true || evidence.committed === false) {
        return fail('receipt_not_committed');
      }
      if (evidence.expired === true) return fail('receipt_expired');
      if (evidence.revoked === true) return fail('receipt_revoked');
      if (evidence.rolledBack === true) return fail('receipt_rolled_back');
      if (evidence.consumedOnFailure === true) return fail('production_failed_consumed');
      if (evidence.ok !== true) return fail('production_not_successful');
      if (evidence.idempotentReplay === true || evidence.replay === true) {
        return fail('replay_evidence_rejected');
      }

      if (evidence.worldId !== undefined && evidence.worldId !== null && evidence.worldId !== worldId) {
        return fail('world_mismatch');
      }
      if (!isExactString(evidence.actorId) || evidence.actorId !== actorId) {
        return fail('actor_mismatch');
      }
      if (
        evidence.commandId !== undefined &&
        evidence.commandId !== null &&
        evidence.commandId !== commandId
      ) {
        return fail('command_mismatch');
      }

      if (stationId !== null) {
        const matchesSource =
          evidence.eventId === sourceId ||
          evidence.commandId === sourceId ||
          evidence.sourceId === sourceId;
        if (!matchesSource) return fail('source_mismatch');
        if (evidence.stationId !== stationId) return fail('station_mismatch');
        if (evidence.stationRevision !== effectiveRevision) {
          return fail('station_revision_mismatch');
        }
        if (productionService && typeof productionService.getStationRevision === 'function') {
          let currentRev;
          try {
            currentRev = productionService.getStationRevision(stationId);
          } catch {
            return fail('producer_read_failed', { retryable: true, retryReceipt });
          }
          if (isNonNegSafeInt(currentRev)) {
            if (effectiveRevision > currentRev) return fail('future_station_revision');
            if (
              maxReceiptAgeRevisions !== null &&
              currentRev - effectiveRevision > maxReceiptAgeRevisions
            ) {
              return fail('receipt_expired');
            }
            if (isPosSafeInt(evidence.validUntilRevision) && currentRev > evidence.validUntilRevision) {
              return fail('receipt_expired');
            }
          }
        }
      } else {
        const matchesSource =
          evidence.sourceId === sourceId ||
          evidence.eventId === sourceId ||
          evidence.receiptId === sourceId;
        if (!matchesSource) return fail('source_mismatch');
        if (evidence.stationId !== undefined && evidence.stationId !== null) {
          return fail('unexpected_station_id');
        }
        const evRev = evidence.sourceRevision !== undefined ? evidence.sourceRevision : evidence.revision;
        if (!isPosSafeInt(evRev) || evRev !== effectiveRevision) {
          return fail('source_revision_mismatch');
        }
      }

      if (
        evidence.operation !== undefined &&
        evidence.operation !== null &&
        evidence.operation !== operation
      ) {
        return fail('operation_mismatch');
      }

      const resolvedDomain = isExactString(evidence.domain) ? evidence.domain : null;
      if (!resolvedDomain) return fail('missing_evidence_domain');
      if (domain !== undefined && domain !== resolvedDomain) return fail('domain_mismatch');

      const catQuery = {
        source: 'production_domain',
        id: resolvedDomain,
        operation,
        ...(stationId !== null ? { stationId } : {}),
      };
      const catWrap = safeResolveCatalog(catalog, catQuery);
      if (!catWrap.ok) return catWrap;
      const catRes = catWrap.value;
      if (catRes.ok !== true) {
        return fail(isExactString(catRes.reason) ? catRes.reason : 'unmapped_profession', {
          catalogReason: isExactString(catRes.reason) ? catRes.reason : null,
        });
      }
      if (catRes.kind !== 'exact' || !isExactString(catRes.professionId)) {
        return fail('ambiguous_profession', {
          catalogKind: isExactString(catRes.kind) ? catRes.kind : null,
        });
      }
      const professionId = catRes.professionId;
      const profDef = safeGetProfession(catalog, professionId);
      const qualCheck = isStrictPlainObject(catRes.qualification) ? catRes.qualification : null;
      if (
        !profDef ||
        profDef.activatable !== true ||
        profDef.hasLiveProgress !== true ||
        profDef.acceptsProductionXp !== true ||
        !qualCheck ||
        qualCheck.acceptsProductionXp !== true
      ) {
        return fail('profession_not_wired_for_production_xp', { professionId });
      }

      const qtyRes = extractEvidenceProducedQuantity(evidence);
      if (!qtyRes.ok) return fail(qtyRes.reason);
      const producedQuantity = qtyRes.quantity;
      const effectiveQuantity = Math.min(producedQuantity, maxYieldPerReceipt);

      let xpDelta = null;
      let nextLegacyXp = null;
      if (readLegacyXp) {
        let rawLegacy;
        try {
          rawLegacy = readLegacyXp(
            deepFreeze({
              worldId,
              actorId,
              professionId,
              operation,
              domain: resolvedDomain,
              commandId,
              sourceId,
              stationId,
              stationRevision: effectiveRevision,
              producedQuantity,
              effectiveQuantity,
              evidence,
            })
          );
        } catch {
          return fail('legacy_xp_read_failed', { retryable: true, retryReceipt });
        }
        if (isThenable(rawLegacy)) return fail('async_legacy_xp_not_supported');
        if (rawLegacy !== null && rawLegacy !== undefined) {
          const legCheck = readPlainRecord(rawLegacy, 'invalid_legacy_xp');
          if (!legCheck.ok) return fail('invalid_legacy_xp');
          const leg = legCheck.value;
          const legOwner =
            leg.ownerId !== undefined && leg.ownerId !== null
              ? leg.ownerId
              : leg.actorId !== undefined && leg.actorId !== null
                ? leg.actorId
                : null;
          if (legOwner !== null && legOwner !== actorId) {
            return fail('legacy_owner_mismatch');
          }
          if (leg.xpDelta !== undefined) {
            if (!isNonNegSafeInt(leg.xpDelta)) return fail('invalid_legacy_xp');
            xpDelta = Math.min(leg.xpDelta, maxXpPerReceipt);
          } else if (leg.xp !== undefined) {
            if (!isNonNegSafeInt(leg.xp)) return fail('invalid_legacy_xp');
            if (legOwner === null) return fail('missing_legacy_ownership');
            const hasBaseline = existingSubject
              ? existingSubject.lastLegacyXpByProfession.has(professionId)
              : false;
            if (!hasBaseline && leg.xp > 0) {
              return fail('legacy_baseline_required', { professionId });
            }
            const prevLegacy = hasBaseline
              ? existingSubject.lastLegacyXpByProfession.get(professionId)
              : 0;
            const rawDelta = Math.max(0, leg.xp - prevLegacy);
            xpDelta = Math.min(rawDelta, maxXpPerReceipt);
            nextLegacyXp = Math.max(prevLegacy, leg.xp);
          } else {
            return fail('invalid_legacy_xp');
          }
        }
      }

      if (xpDelta === null) {
        if (evidence.xpDelta !== undefined) {
          if (!isNonNegSafeInt(evidence.xpDelta)) return fail('invalid_evidence_xp');
          xpDelta = Math.min(evidence.xpDelta, maxXpPerReceipt);
        } else {
          const perUnit = hasOwn(xpPerUnit, professionId) ? xpPerUnit[professionId] : 0;
          if (!isPosSafeInt(perUnit)) return fail('missing_xp_rule', { professionId });
          xpDelta = Math.min(effectiveQuantity * perUnit, maxXpPerReceipt);
        }
      }

      const prevEntry = existingSubject?.entries.get(professionId) ?? null;
      const nextXp = (prevEntry ? prevEntry.experience : 0) + xpDelta;
      if (!Number.isSafeInteger(nextXp)) return fail('xp_overflow');

      const subject = existingSubject ?? createEmptySubject(worldId, actorId, subjectKind, passportId);
      if (passportId !== null && subject.passportId === null) {
        subject.passportId = passportId;
      }
      if (!existingSubject) {
        subjects.set(subjectKey, subject);
      }

      let entry = prevEntry;
      if (!entry) {
        entry = {
          professionId,
          rank: 0,
          experience: 0,
          masteryFlags: [],
          qualified: false,
          canonical: true,
          sourceKind: 'production',
        };
        subject.entries.set(professionId, entry);
      } else {
        entry.sourceKind = combineSourceKind(entry.sourceKind, 'production');
      }

      if (xpDelta > 0) {
        entry.experience = nextXp;
        entry.rank = Math.max(entry.rank, computeLegacyRank(professionId, nextXp));
        entry.qualified = true;
        subject.revision += 1;
      }
      if (nextLegacyXp !== null) {
        subject.lastLegacyXpByProfession.set(professionId, nextLegacyXp);
      }

      const storedReceipt = deepFreeze({
        kind: 'completion',
        worldId,
        actorId,
        commandId,
        operation,
        domain: resolvedDomain,
        stationId,
        stationRevision: effectiveRevision,
        sourceId,
        professionId,
        xpDelta,
        producedQuantity,
        effectiveQuantity,
      });

      const dedupKey = tupleKey([
        worldId,
        'completion',
        actorId,
        sourceId,
        commandId,
        operation,
        stationId ?? '',
        effectiveRevision,
      ]);
      receiptsByDedupKey.set(dedupKey, storedReceipt);
      receiptsByCommandKey.set(commandKey, storedReceipt);
      receiptsBySourceKey.set(sourceKey, storedReceipt);
      if (stationId === null) {
        sourceHighRevisions.set(tupleKey([worldId, sourceId]), effectiveRevision);
      }

      const entryView = snapshotEntryView(entry);
      projectedEvent = deepFreeze({
        kind: 'completion',
        worldId,
        actorId,
        professionId,
        xpDelta,
        receipt: storedReceipt,
        entry: entryView,
      });

      outcome = deepFreeze({
        ok: true,
        idempotentReplay: false,
        receipt: storedReceipt,
        professionId,
        domain: resolvedDomain,
        xpDelta,
        recordedXpDelta: xpDelta,
        producedQuantity,
        effectiveQuantity,
        entry: entryView,
        autoActivated: false,
      });
    } finally {
      busy = false;
    }

    if (projectedEvent) {
      enqueueOrPublish(projectedEvent);
    }
    return outcome;
  }

  function recordReward(receipt) {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call_rejected');
    if (isThenable(receipt)) return fail('invalid_receipt');

    const check = readPlainRecord(receipt, 'invalid_receipt', {
      allowedKeys: REWARD_KEYS,
      forbiddenKeys: FORBIDDEN_CALLER_FIELDS,
    });
    if (!check.ok) return check;
    const raw = check.value;

    const wRes = resolveWorldIdField(raw.worldId);
    if (!wRes.ok) return wRes;
    const worldId = wRes.worldId;

    if (!isValidTypedId(raw.actorId, 'actor')) return fail('invalid_actor_id');
    const actorId = raw.actorId;
    if (!isValidTypedId(raw.passportId, 'passport')) return fail('invalid_passport_id');
    const passportId = raw.passportId;

    const hasReceiptId = raw.receiptId !== undefined && raw.receiptId !== null;
    const hasClaimKey = raw.claimKey !== undefined && raw.claimKey !== null;
    const hasTxId = raw.transactionId !== undefined && raw.transactionId !== null;
    if (!hasReceiptId && !hasClaimKey && !hasTxId) {
      return fail('missing_reward_receipt_id');
    }
    if (hasReceiptId && !isExactString(raw.receiptId, MAX_SOURCE_ID_LENGTH)) {
      return fail('invalid_receipt_id');
    }
    if (hasClaimKey && !isExactString(raw.claimKey, MAX_SOURCE_ID_LENGTH)) {
      return fail('invalid_claim_key');
    }
    if (hasTxId && !isExactString(raw.transactionId, MAX_SOURCE_ID_LENGTH)) {
      return fail('invalid_transaction_id');
    }

    let subjectKind = 'player';
    if (raw.subjectKind !== undefined) {
      if (!VALID_SUBJECT_KINDS.has(raw.subjectKind)) return fail('invalid_subject_kind');
      subjectKind = raw.subjectKind;
    }
    if (subjectKind === 'resident') {
      return fail('resident_cannot_have_passport');
    }

    const subjectKey = tupleKey([worldId, actorId]);
    const existingSubject = subjects.get(subjectKey) ?? null;
    if (existingSubject) {
      if (existingSubject.subjectKind !== subjectKind) return fail('subject_kind_mismatch');
      if (existingSubject.passportId !== null && existingSubject.passportId !== passportId) {
        return fail('passport_mismatch');
      }
    }

    const lookupKeys = [];
    if (hasReceiptId) lookupKeys.push(tupleKey([worldId, 'rew_id', raw.receiptId]));
    if (hasClaimKey) lookupKeys.push(tupleKey([worldId, 'rew_claim', raw.claimKey]));
    if (hasTxId) lookupKeys.push(tupleKey([worldId, 'rew_tx', raw.transactionId]));

    let matchedPrev = null;
    for (let i = 0; i < lookupKeys.length; i += 1) {
      const hit = receiptsByRewardLookupKey.get(lookupKeys[i]) ?? null;
      if (hit) {
        if (matchedPrev && matchedPrev.receiptId !== hit.receiptId) {
          return fail('command_conflict', { mismatch: 'receiptId' });
        }
        matchedPrev = hit;
      }
    }
    if (matchedPrev) {
      if (matchedPrev.actorId !== actorId) return fail('command_conflict', { mismatch: 'actorId' });
      if (matchedPrev.passportId !== passportId) {
        return fail('command_conflict', { mismatch: 'passportId' });
      }
      if (hasReceiptId && matchedPrev.receiptId !== raw.receiptId) {
        return fail('command_conflict', { mismatch: 'receiptId' });
      }
      if (hasClaimKey && matchedPrev.claimKey !== raw.claimKey) {
        return fail('command_conflict', { mismatch: 'claimKey' });
      }
      if (hasTxId && matchedPrev.transactionId !== raw.transactionId) {
        return fail('command_conflict', { mismatch: 'transactionId' });
      }
      const entry =
        matchedPrev.professionKey && existingSubject
          ? existingSubject.entries.get(matchedPrev.professionKey) ?? null
          : null;
      return deepFreeze({
        ok: true,
        idempotentReplay: true,
        applied: false,
        receipt: matchedPrev,
        professionKey: matchedPrev.professionKey,
        canonicalProfessionId: matchedPrev.canonicalProfessionId,
        resolutionKind: matchedPrev.resolutionKind,
        unlocksQualification: matchedPrev.unlocksQualification,
        autoActivated: false,
        entry: entry ? snapshotEntryView(entry) : null,
        recipeIds: existingSubject ? existingSubject.recipeIds.slice() : [],
      });
    }

    if (receiptsByDedupKey.size >= maxReceipts) {
      return fail('receipt_capacity_exceeded', { maxReceipts });
    }

    const queryObj = deepFreeze({
      ...(hasReceiptId ? { receiptId: raw.receiptId } : {}),
      ...(hasClaimKey ? { claimKey: raw.claimKey } : {}),
      ...(hasTxId ? { transactionId: raw.transactionId } : {}),
      includeStaged: true,
    });

    let projectedEvent = null;
    let outcome = null;
    busy = true;
    try {
      let rawEvidence;
      if (rewardGrantService) {
        try {
          rawEvidence = rewardGrantService.getAuthoritativeReceipt(queryObj);
        } catch {
          return fail('producer_read_failed', { retryable: true });
        }
      } else if (readRewardReceipt) {
        try {
          rawEvidence = readRewardReceipt(
            deepFreeze({ worldId, actorId, passportId, ...queryObj })
          );
        } catch {
          return fail('producer_read_failed', { retryable: true });
        }
      } else {
        return fail('missing_trusted_producer');
      }

      if (isThenable(rawEvidence)) return fail('async_producer_not_supported');
      if (rawEvidence === null || rawEvidence === undefined) return fail('receipt_not_found');
      const evCheck = readPlainRecord(rawEvidence, 'invalid_evidence');
      if (!evCheck.ok) return fail('invalid_evidence');
      const evidence = evCheck.value;

      if (evidence.staged === true || evidence.committed === false) {
        return fail('receipt_not_committed');
      }
      if (evidence.worldId !== worldId) return fail('world_mismatch');
      if (evidence.recipientPassportId !== passportId) return fail('passport_mismatch');
      if (evidence.category !== 'skill_art') return fail('unsupported_reward_category');

      const evReceiptId = isExactString(evidence.receiptId, MAX_SOURCE_ID_LENGTH)
        ? evidence.receiptId
        : null;
      const evClaimKey = isExactString(evidence.claimKey, MAX_SOURCE_ID_LENGTH)
        ? evidence.claimKey
        : null;
      const evTxId = isExactString(evidence.transactionId, MAX_SOURCE_ID_LENGTH)
        ? evidence.transactionId
        : null;
      const rewardDefinitionId = isExactString(evidence.rewardDefinitionId)
        ? evidence.rewardDefinitionId
        : null;
      if (!evReceiptId || !evClaimKey || !evTxId || !rewardDefinitionId) {
        return fail('invalid_evidence');
      }

      const fullLookupKeys = [
        tupleKey([worldId, 'rew_id', evReceiptId]),
        tupleKey([worldId, 'rew_claim', evClaimKey]),
        tupleKey([worldId, 'rew_tx', evTxId]),
      ];
      for (let i = 0; i < fullLookupKeys.length; i += 1) {
        const hit = receiptsByRewardLookupKey.get(fullLookupKeys[i]) ?? null;
        if (hit) {
          if (hit.actorId !== actorId || hit.passportId !== passportId) {
            return fail('command_conflict', { mismatch: 'actorId' });
          }
          const entry =
            hit.professionKey && existingSubject
              ? existingSubject.entries.get(hit.professionKey) ?? null
              : null;
          return deepFreeze({
            ok: true,
            idempotentReplay: true,
            applied: false,
            receipt: hit,
            professionKey: hit.professionKey,
            canonicalProfessionId: hit.canonicalProfessionId,
            resolutionKind: hit.resolutionKind,
            unlocksQualification: hit.unlocksQualification,
            autoActivated: false,
            entry: entry ? snapshotEntryView(entry) : null,
            recipeIds: existingSubject ? existingSubject.recipeIds.slice() : [],
          });
        }
      }

      const skillArtRaw = evidence.skillArt;
      const skillCheck = readPlainRecord(skillArtRaw, 'invalid_skill_art_evidence');
      if (!skillCheck.ok) return fail('invalid_skill_art_evidence');
      const skillArt = skillCheck.value;
      const skillId = isExactString(skillArt.skillId) ? skillArt.skillId : null;
      if (!skillId) return fail('invalid_skill_art_evidence');

      const rawProfId =
        skillArt.rawProfessionId !== undefined && skillArt.rawProfessionId !== null
          ? skillArt.rawProfessionId
          : skillArt.professionKey !== undefined && skillArt.professionKey !== null
            ? skillArt.professionKey
            : null;
      let professionKey = null;
      let canonicalProfessionId = null;
      let resolutionKind = null;
      let unlocksQualification = false;

      if (rawProfId !== null) {
        if (!isExactString(rawProfId)) return fail('invalid_profession_id');
        const catWrap = safeResolveCatalog(catalog, { source: 'reward_catalog', id: rawProfId });
        if (!catWrap.ok) return catWrap;
        const catRes = catWrap.value;
        if (catRes.ok === true && catRes.kind === 'exact' && isExactString(catRes.professionId)) {
          professionKey = catRes.professionId;
          canonicalProfessionId = catRes.professionId;
          resolutionKind = 'exact';
          unlocksQualification = Boolean(
            isStrictPlainObject(catRes.qualification) &&
              catRes.qualification.unlocksQualification === true
          );
        } else if (catRes.ok === true && catRes.kind === 'legacy_only') {
          const preserved =
            isStrictPlainObject(catRes.qualification) &&
            isExactString(catRes.qualification.preservedKey)
              ? catRes.qualification.preservedKey
              : rawProfId;
          professionKey = preserved;
          canonicalProfessionId = null;
          resolutionKind = 'legacy_only';
          unlocksQualification = false;
        } else {
          professionKey = rawProfId;
          canonicalProfessionId = null;
          resolutionKind =
            catRes.ok === true && isExactString(catRes.kind) ? catRes.kind : 'unmapped';
          unlocksQualification = false;
        }
      }

      const masteryFlags =
        skillArt.masteryFlags !== undefined
          ? readSafeStringArray(skillArt.masteryFlags, MAX_FLAGS_PER_ENTRY, MAX_ID_LENGTH, {
              allowDuplicates: true,
            })
          : [skillId];
      if (!masteryFlags) return fail('invalid_skill_art_evidence');
      appendUnique(masteryFlags, skillId);

      const recipeAdditions =
        skillArt.recipeIds !== undefined
          ? readSafeStringArray(skillArt.recipeIds, MAX_RECIPES_PER_SUBJECT, MAX_ID_LENGTH, {
              allowDuplicates: true,
            })
          : [];
      if (!recipeAdditions) return fail('invalid_skill_art_evidence');

      const subject = existingSubject ?? createEmptySubject(worldId, actorId, 'player', passportId);
      if (subject.passportId === null) subject.passportId = passportId;
      if (!existingSubject) {
        subjects.set(subjectKey, subject);
      }

      let mutated = false;
      for (let i = 0; i < recipeAdditions.length; i += 1) {
        if (appendUnique(subject.recipeIds, recipeAdditions[i])) {
          mutated = true;
        }
      }

      let entry = null;
      if (professionKey !== null) {
        entry = subject.entries.get(professionKey) ?? null;
        if (
          !entry &&
          resolutionKind === 'exact' &&
          rawProfId !== professionKey &&
          subject.entries.has(rawProfId)
        ) {
          const aliasEntry = subject.entries.get(rawProfId);
          subject.entries.delete(rawProfId);
          aliasEntry.professionId = professionKey;
          aliasEntry.canonical = true;
          entry = aliasEntry;
          subject.entries.set(professionKey, entry);
          mutated = true;
        }
        if (!entry) {
          entry = {
            professionId: professionKey,
            rank: 1,
            experience: 0,
            masteryFlags: [],
            qualified: unlocksQualification,
            canonical: resolutionKind === 'exact',
            sourceKind: 'reward',
          };
          subject.entries.set(professionKey, entry);
          mutated = true;
        } else {
          const nextKind = combineSourceKind(entry.sourceKind, 'reward');
          if (entry.sourceKind !== nextKind) entry.sourceKind = nextKind;
          if (unlocksQualification && !entry.qualified) {
            entry.qualified = true;
            mutated = true;
          }
          if (resolutionKind === 'exact' && rawProfId !== professionKey && subject.entries.has(rawProfId)) {
            const aliasEntry = subject.entries.get(rawProfId);
            subject.entries.delete(rawProfId);
            entry.rank = Math.max(entry.rank, aliasEntry.rank);
            entry.experience = Math.max(entry.experience, aliasEntry.experience);
            entry.qualified = entry.qualified || aliasEntry.qualified;
            for (let i = 0; i < aliasEntry.masteryFlags.length; i += 1) {
              appendUnique(entry.masteryFlags, aliasEntry.masteryFlags[i]);
            }
            mutated = true;
          }
        }
        for (let i = 0; i < masteryFlags.length; i += 1) {
          if (appendUnique(entry.masteryFlags, masteryFlags[i])) {
            mutated = true;
          }
        }
      }

      if (mutated) {
        subject.revision += 1;
      }

      const storedReceipt = deepFreeze({
        kind: 'reward',
        worldId,
        actorId,
        passportId,
        receiptId: evReceiptId,
        claimKey: evClaimKey,
        transactionId: evTxId,
        rewardDefinitionId,
        professionKey,
        canonicalProfessionId,
        resolutionKind,
        skillId,
        unlocksQualification,
      });

      const dedupKey = tupleKey([worldId, 'reward', evReceiptId]);
      receiptsByDedupKey.set(dedupKey, storedReceipt);
      for (let i = 0; i < fullLookupKeys.length; i += 1) {
        receiptsByRewardLookupKey.set(fullLookupKeys[i], storedReceipt);
      }

      const entryView = entry ? snapshotEntryView(entry) : null;
      projectedEvent = deepFreeze({
        kind: 'reward',
        worldId,
        actorId,
        professionKey,
        canonicalProfessionId,
        receipt: storedReceipt,
        entry: entryView,
      });

      outcome = deepFreeze({
        ok: true,
        idempotentReplay: false,
        applied: mutated,
        receipt: storedReceipt,
        professionKey,
        canonicalProfessionId,
        resolutionKind,
        unlocksQualification,
        autoActivated: false,
        entry: entryView,
        recipeIds: subject.recipeIds.slice(),
      });
    } finally {
      busy = false;
    }

    if (projectedEvent) {
      enqueueOrPublish(projectedEvent);
    }
    return outcome;
  }

  function registerLegacyBaseline(input) {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call_rejected');
    if (isThenable(input)) return fail('invalid_baseline');

    const check = readPlainRecord(input, 'invalid_baseline', { allowedKeys: BASELINE_KEYS });
    if (!check.ok) return check;
    const raw = check.value;

    const wRes = resolveWorldIdField(raw.worldId);
    if (!wRes.ok) return wRes;
    const worldId = wRes.worldId;

    if (!isValidTypedId(raw.actorId, 'actor')) return fail('invalid_actor_id');
    const actorId = raw.actorId;

    let subjectKind = 'player';
    if (raw.subjectKind !== undefined) {
      if (!VALID_SUBJECT_KINDS.has(raw.subjectKind)) return fail('invalid_subject_kind');
      subjectKind = raw.subjectKind;
    }

    let passportId = null;
    if (raw.passportId !== undefined && raw.passportId !== null) {
      if (!isValidTypedId(raw.passportId, 'passport')) return fail('invalid_passport_id');
      passportId = raw.passportId;
    }
    if (subjectKind === 'resident' && passportId !== null) {
      return fail('resident_cannot_have_passport');
    }

    let ownerId = null;
    if (raw.ownerId !== undefined && raw.ownerId !== null) {
      if (!isExactString(raw.ownerId) || raw.ownerId === 'unknown') {
        return fail('invalid_legacy_owner');
      }
      ownerId = raw.ownerId;
    }
    if (ownerId === null && passportId === null) {
      return fail('missing_legacy_ownership');
    }
    const effectiveOwner = ownerId ?? passportId;
    if (ownerId !== null && ownerId !== actorId && ownerId !== passportId) {
      return fail('legacy_owner_mismatch');
    }

    if (!isExactString(raw.professionId)) return fail('invalid_profession_id');
    const professionId = raw.professionId;
    const profDef = safeGetProfession(catalog, professionId);
    if (!profDef || profDef.hasLiveProgress !== true) {
      return fail('profession_not_wired_for_legacy_migration', { professionId });
    }

    if (!isNonNegSafeInt(raw.xp)) return fail('invalid_legacy_xp');
    const xp = raw.xp;
    const rank = computeLegacyRank(professionId, xp);
    if (raw.level !== undefined && raw.level !== null) {
      if (!isPosSafeInt(raw.level) || raw.level !== rank) {
        return fail('legacy_level_mismatch', { expectedRank: rank });
      }
    }

    const source =
      raw.source !== undefined && raw.source !== null
        ? isExactString(raw.source)
          ? raw.source
          : null
        : 'legacy_migration';
    if (source === null) return fail('invalid_source');

    const subjectKey = tupleKey([worldId, actorId]);
    const existingSubject = subjects.get(subjectKey) ?? null;
    if (existingSubject) {
      if (existingSubject.subjectKind !== subjectKind) return fail('subject_kind_mismatch');
      if (
        passportId !== null &&
        existingSubject.passportId !== null &&
        existingSubject.passportId !== passportId
      ) {
        return fail('passport_mismatch');
      }
    }

    const baseKey = tupleKey([worldId, actorId, professionId]);
    if (legacyBaselines.has(baseKey)) {
      const prev = legacyBaselines.get(baseKey);
      if (
        prev.ownerId === effectiveOwner &&
        prev.passportId === passportId &&
        prev.xp === xp &&
        prev.source === source
      ) {
        const entry = existingSubject?.entries.get(professionId) ?? null;
        return deepFreeze({
          ok: true,
          idempotentReplay: true,
          baseline: prev,
          entry: entry ? snapshotEntryView(entry) : null,
        });
      }
      return fail('legacy_baseline_already_registered', { existingBaseline: prev });
    }

    const subject = existingSubject ?? createEmptySubject(worldId, actorId, subjectKind, passportId);
    if (passportId !== null && subject.passportId === null) {
      subject.passportId = passportId;
    }
    if (!existingSubject) {
      subjects.set(subjectKey, subject);
    }

    let entry = subject.entries.get(professionId) ?? null;
    let mutated = false;
    if (!entry) {
      entry = {
        professionId,
        rank: xp > 0 ? rank : 1,
        experience: xp,
        masteryFlags: [],
        qualified: xp > 0,
        canonical: true,
        sourceKind: 'legacy_baseline',
      };
      subject.entries.set(professionId, entry);
      mutated = xp > 0;
    } else {
      entry.sourceKind = combineSourceKind(entry.sourceKind, 'legacy_baseline');
      if (xp > entry.experience) {
        entry.experience = xp;
        entry.rank = Math.max(entry.rank, rank);
        entry.qualified = true;
        mutated = true;
      } else if (entry.rank === 0 && rank >= 1) {
        entry.rank = rank;
      }
    }

    const prevLegacy = subject.lastLegacyXpByProfession.get(professionId) ?? 0;
    subject.lastLegacyXpByProfession.set(professionId, Math.max(prevLegacy, xp));
    if (mutated) {
      subject.revision += 1;
    }

    const baseline = cloneBaseline({
      worldId,
      actorId,
      ownerId: effectiveOwner,
      passportId,
      professionId,
      xp,
      rank,
      source,
    });
    legacyBaselines.set(baseKey, baseline);

    const entryView = snapshotEntryView(entry);
    enqueueOrPublish(
      deepFreeze({
        kind: 'legacy_baseline',
        worldId,
        actorId,
        professionId,
        baseline,
        entry: entryView,
      })
    );

    return deepFreeze({
      ok: true,
      idempotentReplay: false,
      baseline,
      entry: entryView,
    });
  }

  function setActiveProfession(input) {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call_rejected');
    if (isThenable(input)) return fail('invalid_input');

    const check = readPlainRecord(input, 'invalid_input', { allowedKeys: SET_ACTIVE_KEYS });
    if (!check.ok) return check;
    const raw = check.value;

    const wRes = resolveWorldIdField(raw.worldId);
    if (!wRes.ok) return wRes;
    const worldId = wRes.worldId;

    if (!isValidTypedId(raw.actorId, 'actor')) return fail('invalid_actor_id');
    const actorId = raw.actorId;

    if (!hasOwn(raw, 'professionId') || raw.professionId === undefined) {
      return fail('missing_profession_id');
    }
    const nextProfId = raw.professionId;
    if (nextProfId !== null && !isExactString(nextProfId)) {
      return fail('invalid_profession_id');
    }

    const subjectKey = tupleKey([worldId, actorId]);
    const existingSubject = subjects.get(subjectKey) ?? null;
    const currentRevision = existingSubject ? existingSubject.revision : 0;
    if (raw.expectedRevision !== undefined) {
      if (!isNonNegSafeInt(raw.expectedRevision)) return fail('invalid_expected_revision');
      if (raw.expectedRevision !== currentRevision) {
        return fail('revision_conflict', { currentRevision });
      }
    }

    if (nextProfId !== null) {
      const profDef = safeGetProfession(catalog, nextProfId);
      if (!profDef || profDef.activatable !== true) {
        return fail('profession_not_activatable', { professionId: nextProfId });
      }
      const entry = existingSubject?.entries.get(nextProfId) ?? null;
      if (!entry || entry.qualified !== true) {
        return fail('profession_not_qualified', { professionId: nextProfId });
      }
    }

    const previousProfessionId = existingSubject ? existingSubject.activeProfessionId : null;
    if (previousProfessionId === nextProfId) {
      return deepFreeze({
        ok: true,
        changed: false,
        activeProfessionId: nextProfId,
        previousProfessionId,
        revision: currentRevision,
      });
    }

    const subject = existingSubject ?? createEmptySubject(worldId, actorId, 'player', null);
    if (!existingSubject) {
      subjects.set(subjectKey, subject);
    }
    subject.activeProfessionId = nextProfId;
    subject.revision += 1;

    enqueueOrPublish(
      deepFreeze({
        kind: 'active_changed',
        worldId,
        actorId,
        activeProfessionId: nextProfId,
        previousProfessionId,
        revision: subject.revision,
      })
    );

    return deepFreeze({
      ok: true,
      changed: true,
      activeProfessionId: nextProfId,
      previousProfessionId,
      revision: subject.revision,
    });
  }

  function acknowledgeSync(input) {
    if (disposed) return fail('disposed');
    if (busy) return fail('reentrant_call_rejected');
    if (isThenable(input)) return fail('invalid_input');

    const check = readPlainRecord(input, 'invalid_input', { allowedKeys: ACK_SYNC_KEYS });
    if (!check.ok) return check;
    const raw = check.value;

    const wRes = resolveWorldIdField(raw.worldId);
    if (!wRes.ok) return wRes;
    const worldId = wRes.worldId;

    if (!isValidTypedId(raw.actorId, 'actor')) return fail('invalid_actor_id');
    if (!isNonNegSafeInt(raw.revision)) return fail('invalid_revision');

    const subject = subjects.get(tupleKey([worldId, raw.actorId])) ?? null;
    if (!subject) return fail('subject_not_found');
    if (subject.subjectKind === 'resident') return fail('resident_cannot_write_passport');
    if (raw.passportId !== undefined) {
      if (!isValidTypedId(raw.passportId, 'passport')) return fail('invalid_passport_id');
      if (subject.passportId !== null && subject.passportId !== raw.passportId) {
        return fail('passport_mismatch');
      }
      if (subject.passportId === null) {
        subject.passportId = raw.passportId;
      }
    }
    if (raw.revision > subject.revision) {
      return fail('future_revision', { currentRevision: subject.revision });
    }
    const applied = raw.revision > subject.syncedRevision;
    if (applied) {
      subject.syncedRevision = raw.revision;
    }
    return deepFreeze({
      ok: true,
      applied,
      syncedRevision: subject.syncedRevision,
      revision: subject.revision,
      pendingSync: {
        hasPending: subject.revision > subject.syncedRevision,
        revision: subject.revision,
        syncedRevision: subject.syncedRevision,
      },
    });
  }

  function resolveCanonicalMergeKey(rawProfessionId) {
    const catWrap = safeResolveCatalog(catalog, { source: 'reward_catalog', id: rawProfessionId });
    if (
      catWrap.ok &&
      catWrap.value.ok === true &&
      catWrap.value.kind === 'exact' &&
      isExactString(catWrap.value.professionId)
    ) {
      return catWrap.value.professionId;
    }
    return rawProfessionId;
  }

  function mergeForPassport(existingEntries, subject) {
    if (!isDensePlainArray(existingEntries) || existingEntries.length > MAX_ENTRIES_PER_SUBJECT) {
      return fail('invalid_existing_entries');
    }
    const parsed = parseSubjectRef(subject);
    if (!parsed.ok) return parsed;
    const rec = subjects.get(tupleKey([parsed.worldId, parsed.actorId])) ?? null;
    if (rec && rec.subjectKind === 'resident') {
      return fail('resident_cannot_write_passport');
    }
    if (
      rec &&
      parsed.passportId !== undefined &&
      parsed.passportId !== null &&
      rec.passportId !== null &&
      rec.passportId !== parsed.passportId
    ) {
      return fail('passport_mismatch');
    }

    const order = [];
    const byKey = new Map();
    const cleanedExisting = [];

    for (let i = 0; i < existingEntries.length; i += 1) {
      const eCheck = readPlainRecord(existingEntries[i], 'invalid_existing_entry', {
        allowedKeys: PASSPORT_ENTRY_KEYS,
      });
      if (!eCheck.ok) return fail(eCheck.reason, { path: `existingEntries[${i}]` });
      const raw = eCheck.value;
      if (!isExactString(raw.professionId)) {
        return fail('invalid_profession_id', { path: `existingEntries[${i}].professionId` });
      }
      if (!isNonNegSafeInt(raw.rank)) {
        return fail('invalid_rank', { path: `existingEntries[${i}].rank` });
      }
      if (typeof raw.experience !== 'number' || !Number.isFinite(raw.experience) || raw.experience < 0) {
        return fail('invalid_experience', { path: `existingEntries[${i}].experience` });
      }
      const hadFlags = hasOwn(raw, 'masteryFlags') && raw.masteryFlags !== undefined;
      const flags = hadFlags
        ? readSafeStringArray(raw.masteryFlags, MAX_FLAGS_PER_ENTRY, MAX_ID_LENGTH, {
            allowDuplicates: true,
          })
        : [];
      if (!flags) {
        return fail('invalid_mastery_flags', { path: `existingEntries[${i}].masteryFlags` });
      }
      cleanedExisting.push({
        professionId: raw.professionId,
        rank: raw.rank,
        experience: raw.experience,
        ...(hadFlags ? { masteryFlags: raw.masteryFlags.slice() } : {}),
      });

      const key = resolveCanonicalMergeKey(raw.professionId);
      if (!byKey.has(key)) {
        order.push(key);
        byKey.set(key, {
          professionId: key,
          rank: raw.rank,
          experience: raw.experience,
          masteryFlags: flags.slice(),
          hadMasteryFlags: hadFlags,
        });
      } else {
        const cur = byKey.get(key);
        cur.rank = Math.max(cur.rank, raw.rank);
        cur.experience = Math.max(cur.experience, raw.experience);
        cur.hadMasteryFlags = cur.hadMasteryFlags || hadFlags;
        for (let j = 0; j < flags.length; j += 1) {
          appendUnique(cur.masteryFlags, flags[j]);
        }
      }
    }

    if (rec) {
      const addedKeys = [];
      const sortedTarget = Array.from(rec.entries.values()).sort((a, b) =>
        compareCodePoint(a.professionId, b.professionId)
      );
      for (let i = 0; i < sortedTarget.length; i += 1) {
        const target = sortedTarget[i];
        const key = target.professionId;
        if (!byKey.has(key)) {
          addedKeys.push(key);
          byKey.set(key, {
            professionId: key,
            rank: target.rank,
            experience: target.experience,
            masteryFlags: target.masteryFlags.slice(),
            hadMasteryFlags: target.masteryFlags.length > 0,
          });
        } else {
          const cur = byKey.get(key);
          cur.rank = Math.max(cur.rank, target.rank);
          cur.experience = Math.max(cur.experience, target.experience);
          if (target.masteryFlags.length > 0) cur.hadMasteryFlags = true;
          for (let j = 0; j < target.masteryFlags.length; j += 1) {
            appendUnique(cur.masteryFlags, target.masteryFlags[j]);
          }
        }
      }
      for (let i = 0; i < addedKeys.length; i += 1) {
        order.push(addedKeys[i]);
      }
    }

    const merged = order.map((key) => {
      const item = byKey.get(key);
      return formatPassportEntry(item, item.hadMasteryFlags);
    });
    const changed = !samePassportEntries(cleanedExisting, merged);
    return deepFreeze({
      ok: true,
      entries: merged,
      changed,
    });
  }

  function getReceipt(query) {
    const check = readPlainRecord(query, 'invalid_query', { allowedKeys: RECEIPT_LOOKUP_KEYS });
    if (!check.ok) return null;
    const raw = check.value;
    const wRes = resolveWorldIdField(raw.worldId);
    if (!wRes.ok) return null;
    const worldId = wRes.worldId;
    if (isExactString(raw.commandId)) {
      return receiptsByCommandKey.get(tupleKey([worldId, 'cmd', raw.commandId])) ?? null;
    }
    if (isExactString(raw.receiptId, MAX_SOURCE_ID_LENGTH)) {
      return receiptsByRewardLookupKey.get(tupleKey([worldId, 'rew_id', raw.receiptId])) ?? null;
    }
    if (isExactString(raw.claimKey, MAX_SOURCE_ID_LENGTH)) {
      return receiptsByRewardLookupKey.get(tupleKey([worldId, 'rew_claim', raw.claimKey])) ?? null;
    }
    if (isExactString(raw.transactionId, MAX_SOURCE_ID_LENGTH)) {
      return receiptsByRewardLookupKey.get(tupleKey([worldId, 'rew_tx', raw.transactionId])) ?? null;
    }
    return null;
  }

  function createSavepoint(spOptions = {}) {
    const opts = isStrictPlainObject(spOptions) ? spOptions : {};
    const deferPublish = opts.deferPublish === true;
    const outer = deferredPublishStack.length > 0 ? deferredPublishStack[0] : null;
    let deferFrame = null;
    if (deferPublish) {
      deferFrame = {
        entries: [],
        sink: outer ? outer.sink : (Array.isArray(opts.sink) ? opts.sink : null),
        nextOrder: outer && outer.nextOrder
          ? outer.nextOrder
          : (typeof opts.nextOrder === 'function' ? opts.nextOrder : null),
        onError: outer && outer.onError
          ? outer.onError
          : (typeof opts.onError === 'function' ? opts.onError : null),
        released: false,
      };
      deferredPublishStack.push(deferFrame);
    }
    const savepoint = {
      owner: ownerToken,
      state: makeStateCopy(),
      released: false,
      committed: false,
      ...(deferFrame ? { deferFrame } : {}),
    };
    activeSavepoints.push(savepoint);
    return savepoint;
  }

  function rollbackToSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object' || savepoint.owner !== ownerToken || savepoint.committed) {
      return;
    }
    if (!savepoint.released) {
      const idx = activeSavepoints.indexOf(savepoint);
      if (idx >= 0) {
        const removed = activeSavepoints.splice(idx);
        for (let i = 0; i < removed.length; i += 1) {
          removed[i].released = true;
        }
      } else {
        savepoint.released = true;
      }
    }
    if (savepoint.deferFrame) {
      discardDeferredFrame(savepoint.deferFrame);
    }
    applyStateCopy(savepoint.state);
  }

  function commitSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object' || savepoint.owner !== ownerToken || savepoint.released) {
      return;
    }
    savepoint.released = true;
    savepoint.committed = true;
    const idx = activeSavepoints.indexOf(savepoint);
    if (idx >= 0) {
      activeSavepoints.splice(idx, 1);
    }
    if (savepoint.deferFrame) {
      commitDeferredFrame(savepoint.deferFrame);
    }
  }

  function hasDelta() {
    return (
      subjects.size > 0 ||
      receiptsByDedupKey.size > 0 ||
      legacyBaselines.size > 0 ||
      compactedFloors.size > 0
    );
  }

  function serialize() {
    const sortedSubjects = Array.from(subjects.values())
      .sort((a, b) => compareTuples([a.worldId, a.actorId], [b.worldId, b.actorId]))
      .map((s) => {
        const entries = Array.from(s.entries.values())
          .sort((a, b) => compareCodePoint(a.professionId, b.professionId))
          .map((e) => ({
            professionId: e.professionId,
            rank: e.rank,
            experience: e.experience,
            masteryFlags: e.masteryFlags.slice(),
            qualified: e.qualified,
            canonical: e.canonical,
            sourceKind: e.sourceKind,
          }));
        const lastLegacyXpByProfession = {};
        for (const profId of Array.from(s.lastLegacyXpByProfession.keys()).sort(compareCodePoint)) {
          lastLegacyXpByProfession[profId] = s.lastLegacyXpByProfession.get(profId);
        }
        return {
          worldId: s.worldId,
          actorId: s.actorId,
          passportId: s.passportId,
          subjectKind: s.subjectKind,
          revision: s.revision,
          syncedRevision: s.syncedRevision,
          activeProfessionId: s.activeProfessionId,
          recipeIds: s.recipeIds.slice(),
          entries,
          lastLegacyXpByProfession,
        };
      });

    const sortedBaselines = Array.from(legacyBaselines.values())
      .sort((a, b) =>
        compareTuples([a.worldId, a.actorId, a.professionId], [b.worldId, b.actorId, b.professionId])
      )
      .map((b) => ({
        worldId: b.worldId,
        actorId: b.actorId,
        ownerId: b.ownerId,
        passportId: b.passportId,
        professionId: b.professionId,
        xp: b.xp,
        rank: b.rank,
        source: b.source,
      }));

    const receiptOrderKey = (r) =>
      r.kind === 'completion'
        ? [r.worldId, 'completion', r.commandId, r.actorId, r.sourceId]
        : [r.worldId, 'reward', r.receiptId, r.actorId, r.claimKey];
    const sortedReceipts = Array.from(receiptsByDedupKey.values())
      .sort((a, b) => compareTuples(receiptOrderKey(a), receiptOrderKey(b)))
      .map((r) => ({ ...r }));

    const sortedFloors = [];
    for (const [k, floorRevision] of compactedFloors.entries()) {
      const [worldId, scope, key] = JSON.parse(k);
      sortedFloors.push({ worldId, scope, key, floorRevision });
    }
    sortedFloors.sort((a, b) =>
      compareTuples([a.worldId, a.scope, a.key], [b.worldId, b.scope, b.key])
    );

    return {
      version: SCHEMA_VERSION,
      worldId: boundWorldId,
      professions: {
        subjects: sortedSubjects,
        legacyBaselines: sortedBaselines,
      },
      receipts: {
        entries: sortedReceipts,
        compactedFloors: sortedFloors,
      },
    };
  }

  function validateAndBuildState(snapshot, valOptions = {}) {
    if (isThenable(snapshot)) return fail('invalid_snapshot', { path: 'snapshot' });
    const optCheck = readPlainRecord(valOptions ?? {}, 'invalid_validate_options', {
      allowedKeys: VALIDATE_OPTIONS_KEYS,
    });
    if (!optCheck.ok) return fail(optCheck.reason, { path: 'options' });
    const expectedWorldId =
      optCheck.value.worldId !== undefined && optCheck.value.worldId !== null
        ? optCheck.value.worldId
        : boundWorldId;
    if (expectedWorldId !== null && !isValidTypedId(expectedWorldId, 'world')) {
      return fail('invalid_world_id', { path: 'options.worldId' });
    }
    const requireSorted = optCheck.value.requireSorted === true;

    const topCheck = readPlainRecord(snapshot, 'invalid_snapshot', {
      allowedKeys: SNAPSHOT_TOP_KEYS,
    });
    if (!topCheck.ok) {
      return fail(topCheck.reason, {
        path: topCheck.field ? `snapshot.${topCheck.field}` : 'snapshot',
      });
    }
    const top = topCheck.value;
    if (top.version !== SCHEMA_VERSION) {
      return fail('unsupported_version', { path: 'snapshot.version' });
    }
    let snapWorldId = null;
    if (top.worldId !== null && top.worldId !== undefined) {
      if (!isValidTypedId(top.worldId, 'world')) {
        return fail('invalid_world_id', { path: 'snapshot.worldId' });
      }
      snapWorldId = top.worldId;
    } else if (top.worldId === undefined) {
      return fail('missing_world_id', { path: 'snapshot.worldId' });
    }
    if (expectedWorldId !== null && snapWorldId !== null && snapWorldId !== expectedWorldId) {
      return fail('world_mismatch', { path: 'snapshot.worldId' });
    }
    if (expectedWorldId !== null && snapWorldId === null) {
      return fail('world_mismatch', { path: 'snapshot.worldId' });
    }

    const profsCheck = readPlainRecord(top.professions, 'invalid_professions', {
      allowedKeys: SNAPSHOT_PROFESSIONS_KEYS,
    });
    if (!profsCheck.ok) {
      return fail(profsCheck.reason, {
        path: profsCheck.field ? `snapshot.professions.${profsCheck.field}` : 'snapshot.professions',
      });
    }
    const rcptsCheck = readPlainRecord(top.receipts, 'invalid_receipts', {
      allowedKeys: SNAPSHOT_RECEIPTS_KEYS,
    });
    if (!rcptsCheck.ok) {
      return fail(rcptsCheck.reason, {
        path: rcptsCheck.field ? `snapshot.receipts.${rcptsCheck.field}` : 'snapshot.receipts',
      });
    }

    const rawSubjects = profsCheck.value.subjects;
    const rawBaselines = profsCheck.value.legacyBaselines;
    const rawReceipts = rcptsCheck.value.entries;
    const rawFloors = rcptsCheck.value.compactedFloors;
    if (!isDensePlainArray(rawSubjects) || rawSubjects.length > MAX_SUBJECTS) {
      return fail('invalid_subjects', { path: 'snapshot.professions.subjects' });
    }
    if (!isDensePlainArray(rawBaselines) || rawBaselines.length > MAX_SUBJECTS * 8) {
      return fail('invalid_legacy_baselines', { path: 'snapshot.professions.legacyBaselines' });
    }
    if (!isDensePlainArray(rawReceipts) || rawReceipts.length > maxReceipts) {
      return fail(
        Array.isArray(rawReceipts) && rawReceipts.length > maxReceipts
          ? 'receipt_capacity_exceeded'
          : 'invalid_receipt_entries',
        { path: 'snapshot.receipts.entries' }
      );
    }
    if (!isDensePlainArray(rawFloors) || rawFloors.length > MAX_COMPACTED_FLOORS) {
      return fail('invalid_compacted_floors', { path: 'snapshot.receipts.compactedFloors' });
    }

    const nextSubjects = new Map();
    const nextReceiptsByDedup = new Map();
    const nextReceiptsByCmd = new Map();
    const nextReceiptsBySource = new Map();
    const nextReceiptsByReward = new Map();
    const nextBaselines = new Map();
    const nextSourceHigh = new Map();
    const nextFloors = new Map();

    let prevSubTuple = null;
    for (let i = 0; i < rawSubjects.length; i += 1) {
      const sPath = `snapshot.professions.subjects[${i}]`;
      const sCheck = readPlainRecord(rawSubjects[i], 'invalid_subject', {
        allowedKeys: SNAPSHOT_SUBJECT_KEYS,
      });
      if (!sCheck.ok) return fail(sCheck.reason, { path: sCheck.field ? `${sPath}.${sCheck.field}` : sPath });
      const s = sCheck.value;
      if (!isValidTypedId(s.worldId, 'world')) return fail('invalid_world_id', { path: `${sPath}.worldId` });
      if (snapWorldId !== null && s.worldId !== snapWorldId) {
        return fail('world_mismatch', { path: `${sPath}.worldId` });
      }
      if (!isValidTypedId(s.actorId, 'actor')) return fail('invalid_actor_id', { path: `${sPath}.actorId` });
      const sKey = tupleKey([s.worldId, s.actorId]);
      if (nextSubjects.has(sKey)) return fail('duplicate_subject', { path: sPath });
      const subTuple = [s.worldId, s.actorId];
      if (requireSorted && prevSubTuple && compareTuples(prevSubTuple, subTuple) >= 0) {
        return fail('unsorted_subjects', { path: sPath });
      }
      prevSubTuple = subTuple;

      if (!VALID_SUBJECT_KINDS.has(s.subjectKind)) {
        return fail('invalid_subject_kind', { path: `${sPath}.subjectKind` });
      }
      if (s.passportId !== null && !isValidTypedId(s.passportId, 'passport')) {
        return fail('invalid_passport_id', { path: `${sPath}.passportId` });
      }
      if (s.subjectKind === 'resident' && s.passportId !== null) {
        return fail('resident_cannot_have_passport', { path: `${sPath}.passportId` });
      }
      if (!isNonNegSafeInt(s.revision)) return fail('invalid_revision', { path: `${sPath}.revision` });
      if (!isNonNegSafeInt(s.syncedRevision) || s.syncedRevision > s.revision) {
        return fail('invalid_synced_revision', { path: `${sPath}.syncedRevision` });
      }
      if (s.activeProfessionId !== null && !isExactString(s.activeProfessionId)) {
        return fail('invalid_active_profession', { path: `${sPath}.activeProfessionId` });
      }
      const recipeIds = readSafeStringArray(s.recipeIds, MAX_RECIPES_PER_SUBJECT);
      if (!recipeIds) return fail('invalid_recipe_ids', { path: `${sPath}.recipeIds` });
      if (!isDensePlainArray(s.entries) || s.entries.length > MAX_ENTRIES_PER_SUBJECT) {
        return fail('invalid_entries', { path: `${sPath}.entries` });
      }

      const entriesMap = new Map();
      let prevProfId = null;
      for (let j = 0; j < s.entries.length; j += 1) {
        const ePath = `${sPath}.entries[${j}]`;
        const eCheck = readPlainRecord(s.entries[j], 'invalid_entry', {
          allowedKeys: SNAPSHOT_ENTRY_KEYS,
        });
        if (!eCheck.ok) return fail(eCheck.reason, { path: eCheck.field ? `${ePath}.${eCheck.field}` : ePath });
        const e = eCheck.value;
        if (!isExactString(e.professionId)) return fail('invalid_profession_id', { path: `${ePath}.professionId` });
        if (entriesMap.has(e.professionId)) return fail('duplicate_entry', { path: ePath });
        if (requireSorted && prevProfId !== null && compareCodePoint(prevProfId, e.professionId) >= 0) {
          return fail('unsorted_entries', { path: ePath });
        }
        prevProfId = e.professionId;
        if (!isNonNegSafeInt(e.rank)) return fail('invalid_rank', { path: `${ePath}.rank` });
        if (!isNonNegSafeInt(e.experience)) return fail('invalid_experience', { path: `${ePath}.experience` });
        const flags = readSafeStringArray(e.masteryFlags, MAX_FLAGS_PER_ENTRY);
        if (!flags) return fail('invalid_mastery_flags', { path: `${ePath}.masteryFlags` });
        if (typeof e.qualified !== 'boolean') return fail('invalid_qualified', { path: `${ePath}.qualified` });
        if (typeof e.canonical !== 'boolean') return fail('invalid_canonical', { path: `${ePath}.canonical` });
        if (!VALID_ENTRY_SOURCE_KINDS.has(e.sourceKind)) {
          return fail('invalid_source_kind', { path: `${ePath}.sourceKind` });
        }
        const profDef = e.canonical ? safeGetProfession(catalog, e.professionId) : null;
        if (e.canonical && !profDef) {
          return fail('unknown_canonical_profession', { path: `${ePath}.professionId` });
        }
        if (profDef && profDef.hasLiveProgress === true && hasLiveRankFormula(e.professionId)) {
          if (!isValidLiveRank(e.professionId, e.experience, e.rank)) {
            return fail('forged_rank', { path: `${ePath}.rank` });
          }
        }
        if (profDef && profDef.hasLiveProgress !== true && e.experience > 0) {
          return fail('forged_experience', { path: `${ePath}.experience` });
        }
        entriesMap.set(e.professionId, {
          professionId: e.professionId,
          rank: e.rank,
          experience: e.experience,
          masteryFlags: flags,
          qualified: e.qualified,
          canonical: e.canonical,
          sourceKind: e.sourceKind,
        });
      }

      if (s.activeProfessionId !== null) {
        const activeDef = safeGetProfession(catalog, s.activeProfessionId);
        const activeEntry = entriesMap.get(s.activeProfessionId) ?? null;
        if (!activeDef || activeDef.activatable !== true || !activeEntry || activeEntry.qualified !== true) {
          return fail('forged_active_profession', { path: `${sPath}.activeProfessionId` });
        }
      }

      const legMapCheck = readPlainRecord(s.lastLegacyXpByProfession, 'invalid_legacy_xp_map', {
        maxKeys: 32,
      });
      if (!legMapCheck.ok) {
        return fail(legMapCheck.reason, { path: `${sPath}.lastLegacyXpByProfession` });
      }
      const lastLegacyMap = new Map();
      for (const [profId, xpVal] of Object.entries(legMapCheck.value)) {
        if (!isExactString(profId) || !isNonNegSafeInt(xpVal)) {
          return fail('invalid_legacy_xp_map', { path: `${sPath}.lastLegacyXpByProfession.${profId}` });
        }
        lastLegacyMap.set(profId, xpVal);
      }

      nextSubjects.set(sKey, {
        worldId: s.worldId,
        actorId: s.actorId,
        passportId: s.passportId,
        subjectKind: s.subjectKind,
        revision: s.revision,
        syncedRevision: s.syncedRevision,
        activeProfessionId: s.activeProfessionId,
        recipeIds,
        entries: entriesMap,
        lastLegacyXpByProfession: lastLegacyMap,
      });
    }

    for (let i = 0; i < rawBaselines.length; i += 1) {
      const bPath = `snapshot.professions.legacyBaselines[${i}]`;
      const bCheck = readPlainRecord(rawBaselines[i], 'invalid_legacy_baseline', {
        allowedKeys: SNAPSHOT_BASELINE_KEYS,
      });
      if (!bCheck.ok) return fail(bCheck.reason, { path: bCheck.field ? `${bPath}.${bCheck.field}` : bPath });
      const b = bCheck.value;
      if (!isValidTypedId(b.worldId, 'world')) return fail('invalid_world_id', { path: `${bPath}.worldId` });
      if (snapWorldId !== null && b.worldId !== snapWorldId) {
        return fail('world_mismatch', { path: `${bPath}.worldId` });
      }
      if (!isValidTypedId(b.actorId, 'actor')) return fail('invalid_actor_id', { path: `${bPath}.actorId` });
      if (!isExactString(b.ownerId) || b.ownerId === 'unknown') {
        return fail('missing_legacy_ownership', { path: `${bPath}.ownerId` });
      }
      if (b.passportId !== null && !isValidTypedId(b.passportId, 'passport')) {
        return fail('invalid_passport_id', { path: `${bPath}.passportId` });
      }
      if (!isExactString(b.professionId)) return fail('invalid_profession_id', { path: `${bPath}.professionId` });
      const profDef = safeGetProfession(catalog, b.professionId);
      if (!profDef || profDef.hasLiveProgress !== true) {
        return fail('profession_not_wired_for_legacy_migration', { path: `${bPath}.professionId` });
      }
      if (!isNonNegSafeInt(b.xp)) return fail('invalid_legacy_xp', { path: `${bPath}.xp` });
      const expectedRank = computeLegacyRank(b.professionId, b.xp);
      if (b.rank !== expectedRank) return fail('forged_rank', { path: `${bPath}.rank` });
      if (!isExactString(b.source)) return fail('invalid_source', { path: `${bPath}.source` });
      const bKey = tupleKey([b.worldId, b.actorId, b.professionId]);
      if (nextBaselines.has(bKey)) return fail('duplicate_legacy_baseline', { path: bPath });
      const sub = nextSubjects.get(tupleKey([b.worldId, b.actorId])) ?? null;
      const entry = sub?.entries.get(b.professionId) ?? null;
      if (!entry || entry.experience < b.xp) {
        return fail('baseline_subject_mismatch', { path: bPath });
      }
      nextBaselines.set(bKey, cloneBaseline(b));
    }

    for (let i = 0; i < rawReceipts.length; i += 1) {
      const rPath = `snapshot.receipts.entries[${i}]`;
      const probe = readPlainRecord(rawReceipts[i], 'invalid_receipt');
      if (!probe.ok) return fail(probe.reason, { path: probe.field ? `${rPath}.${probe.field}` : rPath });
      const kind = probe.value.kind;
      if (kind === 'completion') {
        const rCheck = readPlainRecord(rawReceipts[i], 'invalid_receipt', {
          allowedKeys: SNAPSHOT_COMPLETION_RECEIPT_KEYS,
        });
        if (!rCheck.ok) return fail(rCheck.reason, { path: rCheck.field ? `${rPath}.${rCheck.field}` : rPath });
        const r = rCheck.value;
        if (!isValidTypedId(r.worldId, 'world')) return fail('invalid_world_id', { path: `${rPath}.worldId` });
        if (snapWorldId !== null && r.worldId !== snapWorldId) {
          return fail('world_mismatch', { path: `${rPath}.worldId` });
        }
        if (!isValidTypedId(r.actorId, 'actor')) return fail('invalid_actor_id', { path: `${rPath}.actorId` });
        if (!isExactString(r.commandId)) return fail('invalid_command_id', { path: `${rPath}.commandId` });
        if (!isExactString(r.operation)) return fail('invalid_operation', { path: `${rPath}.operation` });
        if (!isExactString(r.domain)) return fail('invalid_domain', { path: `${rPath}.domain` });
        if (r.stationId !== null && !isExactString(r.stationId)) {
          return fail('invalid_station_id', { path: `${rPath}.stationId` });
        }
        if (!isPosSafeInt(r.stationRevision)) {
          return fail('invalid_station_revision', { path: `${rPath}.stationRevision` });
        }
        if (!isExactString(r.sourceId, MAX_SOURCE_ID_LENGTH)) {
          return fail('invalid_source_id', { path: `${rPath}.sourceId` });
        }
        if (!isExactString(r.professionId)) {
          return fail('invalid_profession_id', { path: `${rPath}.professionId` });
        }
        const profDef = safeGetProfession(catalog, r.professionId);
        if (!profDef || profDef.acceptsProductionXp !== true) {
          return fail('profession_not_wired_for_production_xp', { path: `${rPath}.professionId` });
        }
        if (!isNonNegSafeInt(r.xpDelta) || r.xpDelta > HARD_MAX_XP_PER_RECEIPT) {
          return fail('invalid_xp_delta', { path: `${rPath}.xpDelta` });
        }
        if (
          !isPosSafeInt(r.producedQuantity) ||
          !isPosSafeInt(r.effectiveQuantity) ||
          r.effectiveQuantity > r.producedQuantity
        ) {
          return fail('invalid_quantity', { path: `${rPath}.producedQuantity` });
        }
        const cmdKey = tupleKey([r.worldId, 'cmd', r.commandId]);
        if (nextReceiptsByCmd.has(cmdKey)) return fail('duplicate_command_receipt', { path: rPath });
        const srcKey =
          r.stationId !== null
            ? tupleKey([r.worldId, 'station_source', r.stationId, r.sourceId])
            : tupleKey([r.worldId, 'non_station_source', r.sourceId, r.stationRevision]);
        if (nextReceiptsBySource.has(srcKey)) return fail('duplicate_source_receipt', { path: rPath });
        const dKey = tupleKey([
          r.worldId,
          'completion',
          r.actorId,
          r.sourceId,
          r.commandId,
          r.operation,
          r.stationId ?? '',
          r.stationRevision,
        ]);
        if (nextReceiptsByDedup.has(dKey)) return fail('duplicate_receipt', { path: rPath });
        const frozen = deepFreeze({
          kind: 'completion',
          worldId: r.worldId,
          actorId: r.actorId,
          commandId: r.commandId,
          operation: r.operation,
          domain: r.domain,
          stationId: r.stationId,
          stationRevision: r.stationRevision,
          sourceId: r.sourceId,
          professionId: r.professionId,
          xpDelta: r.xpDelta,
          producedQuantity: r.producedQuantity,
          effectiveQuantity: r.effectiveQuantity,
        });
        nextReceiptsByDedup.set(dKey, frozen);
        nextReceiptsByCmd.set(cmdKey, frozen);
        nextReceiptsBySource.set(srcKey, frozen);
        if (r.stationId === null) {
          const hk = tupleKey([r.worldId, r.sourceId]);
          const prevHigh = nextSourceHigh.get(hk) ?? 0;
          if (r.stationRevision > prevHigh) nextSourceHigh.set(hk, r.stationRevision);
        }
      } else if (kind === 'reward') {
        const rCheck = readPlainRecord(rawReceipts[i], 'invalid_receipt', {
          allowedKeys: SNAPSHOT_REWARD_RECEIPT_KEYS,
        });
        if (!rCheck.ok) return fail(rCheck.reason, { path: rCheck.field ? `${rPath}.${rCheck.field}` : rPath });
        const r = rCheck.value;
        if (!isValidTypedId(r.worldId, 'world')) return fail('invalid_world_id', { path: `${rPath}.worldId` });
        if (snapWorldId !== null && r.worldId !== snapWorldId) {
          return fail('world_mismatch', { path: `${rPath}.worldId` });
        }
        if (!isValidTypedId(r.actorId, 'actor')) return fail('invalid_actor_id', { path: `${rPath}.actorId` });
        if (!isValidTypedId(r.passportId, 'passport')) {
          return fail('invalid_passport_id', { path: `${rPath}.passportId` });
        }
        if (!isExactString(r.receiptId, MAX_SOURCE_ID_LENGTH)) {
          return fail('invalid_receipt_id', { path: `${rPath}.receiptId` });
        }
        if (!isExactString(r.claimKey, MAX_SOURCE_ID_LENGTH)) {
          return fail('invalid_claim_key', { path: `${rPath}.claimKey` });
        }
        if (!isExactString(r.transactionId, MAX_SOURCE_ID_LENGTH)) {
          return fail('invalid_transaction_id', { path: `${rPath}.transactionId` });
        }
        if (!isExactString(r.rewardDefinitionId)) {
          return fail('invalid_reward_definition_id', { path: `${rPath}.rewardDefinitionId` });
        }
        if (r.professionKey !== null && !isExactString(r.professionKey)) {
          return fail('invalid_profession_id', { path: `${rPath}.professionKey` });
        }
        if (r.canonicalProfessionId !== null && !isExactString(r.canonicalProfessionId)) {
          return fail('invalid_profession_id', { path: `${rPath}.canonicalProfessionId` });
        }
        if (r.resolutionKind !== null && !isExactString(r.resolutionKind)) {
          return fail('invalid_resolution_kind', { path: `${rPath}.resolutionKind` });
        }
        if (!isExactString(r.skillId)) return fail('invalid_skill_id', { path: `${rPath}.skillId` });
        if (typeof r.unlocksQualification !== 'boolean') {
          return fail('invalid_unlocks_qualification', { path: `${rPath}.unlocksQualification` });
        }
        const dKey = tupleKey([r.worldId, 'reward', r.receiptId]);
        const k1 = tupleKey([r.worldId, 'rew_id', r.receiptId]);
        const k2 = tupleKey([r.worldId, 'rew_claim', r.claimKey]);
        const k3 = tupleKey([r.worldId, 'rew_tx', r.transactionId]);
        if (
          nextReceiptsByDedup.has(dKey) ||
          nextReceiptsByReward.has(k1) ||
          nextReceiptsByReward.has(k2) ||
          nextReceiptsByReward.has(k3)
        ) {
          return fail('duplicate_reward_receipt', { path: rPath });
        }
        const frozen = deepFreeze({
          kind: 'reward',
          worldId: r.worldId,
          actorId: r.actorId,
          passportId: r.passportId,
          receiptId: r.receiptId,
          claimKey: r.claimKey,
          transactionId: r.transactionId,
          rewardDefinitionId: r.rewardDefinitionId,
          professionKey: r.professionKey,
          canonicalProfessionId: r.canonicalProfessionId,
          resolutionKind: r.resolutionKind,
          skillId: r.skillId,
          unlocksQualification: r.unlocksQualification,
        });
        nextReceiptsByDedup.set(dKey, frozen);
        nextReceiptsByReward.set(k1, frozen);
        nextReceiptsByReward.set(k2, frozen);
        nextReceiptsByReward.set(k3, frozen);
      } else {
        return fail('invalid_receipt_kind', { path: `${rPath}.kind` });
      }
    }

    for (let i = 0; i < rawFloors.length; i += 1) {
      const fPath = `snapshot.receipts.compactedFloors[${i}]`;
      const fCheck = readPlainRecord(rawFloors[i], 'invalid_compacted_floor', {
        allowedKeys: SNAPSHOT_FLOOR_KEYS,
      });
      if (!fCheck.ok) return fail(fCheck.reason, { path: fCheck.field ? `${fPath}.${fCheck.field}` : fPath });
      const f = fCheck.value;
      if (!isValidTypedId(f.worldId, 'world')) return fail('invalid_world_id', { path: `${fPath}.worldId` });
      if (snapWorldId !== null && f.worldId !== snapWorldId) {
        return fail('world_mismatch', { path: `${fPath}.worldId` });
      }
      if (!VALID_FLOOR_SCOPES.has(f.scope)) return fail('invalid_floor_scope', { path: `${fPath}.scope` });
      if (!isExactString(f.key, MAX_SOURCE_ID_LENGTH)) {
        return fail('invalid_floor_key', { path: `${fPath}.key` });
      }
      if (!isNonNegSafeInt(f.floorRevision)) {
        return fail('invalid_floor_revision', { path: `${fPath}.floorRevision` });
      }
      const fk = tupleKey([f.worldId, f.scope, f.key]);
      if (nextFloors.has(fk)) return fail('duplicate_compacted_floor', { path: fPath });
      nextFloors.set(fk, f.floorRevision);
    }

    return {
      ok: true,
      state: {
        subjects: nextSubjects,
        receiptsByDedupKey: nextReceiptsByDedup,
        receiptsByCommandKey: nextReceiptsByCmd,
        receiptsBySourceKey: nextReceiptsBySource,
        receiptsByRewardLookupKey: nextReceiptsByReward,
        legacyBaselines: nextBaselines,
        sourceHighRevisions: nextSourceHigh,
        compactedFloors: nextFloors,
      },
    };
  }

  function validateSnapshot(snapshot, valOptions = {}) {
    const res = validateAndBuildState(snapshot, valOptions);
    if (!res.ok) return res;
    return deepFreeze({ ok: true });
  }

  function prepareRestore(snapshot, valOptions = {}) {
    if (disposed) return fail('disposed');
    const res = validateAndBuildState(snapshot, valOptions);
    if (!res.ok) return res;
    const preparedState = res.state;
    let applied = false;
    let rolledBack = false;
    let priorState = null;

    const apply = () => {
      if (disposed) return fail('disposed');
      if (busy) return fail('reentrant_call_rejected');
      if (rolledBack) return fail('restore_already_rolled_back');
      if (applied) return fail('restore_already_applied');
      if (activeSavepoints.length > 0 || deferredPublishStack.length > 0) {
        return fail('active_savepoint_conflict');
      }
      priorState = makeStateCopy();
      applyStateCopy(preparedState);
      applied = true;
      return Object.freeze({ ok: true });
    };

    const rollback = () => {
      if (rolledBack) return Object.freeze({ ok: true });
      rolledBack = true;
      if (applied && priorState !== null && !disposed) {
        applyStateCopy(priorState);
        priorState = null;
      }
      return Object.freeze({ ok: true });
    };

    return Object.freeze({ ok: true, apply, rollback });
  }

  function restore(snapshot, valOptions = {}) {
    const prep = prepareRestore(snapshot, valOptions);
    if (!prep.ok) return prep;
    return prep.apply();
  }

  function dispose() {
    if (disposed) return;
    for (let i = 0; i < deferredPublishStack.length; i += 1) {
      deferredPublishStack[i].released = true;
    }
    deferredPublishStack = [];
    for (let i = 0; i < activeSavepoints.length; i += 1) {
      activeSavepoints[i].released = true;
    }
    activeSavepoints = [];
    projectedListener = null;
    disposed = true;
  }

  return Object.freeze({
    version: SCHEMA_VERSION,
    worldId: boundWorldId,
    get disposed() {
      return disposed;
    },
    recordCompletion,
    recordReward,
    registerLegacyBaseline,
    read: readSubject,
    setActiveProfession,
    acknowledgeSync,
    mergeForPassport,
    getReceipt,
    createSavepoint,
    rollbackToSavepoint,
    commitSavepoint,
    hasDelta,
    serialize,
    validateSnapshot,
    prepareRestore,
    restore,
    dispose,
  });
}
