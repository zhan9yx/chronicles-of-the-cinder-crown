/**
 * @file src/domain/worldevents/WarfrontTransaction.js
 * Pure two-phase draft, validation, idempotency, atomic commit, sparse capture,
 * and reversible restore helpers for `WarfrontAndCalamityDirector`
 * (Turn 22 WP-22Q, plan section 4.1).
 *
 * Guarantees:
 * - Zero mutable module state; zero network, app, dev, ui, DOM, or Three.js imports.
 * - Getter-safe, descriptor-checked plain object reading (never invokes caller accessors
 *   or tolerates `__proto__`, `constructor`, `prototype`, symbol keys, or thenables).
 * - Never fabricates shared region revisions, hashes, or opIds, and never calls
 *   `ensureRegion` or any reward-granting / inventory-mutating service.
 * - Emits only frozen `RegionDelta.d.ts` `KNOWN_REGION_OPERATION_KINDS` validated via
 *   `RegionSubjectKey.validateRegionOperation`, splitting stage flags into strict
 *   `{ value: boolean }` pairs (previous `false`, next `true`).
 * - Keeps private journals, reward requests, and public region operations strictly separated;
 *   emits inventory facts (`merchant.stock.changed` / `container.mutated`) only when
 *   explicitly verified committed inventory change evidence is supplied.
 */

import {
  computeDeterministicHash128,
  computeRewardClaimKey,
  createEncounterId,
  isValidIdentityId,
} from '../../core/IdentityIds.js';
import { assertNoChecklistLeak } from '../../core/DiscoveryJournalRules.js';
import { regionSubjectKey, validateRegionOperation } from '../../world/regions/RegionSubjectKey.js';

const SNAPSHOT_VERSION = 1;
const MAX_ALLOWED_COMMAND_RECORDS = 16384;
const MAX_ALLOWED_JOURNAL_ENTRIES = 8192;
const MAX_ID_LENGTH = 128;
const MAX_TEXT_LENGTH = 512;
const MAX_JSON_DEPTH = 24;
const SAFE_CAMPAIGN_ID_RE = /^[A-Za-z0-9_.:-]+$/;
const HEX_128_RE = /^[0-9a-f]{32}$/;
const REJECT_TAG = Symbol('warfront_tx_reject');

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const VALID_MODES = new Set(['shared', 'standalone']);
const VALID_ACTIONS = new Set(['start', 'advance', 'contribute']);
const VALID_ANCHOR_SOURCES = new Set(['shared', 'legacy_standalone']);
const VALID_INVENTORY_KINDS = new Set(['merchant.stock.changed', 'container.mutated']);
const VALID_RESTRICTED_KINDS = new Set([
  'quest.branch.resolved',
  'encounter.revealed',
  'encounter.resolved',
  'npc.schedule.changed',
]);

const PORT_REQUIRED_FIELDS = new Set(['worldId', 'domainId', 'floorId', 'read', 'prepare']);
const PORT_EXPECTED_FIELDS = new Set(['worldId', 'domainId', 'floorId', 'worldMismatchReason']);
const RAW_STORE_FORBIDDEN_METHODS = Object.freeze([
  'ensureRegion',
  'appendOperation',
  'appendOperations',
  'prepareOperation',
  'prepareOperations',
]);
const UNSUPPORTED_FALSE_FLAGS = Object.freeze([
  'atomic',
  'synchronous',
  'syncAtomic',
  'supportsAtomicRollback',
]);
const UNSUPPORTED_TRUE_FLAGS = Object.freeze(['async', 'isAsync']);

// Mirror `WarfrontRegionPort` privacy boundaries so private fields are rejected before
// staging or leaving the director boundary.
const ALWAYS_FORBIDDEN_KEYS = new Set([
  'privateStash',
  'privateWarehouse',
  'heirloomStash',
  'homeStash',
  'hiddenFortune',
  'hiddenFortuneVector',
  'omenSeedSalt',
  'rawSeed',
  'worldSeed',
  'otherWorldPlotStates',
  'undisclosedCodexEntries',
  'secretUnrevealedPayload',
  'credentials',
  'credential',
  'authToken',
  'sessionToken',
  'accessToken',
  'refreshToken',
  'password',
  'passphrase',
  '__redacted',
]);

const PUBLIC_FORBIDDEN_KEYS = new Set([
  'privateJournal',
  'journal',
  'journalEntry',
  'journalEntries',
  'secretObjective',
  'secretObjectives',
  'hiddenObjective',
  'hiddenObjectives',
  'privateObjective',
  'privateObjectives',
  'privateNote',
  'privateNotes',
]);

const COMMON_MUTATION_FIELDS = [
  'commandId',
  'worldId',
  'domainId',
  'floorId',
  'epoch',
  'expectedEpoch',
  'expectedRevision',
  'expectedBaseHash',
  'authority',
  'actorId',
  'passportId',
  'peerId',
  'participantPeerIds',
  'participantPassportIds',
  'redactedForNonParticipants',
  'restrictedDelta',
  'gameDay',
  'gameSeconds',
  'zoneScope',
  'authorityScope',
  'isInsidePersonalPlot',
  'hubId',
  'settlementId',
  'topologyLayer',
  'plotId',
  'leasedShopId',
  'premisesId',
  'worldPos',
];

const START_ALLOWED_FIELDS = new Set([
  ...COMMON_MUTATION_FIELDS,
  'regionId',
  'regionNameZh',
  'campaignKind',
  'titleZh',
  'campaignId',
  'stageGoalProgress',
]);

const ADVANCE_ALLOWED_FIELDS = new Set([
  ...COMMON_MUTATION_FIELDS,
  'campaignId',
  'regionId',
]);

const CONTRIBUTE_ALLOWED_FIELDS = new Set([
  ...COMMON_MUTATION_FIELDS,
  'campaignId',
  'regionId',
  'supplyKind',
  'targetSetpieceId',
  'quantity',
  'autoAdvanceOnGoal',
  'inventoryChange',
]);

const INVENTORY_CHANGE_FIELDS = new Set([
  'kind',
  'entityId',
  'itemId',
  'delta',
  'committed',
  'ok',
  'replay',
  'receiptId',
  'stockBefore',
  'stockAfter',
  'worldId',
  'reason',
]);

const RESTRICTED_DELTA_FIELDS = new Set([
  'kind',
  'entityId',
  'payload',
  'participantPeerIds',
  'participantPassportIds',
  'redactedForNonParticipants',
]);

const SNAPSHOT_ALLOWED_FIELDS = new Set([
  'version',
  'worldId',
  'domainId',
  'floorId',
  'mode',
  'campaigns',
  'regionAnchors',
  'commandDedupe',
  'journals',
]);

const CAMPAIGN_SNAPSHOT_FIELDS = new Set([
  'campaignId',
  'regionId',
  'regionNameZh',
  'campaignKind',
  'titleZh',
  'stage',
  'stageIndex',
  'stageProgress',
  'stageGoalProgress',
  'startedAtGameDay',
  'updatedAtGameDay',
  'activeSetpieceIds',
  'everPlacedSetpieceIds',
  'contributionCount',
  'stageHistory',
]);

const ANCHOR_SNAPSHOT_FIELDS = new Set([
  'regionId',
  'domainId',
  'floorId',
  'epoch',
  'revision',
  'stateHash',
  'source',
  'lastCheckpointRevision',
  'earliestLogFromRevision',
]);

const DEDUPE_SNAPSHOT_FIELDS = new Set([
  'maxRecords',
  'nextSeq',
  'watermarkSeq',
  'evictedCount',
  'records',
]);

const COMMAND_RECORD_SNAPSHOT_FIELDS = new Set([
  'seq',
  'regionId',
  'campaignId',
  'commandId',
  'action',
  'inputDigest',
  'committedRevision',
  'outcome',
]);

const JOURNAL_BUCKET_SNAPSHOT_FIELDS = new Set(['passportId', 'evictedCount', 'entries']);

const JOURNAL_ENTRY_SNAPSHOT_FIELDS = new Set([
  'entryId',
  'category',
  'experienced',
  'titleZh',
  'noteZh',
  'regionNameZh',
  'recordedAtGameDay',
  'outcomeLabelZh',
]);

const RESTORE_OPTIONS_FIELDS = new Set([
  'worldId',
  'domainId',
  'floorId',
  'verifyContinuity',
  'legacyMigrationProof',
]);

const RECONCILE_OPTIONS_FIELDS = new Set([
  'readOnly',
  'verifyContinuity',
  'legacyMigrationProof',
]);

const ERROR_CODES = Object.freeze({
  invalid_region_id: 'MISSING_REGION_ID',
  sanctuary_region_protected: 'SANCTUARY_REGION_PROTECTED',
  unknown_campaign: 'UNKNOWN_CAMPAIGN',
  invalid_params: 'INVALID_PARAMS',
  invalid_options: 'INVALID_OPTIONS',
  unknown_field: 'UNKNOWN_FIELD',
  dangerous_property: 'DANGEROUS_PROPERTY',
  conflicting_dual_shape: 'CONFLICTING_DUAL_SHAPE',
  reentrant_warfront_operation: 'REENTRANT_OPERATION',
  reentrant_region_port_operation: 'REENTRANT_OPERATION',
  reentrant_region_store_operation: 'REENTRANT_OPERATION',
  disposed: 'DISPOSED',
  guest_authority: 'GUEST_AUTHORITY_REJECTED',
  invalid_authority: 'INVALID_AUTHORITY',
  cross_world_identity: 'CROSS_WORLD_IDENTITY',
  stale_world_id: 'STALE_WORLD_ID',
  region_partition_mismatch: 'REGION_PARTITION_MISMATCH',
  region_mismatch: 'REGION_MISMATCH',
  invalid_world_id: 'INVALID_WORLD_ID',
  invalid_domain_id: 'INVALID_DOMAIN_ID',
  invalid_floor_id: 'INVALID_FLOOR_ID',
  invalid_region_key: 'INVALID_REGION_KEY',
  invalid_region_port: 'INVALID_REGION_PORT',
  missing_region_port: 'MISSING_REGION_PORT',
  store_async_unsupported: 'ASYNC_UNSUPPORTED',
  async_callback_unsupported: 'ASYNC_UNSUPPORTED',
  invalid_passport_id: 'INVALID_PASSPORT_ID',
  invalid_actor_id: 'INVALID_ACTOR_ID',
  invalid_peer_id: 'INVALID_PEER_ID',
  invalid_campaign_id: 'INVALID_CAMPAIGN_ID',
  duplicate_campaign: 'DUPLICATE_CAMPAIGN',
  duplicate_campaign_id: 'DUPLICATE_CAMPAIGN',
  duplicate_region_anchor: 'DUPLICATE_REGION_ANCHOR',
  duplicate_command_record: 'DUPLICATE_COMMAND_RECORD',
  duplicate_journal_passport: 'DUPLICATE_JOURNAL_PASSPORT',
  duplicate_journal_entry: 'DUPLICATE_JOURNAL_ENTRY',
  invalid_campaign_kind: 'INVALID_CAMPAIGN_KIND',
  invalid_supply_kind: 'INVALID_SUPPLY_KIND',
  invalid_setpiece_id: 'INVALID_SETPIECE_ID',
  invalid_quantity: 'INVALID_QUANTITY',
  invalid_game_day: 'INVALID_GAME_DAY',
  invalid_game_seconds: 'INVALID_GAME_SECONDS',
  invalid_stage_goal: 'INVALID_STAGE_GOAL',
  invalid_command_id: 'INVALID_COMMAND_ID',
  command_id_conflict: 'COMMAND_ID_CONFLICT',
  privacy_blocked: 'PRIVACY_BLOCKED',
  checklist_leak: 'CHECKLIST_LEAK',
  conflicting_redaction_flag: 'CONFLICTING_REDACTION_FLAG',
  invalid_redaction_flag: 'INVALID_REDACTION_FLAG',
  invalid_participant_peer_ids: 'INVALID_PARTICIPANT_PEER_IDS',
  invalid_participant_passport_ids: 'INVALID_PARTICIPANT_PASSPORT_IDS',
  missing_participants: 'MISSING_PARTICIPANTS',
  invalid_restricted_delta: 'INVALID_RESTRICTED_DELTA',
  invalid_inventory_change: 'INVALID_INVENTORY_CHANGE',
  unverified_inventory_change: 'UNVERIFIED_INVENTORY_CHANGE',
  replayed_inventory_change: 'REPLAYED_INVENTORY_CHANGE',
  empty_inventory_change: 'EMPTY_INVENTORY_CHANGE',
  invalid_epoch: 'INVALID_EPOCH',
  invalid_expected_revision: 'INVALID_EXPECTED_REVISION',
  invalid_base_hash: 'INVALID_BASE_HASH',
  missing_base_hash: 'MISSING_BASE_HASH',
  stale_base_revision: 'STALE_BASE_REVISION',
  stale_epoch: 'STALE_EPOCH',
  stale_restore_prepare: 'STALE_RESTORE_PREPARE',
  warfront_write_blocked: 'WRITE_BLOCKED',
  missing_region_evidence: 'REGION_WRITE_BLOCKED',
  store_behind_anchor: 'REGION_WRITE_BLOCKED',
  anchor_hash_mismatch: 'REGION_WRITE_BLOCKED',
  unverified_region_successor: 'REGION_WRITE_BLOCKED',
  unverified_legacy_migration: 'REGION_WRITE_BLOCKED',
  already_committed: 'ALREADY_COMMITTED',
  already_cancelled: 'ALREADY_CANCELLED',
  already_rejected: 'ALREADY_REJECTED',
  restore_already_applied: 'RESTORE_ALREADY_APPLIED',
  restore_already_aborted: 'RESTORE_ALREADY_ABORTED',
  unsupported_version: 'UNSUPPORTED_VERSION',
  invalid_snapshot: 'INVALID_SNAPSHOT',
  missing_region_anchor: 'MISSING_REGION_ANCHOR',
  store_invalid_snapshot: 'STORE_INVALID_SNAPSHOT',
  store_invalid_result: 'STORE_INVALID_RESULT',
  store_read_error: 'STORE_READ_ERROR',
  store_prepare_error: 'STORE_PREPARE_ERROR',
  store_prepare_rejected: 'STORE_PREPARE_REJECTED',
  store_commit_error: 'STORE_COMMIT_ERROR',
  store_commit_rejected: 'STORE_COMMIT_REJECTED',
  store_cancel_error: 'STORE_CANCEL_ERROR',
  store_cancel_rejected: 'STORE_CANCEL_REJECTED',
  invalid_loot_availability: 'INVALID_LOOT_AVAILABILITY',
});

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function cleanZero(value) {
  return value === 0 ? 0 : value;
}

function compareAscii(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function toErrorCode(reason) {
  if (hasOwn(ERROR_CODES, reason)) return ERROR_CODES[reason];
  return String(reason || 'WARFRONT_ERROR')
    .trim()
    .replace(/[^A-Za-z0-9]+/g, '_')
    .toUpperCase();
}

function fail(reason, message, extra) {
  const out = {
    ok: false,
    code: toErrorCode(reason),
    reason,
  };
  if (typeof message === 'string' && message.length > 0) {
    out.message = message;
  }
  if (extra) {
    const keys = Object.keys(extra);
    for (let i = 0; i < keys.length; i += 1) {
      out[keys[i]] = extra[keys[i]];
    }
  }
  return Object.freeze(out);
}

function isNonEmptyTrimmed(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

function isNonNegativeSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isPositiveSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function isStrictPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    return false;
  }
  if (Reflect.ownKeys(value).length !== value.length + 1) {
    return false;
  }
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      return false;
    }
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

function readOwnData(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
    return { ok: false, found: Boolean(desc), isAccessor: Boolean(desc && !hasOwn(desc, 'value')) };
  }
  return { ok: true, found: true, isAccessor: false, value: desc.value };
}

function readProtoData(obj, key) {
  let cursor = obj;
  while (cursor !== null && cursor !== undefined) {
    const desc = Object.getOwnPropertyDescriptor(cursor, key);
    if (desc) {
      if (!hasOwn(desc, 'value')) {
        return { found: true, isAccessor: true, value: undefined };
      }
      return { found: true, isAccessor: false, value: desc.value };
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return { found: false, isAccessor: false, value: undefined };
}

function hasThenableShape(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return false;
  }
  if (value instanceof Promise || Object.prototype.toString.call(value) === '[object Promise]') {
    return true;
  }
  const prop = readProtoData(value, 'then');
  if (!prop.found) return false;
  if (prop.isAccessor) return true;
  return typeof prop.value === 'function';
}

function suppressPromiseRejection(value) {
  if (value instanceof Promise) {
    value.then(
      () => {},
      () => {}
    );
  }
}

function isRejectTag(value) {
  return value !== null && typeof value === 'object' && hasOwn(value, REJECT_TAG);
}

function extractErrorReason(error, fallback) {
  if (error && typeof error === 'object') {
    const desc = Object.getOwnPropertyDescriptor(error, 'reason');
    if (desc && hasOwn(desc, 'value') && isNonEmptyTrimmed(desc.value)) {
      return desc.value;
    }
  }
  return fallback;
}

function deepFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  if (!Object.isFrozen(value)) {
    Object.freeze(value);
  }
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    deepFreeze(value[keys[i]]);
  }
  return value;
}

function deepClonePlain(value) {
  if (value === null || typeof value !== 'object') {
    return typeof value === 'number' ? cleanZero(value) : value;
  }
  if (Array.isArray(value)) {
    const out = new Array(value.length);
    for (let i = 0; i < value.length; i += 1) {
      out[i] = deepClonePlain(value[i]);
    }
    return out;
  }
  const out = {};
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (value[k] !== undefined) {
      Object.defineProperty(out, k, {
        value: deepClonePlain(value[k]),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
  }
  return out;
}

function cloneStrictJson(value, freeze, depth, seen) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { [REJECT_TAG]: 'non_finite_number' };
    return cleanZero(value);
  }
  if (typeof value !== 'object') {
    return { [REJECT_TAG]: 'invalid_json' };
  }
  if (depth > MAX_JSON_DEPTH) {
    return { [REJECT_TAG]: 'json_too_deep' };
  }
  if (seen.has(value)) {
    return { [REJECT_TAG]: 'circular_json' };
  }
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return { [REJECT_TAG]: 'invalid_json' };
      const out = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const item = cloneStrictJson(value[i], freeze, depth + 1, seen);
        if (isRejectTag(item)) return item;
        out[i] = item;
      }
      return freeze ? Object.freeze(out) : out;
    }
    if (!isStrictPlainObject(value)) {
      return { [REJECT_TAG]: 'invalid_json' };
    }
    const keys = Reflect.ownKeys(value);
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (typeof key !== 'string') return { [REJECT_TAG]: 'invalid_json' };
      if (DANGEROUS_KEYS.has(key)) return { [REJECT_TAG]: 'dangerous_property' };
      const desc = Object.getOwnPropertyDescriptor(value, key);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
        return { [REJECT_TAG]: 'invalid_json' };
      }
      const child = cloneStrictJson(desc.value, freeze, depth + 1, seen);
      if (isRejectTag(child)) return child;
      Object.defineProperty(out, key, {
        value: child,
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    return freeze ? Object.freeze(out) : out;
  } finally {
    seen.delete(value);
  }
}

