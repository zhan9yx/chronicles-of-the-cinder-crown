/**
 * @file src/network/RegionSubscriptionManager.js
 * Partitioned deterministic region subscription router, ordered RegionDeltaPatch builder,
 * Dual-Realm visibility & outer-world authorization filter (RealmVisibilityPolicy),
 * privacy redaction guard, bounded delta-log compactor with RegionCheckpoint snapshots,
 * and ReconnectCatchupEnvelope assembler (src/contracts/RegionDelta.d.ts, Wave 8 W8-B6-05 / W8-B7-03).
 */

import {
  REALM_SCOPES,
  canPeerEnterOuterWorld,
  evaluatePeerVisibility,
} from '../core/RealmVisibilityPolicy.js';
import { validateRegionDeltaOperation } from '../world/regions/RegionDeltaStore.js';
import {
  canonicalStringify,
  computeCanonicalStateHash,
  computeFnv1a32Hex,
} from './WireProtocol.js';
import { resolveNetworkZonePolicy } from './WorldJoinHandshake.js';

const FORBIDDEN_PRIVATE_PAYLOAD_KEYS = new Set([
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
]);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function deepClonePlain(value) {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  return JSON.parse(JSON.stringify(value));
}

function measureUtf8Bytes(value) {
  const str = typeof value === 'string' ? value : canonicalStringify(value);
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str).byteLength;
  }
  return str.length;
}

/**
 * Normalizes a RegionKey object into canonical typed fields.
 *
 * @param {Partial<import('../contracts/RegionDelta.js').RegionKey>} raw
 * @param {string} [defaultWorldId='world_default000000']
 * @returns {import('../contracts/RegionDelta.js').RegionKey}
 */
export function normalizeRegionKey(raw = {}, defaultWorldId = 'world_default000000') {
  const worldId = isNonEmptyString(raw.worldId) ? raw.worldId.trim() : defaultWorldId;
  const domainId = Number.isInteger(raw.domainId) ? raw.domainId : 0;
  const floorId = Number.isInteger(raw.floorId) ? raw.floorId : 0;
  const regionId = isNonEmptyString(raw.regionId) ? raw.regionId.trim() : 'sector_0_0';
  return {
    worldId,
    domainId,
    floorId,
    regionId,
  };
}

/**
 * Formats a RegionKey into a deterministic map lookup token.
 *
 * @param {Partial<import('../contracts/RegionDelta.js').RegionKey>} key
 * @param {string} [defaultWorldId='world_default000000']
 * @returns {string}
 */
export function formatRegionKey(key, defaultWorldId = 'world_default000000') {
  const norm = normalizeRegionKey(key, defaultWorldId);
  return `${norm.worldId}::${norm.domainId}::${norm.floorId}::${norm.regionId}`;
}

/**
 * Parses a formatted RegionKey token back into a RegionKey object.
 *
 * @param {string} token
 * @param {string} [defaultWorldId='world_default000000']
 * @returns {import('../contracts/RegionDelta.js').RegionKey}
 */
export function parseRegionKey(token, defaultWorldId = 'world_default000000') {
  if (!isNonEmptyString(token)) {
    return normalizeRegionKey({}, defaultWorldId);
  }
  const parts = token.trim().split('::');
  if (parts.length < 4) {
    return normalizeRegionKey({ regionId: token.trim() }, defaultWorldId);
  }
  return normalizeRegionKey(
    {
      worldId: parts[0],
      domainId: Number.parseInt(parts[1], 10) || 0,
      floorId: Number.parseInt(parts[2], 10) || 0,
      regionId: parts.slice(3).join('::'),
    },
    defaultWorldId
  );
}

/**
 * Resolves an actor's 3D spatial position (plus optional explicit regionId) into a canonical RegionKey.
 *
 * @param {object} params
 * @param {string} params.worldId
 * @param {number} [params.domainId=0]
 * @param {number} [params.floorId=0]
 * @param {string} [params.regionId]
 * @param {{ x?: number, y?: number, z?: number }} [params.position]
 * @param {number} [params.regionSpanMeters=128]
 * @returns {import('../contracts/RegionDelta.js').RegionKey}
 */
export function resolveRegionKeyFromPosition(params = {}) {
  const worldId = isNonEmptyString(params.worldId) ? params.worldId.trim() : 'world_default000000';
  const domainId = Number.isInteger(params.domainId) ? params.domainId : 0;
  const floorId = Number.isInteger(params.floorId) ? params.floorId : 0;

  if (isNonEmptyString(params.regionId)) {
    return {
      worldId,
      domainId,
      floorId,
      regionId: params.regionId.trim(),
    };
  }

  const span = Math.max(16, Number(params.regionSpanMeters) || 128);
  const px = Number(params.position?.x) || 0;
  const pz = Number(params.position?.z) || 0;
  const cx = Math.floor(px / span);
  const cz = Math.floor(pz / span);
  return {
    worldId,
    domainId,
    floorId,
    regionId: `sector_${cx}_${cz}`,
  };
}

/**
 * Recursively strips private stashes, @internal hiddenFortune vectors, raw seeds, and unrevealed
 * secret encounter fields so sensitive single-player or hidden server data never crosses the wire.
 *
 * @param {unknown} payload
 * @returns {{ blocked: boolean, sanitized: Record<string, unknown>, redactedFields: number }}
 */
export function sanitizeRegionOperationPayload(payload, kind = '') {
  const kindStr = String(kind || '');
  if (kindStr === 'encounter.hidden' || kindStr === 'private.stash.mutated') {
    return { blocked: true, sanitized: {}, redactedFields: 1 };
  }

  if (isPlainObject(payload)) {
    if (
      (payload.secretEncounter === true && payload.revealed !== true) ||
      payload.visibility === 'undiscovered' ||
      payload.isPrivateStash === true
    ) {
      return { blocked: true, sanitized: {}, redactedFields: 1 };
    }
  }

  let redactedFields = 0;

  const scrub = (val) => {
    if (val === null || val === undefined || typeof val !== 'object') {
      return val;
    }
    if (Array.isArray(val)) {
      const out = [];
      for (let i = 0; i < val.length; i += 1) {
        const item = val[i];
        if (
          isPlainObject(item) &&
          ((item.secretEncounter === true && item.revealed !== true) ||
            item.visibility === 'undiscovered' ||
            item.isPrivateStash === true)
        ) {
          redactedFields += 1;
          continue;
        }
        out.push(scrub(item));
      }
      return out;
    }
    const clean = {};
    for (const [k, v] of Object.entries(val)) {
      if (FORBIDDEN_PRIVATE_PAYLOAD_KEYS.has(k)) {
        redactedFields += 1;
        continue;
      }
      clean[k] = scrub(v);
    }
    return clean;
  };

  const sanitized = isPlainObject(payload) ? scrub(payload) : {};
  return {
    blocked: false,
    sanitized,
    redactedFields,
  };
}

