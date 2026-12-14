/**
 * @file src/world/regions/RegionCheckpointManager.js
 * Deterministic per-region state reducer, compacted checkpoint snapshots, and
 * hash-chain replay verifier aligned with `src/contracts/RegionDelta.d.ts`
 * (Wave 8 Track B W8-B6-03, contractVersion = 1).
 */

import {
  assertValidIdentityId,
  computeDeterministicHash128,
} from '../../core/IdentityIds.js';
import {
  canonicalizeLogicalRegionData,
  serializeLogicalRegionCanonical,
} from '../generation/DeterministicWorldHasher.js';

export const REGION_CHECKPOINT_SCHEMA_VERSION = 1;

export const KNOWN_REGION_OPERATION_KINDS = Object.freeze([
  'npc.schedule.changed',
  'merchant.stock.changed',
  'crop.harvested',
  'plot.object.placed',
  'plot.object.removed',
  'encounter.revealed',
  'encounter.resolved',
  'boss.defeated',
  'quest.branch.resolved',
  'unique.reward.claimed',
  'settlement.prosperity.changed',
  'world.flag.set',
  'container.mutated',
]);

const KNOWN_OP_SET = new Set(KNOWN_REGION_OPERATION_KINDS);

function utf8ByteLength(text) {
  const str = String(text);
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str).byteLength;
  }
  let bytes = 0;
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code < 0x80) bytes += 1;
    else if (code < 0x800) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      i += 1;
    } else bytes += 3;
  }
  return bytes;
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
 * Validates whether `kind` matches `RegionOperationKind` in `src/contracts/RegionDelta.d.ts`.
 *
 * @param {unknown} kind
 * @returns {boolean}
 */
export function isValidRegionOperationKind(kind) {
  if (typeof kind !== 'string' || kind.trim().length === 0) {
    return false;
  }
  if (KNOWN_OP_SET.has(kind)) {
    return true;
  }
  return kind.startsWith('custom.') && kind.length > 'custom.'.length;
}

/**
 * Validates and normalizes a `RegionKey` object.
 *
 * @param {object} keyInput
 * @param {string} [expectedWorldId]
 * @returns {{ worldId: string, domainId: number, floorId: number, regionId: string }}
 */
export function normalizeRegionKey(keyInput, expectedWorldId) {
  if (!keyInput || typeof keyInput !== 'object') {
    throw new TypeError('RegionKey must be an object');
  }
  const worldId = assertValidIdentityId(
    keyInput.worldId ?? expectedWorldId,
    'world',
    'RegionKey.worldId'
  );
  if (expectedWorldId !== undefined && worldId !== expectedWorldId) {
    throw new RangeError(
      `RegionKey.worldId "${worldId}" does not match store worldId "${expectedWorldId}"`
    );
  }
  if (typeof keyInput.domainId !== 'number' || !Number.isInteger(keyInput.domainId)) {
    throw new TypeError(`RegionKey.domainId must be an integer, received ${JSON.stringify(keyInput.domainId)}`);
  }
  if (typeof keyInput.floorId !== 'number' || !Number.isInteger(keyInput.floorId)) {
    throw new TypeError(`RegionKey.floorId must be an integer, received ${JSON.stringify(keyInput.floorId)}`);
  }
  if (typeof keyInput.regionId !== 'string' || keyInput.regionId.trim().length === 0) {
    throw new TypeError('RegionKey.regionId must be a non-empty string');
  }

  return {
    worldId,
    domainId: keyInput.domainId,
    floorId: keyInput.floorId,
    regionId: keyInput.regionId.trim(),
  };
}

/**
 * Formats a `RegionKey` into a canonical map/dictionary index token.
 *
 * @param {{ worldId: string, domainId: number, floorId: number, regionId: string }} regionKey
 * @returns {string}
 */
export function formatRegionKeyToken(regionKey) {
  const k = normalizeRegionKey(regionKey);
  return `${k.worldId}|d:${k.domainId}|f:${k.floorId}|r:${k.regionId}`;
}

/**
 * Parses a canonical region token back into a `RegionKey`.
 *
 * @param {string} token
 * @returns {{ worldId: string, domainId: number, floorId: number, regionId: string }}
 */
export function parseRegionKeyToken(token) {
  if (typeof token !== 'string') {
    throw new TypeError('RegionKey token must be a string');
  }
  const match = token.match(/^([^|]+)\|d:(-?\d+)\|f:(-?\d+)\|r:(.+)$/);
  if (!match) {
    throw new SyntaxError(`Invalid RegionKey token "${token}"`);
  }
  return normalizeRegionKey({
    worldId: match[1],
    domainId: Number.parseInt(match[2], 10),
    floorId: Number.parseInt(match[3], 10),
    regionId: match[4],
  });
}