function canonicalJson(value) {
  if (value === null) return 'null';
  const t = typeof value;
  if (t === 'boolean' || t === 'string') return JSON.stringify(value);
  if (t === 'number') return String(cleanZero(value));
  if (Array.isArray(value)) {
    const parts = new Array(value.length);
    for (let i = 0; i < value.length; i += 1) {
      parts[i] = canonicalJson(value[i]);
    }
    return `[${parts.join(',')}]`;
  }
  const keys = Object.keys(value).sort(compareAscii);
  const parts = [];
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (value[k] === undefined) continue;
    parts.push(`${JSON.stringify(k)}:${canonicalJson(value[k])}`);
  }
  return `{${parts.join(',')}}`;
}

function readAllowedRecord(
  value,
  allowed,
  invalidReason,
  { checkPrivacy = false, unknownReason = 'unknown_field' } = {}
) {
  if (!isStrictPlainObject(value) || hasThenableShape(value)) {
    return fail(invalidReason);
  }
  const keys = Reflect.ownKeys(value);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return fail(invalidReason);
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      return fail(invalidReason);
    }
    if (!allowed.has(key)) {
      if (checkPrivacy && (ALWAYS_FORBIDDEN_KEYS.has(key) || PUBLIC_FORBIDDEN_KEYS.has(key))) {
        return fail('privacy_blocked', `Private key "${key}" is forbidden in warfront request`);
      }
      return fail(unknownReason, `Unexpected field "${key}"`);
    }
    Object.defineProperty(out, key, {
      value: desc.value,
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return { ok: true, value: out };
}

function scanPrivacyAndWorld(value, isRestricted, boundWorldId) {
  if (value === null || typeof value !== 'object') return null;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const issue = scanPrivacyAndWorld(value[i], isRestricted, boundWorldId);
      if (issue) return issue;
    }
    return null;
  }
  if (
    (value.secretEncounter === true && value.revealed !== true) ||
    value.visibility === 'undiscovered' ||
    value.isPrivateStash === true
  ) {
    return 'privacy_blocked';
  }
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (ALWAYS_FORBIDDEN_KEYS.has(key)) return 'privacy_blocked';
    if (!isRestricted && PUBLIC_FORBIDDEN_KEYS.has(key)) return 'privacy_blocked';
    const child = value[key];
    if (key === 'worldId' && typeof child === 'string' && child !== boundWorldId) {
      return 'cross_world_identity';
    }
    const issue = scanPrivacyAndWorld(child, isRestricted, boundWorldId);
    if (issue) return issue;
  }
  return null;
}

function formatRegionToken(worldId, domainId, floorId, regionId) {
  return `${worldId}|d:${cleanZero(domainId)}|f:${cleanZero(floorId)}|r:${regionId}`;
}

function stageFlagEntityId(campaignId, stage) {
  return `flag_warfront_${campaignId}_stage_${stage}`;
}

function safelyCancelPortHandle(handle) {
  if (!handle || typeof handle.cancel !== 'function') return;
  try {
    const res = handle.cancel();
    if (hasThenableShape(res)) {
      suppressPromiseRejection(res);
    }
  } catch {
    // Best-effort cancellation on terminal failure or state drift.
  }
}

function readParticipantList(raw, kind, invalidReason) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!isDensePlainArray(raw)) return fail(invalidReason);
  const seen = new Set();
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const id = raw[i];
    if (!isValidIdentityId(id, kind) || seen.has(id)) {
      return fail(invalidReason);
    }
    seen.add(id);
    out.push(id);
  }
  return { ok: true, value: out };
}

function isValidRegionId(value, strictTrim) {
  if (typeof value !== 'string') return false;
  if (strictTrim) {
    if (!isNonEmptyTrimmed(value)) return false;
  } else if (value.trim().length === 0) {
    return false;
  }
  const normalized = strictTrim ? value : value.trim();
  if (normalized.length > MAX_ID_LENGTH) return false;
  if (normalized.includes('|d:') || normalized.includes('\0') || normalized.includes('\n') || normalized.includes('\r')) {
    return false;
  }
  return true;
}

function isValidCampaignId(value) {
  return (
    isNonEmptyTrimmed(value) &&
    value.length <= MAX_ID_LENGTH &&
    SAFE_CAMPAIGN_ID_RE.test(value)
  );
}

function isValidCommandId(value) {
  return (
    isNonEmptyTrimmed(value) &&
    value.length <= MAX_ID_LENGTH &&
    !value.includes('\0') &&
    !value.includes('\n') &&
    !value.includes('\r')
  );
}

function isValidText(value, maxLen = MAX_TEXT_LENGTH) {
  return isNonEmptyTrimmed(value) && value.length <= maxLen && !value.includes('\0');
}

function isPureLogicalRecord(obj) {
  if (!obj || typeof obj !== 'object') return true;
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i += 1) {
      if (!isPureLogicalRecord(obj[i])) return false;
    }
    return true;
  }
  if (obj.isObject3D || obj.isMesh || obj.geometry || obj.material || obj.mesh) {
    return false;
  }
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    if (!isPureLogicalRecord(obj[keys[i]])) return false;
  }
  return true;
}

/**
 * Validates an injected `WarfrontRegionPort` contract without exposing or
 * mutating any underlying `RegionDeltaStore`. Rejects async/thenable handles,
 * raw stores exposing `ensureRegion`/`appendOperation`, accessor properties,
 * and cross-world or cross-partition mismatches.
 *
 * @param {unknown} port
 * @param {{ worldId?: string, domainId?: number | null, floorId?: number | null, worldMismatchReason?: string }} [expected]
 * @returns {Readonly<{ ok: true, worldId: string, domainId: number, floorId: number, read: Function, prepare: Function }> | Readonly<{ ok: false, code: string, reason: string }>}
 */
export function validateWarfrontRegionPort(port, expected) {
  if (port === null || port === undefined) {
    return fail('missing_region_port', 'A valid WarfrontRegionPort is required');
  }
  if (typeof port !== 'object' || Array.isArray(port)) {
    return fail('invalid_region_port', 'regionPort must be an object');
  }

  let hasExpectedWorld = false;
  let expectedWorldId;
  let hasExpectedDomain = false;
  let expectedDomainId = null;
  let hasExpectedFloor = false;
  let expectedFloorId = null;
  let worldMismatchReason = 'cross_world_identity';

  if (expected !== undefined) {
    let expChecked;
    try {
      expChecked = readAllowedRecord(expected, PORT_EXPECTED_FIELDS, 'invalid_options');
    } catch {
      return fail('invalid_options', 'Failed inspecting expected port constraints');
    }
    if (!expChecked.ok) {
      return expChecked;
    }
    const exp = expChecked.value;

    if (hasOwn(exp, 'worldMismatchReason')) {
      if (!isValidText(exp.worldMismatchReason, MAX_ID_LENGTH)) {
        return fail('invalid_options', 'expected.worldMismatchReason must be a non-empty string');
      }
      worldMismatchReason = exp.worldMismatchReason;
    }
    if (hasOwn(exp, 'worldId')) {
      if (!isValidIdentityId(exp.worldId, 'world')) {
        return fail('invalid_world_id', 'expected.worldId must be a valid canonical worldId');
      }
      hasExpectedWorld = true;
      expectedWorldId = exp.worldId;
    }
    if (hasOwn(exp, 'domainId') && exp.domainId !== null) {
      if (!isSafeInt(exp.domainId)) {
        return fail('invalid_domain_id', 'expected.domainId must be a safe integer or null');
      }
      hasExpectedDomain = true;
      expectedDomainId = cleanZero(exp.domainId);
    }
    if (hasOwn(exp, 'floorId') && exp.floorId !== null) {
      if (!isSafeInt(exp.floorId)) {
        return fail('invalid_floor_id', 'expected.floorId must be a safe integer or null');
      }
      hasExpectedFloor = true;
      expectedFloorId = cleanZero(exp.floorId);
    }
  }
  try {
    if (hasThenableShape(port)) {
      return fail('store_async_unsupported', 'regionPort must be synchronous');
    }
    for (let i = 0; i < UNSUPPORTED_FALSE_FLAGS.length; i += 1) {
      const prop = readProtoData(port, UNSUPPORTED_FALSE_FLAGS[i]);
      if (prop.found && (prop.isAccessor || prop.value === false)) {
        return fail('invalid_region_port', 'regionPort does not support synchronous atomic commits');
      }
    }
    for (let i = 0; i < UNSUPPORTED_TRUE_FLAGS.length; i += 1) {
      const prop = readProtoData(port, UNSUPPORTED_TRUE_FLAGS[i]);
      if (prop.found && (prop.isAccessor || prop.value === true)) {
        return fail('store_async_unsupported', 'regionPort must be synchronous');
      }
    }
    for (let i = 0; i < RAW_STORE_FORBIDDEN_METHODS.length; i += 1) {
      const prop = readProtoData(port, RAW_STORE_FORBIDDEN_METHODS[i]);
      if (prop.found) {
        return fail(
          'invalid_region_port',
          'Pass a narrow createWarfrontRegionPort adapter instead of a raw RegionDeltaStore'
        );
      }
    }
    if (readProtoData(port, 'store').found || readProtoData(port, 'regionDeltaStore').found) {
      return fail('invalid_region_port', 'regionPort must not expose raw store handles');
    }

    const keys = Reflect.ownKeys(port);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (typeof key !== 'string' || DANGEROUS_KEYS.has(key) || !PORT_REQUIRED_FIELDS.has(key)) {
        return fail('invalid_region_port', 'regionPort contains unexpected or non-string property');
      }
      const desc = Object.getOwnPropertyDescriptor(port, key);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
        return fail('invalid_region_port', 'regionPort properties must be own enumerable data fields');
      }
    }

    const worldProp = readOwnData(port, 'worldId');
    if (!worldProp.ok || !isValidIdentityId(worldProp.value, 'world')) {
      return fail('invalid_region_port', 'regionPort.worldId must be a valid canonical worldId');
    }
    if (hasExpectedWorld && worldProp.value !== expectedWorldId) {
      return fail(worldMismatchReason, 'regionPort.worldId does not match director worldId');
    }

    const domainProp = readOwnData(port, 'domainId');
    if (!domainProp.ok || !isSafeInt(domainProp.value)) {
      return fail('invalid_region_port', 'regionPort.domainId must be a safe integer');
    }
    const domainId = cleanZero(domainProp.value);
    if (hasExpectedDomain && domainId !== expectedDomainId) {
      return fail('region_partition_mismatch', 'regionPort.domainId does not match director domainId');
    }

    const floorProp = readOwnData(port, 'floorId');
    if (!floorProp.ok || !isSafeInt(floorProp.value)) {
      return fail('invalid_region_port', 'regionPort.floorId must be a safe integer');
    }
    const floorId = cleanZero(floorProp.value);
    if (hasExpectedFloor && floorId !== expectedFloorId) {
      return fail('region_partition_mismatch', 'regionPort.floorId does not match director floorId');
    }

    const readProp = readOwnData(port, 'read');
    if (!readProp.ok || typeof readProp.value !== 'function') {
      return fail('invalid_region_port', 'regionPort.read must be a function');
    }
    if (!isSyncFunction(readProp.value)) {
      return fail('store_async_unsupported', 'regionPort.read must be synchronous');
    }

    const prepProp = readOwnData(port, 'prepare');
    if (!prepProp.ok || typeof prepProp.value !== 'function') {
      return fail('invalid_region_port', 'regionPort.prepare must be a function');
    }
    if (!isSyncFunction(prepProp.value)) {
      return fail('store_async_unsupported', 'regionPort.prepare must be synchronous');
    }

    return Object.freeze({
      ok: true,
      worldId: worldProp.value,
      domainId,
      floorId,
      read: readProp.value,
      prepare: prepProp.value,
    });
  } catch {
    return fail('invalid_region_port', 'Failed inspecting regionPort contract');
  }
}

function readOptionalCounter(obj, key) {
  const prop = readOwnData(obj, key);
  if (!prop.found || (prop.ok && (prop.value === null || prop.value === undefined))) {
    return { ok: true, value: null };
  }
  if (!prop.ok || !isNonNegativeSafeInt(prop.value)) {
    return { ok: false };
  }
  return { ok: true, value: cleanZero(prop.value) };
}

function readLiveSnapshot(port, portCheck, expectedKey, regionId) {
  let raw;
  try {
    raw = portCheck.read.call(port, regionId);
  } catch (error) {
    return fail(extractErrorReason(error, 'store_read_error'), 'regionPort.read threw');
  }
  if (hasThenableShape(raw)) {
    suppressPromiseRejection(raw);
    return fail('store_async_unsupported', 'regionPort.read returned a thenable');
  }
  if (!isStrictPlainObject(raw)) {
    return fail('store_invalid_snapshot');
  }
  const okProp = readOwnData(raw, 'ok');
  if (!okProp.ok) return fail('store_invalid_snapshot');
  if (okProp.value === false) {
    const reasonProp = readOwnData(raw, 'reason');
    const reason = reasonProp.ok && isNonEmptyTrimmed(reasonProp.value) ? reasonProp.value : 'store_read_error';
    return fail(reason);
  }
  if (okProp.value !== true) return fail('store_invalid_snapshot');

  const existsProp = readOwnData(raw, 'exists');
  if (!existsProp.ok || typeof existsProp.value !== 'boolean') {
    return fail('store_invalid_snapshot');
  }
  const rkProp = readOwnData(raw, 'regionKey');
  if (!rkProp.ok || !isStrictPlainObject(rkProp.value)) {
    return fail('store_invalid_snapshot');
  }
  const rkW = readOwnData(rkProp.value, 'worldId');
  const rkD = readOwnData(rkProp.value, 'domainId');
  const rkF = readOwnData(rkProp.value, 'floorId');
  const rkR = readOwnData(rkProp.value, 'regionId');
  if (
    !rkW.ok || rkW.value !== expectedKey.worldId ||
    !rkD.ok || cleanZero(rkD.value) !== expectedKey.domainId ||
    !rkF.ok || cleanZero(rkF.value) !== expectedKey.floorId ||
    !rkR.ok || rkR.value !== expectedKey.regionId
  ) {
    return fail('store_invalid_snapshot');
  }

  const revProp = readOwnData(raw, 'revision');
  if (!revProp.ok || !isNonNegativeSafeInt(revProp.value)) {
    return fail('store_invalid_snapshot');
  }
  const revision = cleanZero(revProp.value);

  const epochProp = readOwnData(raw, 'epoch');
  const hashProp = readOwnData(raw, 'stateHash');
  const dataProp = readOwnData(raw, 'snapshotData');
  const lastChk = readOptionalCounter(raw, 'lastCheckpointRevision');
  const earliest = readOptionalCounter(raw, 'earliestLogFromRevision');
  if (!lastChk.ok || !earliest.ok) {
    return fail('store_invalid_snapshot');
  }

  if (!existsProp.value) {
    if (revision !== 0) return fail('store_invalid_snapshot');
    if (epochProp.found && (!epochProp.ok || epochProp.value !== null)) return fail('store_invalid_snapshot');
    if (hashProp.found && (!hashProp.ok || hashProp.value !== null)) return fail('store_invalid_snapshot');
    if (dataProp.found && (!dataProp.ok || dataProp.value !== null)) return fail('store_invalid_snapshot');
    return {
      ok: true,
      exists: false,
      regionKey: Object.freeze({ ...expectedKey }),
      epoch: null,
      revision: 0,
      stateHash: null,
      lastCheckpointRevision: lastChk.value,
      earliestLogFromRevision: earliest.value,
      snapshotData: null,
    };
  }

  if (!epochProp.ok || !isNonNegativeSafeInt(epochProp.value)) {
    return fail('store_invalid_snapshot');
  }
  if (!hashProp.ok || !isNonEmptyTrimmed(hashProp.value)) {
    return fail('store_invalid_snapshot');
  }
  let snapshotData = null;
  if (dataProp.found && dataProp.ok && dataProp.value !== null) {
    const cloned = cloneStrictJson(dataProp.value, true, 0, new Set());
    if (isRejectTag(cloned) || !isStrictPlainObject(cloned)) {
      return fail('store_invalid_snapshot');
    }
    snapshotData = cloned;
  }

  return {
    ok: true,
    exists: true,
    regionKey: Object.freeze({ ...expectedKey }),
    epoch: cleanZero(epochProp.value),
    revision,
    stateHash: hashProp.value,
    lastCheckpointRevision: lastChk.value,
    earliestLogFromRevision: earliest.value,
    snapshotData,
  };
}

function validatePortPrepareHandle(raw) {
  if (hasThenableShape(raw)) {
    suppressPromiseRejection(raw);
    return fail('store_async_unsupported', 'regionPort.prepare returned a thenable');
  }
  if (!isStrictPlainObject(raw)) {
    return fail('store_invalid_result');
  }
  const okProp = readOwnData(raw, 'ok');
  if (!okProp.ok) return fail('store_invalid_result');
  if (okProp.value === false) {
    const reasonProp = readOwnData(raw, 'reason');
    const storageProp = readOwnData(raw, 'storage');
    const reason = reasonProp.ok && isNonEmptyTrimmed(reasonProp.value) ? reasonProp.value : 'store_prepare_rejected';
    return fail(
      reason,
      undefined,
      storageProp.ok && isNonEmptyTrimmed(storageProp.value) ? { storage: storageProp.value } : undefined
    );
  }
  if (okProp.value !== true) return fail('store_invalid_result');

  const commitProp = readOwnData(raw, 'commit');
  const cancelProp = readOwnData(raw, 'cancel');
  const cleanup = () => {
    if (cancelProp.ok && isSyncFunction(cancelProp.value)) {
      safelyCancelPortHandle({ cancel: cancelProp.value });
    }
  };
  if (!commitProp.ok || !cancelProp.ok || typeof commitProp.value !== 'function' || typeof cancelProp.value !== 'function') {
    cleanup();
    return fail('store_invalid_result');
  }
  if (!isSyncFunction(commitProp.value) || !isSyncFunction(cancelProp.value)) {
    cleanup();
    return fail('store_async_unsupported');
  }
  return { ok: true, commit: commitProp.value, cancel: cancelProp.value };
}

function validateCommittedPatch(raw, expected) {
  if (hasThenableShape(raw)) {
    suppressPromiseRejection(raw);
    return fail('store_async_unsupported');
  }
  if (!isStrictPlainObject(raw)) {
    return fail('store_invalid_result');
  }
  const okProto = readProtoData(raw, 'ok');
  if (okProto.found) {
    const okProp = readOwnData(raw, 'ok');
    if (!okProp.ok || okProp.value !== false) {
      return fail('store_invalid_result');
    }
    const reasonProp = readOwnData(raw, 'reason');
    const reason = reasonProp.ok && isNonEmptyTrimmed(reasonProp.value) ? reasonProp.value : 'store_commit_rejected';
    return {
      ok: false,
      reason,
      retryable: reason === 'reentrant_region_store_operation' || reason === 'reentrant_region_port_operation',
    };
  }

  const cloned = cloneStrictJson(raw, false, 0, new Set());
  if (isRejectTag(cloned) || !isStrictPlainObject(cloned)) {
    return fail('store_invalid_result');
  }
  if (
    cloned.worldId !== expected.worldId ||
    cleanZero(cloned.domainId) !== expected.domainId ||
    cleanZero(cloned.floorId) !== expected.floorId ||
    cloned.regionId !== expected.regionId ||
    !isNonNegativeSafeInt(cloned.epoch) ||
    cleanZero(cloned.epoch) !== expected.epoch ||
    !isNonNegativeSafeInt(cloned.fromRevision) ||
    cleanZero(cloned.fromRevision) !== expected.fromRevision ||
    !isNonNegativeSafeInt(cloned.toRevision) ||
    cleanZero(cloned.toRevision) !== expected.fromRevision + expected.operationCount ||
    !isNonEmptyTrimmed(cloned.baseHash) ||
    !isNonEmptyTrimmed(cloned.resultHash) ||
    (expected.baseHash !== null && cloned.baseHash !== expected.baseHash) ||
    !Array.isArray(cloned.operations) ||
    cloned.operations.length !== expected.operationCount
  ) {
    return fail('store_invalid_result');
  }
  for (let i = 0; i < cloned.operations.length; i += 1) {
    const op = cloned.operations[i];
    if (
      !isStrictPlainObject(op) ||
      !isNonEmptyTrimmed(op.opId) ||
      !isNonNegativeSafeInt(op.revision) ||
      cleanZero(op.revision) !== expected.fromRevision + i + 1 ||
      (expected.kinds && op.kind !== expected.kinds[i]) ||
      (expected.entityIds && op.entityId !== expected.entityIds[i])
    ) {
      return fail('store_invalid_result');
    }
  }
  return { ok: true, patch: deepFreeze(cloned) };
}