/**
 * Manages per-region delta logs, periodic state checkpoints, adjacency subscriptions,
 * Dual-Realm outer-world access gating, and per-peer filtered DeltaSyncFrame /
 * ReconnectCatchupEnvelope generation.
 */
export class RegionSubscriptionManager {
  /**
   * @param {object} [options]
   * @param {string} [options.worldId]
   * @param {number} [options.epoch=1]
   * @param {number} [options.regionSpanMeters=128]
   * @param {boolean} [options.autoGridAdjacency=false]
   * @param {number} [options.maxRetainedPatchesPerRegion=48]
   * @param {number} [options.maxRetainedBytesPerRegion=131072]
   * @param {number} [options.checkpointIntervalRevisions=16]
   * @param {object | null} [options.externalRegionDeltaStore=null]
   * @param {boolean} [options.enforceOuterWorldAccess=false]
   * @param {string | null} [options.ownerPassportId=null]
   */
  constructor(options = {}) {
    this.worldId = isNonEmptyString(options.worldId) ? options.worldId.trim() : 'world_default000000';
    this.epoch = Number.isInteger(options.epoch) && options.epoch >= 0 ? options.epoch : 1;
    this.regionSpanMeters = Math.max(16, Number(options.regionSpanMeters) || 128);
    this.autoGridAdjacency = Boolean(options.autoGridAdjacency);
    this.maxRetainedPatchesPerRegion = Math.max(2, Math.floor(Number(options.maxRetainedPatchesPerRegion ?? 48)));
    this.maxRetainedBytesPerRegion = Math.max(2048, Math.floor(Number(options.maxRetainedBytesPerRegion ?? 131072)));
    this.checkpointIntervalRevisions = Math.max(2, Math.floor(Number(options.checkpointIntervalRevisions ?? 16)));
    this.externalRegionDeltaStore = options.externalRegionDeltaStore || null;

    /**
     * @type {Map<string, {
     *   token: string,
     *   key: import('../contracts/RegionDelta.js').RegionKey,
     *   epoch: number,
     *   revision: number,
     *   stateHash: string,
     *   lastCheckpointRevision: number,
     *   updatedAtUtc: string,
     *   entities: Record<string, unknown>,
     *   flags: Record<string, unknown>,
     *   pendingOps: import('../contracts/RegionDelta.js').RegionOperation[],
     *   pendingBaseRevision: number,
     *   pendingBaseHash: string,
     *   patchLog: import('../contracts/RegionDelta.js').RegionDeltaPatch[],
     *   retainedBytes: number,
     *   latestCheckpoint: import('../contracts/RegionDelta.js').RegionCheckpoint | null,
     *   realmMeta: object | null
     * }>}
     */
    this._regions = new Map();

    /** @type {Map<string, Set<string>>} */
    this._adjacencyByToken = new Map();

    /**
     * peerId -> Map<regionToken, RegionSubscription>
     * @type {Map<string, Map<string, import('../contracts/RegionDelta.js').RegionSubscription>>}
     */
    this._subscriptionsByPeer = new Map();

    /** @type {Map<string, string>} */
    this._activeRegionTokenByPeer = new Map();

    // Dual-Realm Visibility & Private Outer World Authorization State (W8-B7-03)
    this._enforceOuterWorldAccess = Boolean(options.enforceOuterWorldAccess || options.ownerPassportId);
    this._ownerPassportId = isNonEmptyString(options.ownerPassportId) ? options.ownerPassportId.trim() : null;
    this._accessGrants = Array.isArray(options.accessGrants) ? [...options.accessGrants] : [];
    this._partyMemberPassportIds = new Set(
      Array.isArray(options.partyMemberPassportIds) ? options.partyMemberPassportIds : []
    );
    this._partyLeaderPassportId = isNonEmptyString(options.partyLeaderPassportId)
      ? options.partyLeaderPassportId.trim()
      : null;
    this._partyAuthorized = options.partyAuthorized;
    this._authNowMs = null;

    /**
     * peerId -> { passportId: string | null, zonePolicy: object | null, networkOnline: boolean }
     * @type {Map<string, { passportId: string | null, zonePolicy: object | null, networkOnline: boolean }>}
     */
    this._peerRealmStateById = new Map();

    this.telemetry = {
      unauthorizedRegionBlocks: 0,
      evictedPrivateSubscriptions: 0,
    };

    this._opCounter = 0;
    this._subCounter = 0;
    this._checkpointCounter = 0;
  }

  setWorldId(worldId) {
    if (isNonEmptyString(worldId)) {
      this.worldId = worldId.trim();
    }
  }

  /**
   * Updates authoritative Dual-Realm private outer-world authorization context (`ownerPassportId`,
   * `accessGrants`, `partyMemberPassportIds`).
   */
  setRealmAuthorizationContext(ctx = {}) {
    if (ctx.enforceOuterWorldAccess !== undefined) {
      this._enforceOuterWorldAccess = Boolean(ctx.enforceOuterWorldAccess);
    } else if (isNonEmptyString(ctx.ownerPassportId)) {
      this._enforceOuterWorldAccess = true;
    }
    if (isNonEmptyString(ctx.worldId)) {
      this.worldId = ctx.worldId.trim();
    }
    if (ctx.ownerPassportId !== undefined) {
      this._ownerPassportId = isNonEmptyString(ctx.ownerPassportId) ? ctx.ownerPassportId.trim() : null;
    }
    if (Array.isArray(ctx.accessGrants)) {
      this._accessGrants = [...ctx.accessGrants];
    }
    if (ctx.partyMemberPassportIds !== undefined) {
      this._partyMemberPassportIds = new Set();
      if (Array.isArray(ctx.partyMemberPassportIds) || ctx.partyMemberPassportIds instanceof Set) {
        for (const id of ctx.partyMemberPassportIds) {
          if (isNonEmptyString(id)) {
            this._partyMemberPassportIds.add(id.trim());
          }
        }
      }
    }
    if (ctx.partyLeaderPassportId !== undefined) {
      this._partyLeaderPassportId = isNonEmptyString(ctx.partyLeaderPassportId)
        ? ctx.partyLeaderPassportId.trim()
        : null;
    }
    if (ctx.partyAuthorized !== undefined) {
      this._partyAuthorized = ctx.partyAuthorized;
    }
    if (ctx.nowMs !== undefined) {
      this._authNowMs = Number.isFinite(Number(ctx.nowMs)) ? Number(ctx.nowMs) : null;
    }
  }

  /**
   * Registers explicit topology/hub metadata for a region so custom L0/L1/L2 region keys
   * resolve deterministic RealmVisibilityPolicy scopes.
   */
  setRegionRealmMetadata(regionKeyInput, metadata = {}) {
    const bucket = this._ensureRegionBucket(regionKeyInput);
    bucket.realmMeta = {
      ...(bucket.realmMeta || {}),
      ...(isPlainObject(metadata) ? metadata : {}),
    };
    return this.getRegionZonePolicy(bucket.key);
  }

