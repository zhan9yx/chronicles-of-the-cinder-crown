/**
 * @file src/network/WorldJoinHandshake.js
 * WorldJoinHandshake protocol, Dual-Realm zone admission enforcement (L0 shared_hub_public
 * vs L1/L2 private_outer_world via RealmVisibilityPolicy), PassportAdmissionPolicy enforcement,
 * economy trust circle isolation ('single_or_friends' vs 'verified_season'), decoupled identity
 * verification, non-destructive level_sync combat projection, cosmetic visual fallback, and
 * idempotent TravelReceipt lifecycle ledger (src/contracts/Travel.d.ts, Wave 8 W8-B6-05 / W8-B7-03).
 */

import {
  computeDeterministicHash128,
  createWorldId,
  isValidIdentityId,
  validateDecoupledIdentityBundle,
} from '../core/IdentityIds.js';
import {
  REALM_SCOPES,
  canPeerEnterOuterWorld,
  isSharedPublicHubId,
  resolveZoneRealmPolicy,
} from '../core/RealmVisibilityPolicy.js';
import {
  MAX_PARTY_PEERS,
  computeCanonicalStateHash,
  computeFnv1a32Hex,
} from './WireProtocol.js';
import { reviewHandshakeCompatibility } from './routes/RoomCapabilities.js';

export const PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE = 'PRIVATE_OUTER_WORLD_INVITE_REQUIRED';

export const VALID_ECONOMY_TRUST_CIRCLES = Object.freeze([
  'single_or_friends',
  'verified_season',
]);

/**
 * Supports both 'fresh_companion' (Travel.d.ts) and 'newcomer_companion' (Astra review alias).
 */
export const VALID_PASSPORT_CARRY_MODES = Object.freeze([
  'free_carry',
  'level_sync',
  'fresh_companion',
  'newcomer_companion',
]);

export const VISUAL_FALLBACK_PLACEHOLDER_ASSET_ID = 'vis_fallback_stepped_adventurer_v1';

/**
 * Canonical collision capsule / bounding box and interaction radius shared across all
 * full cosmetic rigs and fallback visual placeholders so hitboxes never diverge.
 */
export const CANONICAL_ACTOR_COLLISION_CAPSULE = Object.freeze({
  widthM: 0.6,
  heightM: 1.8,
  depthM: 0.6,
  halfExtents: Object.freeze({ x: 0.3, y: 0.9, z: 0.3 }),
  interactionRadiusM: 1.75,
});

export const DEFAULT_PASSPORT_ADMISSION_POLICY = Object.freeze({
  carryMode: 'free_carry',
  economyTrustCircle: 'single_or_friends',
  allowForeignEquipment: true,
  levelSyncCap: null,
  allowTravelWalletTransfer: true,
  maxTravelWalletCp: 500000,
  allowRegisteredCompanions: true,
  allowPortableBlueprints: true,
  requireGameplayManifestMatch: true,
  allowVisualFallbackOnMissingCosmetic: true,
});

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const HANDSHAKE_DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const hasOwnKey = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function inspectPlainDataShallow(value, invalidReason = 'invalid_object') {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, reason: invalidReason };
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, reason: invalidReason };
  }
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return { ok: false, reason: 'invalid_field_key' };
    if (HANDSHAKE_DANGEROUS_KEYS.has(k)) return { ok: false, reason: 'dangerous_property' };
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc) return { ok: false, reason: invalidReason };
    if (!hasOwnKey(desc, 'value')) return { ok: false, reason: 'accessor_property' };
    if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
  }
  return { ok: true };
}

function readSafeOwnData(obj, key) {
  if (!isPlainObject(obj)) return { ok: false, present: false };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, present: false, value: undefined };
  if (!hasOwnKey(desc, 'value') || !desc.enumerable) return { ok: false, present: true };
  return { ok: true, present: true, value: desc.value };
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

function normalizeLegacyNetworkHubAlias(idOrAlias) {
  if (!isNonEmptyString(idOrAlias)) return null;
  const trimmed = idOrAlias.trim();
  if (trimmed === 'hub_greysail_freeport') {
    return 'hub_grand_freeport';
  }
  return trimmed;
}

/**
 * Resolves a canonical RealmVisibilityPolicy zone policy from network handshake or region
 * parameters, attaching `worldId` onto private outer-world policies so cross-world visibility
 * evaluations remain strictly isolated.
 *
 * @param {object} [zoneInput]
 * @returns {Readonly<object>}
 */
export function resolveNetworkZonePolicy(zoneInput = {}) {
  const input = isPlainObject(zoneInput) ? zoneInput : {};
  const rawHubId = normalizeLegacyNetworkHubAlias(input.hubId);
  const rawSettlementId = normalizeLegacyNetworkHubAlias(input.settlementId);
  const rawRegionId = normalizeLegacyNetworkHubAlias(input.regionId);

  const candidateHubId =
    rawHubId || (rawRegionId && isSharedPublicHubId(rawRegionId) ? rawRegionId : null);
  const candidateSettlementId = rawSettlementId || rawRegionId || null;

  const basePolicy = resolveZoneRealmPolicy({
    hubId: candidateHubId,
    settlementId: candidateSettlementId,
    topologyLayer: isNonEmptyString(input.topologyLayer) ? input.topologyLayer.trim() : null,
    worldPos: isPlainObject(input.worldPos)
      ? input.worldPos
      : isPlainObject(input.position)
        ? input.position
        : null,
    networkOnline: input.networkOnline !== false,
  });

  if (
    basePolicy.realmScope === REALM_SCOPES.PRIVATE_OUTER_WORLD &&
    isNonEmptyString(input.worldId)
  ) {
    return Object.freeze({
      ...basePolicy,
      worldId: input.worldId.trim(),
    });
  }

  return basePolicy;
}

export function isNewcomerCompanionCarryMode(mode) {
  return mode === 'fresh_companion' || mode === 'newcomer_companion';
}

/**
 * Creates a canonical WorldDescriptor with deterministic default hashes when fields are omitted.
 *
 * @param {Partial<import('../contracts/WorldInstance.js').WorldDescriptor>} [overrides]
 * @returns {import('../contracts/WorldInstance.js').WorldDescriptor}
 */
export function createDefaultWorldDescriptor(overrides = {}) {
  const worldSeed = isNonEmptyString(overrides.worldSeed)
    ? overrides.worldSeed.trim()
    : 'cinder_standard_seed_v1';
  const worldId = isValidIdentityId(overrides.worldId, 'world')
    ? overrides.worldId
    : createWorldId({ deterministicSeed: `world_desc:${worldSeed}` });

  return {
    worldId,
    worldName: isNonEmptyString(overrides.worldName)
      ? overrides.worldName.trim()
      : 'Crownlands Frontier',
    worldSeed,
    worldMode: overrides.worldMode === 'official_standard' ? 'official_standard' : 'free_random',
    ...(isNonEmptyString(overrides.presetId) ? { presetId: overrides.presetId.trim() } : {}),
    ...(isNonEmptyString(overrides.ownerPassportId)
      ? { ownerPassportId: overrides.ownerPassportId.trim() }
      : {}),
    generatorVersion:
      Number.isInteger(overrides.generatorVersion) && overrides.generatorVersion >= 1
        ? overrides.generatorVersion
        : 1,
    hubTopologyVersion:
      Number.isInteger(overrides.hubTopologyVersion) && overrides.hubTopologyVersion >= 1
        ? overrides.hubTopologyVersion
        : 1,
    gameplayManifestHash: isNonEmptyString(overrides.gameplayManifestHash)
      ? overrides.gameplayManifestHash.trim()
      : 'gm_cinder_v19_canonical_01',
    visualManifestHash: isNonEmptyString(overrides.visualManifestHash)
      ? overrides.visualManifestHash.trim()
      : 'vm_cinder_v19_visual_01',
    rulesetHash: isNonEmptyString(overrides.rulesetHash)
      ? overrides.rulesetHash.trim()
      : 'rs_srd5e_cinder_v19_01',
    rarityPlanVersion:
      Number.isInteger(overrides.rarityPlanVersion) && overrides.rarityPlanVersion >= 1
        ? overrides.rarityPlanVersion
        : 1,
    ...(isNonEmptyString(overrides.rarityTuningProfileId)
      ? { rarityTuningProfileId: overrides.rarityTuningProfileId.trim() }
      : {}),
  };
}