/**
 * Creates a clean baseline compacted `snapshotData` record for a region.
 *
 * @param {Record<string, unknown>} [initialData]
 * @returns {Record<string, unknown>}
 */
export function createEmptyRegionSnapshotData(initialData = {}) {
  const base = initialData && typeof initialData === 'object' ? deepClonePlain(initialData) : {};
  return {
    npcSchedules: base.npcSchedules && typeof base.npcSchedules === 'object' ? base.npcSchedules : {},
    merchantStocks: base.merchantStocks && typeof base.merchantStocks === 'object' ? base.merchantStocks : {},
    crops: base.crops && typeof base.crops === 'object' ? base.crops : {},
    plotObjects: base.plotObjects && typeof base.plotObjects === 'object' ? base.plotObjects : {},
    encounters: base.encounters && typeof base.encounters === 'object' ? base.encounters : {},
    defeatedBosses: base.defeatedBosses && typeof base.defeatedBosses === 'object' ? base.defeatedBosses : {},
    questBranches: base.questBranches && typeof base.questBranches === 'object' ? base.questBranches : {},
    claimedUniqueRewards:
      base.claimedUniqueRewards && typeof base.claimedUniqueRewards === 'object'
        ? base.claimedUniqueRewards
        : {},
    settlementProsperity:
      base.settlementProsperity && typeof base.settlementProsperity === 'object'
        ? base.settlementProsperity
        : {},
    worldFlags: base.worldFlags && typeof base.worldFlags === 'object' ? base.worldFlags : {},
    containers: base.containers && typeof base.containers === 'object' ? base.containers : {},
    customEntities: base.customEntities && typeof base.customEntities === 'object' ? base.customEntities : {},
    privateCommitments:
      base.privateCommitments && typeof base.privateCommitments === 'object'
        ? base.privateCommitments
        : {},
  };
}

/**
 * Computes a deterministic payload commitment digest for redacted/participant-scoped operations
 * so both participating and non-participating peers verify the exact same region stateHash
 * without leaking private payload contents to non-participants.
 *
 * @param {Record<string, unknown>} payload
 * @returns {string}
 */
export function computeOperationPayloadCommitment(payload) {
  if (
    payload &&
    typeof payload === 'object' &&
    payload.__redacted === true &&
    typeof payload.commitment === 'string'
  ) {
    return payload.commitment;
  }
  const canonicalJson = serializeLogicalRegionCanonical(payload || {});
  return `pcommit_${computeDeterministicHash128(`cinder:op_payload:v1|${canonicalJson}`)}`;
}

/**
 * Deterministically folds a single `RegionOperation` into compacted `snapshotData`.
 * Repeated mutations on the same entity overwrite prior state in place so checkpoints
 * stay tightly compacted regardless of historical churn.
 *
 * @param {Record<string, unknown>} currentSnapshot
 * @param {object} operation
 * @returns {Record<string, unknown>} Next compacted snapshotData
 */