  /**
   * Resolves the RealmVisibilityPolicy zone policy for a region.
   */
  getRegionZonePolicy(regionKeyInput, meta = {}) {
    const key = normalizeRegionKey(regionKeyInput, this.worldId);
    const tok = formatRegionKey(key, this.worldId);
    const bucket = this._regions.get(tok);
    const storedMeta = bucket?.realmMeta || {};
    return resolveNetworkZonePolicy({
      hubId: meta.hubId ?? storedMeta.hubId ?? null,
      settlementId: meta.settlementId ?? storedMeta.settlementId ?? null,
      regionId: key.regionId,
      topologyLayer: meta.topologyLayer ?? storedMeta.topologyLayer ?? null,
      worldPos: meta.worldPos ?? storedMeta.worldPos ?? null,
      networkOnline: meta.networkOnline !== false,
      worldId: key.worldId || this.worldId,
    });
  }

  /**
   * Updates tracked identity & active zone policy for a peer.
   */
  setPeerRealmState(peerId, state = {}) {
    if (!isNonEmptyString(peerId)) return null;
    const cleanPeerId = peerId.trim();
    const prev = this._peerRealmStateById.get(cleanPeerId) || {
      passportId: null,
      zonePolicy: null,
      networkOnline: true,
    };
    const next = {
      passportId: isNonEmptyString(state.passportId) ? state.passportId.trim() : prev.passportId,
      zonePolicy: isPlainObject(state.zonePolicy) ? state.zonePolicy : prev.zonePolicy,
      networkOnline: state.networkOnline !== undefined ? Boolean(state.networkOnline) : prev.networkOnline,
    };
    this._peerRealmStateById.set(cleanPeerId, next);
    return next;
  }

  getPeerRealmState(peerId) {
    if (!isNonEmptyString(peerId)) return null;
    return this._peerRealmStateById.get(peerId.trim()) || null;
  }

  /**
   * Evaluates whether `peerId` is authorized to subscribe to or receive deltas from `regionKeyInput`
   * using `canPeerEnterOuterWorld` + `evaluatePeerVisibility`.
   */
  canPeerSubscribeToRegion(peerId, regionKeyInput, meta = {}) {
    if (!isNonEmptyString(peerId)) {
      return Object.freeze({ allowed: false, reason: 'invalid_peer_id' });
    }
    if (!this._enforceOuterWorldAccess) {
      return Object.freeze({ allowed: true, reason: 'unrestricted_session' });
    }

    const cleanPeerId = peerId.trim();
    const normKey = normalizeRegionKey(regionKeyInput, this.worldId);
    const peerRealm = this._peerRealmStateById.get(cleanPeerId) || null;
    const candidatePassportId = isNonEmptyString(meta.passportId)
      ? meta.passportId.trim()
      : peerRealm?.passportId || null;
    const networkOnline =
      meta.networkOnline !== undefined
        ? Boolean(meta.networkOnline)
        : peerRealm?.networkOnline !== false;

    const regionPolicy = this.getRegionZonePolicy(normKey, {
      ...meta,
      networkOnline,
    });

    if (regionPolicy.realmScope === REALM_SCOPES.SHARED_HUB_PUBLIC) {
      if (!meta.isTransitioningActive && isPlainObject(peerRealm?.zonePolicy)) {
        if (peerRealm.zonePolicy.realmScope !== REALM_SCOPES.SHARED_HUB_PUBLIC) {
          return Object.freeze({
            allowed: false,
            reason: 'realm_scope_mismatch',
            realmScope: regionPolicy.realmScope,
          });
        }
        if (
          peerRealm.zonePolicy.publicShardKey &&
          regionPolicy.publicShardKey &&
          peerRealm.zonePolicy.publicShardKey !== regionPolicy.publicShardKey
        ) {
          return Object.freeze({
            allowed: false,
            reason: 'different_shared_hub_shard',
            realmScope: regionPolicy.realmScope,
          });
        }
      }
      return Object.freeze({
        allowed: true,
        reason: 'shared_hub_public_open',
        realmScope: REALM_SCOPES.SHARED_HUB_PUBLIC,
        publicShardKey: regionPolicy.publicShardKey,
      });
    }

    // L1 / L2 private_outer_world strict enforcement via canPeerEnterOuterWorld + evaluatePeerVisibility
    const nowMs = meta.nowMs ?? this._authNowMs ?? undefined;
    const targetWorldId = normKey.worldId || this.worldId;
    const entryCheck = canPeerEnterOuterWorld({
      worldId: targetWorldId,
      ownerPassportId: this._ownerPassportId,
      candidatePassportId,
      accessGrants: this._accessGrants,
      partyMemberPassportIds: this._partyMemberPassportIds,
      partyLeaderPassportId: this._partyLeaderPassportId,
      partyAuthorized: this._partyAuthorized,
      nowMs,
    });

    if (!entryCheck.allowed) {
      return Object.freeze({
        allowed: false,
        reason: entryCheck.reason,
        realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
      });
    }

    const viewerZonePolicy = meta.isTransitioningActive
      ? regionPolicy
      : isPlainObject(peerRealm?.zonePolicy)
        ? peerRealm.zonePolicy
        : regionPolicy;

    const visCheck = evaluatePeerVisibility({
      viewerPassportId: candidatePassportId,
      targetPassportId: this._ownerPassportId || candidatePassportId,
      viewerZonePolicy,
      targetZonePolicy: regionPolicy,
      worldId: targetWorldId,
      ownerPassportId: this._ownerPassportId,
      accessGrants: this._accessGrants,
      partyMemberPassportIds: this._partyMemberPassportIds,
      partyLeaderPassportId: this._partyLeaderPassportId,
      partyAuthorized: this._partyAuthorized,
      nowMs,
    });

    if (!visCheck.visible) {
      return Object.freeze({
        allowed: false,
        reason: visCheck.reason,
        realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
      });
    }

    return Object.freeze({
      allowed: true,
      reason: entryCheck.reason,
      realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
      grantId: entryCheck.grantId,
    });
  }

