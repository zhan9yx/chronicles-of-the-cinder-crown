/**
 * @file src/core/RealmVisibilityPolicy.js
 * Canonical Dual-Realm Visibility & Access Policy Core for Chronicles of the Cinder Crown.
 *
 * Enforces the foundational dual-realm multiplayer product rule:
 * 1. Shared Public Hubs (`shared_hub_public`):
 *    All 5 L0 Fixed Core Hubs ("四城一港": Grand Neutral Freeport + 4 Royal Capital Cores)
 *    are mandatory public online shared spaces. Players inside the same shared hub shard
 *    ALWAYS see other online players (including total strangers with zero invites), while
 *    degrading cleanly to `local_solo_degraded` when offline.
 * 2. Private Personal Outer Worlds (`private_outer_world`):
 *    All L1 constrained urban outskirts and L2 procedural outer worlds belong strictly to
 *    their owner by default. Strangers are strictly blocked and invisible unless explicitly
 *    authorized via owner identity, active party membership, or an active non-revoked,
 *    non-expired access grant (`party_invite`, `friend_pass`, or `estate_guest_pass`).
 */

import {
  GRAND_HUB_ANCHORS,
  GRAND_HUB_ANCHOR_LIST,
  resolveCanonicalHubId,
} from './GrandHubTopologySpec.js';
import { computeDeterministicHash128 } from './IdentityIds.js';

export const REALM_POLICY_VERSION = 1;

export const REALM_SCOPES = Object.freeze({
  SHARED_HUB_PUBLIC: 'shared_hub_public',
  PRIVATE_OUTER_WORLD: 'private_outer_world',
});

export const OUTER_WORLD_ACCESS_GRANTS = Object.freeze({
  PARTY_INVITE: 'party_invite',
  FRIEND_PASS: 'friend_pass',
  ESTATE_GUEST_PASS: 'estate_guest_pass',
});

export const OUTER_WORLD_ACCESS_GRANT_LIST = Object.freeze([
  OUTER_WORLD_ACCESS_GRANTS.PARTY_INVITE,
  OUTER_WORLD_ACCESS_GRANTS.FRIEND_PASS,
  OUTER_WORLD_ACCESS_GRANTS.ESTATE_GUEST_PASS,
]);

const OUTER_WORLD_ACCESS_GRANT_SET = new Set(OUTER_WORLD_ACCESS_GRANT_LIST);

/**
 * Canonical L0 Shared Public Hub IDs derived directly from `GRAND_HUB_ANCHOR_LIST`.
 */
export const SHARED_PUBLIC_HUB_IDS = Object.freeze(
  GRAND_HUB_ANCHOR_LIST.map((anchor) => anchor.hubId)
);

const SHARED_PUBLIC_HUB_ID_SET = new Set(SHARED_PUBLIC_HUB_IDS);

function normalizeNonEmptyString(value, label) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TypeError(`${label} must be a non-empty string`);
  }
  return value.trim();
}

function normalizeOptionalString(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeWorldPos(worldPos) {
  if (!worldPos || typeof worldPos !== 'object') return null;
  const x = Number(worldPos.x);
  const y = worldPos.y !== undefined ? Number(worldPos.y) : 0;
  const z = Number(worldPos.z);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
    return null;
  }
  return Object.freeze({ x, y, z });
}

function normalizeTimestampMs(value, label, fallbackValue = null) {
  if (value === undefined || value === null) return fallbackValue;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new TypeError(`${label} must be a non-negative finite timestamp in milliseconds`);
  }
  return Math.floor(num);
}

/**
 * Checks whether a canonical hub ID or legacy anchor alias maps to one of the
 * 5 L0 Shared Public Hubs ("四城一港").
 *
 * @param {unknown} idOrAlias
 * @returns {boolean}
 */
export function isSharedPublicHubId(idOrAlias) {
  const canonical = resolveCanonicalHubId(idOrAlias);
  return canonical !== null && SHARED_PUBLIC_HUB_ID_SET.has(canonical);
}

/**
 * Resolves the authoritative dual-realm visibility policy for a zone location.
 *
 * @param {object} [params]
 * @param {string | null} [params.hubId]
 * @param {string | null} [params.settlementId]
 * @param {string | null} [params.topologyLayer]
 * @param {{ x: number, y?: number, z: number } | null} [params.worldPos]
 * @param {boolean} [params.networkOnline=true]
 */