export function applyRegionOperationToSnapshot(currentSnapshot, operation) {
  if (!operation || typeof operation !== 'object') {
    throw new TypeError('RegionOperation must be an object');
  }
  if (!isValidRegionOperationKind(operation.kind)) {
    throw new RangeError(`Unsupported RegionOperation.kind "${String(operation.kind)}"`);
  }
  if (typeof operation.entityId !== 'string' || operation.entityId.trim().length === 0) {
    throw new TypeError('RegionOperation.entityId must be a non-empty string');
  }

  const next = createEmptyRegionSnapshotData(currentSnapshot);
  const entityId = operation.entityId.trim();
  const rev = Number(operation.revision);
  const gameSeconds = Number(operation.gameSeconds) || 0;
  const rawPayload =
    operation.payload && typeof operation.payload === 'object'
      ? deepClonePlain(operation.payload)
      : {};

  // Participant-private operations commit ONLY their cryptographic/deterministic commitment
  // into shared region hash state so non-participants never need raw private payload fields
  // to verify region hash continuity.
  if (operation.redactedForNonParticipants === true || rawPayload.__redacted === true) {
    const commitment = computeOperationPayloadCommitment(rawPayload);
    next.privateCommitments[entityId] = {
      opId: operation.opId,
      kind: operation.kind,
      revision: rev,
      gameSeconds,
      commitment,
    };
    return next;
  }

  const meta = {
    revision: rev,
    gameSeconds,
    ...(operation.actorId ? { actorId: operation.actorId } : {}),
    ...(operation.passportId ? { passportId: operation.passportId } : {}),
  };

  switch (operation.kind) {
    case 'npc.schedule.changed':
      next.npcSchedules[entityId] = { ...rawPayload, ...meta };
      break;
    case 'merchant.stock.changed':
      next.merchantStocks[entityId] = { ...rawPayload, ...meta };
      break;
    case 'crop.harvested':
      next.crops[entityId] = { harvested: true, ...rawPayload, ...meta };
      break;
    case 'plot.object.placed':
      next.plotObjects[entityId] = { placed: true, ...rawPayload, ...meta };
      break;
    case 'plot.object.removed':
      delete next.plotObjects[entityId];
      break;
    case 'encounter.revealed':
      next.encounters[entityId] = {
        ...(next.encounters[entityId] || {}),
        status: 'revealed',
        ...rawPayload,
        ...meta,
      };
      break;
    case 'encounter.resolved':
      next.encounters[entityId] = {
        ...(next.encounters[entityId] || {}),
        status: 'resolved',
        ...rawPayload,
        ...meta,
      };
      break;
    case 'boss.defeated':
      next.defeatedBosses[entityId] = { defeated: true, ...rawPayload, ...meta };
      break;
    case 'quest.branch.resolved':
      next.questBranches[entityId] = { ...rawPayload, ...meta };
      break;
    case 'unique.reward.claimed':
      next.claimedUniqueRewards[entityId] = { claimed: true, ...rawPayload, ...meta };
      break;
    case 'settlement.prosperity.changed':
      next.settlementProsperity[entityId] = { ...rawPayload, ...meta };
      break;
    case 'world.flag.set':
      next.worldFlags[entityId] = Boolean(
        rawPayload.value !== undefined ? rawPayload.value : true
      );
      break;
    case 'container.mutated':
      next.containers[entityId] = { ...rawPayload, ...meta };
      break;
    default:
      // `custom.${string}`
      next.customEntities[`${operation.kind}:${entityId}`] = { ...rawPayload, ...meta };
      break;
  }

  return next;
}

/**
 * Computes the authoritative stateHash for a region at `(epoch, revision, baseLogicalHash, snapshotData)`.
 * Because stateHash is a pure function of the folded `snapshotData` and `(regionKey, epoch, revision)`,
 * loading a `RegionCheckpoint` at revision K and replaying trailing patches `K -> R` yields the EXACT
 * same `stateHash` as replaying every delta patch from `0 -> R`.
 *
 * @param {object} params
 * @param {{ worldId: string, domainId: number, floorId: number, regionId: string }} params.regionKey
 * @param {number} params.epoch
 * @param {number} params.revision
 * @param {string} [params.baseTerrainHash='']
 * @param {Record<string, unknown>} params.snapshotData
 * @returns {string}
 */
export function computeRegionStateHash(params) {
  const key = normalizeRegionKey(params.regionKey);
  const epoch = Math.max(0, Math.floor(Number(params.epoch) || 0));
  const revision = Math.max(0, Math.floor(Number(params.revision) || 0));
  const baseTerrainHash = typeof params.baseTerrainHash === 'string' ? params.baseTerrainHash : '';
  const canonicalSnapshot = serializeLogicalRegionCanonical(
    createEmptyRegionSnapshotData(params.snapshotData)
  );
  const token = formatRegionKeyToken(key);
  const digest = computeDeterministicHash128(
    `cinder:region_state_hash:v1|key=${token}|ep=${epoch}|rev=${revision}|base=${baseTerrainHash}|snap=${canonicalSnapshot}`
  );
  return `rhash_v1_${digest}`;
}

/**
 * Estimates UTF-8 byte footprint of a JSON-serializable object.
 *
 * @param {unknown} obj
 * @returns {number}
 */
export function estimateEncodedBytes(obj) {
  return utf8ByteLength(JSON.stringify(obj ?? null));
}

/**
 * Manages periodic compacted `RegionCheckpoint` snapshots per region and verifies
 * deterministic state restoration across checkpoint + trailing delta patches.
 */
export class RegionCheckpointManager {
  /**
   * @param {object} [options]
   * @param {string} [options.worldId]
   * @param {number} [options.maxCheckpointsPerRegion=4]
   * @param {number} [options.targetMaxCheckpointBytes=131072] 128 KB budget advisory
   * @param {() => number} [options.nowMs]
   */
  constructor(options = {}) {
    if (options.worldId !== undefined) {
      this.worldId = assertValidIdentityId(options.worldId, 'world', 'worldId');
    } else {
      this.worldId = null;
    }
    this.maxCheckpointsPerRegion = Math.max(
      1,
      Math.floor(Number(options.maxCheckpointsPerRegion) || 4)
    );
    this.targetMaxCheckpointBytes = Math.max(
      1024,
      Math.floor(Number(options.targetMaxCheckpointBytes) || 128 * 1024)
    );
    this._nowMs = typeof options.nowMs === 'function' ? options.nowMs : () => Date.now();
    /** @type {Map<string, Array<import('../../contracts/RegionDelta.js').RegionCheckpoint>>} */
    this._checkpointsByRegion = new Map();
  }

