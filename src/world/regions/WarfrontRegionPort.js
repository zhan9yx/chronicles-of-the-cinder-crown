/**
 * @file src/world/regions/WarfrontRegionPort.js
 * Narrow, read-and-prepare-only adapter borrowing an existing `RegionDeltaStore`
 * for warfront/calamity region commits (Turn 22 WP-22H, plan section 4.1).
 *
 * Guarantees:
 * - Borrows `store` without exposing it, mutating its protocol, or calling `ensureRegion`.
 * - Binds explicitly to `(worldId, domainId, floorId)` with no silent domain/floor defaults.
 * - Always resolves a full `RegionKey` for `getRegionSnapshot` and `prepareOperations`.
 * - Performs read-only preflight checks on world identity, explicit `epoch`,
 *   `expectedRevision`, `expectedBaseHash` (empty partition uses store revision-0
 *   semantics with explicit `null` base hash and never fabricates hashes),
 *   strict frozen-protocol `RegionOperation` shapes (no legacy `custom.*` kinds
 *   or legacy `world.flag.set` metadata keys), explicit boolean flag payloads,
 *   identities, and privacy/redaction rules.
 * - Delegates staging directly to `store.prepareOperations` and returns a frozen
 *   synchronous `{ ok: true, commit, cancel }` handle or frozen `{ ok: false, reason }`.
 * - Zero mutable module state; zero network/app/DOM/Three.js imports.
 */

import { isValidIdentityId } from '../../core/IdentityIds.js';
import {
  computeRegionStateHash,
  createEmptyRegionSnapshotData,
} from './RegionCheckpointManager.js';
import { regionSubjectKey, validateRegionOperation } from './RegionSubjectKey.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const FACTORY_FIELDS = new Set(['store', 'worldId', 'domainId', 'floorId']);
const PREPARE_FIELDS = new Set([
  'regionId',
  'expectedRevision',
  'expectedBaseHash',
  'epoch',
  'operations',
]);
const UNSUPPORTED_STORE_FALSE_FLAGS = Object.freeze([
  'atomic',
  'synchronous',
  'syncAtomic',
  'supportsAtomicRollback',
]);
const UNSUPPORTED_STORE_TRUE_FLAGS = Object.freeze(['async', 'isAsync']);
const MAX_BATCH_OPERATIONS = 4096;
const MAX_JSON_DEPTH = 32;
const REJECT_TAG = Symbol('warfront_region_port_reject');