export function resolveZoneRealmPolicy(params = {}) {
  const input = params && typeof params === 'object' ? params : {};
  const normalizedLayer = normalizeOptionalString(input.topologyLayer);
  const normalizedWorldPos = normalizeWorldPos(input.worldPos);
  const isOnline = input.networkOnline !== false;

  const resolvedFromHub = resolveCanonicalHubId(input.hubId);
  const resolvedFromSettlement = resolveCanonicalHubId(input.settlementId);
  const canonicalHubId = resolvedFromHub || resolvedFromSettlement || null;

  const isL0Layer = normalizedLayer === 'L0_fixed_core';
  const matchesSharedHub =
    canonicalHubId !== null && SHARED_PUBLIC_HUB_ID_SET.has(canonicalHubId);
  const isSharedHub = isL0Layer || matchesSharedHub;

  if (isSharedHub) {
    const effectiveHubId =
      canonicalHubId ||
      normalizeOptionalString(input.hubId) ||
      normalizeOptionalString(input.settlementId) ||
      'l0_core';
    const anchor = canonicalHubId ? GRAND_HUB_ANCHORS[canonicalHubId] ?? null : null;

    return Object.freeze({
      policyVersion: REALM_POLICY_VERSION,
      realmScope: REALM_SCOPES.SHARED_HUB_PUBLIC,
      canonicalHubId: effectiveHubId,
      hubNameZh: anchor ? anchor.nameZh : null,
      hubNameEn: anchor ? anchor.nameEn : null,
      topologyLayer: normalizedLayer || 'L0_fixed_core',
      mandatoryOnlineVisibility: true,
      allowStrangerPresence: true,
      autoJoinPublicShard: true,
      ownerOnlyDefault: false,
      requiresExplicitInvite: false,
      publicShardKey: `shared_hub:${effectiveHubId}`,
      networkOnline: isOnline,
      offlineFallbackMode: isOnline ? 'none' : 'local_solo_degraded',
      allowedGrantKinds: Object.freeze([]),
      badgeLabelZh: isOnline ? '共享枢纽·在线' : '共享枢纽·离线',
      badgeLabelEn: isOnline ? 'Shared Hub Online' : 'Shared Hub Offline',
      worldPos: normalizedWorldPos,
    });
  }

  return Object.freeze({
    policyVersion: REALM_POLICY_VERSION,
    realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
    canonicalHubId: null,
    hubNameZh: null,
    hubNameEn: null,
    topologyLayer: normalizedLayer || 'L2_procedural_outer',
    mandatoryOnlineVisibility: false,
    allowStrangerPresence: false,
    autoJoinPublicShard: false,
    ownerOnlyDefault: true,
    requiresExplicitInvite: true,
    publicShardKey: null,
    networkOnline: isOnline,
    offlineFallbackMode: 'none',
    allowedGrantKinds: OUTER_WORLD_ACCESS_GRANT_LIST,
    badgeLabelZh: '私人异境',
    badgeLabelEn: 'Private Outer Realm',
    worldPos: normalizedWorldPos,
  });
}

/**
 * Issues an immutable outer-world access grant authorizing a specific guest passport
 * to enter an owner's private outer world.
 *
 * @param {object} params
 * @param {string} params.worldId
 * @param {string} params.ownerPassportId
 * @param {string} params.guestPassportId
 * @param {'party_invite' | 'friend_pass' | 'estate_guest_pass'} params.grantKind
 * @param {number} [params.issuedAtMs]
 * @param {number | null} [params.expiresAtMs]
 * @param {string} [params.grantId]
 */
export function issueOuterWorldAccessGrant(params) {
  if (!params || typeof params !== 'object') {
    throw new TypeError('issueOuterWorldAccessGrant requires a params object');
  }

  const worldId = normalizeNonEmptyString(params.worldId, 'worldId');
  const ownerPassportId = normalizeNonEmptyString(params.ownerPassportId, 'ownerPassportId');
  const guestPassportId = normalizeNonEmptyString(params.guestPassportId, 'guestPassportId');
  const grantKind = normalizeNonEmptyString(params.grantKind, 'grantKind');

  if (!OUTER_WORLD_ACCESS_GRANT_SET.has(grantKind)) {
    throw new RangeError(
      `Invalid grantKind "${grantKind}". Expected one of: ${OUTER_WORLD_ACCESS_GRANT_LIST.join(', ')}`
    );
  }

  const issuedAtMs = normalizeTimestampMs(params.issuedAtMs, 'issuedAtMs', Date.now());
  const expiresAtMs = normalizeTimestampMs(params.expiresAtMs, 'expiresAtMs', null);

  let grantId;
  if (params.grantId !== undefined && params.grantId !== null) {
    grantId = normalizeNonEmptyString(params.grantId, 'grantId');
  } else {
    const hash = computeDeterministicHash128(
      `cinder:outer_world_grant:v1|w=${worldId}|o=${ownerPassportId}|g=${guestPassportId}|k=${grantKind}|i=${issuedAtMs}|e=${expiresAtMs ?? 'none'}`
    );
    grantId = `grant_${hash.slice(0, 20)}`;
  }

  return Object.freeze({
    grantId,
    worldId,
    ownerPassportId,
    guestPassportId,
    grantKind,
    issuedAtMs,
    expiresAtMs,
    revoked: false,
    revokedAtMs: null,
  });
}