  /**
   * Immediately strips all `private_outer_world` region subscriptions (`active`, `adjacent`,
   * `party_watch`) for `peerId` and optionally transitions them back to an L0 public hub region.
   */
  stripPrivateOuterWorldSubscriptionsForPeer(peerId, fallbackHubRegionKey = null, meta = {}) {
    if (!isNonEmptyString(peerId)) return 0;
    const cleanPeerId = peerId.trim();
    const peerMap = this._subscriptionsByPeer.get(cleanPeerId);
    let stripped = 0;

    if (peerMap) {
      for (const [tok, sub] of Array.from(peerMap.entries())) {
        const subPolicy = this.getRegionZonePolicy(sub.regionKey);
        if (subPolicy.realmScope === REALM_SCOPES.PRIVATE_OUTER_WORLD) {
          peerMap.delete(tok);
          stripped += 1;
        }
      }
    }

    const activeTok = this._activeRegionTokenByPeer.get(cleanPeerId);
    if (activeTok) {
      const activeKey = parseRegionKey(activeTok, this.worldId);
      const activePolicy = this.getRegionZonePolicy(activeKey);
      if (activePolicy.realmScope === REALM_SCOPES.PRIVATE_OUTER_WORLD) {
        this._activeRegionTokenByPeer.delete(cleanPeerId);
      }
    }

    this.telemetry.evictedPrivateSubscriptions += stripped;

    if (fallbackHubRegionKey) {
      const hubPolicy = this.getRegionZonePolicy(fallbackHubRegionKey, {
        topologyLayer: 'L0_fixed_core',
        ...meta,
      });
      this.setPeerRealmState(cleanPeerId, {
        passportId: meta.passportId,
        zonePolicy: hubPolicy,
      });
      this.setPeerActiveRegion(cleanPeerId, fallbackHubRegionKey, {
        ...meta,
        topologyLayer: 'L0_fixed_core',
      });
    }

    return stripped;
  }

  _createRegionBucket(key, token) {
    const genesisHash = computeCanonicalStateHash({
      regionKey: key,
      epoch: this.epoch,
      revision: 0,
      entities: {},
      flags: {},
    });
    return {
      token,
      key,
      epoch: this.epoch,
      revision: 0,
      stateHash: genesisHash,
      lastCheckpointRevision: 0,
      updatedAtUtc: new Date().toISOString(),
      entities: {},
      flags: {},
      pendingOps: [],
      pendingBaseRevision: 0,
      pendingBaseHash: genesisHash,
      patchLog: [],
      retainedBytes: 0,
      latestCheckpoint: null,
      realmMeta: null,
    };
  }

  _ensureRegionBucket(regionKeyInput) {
    const key = normalizeRegionKey(regionKeyInput, this.worldId);
    const token = formatRegionKey(key, this.worldId);
    let bucket = this._regions.get(token);
    if (!bucket) {
      bucket = this._createRegionBucket(key, token);
      this._regions.set(token, bucket);
    }
    return bucket;
  }

  /**
   * Registers bidirectional adjacency between two regions so players in regionA
   * automatically receive adjacent priority subscriptions for regionB (subject to Dual-Realm gates).
   */
  registerAdjacency(regionA, regionB) {
    const bucketA = this._ensureRegionBucket(regionA);
    const bucketB = this._ensureRegionBucket(regionB);
    if (bucketA.token === bucketB.token) return;

    if (!this._adjacencyByToken.has(bucketA.token)) {
      this._adjacencyByToken.set(bucketA.token, new Set());
    }
    if (!this._adjacencyByToken.has(bucketB.token)) {
      this._adjacencyByToken.set(bucketB.token, new Set());
    }
    this._adjacencyByToken.get(bucketA.token).add(bucketB.token);
    this._adjacencyByToken.get(bucketB.token).add(bucketA.token);

    // Refresh any peers currently active in either region
    for (const [peerId, activeTok] of this._activeRegionTokenByPeer.entries()) {
      if (activeTok === bucketA.token || activeTok === bucketB.token) {
        const currentBucket = this._regions.get(activeTok);
        if (currentBucket) {
          this.setPeerActiveRegion(peerId, currentBucket.key);
        }
      }
    }
  }

  _getAdjacentRegionKeys(regionKey) {
    const norm = normalizeRegionKey(regionKey, this.worldId);
    const token = formatRegionKey(norm, this.worldId);
    const out = new Map();

    const explicit = this._adjacencyByToken.get(token);
    if (explicit) {
      for (const adjTok of explicit) {
        const parsed = parseRegionKey(adjTok, this.worldId);
        out.set(adjTok, parsed);
      }
    }

    if (this.autoGridAdjacency && /^sector_-?\d+_-?\d+$/.test(norm.regionId)) {
      const parts = norm.regionId.split('_');
      const cx = Number.parseInt(parts[1], 10);
      const cz = Number.parseInt(parts[2], 10);
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      for (let i = 0; i < dirs.length; i += 1) {
        const neighborKey = {
          worldId: norm.worldId,
          domainId: norm.domainId,
          floorId: norm.floorId,
          regionId: `sector_${cx + dirs[i][0]}_${cz + dirs[i][1]}`,
        };
        out.set(formatRegionKey(neighborKey, this.worldId), neighborKey);
      }
    }

    return Array.from(out.values());
  }