function isSanctuaryRequest(params, regionId, catalog) {
  if (
    catalog.isSharedPublicHubId(regionId) ||
    catalog.resolveCanonicalHubId(regionId) !== null ||
    catalog.sharedPublicHubIds.includes(regionId) ||
    params.zoneScope === 'plot_local' ||
    params.authorityScope === 'plot_local' ||
    params.isInsidePersonalPlot === true ||
    isNonEmptyString(params.plotId) ||
    isNonEmptyString(params.leasedShopId) ||
    isNonEmptyString(params.premisesId) ||
    params.topologyLayer === 'L0_fixed_core'
  ) {
    return true;
  }
  if (params.hubId !== undefined && params.hubId !== null) {
    if (catalog.isSharedPublicHubId(params.hubId) || catalog.resolveCanonicalHubId(params.hubId) !== null) {
      return true;
    }
  }
  if (params.settlementId !== undefined && params.settlementId !== null) {
    if (catalog.isSharedPublicHubId(params.settlementId) || catalog.resolveCanonicalHubId(params.settlementId) !== null) {
      return true;
    }
  }
  if (params.worldPos !== undefined && params.worldPos !== null) {
    const wp = cloneStrictJson(params.worldPos, false, 0, new Set());
    if (!isRejectTag(wp) && isStrictPlainObject(wp)) {
      const policy = catalog.resolveZoneRealmPolicy({
        hubId: params.hubId || null,
        settlementId: params.settlementId || null,
        topologyLayer: params.topologyLayer || null,
        worldPos: wp,
      });
      if (policy && policy.realmScope === 'shared_hub_public') {
        return true;
      }
    }
  }
  return false;
}

function validateInventoryChange(raw, boundWorldId) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  const checked = readAllowedRecord(raw, INVENTORY_CHANGE_FIELDS, 'invalid_inventory_change', {
    checkPrivacy: true,
    unknownReason: 'invalid_inventory_change',
  });
  if (!checked.ok) return checked;
  const inv = checked.value;
  if (inv.ok === false) {
    return fail('unverified_inventory_change', 'Inventory change did not succeed');
  }
  if (inv.replay === true) {
    return fail('replayed_inventory_change', 'Replayed inventory receipt cannot emit a second inventory fact');
  }
  if (inv.committed !== true) {
    return fail('unverified_inventory_change', 'Inventory change requires committed: true verification');
  }
  if (!VALID_INVENTORY_KINDS.has(inv.kind)) {
    return fail('invalid_inventory_change', 'Unsupported inventory change operation kind');
  }
  if (!isValidText(inv.entityId, MAX_ID_LENGTH)) {
    return fail('invalid_inventory_change', 'inventoryChange.entityId must be a non-empty string');
  }
  if (!isValidText(inv.itemId, MAX_ID_LENGTH)) {
    return fail('invalid_inventory_change', 'inventoryChange.itemId must be a non-empty string');
  }
  if (!isSafeInt(inv.delta)) {
    return fail('invalid_inventory_change', 'inventoryChange.delta must be a safe integer');
  }
  if (inv.delta === 0) {
    return fail('empty_inventory_change', 'inventoryChange.delta must be non-zero');
  }
  if (!isValidText(inv.receiptId, MAX_ID_LENGTH)) {
    return fail('unverified_inventory_change', 'inventoryChange.receiptId is required');
  }
  if (inv.stockBefore !== undefined && !isNonNegativeSafeInt(inv.stockBefore)) {
    return fail('invalid_inventory_change', 'inventoryChange.stockBefore must be a non-negative safe integer');
  }
  if (inv.stockAfter !== undefined && !isNonNegativeSafeInt(inv.stockAfter)) {
    return fail('invalid_inventory_change', 'inventoryChange.stockAfter must be a non-negative safe integer');
  }
  if (inv.stockBefore !== undefined && inv.stockAfter !== undefined) {
    if (cleanZero(inv.stockBefore) + inv.delta !== cleanZero(inv.stockAfter)) {
      return fail('invalid_inventory_change', 'inventoryChange stockBefore + delta must equal stockAfter');
    }
  }
  if (inv.worldId !== undefined) {
    if (!isValidIdentityId(inv.worldId, 'world')) return fail('invalid_world_id');
    if (inv.worldId !== boundWorldId) return fail('cross_world_identity');
  }
  if (inv.reason !== undefined && !isValidText(inv.reason, 64)) {
    return fail('invalid_inventory_change', 'inventoryChange.reason must be a short trimmed string');
  }
  return {
    ok: true,
    value: {
      kind: inv.kind,
      entityId: inv.entityId,
      itemId: inv.itemId,
      delta: inv.delta,
      receiptId: inv.receiptId,
      ...(inv.stockBefore !== undefined ? { stockBefore: cleanZero(inv.stockBefore) } : {}),
      ...(inv.stockAfter !== undefined ? { stockAfter: cleanZero(inv.stockAfter) } : {}),
      ...(inv.reason !== undefined ? { reason: inv.reason } : {}),
    },
  };
}

function validateRestrictedDelta(raw, outerPeerIds, outerPassportIds, boundWorldId) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  const checked = readAllowedRecord(raw, RESTRICTED_DELTA_FIELDS, 'invalid_restricted_delta', {
    checkPrivacy: false,
    unknownReason: 'invalid_restricted_delta',
  });
  if (!checked.ok) return checked;
  const rd = checked.value;
  if (rd.redactedForNonParticipants === false) {
    return fail('conflicting_redaction_flag', 'restrictedDelta cannot set redactedForNonParticipants to false');
  }
  if (rd.redactedForNonParticipants !== undefined && rd.redactedForNonParticipants !== true) {
    return fail('invalid_redaction_flag');
  }
  if (!VALID_RESTRICTED_KINDS.has(rd.kind)) {
    return fail('invalid_restricted_delta', 'Unsupported restrictedDelta operation kind');
  }
  if (!isValidText(rd.entityId, MAX_ID_LENGTH)) {
    return fail('invalid_restricted_delta', 'restrictedDelta.entityId must be a non-empty string');
  }
  const peersRes = readParticipantList(rd.participantPeerIds, 'peer', 'invalid_participant_peer_ids');
  if (!peersRes.ok) return peersRes;
  const passportsRes = readParticipantList(
    rd.participantPassportIds,
    'passport',
    'invalid_participant_passport_ids'
  );
  if (!passportsRes.ok) return passportsRes;

  const participantPeerIds = peersRes.value !== null ? peersRes.value : outerPeerIds;
  const participantPassportIds = passportsRes.value !== null ? passportsRes.value : outerPassportIds;
  const hasAnyParticipant =
    (participantPeerIds !== null && participantPeerIds.length > 0) ||
    (participantPassportIds !== null && participantPassportIds.length > 0);
  if (!hasAnyParticipant) {
    return fail('missing_participants', 'restrictedDelta requires at least one participantPeerId or participantPassportId');
  }

  const clonedPayload = cloneStrictJson(rd.payload, false, 0, new Set());
  if (isRejectTag(clonedPayload) || !isStrictPlainObject(clonedPayload)) {
    return fail(
      isRejectTag(clonedPayload) && clonedPayload[REJECT_TAG] === 'dangerous_property'
        ? 'dangerous_property'
        : 'invalid_restricted_delta'
    );
  }
  const privacyIssue = scanPrivacyAndWorld(clonedPayload, true, boundWorldId);
  if (privacyIssue) {
    return fail(privacyIssue, 'restrictedDelta payload contains forbidden private or cross-world data');
  }
  return {
    ok: true,
    value: {
      kind: rd.kind,
      entityId: rd.entityId,
      payload: clonedPayload,
      participantPeerIds: participantPeerIds !== null ? participantPeerIds : null,
      participantPassportIds: participantPassportIds !== null ? participantPassportIds : null,
    },
  };
}

function buildCampaignSnapshot(campaign, stageLabelsZh) {
  return deepFreeze({
    campaignId: campaign.campaignId,
    worldId: campaign.worldId,
    regionId: campaign.regionId,
    regionNameZh: campaign.regionNameZh,
    campaignKind: campaign.campaignKind,
    titleZh: campaign.titleZh,
    stage: campaign.stage,
    stageLabelZh: stageLabelsZh[campaign.stage],
    stageProgress: campaign.stageProgress,
    stageGoalProgress: campaign.stageGoalProgress,
    startedAtGameDay: campaign.startedAtGameDay,
    updatedAtGameDay: campaign.updatedAtGameDay,
    activeSetpieceIds: campaign.activeSetpieceIds.slice(),
    everPlacedSetpieceIds: campaign.everPlacedSetpieceIds.slice(),
    contributionCount: campaign.contributionCount,
    stageHistory: campaign.stageHistory.slice(),
  });
}

function cloneCampaignMutable(campaign) {
  return {
    campaignId: campaign.campaignId,
    worldId: campaign.worldId,
    regionId: campaign.regionId,
    regionNameZh: campaign.regionNameZh,
    campaignKind: campaign.campaignKind,
    titleZh: campaign.titleZh,
    stage: campaign.stage,
    stageIndex: campaign.stageIndex,
    stageProgress: campaign.stageProgress,
    stageGoalProgress: campaign.stageGoalProgress,
    startedAtGameDay: campaign.startedAtGameDay,
    updatedAtGameDay: campaign.updatedAtGameDay,
    activeSetpieceIds: campaign.activeSetpieceIds.slice(),
    everPlacedSetpieceIds: campaign.everPlacedSetpieceIds.slice(),
    contributionCount: campaign.contributionCount,
    contributions: campaign.contributions.slice(),
    stageHistory: campaign.stageHistory.slice(),
  };
}

function buildSanitizedDraftOps(operations) {
  const publicOperations = [];
  const restrictedOperations = [];
  for (let i = 0; i < operations.length; i += 1) {
    const op = operations[i];
    if (op.redactedForNonParticipants === true) {
      restrictedOperations.push(
        deepFreeze({
          kind: op.kind,
          entityId: op.entityId,
          gameSeconds: op.gameSeconds,
          redactedForNonParticipants: true,
          participantPeerIds: op.participantPeerIds ? op.participantPeerIds.slice() : [],
          participantPassportIds: op.participantPassportIds ? op.participantPassportIds.slice() : [],
        })
      );
    } else {
      publicOperations.push(deepFreeze(deepClonePlain(op)));
    }
  }
  return {
    publicOperations: Object.freeze(publicOperations),
    restrictedOperations: Object.freeze(restrictedOperations),
  };
}

function buildReplayResultFromRecord(record, state, stageLabelsZh, cachedPatch) {
  const liveCampaign = state.campaigns.get(record.campaignId) || null;
  const campaignSnap = liveCampaign ? buildCampaignSnapshot(liveCampaign, stageLabelsZh) : null;
  const patch = cachedPatch || null;
  const patches = patch ? Object.freeze([patch]) : Object.freeze([]);
  if (record.action === 'start') {
    return Object.freeze({
      ok: true,
      replay: true,
      campaign: campaignSnap,
      deltaPatch: patch,
      deltaPatches: patches,
      commandId: record.commandId,
    });
  }
  if (record.action === 'advance') {
    if (record.outcome.alreadyCompleted === true) {
      return Object.freeze({
        ok: true,
        alreadyCompleted: true,
        replay: true,
        campaign: campaignSnap,
        deltaPatch: null,
        commandId: record.commandId,
      });
    }
    return Object.freeze({
      ok: true,
      replay: true,
      previousStage: record.outcome.previousStage,
      currentStage: record.outcome.currentStage,
      campaign: campaignSnap,
      deltaPatch: patch,
      deltaPatches: patches,
      commandId: record.commandId,
    });
  }
  const bucket = state.journalByPassport.get(record.outcome.contribution.passportId) || null;
  const journalEntry = bucket
    ? bucket.find((e) => e.entryId === record.outcome.journalEntryId) || null
    : null;
  return Object.freeze({
    ok: true,
    replay: true,
    zeroCombatRoute: true,
    forcedCombatPull: false,
    enemyRaidCount: 0,
    contribution: deepFreeze(deepClonePlain(record.outcome.contribution)),
    stageAdvanced: record.outcome.stageAdvanced,
    currentStage: record.outcome.currentStage,
    deltaPatches: patches,
    deltaPatch: patch,
    rewardRequests: deepFreeze(deepClonePlain(record.outcome.rewardRequests)),
    journalEntry,
    campaign: campaignSnap,
    commandId: record.commandId,
  });
}

function sanitizeEventPatch(patch) {
  if (!patch) return null;
  const ops = patch.operations.map((op) => {
    if (op.redactedForNonParticipants === true) {
      return Object.freeze({
        opId: op.opId,
        kind: op.kind,
        entityId: op.entityId,
        revision: op.revision,
        gameSeconds: op.gameSeconds,
        redactedForNonParticipants: true,
      });
    }
    return deepFreeze(deepClonePlain(op));
  });
  return Object.freeze({
    worldId: patch.worldId,
    domainId: patch.domainId,
    floorId: patch.floorId,
    regionId: patch.regionId,
    epoch: patch.epoch,
    baseHash: patch.baseHash,
    fromRevision: patch.fromRevision,
    toRevision: patch.toRevision,
    operations: Object.freeze(ops),
    resultHash: patch.resultHash,
    ...(patch.encodedBytes !== undefined ? { encodedBytes: patch.encodedBytes } : {}),
  });
}

function computeNextStage(campaign, catalog) {
  const previousStage = campaign.stage;
  const nextIndex = campaign.stageIndex + 1;
  const nextStage =
    nextIndex < catalog.evolutionStages.length
      ? catalog.evolutionStages[nextIndex]
      : 'completed_peaceful';
  const nextSetpieces =
    nextStage === 'completed_peaceful'
      ? catalog.setpieceManifest.filter(
          (s) =>
            s.assetId === 'c8_war_fallen_heroes_memorial' ||
            s.assetId === 'c8_war_homecoming_waypost'
        )
      : catalog.getSetpiecesForStage(nextStage, campaign.campaignKind);
  return { previousStage, nextIndex, nextStage, nextSetpieces };
}

function buildStageTransitionOps(campaignId, regionId, packId, previousStage, nextStage, prevActiveIds, nextSetpieces, gameSeconds, opIdentity) {
  const prevSet = new Set(prevActiveIds);
  const nextIds = nextSetpieces.map((s) => s.assetId);
  const nextSet = new Set(nextIds);
  const removedIds = prevActiveIds.filter((id) => !nextSet.has(id));
  const addedSetpieces = nextSetpieces.filter((s) => !prevSet.has(s.assetId));

  const ops = [];
  for (let i = 0; i < removedIds.length; i += 1) {
    const assetId = removedIds[i];
    ops.push({
      kind: 'plot.object.removed',
      entityId: `${campaignId}_${assetId}`,
      gameSeconds,
      ...opIdentity,
      payload: {
        campaignId,
        packId,
        assetId,
        removedFromStage: previousStage,
      },
    });
  }
  for (let i = 0; i < addedSetpieces.length; i += 1) {
    const sp = addedSetpieces[i];
    ops.push({
      kind: 'plot.object.placed',
      entityId: `${campaignId}_${sp.assetId}`,
      gameSeconds,
      ...opIdentity,
      payload: {
        campaignId,
        packId: sp.packId,
        assetId: sp.assetId,
        nameZh: sp.nameZh,
        stage: nextStage,
        nonCombatHook: sp.nonCombatHook,
      },
    });
  }
  ops.push({
    kind: 'world.flag.set',
    entityId: stageFlagEntityId(campaignId, previousStage),
    gameSeconds,
    ...opIdentity,
    payload: { value: false },
  });
  ops.push({
    kind: 'world.flag.set',
    entityId: stageFlagEntityId(campaignId, nextStage),
    gameSeconds,
    ...opIdentity,
    payload: { value: true },
  });
  if (
    nextStage === 'relief_pacification' ||
    nextStage === 'postwar_rebuild' ||
    nextStage === 'completed_peaceful'
  ) {
    ops.push({
      kind: 'settlement.prosperity.changed',
      entityId: `settlement_${regionId}`,
      gameSeconds,
      ...opIdentity,
      payload: {
        campaignId,
        stage: nextStage,
        prosperityState:
          nextStage === 'completed_peaceful'
            ? 'flourishing'
            : nextStage === 'postwar_rebuild'
              ? 'rebuilding'
              : 'stabilizing',
      },
    });
  }
  return { ops, nextIds };
}

function buildStandalonePatch(state, config, regionId, epoch, operations, baseCounter) {
  let revState = state.regionRevisions.get(regionId) || null;
  let fromRevision = 0;
  let baseHash;
  if (revState) {
    fromRevision = revState.revision;
    baseHash = revState.stateHash;
  } else {
    baseHash = computeDeterministicHash128(
      `cinder:region_base:v1:${config.worldId}:${config.domainId}:${config.floorId}:${regionId}:rev0`
    );
  }
  let runningRevision = fromRevision;
  let opCounter = baseCounter;
  const committedOps = new Array(operations.length);
  for (let i = 0; i < operations.length; i += 1) {
    const spec = operations[i];
    runningRevision += 1;
    opCounter += 1;
    committedOps[i] = deepFreeze({
      opId: `op_wf_${opCounter}_${runningRevision}`,
      kind: spec.kind,
      entityId: spec.entityId,
      actorId: spec.actorId || null,
      passportId: spec.passportId || null,
      revision: runningRevision,
      gameSeconds: spec.gameSeconds,
      payload: deepClonePlain(spec.payload),
      redactedForNonParticipants: spec.redactedForNonParticipants === true,
    });
  }
  const opDigestInput = committedOps
    .map((op) => `${op.revision}:${op.kind}:${op.entityId}:${canonicalJson(op.payload)}`)
    .join('|');
  const resultHash = computeDeterministicHash128(
    `cinder:region_delta:v1:${baseHash}:${fromRevision}->${runningRevision}:${opDigestInput}`
  );
  const patch = Object.freeze({
    worldId: config.worldId,
    domainId: config.domainId,
    floorId: config.floorId,
    regionId,
    epoch,
    baseHash,
    fromRevision,
    toRevision: runningRevision,
    operations: Object.freeze(committedOps),
    resultHash,
  });
  return { patch, nextOpCounter: opCounter, nextRevisionState: { revision: runningRevision, stateHash: resultHash } };
}