// Never permitted in any warfront region operation payload (public or participant-restricted).
const ALWAYS_FORBIDDEN_PAYLOAD_KEYS = new Set([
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

// Forbidden in public (non-restricted) payloads; allowed only inside explicitly redacted
// participant-scoped operations handled by `RegionDeltaStore`'s visibility filter.
const PUBLIC_FORBIDDEN_PAYLOAD_KEYS = new Set([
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

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function fail(reason, extra) {
  return Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
}

function configError(ErrorCtor, reason, message) {
  const err = new ErrorCtor(message);
  err.reason = reason;
  return err;
}

function cleanZero(value) {
  return value === 0 ? 0 : value;
}

function isNonEmptyTrimmed(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value;
}

function isSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

function isNonNegativeSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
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

function readOwnDataProperty(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
    return { ok: false, found: Boolean(desc), isAccessor: Boolean(desc && !hasOwn(desc, 'value')) };
  }
  return { ok: true, found: true, isAccessor: false, value: desc.value };
}

function readPrototypeProperty(obj, key) {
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
  const thenProp = readPrototypeProperty(value, 'then');
  if (!thenProp.found) return false;
  if (thenProp.isAccessor) return true;
  return typeof thenProp.value === 'function';
}

function suppressNativePromiseRejection(value) {
  if (value instanceof Promise) {
    value.then(
      () => {},
      () => {}
    );
  }
}

function readAllowedRecord(value, allowed, invalidReason, unknownReason = invalidReason) {
  if (!isStrictPlainObject(value)) {
    return fail(invalidReason);
  }
  const keys = Reflect.ownKeys(value);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return fail(invalidReason);
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    if (!allowed.has(key)) return fail(unknownReason);
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      return fail(invalidReason);
    }
    out[key] = desc.value;
  }
  return { ok: true, value: out };
}

function isRejectTag(value) {
  return value !== null && typeof value === 'object' && hasOwn(value, REJECT_TAG);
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

function deepClonePlain(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => deepClonePlain(item));
  }
  const out = {};
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (value[key] !== undefined) {
      Object.defineProperty(out, key, {
        value: deepClonePlain(value[key]),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
  }
  return out;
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

function safelyCancelStoreHandle(handle) {
  if (!handle || typeof handle.cancel !== 'function') return;
  try {
    const res = handle.cancel();
    if (hasThenableShape(res)) {
      suppressNativePromiseRejection(res);
    }
  } catch {
    // Best-effort cleanup while transitioning the port handle to a terminal failure.
  }
}

function matchesRegionKeyObject(candidate, expectedKey) {
  if (!isStrictPlainObject(candidate)) return false;
  const w = readOwnDataProperty(candidate, 'worldId');
  const d = readOwnDataProperty(candidate, 'domainId');
  const f = readOwnDataProperty(candidate, 'floorId');
  const r = readOwnDataProperty(candidate, 'regionId');
  return (
    w.ok &&
    w.value === expectedKey.worldId &&
    d.ok &&
    d.value === expectedKey.domainId &&
    f.ok &&
    f.value === expectedKey.floorId &&
    r.ok &&
    r.value === expectedKey.regionId
  );
}

function inspectStoreContract(store, boundWorldId, worldMismatchReason) {
  if (store === null || typeof store !== 'object' || Array.isArray(store)) {
    return { ok: false, reason: 'invalid_store' };
  }
  try {
    if (hasThenableShape(store)) {
      return { ok: false, reason: 'store_async_unsupported' };
    }
    for (let i = 0; i < UNSUPPORTED_STORE_FALSE_FLAGS.length; i += 1) {
      const prop = readPrototypeProperty(store, UNSUPPORTED_STORE_FALSE_FLAGS[i]);
      if (prop.found && (prop.isAccessor || prop.value === false)) {
        return { ok: false, reason: 'invalid_store' };
      }
    }
    for (let i = 0; i < UNSUPPORTED_STORE_TRUE_FLAGS.length; i += 1) {
      const prop = readPrototypeProperty(store, UNSUPPORTED_STORE_TRUE_FLAGS[i]);
      if (prop.found && (prop.isAccessor || prop.value === true)) {
        return { ok: false, reason: 'store_async_unsupported' };
      }
    }

    const worldProp = readPrototypeProperty(store, 'worldId');
    if (!worldProp.found || worldProp.isAccessor || !isValidIdentityId(worldProp.value, 'world')) {
      return { ok: false, reason: 'invalid_store' };
    }
    if (worldProp.value !== boundWorldId) {
      return { ok: false, reason: worldMismatchReason };
    }

    const readProp = readPrototypeProperty(store, 'getRegionSnapshot');
    if (!readProp.found || readProp.isAccessor || typeof readProp.value !== 'function') {
      return { ok: false, reason: 'invalid_store' };
    }
    if (isAsyncOrGeneratorFunction(readProp.value)) {
      return { ok: false, reason: 'store_async_unsupported' };
    }

    const prepProp = readPrototypeProperty(store, 'prepareOperations');
    if (!prepProp.found || prepProp.isAccessor || typeof prepProp.value !== 'function') {
      return { ok: false, reason: 'invalid_store' };
    }
    if (isAsyncOrGeneratorFunction(prepProp.value)) {
      return { ok: false, reason: 'store_async_unsupported' };
    }

    return {
      ok: true,
      getRegionSnapshot: readProp.value,
      prepareOperations: prepProp.value,
    };
  } catch {
    return { ok: false, reason: 'invalid_store' };
  }
}

function scanPayloadPrivacyAndWorld(value, isRestricted, boundWorldId) {
  if (value === null || typeof value !== 'object') {
    return null;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const issue = scanPayloadPrivacyAndWorld(value[i], isRestricted, boundWorldId);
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
    if (ALWAYS_FORBIDDEN_PAYLOAD_KEYS.has(key)) {
      return 'privacy_blocked';
    }
    if (!isRestricted && PUBLIC_FORBIDDEN_PAYLOAD_KEYS.has(key)) {
      return 'privacy_blocked';
    }
    const child = value[key];
    if (key === 'worldId' && typeof child === 'string' && child !== boundWorldId) {
      return 'cross_world_identity';
    }
    const issue = scanPayloadPrivacyAndWorld(child, isRestricted, boundWorldId);
    if (issue) return issue;
  }
  return null;
}

function validateAndCloneOperations(rawOperations, resolved, boundWorldId) {
  if (!isDensePlainArray(rawOperations) || rawOperations.length === 0) {
    return fail('invalid_operations_batch');
  }
  if (rawOperations.length > MAX_BATCH_OPERATIONS) {
    return fail('operations_batch_too_large');
  }

  const validationScope = {
    worldId: boundWorldId,
    regionKey: resolved.regionKey,
  };
  const forwardOps = new Array(rawOperations.length);
  const expectedOpIds = new Array(rawOperations.length);
  const seenOpIds = new Set();

  for (let i = 0; i < rawOperations.length; i += 1) {
    const checked = validateRegionOperation(rawOperations[i], validationScope);
    if (!checked.ok) {
      return fail(
        checked.reason,
        checked.storage !== undefined ? { storage: checked.storage } : undefined
      );
    }

    const op = checked.operation;
    if (op.revision !== undefined) {
      return fail('invalid_revision');
    }
    if (op.opId !== undefined) {
      if (seenOpIds.has(op.opId)) {
        return fail('duplicate_op_id');
      }
      seenOpIds.add(op.opId);
      expectedOpIds[i] = op.opId;
    } else {
      expectedOpIds[i] = null;
    }

    if (op.kind === 'world.flag.set' && typeof op.payload.value !== 'boolean') {
      return fail('disguised_world_flag', { storage: 'world_systems_slice' });
    }

    const hasParticipants = Boolean(
      (checked.participantPeerIds !== undefined && checked.participantPeerIds.length > 0) ||
        (checked.participantPassportIds !== undefined && checked.participantPassportIds.length > 0)
    );
    if (hasParticipants && op.redactedForNonParticipants === false) {
      return fail('conflicting_redaction_flag');
    }
    const isRestricted = op.redactedForNonParticipants === true || hasParticipants;

    const payloadIssue = scanPayloadPrivacyAndWorld(op.payload, isRestricted, boundWorldId);
    if (payloadIssue) {
      return fail(payloadIssue);
    }

    const forwardOp = {
      kind: op.kind,
      entityId: op.entityId,
      gameSeconds: op.gameSeconds,
      payload: deepClonePlain(op.payload),
    };
    if (op.opId !== undefined) forwardOp.opId = op.opId;
    if (op.actorId !== undefined) forwardOp.actorId = op.actorId;
    if (op.passportId !== undefined) forwardOp.passportId = op.passportId;
    if (isRestricted) forwardOp.redactedForNonParticipants = true;
    if (checked.participantPeerIds !== undefined) {
      forwardOp.participantPeerIds = checked.participantPeerIds.slice();
    }
    if (checked.participantPassportIds !== undefined) {
      forwardOp.participantPassportIds = checked.participantPassportIds.slice();
    }
    forwardOps[i] = forwardOp;
  }

  return { ok: true, forwardOps, expectedOpIds };
}

function readOptionalCounter(snapshot, field) {
  const prop = readOwnDataProperty(snapshot, field);
  if (!prop.found) {
    return { ok: true, value: null };
  }
  if (!prop.ok) {
    return { ok: false };
  }
  if (prop.value === undefined) {
    return { ok: true, value: null };
  }
  if (!isNonNegativeSafeInt(prop.value)) {
    return { ok: false };
  }
  return { ok: true, value: cleanZero(prop.value) };
}

function validateSnapshotRecord(raw, resolved, includeData) {
  if (hasThenableShape(raw)) {
    suppressNativePromiseRejection(raw);
    return fail('store_async_unsupported');
  }
  if (raw === null) {
    return { ok: true, exists: false, snapshot: null };
  }
  if (!isStrictPlainObject(raw)) {
    return fail('store_invalid_snapshot');
  }

  const keys = Reflect.ownKeys(raw);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) {
      return fail('store_invalid_snapshot');
    }
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      return fail('store_invalid_snapshot');
    }
  }

  const keyProp = readOwnDataProperty(raw, 'key');
  if (!keyProp.ok || !matchesRegionKeyObject(keyProp.value, resolved.regionKey)) {
    return fail('store_invalid_snapshot');
  }
  const tokenProp = readOwnDataProperty(raw, 'token');
  if (tokenProp.found && (!tokenProp.ok || tokenProp.value !== resolved.token)) {
    return fail('store_invalid_snapshot');
  }
  const epochProp = readOwnDataProperty(raw, 'epoch');
  if (!epochProp.ok || !isNonNegativeSafeInt(epochProp.value)) {
    return fail('store_invalid_snapshot');
  }
  const revProp = readOwnDataProperty(raw, 'revision');
  if (!revProp.ok || !isNonNegativeSafeInt(revProp.value)) {
    return fail('store_invalid_snapshot');
  }
  const hashProp = readOwnDataProperty(raw, 'stateHash');
  if (!hashProp.ok || !isNonEmptyTrimmed(hashProp.value)) {
    return fail('store_invalid_snapshot');
  }

  const lastChk = readOptionalCounter(raw, 'lastCheckpointRevision');
  const earliest = readOptionalCounter(raw, 'earliestLogFromRevision');
  const retainedCount = readOptionalCounter(raw, 'retainedPatchCount');
  const retainedBytes = readOptionalCounter(raw, 'retainedLogBytes');
  if (!lastChk.ok || !earliest.ok || !retainedCount.ok || !retainedBytes.ok) {
    return fail('store_invalid_snapshot');
  }

  const dataProp = readOwnDataProperty(raw, 'snapshotData');
  if (!dataProp.ok || !isStrictPlainObject(dataProp.value)) {
    return fail('store_invalid_snapshot');
  }

  let snapshotData = null;
  if (includeData) {
    const cloned = cloneStrictJson(dataProp.value, true, 0, new Set());
    if (isRejectTag(cloned)) {
      return fail('store_invalid_snapshot');
    }
    snapshotData = cloned;
  }

  return {
    ok: true,
    exists: true,
    snapshot: {
      epoch: cleanZero(epochProp.value),
      revision: cleanZero(revProp.value),
      stateHash: hashProp.value,
      lastCheckpointRevision: lastChk.value,
      earliestLogFromRevision: earliest.value,
      retainedPatchCount: retainedCount.value,
      retainedLogBytes: retainedBytes.value,
      snapshotData,
    },
  };
}

