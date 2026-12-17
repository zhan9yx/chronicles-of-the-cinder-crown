/**
 * @file src/world/regions/RegionDeltaStore.js
 * Partitioned deterministic region delta log, subscription router, incremental
 * DeltaSyncFrame emitter (`omitsFullDomainBundle: true`), and reconnect catch-up
 * envelope builder aligned with `src/contracts/RegionDelta.d.ts`
 * (Wave 8 Track B W8-B6-03, contractVersion = 1).
 */

import {
  assertValidIdentityId,
  computeDeterministicHash128,
  isValidIdentityId,
} from '../../core/IdentityIds.js';
import {
  RegionCheckpointManager,
  applyRegionOperationToSnapshot,
  computeOperationPayloadCommitment,
  computeRegionStateHash,
  createEmptyRegionSnapshotData,
  estimateEncodedBytes,
  formatRegionKeyToken,
  normalizeRegionKey,
  parseRegionKeyToken,
} from './RegionCheckpointManager.js';
import { validateRegionOperation } from './RegionSubjectKey.js';

export const REGION_DELTA_PROTOCOL_VERSION = 1;

export const REGION_SUBSCRIPTION_PRIORITIES = Object.freeze([
  'active',
  'adjacent',
  'party_watch',
]);

const PRIORITY_WEIGHT = Object.freeze({
  active: 0,
  adjacent: 1,
  party_watch: 2,
});

// Registered legacy Wave 8 production `custom.*` operation kinds emitted by
// ApexMonsterEcologyService and HundredFloorDeepwellService under the frozen
// RegionDelta.d.ts contract. Unregistered `custom.*` and unknown kinds are
// rejected so sparse world state stays in `extensions.tier0Services.worldSystems`.
const LEGACY_CUSTOM_REGION_OPERATION_KINDS = Object.freeze([
  'custom.ecology.beast.spawned',
  'custom.ecology.beast.clue_inspected',
  'custom.ecology.beast.migrated',
  'custom.ecology.beast.part_broken',
  'custom.ecology.beast.carved',
  'custom.ecology.beast.defeated',
  'custom.deepwell.floor.reached',
  'custom.deepwell.relay_camp.unlocked',
  'custom.deepwell.shaft.unlocked',
  'custom.deepwell.camp.extracted',
  'custom.deepwell.mechanism.resolved',
  'custom.deepwell.arena_mechanism.activated',
]);

// Shipped Wave 8 provenance string metadata keys attached to `world.flag.set`
// payloads by RareEncounterEngine.resolveEncounter.
const LEGACY_WORLD_FLAG_METADATA_KEYS = Object.freeze([
  'opportunityId',
  'templateId',
  'solutionId',
  'mutationId',
  'summaryZh',
]);

/**
 * Validates a candidate `RegionOperation` using `RegionDeltaStore`'s shared
 * `validateRegionOperation` rules, registered legacy `custom.*` kinds, and
 * shipped `world.flag.set` provenance metadata keys.
 *
 * @param {object} operation
 * @param {{ worldId?: string, regionKey?: object | string }} [scope]
 */
export function validateRegionDeltaOperation(operation, scope) {
  if (scope === undefined) {
    return validateRegionOperation(operation, {
      allowedCustomKinds: LEGACY_CUSTOM_REGION_OPERATION_KINDS,
      allowedWorldFlagMetadataKeys: LEGACY_WORLD_FLAG_METADATA_KEYS,
    });
  }
  if (scope === null || typeof scope !== 'object' || Array.isArray(scope)) {
    return validateRegionOperation(operation, scope);
  }
  const validationOptions = {
    allowedCustomKinds: LEGACY_CUSTOM_REGION_OPERATION_KINDS,
    allowedWorldFlagMetadataKeys: LEGACY_WORLD_FLAG_METADATA_KEYS,
  };
  if (scope.worldId !== undefined) {
    validationOptions.worldId = scope.worldId;
  }
  if (scope.regionKey !== undefined) {
    validationOptions.regionKey = scope.regionKey;
  }
  return validateRegionOperation(operation, validationOptions);
}

const RANGE_ERROR_REASONS = new Set([
  'unsupported_region_operation',
  'disguised_world_flag',
  'cross_world_identity',
  'invalid_world_id',
  'invalid_region_key',
]);

function createOperationValidationError(index, result) {
  const storageHint = result.storage ? ` (store in ${result.storage})` : '';
  const message = `Invalid RegionOperation at index ${index}: ${result.reason}${storageHint}`;
  const ErrorCtor = RANGE_ERROR_REASONS.has(result.reason) ? RangeError : TypeError;
  const err = new ErrorCtor(message);
  err.code = 'ERR_INVALID_REGION_OPERATION';
  err.reason = result.reason;
  err.index = index;
  if (result.storage !== undefined) {
    err.storage = result.storage;
  }
  return err;
}

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function failPrepare(reason, extra) {
  return Object.freeze(extra ? { ok: false, reason, ...extra } : { ok: false, reason });
}

function isStrictPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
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

function hasThenableShape(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return false;
  }
  if (value instanceof Promise || Object.prototype.toString.call(value) === '[object Promise]') {
    return true;
  }
  let cursor = value;
  while (cursor !== null) {
    const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
    if (desc) {
      if (!hasOwn(desc, 'value')) {
        return true;
      }
      return typeof desc.value === 'function';
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return false;
}

function suppressNativePromiseRejection(value) {
  if (value instanceof Promise) {
    value.then(
      () => {},
      () => {}
    );
  }
}

function readOwnDataProperty(obj, key) {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
    return { ok: false, found: Boolean(desc) };
  }
  return { ok: true, found: true, value: desc.value };
}

function assertSafePlainRecord(value, label, invalidReason) {
  if (!isStrictPlainObject(value)) {
    const err = new TypeError(`${label} must be a plain object`);
    err.reason = invalidReason;
    throw err;
  }
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') {
      const err = new TypeError(`${label} must not contain symbol keys`);
      err.reason = invalidReason;
      throw err;
    }
    if (DANGEROUS_KEYS.has(key)) {
      const err = new TypeError(`${label} must not contain dangerous key "${key}"`);
      err.reason = 'dangerous_property';
      throw err;
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      const err = new TypeError(`${label} must contain only own enumerable data properties`);
      err.reason = invalidReason;
      throw err;
    }
  }
}

function resolvePrepareFailureReason(error, fallback = 'invalid_region_operation') {
  if (error && typeof error.reason === 'string' && error.reason.trim().length > 0) {
    return error.reason.trim();
  }
  const msg = String(error?.message || '');
  if (msg.includes('does not match store worldId')) {
    return 'cross_world_identity';
  }
  if (msg.includes('RegionKey')) {
    return 'invalid_region_key';
  }
  if (msg.includes('timestampMs') || msg.includes('Invalid time value')) {
    return 'invalid_timestamp';
  }
  return fallback;
}