  /**
   * Updates a peer's active region and refreshes its 'active' and 'adjacent' subscriptions
   * while keeping authorized 'party_watch' subscriptions intact and blocking unauthorized
   * private outer-world subscriptions.
   *
   * @param {string} peerId
   * @param {Partial<import('../contracts/RegionDelta.js').RegionKey>} regionKeyInput
   * @param {{ passportId?: string, nowMs?: number, hubId?: string, settlementId?: string, topologyLayer?: string, worldPos?: object, zonePolicy?: object }} [meta]
   */
  setPeerActiveRegion(peerId, regionKeyInput, meta = {}) {
    if (!isNonEmptyString(peerId)) return [];
    const cleanPeerId = peerId.trim();
    const activeBucket = this._ensureRegionBucket(regionKeyInput);

    if (
      isNonEmptyString(meta.hubId) ||
      isNonEmptyString(meta.settlementId) ||
      isNonEmptyString(meta.topologyLayer)
    ) {
      activeBucket.realmMeta = {
        ...(activeBucket.realmMeta || {}),
        ...(isNonEmptyString(meta.hubId) ? { hubId: meta.hubId.trim() } : {}),
        ...(isNonEmptyString(meta.settlementId) ? { settlementId: meta.settlementId.trim() } : {}),
        ...(isNonEmptyString(meta.topologyLayer) ? { topologyLayer: meta.topologyLayer.trim() } : {}),
      };
    }

    if (isNonEmptyString(meta.passportId)) {
      this.setPeerRealmState(cleanPeerId, { passportId: meta.passportId });
    }

    if (this._enforceOuterWorldAccess) {
      const access = this.canPeerSubscribeToRegion(cleanPeerId, activeBucket.key, {
        ...meta,
        isTransitioningActive: true,
      });
      if (!access.allowed) {
        this.telemetry.unauthorizedRegionBlocks += 1;
        return this.getPeerSubscriptions(cleanPeerId);
      }
      const nextZonePolicy = isPlainObject(meta.zonePolicy)
        ? meta.zonePolicy
        : this.getRegionZonePolicy(activeBucket.key, meta);
      this.setPeerRealmState(cleanPeerId, {
        passportId: meta.passportId,
        zonePolicy: nextZonePolicy,
      });
    }

    const nowMs = Number.isFinite(Number(meta.nowMs)) ? Number(meta.nowMs) : Date.now();
    const resolvedPassportId =
      (isNonEmptyString(meta.passportId) ? meta.passportId.trim() : null) ||
      this._peerRealmStateById.get(cleanPeerId)?.passportId ||
      null;

    let peerMap = this._subscriptionsByPeer.get(cleanPeerId);
    if (!peerMap) {
      peerMap = new Map();
      this._subscriptionsByPeer.set(cleanPeerId, peerMap);
    }

    const previousAckByToken = new Map();
    const preservedPartyWatch = new Map();
    for (const [tok, sub] of peerMap.entries()) {
      previousAckByToken.set(tok, sub.lastAckedRevision);
      if (sub.priority === 'party_watch') {
        if (
          !this._enforceOuterWorldAccess ||
          this.canPeerSubscribeToRegion(cleanPeerId, sub.regionKey, meta).allowed
        ) {
          preservedPartyWatch.set(tok, sub);
        }
      }
    }

    peerMap.clear();
    for (const [tok, sub] of preservedPartyWatch.entries()) {
      peerMap.set(tok, sub);
    }

    const upsertSub = (key, priority) => {
      const bucket = this._ensureRegionBucket(key);
      const existing = peerMap.get(bucket.token);
      if (existing && existing.priority === 'active') {
        return;
      }
      this._subCounter += 1;
      const lastAckedRevision =
        existing?.lastAckedRevision ??
        previousAckByToken.get(bucket.token) ??
        bucket.revision;
      peerMap.set(bucket.token, {
        subscriptionId: `rsub_${cleanPeerId}_${this._subCounter}`,
        peerId: cleanPeerId,
        ...(resolvedPassportId ? { passportId: resolvedPassportId } : {}),
        regionKey: { ...bucket.key },
        priority,
        lastAckedRevision,
        subscribedAtMs: nowMs,
      });
    };

    upsertSub(activeBucket.key, 'active');
    this._activeRegionTokenByPeer.set(cleanPeerId, activeBucket.token);

    const adjacentKeys = this._getAdjacentRegionKeys(activeBucket.key);
    for (let i = 0; i < adjacentKeys.length; i += 1) {
      const adjKey = adjacentKeys[i];
      const adjTok = formatRegionKey(adjKey, this.worldId);
      if (adjTok === activeBucket.token) continue;
      if (
        this._enforceOuterWorldAccess &&
        !this.canPeerSubscribeToRegion(cleanPeerId, adjKey, {
          ...meta,
          isTransitioningActive: false,
        }).allowed
      ) {
        continue;
      }
      upsertSub(adjKey, 'adjacent');
    }

    return this.getPeerSubscriptions(cleanPeerId);
  }

  /**
   * Adds an explicit 'party_watch' subscription (e.g. watching a co-op teammate's boss floor),
   * gated by Dual-Realm outer-world authorization when active.
   */
  watchPartyRegion(peerId, regionKeyInput, meta = {}) {
    if (!isNonEmptyString(peerId)) return null;
    const cleanPeerId = peerId.trim();
    const bucket = this._ensureRegionBucket(regionKeyInput);

    if (this._enforceOuterWorldAccess) {
      const access = this.canPeerSubscribeToRegion(cleanPeerId, bucket.key, {
        ...meta,
        isTransitioningActive: true,
      });
      if (!access.allowed) {
        this.telemetry.unauthorizedRegionBlocks += 1;
        return null;
      }
    }

    let peerMap = this._subscriptionsByPeer.get(cleanPeerId);
    if (!peerMap) {
      peerMap = new Map();
      this._subscriptionsByPeer.set(cleanPeerId, peerMap);
    }
    const existing = peerMap.get(bucket.token);
    if (existing && (existing.priority === 'active' || existing.priority === 'adjacent')) {
      return existing;
    }
    const resolvedPassportId =
      (isNonEmptyString(meta.passportId) ? meta.passportId.trim() : null) ||
      this._peerRealmStateById.get(cleanPeerId)?.passportId ||
      null;
    this._subCounter += 1;
    const sub = {
      subscriptionId: `rsub_${cleanPeerId}_${this._subCounter}`,
      peerId: cleanPeerId,
      ...(resolvedPassportId ? { passportId: resolvedPassportId } : {}),
      regionKey: { ...bucket.key },
      priority: 'party_watch',
      lastAckedRevision: existing?.lastAckedRevision ?? bucket.revision,
      subscribedAtMs: Number.isFinite(Number(meta.nowMs)) ? Number(meta.nowMs) : Date.now(),
    };
    peerMap.set(bucket.token, sub);
    return sub;
  }

  unwatchPartyRegion(peerId, regionKeyInput) {
    if (!isNonEmptyString(peerId)) return false;
    const peerMap = this._subscriptionsByPeer.get(peerId.trim());
    if (!peerMap) return false;
    const tok = formatRegionKey(regionKeyInput, this.worldId);
    const sub = peerMap.get(tok);
    if (sub && sub.priority === 'party_watch') {
      peerMap.delete(tok);
      return true;
    }
    return false;
  }

  removePeer(peerId) {
    if (!isNonEmptyString(peerId)) return;
    const clean = peerId.trim();
    this._subscriptionsByPeer.delete(clean);
    this._activeRegionTokenByPeer.delete(clean);
    this._peerRealmStateById.delete(clean);
  }

  getPeerActiveRegion(peerId) {
    if (!isNonEmptyString(peerId)) return null;
    const tok = this._activeRegionTokenByPeer.get(peerId.trim());
    if (!tok) return null;
    const bucket = this._regions.get(tok);
    return bucket ? { ...bucket.key } : parseRegionKey(tok, this.worldId);
  }

  getPeerSubscriptions(peerId) {
    if (!isNonEmptyString(peerId)) return [];
    const cleanPeerId = peerId.trim();
    const peerMap = this._subscriptionsByPeer.get(cleanPeerId);
    if (!peerMap) return [];
    return Array.from(peerMap.values())
      .filter(
        (sub) =>
          !this._enforceOuterWorldAccess ||
          this.canPeerSubscribeToRegion(cleanPeerId, sub.regionKey, {
            isTransitioningActive: sub.priority === 'party_watch',
          }).allowed
      )
      .map((sub) => ({
        ...sub,
        regionKey: { ...sub.regionKey },
      }));
  }

  isPeerSubscribed(peerId, regionKeyInput) {
    if (!isNonEmptyString(peerId)) return false;
    const cleanPeerId = peerId.trim();
    const peerMap = this._subscriptionsByPeer.get(cleanPeerId);
    if (!peerMap) return false;
    const tok = formatRegionKey(regionKeyInput, this.worldId);
    const sub = peerMap.get(tok);
    if (!sub) return false;
    if (this._enforceOuterWorldAccess) {
      return this.canPeerSubscribeToRegion(cleanPeerId, sub.regionKey, {
        isTransitioningActive: sub.priority === 'party_watch',
      }).allowed;
    }
    return true;
  }