/**
 * Normalizes a PassportAdmissionPolicy against safe defaults.
 *
 * @param {Partial<import('../contracts/Travel.js').PassportAdmissionPolicy>} [raw]
 * @returns {import('../contracts/Travel.js').PassportAdmissionPolicy}
 */
export function normalizePassportAdmissionPolicy(raw = {}) {
  const carryMode = VALID_PASSPORT_CARRY_MODES.includes(raw.carryMode)
    ? raw.carryMode
    : DEFAULT_PASSPORT_ADMISSION_POLICY.carryMode;
  const economyTrustCircle = VALID_ECONOMY_TRUST_CIRCLES.includes(raw.economyTrustCircle)
    ? raw.economyTrustCircle
    : DEFAULT_PASSPORT_ADMISSION_POLICY.economyTrustCircle;
  const levelSyncCap =
    carryMode === 'level_sync'
      ? Math.max(1, Math.floor(Number(raw.levelSyncCap ?? 5) || 5))
      : raw.levelSyncCap !== undefined && raw.levelSyncCap !== null
        ? Math.max(1, Math.floor(Number(raw.levelSyncCap) || 1))
        : null;

  return {
    carryMode,
    economyTrustCircle,
    allowForeignEquipment:
      raw.allowForeignEquipment !== undefined
        ? Boolean(raw.allowForeignEquipment)
        : !isNewcomerCompanionCarryMode(carryMode),
    levelSyncCap,
    allowTravelWalletTransfer:
      raw.allowTravelWalletTransfer !== undefined
        ? Boolean(raw.allowTravelWalletTransfer)
        : economyTrustCircle !== 'verified_season',
    maxTravelWalletCp:
      Number.isInteger(raw.maxTravelWalletCp) && raw.maxTravelWalletCp >= 0
        ? raw.maxTravelWalletCp
        : DEFAULT_PASSPORT_ADMISSION_POLICY.maxTravelWalletCp,
    allowRegisteredCompanions:
      raw.allowRegisteredCompanions !== undefined
        ? Boolean(raw.allowRegisteredCompanions)
        : true,
    allowPortableBlueprints:
      raw.allowPortableBlueprints !== undefined
        ? Boolean(raw.allowPortableBlueprints)
        : true,
    requireGameplayManifestMatch: true,
    allowVisualFallbackOnMissingCosmetic:
      raw.allowVisualFallbackOnMissingCosmetic !== undefined
        ? Boolean(raw.allowVisualFallbackOnMissingCosmetic)
        : true,
  };
}

/**
 * Extracts and sanitizes a minimal PassportJoinManifest from a CharacterPassport or raw manifest.
 * Strictly strips private stashes, heirloomStash, claimBox, ownedPlotRefs, other-world plot states,
 * undisclosed codex entries, and @internal hiddenFortune vectors.
 *
 * @param {object} passportOrManifest
 * @param {object} [options]
 * @returns {import('../contracts/Travel.js').PassportJoinManifest & { declaredLevel?: number }}
 */
export function buildPassportJoinManifest(passportOrManifest = {}, options = {}) {
  if (!isPlainObject(passportOrManifest)) {
    throw new TypeError('buildPassportJoinManifest requires a CharacterPassport or manifest object');
  }

  // Case 1: Input is already shaped like PassportJoinManifest
  if (Array.isArray(passportOrManifest.loadout) && isPlainObject(passportOrManifest.appearanceDescriptor)) {
    return sanitizePassportJoinManifest(passportOrManifest);
  }

  // Case 2: Extract from full CharacterPassport without mutating or leaking private fields
  const passport = passportOrManifest;
  const inventory = Array.isArray(passport.possessions?.inventory) ? passport.possessions.inventory : [];
  const requestedInstanceIds = Array.isArray(options.loadoutInstanceIds)
    ? new Set(options.loadoutInstanceIds)
    : null;

  const loadout = inventory
    .filter((item) => isPlainObject(item) && (!requestedInstanceIds || requestedInstanceIds.has(item.instanceId)))
    .map((item) => sanitizePortableItemForWire(item));

  const equippedVisualIds = {};
  if (isPlainObject(passport.possessions?.equippedBySlot)) {
    for (const [slot, instId] of Object.entries(passport.possessions.equippedBySlot)) {
      if (!instId) {
        equippedVisualIds[slot] = null;
        continue;
      }
      const matched = inventory.find((it) => it && it.instanceId === instId);
      equippedVisualIds[slot] = matched ? String(matched.definitionId) : String(instId);
    }
  }

  const level = Math.max(1, Math.floor(Number(passport.progression?.level ?? 1) || 1));
  const experience = Math.max(0, Math.floor(Number(passport.progression?.experience ?? 0) || 0));
  const progressionDigest = computeDeterministicHash128(
    `prog:${passport.passportId}:${level}:${experience}:${(passport.progression?.learnedSkillIds || []).join(',')}`
  ).slice(0, 16);

  const appearanceHash = computeFnv1a32Hex({
    raceId: passport.identity?.raceId || 'human',
    subraceId: passport.identity?.subraceId || null,
    appearance: passport.identity?.appearance || {},
    equippedVisualIds,
  });

  const companionRefs = Array.isArray(passport.possessions?.companions)
    ? passport.possessions.companions
        .map((c) => c?.companionInstanceId)
        .filter((id) => isNonEmptyString(id))
    : [];

  return {
    passportId: passport.passportId,
    profileId: passport.profileId,
    passportRevision: Math.max(0, Math.floor(Number(passport.revision ?? 1) || 1)),
    progressionDigest,
    trustDomain: passport.trustDomain === 'season' ? 'season' : 'personal',
    loadout,
    learnedSkillIds: Array.isArray(passport.progression?.learnedSkillIds)
      ? [...passport.progression.learnedSkillIds]
      : [],
    appearanceDescriptor: {
      raceId: String(passport.identity?.raceId || 'human'),
      subraceId: passport.identity?.subraceId || null,
      appearanceHash,
      equippedVisualIds,
      ...(isPlainObject(passport.possessions?.wardrobe?.dyeChannelsBySlot)
        ? { dyeChannelsBySlot: deepClonePlain(passport.possessions.wardrobe.dyeChannelsBySlot) }
        : {}),
    },
    requestedCompanionIds: Array.isArray(options.requestedCompanionIds)
      ? [...options.requestedCompanionIds]
      : companionRefs,
    requestedTravelFundsCp: Math.max(0, Math.floor(Number(options.requestedTravelFundsCp ?? 0) || 0)),
    lastReceiptSeq: Math.max(0, Math.floor(Number(passport.lastCommittedReceiptSeq ?? 0) || 0)),
    declaredLevel: level,
  };
}

function sanitizePortableItemForWire(item = {}) {
  const clean = {
    instanceId: item.instanceId,
    definitionId: String(item.definitionId || item.id || 'unknown_item'),
    quantity: Math.max(1, Math.floor(Number(item.quantity ?? 1) || 1)),
    binding: item.binding || 'unbound',
    lifecycleState: item.lifecycleState || 'OWNED',
    originTrustDomain: item.originTrustDomain || 'personal',
  };
  if (typeof item.durability === 'number') clean.durability = item.durability;
  if (typeof item.maxDurability === 'number') clean.maxDurability = item.maxDurability;
  if (isPlainObject(item.dyeChannels)) clean.dyeChannels = deepClonePlain(item.dyeChannels);
  if (Array.isArray(item.affixIds)) clean.affixIds = [...item.affixIds];
  if (Array.isArray(item.mechanicAffixIds)) clean.mechanicAffixIds = [...item.mechanicAffixIds];
  if (isPlainObject(item.provenance)) clean.provenance = deepClonePlain(item.provenance);
  if (isPlainObject(item.metadata)) {
    const metaCopy = deepClonePlain(item.metadata);
    delete metaCopy.hiddenFortune;
    delete metaCopy.privateStash;
    clean.metadata = metaCopy;
  }
  return clean;
}

/**
 * Strips any accidentally attached private stash, plot, codex, or hiddenFortune fields
 * from an incoming PassportJoinManifest.
 */