/**
 * Immutably revokes matching outer-world access grants without mutating the source array
 * or any existing grant record.
 *
 * @param {ReadonlyArray<object>} grantsList
 * @param {object} [criteria]
 * @param {string} [criteria.grantId]
 * @param {string} [criteria.guestPassportId]
 * @param {string} [criteria.worldId]
 * @param {number} [criteria.revokedAtMs]
 * @returns {ReadonlyArray<Readonly<object>>}
 */
export function revokeOuterWorldAccessGrant(grantsList, criteria = {}) {
  if (grantsList === null || grantsList === undefined) {
    return Object.freeze([]);
  }
  if (!Array.isArray(grantsList)) {
    throw new TypeError('grantsList must be an array');
  }

  const filter = criteria && typeof criteria === 'object' ? criteria : {};
  const targetGrantId = normalizeOptionalString(filter.grantId);
  const targetGuestId = normalizeOptionalString(filter.guestPassportId);
  const targetWorldId = normalizeOptionalString(filter.worldId);
  const hasAnyCriterion = Boolean(targetGrantId || targetGuestId || targetWorldId);
  const revokedAtMs = normalizeTimestampMs(filter.revokedAtMs, 'revokedAtMs', Date.now());

  if (!hasAnyCriterion) {
    return Object.freeze(grantsList.map((g) => (g && typeof g === 'object' ? Object.freeze({ ...g }) : g)));
  }

  const nextList = grantsList.map((grant) => {
    if (!grant || typeof grant !== 'object') return grant;
    const matchesGrantId = !targetGrantId || grant.grantId === targetGrantId;
    const matchesGuestId = !targetGuestId || grant.guestPassportId === targetGuestId;
    const matchesWorldId = !targetWorldId || grant.worldId === targetWorldId;

    if (matchesGrantId && matchesGuestId && matchesWorldId) {
      return Object.freeze({
        ...grant,
        revoked: true,
        revokedAtMs: grant.revoked ? (grant.revokedAtMs ?? revokedAtMs) : revokedAtMs,
      });
    }
    return Object.freeze({ ...grant });
  });

  return Object.freeze(nextList);
}

/**
 * Evaluates whether a candidate peer is allowed to enter a private personal outer world.
 *
 * Authorization precedence:
 * 1. World owner (`candidatePassportId === ownerPassportId`) -> allowed (`world_owner`)
 * 2. Active party member of owner -> allowed (`active_party`)
 * 3. Non-expired, non-revoked matching grant in `accessGrants` -> allowed (`grant.grantKind`)
 * 4. Otherwise strictly denied (`private_world_invite_required`)
 *
 * @param {object} [params]
 * @param {string} params.worldId
 * @param {string} params.ownerPassportId
 * @param {string} params.candidatePassportId
 * @param {ReadonlyArray<object>} [params.accessGrants=[]]
 * @param {ReadonlyArray<string> | ReadonlySet<string>} [params.partyMemberPassportIds=[]]
 * @param {boolean} [params.partyAuthorized]
 * @param {string | null} [params.partyLeaderPassportId]
 * @param {number} [params.nowMs]
 */
