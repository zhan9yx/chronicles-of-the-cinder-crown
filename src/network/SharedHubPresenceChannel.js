/**
 * @file src/network/SharedHubPresenceChannel.js
 * Deterministic L0 Shared Public Hub Presence Channel & Social Invite Coordinator
 * for Chronicles of the Cinder Crown (Wave 8 W8-B7-03).
 *
 * Implements the Shared L0 Public Lobby rule across all 5 canonical Fixed Core Hubs:
 *   - shared_hub:hub_grand_freeport
 *   - shared_hub:capital_morningstar_dawncrest
 *   - shared_hub:capital_emeraldbough_whitebirch
 *   - shared_hub:capital_copperanvil_ironvein
 *   - shared_hub:capital_ironthorn_frostgate
 *
 * Core guarantees:
 * 1. Auto-join public shard (`autoJoinPublicShard: true`) with zero invites required when
 *    entering any L0 Fixed Core Hub (`realmScope === 'shared_hub_public'`).
 * 2. Mandatory bidirectional presence replication across all online players (including
 *    total strangers) in the same L0 hub shard: `{ passportId, displayName, position, yaw,
 *    wardrobeAppearance, activeTitleId, activeTitleZh, activeMountId, exhibitInteractionState }`.
 * 3. Social & outer-world authorization actions inside L0 hubs (`sendPartyInvite`,
 *    `acceptPartyInvite`, `issueFriendPass`, `issueEstateGuestPass`, `revokeGuestAccess`,
 *    `interactWithHubExhibit`) with strict privacy redaction (zero raw seeds or hiddenFortune).
 * 4. Graceful offline / weak-network degradation to `offlineFallbackMode: 'local_solo_degraded'`
 *    with zero throws or hangs, and automatic presence re-announcement upon reconnect.
 */

import { computeDeterministicHash128 } from '../core/IdentityIds.js';
import {
  OUTER_WORLD_ACCESS_GRANTS,
  REALM_SCOPES,
  SHARED_PUBLIC_HUB_IDS,
  evaluatePeerVisibility,
  isSharedPublicHubId,
  issueOuterWorldAccessGrant,
  resolveZoneRealmPolicy,
  revokeOuterWorldAccessGrant,
} from '../core/RealmVisibilityPolicy.js';
import {
  RELIABILITY_CHANNELS,
  WIRE_MESSAGE_TYPES,
  computeFnv1a32Hex,
  roundDeterministic,
} from './WireProtocol.js';
import { sanitizeRegionOperationPayload } from './RegionSubscriptionManager.js';

export const CANONICAL_SHARED_HUB_SHARD_KEYS = Object.freeze(
  SHARED_PUBLIC_HUB_IDS.map((hubId) => `shared_hub:${hubId}`)
);

const FORBIDDEN_EXHIBIT_KEYS = new Set([
  'hiddenFortune',
  'hiddenFortuneVector',
  'omenSeedSalt',
  'pityAccumulator',
  'rareStreakDampener',
  'worldSeed',
  'rawSeed',
  'seed',
  'secretSeed',
  'privateStash',
  'privateWarehouse',
  'heirloomStash',
  'claimBox',
  'ownedPlotRefs',
]);