export function sanitizePassportJoinManifest(rawManifest = {}) {
  const loadout = Array.isArray(rawManifest.loadout)
    ? rawManifest.loadout.filter(isPlainObject).map((it) => sanitizePortableItemForWire(it))
    : [];
  const rawApp = isPlainObject(rawManifest.appearanceDescriptor) ? rawManifest.appearanceDescriptor : {};
  const equippedVisualIds = isPlainObject(rawApp.equippedVisualIds)
    ? deepClonePlain(rawApp.equippedVisualIds)
    : {};

  return {
    passportId: rawManifest.passportId,
    profileId: rawManifest.profileId,
    passportRevision: Math.max(0, Math.floor(Number(rawManifest.passportRevision ?? 1) || 1)),
    progressionDigest: String(rawManifest.progressionDigest || 'prog_00000000'),
    trustDomain: rawManifest.trustDomain,
    loadout,
    learnedSkillIds: Array.isArray(rawManifest.learnedSkillIds) ? [...rawManifest.learnedSkillIds] : [],
    appearanceDescriptor: {
      raceId: String(rawApp.raceId || 'human'),
      subraceId: rawApp.subraceId ?? null,
      appearanceHash: String(rawApp.appearanceHash || computeFnv1a32Hex(equippedVisualIds)),
      equippedVisualIds,
      ...(isPlainObject(rawApp.dyeChannelsBySlot)
        ? { dyeChannelsBySlot: deepClonePlain(rawApp.dyeChannelsBySlot) }
        : {}),
    },
    requestedCompanionIds: Array.isArray(rawManifest.requestedCompanionIds)
      ? [...rawManifest.requestedCompanionIds]
      : [],
    ...(rawManifest.requestedTravelFundsCp !== undefined
      ? { requestedTravelFundsCp: Math.max(0, Math.floor(Number(rawManifest.requestedTravelFundsCp) || 0)) }
      : {}),
    lastReceiptSeq: Math.max(0, Math.floor(Number(rawManifest.lastReceiptSeq ?? 0) || 0)),
    ...(Number.isInteger(rawManifest.declaredLevel) && rawManifest.declaredLevel >= 1
      ? { declaredLevel: rawManifest.declaredLevel }
      : {}),
  };
}

/**
 * Enforces P0-5 decoupled identity invariants across room join parameters.
 */
export function validateJoinIdentityDecoupling(bundle = {}) {
  const requiredFields = ['profileId', 'passportId', 'worldId', 'roomId', 'peerId'];
  for (let i = 0; i < requiredFields.length; i += 1) {
    const field = requiredFields[i];
    if (!isNonEmptyString(bundle[field])) {
      return {
        ok: false,
        errors: [
          {
            field,
            code: 'MISSING_IDENTITY_FIELD',
            message: `Required decoupled identity field "${field}" is missing`,
          },
        ],
      };
    }
  }

  const checkPayload = {
    profileId: bundle.profileId,
    passportId: bundle.passportId,
    worldId: bundle.worldId,
    roomId: bundle.roomId,
    peerId: bundle.peerId,
    ...(bundle.actorId !== undefined && bundle.actorId !== null ? { actorId: bundle.actorId } : {}),
  };

  const result = validateDecoupledIdentityBundle(checkPayload);
  if (!result.ok) {
    return {
      ok: false,
      errors: [...result.errors],
    };
  }

  return { ok: true, errors: [] };
}

/**
 * Computes temporary session-scoped combat stats under 'free_carry', 'level_sync',
 * or 'newcomer_companion' ('fresh_companion') without ever mutating CharacterPassport.
 */
export function computeSessionCombatProjection(manifestOrPassport, admissionPolicy) {
  const policy = normalizePassportAdmissionPolicy(admissionPolicy);
  const originalLevel = Math.max(
    1,
    Math.floor(
      Number(
        manifestOrPassport?.progression?.level ??
          manifestOrPassport?.declaredLevel ??
          1
      ) || 1
    )
  );

  let effectiveLevel = originalLevel;
  let derivedLevelSyncCap = null;
  let temporaryStarterKitActive = false;

  if (policy.carryMode === 'level_sync') {
    derivedLevelSyncCap = Math.max(1, Math.floor(Number(policy.levelSyncCap ?? 5) || 5));
    effectiveLevel = Math.min(originalLevel, derivedLevelSyncCap);
  } else if (isNewcomerCompanionCarryMode(policy.carryMode)) {
    derivedLevelSyncCap = 1;
    effectiveLevel = 1;
    temporaryStarterKitActive = true;
  }

  const effectiveMaxHp = 12 + effectiveLevel * 6;
  const effectiveProficiencyBonus = 2 + Math.floor((effectiveLevel - 1) / 4);

  return Object.freeze({
    carryMode: policy.carryMode,
    originalPassportLevelPreserved: originalLevel,
    effectiveSessionLevel: effectiveLevel,
    derivedLevelSyncCap,
    isLevelSynced: effectiveLevel !== originalLevel,
    temporaryStarterKitActive,
    effectiveMaxHp,
    effectiveProficiencyBonus,
    collisionCapsule: CANONICAL_ACTOR_COLLISION_CAPSULE,
  });
}

/**
 * Evaluates a WorldJoinHandshake on the Host against host WorldDescriptor,
 * Dual-Realm Zone Visibility Policy (`shared_hub_public` vs `private_outer_world`),
 * PassportAdmissionPolicy, active passport locks, room capacity, and known visual assets.
 *
 * @param {object} context
 * @param {import('../contracts/Travel.js').WorldJoinHandshake & { actorId?: string, targetZone?: object, hubId?: string, settlementId?: string, regionId?: string, topologyLayer?: string, worldPos?: object }} context.handshake
 * @param {import('../contracts/WorldInstance.js').WorldDescriptor & { ownerPassportId?: string }} context.hostWorldDescriptor
 * @param {import('../contracts/Travel.js').PassportAdmissionPolicy & { ownerPassportId?: string }} [context.hostAdmissionPolicy]
 * @param {string | null} [context.ownerPassportId]
 * @param {ReadonlyArray<object>} [context.accessGrants]
 * @param {ReadonlyArray<string> | ReadonlySet<string>} [context.partyMemberPassportIds]
 * @param {boolean} [context.partyAuthorized]
 * @param {string | null} [context.partyLeaderPassportId]
 * @param {object | null} [context.targetZone]
 * @param {object | null} [context.targetZonePolicy]
 * @param {string | null} [context.hubId]
 * @param {string | null} [context.settlementId]
 * @param {string | null} [context.regionId]
 * @param {string | null} [context.topologyLayer]
 * @param {object | null} [context.worldPos]
 * @param {boolean} [context.networkOnline]
 * @param {boolean} [context.enforceOuterWorldInvite]
 * @param {number} [context.nowMs]
 * @param {Set<string> | string[]} [context.activePassportIds]
 * @param {number} [context.connectedPeerCount=1]
 * @param {number} [context.maxPeers=4]
 * @param {number[]} [context.supportedGeneratorVersions]
 * @param {Set<string> | string[] | null} [context.knownVisualAssetIds=null]
 * @param {string} [context.defaultArrivalSocketId='arrival_freeport_gate_01']
 * @returns {{
 *   decision: import('../contracts/Travel.js').WorldJoinDecision & Record<string, unknown>,
 *   sanitizedManifest: import('../contracts/Travel.js').PassportJoinManifest | null,
 *   sessionProjection: ReturnType<typeof computeSessionCombatProjection> | null,
 *   targetZonePolicy: Readonly<object>,
 *   outerWorldAccess?: Readonly<object> | null,
 *   identityErrors?: Array<{ field: string, code: string, message: string }>
 * }}
 */