  ackPeerRegionRevisions(peerId, revisionsByRegionToken = {}) {
    if (!isNonEmptyString(peerId) || !isPlainObject(revisionsByRegionToken)) return;
    const peerMap = this._subscriptionsByPeer.get(peerId.trim());
    if (!peerMap) return;
    for (const [tok, rev] of Object.entries(revisionsByRegionToken)) {
      if (Number.isInteger(rev) && rev >= 0 && peerMap.has(tok)) {
        const sub = peerMap.get(tok);
        sub.lastAckedRevision = Math.max(sub.lastAckedRevision, rev);
      }
    }
  }

  /**
   * Records an authoritative world/region mutation into the target region's ordered operation log.
   * Automatically blocks unrevealed secret encounters and strips private stash / hiddenFortune fields.
   *
   * @param {Partial<import('../contracts/RegionDelta.js').RegionKey>} regionKeyInput
   * @param {object} opSpec
   * @returns {import('../contracts/RegionDelta.js').RegionOperation | null}
   */
  recordOperation(regionKeyInput, opSpec = {}) {
    if (!isPlainObject(opSpec) || !isNonEmptyString(opSpec.kind)) {
      return null;
    }
    const kind = opSpec.kind.trim();
    const privacy = sanitizeRegionOperationPayload(opSpec.payload || {}, kind);
    if (privacy.blocked) {
      return null;
    }

    const key = normalizeRegionKey(regionKeyInput, this.worldId);
    const token = formatRegionKey(key, this.worldId);
    const existingBucket = this._regions.get(token) || null;
    const nextRevision = (existingBucket ? existingBucket.revision : 0) + 1;
    const nextOpCounter = this._opCounter + 1;

    const entityId = isNonEmptyString(opSpec.entityId)
      ? opSpec.entityId.trim()
      : `entity_${nextOpCounter}`;

    const candidateOperation = {
      opId: isNonEmptyString(opSpec.opId)
        ? opSpec.opId.trim()
        : `rop_${computeFnv1a32Hex(`${token}:${nextRevision}:${nextOpCounter}`)}`,
      kind,
      entityId,
      actorId: isNonEmptyString(opSpec.actorId) ? opSpec.actorId.trim() : null,
      passportId: isNonEmptyString(opSpec.passportId) ? opSpec.passportId.trim() : null,
      revision: nextRevision,
      gameSeconds: opSpec.gameSeconds === undefined ? 0 : opSpec.gameSeconds,
      payload: privacy.sanitized,
      ...(privacy.redactedFields > 0 || opSpec.redactedForNonParticipants
        ? { redactedForNonParticipants: true }
        : {}),
    };

    const validation = validateRegionDeltaOperation(candidateOperation, {
      worldId: this.worldId,
      regionKey: key,
    });
    if (!validation.ok) {
      return null;
    }

    /** @type {import('../contracts/RegionDelta.js').RegionOperation} */
    const operation = {
      ...candidateOperation,
      gameSeconds: validation.operation.gameSeconds,
      payload: deepClonePlain(validation.operation.payload),
    };

    const baseBucket = existingBucket || this._createRegionBucket(key, token);
    const nextEntities = { ...baseBucket.entities };
    const nextFlags = { ...baseBucket.flags };

    // Stage materialized state before writing to any external store or mutating the bucket
    if (kind === 'plot.object.removed') {
      delete nextEntities[entityId];
    } else if (kind === 'world.flag.set') {
      const flagKey = isNonEmptyString(operation.payload.flagId) ? operation.payload.flagId : entityId;
      nextFlags[flagKey] = operation.payload.value !== false;
    } else {
      nextEntities[entityId] = {
        kind,
        revision: nextRevision,
        actorId: operation.actorId,
        gameSeconds: operation.gameSeconds,
        payload: deepClonePlain(operation.payload),
      };
    }

    const updatedAtUtc = new Date().toISOString();
    const nextStateHash = computeCanonicalStateHash({
      regionKey: baseBucket.key,
      epoch: baseBucket.epoch,
      revision: nextRevision,
      entities: nextEntities,
      flags: nextFlags,
    });

    if (this.externalRegionDeltaStore && typeof this.externalRegionDeltaStore.appendOperation === 'function') {
      let appendResult;
      try {
        appendResult = this.externalRegionDeltaStore.appendOperation(
          { ...baseBucket.key },
          deepClonePlain(operation)
        );
      } catch {
        return null;
      }
      if (!appendResult || appendResult.ok === false) {
        return null;
      }
    }

    if (!existingBucket) {
      this._regions.set(token, baseBucket);
    }
    if (baseBucket.pendingOps.length === 0) {
      baseBucket.pendingBaseRevision = baseBucket.revision;
      baseBucket.pendingBaseHash = baseBucket.stateHash;
    }

    baseBucket.revision = nextRevision;
    this._opCounter = nextOpCounter;
    baseBucket.entities = nextEntities;
    baseBucket.flags = nextFlags;
    baseBucket.updatedAtUtc = updatedAtUtc;
    baseBucket.stateHash = nextStateHash;
    baseBucket.pendingOps.push(operation);

    return operation;
  }

  /**
   * Flushes all pending region operations into verifiable RegionDeltaPatches and triggers
   * bounded delta-log compaction + RegionCheckpoint generation when thresholds are reached.
   *
   * @returns {import('../contracts/RegionDelta.js').RegionDeltaPatch[]}
   */
  flushPendingPatches() {
    const patches = [];
    for (const bucket of this._regions.values()) {
      if (bucket.pendingOps.length === 0) continue;

      const ops = bucket.pendingOps.splice(0, bucket.pendingOps.length);
      /** @type {import('../contracts/RegionDelta.js').RegionDeltaPatch} */
      const patch = {
        worldId: bucket.key.worldId,
        domainId: bucket.key.domainId,
        floorId: bucket.key.floorId,
        regionId: bucket.key.regionId,
        epoch: bucket.epoch,
        baseHash: bucket.pendingBaseHash,
        fromRevision: bucket.pendingBaseRevision + 1,
        toRevision: bucket.revision,
        operations: ops,
        resultHash: bucket.stateHash,
      };
      patch.encodedBytes = measureUtf8Bytes(patch);

      bucket.patchLog.push(patch);
      bucket.retainedBytes += patch.encodedBytes;
      bucket.pendingBaseRevision = bucket.revision;
      bucket.pendingBaseHash = bucket.stateHash;

      if (this.externalRegionDeltaStore && typeof this.externalRegionDeltaStore.recordPatch === 'function') {
        this.externalRegionDeltaStore.recordPatch(patch);
      }

      this._maybeCompactRegionBucket(bucket);
      patches.push(deepClonePlain(patch));
    }
    return patches;
  }