export function canPeerEnterOuterWorld(params = {}) {
  const input = params && typeof params === 'object' ? params : {};
  const worldId = normalizeOptionalString(input.worldId);
  const ownerPassportId = normalizeOptionalString(input.ownerPassportId);
  const candidatePassportId = normalizeOptionalString(input.candidatePassportId);
  const effectiveNowMs =
    input.nowMs !== undefined && input.nowMs !== null && Number.isFinite(Number(input.nowMs))
      ? Number(input.nowMs)
      : Date.now();

  if (!worldId || !ownerPassportId || !candidatePassportId) {
    return Object.freeze({
      allowed: false,
      reason: 'private_world_invite_required',
      worldId,
      candidatePassportId,
      grantId: null,
      grantKind: null,
    });
  }

  if (candidatePassportId === ownerPassportId) {
    return Object.freeze({
      allowed: true,
      reason: 'world_owner',
      worldId,
      candidatePassportId,
      grantId: null,
      grantKind: null,
    });
  }

  const partySet = new Set();
  if (Array.isArray(input.partyMemberPassportIds) || input.partyMemberPassportIds instanceof Set) {
    for (const memberId of input.partyMemberPassportIds) {
      const normalized = normalizeOptionalString(memberId);
      if (normalized) partySet.add(normalized);
    }
  }

  const partyLeaderPassportId = normalizeOptionalString(input.partyLeaderPassportId);
  const partyExplicitlyBlocked =
    input.partyAuthorized === false ||
    (partyLeaderPassportId !== null &&
      partyLeaderPassportId !== ownerPassportId &&
      !partySet.has(ownerPassportId));

  if (!partyExplicitlyBlocked && partySet.has(candidatePassportId)) {
    const ownerInParty = partySet.has(ownerPassportId);
    const partyIsAuthorized = ownerInParty || input.partyAuthorized === true || partyLeaderPassportId === null;
    if (partyIsAuthorized) {
      return Object.freeze({
        allowed: true,
        reason: 'active_party',
        worldId,
        candidatePassportId,
        grantId: null,
        grantKind: null,
      });
    }
  }

  const grants = Array.isArray(input.accessGrants) ? input.accessGrants : [];
  for (let i = 0; i < grants.length; i += 1) {
    const grant = grants[i];
    if (!grant || typeof grant !== 'object') continue;
    if (grant.revoked === true) continue;
    if (grant.worldId !== worldId) continue;
    if (grant.ownerPassportId !== ownerPassportId) continue;
    if (grant.guestPassportId !== candidatePassportId) continue;
    if (!OUTER_WORLD_ACCESS_GRANT_SET.has(grant.grantKind)) continue;

    if (grant.expiresAtMs !== null && grant.expiresAtMs !== undefined) {
      const exp = Number(grant.expiresAtMs);
      if (!Number.isFinite(exp) || effectiveNowMs >= exp) {
        continue;
      }
    }

    return Object.freeze({
      allowed: true,
      reason: grant.grantKind,
      worldId,
      candidatePassportId,
      grantId: normalizeOptionalString(grant.grantId),
      grantKind: grant.grantKind,
    });
  }

  return Object.freeze({
    allowed: false,
    reason: 'private_world_invite_required',
    worldId,
    candidatePassportId,
    grantId: null,
    grantKind: null,
  });
}

/**
 * Evaluates whether `viewerPassportId` can see `targetPassportId` given both peers'
 * active zone realm policies and private outer-world authorization context.
 *
 * Core product guarantees:
 * - Same `shared_hub_public` shard (online): ALWAYS visible (`shared_hub_mandatory_presence`),
 *   even for complete strangers with zero grants or party ties.
 * - `private_outer_world`: visible ONLY when both peers are authorized inside the same
 *   `worldId` via `canPeerEnterOuterWorld`; unauthorized strangers are strictly isolated
 *   (`private_outer_world_isolated`).
 *
 * @param {object} [params]
 * @param {string} params.viewerPassportId
 * @param {string} params.targetPassportId
 * @param {object} params.viewerZonePolicy
 * @param {object} params.targetZonePolicy
 * @param {string} [params.worldId]
 * @param {string} [params.ownerPassportId]
 * @param {ReadonlyArray<object>} [params.accessGrants=[]]
 * @param {ReadonlyArray<string> | ReadonlySet<string>} [params.partyMemberPassportIds=[]]
 * @param {boolean} [params.partyAuthorized]
 * @param {string | null} [params.partyLeaderPassportId]
 * @param {number} [params.nowMs]
 */