export function evaluateWorldJoinHandshake(context = {}) {
  const rawContext = isPlainObject(context) ? context : {};
  const ctxGuard = inspectPlainDataShallow(rawContext, 'invalid_context');
  if (!ctxGuard.ok) {
    return {
      decision: {
        accepted: false,
        handshakeId: 'hs_unknown',
        code: 'POLICY_VIOLATION',
        reason: ctxGuard.reason,
        message: `Handshake evaluation context rejected (${ctxGuard.reason})`,
      },
      sanitizedManifest: null,
      sessionProjection: null,
      targetZonePolicy: resolveNetworkZonePolicy({ networkOnline: true }),
    };
  }
  const rawHandshake = rawContext.handshake;
  if (rawHandshake !== undefined) {
    const hsGuard = inspectPlainDataShallow(rawHandshake, 'invalid_handshake');
    if (!hsGuard.ok) {
      const idField = readSafeOwnData(rawHandshake, 'handshakeId');
      const safeId = idField.ok && isNonEmptyString(idField.value) ? idField.value.trim() : 'hs_unknown';
      return {
        decision: {
          accepted: false,
          handshakeId: safeId,
          code: 'POLICY_VIOLATION',
          reason: hsGuard.reason,
          message: `Handshake payload rejected (${hsGuard.reason})`,
        },
        sanitizedManifest: null,
        sessionProjection: null,
        targetZonePolicy: resolveNetworkZonePolicy({ networkOnline: true }),
      };
    }
    const wdField = readSafeOwnData(rawHandshake, 'worldDescriptor');
    if (!wdField.ok || (wdField.present && wdField.value !== undefined && !inspectPlainDataShallow(wdField.value, 'invalid_world').ok)) {
      const wdReason = !wdField.ok ? 'accessor_property' : inspectPlainDataShallow(wdField.value, 'invalid_world').reason;
      const safeId = isNonEmptyString(rawHandshake.handshakeId) ? rawHandshake.handshakeId.trim() : 'hs_unknown';
      return {
        decision: {
          accepted: false,
          handshakeId: safeId,
          code: 'POLICY_VIOLATION',
          reason: wdReason,
          message: `Handshake worldDescriptor rejected (${wdReason})`,
        },
        sanitizedManifest: null,
        sessionProjection: null,
        targetZonePolicy: resolveNetworkZonePolicy({ networkOnline: true }),
      };
    }
  }
  const rawHostWorld = rawContext.hostWorldDescriptor;
  if (rawHostWorld !== undefined) {
    const hwGuard = inspectPlainDataShallow(rawHostWorld, 'invalid_host_world');
    if (!hwGuard.ok) {
      const safeId = isPlainObject(rawHandshake) && isNonEmptyString(rawHandshake.handshakeId)
        ? rawHandshake.handshakeId.trim()
        : 'hs_unknown';
      return {
        decision: {
          accepted: false,
          handshakeId: safeId,
          code: 'POLICY_VIOLATION',
          reason: hwGuard.reason,
          message: `Host worldDescriptor rejected (${hwGuard.reason})`,
        },
        sanitizedManifest: null,
        sessionProjection: null,
        targetZonePolicy: resolveNetworkZonePolicy({ networkOnline: true }),
      };
    }
  }

  const handshake = isPlainObject(rawHandshake) ? rawHandshake : {};
  const handshakeId = isNonEmptyString(handshake.handshakeId)
    ? handshake.handshakeId.trim()
    : 'hs_unknown';
  const hostWorld = isPlainObject(rawHostWorld)
    ? rawHostWorld
    : createDefaultWorldDescriptor();
  const hostPolicy = normalizePassportAdmissionPolicy(
    context.hostAdmissionPolicy || handshake.admissionPolicy || DEFAULT_PASSPORT_ADMISSION_POLICY
  );
  const rawManifest = isPlainObject(handshake.passportManifest) ? handshake.passportManifest : {};

  // Resolve target zone realm policy (`shared_hub_public` vs `private_outer_world`)
  const mergedZoneSpec = {
    ...(isPlainObject(handshake.targetZone) ? handshake.targetZone : {}),
    ...(isPlainObject(context.targetZone) ? context.targetZone : {}),
  };
  const targetZonePolicy = isPlainObject(context.targetZonePolicy)
    ? context.targetZonePolicy
    : resolveNetworkZonePolicy({
        hubId: context.hubId ?? handshake.hubId ?? mergedZoneSpec.hubId ?? null,
        settlementId: context.settlementId ?? handshake.settlementId ?? mergedZoneSpec.settlementId ?? null,
        regionId: context.regionId ?? handshake.regionId ?? mergedZoneSpec.regionId ?? null,
        topologyLayer: context.topologyLayer ?? handshake.topologyLayer ?? mergedZoneSpec.topologyLayer ?? null,
        worldPos: context.worldPos ?? handshake.worldPos ?? mergedZoneSpec.worldPos ?? null,
        networkOnline: context.networkOnline ?? handshake.networkOnline ?? mergedZoneSpec.networkOnline ?? true,
        worldId: hostWorld.worldId,
      });

  // 1. P0-5 Decoupled identity validation (rejects peerId === passportId or wrong prefixes)
  const identityCheck = validateJoinIdentityDecoupling({
    profileId: rawManifest.profileId,
    passportId: rawManifest.passportId,
    worldId: hostWorld.worldId,
    roomId: handshake.roomId,
    peerId: handshake.peerId,
    actorId: context.actorId || handshake.actorId,
  });

  if (!identityCheck.ok) {
    const firstErr = identityCheck.errors[0];
    return {
      decision: {
        accepted: false,
        handshakeId,
        code: 'POLICY_VIOLATION',
        message: `Identity decoupling check failed (${firstErr.code}): ${firstErr.message}`,
      },
      sanitizedManifest: null,
      sessionProjection: null,
      targetZonePolicy,
      identityErrors: identityCheck.errors,
    };
  }

  // Validate portable item instanceId prefixes so coupled item IDs never enter session
  const manifest = sanitizePassportJoinManifest(rawManifest);
  for (let i = 0; i < manifest.loadout.length; i += 1) {
    const item = manifest.loadout[i];
    if (!isValidIdentityId(item.instanceId, 'instance')) {
      return {
        decision: {
          accepted: false,
          handshakeId,
          code: 'POLICY_VIOLATION',
          message: `Loadout item "${item.definitionId}" carries invalid instanceId "${String(item.instanceId)}"`,
        },
        sanitizedManifest: null,
        sessionProjection: null,
        targetZonePolicy,
      };
    }
  }

  // 2. Dual-Realm Visibility & Private Outer World Gate (W8-B7-03)
  // - L0 shared_hub_public: strangers ARE admitted (mandatoryOnlineVisibility: true, allowStrangerPresence: true)
  // - L1/L2 private_outer_world: MUST pass canPeerEnterOuterWorld when dual-realm ownership context is active
  let outerWorldAccess = null;
  if (targetZonePolicy.realmScope === REALM_SCOPES.PRIVATE_OUTER_WORLD) {
    const ownerPassportId = isNonEmptyString(context.ownerPassportId)
      ? context.ownerPassportId.trim()
      : isNonEmptyString(hostWorld.ownerPassportId)
        ? hostWorld.ownerPassportId.trim()
        : isNonEmptyString(context.hostAdmissionPolicy?.ownerPassportId)
          ? context.hostAdmissionPolicy.ownerPassportId.trim()
          : isNonEmptyString(handshake.ownerPassportId)
            ? handshake.ownerPassportId.trim()
            : null;

    const shouldEnforceOuterWorldGate =
      context.enforceOuterWorldInvite !== false &&
      Boolean(
        ownerPassportId ||
          context.enforceOuterWorldInvite === true ||
          isPlainObject(context.targetZonePolicy) ||
          isPlainObject(context.targetZone) ||
          isPlainObject(handshake.targetZone) ||
          isNonEmptyString(context.topologyLayer) ||
          isNonEmptyString(handshake.topologyLayer) ||
          context.accessGrants !== undefined ||
          context.partyMemberPassportIds !== undefined
      );

    if (shouldEnforceOuterWorldGate) {
      outerWorldAccess = canPeerEnterOuterWorld({
        worldId: hostWorld.worldId,
        ownerPassportId,
        candidatePassportId: manifest.passportId,
        accessGrants: Array.isArray(context.accessGrants) ? context.accessGrants : [],
        partyMemberPassportIds: context.partyMemberPassportIds || [],
        partyAuthorized: context.partyAuthorized,
        partyLeaderPassportId: context.partyLeaderPassportId,
        nowMs: context.nowMs,
      });

      if (!outerWorldAccess.allowed) {
        return {
          decision: {
            accepted: false,
            handshakeId,
            code: PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE,
            reason: outerWorldAccess.reason,
            realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
            message: `Uninvited stranger "${manifest.passportId}" cannot enter private outer world "${hostWorld.worldId}" (${outerWorldAccess.reason})`,
          },
          sanitizedManifest: null,
          sessionProjection: null,
          targetZonePolicy,
          outerWorldAccess,
        };
      }
    }
  }

  // 3. Room capacity check
  const maxPeers = Math.max(1, Math.floor(Number(context.maxPeers ?? MAX_PARTY_PEERS)));
  const connectedPeerCount = Math.max(0, Math.floor(Number(context.connectedPeerCount ?? 0)));
  if (connectedPeerCount >= maxPeers) {
    return {
      decision: {
        accepted: false,
        handshakeId,
        code: 'ROOM_FULL',
        message: `Room "${handshake.roomId}" has reached max capacity (${maxPeers})`,
      },
      sanitizedManifest: null,
      sessionProjection: null,
      targetZonePolicy,
    };
  }

  // 4. Duplicate active passport lock check
  const activePassports =
    context.activePassportIds instanceof Set
      ? context.activePassportIds
      : new Set(Array.isArray(context.activePassportIds) ? context.activePassportIds : []);
  if (activePassports.has(manifest.passportId)) {
    return {
      decision: {
        accepted: false,
        handshakeId,
        code: 'PASSPORT_IN_USE',
        message: `CharacterPassport "${manifest.passportId}" is already active in this world session`,
      },
      sanitizedManifest: null,
      sessionProjection: null,
      targetZonePolicy,
    };
  }

  // 5. Gameplay, version-axis & plant_dev capability compatibility via reviewSeed (WP-20C / WP-20F)
  const clientWorld = isPlainObject(handshake.worldDescriptor) ? handshake.worldDescriptor : {};
  const reviewMode = context.mode ?? 'join';
  if (
    reviewMode === 'reconnect' &&
    hasOwnKey(clientWorld, 'worldId') &&
    clientWorld.worldId !== undefined &&
    clientWorld.worldId !== hostWorld.worldId
  ) {
    return {
      decision: {
        accepted: false,
        handshakeId,
        code: 'POLICY_VIOLATION',
        reason: 'cross_world_identity',
        message: `Reconnect worldId "${String(clientWorld.worldId)}" does not match host "${hostWorld.worldId}"`,
      },
      sanitizedManifest: null,
      sessionProjection: null,
      targetZonePolicy,
    };
  }

  const compat = reviewHandshakeCompatibility({
    mode: reviewMode,
    handshake,
    hostWorldDescriptor: hostWorld,
    requireGameplayManifestMatch: hostPolicy.requireGameplayManifestMatch !== false,
    allowVisualFallbackOnMissingCosmetic: hostPolicy.allowVisualFallbackOnMissingCosmetic !== false,
    supportedGeneratorVersions: context.supportedGeneratorVersions,
    supported: context.supported,
    clientProtocolCapabilities: context.clientProtocolCapabilities,
    hostProtocolCapabilities: context.hostProtocolCapabilities,
    hostCapabilities: context.hostCapabilities,
    plantDevelopment: context.plantDevelopment,
    plantDevelopmentLocked: context.plantDevelopmentLocked,
    protocolVersion: context.protocolVersion,
    requirements: context.requirements,
    available: context.available,
  });

  if (!compat.ok) {
    const code = compat.decisionCode || 'POLICY_VIOLATION';
    const isLegacyCode =
      code === 'RULESET_MISMATCH' ||
      code === 'GAMEPLAY_MANIFEST_MISMATCH' ||
      code === 'GENERATOR_VERSION_UNSUPPORTED';
    const message =
      code === 'RULESET_MISMATCH'
        ? `Client rulesetHash "${String(clientWorld.rulesetHash)}" does not match host "${hostWorld.rulesetHash}"`
        : code === 'GAMEPLAY_MANIFEST_MISMATCH'
          ? `Client gameplayManifestHash "${String(clientWorld.gameplayManifestHash)}" does not match host "${hostWorld.gameplayManifestHash}"`
          : code === 'GENERATOR_VERSION_UNSUPPORTED'
            ? `Generator version "${String(clientWorld.generatorVersion)}" is unsupported by host world`
            : `Handshake compatibility check failed (${compat.reason})`;
    return {
      decision: {
        accepted: false,
        handshakeId,
        code,
        ...(!isLegacyCode && compat.reason ? { reason: compat.reason } : {}),
        message,
      },
      sanitizedManifest: null,
      sessionProjection: null,
      targetZonePolicy,
      ...(compat.compatibility ? { compatibility: compat.compatibility } : {}),
    };
  }

  // 6. Economy trust circle isolation ('single_or_friends' vs 'verified_season')
  if (hostPolicy.economyTrustCircle === 'verified_season') {
    if (manifest.trustDomain !== 'season') {
      return {
        decision: {
          accepted: false,
          handshakeId,
          code: 'TRUST_CIRCLE_REJECTED',
          message: `Passport trustDomain "${String(manifest.trustDomain)}" cannot enter a verified_season world`,
        },
        sanitizedManifest: null,
        sessionProjection: null,
        targetZonePolicy,
      };
    }

    for (let i = 0; i < manifest.loadout.length; i += 1) {
      const item = manifest.loadout[i];
      if (item.originTrustDomain !== 'verified') {
        return {
          decision: {
            accepted: false,
            handshakeId,
            code: 'TRUST_CIRCLE_REJECTED',
            message: `Unverified item "${item.definitionId}" (${item.instanceId}, origin="${String(item.originTrustDomain)}") is barred from verified_season`,
          },
          sanitizedManifest: null,
          sessionProjection: null,
          targetZonePolicy,
        };
      }
    }
  }

  // 7. Foreign equipment & travel wallet policy check
  if (
    !hostPolicy.allowForeignEquipment &&
    !isNewcomerCompanionCarryMode(hostPolicy.carryMode) &&
    manifest.loadout.length > 0
  ) {
    return {
      decision: {
        accepted: false,
        handshakeId,
        code: 'POLICY_VIOLATION',
        message: 'Host admission policy forbids foreign equipment in non-companion carry mode',
      },
      sanitizedManifest: null,
      sessionProjection: null,
      targetZonePolicy,
    };
  }

  if (
    !hostPolicy.allowTravelWalletTransfer &&
    Number(manifest.requestedTravelFundsCp || 0) > 0
  ) {
    return {
      decision: {
        accepted: false,
        handshakeId,
        code: 'POLICY_VIOLATION',
        message: 'Host admission policy forbids cross-world wallet currency transfers',
      },
      sanitizedManifest: null,
      sessionProjection: null,
      targetZonePolicy,
    };
  }

  // 8. Missing cosmetic / visual pack graceful fallback (never rejects when fallback is allowed)
  const visualFallbackAssetIds = [];
  const clientVisualHash = isNonEmptyString(handshake.visualManifestHash)
    ? handshake.visualManifestHash.trim()
    : isNonEmptyString(clientWorld.visualManifestHash)
      ? clientWorld.visualManifestHash.trim()
      : hostWorld.visualManifestHash;

  const knownVisualSet =
    context.knownVisualAssetIds instanceof Set
      ? context.knownVisualAssetIds
      : Array.isArray(context.knownVisualAssetIds)
        ? new Set(context.knownVisualAssetIds)
        : null;

  const equippedVisuals = manifest.appearanceDescriptor?.equippedVisualIds || {};
  for (const visualId of Object.values(equippedVisuals)) {
    if (!isNonEmptyString(visualId)) continue;
    const isUnknownAsset =
      (knownVisualSet && !knownVisualSet.has(visualId)) ||
      visualId.startsWith('missing_pack_') ||
      visualId.startsWith('dlc_uninstalled_');
    if (isUnknownAsset) {
      visualFallbackAssetIds.push(visualId);
    }
  }

  if (
    isNonEmptyString(hostWorld.visualManifestHash) &&
    isNonEmptyString(clientVisualHash) &&
    clientVisualHash !== hostWorld.visualManifestHash &&
    visualFallbackAssetIds.length === 0
  ) {
    visualFallbackAssetIds.push(VISUAL_FALLBACK_PLACEHOLDER_ASSET_ID);
  }

  if (visualFallbackAssetIds.length > 0 && !hostPolicy.allowVisualFallbackOnMissingCosmetic) {
    return {
      decision: {
        accepted: false,
        handshakeId,
        code: 'POLICY_VIOLATION',
        message: `Missing cosmetic assets [${visualFallbackAssetIds.join(', ')}] and visual fallback is disabled`,
      },
      sanitizedManifest: null,
      sessionProjection: null,
      targetZonePolicy,
    };
  }

  // 9. Compute non-destructive carry-mode combat projection
  const sessionProjection = computeSessionCombatProjection(manifest, hostPolicy);
  if (isNewcomerCompanionCarryMode(hostPolicy.carryMode)) {
    // Vault carried loadout at home during companion session without deleting from CharacterPassport
    manifest.loadout = [];
  }
  if (
    hostPolicy.maxTravelWalletCp !== undefined &&
    Number(manifest.requestedTravelFundsCp || 0) > hostPolicy.maxTravelWalletCp
  ) {
    manifest.requestedTravelFundsCp = hostPolicy.maxTravelWalletCp;
  }

  const travelId = `trv_${computeFnv1a32Hex(`${hostWorld.worldId}:${manifest.passportId}:${handshakeId}`)}`;
  const assignedArrivalSocketId = isNonEmptyString(context.defaultArrivalSocketId)
    ? context.defaultArrivalSocketId.trim()
    : targetZonePolicy.realmScope === REALM_SCOPES.SHARED_HUB_PUBLIC &&
        targetZonePolicy.canonicalHubId === 'hub_grand_freeport'
      ? 'fp_arr_guest_dock'
      : 'arrival_freeport_gate_01';

  const realmDecisionMetadata =
    targetZonePolicy.realmScope === REALM_SCOPES.SHARED_HUB_PUBLIC
      ? {
          realmScope: REALM_SCOPES.SHARED_HUB_PUBLIC,
          publicShardKey: targetZonePolicy.publicShardKey,
          canonicalHubId: targetZonePolicy.canonicalHubId,
          mandatoryOnlineVisibility: true,
          allowStrangerPresence: true,
          autoJoinPublicShard: true,
        }
      : {
          realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
          mandatoryOnlineVisibility: false,
          allowStrangerPresence: false,
          ...(outerWorldAccess
            ? {
                outerWorldAccessReason: outerWorldAccess.reason,
                grantId: outerWorldAccess.grantId,
              }
            : {}),
        };

  return {
    decision: {
      accepted: true,
      handshakeId,
      code: 'ACCEPTED',
      message: 'WorldJoinHandshake accepted',
      travelId,
      assignedArrivalSocketId,
      derivedLevelSyncCap: sessionProjection.derivedLevelSyncCap,
      visualFallbackAssetIds,
      ...realmDecisionMetadata,
    },
    sanitizedManifest: manifest,
    sessionProjection,
    targetZonePolicy,
    outerWorldAccess,
    compatibility: compat.compatibility,
    plantDevelopment: compat.plantDevelopment,
  };
}