function isPlainObject(val) {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

function deepClonePlain(val) {
  if (val === null || val === undefined || typeof val !== 'object') return val;
  return JSON.parse(JSON.stringify(val));
}

function normalizePosition(pos, fallback = { x: 0, y: 0, z: 0 }) {
  if (!isPlainObject(pos)) {
    return {
      x: roundDeterministic(fallback.x ?? 0, 4),
      y: roundDeterministic(fallback.y ?? 0, 4),
      z: roundDeterministic(fallback.z ?? 0, 4),
    };
  }
  return {
    x: roundDeterministic(pos.x ?? fallback.x ?? 0, 4),
    y: roundDeterministic(pos.y ?? fallback.y ?? 0, 4),
    z: roundDeterministic(pos.z ?? fallback.z ?? 0, 4),
  };
}

function sanitizeWardrobeAppearance(rawAppearance) {
  if (!isPlainObject(rawAppearance)) {
    return {
      raceId: 'human',
      appearanceHash: 'default_hub_wardrobe',
      equippedGarmentIds: {},
      dyeChannelsBySlot: {},
    };
  }
  const baseScrub = sanitizeRegionOperationPayload(rawAppearance, 'hub.wardrobe').sanitized;
  delete baseScrub.hiddenFortune;
  delete baseScrub.worldSeed;
  delete baseScrub.rawSeed;
  delete baseScrub.claimBox;
  delete baseScrub.ownedPlotRefs;
  return {
    raceId: isNonEmptyString(baseScrub.raceId) ? baseScrub.raceId.trim() : 'human',
    ...(baseScrub.subraceId ? { subraceId: String(baseScrub.subraceId) } : {}),
    appearanceHash: isNonEmptyString(baseScrub.appearanceHash)
      ? baseScrub.appearanceHash.trim()
      : computeFnv1a32Hex(baseScrub),
    equippedGarmentIds: isPlainObject(baseScrub.equippedGarmentIds)
      ? deepClonePlain(baseScrub.equippedGarmentIds)
      : isPlainObject(baseScrub.equippedVisualIds)
        ? deepClonePlain(baseScrub.equippedVisualIds)
        : {},
    dyeChannelsBySlot: isPlainObject(baseScrub.dyeChannelsBySlot)
      ? deepClonePlain(baseScrub.dyeChannelsBySlot)
      : {},
  };
}

/**
 * Recursively scrubs an exhibit provenance inspection summary so raw world seeds,
 * omen salts, private stashes, and `@internal` hiddenFortune vectors never cross the wire.
 *
 * @param {unknown} summary
 * @returns {Readonly<Record<string, unknown>>}
 */
export function sanitizeExhibitProvenanceSummary(summary) {
  const scrub = (val) => {
    if (val === null || val === undefined || typeof val !== 'object') {
      return val;
    }
    if (Array.isArray(val)) {
      return val.map((item) => scrub(item));
    }
    const clean = {};
    for (const [k, v] of Object.entries(val)) {
      if (FORBIDDEN_EXHIBIT_KEYS.has(k)) {
        continue;
      }
      clean[k] = scrub(v);
    }
    return clean;
  };

  const base = isPlainObject(summary) ? scrub(summary) : {};
  const regionScrubbed = sanitizeRegionOperationPayload(base, 'hub.exhibit.inspect').sanitized;
  return Object.freeze(regionScrubbed);
}

/**
 * Resolves the canonical public shard key (`shared_hub:<canonicalHubId>`) for an L0 hub or zone input,
 * or returns `null` if the location belongs to `private_outer_world`.
 *
 * @param {string | object} hubOrZoneInput
 * @returns {string | null}
 */
export function resolveSharedHubShardKey(hubOrZoneInput) {
  if (typeof hubOrZoneInput === 'string') {
    const trimmed = hubOrZoneInput.trim();
    if (trimmed.startsWith('shared_hub:')) {
      const candidate = trimmed.slice('shared_hub:'.length);
      if (isSharedPublicHubId(candidate)) {
        const policy = resolveZoneRealmPolicy({ hubId: candidate, networkOnline: true });
        return policy.publicShardKey;
      }
    }
    if (!isSharedPublicHubId(trimmed)) {
      return null;
    }
    const policy = resolveZoneRealmPolicy({ hubId: trimmed, networkOnline: true });
    return policy.realmScope === REALM_SCOPES.SHARED_HUB_PUBLIC ? policy.publicShardKey : null;
  }

  if (isPlainObject(hubOrZoneInput)) {
    const policy = resolveZoneRealmPolicy({
      hubId: hubOrZoneInput.hubId ?? null,
      settlementId: hubOrZoneInput.settlementId ?? null,
      topologyLayer: hubOrZoneInput.topologyLayer ?? null,
      worldPos: hubOrZoneInput.worldPos ?? null,
      networkOnline: true,
    });
    return policy.realmScope === REALM_SCOPES.SHARED_HUB_PUBLIC ? policy.publicShardKey : null;
  }

  return null;
}

export class SharedHubPresenceChannel {
  /**
   * @param {object} [options]
   * @param {import('./TransportLayer.js').TransportLayer | null} [options.transport]
   * @param {string} [options.localPeerId]
   * @param {string} [options.localActorId]
   * @param {string | null} [options.passportId]
   * @param {object | null} [options.passport]
   * @param {string} [options.displayName]
   * @param {boolean} [options.networkOnline=true]
   * @param {import('./ClientReplicator3D.js').ClientReplicator3D | null} [options.replicator3D]
   * @param {(evictionEvent: object) => void} [options.onEvictFromOuterWorld]
   */
  constructor(options = {}) {
    this.transport = options.transport || null;
    this.localPeerId = isNonEmptyString(options.localPeerId)
      ? options.localPeerId.trim()
      : isNonEmptyString(this.transport?.localPeerId)
        ? this.transport.localPeerId.trim()
        : `peer_hub_${Math.random().toString(36).slice(2, 9)}`;
    this.localActorId = isNonEmptyString(options.localActorId)
      ? options.localActorId.trim()
      : `actor_${this.localPeerId}`;

    const passport = isPlainObject(options.passport) ? options.passport : null;
    this.localPassportId = isNonEmptyString(options.passportId)
      ? options.passportId.trim()
      : isNonEmptyString(passport?.passportId)
        ? passport.passportId.trim()
        : `pass_anon_${computeFnv1a32Hex(this.localPeerId)}`;
    this.displayName = isNonEmptyString(options.displayName)
      ? options.displayName.trim()
      : isNonEmptyString(passport?.identity?.name)
        ? passport.identity.name.trim()
        : this.localPeerId;

    this._replicator3D = options.replicator3D || null;
    this._boundHostSession = null;
    this._configuredNetworkOnline = options.networkOnline !== false;
    this._transportTimedOut = false;

    // Deterministic shard map pre-seeded with all 5 canonical L0 Shared Public Hubs
    /**
     * shardKey -> Map<passportId, PresenceRecord>
     * @type {Map<string, Map<string, object>>}
     */
    this._shards = new Map();
    for (const shardKey of CANONICAL_SHARED_HUB_SHARD_KEYS) {
      this._shards.set(shardKey, new Map());
    }

    /** @type {Map<string, string>} passportId -> peerId */
    this._peerIdByPassportId = new Map([[this.localPassportId, this.localPeerId]]);
    /** @type {Map<string, string>} peerId -> passportId */
    this._passportIdByPeerId = new Map([[this.localPeerId, this.localPassportId]]);

    this._currentZoneInput = null;
    this._activeZonePolicy = null;
    this._activeShardKey = null;

    this._localPresenceState = {
      passportId: this.localPassportId,
      peerId: this.localPeerId,
      actorId: this.localActorId,
      displayName: this.displayName,
      position: normalizePosition(options.initialPosition),
      yaw: roundDeterministic(options.initialYaw ?? 0, 4),
      wardrobeAppearance: sanitizeWardrobeAppearance(
        options.wardrobeAppearance || {
          raceId: passport?.identity?.raceId || 'human',
          subraceId: passport?.identity?.subraceId || null,
          equippedGarmentIds: passport?.possessions?.equippedBySlot || {},
          dyeChannelsBySlot: passport?.possessions?.wardrobe?.dyeChannelsBySlot || {},
        }
      ),
      activeTitleId:
        options.activeTitleId ?? passport?.possessions?.activeTitleId ?? null,
      activeTitleZh: isNonEmptyString(options.activeTitleZh)
        ? options.activeTitleZh.trim()
        : null,
      activeMountId:
        options.activeMountId ??
        (Array.isArray(passport?.possessions?.mounts) && passport.possessions.mounts[0]?.mountId
          ? passport.possessions.mounts[0].mountId
          : null),
      exhibitInteractionState: null,
      updatedAtMs: Date.now(),
    };

    // Social invites, active party roster & outer-world access grants
    /** @type {ReadonlyArray<object>} */
    this._accessGrants = Object.freeze([]);
    /** @type {Map<string, object>} inviteId -> inviteRecord */
    this._partyInvitesById = new Map();
    /** @type {Set<string>} */
    this._partyMemberPassportIds = new Set([this.localPassportId]);
    this._partyLeaderPassportId = this.localPassportId;

    this._presenceListeners = new Set();
    this._exhibitListeners = new Set();
    this._socialListeners = new Set();
    this._evictionListeners = new Set();
    if (typeof options.onEvictFromOuterWorld === 'function') {
      this._evictionListeners.add(options.onEvictFromOuterWorld);
    }

    this._disposed = false;
    this._unsubTransportMsg = null;
    this._unsubTransportState = null;
    this._unsubTransportReconnect = null;

    if (this.transport) {
      this._bindTransport(this.transport);
    }
  }

  _bindTransport(transport) {
    this._unsubTransportMsg?.();
    this._unsubTransportState?.();
    this._unsubTransportReconnect?.();

    if (typeof transport.onMessage === 'function') {
      this._unsubTransportMsg = transport.onMessage((pkt) => this._handleTransportPacket(pkt));
    }
    if (typeof transport.onStateChange === 'function') {
      this._unsubTransportState = transport.onStateChange((nextState) => {
        if (this._disposed) return;
        if (
          nextState === 'DISCONNECTED' ||
          nextState === 'RECONNECTING' ||
          nextState === 'FAILED'
        ) {
          this._refreshOfflineDegradationState(false);
        } else if (
          (nextState === 'HANDSHAKING' || nextState === 'CONNECTED') &&
          this._configuredNetworkOnline &&
          !this._transportTimedOut &&
          isNonEmptyString(transport.sessionToken)
        ) {
          this._recoverFromOfflineDegradation();
        }
      });
    }
    if (typeof transport.onTransportReconnected === 'function') {
      this._unsubTransportReconnect = transport.onTransportReconnected(() => {
        if (this._disposed) return;
        this._transportTimedOut = false;
        if (
          transport.state === 'RECONNECTING' &&
          !this._boundHostSession?.roomId &&
          typeof transport.notifySessionPhase === 'function'
        ) {
          transport.notifySessionPhase('HANDSHAKING', 'handshaking');
        }
        if (this._configuredNetworkOnline) {
          this._recoverFromOfflineDegradation();
        }
      });
    }
  }

  /**
   * Invoked once TransportLayer finishes Challenge-Response authentication (`connect()` resolved)
   * so any player who entered an L0 Shared Public Hub while offline automatically joins the live shard.
   */
  notifyTransportConnected() {
    if (this._disposed) return;
    this._transportTimedOut = false;
    if (this._configuredNetworkOnline) {
      this._recoverFromOfflineDegradation();
    }
  }

  attachReplicator3D(replicator) {
    this._replicator3D = replicator || null;
    this._syncVisiblePeersToReplicator();
  }

  bindHostSession(hostSession) {
    this._boundHostSession = hostSession || null;
  }

  get activeZonePolicy() {
    return this._activeZonePolicy;
  }

  get activeShardKey() {
    return this._activeShardKey;
  }

  get offlineFallbackMode() {
    return this._activeZonePolicy?.offlineFallbackMode || (this.isEffectivelyOnline ? 'none' : 'local_solo_degraded');
  }

  get isEffectivelyOnline() {
    if (!this._configuredNetworkOnline || this._transportTimedOut) {
      return false;
    }
    if (!this.transport) {
      return this._configuredNetworkOnline;
    }
    const st = this.transport.state;
    return st === 'HANDSHAKING' || st === 'SYNCING' || st === 'CONNECTED';
  }

  getAccessGrants() {
    return this._accessGrants;
  }

  getPartyMemberPassportIds() {
    return Object.freeze(Array.from(this._partyMemberPassportIds));
  }

  getPartyLeaderPassportId() {
    return this._partyLeaderPassportId;
  }

  getPartyInvite(inviteId) {
    return this._partyInvitesById.get(inviteId) || null;
  }

  onPresenceChanged(listener) {
    if (typeof listener !== 'function') return () => {};
    this._presenceListeners.add(listener);
    return () => this._presenceListeners.delete(listener);
  }

  onExhibitInteraction(listener) {
    if (typeof listener !== 'function') return () => {};
    this._exhibitListeners.add(listener);
    return () => this._exhibitListeners.delete(listener);
  }

  onSocialAction(listener) {
    if (typeof listener !== 'function') return () => {};
    this._socialListeners.add(listener);
    return () => this._socialListeners.delete(listener);
  }

  onOuterWorldEviction(listener) {
    if (typeof listener !== 'function') return () => {};
    this._evictionListeners.add(listener);
    return () => this._evictionListeners.delete(listener);
  }

  _isTransportSendReady() {
    if (!this.transport || this._disposed || !this.isEffectivelyOnline) {
      return false;
    }
    const st = this.transport.state;
    return st === 'HANDSHAKING' || st === 'SYNCING' || st === 'CONNECTED';
  }

  _ensureShardMap(shardKey) {
    let map = this._shards.get(shardKey);
    if (!map) {
      map = new Map();
      this._shards.set(shardKey, map);
    }
    return map;
  }

  _buildLocalPresencePayload() {
    return Object.freeze({
      passportId: this.localPassportId,
      peerId: this.localPeerId,
      actorId: this.localActorId,
      displayName: this._localPresenceState.displayName,
      hubId: this._activeZonePolicy?.canonicalHubId || null,
      publicShardKey: this._activeShardKey,
      position: { ...this._localPresenceState.position },
      yaw: this._localPresenceState.yaw,
      wardrobeAppearance: deepClonePlain(this._localPresenceState.wardrobeAppearance),
      activeTitleId: this._localPresenceState.activeTitleId,
      activeTitleZh: this._localPresenceState.activeTitleZh,
      activeMountId: this._localPresenceState.activeMountId,
      exhibitInteractionState: deepClonePlain(this._localPresenceState.exhibitInteractionState),
      updatedAtMs: this._localPresenceState.updatedAtMs,
    });
  }

  _sanitizeIncomingPresenceRecord(raw = {}, expectedShardKey = null) {
    const passportId = isNonEmptyString(raw.passportId) ? raw.passportId.trim() : null;
    if (!passportId) return null;
    const peerId = isNonEmptyString(raw.peerId) ? raw.peerId.trim() : `peer_${passportId}`;
    const publicShardKey = isNonEmptyString(raw.publicShardKey)
      ? raw.publicShardKey.trim()
      : expectedShardKey;
    if (!publicShardKey) return null;

    let exhibitState = null;
    if (isPlainObject(raw.exhibitInteractionState) && isNonEmptyString(raw.exhibitInteractionState.exhibitSocketId)) {
      exhibitState = Object.freeze({
        hubId: isNonEmptyString(raw.exhibitInteractionState.hubId)
          ? raw.exhibitInteractionState.hubId.trim()
          : null,
        exhibitSocketId: raw.exhibitInteractionState.exhibitSocketId.trim(),
        provenanceSummary: sanitizeExhibitProvenanceSummary(
          raw.exhibitInteractionState.provenanceSummary || {}
        ),
        inspectedAtMs: Number.isFinite(Number(raw.exhibitInteractionState.inspectedAtMs))
          ? Number(raw.exhibitInteractionState.inspectedAtMs)
          : Date.now(),
      });
    }

    return Object.freeze({
      passportId,
      peerId,
      actorId: isNonEmptyString(raw.actorId) ? raw.actorId.trim() : `actor_${peerId}`,
      displayName: isNonEmptyString(raw.displayName) ? raw.displayName.trim() : passportId,
      hubId: isNonEmptyString(raw.hubId) ? raw.hubId.trim() : null,
      publicShardKey,
      position: normalizePosition(raw.position),
      yaw: roundDeterministic(raw.yaw ?? 0, 4),
      wardrobeAppearance: sanitizeWardrobeAppearance(raw.wardrobeAppearance),
      activeTitleId: isNonEmptyString(raw.activeTitleId) ? raw.activeTitleId.trim() : null,
      activeTitleZh: isNonEmptyString(raw.activeTitleZh) ? raw.activeTitleZh.trim() : null,
      activeMountId: isNonEmptyString(raw.activeMountId) ? raw.activeMountId.trim() : null,
      exhibitInteractionState: exhibitState,
      updatedAtMs: Number.isFinite(Number(raw.updatedAtMs)) ? Number(raw.updatedAtMs) : Date.now(),
    });
  }

  /**
   * Evaluates zone policy via `resolveZoneRealmPolicy` and automatically joins the corresponding
   * L0 Shared Public Hub shard (`autoJoinPublicShard: true`, zero invite required), or leaves
   * the public shard when transitioning into `private_outer_world`.
   *
   * Never throws or hangs when offline (`networkOnline: false` -> `local_solo_degraded`).
   *
   * @param {object} [zoneParams]
   * @param {string | null} [zoneParams.hubId]
   * @param {string | null} [zoneParams.settlementId]
   * @param {string | null} [zoneParams.topologyLayer]
   * @param {{ x: number, y?: number, z: number } | null} [zoneParams.worldPos]
   * @param {boolean} [zoneParams.networkOnline]
   * @param {object} [zoneParams.presence]
   */
  enterZone(zoneParams = {}) {
    if (this._disposed) {
      return {
        joinedPublicShard: false,
        zonePolicy: resolveZoneRealmPolicy({ networkOnline: false }),
        publicShardKey: null,
        offlineFallbackMode: 'local_solo_degraded',
      };
    }

    const input = isPlainObject(zoneParams) ? zoneParams : {};
    if (input.networkOnline !== undefined) {
      this._configuredNetworkOnline = Boolean(input.networkOnline);
      if (this._configuredNetworkOnline) {
        this._transportTimedOut = false;
      }
    }

    if (isPlainObject(input.presence)) {
      this._applyLocalPresencePatchFields(input.presence);
    } else if (isPlainObject(input.worldPos)) {
      this._applyLocalPresencePatchFields({ position: input.worldPos });
    }

    const effectiveOnline = this.isEffectivelyOnline;
    this._currentZoneInput = {
      hubId: input.hubId ?? null,
      settlementId: input.settlementId ?? null,
      topologyLayer: input.topologyLayer ?? null,
      worldPos: input.worldPos ?? this._localPresenceState.position,
    };

    const policy = resolveZoneRealmPolicy({
      ...this._currentZoneInput,
      networkOnline: effectiveOnline,
    });

    const previousShardKey = this._activeShardKey;
    this._activeZonePolicy = policy;

    if (policy.realmScope !== REALM_SCOPES.SHARED_HUB_PUBLIC) {
      if (previousShardKey) {
        this._leaveShardInternal(previousShardKey, 'transition_to_private_outer_world');
      }
      this._activeShardKey = null;
      this._syncVisiblePeersToReplicator();
      this._emitPresenceUpdate();
      return Object.freeze({
        joinedPublicShard: false,
        zonePolicy: policy,
        publicShardKey: null,
        offlineFallbackMode: policy.offlineFallbackMode,
      });
    }

    // L0 Fixed Core Hub: autoJoinPublicShard === true, zero invite required!
    const nextShardKey = policy.publicShardKey;
    if (previousShardKey && previousShardKey !== nextShardKey) {
      this._leaveShardInternal(previousShardKey, 'switch_shared_hub_shard');
    }

    this._activeShardKey = nextShardKey;
    this._localPresenceState.updatedAtMs = Date.now();
    const shardMap = this._ensureShardMap(nextShardKey);
    const localRecord = this._buildLocalPresencePayload();
    shardMap.set(this.localPassportId, localRecord);

    if (effectiveOnline && this._isTransportSendReady()) {
      this._broadcastPresenceJoin(nextShardKey, localRecord);
    }

    this._syncVisiblePeersToReplicator();
    this._emitPresenceUpdate();

    return Object.freeze({
      joinedPublicShard: true,
      autoJoinPublicShard: policy.autoJoinPublicShard,
      requiresExplicitInvite: false,
      zonePolicy: policy,
      publicShardKey: nextShardKey,
      offlineFallbackMode: policy.offlineFallbackMode,
    });
  }

  /**
   * Convenience helper to enter an L0 Shared Public Hub by canonical ID or legacy alias.
   */
  enterHub(hubIdOrParams, presenceOverrides = {}) {
    if (typeof hubIdOrParams === 'string') {
      return this.enterZone({
        hubId: hubIdOrParams,
        topologyLayer: 'L0_fixed_core',
        worldPos: presenceOverrides.position,
        networkOnline:
          presenceOverrides.networkOnline !== undefined
            ? Boolean(presenceOverrides.networkOnline)
            : undefined,
        presence: presenceOverrides,
      });
    }
    return this.enterZone({
      ...(isPlainObject(hubIdOrParams) ? hubIdOrParams : {}),
      presence: {
        ...(isPlainObject(hubIdOrParams?.presence) ? hubIdOrParams.presence : {}),
        ...(isPlainObject(presenceOverrides) ? presenceOverrides : {}),
      },
    });
  }

  leaveCurrentShard(reason = 'leave_hub') {
    if (!this._activeShardKey) return false;
    const prevShard = this._activeShardKey;
    this._leaveShardInternal(prevShard, reason);
    this._activeShardKey = null;
    this._syncVisiblePeersToReplicator();
    this._emitPresenceUpdate();
    return true;
  }

  _leaveShardInternal(shardKey, reason = 'leave_hub') {
    const shardMap = this._shards.get(shardKey);
    if (shardMap) {
      shardMap.delete(this.localPassportId);
    }
    if (this._isTransportSendReady()) {
      try {
        this.transport.send(
          {
            wireType: WIRE_MESSAGE_TYPES.SHARED_HUB_PRESENCE_LEAVE,
            channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
            targetPeerId: '*',
            publicShardKey: shardKey,
            passportId: this.localPassportId,
            peerId: this.localPeerId,
            reason: String(reason || 'leave_hub'),
          },
          {
            channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
            targetPeerId: '*',
            coalesce: false,
          }
        );
      } catch (_err) {
        // Never throw on transport errors during hub transition
      }
    }
  }

  _applyLocalPresencePatchFields(patch = {}) {
    if (!isPlainObject(patch)) return;
    if (isNonEmptyString(patch.displayName)) {
      this._localPresenceState.displayName = patch.displayName.trim();
    }
    if (isPlainObject(patch.position)) {
      this._localPresenceState.position = normalizePosition(
        patch.position,
        this._localPresenceState.position
      );
    }
    if (patch.yaw !== undefined && Number.isFinite(Number(patch.yaw))) {
      this._localPresenceState.yaw = roundDeterministic(Number(patch.yaw), 4);
    }
    if (isPlainObject(patch.wardrobeAppearance)) {
      this._localPresenceState.wardrobeAppearance = sanitizeWardrobeAppearance(
        patch.wardrobeAppearance
      );
    }
    if (patch.activeTitleId !== undefined) {
      this._localPresenceState.activeTitleId = isNonEmptyString(patch.activeTitleId)
        ? patch.activeTitleId.trim()
        : null;
    }
    if (patch.activeTitleZh !== undefined) {
      this._localPresenceState.activeTitleZh = isNonEmptyString(patch.activeTitleZh)
        ? patch.activeTitleZh.trim()
        : null;
    }
    if (patch.activeMountId !== undefined) {
      this._localPresenceState.activeMountId = isNonEmptyString(patch.activeMountId)
        ? patch.activeMountId.trim()
        : null;
    }
    if (patch.exhibitInteractionState !== undefined) {
      if (patch.exhibitInteractionState === null) {
        this._localPresenceState.exhibitInteractionState = null;
      } else if (isPlainObject(patch.exhibitInteractionState)) {
        this._localPresenceState.exhibitInteractionState = Object.freeze({
          hubId:
            patch.exhibitInteractionState.hubId ||
            this._activeZonePolicy?.canonicalHubId ||
            null,
          exhibitSocketId: String(patch.exhibitInteractionState.exhibitSocketId || ''),
          provenanceSummary: sanitizeExhibitProvenanceSummary(
            patch.exhibitInteractionState.provenanceSummary || {}
          ),
          inspectedAtMs: Number.isFinite(Number(patch.exhibitInteractionState.inspectedAtMs))
            ? Number(patch.exhibitInteractionState.inspectedAtMs)
            : Date.now(),
        });
      }
    }
    this._localPresenceState.updatedAtMs = Date.now();
  }

  /**
   * Updates local player's position, yaw, wardrobeAppearance, activeTitleId, activeTitleZh,
   * activeMountId, or exhibitInteractionState inside the L0 hub.
   * Safe in `local_solo_degraded` offline mode (zero throws, zero hangs) and broadcasts
   * immediately when online.
   */
  updateLocalPresence(patch = {}) {
    if (this._disposed) return null;
    this._applyLocalPresencePatchFields(patch);
    if (this._currentZoneInput && isPlainObject(patch.position)) {
      this._currentZoneInput.worldPos = { ...this._localPresenceState.position };
    }

    const record = this._buildLocalPresencePayload();
    if (this._activeShardKey) {
      const shardMap = this._ensureShardMap(this._activeShardKey);
      shardMap.set(this.localPassportId, record);

      if (this._isTransportSendReady()) {
        try {
          this.transport.send(
            {
              wireType: WIRE_MESSAGE_TYPES.SHARED_HUB_PRESENCE_STATE,
              channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
              targetPeerId: '*',
              publicShardKey: this._activeShardKey,
              presence: record,
            },
            {
              channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
              targetPeerId: '*',
              coalesce: false,
            }
          );
        } catch (_err) {
          this._refreshOfflineDegradationState(false);
        }
      }
    }

    this._emitPresenceUpdate();
    return record;
  }

  _broadcastPresenceJoin(shardKey, localRecord) {
    if (!this._isTransportSendReady()) return;
    try {
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.SHARED_HUB_PRESENCE_JOIN,
          channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
          targetPeerId: '*',
          publicShardKey: shardKey,
          requestPeerSync: true,
          presence: localRecord,
        },
        {
          channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
          targetPeerId: '*',
          coalesce: false,
        }
      );
    } catch (_err) {
      this._refreshOfflineDegradationState(false);
    }
  }

  /**
   * Transitions network connectivity flag (`networkOnline: false` -> `local_solo_degraded`)
   * or simulates weak-network timeout degradation, automatically re-announcing presence on recovery.
   */
  setNetworkOnline(networkOnline) {
    this._configuredNetworkOnline = Boolean(networkOnline);
    if (this._configuredNetworkOnline) {
      this._transportTimedOut = false;
      this._recoverFromOfflineDegradation();
    } else {
      this._refreshOfflineDegradationState(false);
    }
    return this._activeZonePolicy;
  }

  /**
   * Cleanly degrades to `local_solo_degraded` on transport timeout without throwing or hanging.
   */
  handleTransportTimeout() {
    this._transportTimedOut = true;
    this._refreshOfflineDegradationState(false);
    return this._activeZonePolicy;
  }

  _refreshOfflineDegradationState(isNowOnline) {
    if (!this._currentZoneInput) return;
    this._activeZonePolicy = resolveZoneRealmPolicy({
      ...this._currentZoneInput,
      networkOnline: Boolean(isNowOnline),
    });
    this._syncVisiblePeersToReplicator();
    this._emitPresenceUpdate();
  }

  _recoverFromOfflineDegradation() {
    if (!this._currentZoneInput) return;
    const online = this.isEffectivelyOnline;
    this._activeZonePolicy = resolveZoneRealmPolicy({
      ...this._currentZoneInput,
      networkOnline: online,
    });
    if (
      online &&
      this._activeZonePolicy.realmScope === REALM_SCOPES.SHARED_HUB_PUBLIC &&
      this._activeShardKey
    ) {
      const localRecord = this._buildLocalPresencePayload();
      this._ensureShardMap(this._activeShardKey).set(this.localPassportId, localRecord);
      this._broadcastPresenceJoin(this._activeShardKey, localRecord);
    }
    this._syncVisiblePeersToReplicator();
    this._emitPresenceUpdate();
  }

  /**
   * Returns all currently visible online peers in the local player's active L0 Shared Public Hub shard,
   * strictly evaluated through `evaluatePeerVisibility` (`RealmVisibilityPolicy.js`).
   *
   * @param {{ includeSelf?: boolean }} [options]
   * @returns {ReadonlyArray<Readonly<object>>}
   */
  getVisibleHubPeers(options = {}) {
    if (!this._activeZonePolicy || !this._activeShardKey) {
      return Object.freeze([]);
    }
    if (this._activeZonePolicy.realmScope !== REALM_SCOPES.SHARED_HUB_PUBLIC) {
      return Object.freeze([]);
    }

    const includeSelf = Boolean(options.includeSelf);
    const shardMap = this._shards.get(this._activeShardKey);
    if (!shardMap) return Object.freeze([]);

    const peerZonePolicy = resolveZoneRealmPolicy({
      hubId: this._activeZonePolicy.canonicalHubId,
      topologyLayer: 'L0_fixed_core',
      networkOnline: true,
    });

    const visible = [];
    for (const [targetPassportId, record] of shardMap.entries()) {
      if (!includeSelf && targetPassportId === this.localPassportId) {
        continue;
      }
      const targetPolicy =
        targetPassportId === this.localPassportId ? this._activeZonePolicy : peerZonePolicy;
      const vis = evaluatePeerVisibility({
        viewerPassportId: this.localPassportId,
        targetPassportId,
        viewerZonePolicy: this._activeZonePolicy,
        targetZonePolicy: targetPolicy,
        accessGrants: this._accessGrants,
        partyMemberPassportIds: this._partyMemberPassportIds,
      });
      if (vis.visible) {
        visible.push(record);
      }
    }

    visible.sort((a, b) => a.passportId.localeCompare(b.passportId));
    return Object.freeze(visible);
  }

  getLocalPresence() {
    return this._buildLocalPresencePayload();
  }

  _syncVisiblePeersToReplicator() {
    if (!this._replicator3D || typeof this._replicator3D.applySharedHubPresenceList !== 'function') {
      return;
    }
    const visibleRemotes = this.getVisibleHubPeers({ includeSelf: false });
    this._replicator3D.applySharedHubPresenceList(visibleRemotes);
  }

  _emitPresenceUpdate() {
    const visible = this.getVisibleHubPeers({ includeSelf: true });
    for (const fn of this._presenceListeners) {
      fn({
        publicShardKey: this._activeShardKey,
        zonePolicy: this._activeZonePolicy,
        offlineFallbackMode: this.offlineFallbackMode,
        peers: visible,
      });
    }
  }

  /* ==========================================================================
   * Social & Invite Actions inside Shared L0 Hubs
   * ======================================================================== */

  _sendSocialPacket(payload, targetPassportId = null) {
    if (!this._isTransportSendReady()) return;
    const knownPeerId = targetPassportId ? this._peerIdByPassportId.get(targetPassportId) : null;
    try {
      if (knownPeerId && knownPeerId !== this.localPeerId) {
        this.transport.send(
          {
            ...payload,
            targetPeerId: knownPeerId,
          },
          {
            channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
            targetPeerId: knownPeerId,
          }
        );
      } else {
        this.transport.send(
          {
            ...payload,
            targetPeerId: '*',
          },
          {
            channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
            targetPeerId: '*',
            coalesce: false,
          }
        );
      }
    } catch (_err) {
      // Degrade smoothly if socket closed mid-send
    }
  }

  _upsertGrantInternal(grant) {
    if (!isPlainObject(grant) || !isNonEmptyString(grant.grantId)) return;
    const filtered = this._accessGrants.filter((g) => g.grantId !== grant.grantId);
    filtered.push(Object.freeze({ ...grant }));
    this._accessGrants = Object.freeze(filtered);
    this._boundHostSession?._syncAuthorizationFromHubChannel?.({
      accessGrants: this._accessGrants,
      partyMemberPassportIds: this._partyMemberPassportIds,
      partyLeaderPassportId: this._partyLeaderPassportId,
    });
  }

  /**
   * Sends a party invite in the L0 hub and issues a canonical `party_invite` outer-world access grant.
   *
   * @param {object} params
   * @param {string} params.fromPassportId
   * @param {string} params.toPassportId
   * @param {string} params.worldId
   * @param {number | null} [params.expiresAtMs]
   * @param {number} [params.issuedAtMs]
   * @param {string} [params.inviteId]
   */
  sendPartyInvite(params = {}) {
    const fromPassportId = isNonEmptyString(params.fromPassportId)
      ? params.fromPassportId.trim()
      : this.localPassportId;
    const toPassportId = String(params.toPassportId || '').trim();
    const worldId = String(params.worldId || '').trim();

    const grant = issueOuterWorldAccessGrant({
      worldId,
      ownerPassportId: fromPassportId,
      guestPassportId: toPassportId,
      grantKind: OUTER_WORLD_ACCESS_GRANTS.PARTY_INVITE,
      issuedAtMs: params.issuedAtMs,
      expiresAtMs: params.expiresAtMs ?? null,
    });

    const inviteId = isNonEmptyString(params.inviteId)
      ? params.inviteId.trim()
      : `inv_${computeDeterministicHash128(`${grant.grantId}:${fromPassportId}:${toPassportId}`).slice(0, 16)}`;

    const invite = Object.freeze({
      inviteId,
      grantId: grant.grantId,
      grant,
      fromPassportId,
      toPassportId,
      worldId,
      issuedAtMs: grant.issuedAtMs,
      expiresAtMs: grant.expiresAtMs,
      status: 'pending',
    });

    this._partyInvitesById.set(inviteId, invite);
    this._upsertGrantInternal(grant);

    this._sendSocialPacket(
      {
        wireType: WIRE_MESSAGE_TYPES.SHARED_HUB_SOCIAL_ACTION,
        socialKind: 'party_invite_sent',
        invite,
        grant,
      },
      toPassportId
    );

    return invite;
  }

  /**
   * Accepts a received party invite and adds `guestPassportId` (plus party leader) to the active party roster.
   *
   * @param {object} params
   * @param {string} params.inviteId
   * @param {string} params.guestPassportId
   */
  acceptPartyInvite(params = {}) {
    const lookupId = String(params.inviteId || '').trim();
    const guestPassportId = isNonEmptyString(params.guestPassportId)
      ? params.guestPassportId.trim()
      : this.localPassportId;

    let existing = this._partyInvitesById.get(lookupId) || null;
    if (!existing) {
      for (const candidate of this._partyInvitesById.values()) {
        if (candidate.grantId === lookupId) {
          existing = candidate;
          break;
        }
      }
    }
    if (!existing) {
      throw new Error(`Party invite "${lookupId}" was not found`);
    }
    if (existing.toPassportId !== guestPassportId) {
      throw new Error(
        `Party invite "${existing.inviteId}" belongs to "${existing.toPassportId}", not "${guestPassportId}"`
      );
    }

    const acceptedInvite = Object.freeze({
      ...existing,
      status: 'accepted',
      acceptedAtMs: Date.now(),
    });
    this._partyInvitesById.set(existing.inviteId, acceptedInvite);

    this._partyLeaderPassportId = existing.fromPassportId;
    this._partyMemberPassportIds.add(existing.fromPassportId);
    this._partyMemberPassportIds.add(guestPassportId);

    this._boundHostSession?._syncAuthorizationFromHubChannel?.({
      accessGrants: this._accessGrants,
      partyMemberPassportIds: this._partyMemberPassportIds,
      partyLeaderPassportId: this._partyLeaderPassportId,
    });

    // Broadcast party roster update so leader and all party peers synchronize active party roster
    this._sendSocialPacket(
      {
        wireType: WIRE_MESSAGE_TYPES.SHARED_HUB_SOCIAL_ACTION,
        socialKind: 'party_invite_accepted',
        inviteId: existing.inviteId,
        leaderPassportId: existing.fromPassportId,
        guestPassportId,
        worldId: existing.worldId,
        partyMemberPassportIds: Array.from(this._partyMemberPassportIds),
      },
      null
    );

    return Object.freeze({
      ok: true,
      inviteId: existing.inviteId,
      grantId: existing.grantId,
      worldId: existing.worldId,
      partyLeaderPassportId: this._partyLeaderPassportId,
      partyMemberPassportIds: Object.freeze(Array.from(this._partyMemberPassportIds)),
    });
  }

  /**
   * Issues a `friend_pass` outer-world access grant in the L0 hub.
   *
   * @param {object} params
   * @param {string} params.ownerPassportId
   * @param {string} params.guestPassportId
   * @param {string} params.worldId
   * @param {number | null} [params.expiresAtMs]
   * @param {number} [params.issuedAtMs]
   * @param {string} [params.grantId]
   */
  issueFriendPass(params = {}) {
    const ownerPassportId = isNonEmptyString(params.ownerPassportId)
      ? params.ownerPassportId.trim()
      : this.localPassportId;
    const grant = issueOuterWorldAccessGrant({
      worldId: params.worldId,
      ownerPassportId,
      guestPassportId: params.guestPassportId,
      grantKind: OUTER_WORLD_ACCESS_GRANTS.FRIEND_PASS,
      issuedAtMs: params.issuedAtMs,
      expiresAtMs: params.expiresAtMs ?? null,
      grantId: params.grantId,
    });
    this._upsertGrantInternal(grant);
    this._sendSocialPacket(
      {
        wireType: WIRE_MESSAGE_TYPES.OUTER_WORLD_ACCESS_GRANT_SYNC,
        grant,
      },
      grant.guestPassportId
    );
    return grant;
  }

  /**
   * Issues an `estate_guest_pass` outer-world access grant in the L0 hub.
   *
   * @param {object} params
   * @param {string} params.ownerPassportId
   * @param {string} params.guestPassportId
   * @param {string} params.worldId
   * @param {number | null} [params.expiresAtMs]
   * @param {number} [params.issuedAtMs]
   * @param {string} [params.grantId]
   */
  issueEstateGuestPass(params = {}) {
    const ownerPassportId = isNonEmptyString(params.ownerPassportId)
      ? params.ownerPassportId.trim()
      : this.localPassportId;
    const grant = issueOuterWorldAccessGrant({
      worldId: params.worldId,
      ownerPassportId,
      guestPassportId: params.guestPassportId,
      grantKind: OUTER_WORLD_ACCESS_GRANTS.ESTATE_GUEST_PASS,
      issuedAtMs: params.issuedAtMs,
      expiresAtMs: params.expiresAtMs ?? null,
      grantId: params.grantId,
    });
    this._upsertGrantInternal(grant);
    this._sendSocialPacket(
      {
        wireType: WIRE_MESSAGE_TYPES.OUTER_WORLD_ACCESS_GRANT_SYNC,
        grant,
      },
      grant.guestPassportId
    );
    return grant;
  }

  /**
   * Immutably revokes matching guest access grant(s) via `revokeOuterWorldAccessGrant`
   * and triggers immediate outer-world eviction callbacks.
   *
   * @param {object} params
   * @param {string} [params.ownerPassportId]
   * @param {string} [params.guestPassportId]
   * @param {string} [params.grantId]
   * @param {string} [params.worldId]
   * @param {number} [params.revokedAtMs]
   */
  revokeGuestAccess(params = {}) {
    const ownerPassportId = isNonEmptyString(params.ownerPassportId)
      ? params.ownerPassportId.trim()
      : this.localPassportId;
    const targetGrantId = isNonEmptyString(params.grantId) ? params.grantId.trim() : undefined;
    let targetGuestId = isNonEmptyString(params.guestPassportId)
      ? params.guestPassportId.trim()
      : undefined;
    const targetWorldId = isNonEmptyString(params.worldId) ? params.worldId.trim() : undefined;

    if (!targetGuestId && targetGrantId) {
      const matchedGrant = this._accessGrants.find((g) => g.grantId === targetGrantId);
      if (matchedGrant) {
        targetGuestId = matchedGrant.guestPassportId;
      }
    }

    const prevRevokedIds = new Set(
      this._accessGrants.filter((g) => g.revoked).map((g) => g.grantId)
    );
    const nextGrants = revokeOuterWorldAccessGrant(this._accessGrants, {
      grantId: targetGrantId,
      guestPassportId: targetGuestId,
      worldId: targetWorldId,
      revokedAtMs: params.revokedAtMs,
    });
    this._accessGrants = nextGrants;

    const newlyRevokedGrants = nextGrants.filter(
      (g) => g.revoked && !prevRevokedIds.has(g.grantId)
    );

    if (targetGuestId) {
      const revokedPartyGrant = newlyRevokedGrants.some(
        (g) => g.grantKind === OUTER_WORLD_ACCESS_GRANTS.PARTY_INVITE
      );
      if (!targetGrantId || revokedPartyGrant) {
        this._partyMemberPassportIds.delete(targetGuestId);
      }
    }

    const evictionEvent = Object.freeze({
      ownerPassportId,
      guestPassportId: targetGuestId || null,
      grantId: targetGrantId || null,
      worldId: targetWorldId || newlyRevokedGrants[0]?.worldId || null,
      revokedGrantIds: Object.freeze(newlyRevokedGrants.map((g) => g.grantId)),
      revokedAtMs: params.revokedAtMs ?? Date.now(),
      evictToHubId: 'hub_grand_freeport',
    });

    if (
      this._boundHostSession &&
      typeof this._boundHostSession.revokeOuterWorldAccess === 'function' &&
      !params._fromHostSession
    ) {
      this._boundHostSession.revokeOuterWorldAccess({
        ownerPassportId,
        guestPassportId: targetGuestId,
        grantId: targetGrantId,
        worldId: evictionEvent.worldId,
        revokedAtMs: evictionEvent.revokedAtMs,
        _fromHubChannel: true,
      });
    } else if (this._boundHostSession) {
      this._boundHostSession._syncAuthorizationFromHubChannel?.({
        accessGrants: this._accessGrants,
        partyMemberPassportIds: this._partyMemberPassportIds,
        partyLeaderPassportId: this._partyLeaderPassportId,
      });
    }

    for (const fn of this._evictionListeners) {
      fn(evictionEvent);
    }

    this._sendSocialPacket(
      {
        wireType: WIRE_MESSAGE_TYPES.SHARED_HUB_SOCIAL_ACTION,
        socialKind: 'guest_access_revoked',
        evictionEvent,
      },
      targetGuestId || null
    );

    return Object.freeze({
      ok: true,
      ...evictionEvent,
      accessGrants: this._accessGrants,
    });
  }

  /**
   * Broadcasts an exhibit showcase inspection inside the shared L0 hub while strictly
   * scrubbing any raw seeds, private stashes, or `@internal` hiddenFortune fields.
   *
   * @param {object} params
   * @param {string} [params.passportId]
   * @param {string} [params.hubId]
   * @param {string} params.exhibitSocketId
   * @param {object} [params.provenanceSummary]
   */
  interactWithHubExhibit(params = {}) {
    const passportId = isNonEmptyString(params.passportId)
      ? params.passportId.trim()
      : this.localPassportId;
    const exhibitSocketId = String(params.exhibitSocketId || '').trim();
    if (!exhibitSocketId) {
      throw new TypeError('interactWithHubExhibit requires a non-empty exhibitSocketId');
    }

    const requestedHubId =
      params.hubId || this._activeZonePolicy?.canonicalHubId || 'hub_grand_freeport';
    const resolvedPolicy = resolveZoneRealmPolicy({
      hubId: requestedHubId,
      topologyLayer: 'L0_fixed_core',
      networkOnline: this.isEffectivelyOnline,
    });
    const canonicalHubId = resolvedPolicy.canonicalHubId;
    const shardKey = resolvedPolicy.publicShardKey;
    const cleanSummary = sanitizeExhibitProvenanceSummary(params.provenanceSummary || {});
    const inspectedAtMs = Date.now();

    const exhibitInteractionState = Object.freeze({
      hubId: canonicalHubId,
      exhibitSocketId,
      provenanceSummary: cleanSummary,
      inspectedAtMs,
    });

    if (passportId === this.localPassportId) {
      this._localPresenceState.exhibitInteractionState = exhibitInteractionState;
      this._localPresenceState.updatedAtMs = inspectedAtMs;
      if (this._activeShardKey === shardKey) {
        this._ensureShardMap(shardKey).set(
          this.localPassportId,
          this._buildLocalPresencePayload()
        );
      }
    } else {
      const shardMap = this._ensureShardMap(shardKey);
      const prev = shardMap.get(passportId);
      if (prev) {
        shardMap.set(
          passportId,
          Object.freeze({
            ...prev,
            exhibitInteractionState,
            updatedAtMs: inspectedAtMs,
          })
        );
      }
    }

    const eventPayload = Object.freeze({
      passportId,
      peerId: this.localPeerId,
      displayName: this._localPresenceState.displayName,
      hubId: canonicalHubId,
      publicShardKey: shardKey,
      exhibitSocketId,
      provenanceSummary: cleanSummary,
      inspectedAtMs,
    });

    if (this._isTransportSendReady()) {
      try {
        this.transport.send(
          {
            wireType: WIRE_MESSAGE_TYPES.SHARED_HUB_EXHIBIT_INTERACT,
            channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
            targetPeerId: '*',
            publicShardKey: shardKey,
            interaction: eventPayload,
            presence:
              passportId === this.localPassportId ? this._buildLocalPresencePayload() : null,
          },
          {
            channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
            targetPeerId: '*',
            coalesce: false,
          }
        );
      } catch (_err) {
        this._refreshOfflineDegradationState(false);
      }
    }

    for (const fn of this._exhibitListeners) {
      fn(eventPayload);
    }
    this._syncVisiblePeersToReplicator();
    this._emitPresenceUpdate();

    return eventPayload;
  }

  /* ==========================================================================
   * Inbound Transport Packet Handling
   * ======================================================================== */

  _handleTransportPacket(pkt) {
    if (this._disposed || !isPlainObject(pkt)) return;

    if (
      pkt.wireType === WIRE_MESSAGE_TYPES.SHARED_HUB_PRESENCE_JOIN ||
      pkt.wireType === WIRE_MESSAGE_TYPES.SHARED_HUB_PRESENCE_STATE
    ) {
      if (!this.isEffectivelyOnline) return;
      const shardKey = isNonEmptyString(pkt.publicShardKey) ? pkt.publicShardKey.trim() : null;
      if (!shardKey) return;
      const cleanRecord = this._sanitizeIncomingPresenceRecord(pkt.presence, shardKey);
      if (!cleanRecord || cleanRecord.passportId === this.localPassportId) return;

      const senderPeerId = isNonEmptyString(pkt.fromPeerId) ? pkt.fromPeerId.trim() : cleanRecord.peerId;
      this._peerIdByPassportId.set(cleanRecord.passportId, senderPeerId);
      this._passportIdByPeerId.set(senderPeerId, cleanRecord.passportId);

      // Remove this passport from any other hub shard so each passport occupies at most 1 L0 shard
      for (const [sKey, sMap] of this._shards.entries()) {
        if (sKey !== shardKey) {
          sMap.delete(cleanRecord.passportId);
        }
      }

      const shardMap = this._ensureShardMap(shardKey);
      shardMap.set(cleanRecord.passportId, cleanRecord);

      // If remote peer just joined our active L0 shard, immediately unicast our current presence back
      if (
        pkt.wireType === WIRE_MESSAGE_TYPES.SHARED_HUB_PRESENCE_JOIN &&
        pkt.requestPeerSync === true &&
        this._activeShardKey === shardKey &&
        this._isTransportSendReady() &&
        senderPeerId !== this.localPeerId
      ) {
        try {
          this.transport.send(
            {
              wireType: WIRE_MESSAGE_TYPES.SHARED_HUB_PRESENCE_STATE,
              publicShardKey: shardKey,
              presence: this._buildLocalPresencePayload(),
            },
            {
              channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
              targetPeerId: senderPeerId,
            }
          );
        } catch (_err) {
          // Ignore send failure during concurrent disconnect
        }
      }

      if (this._activeShardKey === shardKey) {
        this._syncVisiblePeersToReplicator();
        this._emitPresenceUpdate();
      }
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.SHARED_HUB_PRESENCE_LEAVE) {
      const passportId = isNonEmptyString(pkt.passportId)
        ? pkt.passportId.trim()
        : this._passportIdByPeerId.get(String(pkt.fromPeerId || pkt.peerId || '')) || null;
      if (!passportId || passportId === this.localPassportId) return;

      let touchedActive = false;
      for (const [sKey, sMap] of this._shards.entries()) {
        if (sMap.delete(passportId) && sKey === this._activeShardKey) {
          touchedActive = true;
        }
      }
      if (touchedActive) {
        this._syncVisiblePeersToReplicator();
        this._emitPresenceUpdate();
      }
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_LEAVE_NOTICE) {
      const droppedPeerId = String(pkt.peerId || pkt.fromPeerId || '').trim();
      const passportId = this._passportIdByPeerId.get(droppedPeerId);
      if (passportId && passportId !== this.localPassportId) {
        let touchedActive = false;
        for (const [sKey, sMap] of this._shards.entries()) {
          if (sMap.delete(passportId) && sKey === this._activeShardKey) {
            touchedActive = true;
          }
        }
        if (touchedActive) {
          this._syncVisiblePeersToReplicator();
          this._emitPresenceUpdate();
        }
      }
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.SHARED_HUB_EXHIBIT_INTERACT && isPlainObject(pkt.interaction)) {
      if (!this.isEffectivelyOnline) return;
      const shardKey = isNonEmptyString(pkt.publicShardKey) ? pkt.publicShardKey.trim() : null;
      if (!shardKey) return;

      const cleanSummary = sanitizeExhibitProvenanceSummary(
        pkt.interaction.provenanceSummary || {}
      );
      const cleanEvent = Object.freeze({
        passportId: String(pkt.interaction.passportId || ''),
        peerId: String(pkt.fromPeerId || pkt.interaction.peerId || ''),
        displayName: String(pkt.interaction.displayName || ''),
        hubId: String(pkt.interaction.hubId || ''),
        publicShardKey: shardKey,
        exhibitSocketId: String(pkt.interaction.exhibitSocketId || ''),
        provenanceSummary: cleanSummary,
        inspectedAtMs: Number(pkt.interaction.inspectedAtMs) || Date.now(),
      });

      if (isPlainObject(pkt.presence)) {
        const cleanPresence = this._sanitizeIncomingPresenceRecord(pkt.presence, shardKey);
        if (cleanPresence && cleanPresence.passportId !== this.localPassportId) {
          this._ensureShardMap(shardKey).set(cleanPresence.passportId, cleanPresence);
        }
      } else if (cleanEvent.passportId && cleanEvent.passportId !== this.localPassportId) {
        const shardMap = this._ensureShardMap(shardKey);
        const existing = shardMap.get(cleanEvent.passportId);
        if (existing) {
          shardMap.set(
            cleanEvent.passportId,
            Object.freeze({
              ...existing,
              exhibitInteractionState: Object.freeze({
                hubId: cleanEvent.hubId,
                exhibitSocketId: cleanEvent.exhibitSocketId,
                provenanceSummary: cleanSummary,
                inspectedAtMs: cleanEvent.inspectedAtMs,
              }),
              updatedAtMs: cleanEvent.inspectedAtMs,
            })
          );
        }
      }

      if (this._activeShardKey === shardKey) {
        for (const fn of this._exhibitListeners) {
          fn(cleanEvent);
        }
        this._syncVisiblePeersToReplicator();
        this._emitPresenceUpdate();
      }
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.OUTER_WORLD_ACCESS_GRANT_SYNC && isPlainObject(pkt.grant)) {
      if (isNonEmptyString(pkt.fromPeerId) && isNonEmptyString(pkt.grant.ownerPassportId)) {
        this._peerIdByPassportId.set(pkt.grant.ownerPassportId, pkt.fromPeerId.trim());
      }
      this._upsertGrantInternal(pkt.grant);
      for (const fn of this._socialListeners) {
        fn({ socialKind: 'access_grant_synced', grant: pkt.grant });
      }
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.SHARED_HUB_SOCIAL_ACTION) {
      if (pkt.socialKind === 'party_invite_sent' && isPlainObject(pkt.invite)) {
        if (isNonEmptyString(pkt.fromPeerId) && isNonEmptyString(pkt.invite.fromPassportId)) {
          this._peerIdByPassportId.set(pkt.invite.fromPassportId, pkt.fromPeerId.trim());
        }
        this._partyInvitesById.set(pkt.invite.inviteId, Object.freeze({ ...pkt.invite }));
        if (isPlainObject(pkt.grant)) {
          this._upsertGrantInternal(pkt.grant);
        }
        for (const fn of this._socialListeners) {
          fn({ socialKind: 'party_invite_received', invite: pkt.invite, grant: pkt.grant || null });
        }
        return;
      }

      if (pkt.socialKind === 'party_invite_accepted') {
        const existingInvite = this._partyInvitesById.get(pkt.inviteId);
        const involvesLocalParty =
          existingInvite ||
          pkt.leaderPassportId === this.localPassportId ||
          pkt.guestPassportId === this.localPassportId ||
          this._partyMemberPassportIds.has(pkt.leaderPassportId);

        if (involvesLocalParty) {
          if (existingInvite) {
            this._partyInvitesById.set(
              pkt.inviteId,
              Object.freeze({ ...existingInvite, status: 'accepted' })
            );
          }
          if (isNonEmptyString(pkt.leaderPassportId)) {
            this._partyLeaderPassportId = pkt.leaderPassportId.trim();
            this._partyMemberPassportIds.add(this._partyLeaderPassportId);
          }
          if (isNonEmptyString(pkt.guestPassportId)) {
            this._partyMemberPassportIds.add(pkt.guestPassportId.trim());
          }
          if (Array.isArray(pkt.partyMemberPassportIds)) {
            for (const memberId of pkt.partyMemberPassportIds) {
              if (isNonEmptyString(memberId)) {
                this._partyMemberPassportIds.add(memberId.trim());
              }
            }
          }
          this._boundHostSession?._syncAuthorizationFromHubChannel?.({
            accessGrants: this._accessGrants,
            partyMemberPassportIds: this._partyMemberPassportIds,
            partyLeaderPassportId: this._partyLeaderPassportId,
          });
          for (const fn of this._socialListeners) {
            fn({
              socialKind: 'party_invite_accepted',
              inviteId: pkt.inviteId,
              partyLeaderPassportId: this._partyLeaderPassportId,
              partyMemberPassportIds: Array.from(this._partyMemberPassportIds),
            });
          }
        }
        return;
      }

      if (pkt.socialKind === 'guest_access_revoked' && isPlainObject(pkt.evictionEvent)) {
        const ev = pkt.evictionEvent;
        this._accessGrants = revokeOuterWorldAccessGrant(this._accessGrants, {
          grantId: ev.grantId || undefined,
          guestPassportId: ev.guestPassportId || undefined,
          worldId: ev.worldId || undefined,
          revokedAtMs: ev.revokedAtMs,
        });
        if (ev.guestPassportId) {
          this._partyMemberPassportIds.delete(ev.guestPassportId);
        }
        this._boundHostSession?._syncAuthorizationFromHubChannel?.({
          accessGrants: this._accessGrants,
          partyMemberPassportIds: this._partyMemberPassportIds,
          partyLeaderPassportId: this._partyLeaderPassportId,
        });
        for (const fn of this._evictionListeners) {
          fn(ev);
        }
      }
    }
  }

  dispose() {
    if (this._disposed) return;
    this.leaveCurrentShard('dispose');
    this._disposed = true;
    this._unsubTransportMsg?.();
    this._unsubTransportState?.();
    this._unsubTransportReconnect?.();
    this._presenceListeners.clear();
    this._exhibitListeners.clear();
    this._socialListeners.clear();
    this._evictionListeners.clear();
    for (const sMap of this._shards.values()) {
      sMap.clear();
    }
    this._boundHostSession = null;
    this._replicator3D = null;
  }
}

export default SharedHubPresenceChannel;