function buildStatusReport(mode, writeBlocked, reason, anchorsMap) {
  const regionEntries = [];
  const pendingRegions = [];
  const mismatchedRegions = [];
  const anchors = Array.from(anchorsMap.values()).sort((a, b) => compareAscii(a.regionId, b.regionId));
  for (let i = 0; i < anchors.length; i += 1) {
    const a = anchors[i];
    if (a.status === 'pending_evidence' || a.status === 'unverified_successor' || a.status === 'unverified_legacy') {
      pendingRegions.push(a.regionId);
    } else if (a.status === 'epoch_mismatch' || a.status === 'hash_mismatch' || a.status === 'mismatch') {
      mismatchedRegions.push(a.regionId);
    }
    regionEntries.push(
      Object.freeze({
        regionId: a.regionId,
        domainId: a.domainId,
        floorId: a.floorId,
        epoch: a.epoch,
        revision: a.revision,
        stateHash: a.stateHash,
        source: a.source,
        lastCheckpointRevision: a.lastCheckpointRevision,
        earliestLogFromRevision: a.earliestLogFromRevision,
        status: a.status,
        writeBlocked: a.writeBlocked,
        blockReason: a.blockReason,
      })
    );
  }
  return Object.freeze({
    mode,
    writeBlocked,
    reason: writeBlocked ? reason || 'warfront_write_blocked' : null,
    pendingRegions: Object.freeze(pendingRegions),
    mismatchedRegions: Object.freeze(mismatchedRegions),
    regions: Object.freeze(regionEntries),
  });
}

function verifyWorldFlagsConsistentWithCampaigns(snapshotData, campaignsForRegion, catalog) {
  if (!snapshotData || !isStrictPlainObject(snapshotData.worldFlags)) return true;
  const flags = snapshotData.worldFlags;
  const allStages = [...catalog.evolutionStages, 'completed_peaceful'];
  for (let i = 0; i < campaignsForRegion.length; i += 1) {
    const c = campaignsForRegion[i];
    let activeFlagSeen = null;
    for (let s = 0; s < allStages.length; s += 1) {
      const st = allStages[s];
      const key = stageFlagEntityId(c.campaignId, st);
      if (hasOwn(flags, key) && flags[key] === true) {
        if (activeFlagSeen !== null) return false;
        activeFlagSeen = st;
      }
    }
    if (activeFlagSeen !== c.stage) return false;
  }
  return true;
}

function invokeOptionalVerifier(fn, arg) {
  try {
    const res = fn(arg);
    if (hasThenableShape(res)) {
      suppressPromiseRejection(res);
      return { ok: false, async: true, value: null };
    }
    return { ok: true, async: false, value: res };
  } catch (error) {
    return { ok: false, async: false, reason: extractErrorReason(error, 'verifier_error'), value: null };
  }
}

function evaluateSingleAnchor(anchor, port, portCheck, config, campaignsForRegion, catalog, verifyContinuity, legacyMigrationProof) {
  const regionKey = {
    worldId: config.worldId,
    domainId: config.domainId,
    floorId: config.floorId,
    regionId: anchor.regionId,
  };
  if (!port) {
    if (anchor.source === 'shared') {
      return {
        anchor: { ...anchor, status: 'pending_evidence', writeBlocked: true, blockReason: 'missing_region_port' },
        fatal: null,
      };
    }
    return {
      anchor: { ...anchor, status: 'verified', writeBlocked: false, blockReason: null },
      fatal: null,
    };
  }

  const live = readLiveSnapshot(port, portCheck, regionKey, anchor.regionId);
  if (!live.ok) {
    if (
      live.reason === 'stale_world_id' ||
      live.reason === 'cross_world_identity' ||
      live.reason === 'invalid_store' ||
      live.reason === 'store_async_unsupported'
    ) {
      return { anchor: null, fatal: live };
    }
    return {
      anchor: { ...anchor, status: 'pending_evidence', writeBlocked: true, blockReason: live.reason },
      fatal: null,
    };
  }

  const anchorView = Object.freeze({
    regionId: anchor.regionId,
    domainId: anchor.domainId,
    floorId: anchor.floorId,
    epoch: anchor.epoch,
    revision: anchor.revision,
    stateHash: anchor.stateHash,
    source: anchor.source,
    lastCheckpointRevision: anchor.lastCheckpointRevision,
    earliestLogFromRevision: anchor.earliestLogFromRevision,
  });
  const liveView = Object.freeze({
    exists: live.exists,
    regionKey: live.regionKey,
    epoch: live.epoch,
    revision: live.revision,
    stateHash: live.stateHash,
    lastCheckpointRevision: live.lastCheckpointRevision,
    earliestLogFromRevision: live.earliestLogFromRevision,
    snapshotData: live.snapshotData,
  });

  if (anchor.source === 'legacy_standalone') {
    if (!legacyMigrationProof) {
      return {
        anchor: {
          ...anchor,
          status: 'unverified_legacy',
          writeBlocked: true,
          blockReason: 'unverified_legacy_migration',
        },
        fatal: null,
      };
    }
    const proofCall = invokeOptionalVerifier(legacyMigrationProof, {
      anchor: anchorView,
      snapshot: liveView,
      regionKey: live.regionKey,
    });
    if (!proofCall.ok || !isStrictPlainObject(proofCall.value)) {
      return {
        anchor: {
          ...anchor,
          status: 'unverified_legacy',
          writeBlocked: true,
          blockReason: proofCall.async ? 'async_callback_unsupported' : 'unverified_legacy_migration',
        },
        fatal: null,
      };
    }
    const pv = proofCall.value;
    const okP = readOwnData(pv, 'ok');
    const mappedP = readOwnData(pv, 'mapped');
    const epP = readOwnData(pv, 'targetEpoch');
    const revP = readOwnData(pv, 'targetRevision');
    const hashP = readOwnData(pv, 'targetStateHash');
    if (
      !okP.ok || okP.value !== true ||
      !mappedP.ok || mappedP.value !== true ||
      !epP.ok || !isNonNegativeSafeInt(epP.value) ||
      !revP.ok || !isNonNegativeSafeInt(revP.value) ||
      !hashP.ok || !isNonEmptyTrimmed(hashP.value) ||
      !live.exists
    ) {
      return {
        anchor: {
          ...anchor,
          status: 'unverified_legacy',
          writeBlocked: true,
          blockReason: 'unverified_legacy_migration',
        },
        fatal: null,
      };
    }
    const mappedAnchor = {
      ...anchor,
      epoch: cleanZero(epP.value),
      revision: cleanZero(revP.value),
      stateHash: hashP.value,
      source: 'shared',
    };
    if (live.epoch !== mappedAnchor.epoch) {
      return {
        anchor: { ...anchor, status: 'epoch_mismatch', writeBlocked: true, blockReason: 'stale_epoch' },
        fatal: null,
      };
    }
    if (live.revision === mappedAnchor.revision && live.stateHash === mappedAnchor.stateHash) {
      return {
        anchor: {
          ...mappedAnchor,
          lastCheckpointRevision: live.lastCheckpointRevision,
          earliestLogFromRevision: live.earliestLogFromRevision,
          status: 'verified',
          writeBlocked: false,
          blockReason: null,
        },
        fatal: null,
      };
    }
    if (live.revision > mappedAnchor.revision && verifyContinuity) {
      const cont = invokeOptionalVerifier(verifyContinuity, {
        anchor: Object.freeze({ ...mappedAnchor }),
        snapshot: liveView,
        regionKey: live.regionKey,
      });
      if (cont.ok && isStrictPlainObject(cont.value)) {
        const cOk = readOwnData(cont.value, 'ok');
        const cFlag = readOwnData(cont.value, 'continuous');
        if (
          cOk.ok &&
          cOk.value === true &&
          cFlag.ok &&
          cFlag.value === true &&
          verifyWorldFlagsConsistentWithCampaigns(live.snapshotData, campaignsForRegion, catalog)
        ) {
          return {
            anchor: {
              ...mappedAnchor,
              epoch: live.epoch,
              revision: live.revision,
              stateHash: live.stateHash,
              lastCheckpointRevision: live.lastCheckpointRevision,
              earliestLogFromRevision: live.earliestLogFromRevision,
              status: 'verified',
              writeBlocked: false,
              blockReason: null,
            },
            fatal: null,
          };
        }
      }
    }
    return {
      anchor: {
        ...anchor,
        status: 'unverified_legacy',
        writeBlocked: true,
        blockReason: 'unverified_legacy_migration',
      },
      fatal: null,
    };
  }

  if (!live.exists) {
    return {
      anchor: {
        ...anchor,
        status: 'pending_evidence',
        writeBlocked: true,
        blockReason: 'missing_region_evidence',
      },
      fatal: null,
    };
  }
  if (live.epoch !== anchor.epoch) {
    return {
      anchor: {
        ...anchor,
        status: 'epoch_mismatch',
        writeBlocked: true,
        blockReason: 'stale_epoch',
      },
      fatal: null,
    };
  }
  if (live.revision < anchor.revision) {
    return {
      anchor: {
        ...anchor,
        status: 'pending_evidence',
        writeBlocked: true,
        blockReason: 'store_behind_anchor',
      },
      fatal: null,
    };
  }
  if (live.revision === anchor.revision) {
    if (live.stateHash === anchor.stateHash) {
      return {
        anchor: {
          ...anchor,
          lastCheckpointRevision: live.lastCheckpointRevision,
          earliestLogFromRevision: live.earliestLogFromRevision,
          status: 'verified',
          writeBlocked: false,
          blockReason: null,
        },
        fatal: null,
      };
    }
    return {
      anchor: {
        ...anchor,
        status: 'hash_mismatch',
        writeBlocked: true,
        blockReason: 'anchor_hash_mismatch',
      },
      fatal: null,
    };
  }

  // live.revision > anchor.revision: only resume writing if continuity is explicitly proved.
  if (!verifyContinuity) {
    return {
      anchor: {
        ...anchor,
        status: 'unverified_successor',
        writeBlocked: true,
        blockReason: 'unverified_region_successor',
      },
      fatal: null,
    };
  }
  const cont = invokeOptionalVerifier(verifyContinuity, {
    anchor: anchorView,
    snapshot: liveView,
    regionKey: live.regionKey,
  });
  if (!cont.ok || !isStrictPlainObject(cont.value)) {
    return {
      anchor: {
        ...anchor,
        status: 'unverified_successor',
        writeBlocked: true,
        blockReason: cont.async ? 'async_callback_unsupported' : 'unverified_region_successor',
      },
      fatal: null,
    };
  }
  const cOk = readOwnData(cont.value, 'ok');
  const cFlag = readOwnData(cont.value, 'continuous');
  const cReason = readOwnData(cont.value, 'reason');
  if (!cOk.ok || cOk.value !== true || !cFlag.ok || cFlag.value !== true) {
    return {
      anchor: {
        ...anchor,
        status: 'unverified_successor',
        writeBlocked: true,
        blockReason: cReason.ok && isNonEmptyTrimmed(cReason.value) ? cReason.value : 'unverified_region_successor',
      },
      fatal: null,
    };
  }
  if (!verifyWorldFlagsConsistentWithCampaigns(live.snapshotData, campaignsForRegion, catalog)) {
    return {
      anchor: {
        ...anchor,
        status: 'hash_mismatch',
        writeBlocked: true,
        blockReason: 'anchor_hash_mismatch',
      },
      fatal: null,
    };
  }
  return {
    anchor: {
      ...anchor,
      epoch: live.epoch,
      revision: live.revision,
      stateHash: live.stateHash,
      lastCheckpointRevision: live.lastCheckpointRevision,
      earliestLogFromRevision: live.earliestLogFromRevision,
      status: 'verified',
      writeBlocked: false,
      blockReason: null,
    },
    fatal: null,
  };
}

function summarizeWriteBlock(anchorsMap, sourceMode, liveMode, campaignCount = 0) {
  if (sourceMode === 'shared' && liveMode === 'standalone') {
    return { writeBlocked: true, reason: 'missing_region_port' };
  }
  if (sourceMode === 'standalone' && liveMode === 'shared' && anchorsMap.size === 0 && campaignCount > 0) {
    return { writeBlocked: true, reason: 'unverified_legacy_migration' };
  }
  let firstReason = null;
  const anchors = Array.from(anchorsMap.values()).sort((a, b) => compareAscii(a.regionId, b.regionId));
  for (let i = 0; i < anchors.length; i += 1) {
    if (anchors[i].writeBlocked) {
      firstReason = anchors[i].blockReason || 'warfront_write_blocked';
      break;
    }
  }
  return {
    writeBlocked: firstReason !== null,
    reason: firstReason,
  };
}

function checkDirectorWritable(host) {
  if (host.isDisposed()) return fail('disposed', 'WarfrontAndCalamityDirector has been disposed');
  if (host.isBusy() || host.isNotifying()) {
    return fail('reentrant_warfront_operation', 'Re-entrant warfront mutation is rejected');
  }
  return null;
}

/**
 * Prepares a pure, immutable warfront mutation draft (`start`, `advance`, or `contribute`),
 * stages all single-region operations through the bound `WarfrontRegionPort` (in shared mode),
 * and returns a synchronous frozen `{ ok: true, replay, draft, commit, cancel }` handle.
 *
 * @param {object} host Private director host bridge
 * @param {'start' | 'advance' | 'contribute'} action
 * @param {unknown} rawParams
 */