/**
 * Durable & strictly idempotent TravelReceipt ledger managing departure locks,
 * mid-session sequenced asset/progression receipts, reconnect resend queues,
 * and final return reconciliation receipts.
 */
export class TravelReceiptLedger {
  constructor(options = {}) {
    this.worldId = isNonEmptyString(options.worldId) ? options.worldId.trim() : 'world_default000000';
    /** @type {Map<string, import('../contracts/Travel.js').TravelDepartureReceipt>} */
    this._departuresByPassport = new Map();
    /** @type {Map<string, string>} passportId -> travelId */
    this._activeTravelIdByPassport = new Map();
    /** @type {Map<string, import('../contracts/Travel.js').TravelReceipt[]>} */
    this._receiptsByPassport = new Map();
    /** @type {Map<string, import('../contracts/Travel.js').TravelReceipt>} */
    this._receiptsById = new Map();
    /** @type {Map<string, import('../contracts/Travel.js').TravelReceipt>} */
    this._receiptsByTxKey = new Map();
    /** @type {Map<string, number>} */
    this._lastAckedSeqByPassport = new Map();
    /** @type {Map<string, import('../contracts/Travel.js').TravelReturnReceipt>} */
    this._returnsByTravelId = new Map();
  }

  setWorldId(worldId) {
    if (isNonEmptyString(worldId)) {
      this.worldId = worldId.trim();
    }
  }