  /**
   * Creates and stores a compacted `RegionCheckpoint` matching `src/contracts/RegionDelta.d.ts`.
   *
   * @param {object} params
   * @param {{ worldId: string, domainId: number, floorId: number, regionId: string }} params.regionKey
   * @param {number} [params.epoch=0]
   * @param {number} params.revision
   * @param {Record<string, unknown>} params.snapshotData
   * @param {string} [params.stateHash]
   * @param {string} [params.baseTerrainHash='']
   * @param {number} [params.timestampMs]
   */
  createCheckpoint(params) {
    const regionKey = normalizeRegionKey(params.regionKey, this.worldId || undefined);
    const token = formatRegionKeyToken(regionKey);
    const epoch = Math.max(0, Math.floor(Number(params.epoch) || 0));
    const revision = Math.max(0, Math.floor(Number(params.revision) || 0));

    const compactedSnapshot = canonicalizeLogicalRegionData(
      createEmptyRegionSnapshotData(params.snapshotData)
    );
    const stateHash =
      typeof params.stateHash === 'string' && params.stateHash.length > 0
        ? params.stateHash
        : computeRegionStateHash({
            regionKey,
            epoch,
            revision,
            baseTerrainHash: params.baseTerrainHash || '',
            snapshotData: compactedSnapshot,
          });

    const tsMs =
      params.timestampMs !== undefined ? Number(params.timestampMs) : Number(this._nowMs());
    const createdAtUtc = new Date(tsMs).toISOString();
    const compressedBytes = estimateEncodedBytes(compactedSnapshot);

    const checkpointIdDigest = computeDeterministicHash128(
      `cinder:region_chk:v1|${token}|ep=${epoch}|rev=${revision}|hash=${stateHash}`
    );
    const checkpoint = {
      checkpointId: `rchk_${checkpointIdDigest.slice(0, 20)}`,
      regionKey: { ...regionKey },
      epoch,
      revision,
      stateHash,
      createdAtUtc,
      compressedBytes,
      snapshotData: deepClonePlain(compactedSnapshot),
    };

    let list = this._checkpointsByRegion.get(token);
    if (!list) {
      list = [];
      this._checkpointsByRegion.set(token, list);
    }

    const existingIdx = list.findIndex(
      (c) => c.epoch === epoch && c.revision === revision
    );
    if (existingIdx >= 0) {
      list[existingIdx] = checkpoint;
    } else {
      list.push(checkpoint);
      list.sort((a, b) => a.epoch - b.epoch || a.revision - b.revision);
    }

    while (list.length > this.maxCheckpointsPerRegion) {
      list.shift();
    }

    return deepClonePlain(checkpoint);
  }

  /**
   * Returns the latest stored checkpoint for `regionKey`, or `null` if none exists.
   */
  getLatestCheckpoint(regionKeyInput) {
    const token =
      typeof regionKeyInput === 'string'
        ? regionKeyInput
        : formatRegionKeyToken(normalizeRegionKey(regionKeyInput, this.worldId || undefined));
    const list = this._checkpointsByRegion.get(token);
    if (!list || list.length === 0) return null;
    return deepClonePlain(list[list.length - 1]);
  }