export function evaluatePeerVisibility(params = {}) {
  const input = params && typeof params === 'object' ? params : {};
  const viewerPassportId = normalizeOptionalString(input.viewerPassportId);
  const targetPassportId = normalizeOptionalString(input.targetPassportId);
  const viewerPolicy =
    input.viewerZonePolicy && typeof input.viewerZonePolicy === 'object'
      ? input.viewerZonePolicy
      : null;
  const targetPolicy =
    input.targetZonePolicy && typeof input.targetZonePolicy === 'object'
      ? input.targetZonePolicy
      : null;

  if (!viewerPolicy || !targetPolicy) {
    return Object.freeze({
      visible: false,
      reason: 'missing_zone_policy',
      realmScope: viewerPolicy?.realmScope ?? null,
    });
  }

  if (!viewerPassportId || !targetPassportId) {
    return Object.freeze({
      visible: false,
      reason: 'invalid_peer_identity',
      realmScope: viewerPolicy.realmScope ?? null,
    });
  }

  if (viewerPolicy.realmScope !== targetPolicy.realmScope) {
    return Object.freeze({
      visible: false,
      reason: 'realm_scope_mismatch',
      realmScope: viewerPolicy.realmScope ?? null,
    });
  }

  if (viewerPolicy.realmScope === REALM_SCOPES.SHARED_HUB_PUBLIC) {
    const viewerShard = normalizeOptionalString(viewerPolicy.publicShardKey);
    const targetShard = normalizeOptionalString(targetPolicy.publicShardKey);

    if (!viewerShard || !targetShard || viewerShard !== targetShard) {
      return Object.freeze({
        visible: false,
        reason: 'different_shared_hub_shard',
        realmScope: REALM_SCOPES.SHARED_HUB_PUBLIC,
        publicShardKey: viewerShard,
      });
    }

    if (
      viewerPolicy.offlineFallbackMode === 'local_solo_degraded' ||
      targetPolicy.offlineFallbackMode === 'local_solo_degraded'
    ) {
      if (viewerPassportId === targetPassportId) {
        return Object.freeze({
          visible: true,
          reason: 'self_presence',
          realmScope: REALM_SCOPES.SHARED_HUB_PUBLIC,
          publicShardKey: viewerShard,
        });
      }
      return Object.freeze({
        visible: false,
        reason: 'shared_hub_offline_degraded',
        realmScope: REALM_SCOPES.SHARED_HUB_PUBLIC,
        publicShardKey: viewerShard,
      });
    }

    return Object.freeze({
      visible: true,
      reason: 'shared_hub_mandatory_presence',
      realmScope: REALM_SCOPES.SHARED_HUB_PUBLIC,
      publicShardKey: viewerShard,
    });
  }

  if (viewerPolicy.realmScope === REALM_SCOPES.PRIVATE_OUTER_WORLD) {
    const worldId = normalizeOptionalString(input.worldId);
    const viewerPolicyWorldId = normalizeOptionalString(viewerPolicy.worldId);
    const targetPolicyWorldId = normalizeOptionalString(targetPolicy.worldId);

    if (viewerPolicyWorldId && targetPolicyWorldId && viewerPolicyWorldId !== targetPolicyWorldId) {
      return Object.freeze({
        visible: false,
        reason: 'private_outer_world_isolated',
        realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
        worldId,
      });
    }

    const effectiveWorldId = worldId || viewerPolicyWorldId || targetPolicyWorldId;

    const viewerAccess = canPeerEnterOuterWorld({
      worldId: effectiveWorldId,
      ownerPassportId: input.ownerPassportId,
      candidatePassportId: viewerPassportId,
      accessGrants: input.accessGrants,
      partyMemberPassportIds: input.partyMemberPassportIds,
      partyAuthorized: input.partyAuthorized,
      partyLeaderPassportId: input.partyLeaderPassportId,
      nowMs: input.nowMs,
    });

    const targetAccess = canPeerEnterOuterWorld({
      worldId: effectiveWorldId,
      ownerPassportId: input.ownerPassportId,
      candidatePassportId: targetPassportId,
      accessGrants: input.accessGrants,
      partyMemberPassportIds: input.partyMemberPassportIds,
      partyAuthorized: input.partyAuthorized,
      partyLeaderPassportId: input.partyLeaderPassportId,
      nowMs: input.nowMs,
    });

    if (viewerAccess.allowed && targetAccess.allowed) {
      return Object.freeze({
        visible: true,
        reason: 'private_outer_world_authorized',
        realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
        worldId: effectiveWorldId,
        viewerAccessReason: viewerAccess.reason,
        targetAccessReason: targetAccess.reason,
      });
    }

    return Object.freeze({
      visible: false,
      reason: 'private_outer_world_isolated',
      realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
      worldId: effectiveWorldId,
      viewerAccessReason: viewerAccess.reason,
      targetAccessReason: targetAccess.reason,
    });
  }

  return Object.freeze({
    visible: false,
    reason: 'unknown_realm_scope',
    realmScope: viewerPolicy.realmScope ?? null,
  });
}