  isPassportActive(passportId) {
    return isNonEmptyString(passportId) && this._activeTravelIdByPassport.has(passportId.trim());
  }

  getActivePassportIds() {
    return new Set(this._activeTravelIdByPassport.keys());
  }

  getActiveTravelId(passportId) {
    if (!isNonEmptyString(passportId)) return null;
    return this._activeTravelIdByPassport.get(passportId.trim()) || null;
  }

  /**
   * Issues a pre-travel TravelDepartureReceipt before a CharacterPassport enters a visited room.
   *
   * @param {object} params
   * @returns {import('../contracts/Travel.js').TravelDepartureReceipt}
   */
  createDepartureReceipt(params = {}) {
    const passportId = String(params.passportId || params.manifest?.passportId || '').trim();
    const profileId = String(params.profileId || params.manifest?.profileId || '').trim();
    const targetWorldId = isNonEmptyString(params.targetWorldId)
      ? params.targetWorldId.trim()
      : this.worldId;
    const roomId = String(params.roomId || '').trim();
    const travelId = isNonEmptyString(params.travelId)
      ? params.travelId.trim()
      : `trv_${computeFnv1a32Hex(`${targetWorldId}:${passportId}:${roomId}`)}`;
    const policy = normalizePassportAdmissionPolicy(params.admissionPolicy);
    const loadout = Array.isArray(params.manifest?.loadout) ? params.manifest.loadout : [];

    const preDepartureSnapshotChecksum = isNonEmptyString(params.preDepartureSnapshotChecksum)
      ? params.preDepartureSnapshotChecksum.trim()
      : computeCanonicalStateHash({
          passportId,
          revision: params.departurePassportRevision ?? params.manifest?.passportRevision ?? 1,
          loadoutInstanceIds: loadout.map((i) => i.instanceId),
        });

    /** @type {import('../contracts/Travel.js').TravelDepartureReceipt} */
    const departure = Object.freeze({
      version: 1,
      travelId,
      receiptId: `dep_${computeFnv1a32Hex(`${travelId}:${passportId}`)}`,
      passportId,
      profileId,
      originWorldId: isNonEmptyString(params.originWorldId) ? params.originWorldId.trim() : null,
      targetWorldId,
      roomId,
      departurePassportRevision: Math.max(
        0,
        Math.floor(Number(params.departurePassportRevision ?? params.manifest?.passportRevision ?? 1) || 1)
      ),
      preDepartureSnapshotChecksum,
      carriedInstanceIds: loadout.map((it) => it.instanceId).filter(Boolean),
      carriedCompanionIds: Array.isArray(params.manifest?.requestedCompanionIds)
        ? [...params.manifest.requestedCompanionIds]
        : [],
      transferredFundsCp: Math.max(
        0,
        Math.floor(Number(params.transferredFundsCp ?? params.manifest?.requestedTravelFundsCp ?? 0) || 0)
      ),
      admissionPolicy: policy,
      departedAtUtc: new Date().toISOString(),
    });

    this._departuresByPassport.set(passportId, departure);
    this._activeTravelIdByPassport.set(passportId, travelId);
    if (!this._receiptsByPassport.has(passportId)) {
      this._receiptsByPassport.set(passportId, []);
    }
    const baseSeq = Math.max(0, Math.floor(Number(params.initialLastAckedSeq ?? params.manifest?.lastReceiptSeq ?? 0) || 0));
    if (!this._lastAckedSeqByPassport.has(passportId)) {
      this._lastAckedSeqByPassport.set(passportId, baseSeq);
    }
    return departure;
  }