export function prepareWarfrontMutation(host, action, rawParams) {
  if (!VALID_ACTIONS.has(action)) {
    return fail('invalid_params', 'Unsupported warfront action');
  }
  const guardErr = checkDirectorWritable(host);
  if (guardErr) return guardErr;

  const config = host.getConfig();
  const state = host.getState();
  const catalog = host.catalog;
  const port = host.getPort();
  const isShared = port !== null;

  const inputObj = rawParams === undefined ? {} : rawParams;
  const allowedFields =
    action === 'start'
      ? START_ALLOWED_FIELDS
      : action === 'advance'
        ? ADVANCE_ALLOWED_FIELDS
        : CONTRIBUTE_ALLOWED_FIELDS;

  const checked = readAllowedRecord(inputObj, allowedFields, 'invalid_params', {
    checkPrivacy: true,
    unknownReason: 'unknown_field',
  });
  if (!checked.ok) return checked;
  const params = checked.value;

  // Authority & visitor checks (never permit per-call escalation from a guest director).
  if (params.authority !== undefined) {
    if (typeof params.authority !== 'string' || !VALID_AUTHORITIES.has(params.authority)) {
      return fail('invalid_authority', 'authority must be solo, host, or guest');
    }
  }
  if (config.authority === 'guest' || params.authority === 'guest') {
    return fail('guest_authority', 'Guest authority cannot mutate authoritative warfront state');
  }

  if (state.writeBlocked) {
    return fail(
      state.writeBlockedReason || 'warfront_write_blocked',
      'Warfront director is read-only pending shared region verification'
    );
  }

  // World & partition binding checks.
  if (params.worldId !== undefined) {
    if (!isValidIdentityId(params.worldId, 'world')) return fail('invalid_world_id');
    if (params.worldId !== config.worldId) {
      return fail('cross_world_identity', 'Request worldId does not match director worldId');
    }
  }
  if (params.domainId !== undefined) {
    if (!isSafeInt(params.domainId)) return fail('invalid_domain_id');
    if (cleanZero(params.domainId) !== config.domainId) {
      return fail('region_partition_mismatch', 'Request domainId does not match director domainId');
    }
  }
  if (params.floorId !== undefined) {
    if (!isSafeInt(params.floorId)) return fail('invalid_floor_id');
    if (cleanZero(params.floorId) !== config.floorId) {
      return fail('region_partition_mismatch', 'Request floorId does not match director floorId');
    }
  }

  if (params.worldPos !== undefined && params.worldPos !== null) {
    const wpCheck = cloneStrictJson(params.worldPos, false, 0, new Set());
    if (isRejectTag(wpCheck) || !isStrictPlainObject(wpCheck)) {
      return fail(
        isRejectTag(wpCheck) && wpCheck[REJECT_TAG] === 'dangerous_property'
          ? 'dangerous_property'
          : 'invalid_params',
        'worldPos must be a plain object with finite coordinates'
      );
    }
    const wpPrivacy = scanPrivacyAndWorld(wpCheck, false, config.worldId);
    if (wpPrivacy) return fail(wpPrivacy);
  }

  // Optional explicit concurrency hints.
  let requestedEpoch = null;
  if (params.expectedEpoch !== undefined && params.epoch !== undefined) {
    if (!isNonNegativeSafeInt(params.expectedEpoch) || !isNonNegativeSafeInt(params.epoch)) {
      return fail('invalid_epoch');
    }
    if (cleanZero(params.expectedEpoch) !== cleanZero(params.epoch)) {
      return fail('invalid_epoch', 'Conflicting epoch and expectedEpoch');
    }
    requestedEpoch = cleanZero(params.expectedEpoch);
  } else if (params.expectedEpoch !== undefined) {
    if (!isNonNegativeSafeInt(params.expectedEpoch)) return fail('invalid_epoch');
    requestedEpoch = cleanZero(params.expectedEpoch);
  } else if (params.epoch !== undefined) {
    if (!isNonNegativeSafeInt(params.epoch)) return fail('invalid_epoch');
    requestedEpoch = cleanZero(params.epoch);
  }

  let requestedRevision = null;
  if (params.expectedRevision !== undefined) {
    if (!isNonNegativeSafeInt(params.expectedRevision)) return fail('invalid_expected_revision');
    requestedRevision = cleanZero(params.expectedRevision);
  }

  const hasRequestedBaseHash = hasOwn(params, 'expectedBaseHash') && params.expectedBaseHash !== undefined;
  let requestedBaseHash = null;
  if (hasRequestedBaseHash) {
    if (params.expectedBaseHash !== null) {
      if (!isNonEmptyTrimmed(params.expectedBaseHash)) return fail('invalid_base_hash');
      requestedBaseHash = params.expectedBaseHash;
    } else if (requestedRevision !== null && requestedRevision !== 0) {
      return fail('missing_base_hash');
    }
  }

  // Optional commandId.
  let commandId = null;
  if (params.commandId !== undefined && params.commandId !== null) {
    if (!isValidCommandId(params.commandId)) {
      return fail('invalid_command_id', 'commandId must be a non-empty trimmed string');
    }
    commandId = params.commandId;
  }

  // Actor / passport / peer / participant identity checks.
  let actorId = null;
  if (params.actorId !== undefined && params.actorId !== null) {
    if (!isValidIdentityId(params.actorId, 'actor')) {
      return fail('invalid_actor_id', 'actorId must be a canonical actor_* identity');
    }
    actorId = params.actorId;
  }
  let passportId = null;
  if (params.passportId !== undefined && params.passportId !== null) {
    if (!isValidIdentityId(params.passportId, 'passport')) {
      return fail('invalid_passport_id', 'passportId must be a canonical pass_* identity');
    }
    passportId = params.passportId;
  }
  if (action === 'contribute' && passportId === null) {
    return fail('invalid_passport_id', 'contributeReliefOrRebuild requires a valid passportId');
  }
  let peerId = null;
  if (params.peerId !== undefined && params.peerId !== null) {
    if (!isValidIdentityId(params.peerId, 'peer')) {
      return fail('invalid_peer_id', 'peerId must be a canonical peer_* identity');
    }
    peerId = params.peerId;
  }

  const peerListRes = readParticipantList(
    params.participantPeerIds,
    'peer',
    'invalid_participant_peer_ids'
  );
  if (!peerListRes.ok) return peerListRes;
  const passportListRes = readParticipantList(
    params.participantPassportIds,
    'passport',
    'invalid_participant_passport_ids'
  );
  if (!passportListRes.ok) return passportListRes;
  const outerPeerIds = peerListRes.value;
  const outerPassportIds = passportListRes.value;

  if (
    params.redactedForNonParticipants !== undefined &&
    typeof params.redactedForNonParticipants !== 'boolean'
  ) {
    return fail('invalid_redaction_flag');
  }
  const hasOuterParticipants = Boolean(
    (outerPeerIds !== null && outerPeerIds.length > 0) ||
      (outerPassportIds !== null && outerPassportIds.length > 0)
  );
  if (hasOuterParticipants && params.redactedForNonParticipants === false) {
    return fail('conflicting_redaction_flag');
  }

  const restrictedRes = validateRestrictedDelta(
    params.restrictedDelta,
    outerPeerIds,
    outerPassportIds,
    config.worldId
  );
  if (!restrictedRes.ok) return restrictedRes;
  const restrictedDelta = restrictedRes.value;

  const restrictPrimaryOp =
    params.redactedForNonParticipants === true ||
    (hasOuterParticipants && restrictedDelta === null);
  if (restrictPrimaryOp && !hasOuterParticipants && passportId === null) {
    return fail('missing_participants', 'redactedForNonParticipants requires explicit participant IDs or passportId');
  }

  // Validate gameDay / gameSeconds.
  const hasGameDay = params.gameDay !== undefined && params.gameDay !== null;
  let normalizedRawGameDay = null;
  if (hasGameDay) {
    if (isShared) {
      if (!isPositiveSafeInt(params.gameDay)) return fail('invalid_game_day');
      normalizedRawGameDay = params.gameDay;
    } else {
      const n = Number(params.gameDay);
      if (!Number.isFinite(n) || n < 0) return fail('invalid_game_day');
      normalizedRawGameDay = Math.max(1, Math.floor(n));
    }
  }
  const hasGameSeconds = params.gameSeconds !== undefined && params.gameSeconds !== null;
  let normalizedRawGameSeconds = null;
  if (hasGameSeconds) {
    if (typeof params.gameSeconds !== 'number' || !Number.isFinite(params.gameSeconds) || params.gameSeconds < 0) {
      return fail('invalid_game_seconds');
    }
    normalizedRawGameSeconds = cleanZero(params.gameSeconds);
  }

  // Action-specific parameter checks and pure campaign resolution.
  let regionId;
  let campaignId;
  let existingCampaign = null;
  let canonicalInput;

  // Derived variables per action.
  let resolvedCampaignKind = null;
  let resolvedRegionNameZh = null;
  let resolvedTitleZh = null;
  let resolvedStageGoal = null;
  let resolvedSupplySpec = null;
  let resolvedQuantity = null;
  let resolvedTargetSetpiece = null;
  let resolvedAutoAdvance = true;
  let resolvedInventoryChange = null;

  if (action === 'start') {
    if (!isValidRegionId(params.regionId, isShared)) {
      return fail('invalid_region_id', 'regionId is required');
    }
    regionId = isShared ? params.regionId : params.regionId.trim();
    if (isSanctuaryRequest(params, regionId, catalog)) {
      return fail(
        'sanctuary_region_protected',
        'L0 shared public hubs and plot_local personal estates are strictly exempt from warfront or calamity raids'
      );
    }
    if (params.campaignKind !== undefined) {
      if (typeof params.campaignKind !== 'string' || !catalog.campaignKinds.includes(params.campaignKind)) {
        return fail('invalid_campaign_kind', 'Unsupported campaignKind');
      }
      resolvedCampaignKind = params.campaignKind;
    } else {
      resolvedCampaignKind = 'calamity_tide';
    }
    if (params.regionNameZh !== undefined) {
      if (!isValidText(params.regionNameZh, 64)) return fail('invalid_params', 'Invalid regionNameZh');
      resolvedRegionNameZh = params.regionNameZh;
    } else {
      resolvedRegionNameZh = '外域边境';
    }
    if (params.titleZh !== undefined) {
      if (!isValidText(params.titleZh, 64)) return fail('invalid_params', 'Invalid titleZh');
      resolvedTitleZh = params.titleZh;
    } else {
      resolvedTitleZh = resolvedCampaignKind === 'realm_war' ? '边关烽燧战线' : '紫晶裂隙灾潮';
    }
    if (params.stageGoalProgress !== undefined) {
      if (isShared) {
        if (!isPositiveSafeInt(params.stageGoalProgress)) return fail('invalid_stage_goal');
        resolvedStageGoal = params.stageGoalProgress;
      } else {
        const g = Number(params.stageGoalProgress);
        if (!Number.isFinite(g) || g <= 0) return fail('invalid_stage_goal');
        resolvedStageGoal = Math.floor(g);
      }
    } else {
      resolvedStageGoal = config.defaultStageGoal;
    }
    const startDay = normalizedRawGameDay !== null ? normalizedRawGameDay : 1;
    if (params.campaignId !== undefined) {
      if (!isValidCampaignId(params.campaignId)) {
        return fail('invalid_campaign_id', 'campaignId must match safe identifier characters');
      }
      campaignId = params.campaignId;
    } else {
      campaignId = createEncounterId({
        deterministicSeed: `warfront:${config.worldId}:${regionId}:${resolvedCampaignKind}:day${startDay}`,
      });
    }
    canonicalInput = {
      action: 'start',
      regionId,
      campaignKind: resolvedCampaignKind,
      regionNameZh: resolvedRegionNameZh,
      titleZh: resolvedTitleZh,
      stageGoalProgress: resolvedStageGoal,
      gameDay: normalizedRawGameDay,
      gameSeconds: normalizedRawGameSeconds,
      actorId,
      passportId,
      peerId,
      participantPeerIds: outerPeerIds,
      participantPassportIds: outerPassportIds,
      redactedForNonParticipants: params.redactedForNonParticipants ?? null,
      restrictedDelta,
    };
  } else {
    if (typeof params.campaignId !== 'string' || params.campaignId.trim().length === 0) {
      return fail('unknown_campaign', 'Campaign not found');
    }
    campaignId = params.campaignId.trim();
    existingCampaign = state.campaigns.get(campaignId) || null;
    if (!existingCampaign) {
      return fail('unknown_campaign', 'Campaign not found');
    }
    regionId = existingCampaign.regionId;
    if (params.regionId !== undefined) {
      if (!isValidRegionId(params.regionId, isShared)) return fail('invalid_region_id');
      const reqRegion = isShared ? params.regionId : params.regionId.trim();
      if (reqRegion !== regionId) {
        return fail('region_mismatch', 'Request regionId does not match campaign regionId');
      }
    }
    if (isSanctuaryRequest(params, regionId, catalog)) {
      return fail(
        'sanctuary_region_protected',
        'L0 shared public hubs and plot_local personal estates are strictly exempt from warfront or calamity raids'
      );
    }

    if (action === 'advance') {
      canonicalInput = {
        action: 'advance',
        campaignId,
        regionId,
        gameDay: normalizedRawGameDay,
        gameSeconds: normalizedRawGameSeconds,
        actorId,
        passportId,
        peerId,
        participantPeerIds: outerPeerIds,
        participantPassportIds: outerPassportIds,
        redactedForNonParticipants: params.redactedForNonParticipants ?? null,
        restrictedDelta,
      };
    } else {
      if (params.supplyKind !== undefined) {
        if (typeof params.supplyKind !== 'string' || !hasOwn(catalog.contributionCatalog, params.supplyKind)) {
          return fail('invalid_supply_kind', 'Unsupported relief supplyKind');
        }
        resolvedSupplySpec = catalog.contributionCatalog[params.supplyKind];
      } else if (isShared) {
        return fail('invalid_supply_kind', 'supplyKind is required');
      } else {
        resolvedSupplySpec = catalog.contributionCatalog.hot_porridge;
      }

      if (params.quantity !== undefined) {
        if (isShared) {
          if (!isPositiveSafeInt(params.quantity) || params.quantity > 10) {
            return fail('invalid_quantity', 'quantity must be an integer between 1 and 10');
          }
          resolvedQuantity = params.quantity;
        } else {
          const q = Number(params.quantity);
          if (!Number.isFinite(q)) return fail('invalid_quantity');
          resolvedQuantity = Math.max(1, Math.min(10, Math.floor(q) || 1));
        }
      } else {
        resolvedQuantity = 1;
      }

      if (params.targetSetpieceId !== undefined) {
        if (typeof params.targetSetpieceId !== 'string' || !catalog.setpieceById.has(params.targetSetpieceId.trim())) {
          return fail('invalid_setpiece_id', 'Unknown targetSetpieceId');
        }
        resolvedTargetSetpiece = catalog.setpieceById.get(params.targetSetpieceId.trim());
      } else {
        resolvedTargetSetpiece = catalog.setpieceById.get(resolvedSupplySpec.preferredSetpieceIds[0]);
      }

      if (params.autoAdvanceOnGoal !== undefined && typeof params.autoAdvanceOnGoal !== 'boolean') {
        return fail('invalid_params', 'autoAdvanceOnGoal must be a boolean');
      }
      resolvedAutoAdvance = params.autoAdvanceOnGoal !== false;

      const invRes = validateInventoryChange(params.inventoryChange, config.worldId);
      if (!invRes.ok) return invRes;
      resolvedInventoryChange = invRes.value;

      canonicalInput = {
        action: 'contribute',
        campaignId,
        regionId,
        passportId,
        actorId,
        peerId,
        supplyKind: resolvedSupplySpec.supplyKind,
        quantity: resolvedQuantity,
        targetSetpieceId: resolvedTargetSetpiece.assetId,
        autoAdvanceOnGoal: resolvedAutoAdvance,
        inventoryChange: resolvedInventoryChange,
        gameDay: normalizedRawGameDay,
        gameSeconds: normalizedRawGameSeconds,
        participantPeerIds: outerPeerIds,
        participantPassportIds: outerPassportIds,
        redactedForNonParticipants: params.redactedForNonParticipants ?? null,
        restrictedDelta,
      };
    }
  }

  // Canonical region key check (reuses `RegionSubjectKey` so domain/floor/region match port).
  const regionKeyObj = {
    worldId: config.worldId,
    domainId: config.domainId,
    floorId: config.floorId,
    regionId,
  };
  const resolvedKey = regionSubjectKey(regionKeyObj, config.worldId);
  if (resolvedKey.ok === false || typeof resolvedKey.token !== 'string') {
    return fail(resolvedKey.reason || 'invalid_region_id', 'Invalid region key');
  }
  const regionToken = resolvedKey.token;

  const existingAnchor = state.regionAnchors.get(regionToken) || null;
  if (existingAnchor && existingAnchor.writeBlocked) {
    return fail(
      existingAnchor.blockReason || 'missing_region_evidence',
      'Target region is read-only pending shared store verification'
    );
  }

  // Idempotency lookup: (worldId, regionKey, campaignId, commandId) + canonical input digest.
  let commandKey = null;
  let inputDigest = null;
  if (commandId !== null) {
    commandKey = JSON.stringify([config.worldId, regionToken, campaignId, commandId]);
    inputDigest = computeDeterministicHash128(`cinder:wf_cmd:v1|${canonicalJson(canonicalInput)}`);
    const priorCmd = state.commandRecords.get(commandKey) || null;
    if (priorCmd) {
      if (priorCmd.inputDigest !== inputDigest) {
        return fail(
          'command_id_conflict',
          'commandId was already committed with a different payload',
          { commandId, campaignId }
        );
      }
      const cachedPatch = state.commandPatchCache.get(commandKey) || null;
      const replayResult = buildReplayResultFromRecord(priorCmd, state, catalog.stageLabelsZh, cachedPatch);
      const replayDraft = deepFreeze({
        action,
        mode: isShared ? 'shared' : 'standalone',
        worldId: config.worldId,
        regionKey: regionKeyObj,
        campaignId,
        commandId,
        inputDigest,
        base: null,
        publicOperations: [],
        restrictedOperations: [],
        operationCount: 0,
        stageBefore: priorCmd.outcome.previousStage ?? priorCmd.outcome.stageBefore ?? null,
        stageAfter: priorCmd.outcome.currentStage ?? priorCmd.outcome.stageAfter ?? null,
        stageAdvanced: Boolean(priorCmd.outcome.stageAdvanced),
        rewardRequests: priorCmd.outcome.rewardRequests || [],
        journalEntry: replayResult.journalEntry ?? null,
      });
      let replayState = 'staged';
      function commitReplay() {
        if (replayState === 'committed') return replayResult;
        if (replayState === 'cancelled') return fail('already_cancelled');
        const err = checkDirectorWritable(host);
        if (err) return err;
        replayState = 'committed';
        return replayResult;
      }
      function cancelReplay() {
        if (replayState === 'committed') return fail('already_committed');
        if (replayState === 'cancelled') return Object.freeze({ ok: true, cancelled: true });
        replayState = 'cancelled';
        return Object.freeze({ ok: true, cancelled: true });
      }
      return Object.freeze({
        ok: true,
        replay: true,
        draft: replayDraft,
        commit: commitReplay,
        cancel: cancelReplay,
      });
    }
  }

  // Reject duplicate campaign creation (after replay check so exact replay succeeds).
  if (action === 'start' && state.campaigns.has(campaignId)) {
    return fail('duplicate_campaign', 'A campaign with this campaignId already exists', { campaignId });
  }

  // Perform ALL fallible domain derivations purely before touching `regionPort` or live state.
  let operations = [];
  let nextCampaign = null;
  let stageBefore = null;
  let stageAfter = null;
  let stageAdvanced = false;
  let alreadyCompleted = false;
  let contributionRecord = null;
  let rewardRequests = [];
  let journalEntry = null;
  let commandOutcome = null;

  // Omit optional `passportId` from region operations so public snapshots and
  // sync frames stay free of permanent contributor identity while preserving
  // `RegionCheckpointManager` state-hash chains. Private attribution remains in
  // `contributionRecord`, `rewardRequests`, `journalByPassport`, and restricted
  // operations' `participantPassportIds`.
  const opIdentity = {
    ...(actorId !== null ? { actorId } : {}),
  };

  if (action === 'start') {
    const gameDay = normalizedRawGameDay !== null ? normalizedRawGameDay : 1;
    const gameSeconds = normalizedRawGameSeconds !== null ? normalizedRawGameSeconds : gameDay * 86400;
    const initialStage = 'omen_warning';
    const stageSetpieces = catalog.getSetpiecesForStage(initialStage, resolvedCampaignKind);
    const activeSetpieceIds = stageSetpieces.map((s) => s.assetId);

    operations.push({
      kind: 'world.flag.set',
      entityId: stageFlagEntityId(campaignId, initialStage),
      gameSeconds,
      ...opIdentity,
      payload: { value: true },
    });
    for (let i = 0; i < stageSetpieces.length; i += 1) {
      const sp = stageSetpieces[i];
      operations.push({
        kind: 'plot.object.placed',
        entityId: `${campaignId}_${sp.assetId}`,
        gameSeconds,
        ...opIdentity,
        payload: {
          campaignId,
          packId: catalog.packId,
          assetId: sp.assetId,
          nameZh: sp.nameZh,
          stage: initialStage,
          nonCombatHook: sp.nonCombatHook,
        },
      });
    }
    if (restrictedDelta !== null) {
      operations.push({
        kind: restrictedDelta.kind,
        entityId: restrictedDelta.entityId,
        gameSeconds,
        ...opIdentity,
        redactedForNonParticipants: true,
        ...(restrictedDelta.participantPeerIds !== null
          ? { participantPeerIds: restrictedDelta.participantPeerIds.slice() }
          : {}),
        ...(restrictedDelta.participantPassportIds !== null
          ? { participantPassportIds: restrictedDelta.participantPassportIds.slice() }
          : {}),
        payload: deepClonePlain(restrictedDelta.payload),
      });
    }

    nextCampaign = {
      campaignId,
      worldId: config.worldId,
      regionId,
      regionNameZh: resolvedRegionNameZh,
      campaignKind: resolvedCampaignKind,
      titleZh: resolvedTitleZh,
      stage: initialStage,
      stageIndex: 0,
      stageProgress: 0,
      stageGoalProgress: resolvedStageGoal,
      startedAtGameDay: gameDay,
      updatedAtGameDay: gameDay,
      activeSetpieceIds,
      everPlacedSetpieceIds: activeSetpieceIds.slice(),
      contributionCount: 0,
      contributions: [],
      stageHistory: [initialStage],
    };
    stageBefore = null;
    stageAfter = initialStage;
    stageAdvanced = false;
    commandOutcome = { stageBefore: null, stageAfter: initialStage };
  } else if (action === 'advance') {
    stageBefore = existingCampaign.stage;
    if (existingCampaign.stage === 'completed_peaceful') {
      alreadyCompleted = true;
      stageAfter = 'completed_peaceful';
      nextCampaign = cloneCampaignMutable(existingCampaign);
      commandOutcome = {
        alreadyCompleted: true,
        previousStage: 'completed_peaceful',
        currentStage: 'completed_peaceful',
      };
    } else {
      const gameDay = Math.max(
        existingCampaign.updatedAtGameDay,
        normalizedRawGameDay !== null ? normalizedRawGameDay : existingCampaign.updatedAtGameDay
      );
      const gameSeconds = normalizedRawGameSeconds !== null ? normalizedRawGameSeconds : gameDay * 86400;
      const { previousStage, nextIndex, nextStage, nextSetpieces } = computeNextStage(
        existingCampaign,
        catalog
      );
      const enrichedSetpieces = nextSetpieces.map((s) => ({ ...s, packId: catalog.packId }));
      const trans = buildStageTransitionOps(
        campaignId,
        regionId,
        catalog.packId,
        previousStage,
        nextStage,
        existingCampaign.activeSetpieceIds,
        enrichedSetpieces,
        gameSeconds,
        opIdentity
      );
      operations = trans.ops;
      if (restrictedDelta !== null) {
        operations.push({
          kind: restrictedDelta.kind,
          entityId: restrictedDelta.entityId,
          gameSeconds,
          ...opIdentity,
          redactedForNonParticipants: true,
          ...(restrictedDelta.participantPeerIds !== null
            ? { participantPeerIds: restrictedDelta.participantPeerIds.slice() }
            : {}),
          ...(restrictedDelta.participantPassportIds !== null
            ? { participantPassportIds: restrictedDelta.participantPassportIds.slice() }
            : {}),
          payload: deepClonePlain(restrictedDelta.payload),
        });
      }

      nextCampaign = cloneCampaignMutable(existingCampaign);
      nextCampaign.stage = nextStage;
      nextCampaign.stageIndex = nextIndex;
      nextCampaign.stageProgress = 0;
      nextCampaign.updatedAtGameDay = gameDay;
      nextCampaign.activeSetpieceIds = trans.nextIds;
      for (let i = 0; i < trans.nextIds.length; i += 1) {
        if (!nextCampaign.everPlacedSetpieceIds.includes(trans.nextIds[i])) {
          nextCampaign.everPlacedSetpieceIds.push(trans.nextIds[i]);
        }
      }
      nextCampaign.stageHistory.push(nextStage);
      stageAfter = nextStage;
      stageAdvanced = true;
      commandOutcome = { previousStage, currentStage: nextStage, stageAdvanced: true };
    }
  } else {
    // action === 'contribute'
    const gameDay = Math.max(
      existingCampaign.updatedAtGameDay,
      normalizedRawGameDay !== null ? normalizedRawGameDay : existingCampaign.updatedAtGameDay
    );
    const gameSeconds = normalizedRawGameSeconds !== null ? normalizedRawGameSeconds : gameDay * 86400;
    const gainedProgress = resolvedSupplySpec.progressPoints * resolvedQuantity;
    const progressAfterContribution = existingCampaign.stageProgress + gainedProgress;
    const contributionIndex = existingCampaign.contributionCount + 1;

    stageBefore = existingCampaign.stage;
    const willAdvance =
      resolvedAutoAdvance &&
      existingCampaign.stage !== 'completed_peaceful' &&
      progressAfterContribution >= existingCampaign.stageGoalProgress;

    contributionRecord = Object.freeze({
      contributionId: `contrib_${campaignId}_${contributionIndex}`,
      passportId,
      supplyKind: resolvedSupplySpec.supplyKind,
      quantity: resolvedQuantity,
      targetSetpieceId: resolvedTargetSetpiece.assetId,
      targetSetpieceNameZh: resolvedTargetSetpiece.nameZh,
      gainedProgress,
      zeroCombatRoute: true,
      gameDay,
    });

    const primaryPassportIds =
      outerPassportIds !== null
        ? outerPassportIds.slice()
        : !hasOuterParticipants && passportId !== null
          ? [passportId]
          : null;
    const primaryRestriction = restrictPrimaryOp
      ? {
          redactedForNonParticipants: true,
          ...(outerPeerIds !== null ? { participantPeerIds: outerPeerIds.slice() } : {}),
          ...(primaryPassportIds !== null ? { participantPassportIds: primaryPassportIds } : {}),
        }
      : {};

    // Emit inventory fact ONLY when verified committed inventory change evidence was provided.
    if (resolvedInventoryChange !== null) {
      operations.push({
        kind: resolvedInventoryChange.kind,
        entityId: resolvedInventoryChange.entityId,
        gameSeconds,
        ...opIdentity,
        ...primaryRestriction,
        payload: {
          campaignId,
          supplyKind: resolvedSupplySpec.supplyKind,
          itemId: resolvedInventoryChange.itemId,
          delta: resolvedInventoryChange.delta,
          receiptId: resolvedInventoryChange.receiptId,
          ...(resolvedInventoryChange.stockBefore !== undefined
            ? { stockBefore: resolvedInventoryChange.stockBefore }
            : {}),
          ...(resolvedInventoryChange.stockAfter !== undefined
            ? { stockAfter: resolvedInventoryChange.stockAfter }
            : {}),
          ...(resolvedInventoryChange.reason !== undefined
            ? { reason: resolvedInventoryChange.reason }
            : {}),
        },
      });
    }

    // Record relief contribution branch progress (never includes journal notes or reward grants).
    operations.push({
      kind: 'quest.branch.resolved',
      entityId: `relief_${campaignId}_${resolvedSupplySpec.supplyKind}`,
      gameSeconds,
      ...opIdentity,
      ...primaryRestriction,
      payload: {
        campaignId,
        branchId: `zero_combat_${resolvedSupplySpec.supplyKind}`,
        supplyKind: resolvedSupplySpec.supplyKind,
        quantity: resolvedQuantity,
        gainedProgress,
        stageProgress: willAdvance ? 0 : progressAfterContribution,
        contributionCount: contributionIndex,
        targetSetpieceId: resolvedTargetSetpiece.assetId,
        targetSetpieceNameZh: resolvedTargetSetpiece.nameZh,
        zeroCombatContribution: true,
      },
    });

    nextCampaign = cloneCampaignMutable(existingCampaign);
    nextCampaign.updatedAtGameDay = gameDay;
    nextCampaign.contributionCount = contributionIndex;
    nextCampaign.contributions.push(contributionRecord);
    if (nextCampaign.contributions.length > config.maxCommandRecords) {
      nextCampaign.contributions.shift();
    }
    if (!nextCampaign.everPlacedSetpieceIds.includes(resolvedTargetSetpiece.assetId)) {
      nextCampaign.everPlacedSetpieceIds.push(resolvedTargetSetpiece.assetId);
    }

    if (willAdvance) {
      const { previousStage, nextIndex, nextStage, nextSetpieces } = computeNextStage(
        existingCampaign,
        catalog
      );
      const enrichedSetpieces = nextSetpieces.map((s) => ({ ...s, packId: catalog.packId }));
      const trans = buildStageTransitionOps(
        campaignId,
        regionId,
        catalog.packId,
        previousStage,
        nextStage,
        existingCampaign.activeSetpieceIds,
        enrichedSetpieces,
        gameSeconds,
        opIdentity
      );
      for (let i = 0; i < trans.ops.length; i += 1) {
        operations.push(trans.ops[i]);
      }
      nextCampaign.stage = nextStage;
      nextCampaign.stageIndex = nextIndex;
      nextCampaign.stageProgress = 0;
      nextCampaign.activeSetpieceIds = trans.nextIds;
      for (let i = 0; i < trans.nextIds.length; i += 1) {
        if (!nextCampaign.everPlacedSetpieceIds.includes(trans.nextIds[i])) {
          nextCampaign.everPlacedSetpieceIds.push(trans.nextIds[i]);
        }
      }
      nextCampaign.stageHistory.push(nextStage);
      stageAfter = nextStage;
      stageAdvanced = true;
    } else {
      nextCampaign.stageProgress = progressAfterContribution;
      if (!nextCampaign.activeSetpieceIds.includes(resolvedTargetSetpiece.assetId)) {
        nextCampaign.activeSetpieceIds.push(resolvedTargetSetpiece.assetId);
        operations.push({
          kind: 'plot.object.placed',
          entityId: `${campaignId}_${resolvedTargetSetpiece.assetId}`,
          gameSeconds,
          ...opIdentity,
          payload: {
            campaignId,
            packId: catalog.packId,
            assetId: resolvedTargetSetpiece.assetId,
            nameZh: resolvedTargetSetpiece.nameZh,
            stage: existingCampaign.stage,
            nonCombatHook: resolvedTargetSetpiece.nonCombatHook,
          },
        });
      }
      stageAfter = existingCampaign.stage;
      stageAdvanced = false;
    }

    if (restrictedDelta !== null) {
      operations.push({
        kind: restrictedDelta.kind,
        entityId: restrictedDelta.entityId,
        gameSeconds,
        ...opIdentity,
        redactedForNonParticipants: true,
        ...(restrictedDelta.participantPeerIds !== null
          ? { participantPeerIds: restrictedDelta.participantPeerIds.slice() }
          : {}),
        ...(restrictedDelta.participantPassportIds !== null
          ? { participantPassportIds: restrictedDelta.participantPassportIds.slice() }
          : {}),
        payload: deepClonePlain(restrictedDelta.payload),
      });
    }

    // Derive reward request BEFORE commit (request only; never grants inventory or emits unique.reward.claimed).
    const lootAvail = host.getWorldLootAvailability();
    let rewardAvailable = true;
    if (lootAvail !== null && lootAvail !== undefined) {
      if (typeof lootAvail !== 'object' || Array.isArray(lootAvail)) {
        return fail('invalid_loot_availability');
      }
      const lootWorld = readOwnData(lootAvail, 'worldId');
      if (lootWorld.found) {
        if (!lootWorld.ok || lootWorld.value !== config.worldId) {
          return fail('cross_world_identity', 'worldLootAvailability belongs to a different world');
        }
      }
      try {
        rewardAvailable = Boolean(
          catalog.isRewardAvailableInWorld(lootAvail, resolvedSupplySpec.rewardDefinitionId)
        );
      } catch (error) {
        return fail(extractErrorReason(error, 'invalid_loot_availability'));
      }
    }
    const effectiveRewardId = rewardAvailable
      ? resolvedSupplySpec.rewardDefinitionId
      : 'rew_skl_t1_river_channel_masonry';

    let claimKey;
    try {
      claimKey = computeRewardClaimKey({
        worldId: config.worldId,
        opportunityId: campaignId,
        stageId: `relief_${stageAfter}_${resolvedSupplySpec.supplyKind}`,
        rewardSlotId: 'slot_relief_honor',
        beneficiaryId: passportId,
        scope: 'per_player',
      });
    } catch (error) {
      return fail(extractErrorReason(error, 'invalid_params'));
    }

    const rewardRequest = Object.freeze({
      claimKey,
      worldId: config.worldId,
      opportunityId: campaignId,
      recipientPassportId: passportId,
      rewardDefinitionId: effectiveRewardId,
      category: resolvedSupplySpec.rewardCategory,
      tradeEligibility: catalog.tradeEligibility.TRADEABLE_FUTURE,
      zeroCombatEligible: true,
      targetSetpieceId: resolvedTargetSetpiece.assetId,
      status: 'requested',
      granted: false,
    });
    rewardRequests = Object.freeze([rewardRequest]);

    journalEntry = Object.freeze({
      entryId: `jrn_wf_${campaignId}_${contributionIndex}`,
      category: 'world_changes_witnessed',
      experienced: true,
      titleZh: `${resolvedTargetSetpiece.nameZh}善举`,
      noteZh: resolvedSupplySpec.journalNoteZh,
      regionNameZh: existingCampaign.regionNameZh,
      recordedAtGameDay: gameDay,
      outcomeLabelZh: catalog.stageLabelsZh[stageAfter],
    });
    const leakCheck = assertNoChecklistLeak(journalEntry);
    if (!leakCheck || leakCheck.ok !== true) {
      return fail('checklist_leak', 'Journal entry failed anti-checklist verification');
    }

    commandOutcome = {
      previousStage: stageBefore,
      currentStage: stageAfter,
      stageAdvanced,
      contribution: deepClonePlain(contributionRecord),
      rewardRequests: deepClonePlain(rewardRequests),
      journalEntryId: journalEntry.entryId,
    };
  }

  if (!isPureLogicalRecord(nextCampaign)) {
    return fail('invalid_params', 'Three.js scene objects must never enter warfront domain state');
  }

  // Pre-validate every operation against frozen `RegionSubjectKey` rules and privacy boundaries.
  const validationScope = { worldId: config.worldId, regionKey: regionKeyObj };
  for (let i = 0; i < operations.length; i += 1) {
    const op = operations[i];
    if (op.kind === 'unique.reward.claimed') {
      return fail('invalid_params', 'Warfront director must not emit unique.reward.claimed directly');
    }
    const opCheck = validateRegionOperation(op, validationScope);
    if (!opCheck.ok) {
      return fail(
        opCheck.reason,
        undefined,
        opCheck.storage !== undefined ? { storage: opCheck.storage } : undefined
      );
    }
    if (op.kind === 'world.flag.set' && typeof op.payload.value !== 'boolean') {
      return fail('disguised_world_flag', undefined, { storage: 'world_systems_slice' });
    }
    const isOpRestricted = op.redactedForNonParticipants === true;
    if (op.passportId !== undefined) {
      return fail('privacy_blocked', 'Region operations must not carry top-level passportId attribution');
    }
    const issue = scanPrivacyAndWorld(op.payload, isOpRestricted, config.worldId);
    if (issue) return fail(issue);
  }

  // Stage against shared `WarfrontRegionPort` (or validate standalone optimistic hints).
  let stagedPortHandle = null;
  let stagedBase = null;
  let liveRetention = { lastCheckpointRevision: null, earliestLogFromRevision: null };

  if (isShared && operations.length > 0) {
    const portCheck = validateWarfrontRegionPort(port, {
      worldId: config.worldId,
      domainId: config.domainId,
      floorId: config.floorId,
      worldMismatchReason: 'stale_world_id',
    });
    if (!portCheck.ok) return portCheck;

    host.setBusy(true);
    try {
      const liveSnap = readLiveSnapshot(port, portCheck, regionKeyObj, regionId);
      if (!liveSnap.ok) return liveSnap;

      const afterReadCheck = validateWarfrontRegionPort(port, {
        worldId: config.worldId,
        domainId: config.domainId,
        floorId: config.floorId,
        worldMismatchReason: 'stale_world_id',
      });
      if (!afterReadCheck.ok) return afterReadCheck;

      if (existingAnchor) {
        if (!liveSnap.exists) {
          return fail('missing_region_evidence', 'Previously anchored shared region is no longer present');
        }
        if (liveSnap.epoch !== existingAnchor.epoch) {
          return fail('stale_epoch', 'Shared region epoch diverged from warfront anchor');
        }
        if (liveSnap.revision < existingAnchor.revision) {
          return fail('stale_base_revision', 'Shared region revision regressed behind warfront anchor');
        }
        if (liveSnap.revision === existingAnchor.revision && liveSnap.stateHash !== existingAnchor.stateHash) {
          return fail('stale_base_revision', 'Shared region stateHash diverged from warfront anchor');
        }
      }

      const targetEpoch =
        requestedEpoch !== null
          ? requestedEpoch
          : existingAnchor
            ? existingAnchor.epoch
            : config.explicitEpoch !== null
              ? config.explicitEpoch
              : liveSnap.exists
                ? liveSnap.epoch
                : 0;

      const expectedRevision = requestedRevision !== null ? requestedRevision : liveSnap.revision;
      if (requestedRevision !== null && requestedRevision !== liveSnap.revision) {
        return fail('stale_base_revision', 'expectedRevision does not match live shared region revision');
      }
      if (liveSnap.exists && liveSnap.epoch !== targetEpoch) {
        return fail('stale_epoch', 'epoch does not match live shared region epoch');
      }

      let expectedBaseHash;
      if (hasRequestedBaseHash) {
        expectedBaseHash = requestedBaseHash;
      } else {
        expectedBaseHash = liveSnap.exists ? liveSnap.stateHash : null;
      }
      if (expectedBaseHash === null && expectedRevision !== 0) {
        return fail('missing_base_hash');
      }
      if (liveSnap.exists && (expectedBaseHash === null || expectedBaseHash !== liveSnap.stateHash)) {
        return fail('stale_base_revision', 'expectedBaseHash does not match live shared region stateHash');
      }

      const forwardOps = operations.map((op) => deepClonePlain(op));
      let rawHandle;
      try {
        rawHandle = afterReadCheck.prepare.call(port, {
          regionId,
          expectedRevision,
          expectedBaseHash,
          epoch: targetEpoch,
          operations: forwardOps,
        });
      } catch (error) {
        return fail(extractErrorReason(error, 'store_prepare_error'), 'regionPort.prepare threw');
      }

      const handleCheck = validatePortPrepareHandle(rawHandle);
      if (!handleCheck.ok) return handleCheck;

      const afterPrepCheck = validateWarfrontRegionPort(port, {
        worldId: config.worldId,
        domainId: config.domainId,
        floorId: config.floorId,
        worldMismatchReason: 'stale_world_id',
      });
      if (!afterPrepCheck.ok) {
        safelyCancelPortHandle(handleCheck);
        return afterPrepCheck;
      }

      stagedPortHandle = handleCheck;
      stagedBase = {
        epoch: targetEpoch,
        expectedRevision,
        expectedBaseHash,
      };
      liveRetention = {
        lastCheckpointRevision: liveSnap.lastCheckpointRevision,
        earliestLogFromRevision: liveSnap.earliestLogFromRevision,
      };
    } finally {
      host.setBusy(false);
    }
  } else if (!isShared && operations.length > 0) {
    const revState = state.regionRevisions.get(regionId) || null;
    const currentRev = revState ? revState.revision : 0;
    const currentHash = revState ? revState.stateHash : null;
    const targetEpoch =
      requestedEpoch !== null
        ? requestedEpoch
        : existingAnchor
          ? existingAnchor.epoch
          : config.defaultEpoch;
    if (existingAnchor && existingAnchor.epoch !== targetEpoch) {
      return fail('stale_epoch');
    }
    if (requestedRevision !== null && requestedRevision !== currentRev) {
      return fail('stale_base_revision');
    }
    if (hasRequestedBaseHash && currentHash !== null && requestedBaseHash !== currentHash) {
      return fail('stale_base_revision');
    }
    if (hasRequestedBaseHash && currentHash === null && requestedBaseHash !== null) {
      return fail('stale_base_revision');
    }
    stagedBase = {
      epoch: targetEpoch,
      expectedRevision: currentRev,
      expectedBaseHash: currentHash,
    };
  }

  const baseRestoreEpoch = state.restoreEpoch;
  const baseRegionGen = state.regionGenerations.get(regionToken) || 0;
  const baseCampaignGen = state.campaignGenerations.get(campaignId) || 0;
  const sanitizedDraftOps = buildSanitizedDraftOps(operations);
  const frozenDraft = deepFreeze({
    action,
    mode: isShared ? 'shared' : 'standalone',
    worldId: config.worldId,
    regionKey: regionKeyObj,
    campaignId,
    commandId,
    inputDigest,
    base: stagedBase ? { ...stagedBase } : null,
    publicOperations: sanitizedDraftOps.publicOperations,
    restrictedOperations: sanitizedDraftOps.restrictedOperations,
    operationCount: operations.length,
    stageBefore,
    stageAfter,
    stageAdvanced,
    alreadyCompleted,
    rewardRequests,
    journalEntry,
  });

  // Pre-build standalone patch snapshot only on commit (using pre-checked frozen ops).
  const frozenCampaignSnapshot = buildCampaignSnapshot(nextCampaign, catalog.stageLabelsZh);
  const frozenOps = operations.map((op) => deepFreeze(deepClonePlain(op)));

  let handleState = 'staged';
  let committedResult = null;
  let terminalFailure = null;

  function release() {
    stagedPortHandle = null;
    nextCampaign = null;
    operations = null;
  }

  function rejectTerminal(reason, message, extra) {
    handleState = 'rejected';
    terminalFailure = fail(reason, message, extra);
    release();
    return terminalFailure;
  }

  function commit() {
    if (handleState === 'committed') return committedResult;
    if (handleState === 'cancelled') return fail('already_cancelled');
    if (handleState === 'rejected') return terminalFailure;

    const err = checkDirectorWritable(host);
    if (err) return err;

    const liveState = host.getState();
    if (host.getConfig().authority === 'guest') {
      safelyCancelPortHandle(stagedPortHandle);
      return rejectTerminal('guest_authority');
    }
    if (liveState.writeBlocked) {
      safelyCancelPortHandle(stagedPortHandle);
      return rejectTerminal(liveState.writeBlockedReason || 'warfront_write_blocked');
    }
    const liveAnchor = liveState.regionAnchors.get(regionToken) || null;
    if (liveAnchor && liveAnchor.writeBlocked) {
      safelyCancelPortHandle(stagedPortHandle);
      return rejectTerminal(liveAnchor.blockReason || 'missing_region_evidence');
    }

    if (
      liveState.restoreEpoch !== baseRestoreEpoch ||
      (liveState.regionGenerations.get(regionToken) || 0) !== baseRegionGen ||
      (liveState.campaignGenerations.get(campaignId) || 0) !== baseCampaignGen
    ) {
      safelyCancelPortHandle(stagedPortHandle);
      return rejectTerminal('stale_base_revision', 'Warfront draft expired after concurrent state change');
    }

    if (commandKey !== null && liveState.commandRecords.has(commandKey)) {
      const prior = liveState.commandRecords.get(commandKey);
      safelyCancelPortHandle(stagedPortHandle);
      if (prior.inputDigest !== inputDigest) {
        return rejectTerminal('command_id_conflict', 'commandId already committed with different payload', {
          commandId,
          campaignId,
        });
      }
      const cached = liveState.commandPatchCache.get(commandKey) || null;
      committedResult = buildReplayResultFromRecord(prior, liveState, catalog.stageLabelsZh, cached);
      handleState = 'committed';
      release();
      return committedResult;
    }

    if (action === 'start' && liveState.campaigns.has(campaignId)) {
      safelyCancelPortHandle(stagedPortHandle);
      return rejectTerminal('duplicate_campaign');
    }
    if (action !== 'start' && !liveState.campaigns.has(campaignId)) {
      safelyCancelPortHandle(stagedPortHandle);
      return rejectTerminal('unknown_campaign');
    }

    let committedPatch = null;
    let standaloneNext = null;
    let publishEvent = null;

    host.setBusy(true);
    try {
      if (isShared && frozenOps.length > 0) {
        const livePortCheck = validateWarfrontRegionPort(port, {
          worldId: config.worldId,
          domainId: config.domainId,
          floorId: config.floorId,
          worldMismatchReason: 'stale_world_id',
        });
        if (!livePortCheck.ok) {
          safelyCancelPortHandle(stagedPortHandle);
          return rejectTerminal(livePortCheck.reason);
        }

        let rawOutcome;
        try {
          rawOutcome = stagedPortHandle.commit();
        } catch (error) {
          return rejectTerminal(extractErrorReason(error, 'store_commit_error'), 'regionPort commit threw');
        }

        const verdict = validateCommittedPatch(rawOutcome, {
          worldId: config.worldId,
          domainId: config.domainId,
          floorId: config.floorId,
          regionId,
          epoch: stagedBase.epoch,
          fromRevision: stagedBase.expectedRevision,
          baseHash: stagedBase.expectedBaseHash,
          operationCount: frozenOps.length,
          kinds: frozenOps.map((op) => op.kind),
          entityIds: frozenOps.map((op) => op.entityId),
        });
        if (!verdict.ok) {
          if (verdict.retryable) {
            return fail(verdict.reason);
          }
          return rejectTerminal(verdict.reason);
        }
        committedPatch = verdict.patch;
      } else if (!isShared && frozenOps.length > 0) {
        standaloneNext = buildStandalonePatch(
          liveState,
          config,
          regionId,
          stagedBase.epoch,
          frozenOps,
          liveState.opCounter
        );
        committedPatch = standaloneNext.patch;
      }

      const nextAnchor =
        committedPatch !== null
          ? {
              regionId,
              domainId: config.domainId,
              floorId: config.floorId,
              epoch: committedPatch.epoch,
              revision: committedPatch.toRevision,
              stateHash: committedPatch.resultHash,
              source: isShared ? 'shared' : 'legacy_standalone',
              lastCheckpointRevision: isShared ? liveRetention.lastCheckpointRevision : null,
              earliestLogFromRevision: isShared ? liveRetention.earliestLogFromRevision : null,
              status: 'verified',
              writeBlocked: false,
              blockReason: null,
            }
          : null;

      const commandRecord =
        commandKey !== null
          ? {
              regionId,
              campaignId,
              commandId,
              action,
              inputDigest,
              committedRevision: committedPatch !== null ? committedPatch.toRevision : null,
              outcome: deepFreeze(deepClonePlain(commandOutcome)),
            }
          : null;

      const patchesArr = committedPatch !== null ? Object.freeze([committedPatch]) : Object.freeze([]);
      if (action === 'start') {
        committedResult = Object.freeze({
          ok: true,
          replay: false,
          campaign: frozenCampaignSnapshot,
          deltaPatch: committedPatch,
          deltaPatches: patchesArr,
          commandId,
        });
      } else if (action === 'advance') {
        committedResult = alreadyCompleted
          ? Object.freeze({
              ok: true,
              alreadyCompleted: true,
              replay: false,
              campaign: frozenCampaignSnapshot,
              deltaPatch: null,
              commandId,
            })
          : Object.freeze({
              ok: true,
              replay: false,
              previousStage: stageBefore,
              currentStage: stageAfter,
              campaign: frozenCampaignSnapshot,
              deltaPatch: committedPatch,
              deltaPatches: patchesArr,
              commandId,
            });
      } else {
        committedResult = Object.freeze({
          ok: true,
          replay: false,
          zeroCombatRoute: true,
          forcedCombatPull: false,
          enemyRaidCount: 0,
          contribution: contributionRecord,
          stageAdvanced,
          currentStage: stageAfter,
          deltaPatches: patchesArr,
          deltaPatch: committedPatch,
          rewardRequests,
          journalEntry,
          campaign: frozenCampaignSnapshot,
          commandId,
        });
      }

      if (!alreadyCompleted) {
        publishEvent = Object.freeze({
          type: `warfront.${action}`,
          action,
          worldId: config.worldId,
          regionKey: Object.freeze({ ...regionKeyObj }),
          campaignId,
          commandId,
          stageBefore,
          stageAfter,
          stageAdvanced,
          campaign: frozenCampaignSnapshot,
          deltaPatch: sanitizeEventPatch(committedPatch),
          rewardRequests,
        });
      }

      // Single atomic in-memory state swap (no throwing operations).
      host.commitDraftState({
        campaignId,
        regionId,
        regionToken,
        nextCampaign: alreadyCompleted ? null : nextCampaign,
        nextAnchor,
        committedPatch,
        standaloneNext,
        passportId,
        journalEntry,
        commandKey,
        commandRecord,
      });

      handleState = 'committed';
      release();
    } finally {
      host.setBusy(false);
    }

    if (publishEvent !== null) {
      host.notifySubscribers(publishEvent);
    }
    return committedResult;
  }

  function cancel() {
    if (handleState === 'committed') return fail('already_committed');
    if (handleState === 'rejected') return fail('already_rejected');
    if (handleState === 'cancelled') return Object.freeze({ ok: true, cancelled: true });

    const err = checkDirectorWritable(host);
    if (err) return err;

    if (stagedPortHandle !== null) {
      host.setBusy(true);
      try {
        let rawCancel;
        try {
          rawCancel = stagedPortHandle.cancel();
        } catch (error) {
          return rejectTerminal(extractErrorReason(error, 'store_cancel_error'));
        }
        if (hasThenableShape(rawCancel)) {
          suppressPromiseRejection(rawCancel);
          return rejectTerminal('store_async_unsupported');
        }
        if (isStrictPlainObject(rawCancel)) {
          const okProp = readOwnData(rawCancel, 'ok');
          if (okProp.ok && okProp.value === false) {
            const reasonProp = readOwnData(rawCancel, 'reason');
            const reason =
              reasonProp.ok && isNonEmptyTrimmed(reasonProp.value)
                ? reasonProp.value
                : 'store_cancel_rejected';
            if (reason === 'reentrant_region_store_operation' || reason === 'reentrant_region_port_operation') {
              return fail(reason);
            }
            return rejectTerminal(reason);
          }
        }
      } finally {
        host.setBusy(false);
      }
    }

    handleState = 'cancelled';
    release();
    return Object.freeze({ ok: true, cancelled: true });
  }

  return Object.freeze({
    ok: true,
    replay: false,
    draft: frozenDraft,
    commit,
    cancel,
  });
}