function validatePrepareHandle(handle) {
  if (hasThenableShape(handle)) {
    suppressNativePromiseRejection(handle);
    return fail('store_async_unsupported');
  }
  if (!isStrictPlainObject(handle)) {
    return fail('store_invalid_result');
  }
  const okOwn = readOwnDataProperty(handle, 'ok');
  if (!okOwn.ok) {
    return fail('store_invalid_result');
  }
  if (okOwn.value === false) {
    const reasonOwn = readOwnDataProperty(handle, 'reason');
    const storageOwn = readOwnDataProperty(handle, 'storage');
    const reason =
      reasonOwn.ok && isNonEmptyTrimmed(reasonOwn.value)
        ? reasonOwn.value
        : 'store_prepare_rejected';
    return fail(
      reason,
      storageOwn.ok && isNonEmptyTrimmed(storageOwn.value) ? { storage: storageOwn.value } : undefined
    );
  }
  if (okOwn.value !== true) {
    return fail('store_invalid_result');
  }

  const commitOwn = readOwnDataProperty(handle, 'commit');
  const cancelOwn = readOwnDataProperty(handle, 'cancel');
  const cleanup = () => {
    if (cancelOwn.ok && isSyncFunction(cancelOwn.value)) {
      safelyCancelStoreHandle({ cancel: cancelOwn.value });
    }
  };
  if (!commitOwn.ok || !cancelOwn.ok) {
    cleanup();
    return fail('store_invalid_result');
  }
  if (isAsyncOrGeneratorFunction(commitOwn.value) || isAsyncOrGeneratorFunction(cancelOwn.value)) {
    cleanup();
    return fail('store_async_unsupported');
  }
  if (!isSyncFunction(commitOwn.value) || !isSyncFunction(cancelOwn.value)) {
    cleanup();
    return fail('store_invalid_result');
  }
  return { ok: true, commit: commitOwn.value, cancel: cancelOwn.value };
}