function inspectCheckpointManager(manager) {
  if (manager === null || typeof manager !== 'object') {
    return { ok: false, reason: 'invalid_checkpoint_manager' };
  }
  let cursor = manager;
  while (cursor !== null) {
    const desc = Object.getOwnPropertyDescriptor(cursor, 'createCheckpoint');
    if (desc) {
      if (!hasOwn(desc, 'value')) {
        return { ok: false, reason: 'invalid_checkpoint_manager' };
      }
      if (isAsyncOrGeneratorFunction(desc.value)) {
        return { ok: false, reason: 'checkpoint_manager_async_unsupported' };
      }
      if (!isSyncFunction(desc.value)) {
        return { ok: false, reason: 'invalid_checkpoint_manager' };
      }
      return { ok: true, createCheckpoint: desc.value };
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return { ok: false, reason: 'invalid_checkpoint_manager' };
}

function isValidCheckpointResult(chk, expectedRevision, expectedStateHash) {
  if (!isStrictPlainObject(chk) || hasThenableShape(chk)) {
    return false;
  }
  const rev = readOwnDataProperty(chk, 'revision');
  const hash = readOwnDataProperty(chk, 'stateHash');
  return rev.ok && rev.value === expectedRevision && hash.ok && hash.value === expectedStateHash;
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
    const k = keys[i];
    if (value[k] !== undefined) {
      out[k] = deepClonePlain(value[k]);
    }
  }
  return out;
}

/**
 * Authoritative partitioned delta log and peer subscription manager for a single `WorldInstance`.
 */
export class RegionDeltaStore {
  /**
   * @param {object} options
   * @param {string} options.worldId Canonical `world_*` ID
   * @param {number} [options.maxLogBytesPerRegion=262144] Rolling byte cap per region (default 256 KB)
   * @param {number} [options.maxLogAgeMsPerRegion=300000] Rolling age cap per region (default 5 min)
   * @param {number} [options.maxPatchesPerRegion=512] Rolling patch count cap per region
   * @param {number} [options.checkpointIntervalRevisions=32] Periodic checkpoint cadence in revisions
   * @param {number} [options.maxCheckpointsPerRegion=4]
   * @param {RegionCheckpointManager} [options.checkpointManager]
   * @param {() => number} [options.nowMs] Injectable monotonic/wall clock in ms
   */
  constructor(options = {}) {
    if (!options || typeof options !== 'object') {
      throw new TypeError('RegionDeltaStore requires an options object with worldId');
    }
    this.worldId = assertValidIdentityId(options.worldId, 'world', 'worldId');
    this.maxLogBytesPerRegion = Math.max(
      256,
      Math.floor(Number(options.maxLogBytesPerRegion) || 256 * 1024)
    );
    this.maxLogAgeMsPerRegion = Math.max(
      100,
      Math.floor(Number(options.maxLogAgeMsPerRegion) || 5 * 60 * 1000)
    );
    this.maxPatchesPerRegion = Math.max(
      1,
      Math.floor(Number(options.maxPatchesPerRegion) || 512)
    );
    this.checkpointIntervalRevisions = Math.max(
      1,
      Math.floor(Number(options.checkpointIntervalRevisions) || 32)
    );
    this._nowMs = typeof options.nowMs === 'function' ? options.nowMs : () => Date.now();

    this.checkpointManager =
      options.checkpointManager ||
      new RegionCheckpointManager({
        worldId: this.worldId,
        maxCheckpointsPerRegion: options.maxCheckpointsPerRegion ?? 4,
        nowMs: this._nowMs,
      });

    /**
     * Per-region partition state keyed by `formatRegionKeyToken(regionKey)`.
     * @type {Map<string, {
     *   key: import('../../contracts/RegionDelta.js').RegionKey,
     *   token: string,
     *   epoch: number,
     *   revision: number,
     *   baseTerrainHash: string,
     *   stateHash: string,
     *   lastCheckpointRevision: number,
     *   updatedAtUtc: string,
     *   snapshotData: Record<string, unknown>,
     *   patches: Array<{
     *     patch: import('../../contracts/RegionDelta.js').RegionDeltaPatch,
     *     createdAtMs: number,
     *     opVisibilityByOpId: Map<string, {
     *       participantPeerIds: Set<string> | null,
     *       participantPassportIds: Set<string> | null,
     *       privatePayload: Record<string, unknown> | null,
     *       commitment: string | null
     *     }>
     *   }>,
     *   revisionHashHistory: Map<number, string>,
     *   totalLogBytes: number
     * }>}
     */
    this._regions = new Map();

    /**
     * Per-peer region subscriptions: `Map<peerId, Map<regionToken, RegionSubscription>>`
     * @type {Map<string, Map<string, import('../../contracts/RegionDelta.js').RegionSubscription>>}
     */
    this._subscriptionsByPeer = new Map();

    /** @type {Map<string, string>} peerId -> passportId */
    this._passportByPeer = new Map();

    /** @type {Map<string, number>} peerId -> last acked command seq */
    this._ackedCommandSeqByPeer = new Map();

    this._worldRevision = 0;
    this._nextFrameSeq = 1;
    this._nextOpSeq = 1;
    this._nextSubSeq = 1;
    this._busy = false;
  }

  get currentWorldRevision() {
    return this._worldRevision;
  }

  _resolveRegionInput(regionKeyOrId) {
    if (typeof regionKeyOrId === 'string') {
      if (regionKeyOrId.includes('|d:')) {
        return normalizeRegionKey(parseRegionKeyToken(regionKeyOrId), this.worldId);
      }
      return normalizeRegionKey(
        {
          worldId: this.worldId,
          domainId: 0,
          floorId: 0,
          regionId: regionKeyOrId,
        },
        this.worldId
      );
    }
    return normalizeRegionKey(
      {
        worldId: this.worldId,
        domainId: 0,
        floorId: 0,
        ...regionKeyOrId,
      },
      this.worldId
    );
  }

  /**
   * Ensures a region partition is initialized in the store.
   *
   * @param {import('../../contracts/RegionDelta.js').RegionKey | string} regionInput
   * @param {object} [initOptions]
   * @param {number} [initOptions.epoch=0]
   * @param {string} [initOptions.baseTerrainHash='']
   * @param {Record<string, unknown>} [initOptions.initialSnapshotData]
   */
  ensureRegion(regionInput, initOptions = {}) {
    const key = this._resolveRegionInput(regionInput);
    const token = formatRegionKeyToken(key);
    let entry = this._regions.get(token);
    if (entry) {
      return entry;
    }

    const epoch = Math.max(0, Math.floor(Number(initOptions.epoch) || 0));
    const baseTerrainHash =
      typeof initOptions.baseTerrainHash === 'string' ? initOptions.baseTerrainHash : '';
    const snapshotData = createEmptyRegionSnapshotData(initOptions.initialSnapshotData);
    const initialHash = computeRegionStateHash({
      regionKey: key,
      epoch,
      revision: 0,
      baseTerrainHash,
      snapshotData,
    });
    const nowIso = new Date(Number(this._nowMs())).toISOString();

    const revisionHashHistory = new Map();
    revisionHashHistory.set(0, initialHash);

    entry = {
      key,
      token,
      epoch,
      revision: 0,
      baseTerrainHash,
      stateHash: initialHash,
      lastCheckpointRevision: 0,
      updatedAtUtc: nowIso,
      snapshotData,
      patches: [],
      revisionHashHistory,
      totalLogBytes: 0,
    };

    this._regions.set(token, entry);
    return entry;
  }

  /**
   * Validates and stages a single authoritative `RegionOperation` without mutating store state,
   * checkpoints, sequence counters, or retention history until `commit()` succeeds.
   */
  prepareOperation(regionInput, rawOperation, options = {}) {
    return this.prepareOperations(regionInput, [rawOperation], options);
  }

  /**
   * Validates and stages one or more ordered `RegionOperation` records for a single region
   * partition without mutating any live state until `commit()` succeeds.
   * `commit()` re-checks the target region's base revision/hash/epoch, creates any required
   * checkpoint with single-region rollback on failure, returns the cloned `RegionDeltaPatch`
   * on success, and is idempotent. `cancel()` discards staged state cleanly.
   *
   * @param {import('../../contracts/RegionDelta.js').RegionKey | string} regionInput
   * @param {ReadonlyArray<object>} rawOperations
   * @param {object} [options]
   * @param {number} [options.timestampMs]
   * @param {number} [options.expectedRevision]
   * @param {string} [options.expectedBaseHash]
   * @returns {Readonly<{ ok: true, commit: () => import('../../contracts/RegionDelta.js').RegionDeltaPatch | Readonly<{ ok: false, reason: string }>, cancel: () => Readonly<{ ok: boolean, cancelled?: boolean, reason?: string }> }> | Readonly<{ ok: false, reason: string, storage?: string }>}
   */
  prepareOperations(regionInput, rawOperations, options = {}) {
    return this._prepareOperationsInternal(regionInput, rawOperations, options).result;
  }

  _prepareOperationsInternal(regionInput, rawOperations, options = {}) {
    if (this._busy) {
      const err = new Error('RegionDeltaStore does not allow re-entrant writes');
      err.reason = 'reentrant_region_store_operation';
      return { ok: false, result: failPrepare('reentrant_region_store_operation'), error: err };
    }

    let regionKey;
    let token;
    let validatedBatch;
    let nowMs;
    let nowIso;
    let existingRegion;
    let existedAtPrepare;
    let baseWorldId;
    let baseEpoch;
    let baseTerrainHash;
    let baseSnapshotData;
    let baseRevision;
    let baseHash;
    let baseLastCheckpointRevision;
    let basePatchCount;
    let baseTotalLogBytes;
    let baseFirstPatch;
    let baseNextOpSeq;
    let initialBatch;
    let initialPlan;

    const buildStagedBatch = (startOpSeq) => {
      let opSeqCursor = startOpSeq;
      let generatedOpCount = 0;
      let stagedSnapshotData = baseSnapshotData;
      let stagedRevision = baseRevision;
      let stagedStateHash = baseHash;
      const committedOps = [];
      const opVisibilityByOpId = new Map();
      const addedRevisionHashes = [];

      for (let i = 0; i < validatedBatch.length; i += 1) {
        const validated = validatedBatch[i];
        const op = validated.operation;
        const nextRev = stagedRevision + 1;

        let opId;
        if (op.opId !== undefined) {
          opId = op.opId;
        } else {
          opId = `rop_${computeDeterministicHash128(
            `cinder:rop:v1|${token}|rev=${nextRev}|seq=${opSeqCursor++}`
          ).slice(0, 20)}`;
          generatedOpCount += 1;
        }

        const rawPayload = deepClonePlain(op.payload);
        const participantPeerIds = validated.participantPeerIds;
        const participantPassportIds = validated.participantPassportIds;

        const hasParticipantRestriction = Boolean(
          op.redactedForNonParticipants === true ||
            (participantPeerIds !== undefined && participantPeerIds.length > 0) ||
            (participantPassportIds !== undefined && participantPassportIds.length > 0)
        );

        if (hasParticipantRestriction) {
          const commitment = computeOperationPayloadCommitment(rawPayload);
          opVisibilityByOpId.set(opId, {
            participantPeerIds:
              participantPeerIds !== undefined ? new Set(participantPeerIds) : null,
            participantPassportIds:
              participantPassportIds !== undefined
                ? new Set(participantPassportIds)
                : op.passportId
                  ? new Set([op.passportId])
                  : null,
            privatePayload: rawPayload,
            commitment,
          });
        }

        /** @type {import('../../contracts/RegionDelta.js').RegionOperation} */
        const canonicalOp = {
          opId,
          kind: op.kind,
          entityId: op.entityId,
          ...(op.actorId !== undefined ? { actorId: op.actorId } : {}),
          ...(op.passportId !== undefined ? { passportId: op.passportId } : {}),
          revision: nextRev,
          gameSeconds: op.gameSeconds,
          payload: rawPayload,
          ...(hasParticipantRestriction ? { redactedForNonParticipants: true } : {}),
        };

        stagedSnapshotData = applyRegionOperationToSnapshot(stagedSnapshotData, canonicalOp);
        stagedRevision = nextRev;

        const stepHash = computeRegionStateHash({
          regionKey,
          epoch: baseEpoch,
          revision: nextRev,
          baseTerrainHash,
          snapshotData: stagedSnapshotData,
        });
        stagedStateHash = stepHash;
        addedRevisionHashes.push([nextRev, stepHash]);
        committedOps.push(canonicalOp);
      }

      /** @type {import('../../contracts/RegionDelta.js').RegionDeltaPatch} */
      const patch = {
        worldId: regionKey.worldId,
        domainId: regionKey.domainId,
        floorId: regionKey.floorId,
        regionId: regionKey.regionId,
        epoch: baseEpoch,
        baseHash,
        fromRevision: baseRevision,
        toRevision: stagedRevision,
        operations: committedOps,
        resultHash: stagedStateHash,
      };
      patch.encodedBytes = estimateEncodedBytes(patch);

      return {
        committedOps,
        addedRevisionHashes,
        snapshotData: stagedSnapshotData,
        toRevision: stagedRevision,
        resultHash: stagedStateHash,
        patch,
        patchRecord: {
          patch,
          createdAtMs: nowMs,
          opVisibilityByOpId,
        },
        nextOpSeq: opSeqCursor,
        generatedOpCount,
      };
    };

    const buildRetentionPlan = (liveRegion, batch) => {
      const priorPatches = liveRegion ? liveRegion.patches : [];
      const priorBytes = liveRegion ? liveRegion.totalLogBytes : 0;
      const priorLastCheckpointRevision = liveRegion ? liveRegion.lastCheckpointRevision : 0;
      const combinedPatches = priorPatches.concat([batch.patchRecord]);
      let remainingBytes = priorBytes + batch.patch.encodedBytes;
      let startIdx = 0;

      const shouldEvictAt = () => {
        const remaining = combinedPatches.length - startIdx;
        if (remaining === 0) return false;
        if (remaining > this.maxPatchesPerRegion) return true;
        if (remainingBytes > this.maxLogBytesPerRegion && remaining > 1) return true;
        if (nowMs - combinedPatches[startIdx].createdAtMs > this.maxLogAgeMsPerRegion) {
          return true;
        }
        return false;
      };

      while (shouldEvictAt()) {
        const evicted = combinedPatches[startIdx];
        remainingBytes = Math.max(0, remainingBytes - (evicted.patch.encodedBytes || 0));
        startIdx += 1;
      }

      const evictedAny = startIdx > 0;
      const remainingPatches = evictedAny ? combinedPatches.slice(startIdx) : combinedPatches;
      const needsPeriodicCheckpoint =
        batch.toRevision - priorLastCheckpointRevision >= this.checkpointIntervalRevisions;
      const newEarliestFromRevision =
        remainingPatches.length > 0 ? remainingPatches[0].patch.fromRevision : batch.toRevision;
      const needsEvictionCheckpoint =
        evictedAny && !needsPeriodicCheckpoint && priorLastCheckpointRevision < newEarliestFromRevision;

      return {
        remainingPatches,
        remainingTotalLogBytes: remainingBytes,
        evictedAny,
        newEarliestFromRevision,
        priorLastCheckpointRevision,
        needsCheckpoint: needsPeriodicCheckpoint || needsEvictionCheckpoint,
      };
    };

    this._busy = true;
    try {
      if (!Array.isArray(rawOperations) || rawOperations.length === 0) {
        const err = new TypeError('appendOperations requires a non-empty operations array');
        err.reason = 'invalid_operations_batch';
        throw err;
      }
      assertSafePlainRecord(options, 'appendOperations options', 'invalid_options');

      if (typeof regionInput !== 'string') {
        assertSafePlainRecord(regionInput, 'RegionKey', 'invalid_region_key');
      }
      regionKey = this._resolveRegionInput(regionInput);
      token = formatRegionKeyToken(regionKey);

      const hasExplicitTimestamp = options.timestampMs !== undefined;
      if (hasExplicitTimestamp) {
        const explicitMs = Number(options.timestampMs);
        if (!Number.isFinite(explicitMs)) {
          const err = new TypeError('appendOperations timestampMs must be a finite number');
          err.reason = 'invalid_timestamp';
          throw err;
        }
        new Date(explicitMs).toISOString();
      }

      if (
        options.expectedRevision !== undefined &&
        (typeof options.expectedRevision !== 'number' ||
          !Number.isSafeInteger(options.expectedRevision) ||
          options.expectedRevision < 0)
      ) {
        const err = new TypeError('appendOperations expectedRevision must be a non-negative safe integer');
        err.reason = 'invalid_options';
        throw err;
      }
      if (
        options.expectedBaseHash !== undefined &&
        typeof options.expectedBaseHash !== 'string'
      ) {
        const err = new TypeError('appendOperations expectedBaseHash must be a string');
        err.reason = 'invalid_options';
        throw err;
      }

      // Pre-validate the entire batch before allocating sequence numbers, creating
      // a new region partition, or mutating any existing region state.
      const validationScope = {
        worldId: this.worldId,
        regionKey,
      };
      validatedBatch = new Array(rawOperations.length);
      for (let i = 0; i < rawOperations.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(rawOperations, i);
        if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
          const err = new TypeError(`Operation at index ${i} must be an object`);
          err.reason = 'invalid_region_operation';
          throw err;
        }
        const checked = validateRegionDeltaOperation(desc.value, validationScope);
        if (!checked.ok) {
          throw createOperationValidationError(i, checked);
        }
        validatedBatch[i] = checked;
      }

      nowMs = hasExplicitTimestamp ? Number(options.timestampMs) : Number(this._nowMs());
      if (!Number.isFinite(nowMs)) {
        const err = new TypeError('appendOperations timestampMs must be a finite number');
        err.reason = 'invalid_timestamp';
        throw err;
      }
      nowIso = new Date(nowMs).toISOString();

      baseWorldId = this.worldId;
      existingRegion = this._regions.get(token) || null;
      existedAtPrepare = existingRegion !== null;
      if (existingRegion) {
        baseEpoch = existingRegion.epoch;
        baseTerrainHash = existingRegion.baseTerrainHash;
        baseSnapshotData = existingRegion.snapshotData;
        baseRevision = existingRegion.revision;
        baseHash = existingRegion.stateHash;
        baseLastCheckpointRevision = existingRegion.lastCheckpointRevision;
        basePatchCount = existingRegion.patches.length;
        baseTotalLogBytes = existingRegion.totalLogBytes;
        baseFirstPatch = basePatchCount > 0 ? existingRegion.patches[0] : null;
      } else {
        baseEpoch = Math.max(0, Math.floor(Number(options.epoch) || 0));
        baseTerrainHash = typeof options.baseTerrainHash === 'string' ? options.baseTerrainHash : '';
        baseSnapshotData = createEmptyRegionSnapshotData(options.initialSnapshotData);
        baseRevision = 0;
        baseHash = computeRegionStateHash({
          regionKey,
          epoch: baseEpoch,
          revision: 0,
          baseTerrainHash,
          snapshotData: baseSnapshotData,
        });
        baseLastCheckpointRevision = 0;
        basePatchCount = 0;
        baseTotalLogBytes = 0;
        baseFirstPatch = null;
      }

      if (options.expectedRevision !== undefined && options.expectedRevision !== baseRevision) {
        const err = new RangeError(
          `Stale expectedRevision ${options.expectedRevision}; current revision is ${baseRevision}`
        );
        err.reason = 'stale_base_revision';
        throw err;
      }
      if (options.expectedBaseHash !== undefined && options.expectedBaseHash !== baseHash) {
        const err = new RangeError('Stale expectedBaseHash for region');
        err.reason = 'stale_base_revision';
        throw err;
      }

      baseNextOpSeq = this._nextOpSeq;
      initialBatch = buildStagedBatch(baseNextOpSeq);
      initialPlan = buildRetentionPlan(existingRegion, initialBatch);

      if (initialPlan.needsCheckpoint) {
        const chkCheck = inspectCheckpointManager(this.checkpointManager);
        if (!chkCheck.ok) {
          const err = new TypeError(`Checkpoint manager rejected: ${chkCheck.reason}`);
          err.reason = chkCheck.reason;
          throw err;
        }
      }
    } catch (error) {
      const reason = resolvePrepareFailureReason(error);
      const extra = error && error.storage !== undefined ? { storage: error.storage } : undefined;
      return { ok: false, result: failPrepare(reason, extra), error };
    } finally {
      this._busy = false;
    }

    let state = 'staged';
    let committedPatch = null;
    let terminalFailure = null;
    let lastError = null;

    const releaseStaged = () => {
      validatedBatch = null;
      existingRegion = null;
      baseSnapshotData = null;
      baseFirstPatch = null;
      initialBatch = null;
      initialPlan = null;
    };

    const rejectTerminal = (reason, error) => {
      state = 'rejected';
      terminalFailure = failPrepare(reason);
      lastError = error || Object.assign(new Error(reason), { reason });
      releaseStaged();
      return terminalFailure;
    };

    const matchesPreparedBase = (liveRegion) => {
      if (existedAtPrepare && !liveRegion) return false;
      if (!liveRegion) return true;
      return (
        liveRegion.revision === baseRevision &&
        liveRegion.stateHash === baseHash &&
        liveRegion.epoch === baseEpoch
      );
    };

    const commit = () => {
      if (state === 'committed') {
        return deepClonePlain(committedPatch);
      }
      if (state === 'cancelled') {
        lastError = Object.assign(new Error('Cannot commit a cancelled prepared operation'), {
          reason: 'already_cancelled',
        });
        return failPrepare('already_cancelled');
      }
      if (state === 'rejected') {
        return terminalFailure;
      }
      if (state === 'committing' || this._busy) {
        lastError = Object.assign(new Error('RegionDeltaStore does not allow re-entrant commits'), {
          reason: 'reentrant_region_store_operation',
        });
        return failPrepare('reentrant_region_store_operation');
      }
      if (this.worldId !== baseWorldId) {
        return rejectTerminal('stale_world_id');
      }
      const liveRegion = this._regions.get(token) || null;
      if (!matchesPreparedBase(liveRegion)) {
        return rejectTerminal('stale_base_revision');
      }

      state = 'committing';
      this._busy = true;
      let savedCheckpointState = null;
      const restoreCheckpointSlice = () => {
        if (!savedCheckpointState) return;
        const { map, hadList, prevList } = savedCheckpointState;
        if (hadList) {
          map.set(token, prevList);
        } else {
          map.delete(token);
        }
        savedCheckpointState = null;
      };

      try {
        const expectedStartOpSeq = this._nextOpSeq;
        const activeBatch =
          initialBatch.generatedOpCount === 0 || expectedStartOpSeq === baseNextOpSeq
            ? initialBatch
            : buildStagedBatch(expectedStartOpSeq);
        const livePatchCount = liveRegion ? liveRegion.patches.length : 0;
        const liveTotalBytes = liveRegion ? liveRegion.totalLogBytes : 0;
        const liveLastChkRev = liveRegion ? liveRegion.lastCheckpointRevision : 0;
        const liveFirstPatch = livePatchCount > 0 ? liveRegion.patches[0] : null;
        const canReusePlan =
          activeBatch === initialBatch &&
          livePatchCount === basePatchCount &&
          liveTotalBytes === baseTotalLogBytes &&
          liveLastChkRev === baseLastCheckpointRevision &&
          liveFirstPatch === baseFirstPatch;
        const activePlan = canReusePlan ? initialPlan : buildRetentionPlan(liveRegion, activeBatch);

        const returnPatch = deepClonePlain(activeBatch.patch);
        let finalLastCheckpointRevision = activePlan.priorLastCheckpointRevision;

        if (activePlan.needsCheckpoint) {
          const chkCheck = inspectCheckpointManager(this.checkpointManager);
          if (!chkCheck.ok) {
            return rejectTerminal(
              chkCheck.reason,
              Object.assign(new TypeError(`Checkpoint manager rejected: ${chkCheck.reason}`), {
                reason: chkCheck.reason,
              })
            );
          }
          if (
            this.checkpointManager instanceof RegionCheckpointManager &&
            this.checkpointManager._checkpointsByRegion instanceof Map
          ) {
            const map = this.checkpointManager._checkpointsByRegion;
            const hadList = map.has(token);
            savedCheckpointState = {
              map,
              hadList,
              prevList: hadList ? map.get(token).slice() : null,
            };
          }
          const chk = chkCheck.createCheckpoint.call(this.checkpointManager, {
            regionKey,
            epoch: baseEpoch,
            revision: activeBatch.toRevision,
            snapshotData: activeBatch.snapshotData,
            stateHash: activeBatch.resultHash,
            baseTerrainHash,
            timestampMs: nowMs,
          });
          if (hasThenableShape(chk)) {
            suppressNativePromiseRejection(chk);
            restoreCheckpointSlice();
            return rejectTerminal(
              'checkpoint_manager_async_unsupported',
              Object.assign(new TypeError('Checkpoint manager returned a Promise/thenable'), {
                reason: 'checkpoint_manager_async_unsupported',
              })
            );
          }
          if (!isValidCheckpointResult(chk, activeBatch.toRevision, activeBatch.resultHash)) {
            restoreCheckpointSlice();
            return rejectTerminal(
              'invalid_checkpoint_result',
              Object.assign(new TypeError('Checkpoint manager returned an invalid checkpoint'), {
                reason: 'invalid_checkpoint_result',
              })
            );
          }
          const liveAfterChk = this._regions.get(token) || null;
          if (
            this.worldId !== baseWorldId ||
            liveAfterChk !== liveRegion ||
            !matchesPreparedBase(liveAfterChk) ||
            this._nextOpSeq !== expectedStartOpSeq
          ) {
            restoreCheckpointSlice();
            return rejectTerminal('stale_base_revision');
          }
          finalLastCheckpointRevision = chk.revision;
        }

        const minKeepRev = activePlan.evictedAny
          ? Math.min(activePlan.newEarliestFromRevision, finalLastCheckpointRevision)
          : null;

        if (!liveRegion) {
          const revisionHashHistory = new Map([[0, baseHash]]);
          for (let i = 0; i < activeBatch.addedRevisionHashes.length; i += 1) {
            revisionHashHistory.set(
              activeBatch.addedRevisionHashes[i][0],
              activeBatch.addedRevisionHashes[i][1]
            );
          }
          if (minKeepRev !== null) {
            for (const revKey of revisionHashHistory.keys()) {
              if (revKey < minKeepRev && revKey !== 0) {
                revisionHashHistory.delete(revKey);
              }
            }
          }
          this._regions.set(token, {
            key: regionKey,
            token,
            epoch: baseEpoch,
            revision: activeBatch.toRevision,
            baseTerrainHash,
            stateHash: activeBatch.resultHash,
            lastCheckpointRevision: finalLastCheckpointRevision,
            updatedAtUtc: nowIso,
            snapshotData: activeBatch.snapshotData,
            patches: activePlan.remainingPatches,
            revisionHashHistory,
            totalLogBytes: activePlan.remainingTotalLogBytes,
          });
        } else {
          for (let i = 0; i < activeBatch.addedRevisionHashes.length; i += 1) {
            liveRegion.revisionHashHistory.set(
              activeBatch.addedRevisionHashes[i][0],
              activeBatch.addedRevisionHashes[i][1]
            );
          }
          if (minKeepRev !== null) {
            for (const revKey of liveRegion.revisionHashHistory.keys()) {
              if (revKey < minKeepRev && revKey !== 0) {
                liveRegion.revisionHashHistory.delete(revKey);
              }
            }
          }
          liveRegion.revision = activeBatch.toRevision;
          liveRegion.stateHash = activeBatch.resultHash;
          liveRegion.lastCheckpointRevision = finalLastCheckpointRevision;
          liveRegion.updatedAtUtc = nowIso;
          liveRegion.snapshotData = activeBatch.snapshotData;
          liveRegion.patches = activePlan.remainingPatches;
          liveRegion.totalLogBytes = activePlan.remainingTotalLogBytes;
        }

        this._worldRevision += activeBatch.committedOps.length;
        if (activeBatch.generatedOpCount > 0) {
          this._nextOpSeq = activeBatch.nextOpSeq;
        }
        savedCheckpointState = null;
        committedPatch = returnPatch;
        state = 'committed';
        releaseStaged();
        return deepClonePlain(committedPatch);
      } catch (error) {
        restoreCheckpointSlice();
        return rejectTerminal(resolvePrepareFailureReason(error, 'region_store_commit_error'), error);
      } finally {
        this._busy = false;
        if (state === 'committing') {
          state = 'rejected';
        }
      }
    };

    const cancel = () => {
      if (state === 'committed') {
        return failPrepare('already_committed');
      }
      if (state === 'rejected') {
        return failPrepare('already_rejected');
      }
      if (state === 'committing' || this._busy) {
        return failPrepare('reentrant_region_store_operation');
      }
      state = 'cancelled';
      releaseStaged();
      return Object.freeze({ ok: true, cancelled: true });
    };

    return {
      ok: true,
      result: Object.freeze({ ok: true, commit, cancel }),
      getError: () => lastError,
    };
  }

  /**
   * Appends a single authoritative `RegionOperation` as an ordered `RegionDeltaPatch`.
   */
  appendOperation(regionInput, rawOperation, options = {}) {
    return this.appendOperations(regionInput, [rawOperation], options);
  }

  /**
   * Appends one or more ordered `RegionOperation` records to a region partition,
   * advancing `fromRevision -> toRevision`, computing verifiable `baseHash -> resultHash`,
   * triggering periodic checkpoints, and enforcing dual byte/time rolling log bounds.
   *
   * @param {import('../../contracts/RegionDelta.js').RegionKey | string} regionInput
   * @param {ReadonlyArray<object>} rawOperations
   * @param {object} [options]
   * @param {number} [options.timestampMs]
   * @returns {import('../../contracts/RegionDelta.js').RegionDeltaPatch}
   */
  appendOperations(regionInput, rawOperations, options = {}) {
    const prepared = this._prepareOperationsInternal(regionInput, rawOperations, options);
    if (!prepared.ok) {
      throw prepared.error;
    }
    const outcome = prepared.result.commit();
    if (!outcome || outcome.ok === false) {
      throw prepared.getError() || new Error(outcome?.reason || 'region_store_commit_failed');
    }
    return outcome;
  }

  /**
   * Explicitly compacts and saves a `RegionCheckpoint` for `regionInput` at its current revision.
   */
  createRegionCheckpoint(regionInput, options = {}) {
    const region = this.ensureRegion(regionInput);
    const nowMs = options.timestampMs !== undefined ? Number(options.timestampMs) : Number(this._nowMs());
    const chk = this.checkpointManager.createCheckpoint({
      regionKey: region.key,
      epoch: region.epoch,
      revision: region.revision,
      snapshotData: region.snapshotData,
      stateHash: region.stateHash,
      baseTerrainHash: region.baseTerrainHash,
      timestampMs: nowMs,
    });
    region.lastCheckpointRevision = chk.revision;
    return chk;
  }

  _enforceRollingRetention(region, nowMs) {
    if (region.patches.length === 0) return;

    const shouldEvictOldest = () => {
      if (region.patches.length === 0) return false;
      if (region.patches.length > this.maxPatchesPerRegion) return true;
      if (region.totalLogBytes > this.maxLogBytesPerRegion && region.patches.length > 1) {
        return true;
      }
      const oldest = region.patches[0];
      if (nowMs - oldest.createdAtMs > this.maxLogAgeMsPerRegion) {
        return true;
      }
      return false;
    };

    if (!shouldEvictOldest()) {
      return;
    }

    // Determine how many patches will be evicted, and ensure a checkpoint exists at or after
    // the new log floor so reconnecting clients NEVER hit an unrecoverable revision gap!
    const evicted = [];
    while (shouldEvictOldest()) {
      const item = region.patches.shift();
      region.totalLogBytes = Math.max(0, region.totalLogBytes - (item.patch.encodedBytes || 0));
      evicted.push(item);
    }

    const newEarliestFromRevision =
      region.patches.length > 0 ? region.patches[0].patch.fromRevision : region.revision;

    if (region.lastCheckpointRevision < newEarliestFromRevision) {
      this.createRegionCheckpoint(region.key, { timestampMs: nowMs });
    }

    // Prune obsolete per-revision hash entries older than earliest retained floor & checkpoint
    const minKeepRev = Math.min(newEarliestFromRevision, region.lastCheckpointRevision);
    for (const revKey of region.revisionHashHistory.keys()) {
      if (revKey < minKeepRev && revKey !== 0) {
        region.revisionHashHistory.delete(revKey);
      }
    }
  }

  /**
   * Manually triggers time-based log compaction across all regions at `nowMs`.
   */
  pruneExpiredLogs(nowMs = Number(this._nowMs())) {
    for (const region of this._regions.values()) {
      this._enforceRollingRetention(region, nowMs);
    }
  }

  /**
   * Exports the authoritative `RegionRevisionIndex` matching `src/contracts/RegionDelta.d.ts`.
   *
   * @returns {import('../../contracts/RegionDelta.js').RegionRevisionIndex}
   */
  getRevisionIndex() {
    const entries = {};
    const sortedTokens = Array.from(this._regions.keys()).sort();
    for (let i = 0; i < sortedTokens.length; i += 1) {
      const token = sortedTokens[i];
      const reg = this._regions.get(token);
      entries[token] = {
        key: { ...reg.key },
        epoch: reg.epoch,
        revision: reg.revision,
        stateHash: reg.stateHash,
        lastCheckpointRevision: reg.lastCheckpointRevision,
        updatedAtUtc: reg.updatedAtUtc,
      };
    }
    return {
      schemaVersion: 1,
      worldId: this.worldId,
      entries,
    };
  }

  /**
   * Returns current region state metadata and compacted snapshot for inspection.
   */
  getRegionSnapshot(regionInput) {
    const key = this._resolveRegionInput(regionInput);
    const token = formatRegionKeyToken(key);
    const reg = this._regions.get(token);
    if (!reg) return null;
    return {
      key: { ...reg.key },
      token,
      epoch: reg.epoch,
      revision: reg.revision,
      stateHash: reg.stateHash,
      lastCheckpointRevision: reg.lastCheckpointRevision,
      earliestLogFromRevision:
        reg.patches.length > 0 ? reg.patches[0].patch.fromRevision : reg.revision,
      retainedPatchCount: reg.patches.length,
      retainedLogBytes: reg.totalLogBytes,
      snapshotData: deepClonePlain(reg.snapshotData),
    };
  }

  /**
   * Subscribes a peer to a specific region with priority (`'active' | 'adjacent' | 'party_watch'`).
   *
   * @param {object} params
   * @param {string} params.peerId
   * @param {string} [params.passportId]
   * @param {import('../../contracts/RegionDelta.js').RegionKey | string} params.regionKey
   * @param {'active' | 'adjacent' | 'party_watch'} [params.priority='active']
   * @param {number} [params.lastAckedRevision=0]
   * @param {number} [params.subscribedAtMs]
   * @returns {import('../../contracts/RegionDelta.js').RegionSubscription}
   */
  subscribePeer(params) {
    if (!params || typeof params !== 'object') {
      throw new TypeError('subscribePeer requires a params object');
    }
    const peerId = assertValidIdentityId(params.peerId, 'peer', 'peerId');
    let passportId;
    if (params.passportId !== undefined && params.passportId !== null) {
      passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
      this._passportByPeer.set(peerId, passportId);
    } else if (this._passportByPeer.has(peerId)) {
      passportId = this._passportByPeer.get(peerId);
    }

    const priority = params.priority || 'active';
    if (!Object.prototype.hasOwnProperty.call(PRIORITY_WEIGHT, priority)) {
      throw new RangeError(
        `Invalid RegionSubscription.priority "${String(priority)}". Expected active, adjacent, or party_watch`
      );
    }

    const regionKey = this._resolveRegionInput(params.regionKey);
    this.ensureRegion(regionKey);
    const token = formatRegionKeyToken(regionKey);

    let peerMap = this._subscriptionsByPeer.get(peerId);
    if (!peerMap) {
      peerMap = new Map();
      this._subscriptionsByPeer.set(peerId, peerMap);
    }

    const prev = peerMap.get(token);
    const lastAckedRevision =
      params.lastAckedRevision !== undefined
        ? Math.max(0, Math.floor(Number(params.lastAckedRevision) || 0))
        : prev
          ? prev.lastAckedRevision
          : 0;
    const subscribedAtMs =
      params.subscribedAtMs !== undefined ? Number(params.subscribedAtMs) : Number(this._nowMs());

    const subId =
      prev?.subscriptionId ||
      `rsub_${computeDeterministicHash128(
        `cinder:rsub:v1|${peerId}|${token}|${this._nextSubSeq++}`
      ).slice(0, 20)}`;

    /** @type {import('../../contracts/RegionDelta.js').RegionSubscription} */
    const sub = {
      subscriptionId: subId,
      peerId,
      ...(passportId ? { passportId } : {}),
      regionKey: { ...regionKey },
      priority,
      lastAckedRevision,
      subscribedAtMs,
    };

    peerMap.set(token, sub);
    return deepClonePlain(sub);
  }

  /**
   * Atomically replaces a peer's subscription set (e.g. when crossing a region boundary:
   * active region + adjacent ring + watched party regions), preserving `lastAckedRevision`
   * on continuing subscriptions.
   *
   * @param {string} peerIdInput
   * @param {ReadonlyArray<{ regionKey: import('../../contracts/RegionDelta.js').RegionKey | string, priority?: 'active' | 'adjacent' | 'party_watch', lastAckedRevision?: number }>} specs
   * @param {object} [options]
   * @param {string} [options.passportId]
   */
  setPeerSubscriptions(peerIdInput, specs, options = {}) {
    const peerId = assertValidIdentityId(peerIdInput, 'peer', 'peerId');
    if (options.passportId) {
      this._passportByPeer.set(
        peerId,
        assertValidIdentityId(options.passportId, 'passport', 'passportId')
      );
    }
    const existing = this._subscriptionsByPeer.get(peerId) || new Map();
    const keepTokens = new Set();
    const result = [];

    for (let i = 0; i < (specs || []).length; i += 1) {
      const spec = specs[i];
      const rKey = this._resolveRegionInput(spec.regionKey);
      const token = formatRegionKeyToken(rKey);
      keepTokens.add(token);
      const prev = existing.get(token);
      const sub = this.subscribePeer({
        peerId,
        passportId: options.passportId || prev?.passportId,
        regionKey: rKey,
        priority: spec.priority || 'active',
        lastAckedRevision:
          spec.lastAckedRevision !== undefined
            ? spec.lastAckedRevision
            : prev?.lastAckedRevision ?? 0,
      });
      result.push(sub);
    }

    const updatedMap = this._subscriptionsByPeer.get(peerId);
    if (updatedMap) {
      for (const token of Array.from(updatedMap.keys())) {
        if (!keepTokens.has(token)) {
          updatedMap.delete(token);
        }
      }
    }
    return result;
  }

  /**
   * Unsubscribes a peer from a single region, or from all regions if `regionInput` is omitted.
   */
  unsubscribePeer(peerIdInput, regionInput) {
    const peerId = assertValidIdentityId(peerIdInput, 'peer', 'peerId');
    const peerMap = this._subscriptionsByPeer.get(peerId);
    if (!peerMap) return false;
    if (regionInput === undefined || regionInput === null) {
      this._subscriptionsByPeer.delete(peerId);
      return true;
    }
    const token = formatRegionKeyToken(this._resolveRegionInput(regionInput));
    return peerMap.delete(token);
  }

  /**
   * Lists active `RegionSubscription` records for `peerId`.
   */
  getPeerSubscriptions(peerIdInput) {
    const peerId = assertValidIdentityId(peerIdInput, 'peer', 'peerId');
    const peerMap = this._subscriptionsByPeer.get(peerId);
    if (!peerMap) return [];
    return Array.from(peerMap.values())
      .sort((a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority])
      .map((s) => deepClonePlain(s));
  }

  /**
   * Updates `lastAckedRevision` for a peer's region subscription.
   */
  ackPeerRegionRevision(peerIdInput, regionInput, ackedRevision) {
    const peerId = assertValidIdentityId(peerIdInput, 'peer', 'peerId');
    const rev = Math.max(0, Math.floor(Number(ackedRevision) || 0));
    const peerMap = this._subscriptionsByPeer.get(peerId);
    if (!peerMap) return false;
    const token = formatRegionKeyToken(this._resolveRegionInput(regionInput));
    const sub = peerMap.get(token);
    if (!sub) return false;
    if (rev > sub.lastAckedRevision) {
      sub.lastAckedRevision = rev;
    }
    return true;
  }

  /**
   * Records the latest authoritative command sequence acknowledged for `peerId`.
   */
  ackPeerCommandSeq(peerIdInput, commandSeq) {
    const peerId = assertValidIdentityId(peerIdInput, 'peer', 'peerId');
    const seq = Math.max(0, Math.floor(Number(commandSeq) || 0));
    const prev = this._ackedCommandSeqByPeer.get(peerId) || 0;
    if (seq >= prev) {
      this._ackedCommandSeqByPeer.set(peerId, seq);
    }
  }

  _sanitizePatchForRecipient(patchRecord, peerId, passportId, minFromRevision = 0) {
    const src = patchRecord.patch;
    let ops = src.operations;
    let fromRev = src.fromRevision;
    let baseHash = src.baseHash;

    const region = this._regions.get(
      formatRegionKeyToken({
        worldId: src.worldId,
        domainId: src.domainId,
        floorId: src.floorId,
        regionId: src.regionId,
      })
    );

    // Slice mid-batch if recipient already acknowledged part of this batch patch
    if (minFromRevision > src.fromRevision && minFromRevision < src.toRevision) {
      const knownBaseHash = region?.revisionHashHistory?.get(minFromRevision);
      if (knownBaseHash) {
        ops = src.operations.filter((op) => op.revision > minFromRevision);
        fromRev = minFromRevision;
        baseHash = knownBaseHash;
      }
    }

    const sanitizedOps = ops.map((op) => {
      const vis = patchRecord.opVisibilityByOpId.get(op.opId);
      if (!vis) {
        return deepClonePlain(op);
      }
      const allowedByPeer = Boolean(peerId && vis.participantPeerIds?.has(peerId));
      const allowedByPassport = Boolean(
        passportId && vis.participantPassportIds?.has(passportId)
      );
      if (allowedByPeer || allowedByPassport) {
        return deepClonePlain(op);
      }
      return {
        ...deepClonePlain(op),
        payload: {
          __redacted: true,
          commitment: vis.commitment,
        },
        redactedForNonParticipants: true,
      };
    });

    const outPatch = {
      worldId: src.worldId,
      domainId: src.domainId,
      floorId: src.floorId,
      regionId: src.regionId,
      epoch: src.epoch,
      baseHash,
      fromRevision: fromRev,
      toRevision: src.toRevision,
      operations: sanitizedOps,
      resultHash: src.resultHash,
    };
    outPatch.encodedBytes = estimateEncodedBytes(outPatch);
    return outPatch;
  }

  _collectTrailingPatchesForRegion(region, afterRevision, peerId, passportId) {
    if (!region || afterRevision >= region.revision) {
      return { coveredByLog: true, patches: [] };
    }
    if (region.patches.length === 0) {
      return { coveredByLog: false, patches: [] };
    }

    const earliestFromRev = region.patches[0].patch.fromRevision;
    if (afterRevision < earliestFromRev) {
      return { coveredByLog: false, patches: [] };
    }

    const collected = [];
    let cursor = afterRevision;
    for (let i = 0; i < region.patches.length; i += 1) {
      const rec = region.patches[i];
      if (rec.patch.toRevision <= cursor) continue;
      if (rec.patch.fromRevision > cursor) {
        return { coveredByLog: false, patches: [] };
      }
      const sanitized = this._sanitizePatchForRecipient(rec, peerId, passportId, cursor);
      collected.push(sanitized);
      cursor = sanitized.toRevision;
    }

    return {
      coveredByLog: cursor === region.revision,
      patches: collected,
    };
  }

  /**
   * Builds an incremental `DeltaSyncFrame` strictly for a peer's subscribed regions
   * (`omitsFullDomainBundle: true`), completely excluding unsubscribed distant/deepwell regions.
   *
   * @param {string} peerIdInput
   * @param {object} [options]
   * @param {string} [options.passportId]
   * @param {number} [options.hostTimeSec=0]
   * @param {number} [options.worldClockSeconds=0]
   * @param {number} [options.maxFrameBytes=65536]
   * @param {boolean} [options.autoAdvanceAck=false]
   * @returns {import('../../contracts/RegionDelta.js').DeltaSyncFrame}
   */
  buildDeltaSyncFrameForPeer(peerIdInput, options = {}) {
    const peerId = assertValidIdentityId(peerIdInput, 'peer', 'peerId');
    const passportId =
      options.passportId && isValidIdentityId(options.passportId, 'passport')
        ? options.passportId
        : this._passportByPeer.get(peerId) || null;
    const maxFrameBytes = Math.max(
      512,
      Math.floor(Number(options.maxFrameBytes) || 64 * 1024)
    );

    const peerMap = this._subscriptionsByPeer.get(peerId);
    const orderedSubs = peerMap
      ? Array.from(peerMap.values()).sort(
          (a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]
        )
      : [];

    const regionPatches = [];
    let accumulatedBytes = 0;

    for (let i = 0; i < orderedSubs.length; i += 1) {
      const sub = orderedSubs[i];
      const token = formatRegionKeyToken(sub.regionKey);
      const region = this._regions.get(token);
      if (!region || region.revision <= sub.lastAckedRevision) {
        continue;
      }

      const { coveredByLog, patches } = this._collectTrailingPatchesForRegion(
        region,
        sub.lastAckedRevision,
        peerId,
        passportId
      );
      if (!coveredByLog) {
        // Peer fell behind rolling retention for this region; handled via ReconnectCatchupEnvelope
        continue;
      }

      for (let j = 0; j < patches.length; j += 1) {
        const patch = patches[j];
        const pBytes = patch.encodedBytes || estimateEncodedBytes(patch);
        if (regionPatches.length > 0 && accumulatedBytes + pBytes > maxFrameBytes) {
          break;
        }
        regionPatches.push(patch);
        accumulatedBytes += pBytes;
        if (options.autoAdvanceAck === true) {
          sub.lastAckedRevision = patch.toRevision;
        }
      }
    }

    const ackedCommandSeqByPeer = {};
    for (const [pid, seq] of this._ackedCommandSeqByPeer.entries()) {
      ackedCommandSeqByPeer[pid] = seq;
    }

    return Object.freeze({
      protocolVersion: REGION_DELTA_PROTOCOL_VERSION,
      frameSeq: this._nextFrameSeq++,
      worldId: this.worldId,
      hostTimeSec: Number(options.hostTimeSec) || 0,
      worldClockSeconds: Number(options.worldClockSeconds) || 0,
      regionPatches,
      ackedCommandSeqByPeer,
      omitsFullDomainBundle: true,
      targetPeerId: peerId,
    });
  }

  /**
   * Builds a `ReconnectCatchupEnvelope` matching `src/contracts/RegionDelta.d.ts`.
   * - When the retained delta log still covers `clientRev -> currentRev`, uses
   *   `mode = 'delta_log_replay'` with zero checkpoints.
   * - When any region's `clientRev` predates the rolling delta-log floor, uses
   *   `mode = 'checkpoint_plus_deltas'`, delivering that region's compacted
   *   `RegionCheckpoint` plus only the trailing ordered `RegionDeltaPatch` items!
   *
   * @param {object} params
   * @param {string} params.peerId
   * @param {string} params.passportId
   * @param {Record<string, number>} params.clientRevisions Map of regionToken or regionId -> lastAckedRevision
   * @param {ReadonlyArray<import('../../contracts/RegionDelta.js').RegionKey | string>} [params.targetRegions]
   * @param {number} [params.serverTimestampMs]
   * @returns {import('../../contracts/RegionDelta.js').ReconnectCatchupEnvelope}
   */
  buildReconnectCatchupEnvelope(params) {
    if (!params || typeof params !== 'object') {
      throw new TypeError('buildReconnectCatchupEnvelope requires a params object');
    }
    const peerId = assertValidIdentityId(params.peerId, 'peer', 'peerId');
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const rawRevs =
      params.clientRevisions && typeof params.clientRevisions === 'object'
        ? params.clientRevisions
        : {};

    const requestedRegionTokens = new Set();
    const requestedFromRevisions = {};

    // 1. Resolve target regions from explicit list, clientRevisions keys, or peer's active subscriptions
    if (Array.isArray(params.targetRegions) && params.targetRegions.length > 0) {
      for (let i = 0; i < params.targetRegions.length; i += 1) {
        const key = this._resolveRegionInput(params.targetRegions[i]);
        requestedRegionTokens.add(formatRegionKeyToken(key));
      }
    } else {
      const revKeys = Object.keys(rawRevs);
      if (revKeys.length > 0) {
        for (let i = 0; i < revKeys.length; i += 1) {
          const key = this._resolveRegionInput(revKeys[i]);
          requestedRegionTokens.add(formatRegionKeyToken(key));
        }
      } else {
        const peerMap = this._subscriptionsByPeer.get(peerId);
        if (peerMap) {
          for (const token of peerMap.keys()) {
            requestedRegionTokens.add(token);
          }
        }
      }
    }

    const checkpoints = [];
    const trailingPatches = [];

    const sortedTokens = Array.from(requestedRegionTokens).sort();
    for (let i = 0; i < sortedTokens.length; i += 1) {
      const token = sortedTokens[i];
      const region = this._regions.get(token);
      const rawClientRev =
        rawRevs[token] !== undefined
          ? rawRevs[token]
          : region
            ? rawRevs[region.key.regionId]
            : 0;
      const clientRev = Math.max(0, Math.floor(Number(rawClientRev) || 0));
      requestedFromRevisions[token] = clientRev;

      if (!region || clientRev >= region.revision) {
        continue;
      }

      const replay = this._collectTrailingPatchesForRegion(
        region,
        clientRev,
        peerId,
        passportId
      );

      if (replay.coveredByLog) {
        for (let j = 0; j < replay.patches.length; j += 1) {
          trailingPatches.push(replay.patches[j]);
        }
        continue;
      }

      // Client predates rolling log floor -> emit compacted RegionCheckpoint + trailing patches
      const earliestLogFloor =
        region.patches.length > 0 ? region.patches[0].patch.fromRevision : region.revision;
      let checkpoint = this.checkpointManager.getCheckpointForCatchup(token, earliestLogFloor);
      if (!checkpoint) {
        checkpoint = this.createRegionCheckpoint(region.key, {
          timestampMs: params.serverTimestampMs,
        });
      }
      checkpoints.push(checkpoint);

      const postChk = this._collectTrailingPatchesForRegion(
        region,
        checkpoint.revision,
        peerId,
        passportId
      );
      for (let j = 0; j < postChk.patches.length; j += 1) {
        trailingPatches.push(postChk.patches[j]);
      }
    }

    const mode = checkpoints.length > 0 ? 'checkpoint_plus_deltas' : 'delta_log_replay';
    const serverTimestampMs =
      params.serverTimestampMs !== undefined
        ? Number(params.serverTimestampMs)
        : Number(this._nowMs());

    return Object.freeze({
      protocolVersion: REGION_DELTA_PROTOCOL_VERSION,
      worldId: this.worldId,
      peerId,
      passportId,
      requestedFromRevisions,
      mode,
      checkpoints,
      trailingPatches,
      currentWorldRevision: this._worldRevision,
      serverTimestampMs,
    });
  }
}