/**
 * Captures a minimal, sparse, strictly JSON-serializable, deep-frozen version-1
 * snapshot of the director state for `WP-22AI` (`WarfrontSlice`).
 * Returns `null` when the director has zero delta (so clean saves omit the slice).
 *
 * @param {object} config
 * @param {object} state
 * @returns {Readonly<object> | null}
 */
export function captureWarfrontState(config, state) {
  const hasDelta =
    state.campaigns.size > 0 ||
    state.regionAnchors.size > 0 ||
    state.commandRecords.size > 0 ||
    state.commandWatermark > 0 ||
    state.evictedCommandCount > 0 ||
    state.journalByPassport.size > 0 ||
    state.journalEvictedByPassport.size > 0;
  if (!hasDelta) {
    return null;
  }

  const campaigns = Array.from(state.campaigns.values())
    .sort((a, b) => compareAscii(a.campaignId, b.campaignId))
    .map((c) => ({
      campaignId: c.campaignId,
      regionId: c.regionId,
      regionNameZh: c.regionNameZh,
      campaignKind: c.campaignKind,
      titleZh: c.titleZh,
      stage: c.stage,
      stageIndex: c.stageIndex,
      stageProgress: c.stageProgress,
      stageGoalProgress: c.stageGoalProgress,
      startedAtGameDay: c.startedAtGameDay,
      updatedAtGameDay: c.updatedAtGameDay,
      activeSetpieceIds: c.activeSetpieceIds.slice(),
      everPlacedSetpieceIds: c.everPlacedSetpieceIds.slice(),
      contributionCount: c.contributionCount,
      stageHistory: c.stageHistory.slice(),
    }));

  const regionAnchors = Array.from(state.regionAnchors.values())
    .sort((a, b) => compareAscii(a.regionId, b.regionId))
    .map((a) => ({
      regionId: a.regionId,
      domainId: a.domainId,
      floorId: a.floorId,
      epoch: a.epoch,
      revision: a.revision,
      stateHash: a.stateHash,
      source: a.source,
      lastCheckpointRevision: a.lastCheckpointRevision,
      earliestLogFromRevision: a.earliestLogFromRevision,
    }));

  const records = Array.from(state.commandRecords.values())
    .sort((a, b) => (a.seq !== b.seq ? a.seq - b.seq : compareAscii(a.commandId, b.commandId)))
    .map((r) => ({
      seq: r.seq,
      regionId: r.regionId,
      campaignId: r.campaignId,
      commandId: r.commandId,
      action: r.action,
      inputDigest: r.inputDigest,
      committedRevision: r.committedRevision,
      outcome: deepClonePlain(r.outcome),
    }));

  const passportIds = new Set([
    ...state.journalByPassport.keys(),
    ...state.journalEvictedByPassport.keys(),
  ]);
  const journals = Array.from(passportIds)
    .sort(compareAscii)
    .map((pid) => ({
      passportId: pid,
      evictedCount: state.journalEvictedByPassport.get(pid) || 0,
      entries: (state.journalByPassport.get(pid) || []).map((e) => deepClonePlain(e)),
    }))
    .filter((bucket) => bucket.entries.length > 0 || bucket.evictedCount > 0);

  return deepFreeze({
    version: SNAPSHOT_VERSION,
    worldId: config.worldId,
    domainId: config.domainId,
    floorId: config.floorId,
    mode: state.sourceMode,
    campaigns,
    regionAnchors,
    commandDedupe: {
      maxRecords: state.effectiveMaxCommandRecords,
      nextSeq: state.commandNextSeq,
      watermarkSeq: state.commandWatermark,
      evictedCount: state.evictedCommandCount,
      records,
    },
    journals,
  });
}