function validateAndCloneCommittedPatch(raw, expected) {
  if (hasThenableShape(raw)) {
    suppressNativePromiseRejection(raw);
    return fail('store_async_unsupported');
  }
  if (!isStrictPlainObject(raw)) {
    return fail('store_invalid_result');
  }

  const okProto = readPrototypeProperty(raw, 'ok');
  if (okProto.found) {
    const okOwn = readOwnDataProperty(raw, 'ok');
    if (!okOwn.ok) {
      return fail('store_invalid_result');
    }
    if (okOwn.value === false) {
      const reasonOwn = readOwnDataProperty(raw, 'reason');
      const reason =
        reasonOwn.ok && isNonEmptyTrimmed(reasonOwn.value)
          ? reasonOwn.value
          : 'store_commit_rejected';
      return {
        ok: false,
        reason,
        retryable: reason === 'reentrant_region_store_operation',
      };
    }
    return fail('store_invalid_result');
  }

  const cloned = cloneStrictJson(raw, false, 0, new Set());
  if (isRejectTag(cloned)) {
    return fail('store_invalid_result');
  }

  if (
    cloned.worldId !== expected.regionKey.worldId ||
    cloned.domainId !== expected.regionKey.domainId ||
    cloned.floorId !== expected.regionKey.floorId ||
    cloned.regionId !== expected.regionKey.regionId ||
    !isNonNegativeSafeInt(cloned.epoch) ||
    cloned.epoch !== expected.epoch ||
    !isNonNegativeSafeInt(cloned.fromRevision) ||
    cloned.fromRevision !== expected.fromRevision ||
    !isNonNegativeSafeInt(cloned.toRevision) ||
    cloned.toRevision !== expected.fromRevision + expected.expectedOpIds.length ||
    !isNonEmptyTrimmed(cloned.baseHash) ||
    !isNonEmptyTrimmed(cloned.resultHash) ||
    (expected.baseHash !== null && cloned.baseHash !== expected.baseHash)
  ) {
    return fail('store_invalid_result');
  }

  if (
    cloned.encodedBytes !== undefined &&
    !isNonNegativeSafeInt(cloned.encodedBytes)
  ) {
    return fail('store_invalid_result');
  }

  if (!Array.isArray(cloned.operations) || cloned.operations.length !== expected.expectedOpIds.length) {
    return fail('store_invalid_result');
  }

  for (let i = 0; i < cloned.operations.length; i += 1) {
    const op = cloned.operations[i];
    if (
      !isStrictPlainObject(op) ||
      !isNonEmptyTrimmed(op.opId) ||
      op.revision !== expected.fromRevision + i + 1
    ) {
      return fail('store_invalid_result');
    }
    const reqOpId = expected.expectedOpIds[i];
    if (reqOpId !== null && op.opId !== reqOpId) {
      return fail('store_invalid_result');
    }
  }

  return { ok: true, patch: cloned };
}