  /**
   * Issues an idempotent mid-session TravelReceipt for permanent item grants, item consumption,
   * learned skills, or permanent progression deltas.
   * Replaying the same `receiptId` or `(passportId, transactionId)` returns the exact original receipt.
   *
   * @param {object} spec
   * @returns {{ receipt: import('../contracts/Travel.js').TravelReceipt, idempotentReplay: boolean }}
   */
  issueTravelReceipt(spec = {}) {
    const passportId = String(spec.passportId || '').trim();
    if (!passportId) {
      throw new TypeError('issueTravelReceipt requires a non-empty passportId');
    }
    const travelId = isNonEmptyString(spec.travelId)
      ? spec.travelId.trim()
      : this._activeTravelIdByPassport.get(passportId) || `trv_${computeFnv1a32Hex(`${this.worldId}:${passportId}`)}`;
    const transactionId = isNonEmptyString(spec.transactionId)
      ? spec.transactionId.trim()
      : `tx_${computeFnv1a32Hex(`${travelId}:${Date.now()}`)}`;

    const txLookupKey = `${passportId}::${transactionId}`;
    if (isNonEmptyString(spec.receiptId) && this._receiptsById.has(spec.receiptId.trim())) {
      return {
        receipt: this._receiptsById.get(spec.receiptId.trim()),
        idempotentReplay: true,
      };
    }
    if (this._receiptsByTxKey.has(txLookupKey)) {
      return {
        receipt: this._receiptsByTxKey.get(txLookupKey),
        idempotentReplay: true,
      };
    }

    let list = this._receiptsByPassport.get(passportId);
    if (!list) {
      list = [];
      this._receiptsByPassport.set(passportId, list);
    }
    const prevSeq = list.length > 0 ? list[list.length - 1].sequence : (this._lastAckedSeqByPassport.get(passportId) || 0);
    const sequence = prevSeq + 1;
    const receiptId = isNonEmptyString(spec.receiptId)
      ? spec.receiptId.trim()
      : `trcpt_${computeFnv1a32Hex(`${travelId}:${passportId}:${sequence}:${transactionId}`)}`;

    const rawDelta = isPlainObject(spec.progressionDelta) ? spec.progressionDelta : {};
    /** @type {import('../contracts/Passport.js').PassportProgressionDelta} */
    const progressionDelta = {
      experienceDelta: Math.floor(Number(rawDelta.experienceDelta ?? 0) || 0),
      ...(Number.isInteger(rawDelta.levelDelta) ? { levelDelta: rawDelta.levelDelta } : {}),
      ...(isPlainObject(rawDelta.newClassLevels) ? { newClassLevels: { ...rawDelta.newClassLevels } } : {}),
      ...(Array.isArray(rawDelta.learnedSkillIds) ? { learnedSkillIds: [...rawDelta.learnedSkillIds] } : {}),
      ...(Array.isArray(rawDelta.learnedRecipeIds) ? { learnedRecipeIds: [...rawDelta.learnedRecipeIds] } : {}),
      ...(Array.isArray(rawDelta.unlockedTitleIds) ? { unlockedTitleIds: [...rawDelta.unlockedTitleIds] } : {}),
      ...(Array.isArray(rawDelta.unlockedAppearanceIds) ? { unlockedAppearanceIds: [...rawDelta.unlockedAppearanceIds] } : {}),
    };

    /** @type {import('../contracts/Travel.js').TravelReceipt} */
    const receipt = Object.freeze({
      version: 1,
      travelId,
      receiptId,
      sequence,
      passportId,
      worldId: isNonEmptyString(spec.worldId) ? spec.worldId.trim() : this.worldId,
      transactionId,
      grantedItems: Array.isArray(spec.grantedItems)
        ? spec.grantedItems.filter(isPlainObject).map((it) => sanitizePortableItemForWire(it))
        : [],
      consumedInstanceIds: Array.isArray(spec.consumedInstanceIds) ? [...spec.consumedInstanceIds] : [],
      learnedSkillIds: Array.isArray(spec.learnedSkillIds) ? [...spec.learnedSkillIds] : [],
      progressionDelta,
      ...(Array.isArray(spec.rewardReceipts) ? { rewardReceipts: deepClonePlain(spec.rewardReceipts) } : {}),
      worldRevision: Math.max(0, Math.floor(Number(spec.worldRevision ?? 1) || 1)),
      committedAtUtc: new Date().toISOString(),
    });

    list.push(receipt);
    this._receiptsById.set(receiptId, receipt);
    this._receiptsByTxKey.set(txLookupKey, receipt);

    return {
      receipt,
      idempotentReplay: false,
    };
  }

  ackReceipt(passportId, sequence) {
    if (!isNonEmptyString(passportId) || !Number.isInteger(sequence) || sequence < 0) return;
    const clean = passportId.trim();
    const prev = this._lastAckedSeqByPassport.get(clean) || 0;
    if (sequence > prev) {
      this._lastAckedSeqByPassport.set(clean, sequence);
    }
  }

  getLastAckedSeq(passportId) {
    if (!isNonEmptyString(passportId)) return 0;
    return this._lastAckedSeqByPassport.get(passportId.trim()) || 0;
  }

  /**
   * Returns all committed TravelReceipts for `passportId` with `sequence > sinceSequence`
   * so reconnecting clients recover every mid-session asset change without loss or duplication.
   *
   * @param {string} passportId
   * @param {number} [sinceSequence]
   * @returns {import('../contracts/Travel.js').TravelReceipt[]}
   */
  getMissedReceiptsSince(passportId, sinceSequence = null) {
    if (!isNonEmptyString(passportId)) return [];
    const clean = passportId.trim();
    const list = this._receiptsByPassport.get(clean) || [];
    const floorSeq =
      Number.isInteger(sinceSequence) && sinceSequence >= 0
        ? sinceSequence
        : this._lastAckedSeqByPassport.get(clean) || 0;
    return list.filter((r) => r.sequence > floorSeq).map((r) => deepClonePlain(r));
  }

  getAllReceiptsForPassport(passportId) {
    if (!isNonEmptyString(passportId)) return [];
    return (this._receiptsByPassport.get(passportId.trim()) || []).map((r) => deepClonePlain(r));
  }

  /**
   * Finalizes a visiting CharacterPassport's session and releases its active travel lock.
   *
   * @param {object} params
   * @returns {import('../contracts/Travel.js').TravelReturnReceipt | null}
   */
  releasePassportAndCreateReturnReceipt(params = {}) {
    const passportId = String(params.passportId || '').trim();
    if (!passportId) return null;

    const departure = this._departuresByPassport.get(passportId);
    const travelId =
      params.travelId ||
      this._activeTravelIdByPassport.get(passportId) ||
      departure?.travelId ||
      `trv_${computeFnv1a32Hex(`${this.worldId}:${passportId}`)}`;

    const receipts = this._receiptsByPassport.get(passportId) || [];
    const netGrantedById = new Map();
    const netConsumedSet = new Set();
    let totalExpDelta = 0;
    let totalLevelDelta = 0;
    const learnedSkillSet = new Set();

    for (let i = 0; i < receipts.length; i += 1) {
      const r = receipts[i];
      for (const item of r.grantedItems || []) {
        netGrantedById.set(item.instanceId, deepClonePlain(item));
      }
      for (const cid of r.consumedInstanceIds || []) {
        if (netGrantedById.has(cid)) {
          netGrantedById.delete(cid);
        } else {
          netConsumedSet.add(cid);
        }
      }
      for (const sk of r.learnedSkillIds || []) {
        learnedSkillSet.add(sk);
      }
      totalExpDelta += Number(r.progressionDelta?.experienceDelta || 0);
      totalLevelDelta += Number(r.progressionDelta?.levelDelta || 0);
    }

    const carriedSet = new Set(departure?.carriedInstanceIds || []);
    for (const cid of netConsumedSet) {
      carriedSet.delete(cid);
    }
    for (const gid of netGrantedById.keys()) {
      carriedSet.add(gid);
    }

    const lastSeq = receipts.length > 0 ? receipts[receipts.length - 1].sequence : (this._lastAckedSeqByPassport.get(passportId) || 0);
    const status = params.status || 'clean_return';

    /** @type {import('../contracts/Travel.js').TravelReturnReceipt} */
    const returnReceipt = Object.freeze({
      version: 1,
      travelId,
      receiptId: `ret_${computeFnv1a32Hex(`${travelId}:${passportId}:${lastSeq}`)}`,
      passportId,
      profileId: String(params.profileId || departure?.profileId || 'prof_unknown000000'),
      visitedWorldId: isNonEmptyString(params.visitedWorldId) ? params.visitedWorldId.trim() : this.worldId,
      homeWorldId: departure?.originWorldId ?? params.homeWorldId ?? null,
      status,
      lastAckedReceiptSeq: lastSeq,
      finalPassportRevision: (departure?.departurePassportRevision || 1) + receipts.length,
      returnedInstanceIds: Array.from(carriedSet),
      netGrantedItems: Array.from(netGrantedById.values()),
      netConsumedInstanceIds: Array.from(netConsumedSet),
      progressionDelta: {
        experienceDelta: totalExpDelta,
        ...(totalLevelDelta !== 0 ? { levelDelta: totalLevelDelta } : {}),
        ...(learnedSkillSet.size > 0 ? { learnedSkillIds: Array.from(learnedSkillSet) } : {}),
      },
      returnedFundsCp: Math.max(0, Math.floor(Number(params.returnedFundsCp ?? departure?.transferredFundsCp ?? 0) || 0)),
      restoredHomePosition: params.restoredHomePosition !== false,
      returnedAtUtc: new Date().toISOString(),
      ...(status === 'unverified_branch_recovery' ? { unverifiedBranchFlag: true } : {}),
    });

    this._activeTravelIdByPassport.delete(passportId);
    this._returnsByTravelId.set(travelId, returnReceipt);
    return returnReceipt;
  }
}