  /**
   * Forces a RegionCheckpoint snapshot for the specified region and trims older log entries
   * when `pruneLogCount` or retention limits apply.
   *
   * @param {Partial<import('../contracts/RegionDelta.js').RegionKey>} regionKeyInput
   * @param {{ trimBeforeCheckpoint?: boolean }} [options]
   * @returns {import('../contracts/RegionDelta.js').RegionCheckpoint}
   */
  createCheckpoint(regionKeyInput, options = {}) {
    const bucket = this._ensureRegionBucket(regionKeyInput);
    if (bucket.pendingOps.length > 0) {
      this.flushPendingPatches();
    }
    return this._buildCheckpointForBucket(bucket, Boolean(options.trimBeforeCheckpoint));
  }

  _buildCheckpointForBucket(bucket, trimAllPrior = false) {
    this._checkpointCounter += 1;
    const snapshotData = deepClonePlain({
      entities: bucket.entities,
      flags: bucket.flags,
    });
    const compressedBytes = measureUtf8Bytes(snapshotData);
    /** @type {import('../contracts/RegionDelta.js').RegionCheckpoint} */
    const checkpoint = {
      checkpointId: `rchk_${computeFnv1a32Hex(`${bucket.token}:${bucket.revision}:${this._checkpointCounter}`)}`,
      regionKey: { ...bucket.key },
      epoch: bucket.epoch,
      revision: bucket.revision,
      stateHash: bucket.stateHash,
      createdAtUtc: new Date().toISOString(),
      compressedBytes,
      snapshotData,
    };
    bucket.latestCheckpoint = checkpoint;
    bucket.lastCheckpointRevision = bucket.revision;

    if (trimAllPrior) {
      bucket.patchLog = [];
      bucket.retainedBytes = 0;
    }
    return deepClonePlain(checkpoint);
  }

  _maybeCompactRegionBucket(bucket) {
    const revSpan = bucket.revision - bucket.lastCheckpointRevision;
    const overCount = bucket.patchLog.length > this.maxRetainedPatchesPerRegion;
    const overBytes = bucket.retainedBytes > this.maxRetainedBytesPerRegion;

    if (revSpan >= this.checkpointIntervalRevisions || overCount || overBytes) {
      this._buildCheckpointForBucket(bucket, false);
    }

    while (
      bucket.patchLog.length > this.maxRetainedPatchesPerRegion ||
      (bucket.patchLog.length > 1 && bucket.retainedBytes > this.maxRetainedBytesPerRegion)
    ) {
      const evicted = bucket.patchLog.shift();
      bucket.retainedBytes = Math.max(0, bucket.retainedBytes - (evicted?.encodedBytes || 0));
    }
  }

  /**
   * Filters a list of RegionDeltaPatches so `peerId` receives ONLY patches belonging
   * to its subscribed ('active', 'adjacent', 'party_watch') regions AND authorized
   * under Dual-Realm `evaluatePeerVisibility` + `canPeerEnterOuterWorld`.
   *
   * @param {string} peerId
   * @param {import('../contracts/RegionDelta.js').RegionDeltaPatch[]} patches
   * @returns {import('../contracts/RegionDelta.js').RegionDeltaPatch[]}
   */
  filterPatchesForPeer(peerId, patches = []) {
    if (!isNonEmptyString(peerId) || !Array.isArray(patches) || patches.length === 0) {
      return [];
    }
    const cleanPeerId = peerId.trim();
    const peerMap = this._subscriptionsByPeer.get(cleanPeerId);
    if (!peerMap || peerMap.size === 0) return [];

    const allowed = [];
    for (let i = 0; i < patches.length; i += 1) {
      const p = patches[i];
      const tok = formatRegionKey(p, this.worldId);
      const sub = peerMap.get(tok);
      if (!sub) continue;

      if (this._enforceOuterWorldAccess) {
        const check = this.canPeerSubscribeToRegion(cleanPeerId, p, {
          isTransitioningActive: sub.priority === 'party_watch',
        });
        if (!check.allowed) {
          continue;
        }
      }
      allowed.push(deepClonePlain(p));
    }
    return allowed;
  }

  /**
   * Builds a strict DeltaSyncFrame omitting any full-domain replication bundle.
   *
   * @param {object} params
   * @returns {import('../contracts/RegionDelta.js').DeltaSyncFrame}
   */
  buildDeltaSyncFrame(params = {}) {
    const targetPeerId = isNonEmptyString(params.targetPeerId) ? params.targetPeerId.trim() : undefined;
    const allPatches = Array.isArray(params.patches) ? params.patches : [];
    const regionPatches = targetPeerId
      ? this.filterPatchesForPeer(targetPeerId, allPatches)
      : deepClonePlain(allPatches);

    return Object.freeze({
      protocolVersion: 1,
      frameSeq: Math.max(0, Math.floor(Number(params.frameSeq) || 0)),
      worldId: isNonEmptyString(params.worldId) ? params.worldId.trim() : this.worldId,
      hostTimeSec: Number(params.hostTimeSec) || 0,
      worldClockSeconds: Number(params.worldClockSeconds) || 0,
      regionPatches,
      ackedCommandSeqByPeer: isPlainObject(params.ackedCommandSeqByPeer)
        ? { ...params.ackedCommandSeqByPeer }
        : {},
      omitsFullDomainBundle: true,
      ...(targetPeerId ? { targetPeerId } : {}),
    });
  }

  /**
   * Exports initial RegionCheckpoints for all regions currently subscribed and authorized by `peerId`
   * (used on initial cold join so new clients never require a full-world DB dump).
   */
  exportInitialCheckpointsForPeer(peerId) {
    const subs = this.getPeerSubscriptions(peerId);
    const checkpoints = [];
    for (let i = 0; i < subs.length; i += 1) {
      const bucket = this._ensureRegionBucket(subs[i].regionKey);
      if (bucket.revision > 0 || Object.keys(bucket.entities).length > 0 || Object.keys(bucket.flags).length > 0) {
        const chk = bucket.latestCheckpoint && bucket.latestCheckpoint.revision === bucket.revision
          ? deepClonePlain(bucket.latestCheckpoint)
          : this._buildCheckpointForBucket(bucket, false);
        checkpoints.push(chk);
      }
    }
    return checkpoints;
  }