/**
 * Creates a narrow, frozen warfront region port borrowing an existing `RegionDeltaStore`
 * bound to an explicit `(worldId, domainId, floorId)` partition coordinate.
 *
 * @param {object} options
 * @param {import('./RegionDeltaStore.js').RegionDeltaStore} options.store Borrowed store
 * @param {string} options.worldId Canonical `world_*` identity matching `store.worldId`
 * @param {number} options.domainId Explicit safe-integer spatial domain ID
 * @param {number} options.floorId Explicit safe-integer floor ID
 * @returns {Readonly<{
 *   worldId: string,
 *   domainId: number,
 *   floorId: number,
 *   read: (regionId: string) => Readonly<object>,
 *   prepare: (request: {
 *     regionId: string,
 *     expectedRevision: number,
 *     expectedBaseHash: string | null,
 *     epoch: number,
 *     operations: ReadonlyArray<object>,
 *   }) => Readonly<{ ok: true, commit: () => object, cancel: () => Readonly<object> }> | Readonly<{ ok: false, reason: string, storage?: string }>,
 * }>}
 */
export function createWarfrontRegionPort(options) {
  const checked = readAllowedRecord(options, FACTORY_FIELDS, 'invalid_options', 'unknown_field');
  if (!checked.ok) {
    throw configError(TypeError, checked.reason, `Invalid warfront region port options: ${checked.reason}`);
  }
  const { store, worldId, domainId, floorId } = checked.value;

  if (!isValidIdentityId(worldId, 'world')) {
    throw configError(TypeError, 'invalid_world_id', 'createWarfrontRegionPort requires a valid worldId');
  }
  if (!isSafeInt(domainId)) {
    throw configError(TypeError, 'invalid_domain_id', 'createWarfrontRegionPort requires an explicit safe-integer domainId');
  }
  if (!isSafeInt(floorId)) {
    throw configError(TypeError, 'invalid_floor_id', 'createWarfrontRegionPort requires an explicit safe-integer floorId');
  }

  const boundWorldId = worldId;
  const boundDomainId = cleanZero(domainId);
  const boundFloorId = cleanZero(floorId);

  const initialStore = inspectStoreContract(store, boundWorldId, 'cross_world_identity');
  if (!initialStore.ok) {
    const Ctor = initialStore.reason === 'cross_world_identity' ? RangeError : TypeError;
    throw configError(Ctor, initialStore.reason, `Invalid borrowed store: ${initialStore.reason}`);
  }

  let busy = false;

  function resolveBoundRegion(regionId) {
    if (!isNonEmptyTrimmed(regionId) || regionId.includes('|d:') || regionId.includes('\0')) {
      return fail('invalid_region_id');
    }
    const resolved = regionSubjectKey(
      {
        worldId: boundWorldId,
        domainId: boundDomainId,
        floorId: boundFloorId,
        regionId,
      },
      boundWorldId
    );
    if (resolved.ok === false) {
      return resolved;
    }
    if (typeof resolved.token !== 'string') {
      return fail('invalid_region_id');
    }
    return {
      ok: true,
      regionKey: Object.freeze({
        worldId: resolved.worldId,
        domainId: resolved.domainId,
        floorId: resolved.floorId,
        regionId: resolved.regionId,
      }),
      token: resolved.token,
      subjectKey: resolved.key,
    };
  }

  function readSnapshotFromStore(storeCheck, resolved, includeData) {
    let raw;
    try {
      raw = storeCheck.getRegionSnapshot.call(store, {
        worldId: resolved.regionKey.worldId,
        domainId: resolved.regionKey.domainId,
        floorId: resolved.regionKey.floorId,
        regionId: resolved.regionKey.regionId,
      });
    } catch (error) {
      return fail(extractErrorReason(error, 'store_read_error'));
    }
    return validateSnapshotRecord(raw, resolved, includeData);
  }

  function checkBaseContinuity(liveRes, expected) {
    if (expected.existedAtPrepare) {
      if (!liveRes.exists) return 'stale_base_revision';
      if (liveRes.snapshot.epoch !== expected.epoch) return 'stale_epoch';
      if (
        liveRes.snapshot.revision !== expected.fromRevision ||
        liveRes.snapshot.stateHash !== expected.baseHash
      ) {
        return 'stale_base_revision';
      }
      return null;
    }
    if (!liveRes.exists) {
      return null;
    }
    if (liveRes.snapshot.epoch !== expected.epoch) return 'stale_epoch';
    if (liveRes.snapshot.revision !== 0) return 'stale_base_revision';
    const expectedEmptyHash =
      expected.baseHash !== null
        ? expected.baseHash
        : computeRegionStateHash({
            regionKey: expected.regionKey,
            epoch: expected.epoch,
            revision: 0,
            baseTerrainHash: '',
            snapshotData: createEmptyRegionSnapshotData(),
          });
    if (liveRes.snapshot.stateHash !== expectedEmptyHash) {
      return 'stale_base_revision';
    }
    return null;
  }

  function read(regionId) {
    if (busy) {
      return fail('reentrant_region_port_operation');
    }
    const resolved = resolveBoundRegion(regionId);
    if (!resolved.ok) {
      return resolved;
    }
    const storeCheck = inspectStoreContract(store, boundWorldId, 'stale_world_id');
    if (!storeCheck.ok) {
      return fail(storeCheck.reason);
    }

    busy = true;
    try {
      const snapRes = readSnapshotFromStore(storeCheck, resolved, true);
      if (!snapRes.ok) {
        return snapRes;
      }
      const afterReadStore = inspectStoreContract(store, boundWorldId, 'stale_world_id');
      if (!afterReadStore.ok) {
        return fail(afterReadStore.reason);
      }
      if (!snapRes.exists) {
        return Object.freeze({
          ok: true,
          exists: false,
          regionKey: resolved.regionKey,
          token: resolved.token,
          subjectKey: resolved.subjectKey,
          epoch: null,
          revision: 0,
          stateHash: null,
          lastCheckpointRevision: 0,
          earliestLogFromRevision: 0,
          retainedPatchCount: 0,
          retainedLogBytes: 0,
          snapshotData: null,
        });
      }
      const snap = snapRes.snapshot;
      return Object.freeze({
        ok: true,
        exists: true,
        regionKey: resolved.regionKey,
        token: resolved.token,
        subjectKey: resolved.subjectKey,
        epoch: snap.epoch,
        revision: snap.revision,
        stateHash: snap.stateHash,
        lastCheckpointRevision: snap.lastCheckpointRevision,
        earliestLogFromRevision: snap.earliestLogFromRevision,
        retainedPatchCount: snap.retainedPatchCount,
        retainedLogBytes: snap.retainedLogBytes,
        snapshotData: snap.snapshotData,
      });
    } finally {
      busy = false;
    }
  }

  function prepare(request) {
    if (busy) {
      return fail('reentrant_region_port_operation');
    }
    const reqChecked = readAllowedRecord(
      request,
      PREPARE_FIELDS,
      'invalid_prepare_request',
      'unknown_field'
    );
    if (!reqChecked.ok) {
      return reqChecked;
    }
    const req = reqChecked.value;

    const resolved = resolveBoundRegion(req.regionId);
    if (!resolved.ok) {
      return resolved;
    }
    if (!isNonNegativeSafeInt(req.epoch)) {
      return fail('invalid_epoch');
    }
    if (!isNonNegativeSafeInt(req.expectedRevision)) {
      return fail('invalid_expected_revision');
    }
    const epoch = cleanZero(req.epoch);
    const expectedRevision = cleanZero(req.expectedRevision);

    if (req.expectedBaseHash === undefined) {
      return fail('missing_base_hash');
    }
    if (req.expectedBaseHash !== null) {
      if (!isNonEmptyTrimmed(req.expectedBaseHash)) {
        return fail('invalid_base_hash');
      }
    } else if (expectedRevision !== 0) {
      return fail('missing_base_hash');
    }

    const batch = validateAndCloneOperations(req.operations, resolved, boundWorldId);
    if (!batch.ok) {
      return batch;
    }

    const storeCheck = inspectStoreContract(store, boundWorldId, 'stale_world_id');
    if (!storeCheck.ok) {
      return fail(storeCheck.reason);
    }

    let existedAtPrepare = false;
    let baseHashAtPrepare = req.expectedBaseHash;
    let activeHandle = null;

    busy = true;
    try {
      const snapRes = readSnapshotFromStore(storeCheck, resolved, false);
      if (!snapRes.ok) {
        return snapRes;
      }

      const afterReadStore = inspectStoreContract(store, boundWorldId, 'stale_world_id');
      if (!afterReadStore.ok) {
        return fail(afterReadStore.reason);
      }

      existedAtPrepare = snapRes.exists;
      const storeOptions = { epoch, expectedRevision };

      if (snapRes.exists) {
        const snap = snapRes.snapshot;
        if (snap.epoch !== epoch) {
          return fail('stale_epoch');
        }
        if (snap.revision !== expectedRevision) {
          return fail('stale_base_revision');
        }
        if (req.expectedBaseHash === null || req.expectedBaseHash !== snap.stateHash) {
          return fail('stale_base_revision');
        }
        baseHashAtPrepare = snap.stateHash;
        storeOptions.expectedBaseHash = req.expectedBaseHash;
      } else {
        if (expectedRevision !== 0) {
          return fail('stale_base_revision');
        }
        if (req.expectedBaseHash !== null) {
          storeOptions.expectedBaseHash = req.expectedBaseHash;
        }
      }

      let rawHandle;
      try {
        rawHandle = afterReadStore.prepareOperations.call(
          store,
          {
            worldId: resolved.regionKey.worldId,
            domainId: resolved.regionKey.domainId,
            floorId: resolved.regionKey.floorId,
            regionId: resolved.regionKey.regionId,
          },
          batch.forwardOps,
          storeOptions
        );
      } catch (error) {
        return fail(extractErrorReason(error, 'store_prepare_error'));
      }

      const handleCheck = validatePrepareHandle(rawHandle);
      if (!handleCheck.ok) {
        return handleCheck;
      }
      const afterPrepareStore = inspectStoreContract(store, boundWorldId, 'stale_world_id');
      if (!afterPrepareStore.ok) {
        safelyCancelStoreHandle({ cancel: handleCheck.cancel });
        return fail(afterPrepareStore.reason);
      }
      activeHandle = { commit: handleCheck.commit, cancel: handleCheck.cancel };
    } finally {
      busy = false;
    }

    const expected = {
      existedAtPrepare,
      regionKey: resolved.regionKey,
      epoch,
      fromRevision: expectedRevision,
      baseHash: baseHashAtPrepare,
      expectedOpIds: batch.expectedOpIds,
    };

    let state = 'staged';
    let committedPatch = null;
    let terminalFailure = null;

    function rejectTerminal(reason) {
      state = 'rejected';
      terminalFailure = fail(reason);
      activeHandle = null;
      return terminalFailure;
    }

    function commit() {
      if (state === 'committed') {
        return deepClonePlain(committedPatch);
      }
      if (state === 'cancelled') {
        return fail('already_cancelled');
      }
      if (state === 'rejected') {
        return terminalFailure;
      }
      if (busy) {
        return fail('reentrant_region_port_operation');
      }

      const liveStore = inspectStoreContract(store, boundWorldId, 'stale_world_id');
      if (!liveStore.ok) {
        safelyCancelStoreHandle(activeHandle);
        return rejectTerminal(liveStore.reason);
      }

      busy = true;
      try {
        const liveSnap = readSnapshotFromStore(liveStore, resolved, false);
        if (!liveSnap.ok) {
          safelyCancelStoreHandle(activeHandle);
          return rejectTerminal(liveSnap.reason);
        }

        const driftReason = checkBaseContinuity(liveSnap, expected);
        if (driftReason !== null) {
          safelyCancelStoreHandle(activeHandle);
          return rejectTerminal(driftReason);
        }

        const recheckedStore = inspectStoreContract(store, boundWorldId, 'stale_world_id');
        if (!recheckedStore.ok) {
          safelyCancelStoreHandle(activeHandle);
          return rejectTerminal(recheckedStore.reason);
        }

        let rawOutcome;
        try {
          rawOutcome = activeHandle.commit();
        } catch (error) {
          return rejectTerminal(extractErrorReason(error, 'store_commit_error'));
        }

        const verdict = validateAndCloneCommittedPatch(rawOutcome, expected);
        if (!verdict.ok) {
          if (verdict.retryable) {
            return fail(verdict.reason);
          }
          return rejectTerminal(verdict.reason);
        }

        committedPatch = verdict.patch;
        state = 'committed';
        activeHandle = null;
        return deepClonePlain(committedPatch);
      } finally {
        busy = false;
      }
    }

    function cancel() {
      if (state === 'committed') {
        return fail('already_committed');
      }
      if (state === 'rejected') {
        return fail('already_rejected');
      }
      if (state === 'cancelled') {
        return Object.freeze({ ok: true, cancelled: true });
      }
      if (busy) {
        return fail('reentrant_region_port_operation');
      }

      busy = true;
      try {
        let rawCancel;
        try {
          rawCancel = activeHandle.cancel();
        } catch (error) {
          return rejectTerminal(extractErrorReason(error, 'store_cancel_error'));
        }

        if (hasThenableShape(rawCancel)) {
          suppressNativePromiseRejection(rawCancel);
          return rejectTerminal('store_async_unsupported');
        }
        if (isStrictPlainObject(rawCancel)) {
          const okOwn = readOwnDataProperty(rawCancel, 'ok');
          if (okOwn.ok && okOwn.value === false) {
            const reasonOwn = readOwnDataProperty(rawCancel, 'reason');
            const reason =
              reasonOwn.ok && isNonEmptyTrimmed(reasonOwn.value)
                ? reasonOwn.value
                : 'store_cancel_rejected';
            if (reason === 'reentrant_region_store_operation') {
              return fail(reason);
            }
            return rejectTerminal(reason);
          }
        }

        state = 'cancelled';
        activeHandle = null;
        return Object.freeze({ ok: true, cancelled: true });
      } finally {
        busy = false;
      }
    }

    return Object.freeze({ ok: true, commit, cancel });
  }

  return Object.freeze({
    worldId: boundWorldId,
    domainId: boundDomainId,
    floorId: boundFloorId,
    read,
    prepare,
  });
}