/**
 * Applies a TravelReceipt to a CharacterPassport with strict idempotency by `receiptId`
 * and monotonic `sequence`. Replaying the same TravelReceipt multiple times is guaranteed
 * to be a zero-mutation no-op. Temporary level_sync caps NEVER overwrite `progression.level`.
 *
 * @param {import('../contracts/Passport.js').CharacterPassport} passport
 * @param {import('../contracts/Travel.js').TravelReceipt} receipt
 * @param {Set<string>} [appliedReceiptIds]
 * @returns {{ applied: boolean, idempotentSkip: boolean, passport: import('../contracts/Passport.js').CharacterPassport }}
 */
export function applyTravelReceiptToPassportIdempotent(passport, receipt, appliedReceiptIds = null) {
  if (!isPlainObject(passport) || !isPlainObject(receipt)) {
    throw new TypeError('applyTravelReceiptToPassportIdempotent requires passport and receipt objects');
  }
  if (receipt.passportId !== passport.passportId) {
    throw new Error(`TravelReceipt passportId "${receipt.passportId}" does not match "${passport.passportId}"`);
  }

  // Track applied receipt IDs on a dedicated non-enumerable symbol/set or caller-supplied Set
  const seenSet =
    appliedReceiptIds instanceof Set
      ? appliedReceiptIds
      : Array.isArray(passport._appliedTravelReceiptIds)
        ? new Set(passport._appliedTravelReceiptIds)
        : new Set();

  if (
    seenSet.has(receipt.receiptId) ||
    (Number.isInteger(passport.lastCommittedReceiptSeq) && receipt.sequence <= passport.lastCommittedReceiptSeq)
  ) {
    return {
      applied: false,
      idempotentSkip: true,
      passport,
    };
  }

  seenSet.add(receipt.receiptId);
  if (!(appliedReceiptIds instanceof Set)) {
    Object.defineProperty(passport, '_appliedTravelReceiptIds', {
      value: Array.from(seenSet),
      writable: true,
      configurable: true,
      enumerable: false,
    });
  }

  if (!isPlainObject(passport.possessions)) {
    passport.possessions = {
      inventory: [],
      equippedBySlot: {},
      wardrobe: { unlockedGarmentIds: [], unlockedDyeIds: [], unlockedAppearanceIds: [] },
      companions: [],
      mounts: [],
      titleIds: [],
      activeTitleId: null,
      packedBlueprints: [],
    };
  }
  if (!Array.isArray(passport.possessions.inventory)) {
    passport.possessions.inventory = [];
  }

  // 1. Consume consumedInstanceIds once
  if (Array.isArray(receipt.consumedInstanceIds) && receipt.consumedInstanceIds.length > 0) {
    const consumeSet = new Set(receipt.consumedInstanceIds);
    passport.possessions.inventory = passport.possessions.inventory.filter(
      (item) => !item || !consumeSet.has(item.instanceId)
    );
    if (isPlainObject(passport.possessions.equippedBySlot)) {
      for (const [slot, instId] of Object.entries(passport.possessions.equippedBySlot)) {
        if (instId && consumeSet.has(instId)) {
          passport.possessions.equippedBySlot[slot] = null;
        }
      }
    }
  }

  // 2. Grant grantedItems with unique instanceId deduplication
  if (Array.isArray(receipt.grantedItems) && receipt.grantedItems.length > 0) {
    const existingInstanceIds = new Set(
      passport.possessions.inventory.map((it) => it?.instanceId).filter(Boolean)
    );
    for (let i = 0; i < receipt.grantedItems.length; i += 1) {
      const granted = receipt.grantedItems[i];
      if (!isPlainObject(granted)) continue;
      if (granted.instanceId && existingInstanceIds.has(granted.instanceId)) {
        continue;
      }
      passport.possessions.inventory.push(deepClonePlain(granted));
      if (granted.instanceId) {
        existingInstanceIds.add(granted.instanceId);
      }
    }
  }

  // 3. Apply permanent skills & progression deltas (never applying temporary levelSyncCap!)
  if (!isPlainObject(passport.progression)) {
    passport.progression = {
      level: 1,
      experience: 0,
      classLevels: {},
      learnedSkillIds: [],
      crystalSlots: [],
      professionProgress: [],
      recipeIds: [],
      blueprintIds: [],
    };
  }

  const allNewSkills = [
    ...(Array.isArray(receipt.learnedSkillIds) ? receipt.learnedSkillIds : []),
    ...(Array.isArray(receipt.progressionDelta?.learnedSkillIds)
      ? receipt.progressionDelta.learnedSkillIds
      : []),
  ];
  for (let i = 0; i < allNewSkills.length; i += 1) {
    const sk = allNewSkills[i];
    if (isNonEmptyString(sk) && !passport.progression.learnedSkillIds.includes(sk)) {
      passport.progression.learnedSkillIds.push(sk);
    }
  }

  if (isPlainObject(receipt.progressionDelta)) {
    const expDelta = Number(receipt.progressionDelta.experienceDelta || 0);
    if (Number.isFinite(expDelta) && expDelta !== 0) {
      passport.progression.experience = Math.max(0, (Number(passport.progression.experience) || 0) + expDelta);
    }
    if (Number.isInteger(receipt.progressionDelta.levelDelta) && receipt.progressionDelta.levelDelta !== 0) {
      passport.progression.level = Math.max(
        1,
        (Number(passport.progression.level) || 1) + receipt.progressionDelta.levelDelta
      );
    }
    if (Array.isArray(receipt.progressionDelta.learnedRecipeIds)) {
      passport.progression.recipeIds = passport.progression.recipeIds || [];
      for (const rId of receipt.progressionDelta.learnedRecipeIds) {
        if (isNonEmptyString(rId) && !passport.progression.recipeIds.includes(rId)) {
          passport.progression.recipeIds.push(rId);
        }
      }
    }
    if (Array.isArray(receipt.progressionDelta.unlockedTitleIds)) {
      passport.possessions.titleIds = passport.possessions.titleIds || [];
      for (const tId of receipt.progressionDelta.unlockedTitleIds) {
        if (isNonEmptyString(tId) && !passport.possessions.titleIds.includes(tId)) {
          passport.possessions.titleIds.push(tId);
        }
      }
    }
  }

  passport.lastCommittedReceiptSeq = Math.max(
    Number(passport.lastCommittedReceiptSeq) || 0,
    receipt.sequence
  );
  passport.revision = (Number(passport.revision) || 1) + 1;
  passport.updatedAtUtc = new Date().toISOString();

  return {
    applied: true,
    idempotentSkip: false,
    passport,
  };
}