  /**
   * Builds a ReconnectCatchupEnvelope for a reconnecting peer using delta-log replay when
   * within retention, or RegionCheckpoints + trailing RegionDeltaPatches when predating retention.
   *
   * @param {object} params
   * @returns {import('../contracts/RegionDelta.js').ReconnectCatchupEnvelope}
   */
  buildReconnectCatchupEnvelope(params = {}) {
    this.flushPendingPatches();
    const peerId = String(params.peerId || '').trim();
    const passportId = isNonEmptyString(params.passportId)
      ? params.passportId.trim()
      : 'pass_legacy0000000000';
    const requested = isPlainObject(params.requestedFromRevisions)
      ? { ...params.requestedFromRevisions }
      : {};

    const subs = this.getPeerSubscriptions(peerId);
    let needsCheckpoint = false;
    const checkpoints = [];
    const trailingPatches = [];

    for (let i = 0; i < subs.length; i += 1) {
      const sub = subs[i];
      const tok = formatRegionKey(sub.regionKey, this.worldId);
      const bucket = this._ensureRegionBucket(sub.regionKey);
      const fromRev = Number.isInteger(requested[tok])
        ? requested[tok]
        : Number.isInteger(requested[sub.regionKey.regionId])
          ? requested[sub.regionKey.regionId]
          : sub.lastAckedRevision;
      requested[tok] = fromRev;

      if (fromRev >= bucket.revision) {
        continue;
      }

      const oldestAvailableFromRev =
        bucket.patchLog.length > 0 ? bucket.patchLog[0].fromRevision : bucket.revision + 1;

      if (oldestAvailableFromRev <= fromRev + 1) {
        // Complete delta-log replay available
        for (let pIdx = 0; pIdx < bucket.patchLog.length; pIdx += 1) {
          const patch = bucket.patchLog[pIdx];
          if (patch.toRevision > fromRev) {
            trailingPatches.push(deepClonePlain(patch));
          }
        }
      } else {
        // Client revision predates retained patch log -> serve RegionCheckpoint + trailing deltas
        needsCheckpoint = true;
        const chk =
          bucket.latestCheckpoint &&
          (bucket.patchLog.length === 0
            ? bucket.latestCheckpoint.revision === bucket.revision
            : bucket.latestCheckpoint.revision >= bucket.patchLog[0].fromRevision - 1)
            ? deepClonePlain(bucket.latestCheckpoint)
            : this._buildCheckpointForBucket(bucket, false);
        checkpoints.push(chk);
        for (let pIdx = 0; pIdx < bucket.patchLog.length; pIdx += 1) {
          const patch = bucket.patchLog[pIdx];
          if (patch.toRevision > chk.revision) {
            trailingPatches.push(deepClonePlain(patch));
          }
        }
      }
    }

    return Object.freeze({
      protocolVersion: 1,
      worldId: this.worldId,
      peerId,
      passportId,
      requestedFromRevisions: requested,
      mode: needsCheckpoint ? 'checkpoint_plus_deltas' : 'delta_log_replay',
      checkpoints,
      trailingPatches,
      currentWorldRevision: Math.max(0, Math.floor(Number(params.currentWorldRevision) || 0)),
      serverTimestampMs: Number.isFinite(Number(params.nowMs)) ? Number(params.nowMs) : Date.now(),
    });
  }

  /**
   * Applies RegionCheckpoints and ordered RegionDeltaPatches on a client replica,
   * tracking local per-region revisions and materialized region state.
   */
  applyClientRegionReplication({ checkpoints = [], patches = [] } = {}) {
    if (Array.isArray(checkpoints)) {
      for (let i = 0; i < checkpoints.length; i += 1) {
        const chk = checkpoints[i];
        if (!isPlainObject(chk) || !isPlainObject(chk.regionKey)) continue;
        const bucket = this._ensureRegionBucket(chk.regionKey);
        if (Number.isInteger(chk.revision) && chk.revision >= bucket.revision) {
          bucket.epoch = Number.isInteger(chk.epoch) ? chk.epoch : bucket.epoch;
          bucket.revision = chk.revision;
          bucket.lastCheckpointRevision = chk.revision;
          bucket.entities = isPlainObject(chk.snapshotData?.entities)
            ? deepClonePlain(chk.snapshotData.entities)
            : {};
          bucket.flags = isPlainObject(chk.snapshotData?.flags)
            ? deepClonePlain(chk.snapshotData.flags)
            : {};
          bucket.stateHash = isNonEmptyString(chk.stateHash)
            ? chk.stateHash
            : computeCanonicalStateHash({
                regionKey: bucket.key,
                epoch: bucket.epoch,
                revision: bucket.revision,
                entities: bucket.entities,
                flags: bucket.flags,
              });
          bucket.latestCheckpoint = deepClonePlain(chk);
        }
      }
    }

    const appliedPatches = [];
    if (Array.isArray(patches)) {
      for (let i = 0; i < patches.length; i += 1) {
        const patch = patches[i];
        if (!isPlainObject(patch)) continue;
        const bucket = this._ensureRegionBucket(patch);
        if (patch.toRevision <= bucket.revision) {
          continue;
        }
        const ops = Array.isArray(patch.operations) ? patch.operations : [];
        for (let j = 0; j < ops.length; j += 1) {
          const op = ops[j];
          if (!isPlainObject(op) || op.revision <= bucket.revision) continue;
          if (op.kind === 'plot.object.removed') {
            delete bucket.entities[op.entityId];
          } else if (op.kind === 'world.flag.set') {
            const flagKey = isNonEmptyString(op.payload?.flagId) ? op.payload.flagId : op.entityId;
            bucket.flags[flagKey] = op.payload?.value !== false;
          } else {
            bucket.entities[op.entityId] = {
              kind: op.kind,
              revision: op.revision,
              actorId: op.actorId || null,
              gameSeconds: Number(op.gameSeconds) || 0,
              payload: deepClonePlain(op.payload || {}),
            };
          }
          bucket.revision = op.revision;
        }
        bucket.revision = Math.max(bucket.revision, Number(patch.toRevision) || bucket.revision);
        bucket.stateHash = isNonEmptyString(patch.resultHash)
          ? patch.resultHash
          : computeCanonicalStateHash({
              regionKey: bucket.key,
              epoch: bucket.epoch,
              revision: bucket.revision,
              entities: bucket.entities,
              flags: bucket.flags,
            });
        appliedPatches.push(deepClonePlain(patch));
      }
    }

    return appliedPatches;
  }

  getClientKnownRevisionsMap() {
    const out = {};
    for (const [tok, bucket] of this._regions.entries()) {
      out[tok] = bucket.revision;
    }
    return out;
  }

  getRegionStateSnapshot(regionKeyInput) {
    const tok = formatRegionKey(regionKeyInput, this.worldId);
    const bucket = this._regions.get(tok);
    if (!bucket) return null;
    return deepClonePlain({
      key: bucket.key,
      epoch: bucket.epoch,
      revision: bucket.revision,
      stateHash: bucket.stateHash,
      lastCheckpointRevision: bucket.lastCheckpointRevision,
      entities: bucket.entities,
      flags: bucket.flags,
    });
  }

  exportRevisionIndex() {
    const entries = {};
    for (const [tok, bucket] of this._regions.entries()) {
      entries[tok] = {
        key: { ...bucket.key },
        epoch: bucket.epoch,
        revision: bucket.revision,
        stateHash: bucket.stateHash,
        lastCheckpointRevision: bucket.lastCheckpointRevision,
        updatedAtUtc: bucket.updatedAtUtc,
      };
    }
    return {
      schemaVersion: 1,
      worldId: this.worldId,
      entries,
    };
  }
}

export default RegionSubscriptionManager;