  /**
   * Finds the highest-revision checkpoint at or above `minRequiredRevision` (or the latest
   * checkpoint when catching up from behind log retention).
   */
  getCheckpointForCatchup(regionKeyInput, minTailCoverageRevision = 0) {
    const token =
      typeof regionKeyInput === 'string'
        ? regionKeyInput
        : formatRegionKeyToken(normalizeRegionKey(regionKeyInput, this.worldId || undefined));
    const list = this._checkpointsByRegion.get(token);
    if (!list || list.length === 0) return null;

    // Pick the newest checkpoint so trailing patch replay is minimal, while ensuring
    // checkpoint.revision >= minTailCoverageRevision so zero gap exists before trailing log.
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (list[i].revision >= minTailCoverageRevision) {
        return deepClonePlain(list[i]);
      }
    }
    return null;
  }

  /**
   * Lists all retained checkpoints for `regionKey` ordered from oldest to newest.
   */
  listCheckpoints(regionKeyInput) {
    const token =
      typeof regionKeyInput === 'string'
        ? regionKeyInput
        : formatRegionKeyToken(normalizeRegionKey(regionKeyInput, this.worldId || undefined));
    const list = this._checkpointsByRegion.get(token) || [];
    return list.map((c) => deepClonePlain(c));
  }

  /**
   * Reconstructs and verifies region state on a reconnecting client from a `RegionCheckpoint`
   * (or empty revision-0 baseline) plus ordered trailing `RegionDeltaPatch` items.
   *
   * @param {object} params
   * @param {import('../../contracts/RegionDelta.js').RegionCheckpoint | null} [params.checkpoint=null]
   * @param {import('../../contracts/RegionDelta.js').RegionKey} [params.regionKey]
   * @param {number} [params.epoch=0]
   * @param {string} [params.baseTerrainHash='']
   * @param {ReadonlyArray<import('../../contracts/RegionDelta.js').RegionDeltaPatch>} [params.trailingPatches=[]]
   */
  restoreAndVerifyRegionState(params = {}) {
    const checkpoint = params.checkpoint || null;
    const regionKey = normalizeRegionKey(
      checkpoint ? checkpoint.regionKey : params.regionKey,
      this.worldId || undefined
    );
    const epoch = checkpoint ? checkpoint.epoch : Math.max(0, Math.floor(Number(params.epoch) || 0));
    const baseTerrainHash = params.baseTerrainHash || '';

    let revision = checkpoint ? checkpoint.revision : 0;
    let snapshotData = createEmptyRegionSnapshotData(
      checkpoint ? checkpoint.snapshotData : {}
    );
    let currentHash = checkpoint
      ? checkpoint.stateHash
      : computeRegionStateHash({
          regionKey,
          epoch,
          revision: 0,
          baseTerrainHash,
          snapshotData,
        });

    if (checkpoint) {
      const expectedChkHash = computeRegionStateHash({
        regionKey,
        epoch,
        revision: checkpoint.revision,
        baseTerrainHash,
        snapshotData,
      });
      if (expectedChkHash !== checkpoint.stateHash) {
        const err = new Error(
          `Checkpoint hash mismatch at revision ${checkpoint.revision}: expected ${checkpoint.stateHash}, computed ${expectedChkHash}`
        );
        err.code = 'ERR_CHECKPOINT_HASH_MISMATCH';
        throw err;
      }
    }

    const patches = Array.isArray(params.trailingPatches) ? params.trailingPatches : [];
    for (let i = 0; i < patches.length; i += 1) {
      const patch = patches[i];
      if (patch.fromRevision !== revision) {
        const err = new Error(
          `Non-contiguous patch sequence: current revision ${revision}, patch.fromRevision ${patch.fromRevision}`
        );
        err.code = 'ERR_PATCH_REVISION_GAP';
        throw err;
      }
      if (patch.baseHash !== currentHash) {
        const err = new Error(
          `Patch baseHash mismatch at revision ${revision}: state has ${currentHash}, patch expects ${patch.baseHash}`
        );
        err.code = 'ERR_PATCH_BASE_HASH_MISMATCH';
        throw err;
      }

      const ops = Array.isArray(patch.operations) ? patch.operations : [];
      for (let j = 0; j < ops.length; j += 1) {
        const op = ops[j];
        if (op.revision !== revision + 1) {
          const err = new Error(
            `Non-sequential operation revision: expected ${revision + 1}, received ${op.revision}`
          );
          err.code = 'ERR_OPERATION_REVISION_SEQUENCE';
          throw err;
        }
        snapshotData = applyRegionOperationToSnapshot(snapshotData, op);
        revision = op.revision;
      }

      if (revision !== patch.toRevision) {
        const err = new Error(
          `Patch toRevision mismatch: operations ended at ${revision}, patch declared ${patch.toRevision}`
        );
        err.code = 'ERR_PATCH_TO_REVISION_MISMATCH';
        throw err;
      }

      const computedResultHash = computeRegionStateHash({
        regionKey,
        epoch: patch.epoch,
        revision,
        baseTerrainHash,
        snapshotData,
      });
      if (computedResultHash !== patch.resultHash) {
        const err = new Error(
          `Patch resultHash mismatch at revision ${revision}: expected ${patch.resultHash}, computed ${computedResultHash}`
        );
        err.code = 'ERR_PATCH_RESULT_HASH_MISMATCH';
        throw err;
      }
      currentHash = computedResultHash;
    }

    return {
      regionKey,
      epoch,
      revision,
      stateHash: currentHash,
      snapshotData: deepClonePlain(canonicalizeLogicalRegionData(snapshotData)),
    };
  }
}