function validateOptionalCallback(value, label) {
  if (value === undefined) return { ok: true, value: null };
  if (typeof value !== 'function') {
    return fail('invalid_options', `${label} must be a function`);
  }
  if (!isSyncFunction(value)) {
    return fail('async_callback_unsupported', `${label} must be synchronous`);
  }
  return { ok: true, value };
}

function validateSnapshotOutcome(action, rawOutcome, boundWorldId) {
  const cloned = cloneStrictJson(rawOutcome, false, 0, new Set());
  if (isRejectTag(cloned) || !isStrictPlainObject(cloned)) {
    return fail(
      isRejectTag(cloned) && cloned[REJECT_TAG] === 'dangerous_property'
        ? 'dangerous_property'
        : 'invalid_snapshot'
    );
  }
  const privacy = scanPrivacyAndWorld(cloned, false, boundWorldId);
  if (privacy) return fail(privacy);

  if (action === 'start') {
    if (!isValidText(cloned.stageAfter, 64)) return fail('invalid_snapshot');
    return { ok: true, value: deepFreeze(cloned) };
  }
  if (action === 'advance') {
    if (!isValidText(cloned.previousStage, 64) || !isValidText(cloned.currentStage, 64)) {
      return fail('invalid_snapshot');
    }
    return { ok: true, value: deepFreeze(cloned) };
  }
  if (
    typeof cloned.stageAdvanced !== 'boolean' ||
    !isValidText(cloned.currentStage, 64) ||
    !isValidText(cloned.journalEntryId, MAX_ID_LENGTH) ||
    !isStrictPlainObject(cloned.contribution) ||
    !isValidIdentityId(cloned.contribution.passportId, 'passport') ||
    !Array.isArray(cloned.rewardRequests)
  ) {
    return fail('invalid_snapshot');
  }
  for (let i = 0; i < cloned.rewardRequests.length; i += 1) {
    const rr = cloned.rewardRequests[i];
    if (
      !isStrictPlainObject(rr) ||
      !isValidText(rr.claimKey, MAX_ID_LENGTH) ||
      rr.worldId !== boundWorldId ||
      !isValidIdentityId(rr.recipientPassportId, 'passport') ||
      !isValidText(rr.rewardDefinitionId, MAX_ID_LENGTH) ||
      rr.granted === true
    ) {
      return fail('invalid_snapshot', 'Invalid rewardRequest in commandDedupe');
    }
  }
  return { ok: true, value: deepFreeze(cloned) };
}

/**
 * Validates and stages a reversible restore of a captured warfront snapshot
 * (or `null`/`undefined` to reset to an empty state), returning synchronous
 * `{ ok: true, apply, rollback, abort, status }` for `SessionSnapshots` (`WP-22AI`).
 * Never writes to the borrowed `WarfrontRegionPort`.
 *
 * @param {object} host
 * @param {unknown} rawSnapshot
 * @param {unknown} [rawOptions]
 */
export function prepareWarfrontStateRestore(host, rawSnapshot, rawOptions) {
  const guardErr = checkDirectorWritable(host);
  if (guardErr) return guardErr;

  if (hasThenableShape(rawSnapshot)) {
    suppressPromiseRejection(rawSnapshot);
    return fail('invalid_snapshot', 'Snapshot must be a synchronous plain object or null');
  }

  const optInput = rawOptions === undefined ? {} : rawOptions;
  const optChecked = readAllowedRecord(optInput, RESTORE_OPTIONS_FIELDS, 'invalid_options');
  if (!optChecked.ok) return optChecked;
  const opts = optChecked.value;

  const verifyContRes = validateOptionalCallback(opts.verifyContinuity, 'verifyContinuity');
  if (!verifyContRes.ok) return verifyContRes;
  const legacyProofRes = validateOptionalCallback(opts.legacyMigrationProof, 'legacyMigrationProof');
  if (!legacyProofRes.ok) return legacyProofRes;

  const config = host.getConfig();
  const catalog = host.catalog;
  const port = host.getPort();
  const liveMode = port !== null ? 'shared' : 'standalone';

  if (opts.worldId !== undefined && opts.worldId !== config.worldId) {
    return fail('cross_world_identity', 'Restore options worldId does not match director worldId');
  }
  if (opts.domainId !== undefined && (!isSafeInt(opts.domainId) || cleanZero(opts.domainId) !== config.domainId)) {
    return fail('region_partition_mismatch');
  }
  if (opts.floorId !== undefined && (!isSafeInt(opts.floorId) || cleanZero(opts.floorId) !== config.floorId)) {
    return fail('region_partition_mismatch');
  }

  let portCheck = null;
  if (port !== null) {
    portCheck = validateWarfrontRegionPort(port, {
      worldId: config.worldId,
      domainId: config.domainId,
      floorId: config.floorId,
      worldMismatchReason: 'stale_world_id',
    });
    if (!portCheck.ok) return portCheck;
  }

  let nextCampaigns = new Map();
  let nextAnchors = new Map();
  let nextRegionRevisions = new Map();
  let nextCommandRecords = new Map();
  let nextCommandNextSeq = 1;
  let nextCommandWatermark = 0;
  let nextEvictedCommandCount = 0;
  let nextEffectiveMaxCommandRecords = config.maxCommandRecords;
  let nextJournals = new Map();
  let nextJournalEvicted = new Map();
  let nextSourceMode = liveMode;
  let nextWriteBlocked = false;
  let nextWriteBlockedReason = null;

  if (rawSnapshot !== null && rawSnapshot !== undefined) {
    if (!isStrictPlainObject(rawSnapshot)) {
      return fail('invalid_snapshot');
    }
    // Explicitly reject conflicting dual-shape envelopes.
    if (
      (hasOwn(rawSnapshot, 'regionAnchors') && hasOwn(rawSnapshot, 'regionRevisions')) ||
      (hasOwn(rawSnapshot, 'extensions') && hasOwn(rawSnapshot, 'tier0Services'))
    ) {
      return fail('conflicting_dual_shape', 'Snapshot contains conflicting dual-shape fields');
    }

    const snapChecked = readAllowedRecord(rawSnapshot, SNAPSHOT_ALLOWED_FIELDS, 'invalid_snapshot', {
      checkPrivacy: true,
      unknownReason: 'invalid_snapshot',
    });
    if (!snapChecked.ok) return snapChecked;
    const snap = snapChecked.value;

    if (!isSafeInt(snap.version) || snap.version !== SNAPSHOT_VERSION) {
      return fail('unsupported_version', `Unsupported warfront snapshot version: ${String(snap.version)}`);
    }
    if (!isValidIdentityId(snap.worldId, 'world')) return fail('invalid_world_id');
    if (snap.worldId !== config.worldId) {
      return fail('cross_world_identity', 'Snapshot worldId does not match director worldId');
    }
    if (!isSafeInt(snap.domainId)) return fail('invalid_domain_id');
    if (!isSafeInt(snap.floorId)) return fail('invalid_floor_id');
    if (cleanZero(snap.domainId) !== config.domainId || cleanZero(snap.floorId) !== config.floorId) {
      return fail('region_partition_mismatch', 'Snapshot partition does not match director partition');
    }
    if (typeof snap.mode !== 'string' || !VALID_MODES.has(snap.mode)) {
      return fail('invalid_snapshot', 'Invalid snapshot mode');
    }
    nextSourceMode = snap.mode;

    const allStages = [...catalog.evolutionStages, 'completed_peaceful'];

    // Validate campaigns.
    if (!isDensePlainArray(snap.campaigns)) return fail('invalid_snapshot');
    for (let i = 0; i < snap.campaigns.length; i += 1) {
      const cRes = readAllowedRecord(snap.campaigns[i], CAMPAIGN_SNAPSHOT_FIELDS, 'invalid_snapshot', {
        checkPrivacy: true,
        unknownReason: 'invalid_snapshot',
      });
      if (!cRes.ok) return cRes;
      const c = cRes.value;
      if (!isValidCampaignId(c.campaignId)) return fail('invalid_campaign_id');
      if (nextCampaigns.has(c.campaignId)) return fail('duplicate_campaign_id');
      if (!isValidRegionId(c.regionId, true)) return fail('invalid_region_id');
      if (isSanctuaryRequest({}, c.regionId, catalog)) return fail('sanctuary_region_protected');
      if (typeof c.campaignKind !== 'string' || !catalog.campaignKinds.includes(c.campaignKind)) {
        return fail('invalid_campaign_kind');
      }
      if (!isValidText(c.regionNameZh, 64) || !isValidText(c.titleZh, 64)) return fail('invalid_snapshot');
      const expectedIdx = allStages.indexOf(c.stage);
      if (expectedIdx === -1 || !isSafeInt(c.stageIndex) || cleanZero(c.stageIndex) !== expectedIdx) {
        return fail('invalid_snapshot', 'Invalid campaign stage or stageIndex');
      }
      if (!isNonNegativeSafeInt(c.stageProgress) || !isPositiveSafeInt(c.stageGoalProgress)) {
        return fail('invalid_snapshot');
      }
      if (!isPositiveSafeInt(c.startedAtGameDay) || !isPositiveSafeInt(c.updatedAtGameDay)) {
        return fail('invalid_snapshot');
      }
      if (c.updatedAtGameDay < c.startedAtGameDay) return fail('invalid_snapshot');
      if (!isNonNegativeSafeInt(c.contributionCount)) return fail('invalid_snapshot');

      if (!isDensePlainArray(c.everPlacedSetpieceIds) || !isDensePlainArray(c.activeSetpieceIds)) {
        return fail('invalid_snapshot');
      }
      const everSet = new Set();
      const everIds = [];
      for (let j = 0; j < c.everPlacedSetpieceIds.length; j += 1) {
        const id = c.everPlacedSetpieceIds[j];
        if (typeof id !== 'string' || !catalog.setpieceById.has(id) || everSet.has(id)) {
          return fail('invalid_setpiece_id');
        }
        everSet.add(id);
        everIds.push(id);
      }
      const activeSet = new Set();
      const activeIds = [];
      for (let j = 0; j < c.activeSetpieceIds.length; j += 1) {
        const id = c.activeSetpieceIds[j];
        if (typeof id !== 'string' || !everSet.has(id) || activeSet.has(id)) {
          return fail('invalid_setpiece_id');
        }
        activeSet.add(id);
        activeIds.push(id);
      }

      if (!isDensePlainArray(c.stageHistory) || c.stageHistory.length === 0) {
        return fail('invalid_snapshot');
      }
      let prevStageIdx = -1;
      const stageHistory = [];
      for (let j = 0; j < c.stageHistory.length; j += 1) {
        const st = c.stageHistory[j];
        const idx = allStages.indexOf(st);
        if (idx === -1 || idx <= prevStageIdx) return fail('invalid_snapshot');
        prevStageIdx = idx;
        stageHistory.push(st);
      }
      if (stageHistory[stageHistory.length - 1] !== c.stage) {
        return fail('invalid_snapshot');
      }

      nextCampaigns.set(c.campaignId, {
        campaignId: c.campaignId,
        worldId: config.worldId,
        regionId: c.regionId,
        regionNameZh: c.regionNameZh,
        campaignKind: c.campaignKind,
        titleZh: c.titleZh,
        stage: c.stage,
        stageIndex: expectedIdx,
        stageProgress: cleanZero(c.stageProgress),
        stageGoalProgress: c.stageGoalProgress,
        startedAtGameDay: c.startedAtGameDay,
        updatedAtGameDay: c.updatedAtGameDay,
        activeSetpieceIds: activeIds,
        everPlacedSetpieceIds: everIds,
        contributionCount: cleanZero(c.contributionCount),
        contributions: [],
        stageHistory,
      });
    }

    // Validate regionAnchors.
    if (!isDensePlainArray(snap.regionAnchors)) return fail('invalid_snapshot');
    for (let i = 0; i < snap.regionAnchors.length; i += 1) {
      const aRes = readAllowedRecord(snap.regionAnchors[i], ANCHOR_SNAPSHOT_FIELDS, 'invalid_snapshot', {
        checkPrivacy: true,
        unknownReason: 'invalid_snapshot',
      });
      if (!aRes.ok) return aRes;
      const a = aRes.value;
      if (!isValidRegionId(a.regionId, true)) return fail('invalid_region_id');
      if (!isSafeInt(a.domainId) || !isSafeInt(a.floorId)) return fail('region_partition_mismatch');
      if (cleanZero(a.domainId) !== config.domainId || cleanZero(a.floorId) !== config.floorId) {
        return fail('region_partition_mismatch');
      }
      if (!isNonNegativeSafeInt(a.epoch) || !isNonNegativeSafeInt(a.revision)) {
        return fail('invalid_snapshot');
      }
      if (!isNonEmptyTrimmed(a.stateHash) || a.stateHash.length > MAX_ID_LENGTH) {
        return fail('invalid_base_hash');
      }
      if (typeof a.source !== 'string' || !VALID_ANCHOR_SOURCES.has(a.source)) {
        return fail('invalid_snapshot');
      }
      if (a.lastCheckpointRevision !== null && !isNonNegativeSafeInt(a.lastCheckpointRevision)) {
        return fail('invalid_snapshot');
      }
      if (a.earliestLogFromRevision !== null && !isNonNegativeSafeInt(a.earliestLogFromRevision)) {
        return fail('invalid_snapshot');
      }
      if (a.lastCheckpointRevision !== null && a.lastCheckpointRevision > a.revision) {
        return fail('invalid_snapshot');
      }
      const token = formatRegionToken(config.worldId, config.domainId, config.floorId, a.regionId);
      if (nextAnchors.has(token)) return fail('duplicate_region_anchor');
      nextAnchors.set(token, {
        regionId: a.regionId,
        domainId: config.domainId,
        floorId: config.floorId,
        epoch: cleanZero(a.epoch),
        revision: cleanZero(a.revision),
        stateHash: a.stateHash,
        source: a.source,
        lastCheckpointRevision: a.lastCheckpointRevision !== null ? cleanZero(a.lastCheckpointRevision) : null,
        earliestLogFromRevision: a.earliestLogFromRevision !== null ? cleanZero(a.earliestLogFromRevision) : null,
        status: 'pending_evidence',
        writeBlocked: false,
        blockReason: null,
      });
    }

    if (snap.mode === 'shared') {
      for (const c of nextCampaigns.values()) {
        const token = formatRegionToken(config.worldId, config.domainId, config.floorId, c.regionId);
        if (!nextAnchors.has(token)) {
          return fail('missing_region_anchor', `Shared campaign "${c.campaignId}" lacks region anchor`);
        }
      }
    }

    // Validate commandDedupe.
    const dRes = readAllowedRecord(snap.commandDedupe, DEDUPE_SNAPSHOT_FIELDS, 'invalid_snapshot', {
      checkPrivacy: true,
      unknownReason: 'invalid_snapshot',
    });
    if (!dRes.ok) return dRes;
    const d = dRes.value;
    if (
      !isPositiveSafeInt(d.maxRecords) ||
      d.maxRecords > MAX_ALLOWED_COMMAND_RECORDS ||
      !isNonNegativeSafeInt(d.watermarkSeq) ||
      !isPositiveSafeInt(d.nextSeq) ||
      !isNonNegativeSafeInt(d.evictedCount) ||
      d.nextSeq <= d.watermarkSeq ||
      !isDensePlainArray(d.records) ||
      d.records.length > d.maxRecords
    ) {
      return fail('invalid_snapshot', 'Invalid commandDedupe metadata');
    }
    const seenSeq = new Set();
    const seenCmdKeys = new Set();
    const parsedRecords = [];
    for (let i = 0; i < d.records.length; i += 1) {
      const rRes = readAllowedRecord(d.records[i], COMMAND_RECORD_SNAPSHOT_FIELDS, 'invalid_snapshot', {
        checkPrivacy: true,
        unknownReason: 'invalid_snapshot',
      });
      if (!rRes.ok) return rRes;
      const r = rRes.value;
      if (!isPositiveSafeInt(r.seq) || r.seq <= d.watermarkSeq || r.seq >= d.nextSeq || seenSeq.has(r.seq)) {
        return fail('invalid_snapshot', 'Invalid or duplicate commandDedupe seq');
      }
      if (!isValidRegionId(r.regionId, true) || !isValidCampaignId(r.campaignId) || !isValidCommandId(r.commandId)) {
        return fail('invalid_snapshot');
      }
      if (typeof r.action !== 'string' || !VALID_ACTIONS.has(r.action)) {
        return fail('invalid_snapshot');
      }
      if (typeof r.inputDigest !== 'string' || !HEX_128_RE.test(r.inputDigest)) {
        return fail('invalid_snapshot');
      }
      if (r.committedRevision !== null && !isNonNegativeSafeInt(r.committedRevision)) {
        return fail('invalid_snapshot');
      }
      const outRes = validateSnapshotOutcome(r.action, r.outcome, config.worldId);
      if (!outRes.ok) return outRes;

      const token = formatRegionToken(config.worldId, config.domainId, config.floorId, r.regionId);
      const cmdKey = JSON.stringify([config.worldId, token, r.campaignId, r.commandId]);
      if (seenCmdKeys.has(cmdKey)) {
        return fail('duplicate_command_record');
      }
      seenSeq.add(r.seq);
      seenCmdKeys.add(cmdKey);
      parsedRecords.push([
        cmdKey,
        {
          seq: r.seq,
          regionId: r.regionId,
          campaignId: r.campaignId,
          commandId: r.commandId,
          action: r.action,
          inputDigest: r.inputDigest,
          committedRevision: r.committedRevision !== null ? cleanZero(r.committedRevision) : null,
          outcome: outRes.value,
        },
      ]);
    }
    parsedRecords.sort((a, b) => a[1].seq - b[1].seq);
    for (let i = 0; i < parsedRecords.length; i += 1) {
      nextCommandRecords.set(parsedRecords[i][0], parsedRecords[i][1]);
    }
    nextEffectiveMaxCommandRecords = d.maxRecords;
    nextCommandNextSeq = d.nextSeq;
    nextCommandWatermark = cleanZero(d.watermarkSeq);
    nextEvictedCommandCount = cleanZero(d.evictedCount);

    // Validate journals.
    if (!isDensePlainArray(snap.journals)) return fail('invalid_snapshot');
    for (let i = 0; i < snap.journals.length; i += 1) {
      const bRes = readAllowedRecord(snap.journals[i], JOURNAL_BUCKET_SNAPSHOT_FIELDS, 'invalid_snapshot', {
        checkPrivacy: true,
        unknownReason: 'invalid_snapshot',
      });
      if (!bRes.ok) return bRes;
      const b = bRes.value;
      if (!isValidIdentityId(b.passportId, 'passport')) return fail('invalid_passport_id');
      if (nextJournals.has(b.passportId) || nextJournalEvicted.has(b.passportId)) {
        return fail('duplicate_journal_passport');
      }
      if (!isNonNegativeSafeInt(b.evictedCount) || !isDensePlainArray(b.entries) || b.entries.length > MAX_ALLOWED_JOURNAL_ENTRIES) {
        return fail('invalid_snapshot');
      }
      const seenEntryIds = new Set();
      const entries = [];
      for (let j = 0; j < b.entries.length; j += 1) {
        const eRes = readAllowedRecord(b.entries[j], JOURNAL_ENTRY_SNAPSHOT_FIELDS, 'invalid_snapshot', {
          checkPrivacy: true,
          unknownReason: 'invalid_snapshot',
        });
        if (!eRes.ok) return eRes;
        const e = eRes.value;
        if (
          !isValidText(e.entryId, MAX_ID_LENGTH) ||
          seenEntryIds.has(e.entryId) ||
          !isValidText(e.category, 64) ||
          e.experienced !== true ||
          !isValidText(e.titleZh, 128) ||
          !isValidText(e.noteZh, MAX_TEXT_LENGTH) ||
          !isValidText(e.regionNameZh, 64) ||
          !isPositiveSafeInt(e.recordedAtGameDay) ||
          !isValidText(e.outcomeLabelZh, 64)
        ) {
          return fail('invalid_snapshot');
        }
        const entryObj = Object.freeze({
          entryId: e.entryId,
          category: e.category,
          experienced: true,
          titleZh: e.titleZh,
          noteZh: e.noteZh,
          regionNameZh: e.regionNameZh,
          recordedAtGameDay: e.recordedAtGameDay,
          outcomeLabelZh: e.outcomeLabelZh,
        });
        const leak = assertNoChecklistLeak(entryObj);
        if (!leak || leak.ok !== true) return fail('checklist_leak');
        seenEntryIds.add(e.entryId);
        entries.push(entryObj);
      }
      if (entries.length > 0) nextJournals.set(b.passportId, entries);
      if (b.evictedCount > 0) nextJournalEvicted.set(b.passportId, cleanZero(b.evictedCount));
    }

    // Verify anchor continuity against borrowed `regionPort` (strictly read-only).
    if (nextAnchors.size > 0) {
      host.setBusy(true);
      try {
        for (const [token, anchor] of nextAnchors.entries()) {
          const campaignsForRegion = [];
          for (const c of nextCampaigns.values()) {
            if (c.regionId === anchor.regionId) campaignsForRegion.push(c);
          }
          const evalRes = evaluateSingleAnchor(
            anchor,
            port,
            portCheck,
            config,
            campaignsForRegion,
            catalog,
            verifyContRes.value,
            legacyProofRes.value
          );
          if (evalRes.fatal) return evalRes.fatal;
          nextAnchors.set(token, evalRes.anchor);
          if (liveMode === 'standalone' && evalRes.anchor.source === 'legacy_standalone') {
            nextRegionRevisions.set(anchor.regionId, {
              revision: evalRes.anchor.revision,
              stateHash: evalRes.anchor.stateHash,
            });
          }
        }
      } finally {
        host.setBusy(false);
      }
    }

    const summary = summarizeWriteBlock(nextAnchors, nextSourceMode, liveMode, nextCampaigns.size);
    nextWriteBlocked = summary.writeBlocked;
    nextWriteBlockedReason = summary.reason;
    if (nextSourceMode === 'standalone' && liveMode === 'shared') {
      const allMigrated =
        nextAnchors.size > 0 &&
        Array.from(nextAnchors.values()).every((a) => a.source === 'shared' && a.status === 'verified');
      if (allMigrated) {
        nextSourceMode = 'shared';
      }
    }
  }

  const initState = host.getState();
  const baseRestoreEpoch = initState.restoreEpoch;
  const baseMutationEpoch = initState.mutationEpoch;
  const statusPreview = buildStatusReport(nextSourceMode, nextWriteBlocked, nextWriteBlockedReason, nextAnchors);

  let applied = false;
  let aborted = false;
  let rolledBack = false;
  let priorState = null;

  function releaseStaged() {
    nextCampaigns = null;
    nextAnchors = null;
    nextRegionRevisions = null;
    nextCommandRecords = null;
    nextJournals = null;
    nextJournalEvicted = null;
  }

  function apply() {
    const err = checkDirectorWritable(host);
    if (err) return err;
    if (applied) return fail('restore_already_applied');
    if (aborted || rolledBack) return fail('restore_already_aborted');
    const curState = host.getState();
    if (curState.restoreEpoch !== baseRestoreEpoch || curState.mutationEpoch !== baseMutationEpoch) {
      aborted = true;
      releaseStaged();
      return fail('stale_restore_prepare', 'Director state changed between prepareRestore and apply');
    }
    priorState = host.swapRestoredState({
      campaigns: nextCampaigns,
      regionAnchors: nextAnchors,
      regionRevisions: nextRegionRevisions,
      commandRecords: nextCommandRecords,
      commandNextSeq: nextCommandNextSeq,
      commandWatermark: nextCommandWatermark,
      evictedCommandCount: nextEvictedCommandCount,
      effectiveMaxCommandRecords: nextEffectiveMaxCommandRecords,
      journalByPassport: nextJournals,
      journalEvictedByPassport: nextJournalEvicted,
      sourceMode: nextSourceMode,
      writeBlocked: nextWriteBlocked,
      writeBlockedReason: nextWriteBlockedReason,
      opCounter: 0,
      deltaPatchHistory: [],
      commandPatchCache: new Map(),
    });
    applied = true;
    releaseStaged();
    return Object.freeze({ ok: true, status: statusPreview });
  }

  function rollback() {
    if (rolledBack) return Object.freeze({ ok: true });
    if (host.isBusy() || host.isNotifying()) {
      return fail('reentrant_warfront_operation');
    }
    rolledBack = true;
    if (applied && priorState !== null && !host.isDisposed()) {
      host.swapRestoredState(priorState);
      priorState = null;
    } else {
      aborted = true;
      releaseStaged();
    }
    return Object.freeze({ ok: true });
  }

  function abort() {
    if (applied) return fail('restore_already_applied');
    if (aborted || rolledBack) return Object.freeze({ ok: true });
    aborted = true;
    releaseStaged();
    return Object.freeze({ ok: true });
  }

  return Object.freeze({
    ok: true,
    apply,
    rollback,
    abort,
    status: statusPreview,
  });
}

/**
 * Reports current region anchor verification status (`readOnly: true`), or
 * re-checks unverified/pending anchors against the bound `WarfrontRegionPort`
 * without mutating the shared store (used after cold-load catch-up in `WP-22AI`).
 *
 * @param {object} host
 * @param {unknown} [rawOptions]
 */
export function reconcileWarfrontAnchors(host, rawOptions) {
  const optInput = rawOptions === undefined ? {} : rawOptions;
  const optChecked = readAllowedRecord(optInput, RECONCILE_OPTIONS_FIELDS, 'invalid_options');
  if (!optChecked.ok) return optChecked;
  const opts = optChecked.value;

  const state = host.getState();
  if (opts.readOnly === true) {
    return buildStatusReport(
      state.sourceMode,
      state.writeBlocked,
      state.writeBlockedReason,
      state.regionAnchors
    );
  }

  const guardErr = checkDirectorWritable(host);
  if (guardErr) return guardErr;

  const verifyContRes = validateOptionalCallback(opts.verifyContinuity, 'verifyContinuity');
  if (!verifyContRes.ok) return verifyContRes;
  const legacyProofRes = validateOptionalCallback(opts.legacyMigrationProof, 'legacyMigrationProof');
  if (!legacyProofRes.ok) return legacyProofRes;

  const config = host.getConfig();
  const catalog = host.catalog;
  const port = host.getPort();
  const liveMode = port !== null ? 'shared' : 'standalone';

  let portCheck = null;
  if (port !== null) {
    portCheck = validateWarfrontRegionPort(port, {
      worldId: config.worldId,
      domainId: config.domainId,
      floorId: config.floorId,
      worldMismatchReason: 'stale_world_id',
    });
    if (!portCheck.ok) return portCheck;
  }

  const updated = new Map();
  host.setBusy(true);
  try {
    for (const [token, anchor] of state.regionAnchors.entries()) {
      const campaignsForRegion = [];
      for (const c of state.campaigns.values()) {
        if (c.regionId === anchor.regionId) campaignsForRegion.push(c);
      }
      const evalRes = evaluateSingleAnchor(
        anchor,
        port,
        portCheck,
        config,
        campaignsForRegion,
        catalog,
        verifyContRes.value,
        legacyProofRes.value
      );
      if (evalRes.fatal) return evalRes.fatal;
      updated.set(token, evalRes.anchor);
    }
  } finally {
    host.setBusy(false);
  }

  let nextSourceMode = state.sourceMode;
  if (nextSourceMode === 'standalone' && liveMode === 'shared' && updated.size > 0) {
    if (Array.from(updated.values()).every((a) => a.source === 'shared' && a.status === 'verified')) {
      nextSourceMode = 'shared';
    }
  }
  const summary = summarizeWriteBlock(updated, nextSourceMode, liveMode, state.campaigns.size);
  host.applyReconciledAnchors(updated, nextSourceMode, summary.writeBlocked, summary.reason);

  return Object.freeze({
    ok: true,
    ...buildStatusReport(nextSourceMode, summary.writeBlocked, summary.reason, updated),
  });
}
