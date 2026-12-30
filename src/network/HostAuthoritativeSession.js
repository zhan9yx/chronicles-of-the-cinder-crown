import { roomQuests, applyRoomQuests, personalCommand } from './routes/RoomQuests.js';
import { RoomPorts } from './routes/RoomPorts.js';
import { runRegionAction } from './routes/RegionActions.js';
import { createRoomAdmission } from './routes/RoomCapabilities.js';
import {
  RoomEffects,
  WORLD_EFFECTS_CAPABILITY,
  createHostFactAdapter,
} from './routes/RoomEffects.js';
/**
 * @file src/network/HostAuthoritativeSession.js
 * Host-authoritative multiplayer session implementing MultiplayerSession (src/contracts/Multiplayer.d.ts):
 * - P0-2: Direct external host WorldSession domain service injection with strict ownership tracking
 *   (leaveRoom() and dispose() NEVER dispose externally injected host services; zero dual-ledger drift).
 * - P0-3: Partitioned incremental DeltaSyncFrame replication via RegionSubscriptionManager
 *   (completely eliminates _exportFullDomainReplicationBundle() from regular sync frames and reconnects,
 *   isolates private stashes, @internal hiddenFortune, and unrevealed secret encounters, and supports
 *   RegionCheckpoint + trailing delta reconnect catch-up).
 * - P0-5: Decoupled identity validation, WorldJoinHandshake (carry modes, economy trust circle isolation,
 *   gameplay manifest checks, cosmetic visual fallback), and idempotent sequenced TravelReceipts.
 * - W8-B7-03: Dual-Realm Visibility & Access Enforcement via RealmVisibilityPolicy — Shared L0 Public Hubs
 *   (`shared_hub_public` stranger presence) vs Private L1/L2 Outer Worlds (`private_outer_world` owner/party/grant
 *   filtering on handshake, region delta subscriptions, peer entity snapshots, and immediate revocation eviction
 *   back to `hub_grand_freeport` with idempotent TravelReceipt).
 */

import { CONTRACT_VERSION, validateCommandResult } from '../contracts/validators.js';
import { isValidIdentityId } from '../core/IdentityIds.js';
import {
  OUTER_WORLD_ACCESS_GRANTS,
  REALM_SCOPES,
  canPeerEnterOuterWorld,
  evaluatePeerVisibility,
  issueOuterWorldAccessGrant,
  revokeOuterWorldAccessGrant,
} from '../core/RealmVisibilityPolicy.js';
import { WorldClock } from '../time/index.js';
import { EconomyLedger, TransactionCoordinator } from '../domain/economy/index.js';
import { InventoryService } from '../domain/inventory/index.js';
import { CombatService } from '../domain/combat/index.js';
import { createCharacter } from '../rules/DnD5eCombatAndSpells.js';
import { QuestService } from '../domain/quests/index.js';
import {
  DEFAULT_PROTOCOL_CAPABILITIES,
  MAX_PARTY_PEERS,
  RELIABILITY_CHANNELS,
  WIRE_MESSAGE_TYPES,
  computeCanonicalStateHash,
  createChallengeNonce,
  createNetworkCommandEnvelope,
  roundDeterministic,
  sha256HexIsomorphic,
  validateNetworkCommandEnvelope,
} from './WireProtocol.js';
import { yawToQuat } from './ClientReplicator3D.js';
import {
  RegionSubscriptionManager,
  formatRegionKey,
  normalizeRegionKey,
  resolveRegionKeyFromPosition,
} from './RegionSubscriptionManager.js';
import {
  DEFAULT_PASSPORT_ADMISSION_POLICY,
  PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE,
  TravelReceiptLedger,
  applyTravelReceiptToPassportIdempotent,
  buildPassportJoinManifest,
  computeSessionCombatProjection,
  createDefaultWorldDescriptor,
  evaluateWorldJoinHandshake,
  normalizePassportAdmissionPolicy,
  resolveNetworkZonePolicy,
  validateJoinIdentityDecoupling,
} from './WorldJoinHandshake.js';

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isServiceObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function deepCloneJson(v) {
  if (v === undefined) return undefined;
  return JSON.parse(JSON.stringify(v));
}

const RAID_QUERY_DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const RAID_QUERY_SCOPE_KEYS = new Set(['roomId', 'epoch', 'encounterId', 'raidEpoch', 'worldId']);
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const failRaidQuery = (reason) => Object.freeze({ ok: false, reason });
const isNonEmptyTrimmed = (v) => typeof v === 'string' && v.length > 0 && v.trim() === v;

function isStrictPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnDataField(obj, key) {
  if (!hasOwn(obj, key)) return { present: false, valid: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
    return { present: true, valid: false, value: undefined };
  }
  return { present: true, valid: true, value: desc.value };
}

function copyOptionalOwnDescriptors(target, source, keys) {
  if (!source || typeof source !== 'object') return;
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!hasOwn(source, key)) continue;
    const desc = Object.getOwnPropertyDescriptor(source, key);
    if (!desc) continue;
    if (!hasOwn(desc, 'value')) {
      Object.defineProperty(target, key, desc);
    } else if (!desc.enumerable) {
      Object.defineProperty(target, key, desc);
    } else if (desc.value !== undefined) {
      target[key] = desc.value;
    }
  }
}

function cloneShallowPlainSpec(rawSpec) {
  if (rawSpec === undefined) return { ok: true, value: {} };
  if (!isStrictPlainRecord(rawSpec)) return { ok: false };
  const keys = Reflect.ownKeys(rawSpec);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || RAID_QUERY_DANGEROUS_KEYS.has(k)) return { ok: false };
    const field = readOwnDataField(rawSpec, k);
    if (!field.valid) return { ok: false };
    out[k] = field.value;
  }
  return { ok: true, value: out };
}

function isSyncFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag !== '[object AsyncFunction]' &&
    tag !== '[object GeneratorFunction]' &&
    tag !== '[object AsyncGeneratorFunction]'
  );
}

function mapAdmissionRejectionCode(reason, decisionCode = null) {
  if (reason === 'private_world_invite_required') return PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE;
  if (reason === 'invalid_reconnect_token') return 'INVALID_RECONNECT_TOKEN';
  if (isNonEmptyString(decisionCode)) return decisionCode.trim();
  return 'POLICY_VIOLATION';
}

function toOptionalRegionActorId(actorId) {
  return isNonEmptyString(actorId) && isValidIdentityId(actorId.trim(), 'actor')
    ? actorId.trim()
    : null;
}

function parseRaidQueryScope(scope) {
  if (scope === undefined) return { ok: true, value: {} };
  if (!isStrictPlainRecord(scope)) return failRaidQuery('invalid_scope');
  const keys = Reflect.ownKeys(scope);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return failRaidQuery('invalid_field_key');
    if (RAID_QUERY_DANGEROUS_KEYS.has(k)) return failRaidQuery('dangerous_property');
    if (!RAID_QUERY_SCOPE_KEYS.has(k)) return failRaidQuery('unknown_field');
    const field = readOwnDataField(scope, k);
    if (!field.valid) return failRaidQuery('invalid_scope');
    out[k] = field.value;
  }
  return { ok: true, value: out };
}

export class HostAuthoritativeSession {
  /**
   * @param {object} options
   * @param {import('./TransportLayer.js').TransportLayer} options.transport
   */
  constructor(options = {}) {
    if (!options.transport) {
      throw new TypeError('HostAuthoritativeSession requires a TransportLayer instance');
    }
    this._raidCompanions = options.getRaidCompanions ?? (()=>[]);
    this._raidEpoch = 0;
    this._combatProjectionVersion = 0;
    this._combatActor = options.getCombatActor ?? (()=>null);
    this.transport = options.transport;
    this._configuredRole =
      options.role === 'host' || options.role === 'client' ? options.role : 'offline';

    /** @type {import('../contracts/Multiplayer.js').NetworkRole} */
    this._role = 'offline';
    this._roomId = null;
    this._localPeerId = isNonEmptyString(options.localPeerId)
      ? options.localPeerId.trim()
      : this.transport.localPeerId;
    this._localActorId = isNonEmptyString(options.localActorId)
      ? options.localActorId.trim()
      : `actor_${this._localPeerId}`;
    this._displayName = isNonEmptyString(options.displayName)
      ? options.displayName.trim()
      : isNonEmptyString(options.passport?.identity?.name)
        ? options.passport.identity.name.trim()
        : this._localPeerId;
    this._configuredHostPeerId = isNonEmptyString(options.hostPeerId) ? options.hostPeerId.trim() : null;
    this._hostPeerId = this._configuredHostPeerId;
    this._replicator3D = options.replicator3D || null;
    this._sharedHubPresenceChannel = null;

    this._sessionTag = isNonEmptyString(options.sessionId)
      ? options.sessionId.trim()
      : `mp_session_${this._localPeerId}`;

    // WorldDescriptor, AdmissionPolicy, Decoupled Passport & Protocol Capabilities (Wave 8 W8-B6-05 / W8-B7-03)
    const ws = isServiceObject(options.worldSession)
      ? options.worldSession
      : isServiceObject(options.services)
        ? options.services
        : null;

    this._worldDescriptor = createDefaultWorldDescriptor(
      options.worldDescriptor || ws?.worldDescriptor || {}
    );
    this._admissionPolicy = normalizePassportAdmissionPolicy(
      options.admissionPolicy || ws?.admissionPolicy || DEFAULT_PASSPORT_ADMISSION_POLICY
    );
    const rawCaps = isPlainObject(options.protocolCapabilities) ? options.protocolCapabilities : {};
    const explicitFeatureIds = Array.isArray(rawCaps.supportedFeatureIds)
      ? [...rawCaps.supportedFeatureIds]
      : null;
    const featureIds = explicitFeatureIds
      ? explicitFeatureIds
      : rawCaps.supportsWorldEffects === false || options.worldEffects === false
        ? [...DEFAULT_PROTOCOL_CAPABILITIES.supportedFeatureIds]
        : [...DEFAULT_PROTOCOL_CAPABILITIES.supportedFeatureIds, WORLD_EFFECTS_CAPABILITY];
    this._protocolCapabilities = Object.freeze({
      ...DEFAULT_PROTOCOL_CAPABILITIES,
      ...rawCaps,
      supportedFeatureIds: Object.freeze(featureIds),
    });
    this._supportedGeneratorVersions = Array.isArray(options.supportedGeneratorVersions)
      ? [...options.supportedGeneratorVersions]
      : [this._worldDescriptor.generatorVersion];
    this._defaultAdmissionLocked = hasOwn(options, 'locked') ? options.locked === true : false;
    this._hostEpochSynced = false;

    const customRegionCheckDesc = Object.getOwnPropertyDescriptor(options, 'checkRegionAccess');
    const admissionProtoCaps =
      explicitFeatureIds !== null
        ? this._protocolCapabilities
        : { wireVersion: this._protocolCapabilities.wireVersion };
    const admissionOptions = {
      releaseLease: (actorId, reason) => this._ports?.release(actorId, reason) ?? false,
      explicitCapabilities: explicitFeatureIds !== null,
      protocolCapabilities: admissionProtoCaps,
      supportedGeneratorVersions: this._supportedGeneratorVersions,
    };
    if (customRegionCheckDesc && !hasOwn(customRegionCheckDesc, 'value')) {
      Object.defineProperty(admissionOptions, 'checkRegionAccess', customRegionCheckDesc);
    } else if (customRegionCheckDesc && customRegionCheckDesc.value !== undefined) {
      const customCheck = customRegionCheckDesc.value;
      if (!isSyncFunction(customCheck)) {
        admissionOptions.checkRegionAccess = customCheck;
      } else {
        admissionOptions.checkRegionAccess = (peerId, regionKey, meta) => {
          const baseAllowed = this._checkAdmissionRegionAccess(peerId, regionKey, meta);
          if (baseAllowed !== true) return baseAllowed;
          return customCheck(peerId, regionKey, meta);
        };
      }
    } else {
      admissionOptions.checkRegionAccess = (peerId, regionKey, meta) =>
        this._checkAdmissionRegionAccess(peerId, regionKey, meta);
    }
    copyOptionalOwnDescriptors(admissionOptions, options, [
      'plantDevelopment',
      'supported',
      'clientCapabilities',
      'now',
      'checkOuterWorldAccess',
      'explicitCapabilities',
    ]);
    this._admission = createRoomAdmission(admissionOptions);
    this._ports = new RoomPorts(this, options.getAtomicWorld, this._admission);
    this._effects = new RoomEffects(this, options);
    this._knownVisualAssetIds =
      options.knownVisualAssetIds instanceof Set
        ? new Set(options.knownVisualAssetIds)
        : Array.isArray(options.knownVisualAssetIds)
          ? new Set(options.knownVisualAssetIds)
          : null;

    this._profileId = isNonEmptyString(options.profileId)
      ? options.profileId.trim()
      : isNonEmptyString(options.passport?.profileId)
        ? options.passport.profileId.trim()
        : null;
    this._passportId = isNonEmptyString(options.passportId)
      ? options.passportId.trim()
      : isNonEmptyString(options.passport?.passportId)
        ? options.passport.passportId.trim()
        : null;
    this._attachedCharacterPassport = isPlainObject(options.passport) ? options.passport : null;
    this._autoApplyTravelReceipts = options.autoApplyTravelReceipts !== false;

    // Dual-Realm Visibility & Private Outer World Authorization State (W8-B7-03)
    this._ownerPassportId = isNonEmptyString(options.ownerPassportId)
      ? options.ownerPassportId.trim()
      : isNonEmptyString(this._worldDescriptor.ownerPassportId)
        ? this._worldDescriptor.ownerPassportId.trim()
        : null;
    this._dualRealmEnforced = Boolean(
      options.enforceDualRealm === true ||
        options.dualRealmMode === true ||
        this._ownerPassportId ||
        isNonEmptyString(options.hubId) ||
        isNonEmptyString(options.settlementId) ||
        isNonEmptyString(options.topologyLayer) ||
        Array.isArray(options.accessGrants) ||
        Array.isArray(options.partyMemberPassportIds)
    );
    /** @type {ReadonlyArray<object>} */
    this._accessGrants = Object.freeze(
      Array.isArray(options.accessGrants) ? [...options.accessGrants] : []
    );
    /** @type {Set<string>} */
    this._partyMemberPassportIds = new Set(
      Array.isArray(options.partyMemberPassportIds) ? options.partyMemberPassportIds : []
    );
    this._partyLeaderPassportId = isNonEmptyString(options.partyLeaderPassportId)
      ? options.partyLeaderPassportId.trim()
      : this._ownerPassportId;
    /** @type {Map<string, Readonly<object>>} peerId -> resolvedZonePolicy */
    this._zonePolicyByPeerId = new Map();
    this._lastEvictionNotice = null;
    this._evictionListeners = new Set();

    // P0-2: Direct injection of external host WorldSession domain services with ownership tracking
    const extClock = options.worldClock || options.clock || ws?.worldClock || ws?.clock || null;
    const extEconomy = options.economyLedger || options.economy || ws?.economyLedger || ws?.economy || null;
    const extInventory =
      options.inventoryService || options.inventory || ws?.inventoryService || ws?.inventory || null;
    const extTx = options.transactionCoordinator || ws?.transactionCoordinator || null;
    const extCombat = options.combatService || options.combat || ws?.combatService || ws?.combat || null;
    const extQuestCandidate =
      options.questService ||
      (!Array.isArray(options.quests) && isServiceObject(options.quests) ? options.quests : null) ||
      ws?.questService ||
      (!Array.isArray(ws?.quests) && isServiceObject(ws?.quests) ? ws.quests : null) ||
      null;
    const extRegionDeltaStore = options.regionDeltaStore || ws?.regionDeltaStore || null;
    const extRewardGrantService = options.rewardGrantService || ws?.rewardGrantService || null;

    this._serviceOwnership = {
      worldClock: isServiceObject(extClock) ? 'external' : 'internal',
      economyLedger: isServiceObject(extEconomy) ? 'external' : 'internal',
      inventoryService: isServiceObject(extInventory) ? 'external' : 'internal',
      transactionCoordinator: isServiceObject(extTx) ? 'external' : 'internal',
      combatService: isServiceObject(extCombat) ? 'external' : 'internal',
      questService: isServiceObject(extQuestCandidate) ? 'external' : 'internal',
      regionDeltaStore: isServiceObject(extRegionDeltaStore) ? 'external' : 'none',
      rewardGrantService: isServiceObject(extRewardGrantService) ? 'external' : 'none',
    };

    this.worldClock = isServiceObject(extClock)
      ? extClock
      : new WorldClock({
          totalGameSeconds: Number(options.initialWorldClockSeconds ?? 36000),
          baseRate: Number(options.clockBaseRate ?? 60),
        });

    this.economyLedger = isServiceObject(extEconomy)
      ? extEconomy
      : new EconomyLedger({
          sessionId: this._sessionTag,
          clock: this.worldClock,
        });

    this.inventoryService = isServiceObject(extInventory)
      ? extInventory
      : new InventoryService({
          sessionId: this._sessionTag,
        });

    this.transactionCoordinator = isServiceObject(extTx)
      ? extTx
      : new TransactionCoordinator({
          economyLedger: this.economyLedger,
          inventoryService: this.inventoryService,
          sessionId: this._sessionTag,
        });

    this.combatService = isServiceObject(extCombat)
      ? extCombat
      : new CombatService({
          sessionId: this._sessionTag,
          seed: String(options.seed || 'CINDER-MP-COMBAT-V1'),
          enforceTurnOrder: true,
        });

    this.questService = isServiceObject(extQuestCandidate)
      ? extQuestCandidate
      : new QuestService({
          sessionId: this._sessionTag,
          autoSubscribeEvents: false,
          onDispatchRewardSettlement: (settlement) => this._settleQuestRewardsOnHost(settlement),
        });

    this.regionDeltaStore = extRegionDeltaStore;
    this.rewardGrantService = extRewardGrantService;

    // Quest definition catalog (replicated incrementally on quest registration/accept, NOT every frame)
    this._questDefinitionsById = new Map();
    const initialQuestDefs = Array.isArray(options.quests)
      ? options.quests
      : Array.isArray(options.questDefinitions)
        ? options.questDefinitions
        : [];
    if (initialQuestDefs.length > 0) {
      if (typeof this.questService.registerQuests === 'function') {
        this.questService.registerQuests(initialQuestDefs);
      } else if (typeof this.questService.registerQuest === 'function') {
        for (const q of initialQuestDefs) this.questService.registerQuest(q);
      }
      for (const q of initialQuestDefs) {
        if (q && (q.id || q.questId)) {
          this._questDefinitionsById.set(String(q.id || q.questId), deepCloneJson(q));
        }
      }
    }

    // Partitioned RegionSubscriptionManager & TravelReceiptLedger
    this.regionSubscriptionManager = new RegionSubscriptionManager({
      worldId: this._worldDescriptor.worldId,
      regionSpanMeters: Number(options.regionSpanMeters ?? 128),
      autoGridAdjacency: Boolean(options.autoGridAdjacency),
      maxRetainedPatchesPerRegion: Number(options.maxRetainedPatchesPerRegion ?? 48),
      maxRetainedBytesPerRegion: Number(options.maxRetainedBytesPerRegion ?? 131072),
      checkpointIntervalRevisions: Number(options.checkpointIntervalRevisions ?? 16),
      externalRegionDeltaStore: this.regionDeltaStore,
      enforceOuterWorldAccess: this._dualRealmEnforced,
      ownerPassportId: this._ownerPassportId,
      accessGrants: this._accessGrants,
      partyMemberPassportIds: Array.from(this._partyMemberPassportIds),
      partyLeaderPassportId: this._partyLeaderPassportId,
    });

    this.travelReceiptLedger = new TravelReceiptLedger({
      worldId: this._worldDescriptor.worldId,
    });

    // Host-private state isolated 100% from wire replication (P0-3 privacy redlines)
    /** @type {Map<string, Array<object>>} */
    this._privateStashesByActor = new Map();
    /** @type {Map<string, object>} */
    this._hiddenFortuneByActor = new Map();
    /** @type {Map<string, { regionKey: object, encounterId: string, revealed: boolean, secretData: object, publicData: object | null }>} */
    this._secretEncountersById = new Map();

    // Peer table, 3D actor snapshots, session combat projections, appearance revision cache
    /** @type {Map<string, import('../contracts/Multiplayer.js').PeerIdentity>} */
    this._peersById = new Map();
    /** @type {Map<string, import('../contracts/Multiplayer.js').PeerActorSnapshot & { visualFallbackAssetIds?: string[] }>} */
    this._actorSnapshotsByPeerId = new Map();
    /** @type {Map<string, object>} */
    this._sessionProjectionByPeerId = new Map();
    /** @type {Map<string, { appearanceHash: string, equipmentRevision: number, fallbackKey: string }>} */
    this._lastBroadcastAppearanceByPeer = new Map();

    /** @type {Map<string, { dropId: string, itemId: string, quantity: number, position: object, regionKey: object, claimedByActorId: string | null, claimedByPeerId: string | null, claimedByCommandId: string | null, claimedAtRevision: number | null }>} */
    this._worldLootDrops = new Map();
    this._combatSummary = {
      inCombat: false,
      encounterId: null,
      round: 0,
      activeCombatantId: null,
      initiativeOrder: [],
      combatants: {},
    };

    this._serverRevision = 0;
    this._frameSeq = 0;
    this._hostStartRealMs = Date.now();
    this._lastStateHash = null;

    // Client command sequencing, TravelReceipt tracking & Host idempotency / reconnect vaults
    this._localClientSeq = 0;
    this._reconnectToken = null;
    this._lastAckedServerRevision = 0;
    this._lastAckedTravelReceiptSeq = Math.max(
      0,
      Math.floor(Number(this._attachedCharacterPassport?.lastCommittedReceiptSeq ?? 0) || 0)
    );
    /** @type {Set<string>} */
    this._appliedTravelReceiptIds = new Set();
    /** @type {Array<import('../contracts/Travel.js').TravelReceipt>} */
    this._receivedTravelReceipts = [];
    this._lastJoinDecision = null;
    this._lastDepartureReceipt = null;
    this._lastReturnReceipt = null;
    this._lastReconnectCatchupEnvelope = null;

    /** @type {Record<string, number>} */
    this._ackedCommandSeqByPeer = {};
    /** @type {Map<string, object>} */
    this._commandReceiptsById = new Map();
    /** @type {Map<string, { clientId: string, clientSeq: number, fingerprint: string }>} */
    this._commandReceiptMetaById = new Map();
    /** @type {Map<string, object>} */
    this._commandReceiptsByPeerSeq = new Map();
    /** @type {Map<string, { peerId: string, actorId: string, passportId: string | null, profileId: string | null, displayName: string, reconnectToken: string }>} */
    this._reconnectVaultByPeerId = new Map();

    this._maxRevisionDeltaLogEntries = Math.max(8, Math.floor(Number(options.maxRevisionDeltaLogEntries ?? 512)));
    /** @type {Array<{ revision: number, frameSeq: number, commandId: string, events: Array<object>, mutations: Array<object> }>} */
    this._revisionDeltaLog = [];
    this._domainEventSeq = 0;

    /** @type {Map<string, { envelope: object, promise: Promise<any>, resolve: Function, reject: Function, retryTimer: any, timeoutTimer: any }>} */
    this._pendingClientCommands = new Map();
    this._pendingCommandResolvesAwaitingRevision = [];
    this._outboundStreamSeqByPeer = new Map();
    this._cachedWelcomePacketByPeer = new Map();
    this._cachedReconnectBundleByPeer = new Map();
    this._reconnectAttemptSeq = 0;
    this._expectedPeerStreamSeq = 1;
    this._inboundStreamHoldback = new Map();
    this._pendingJoinPromise = null;
    this._pendingReconnectTimer = null;

    this._syncFrameListeners = new Set();
    this._travelReceiptListeners = new Set();
    this._disposed = false;

    if (options.hubPresenceChannel) {
      this.attachSharedHubPresenceChannel(options.hubPresenceChannel);
    }

    this._unsubTransportMsg = this.transport.onMessage((pkt) => this._handleTransportPacket(pkt));
    this._unsubTransportReconnect = this.transport.onTransportReconnected(() => {
      this._initiateAutomaticReconnectRecovery();
    });
    this._unsubTransportState =
      typeof this.transport.onStateChange === 'function'
        ? this.transport.onStateChange((nextState) => {
            if (
              !this._disposed &&
              this._role === 'client' &&
              this._roomId &&
              (nextState === 'RECONNECTING' || nextState === 'DISCONNECTED') &&
              this._admission?.role === 'client' &&
              this._admission.phase === 'connected'
            ) {
              this._admission.markClientDisconnected();
            }
          })
        : null;
  }

  getCombatProjection(lastVersion) {
    if (lastVersion===this._combatProjectionVersion) return null;
    return {version:this._combatProjectionVersion,combat:deepCloneJson(this._combatSummary)};
  }

  get portScene() { return this._ports.projection; }

  get worldEffectsView() { return this._effects.view; }

  get worldEffectsStatus() { return this._effects.status(); }

  /**
   * Returns the active room's deeply frozen, read-only plant development agreement
   * (`{ worldId, roomId, epoch, version, digest }`) or `null` when offline, disposed,
   * unlocked, legacy, or reconnecting (consumed by WP-20R / RoomPorts).
   *
   * @returns {Readonly<{ worldId: string, roomId: string, epoch: string, version: number, digest: string }> | null}
   */
  plantDevelopmentAgreement() {
    return this._admission ? this._admission.plantDevelopmentAgreement() : null;
  }

  _getNormalizedPartyPassportIds() {
    const out = [];
    for (const id of this._partyMemberPassportIds) {
      if (isNonEmptyString(id)) out.push(id.trim());
    }
    return out;
  }

  _checkAdmissionRegionAccess(peerId, regionKey, meta) {
    if (peerId === this._localPeerId) return true;
    if (!this._dualRealmEnforced || !this.regionSubscriptionManager) return true;
    const res = this.regionSubscriptionManager.canPeerSubscribeToRegion(peerId, regionKey, {
      passportId: meta?.passportId ?? this._peersById?.get(peerId)?.passportId ?? null,
      nowMs: meta?.nowMs,
      isTransitioningActive: meta?.mode === 'join' || meta?.mode === 'reconnect',
    });
    return res?.allowed === true ? true : { allowed: false, reason: res?.reason || 'region_access_denied' };
  }

  _effectiveHostCapabilities() {
    const base = this._effects.effectiveHostCapabilities();
    return this._admission ? this._admission.effectiveProtocolCapabilities(base) : base;
  }

  _effectiveClientProtocolCapabilities() {
    const base = this._protocolCapabilities;
    return this._admission ? this._admission.effectiveProtocolCapabilities(base) : base;
  }

  _effectiveClientCapabilitiesList() {
    const base = Array.isArray(this._protocolCapabilities.supportedFeatureIds)
      ? this._protocolCapabilities.supportedFeatureIds
      : [];
    const projected = this._admission ? this._admission.effectiveClientCapabilities(base) : base;
    return Array.isArray(projected) ? [...projected] : [];
  }

  _shouldEmitAdmissionEpoch() {
    if (!this._admission?.epoch) return false;
    if (this._admission.plantDevelopmentAgreement() !== null) return true;
    const st = this._admission.status();
    return st.localPlantDevelopment !== null || this._effects.hostEnabled();
  }

  _extractPacketEpoch(pkt) {
    if (!isPlainObject(pkt)) return undefined;
    const direct = readOwnDataField(pkt, 'epoch');
    if (direct.valid && direct.present && direct.value !== undefined) return direct.value;
    const containers = ['frame', 'syncFrame', 'initialBootstrap', 'scopedPartyCheckpoint'];
    for (let i = 0; i < containers.length; i += 1) {
      const outer = readOwnDataField(pkt, containers[i]);
      if (!outer.valid || !isPlainObject(outer.value)) continue;
      const eff = readOwnDataField(outer.value, 'worldEffects');
      if (!eff.valid || !isPlainObject(eff.value)) continue;
      const ep = readOwnDataField(eff.value, 'epoch');
      if (ep.valid && ep.present && ep.value !== undefined) return ep.value;
    }
    const directEff = readOwnDataField(pkt, 'worldEffects');
    if (directEff.valid && isPlainObject(directEff.value)) {
      const ep = readOwnDataField(directEff.value, 'epoch');
      if (ep.valid && ep.present && ep.value !== undefined) return ep.value;
    }
    return undefined;
  }

  _runHostRegionAction({ stage, services = undefined }) {
    return runRegionAction({
      prepare: (regionKey, spec) => this.regionSubscriptionManager.prepareOperation(regionKey, spec),
      stage,
      ...(Array.isArray(services) && services.length > 0 ? { services } : {}),
    });
  }

  _publishHostRegionOperation(regionKey, op) {
    this._serverRevision += 1;
    const ev = this._nextDomainEvent('world/region_delta', 'world', op.actorId || this._localActorId, null, {
      regionId: regionKey.regionId,
      domainId: regionKey.domainId,
      floorId: regionKey.floorId,
      opId: op.opId,
      kind: op.kind,
      entityId: op.entityId,
    });
    const { baseFrame, allPatches } = this._buildAuthoritativeSyncFrame([ev], {
      regionScopedEventKey: regionKey,
    });
    this._appendRevisionDeltaLog(this._serverRevision, baseFrame.frameSeq, `regop_${op.opId}`, [ev], []);
    this._broadcastSyncFrameFromHost(baseFrame, allPatches, []);
    const hostScopedFrame = this._dualRealmEnforced
      ? this._scopeSyncFrameForPeer(baseFrame, allPatches, [], this._localPeerId)
      : baseFrame;
    this._emitSyncFrame(hostScopedFrame);
  }

  // Clock-only changes (fuel exhaustion, cooling, regrowth) do not produce a
  // player command. Use the normal scoped channel, including visibility loss.
  syncPortChanges() {
    if (!this._roomId || this._role!=='host' || this._peersById.size<2) return;
    if (!this._ports.changed() && !this._effects.changed()) return;
    const {baseFrame,allPatches}=this._buildAuthoritativeSyncFrame([]);
    this._broadcastSyncFrameFromHost(baseFrame,allPatches,[]);
  }

  syncWorldEffects() {
    if (!this._roomId || this._role !== 'host' || this._peersById.size < 2) return false;
    if (!this._effects.changed()) return false;
    const { baseFrame, allPatches } = this._buildAuthoritativeSyncFrame([]);
    this._broadcastSyncFrameFromHost(baseFrame, allPatches, []);
    return true;
  }

  requestWorldEffectsRebuild() {
    return this._effects.requestRebuild();
  }

  _releaseHostRaid() {
    if (this._hostRaid && this.combatService?.engine?.inCombat) {
      this.combatService.engine.turnCoordinator.endEncounter({ ended: true, winnerFaction: 'party_escaped' });
    }
    if (this._hostRaid) {
      this._hostRaid.dispose();
      this._hostRaid = null;
      this._raidEpoch += 1;
      return true;
    }
    return false;
  }

  _resolveActiveRaidForQuery(scope) {
    if (this._disposed) return failRaidQuery('disposed');
    if (this._role !== 'host' || !isNonEmptyTrimmed(this._roomId)) {
      return failRaidQuery('not_host_authority');
    }
    const parsed = parseRaidQueryScope(scope);
    if (!parsed.ok) return parsed;
    const s = parsed.value;
    if (s.roomId !== undefined && (!isNonEmptyTrimmed(s.roomId) || s.roomId !== this._roomId)) {
      return failRaidQuery('room_mismatch');
    }
    if (s.epoch !== undefined && (!isNonEmptyTrimmed(s.epoch) || s.epoch !== this._effects?.epoch)) {
      return failRaidQuery('epoch_mismatch');
    }
    if (
      s.raidEpoch !== undefined &&
      (!Number.isSafeInteger(s.raidEpoch) || s.raidEpoch < 0 || s.raidEpoch !== this._raidEpoch)
    ) {
      return failRaidQuery('stale_encounter');
    }
    const raid = this._hostRaid;
    if (!raid || typeof raid.readCombatRows !== 'function') {
      return failRaidQuery('no_active_raid');
    }
    const encounterId = raid.raid?.roster?.raidId ?? null;
    if (!isNonEmptyTrimmed(encounterId)) {
      return failRaidQuery('no_active_raid');
    }
    if (s.encounterId !== undefined && (!isNonEmptyTrimmed(s.encounterId) || s.encounterId !== encounterId)) {
      return failRaidQuery('stale_encounter');
    }
    const systems = this._effects?.getSystems?.() ?? null;
    const descriptorWorldId = isNonEmptyTrimmed(this._worldDescriptor?.worldId)
      ? this._worldDescriptor.worldId
      : null;
    if (systems && descriptorWorldId && systems.worldId !== descriptorWorldId) {
      return failRaidQuery('cross_world_identity');
    }
    const worldId = systems?.worldId ?? descriptorWorldId;
    if (!isNonEmptyTrimmed(worldId)) {
      return failRaidQuery('missing_world_id');
    }
    if (s.worldId !== undefined && (!isNonEmptyTrimmed(s.worldId) || s.worldId !== worldId)) {
      return failRaidQuery('cross_world_identity');
    }
    return { ok: true, raid, encounterId, raidEpoch: this._raidEpoch, worldId };
  }

  // Restricted host-local single-actor read of ephemeral raid combatRows.
  // Rejects guests, offline/disposed sessions, cross-world frames, and stale room/raid scopes.
  readRaidCombatRows(actorId, frame, scope = undefined) {
    const resolved = this._resolveActiveRaidForQuery(scope);
    if (!resolved.ok) return resolved;
    if (!isNonEmptyTrimmed(actorId)) return failRaidQuery('invalid_actor_id');
    if (actorId.startsWith('port/') || actorId.startsWith('system/')) {
      return failRaidQuery('unauthorized_actor');
    }
    if (!isStrictPlainRecord(frame)) return failRaidQuery('invalid_frame');
    const worldField = readOwnDataField(frame, 'worldId');
    if (!worldField.present || !worldField.valid || !isNonEmptyTrimmed(worldField.value)) {
      return failRaidQuery('invalid_frame');
    }
    if (worldField.value !== resolved.worldId) return failRaidQuery('cross_world_identity');
    const authField = readOwnDataField(frame, 'authority');
    if (authField.present) {
      if (!authField.valid) return failRaidQuery('invalid_frame');
      if (authField.value === 'guest' || authField.value === 'solo') return failRaidQuery('not_host_authority');
      if (authField.value !== 'host') return failRaidQuery('invalid_frame');
    }
    return resolved.raid.readCombatRows(actorId, frame, {
      encounterId: resolved.encounterId,
      raidEpoch: resolved.raidEpoch,
      worldId: resolved.worldId,
    });
  }

  // Minimal host-local descriptor for a valid active raid participant (no conditions or private NPC data).
  readRaidCombatant(actorId, worldId, scope = undefined) {
    const resolved = this._resolveActiveRaidForQuery(scope);
    if (!resolved.ok) return null;
    if (!isNonEmptyTrimmed(actorId) || actorId.startsWith('port/') || actorId.startsWith('system/')) {
      return null;
    }
    if (!isNonEmptyTrimmed(worldId) || worldId !== resolved.worldId) return null;
    if (typeof resolved.raid.readCombatant !== 'function') return null;
    return resolved.raid.readCombatant(actorId, {
      encounterId: resolved.encounterId,
      raidEpoch: resolved.raidEpoch,
      worldId: resolved.worldId,
    });
  }

  get roomId() {
    return this._roomId;
  }

  get localPeerId() {
    return this._localPeerId;
  }

  get localActorId() {
    return this._localActorId;
  }

  get role() {
    return this._role;
  }

  get passportId() {
    return this._passportId;
  }

  get profileId() {
    return this._profileId;
  }

  get ownerPassportId() {
    return this._ownerPassportId;
  }

  get dualRealmEnforced() {
    return this._dualRealmEnforced;
  }

  get worldDescriptor() {
    return this._worldDescriptor;
  }

  get admissionPolicy() {
    return this._admissionPolicy;
  }

  get protocolCapabilities() {
    return this._admission
      ? this._admission.effectiveProtocolCapabilities(this._protocolCapabilities)
      : this._protocolCapabilities;
  }

  get serverRevision() {
    return this._serverRevision;
  }

  get lastFrameSeq() {
    return this._frameSeq;
  }

  get lastStateHash() {
    return this._lastStateHash;
  }

  get reconnectToken() {
    return this._reconnectToken;
  }

  get lastJoinDecision() {
    return this._lastJoinDecision;
  }

  get lastDepartureReceipt() {
    return this._lastDepartureReceipt;
  }

  get lastReturnReceipt() {
    return this._lastReturnReceipt;
  }

  get lastReconnectCatchupEnvelope() {
    return this._lastReconnectCatchupEnvelope;
  }

  get lastEvictionNotice() {
    return this._lastEvictionNotice;
  }

  get activeZonePolicy() {
    return this._zonePolicyByPeerId.get(this._localPeerId) || null;
  }

  getAccessGrants() {
    return this._accessGrants;
  }

  getPartyMemberPassportIds() {
    return Object.freeze(Array.from(this._partyMemberPassportIds));
  }

  getPeerZonePolicy(peerId = this._localPeerId) {
    return this._zonePolicyByPeerId.get(peerId) || null;
  }

  getServiceOwnership() {
    return Object.freeze({ ...this._serviceOwnership });
  }

  getSessionCombatProjection(peerId = this._localPeerId) {
    return this._sessionProjectionByPeerId.get(peerId) || null;
  }

  getReceivedTravelReceipts() {
    return this._receivedTravelReceipts.map((r) => deepCloneJson(r));
  }

  onTravelReceipt(listener) {
    if (typeof listener !== 'function') return () => {};
    this._travelReceiptListeners.add(listener);
    return () => {
      this._travelReceiptListeners.delete(listener);
    };
  }

  onOuterWorldEviction(listener) {
    if (typeof listener !== 'function') return () => {};
    this._evictionListeners.add(listener);
    return () => {
      this._evictionListeners.delete(listener);
    };
  }

  attachReplicator3D(replicator) {
    this._replicator3D = replicator || null;
    if (this._replicator3D && typeof this._replicator3D.setLocalIdentity === 'function') {
      this._replicator3D.setLocalIdentity(this._localPeerId, this._localActorId);
    }
  }

  /**
   * Attaches a SharedHubPresenceChannel so L0 hub party invites, friend/estate passes,
   * and revocations synchronize directly with HostAuthoritativeSession's outer-world gates.
   */
  attachSharedHubPresenceChannel(channel) {
    this._sharedHubPresenceChannel = channel || null;
    if (this._sharedHubPresenceChannel && typeof this._sharedHubPresenceChannel.bindHostSession === 'function') {
      this._sharedHubPresenceChannel.bindHostSession(this);
      const existingChannelGrants = this._sharedHubPresenceChannel.getAccessGrants?.() || [];
      if (existingChannelGrants.length > 0) {
        this._syncAuthorizationFromHubChannel({
          accessGrants: existingChannelGrants,
          partyMemberPassportIds: this._sharedHubPresenceChannel.getPartyMemberPassportIds?.() || [],
          partyLeaderPassportId: this._sharedHubPresenceChannel.getPartyLeaderPassportId?.() || null,
        });
      }
    }
  }

  /* ==========================================================================
   * Dual-Realm Visibility, Access Grants, Zone Transitions & Immediate Eviction
   * ======================================================================== */

  _pushRealmContextToRegionManager() {
    this.regionSubscriptionManager.setRealmAuthorizationContext({
      enforceOuterWorldAccess: this._dualRealmEnforced,
      ownerPassportId: this._ownerPassportId,
      worldId: this._worldDescriptor.worldId,
      accessGrants: this._accessGrants,
      partyMemberPassportIds: this._partyMemberPassportIds,
      partyLeaderPassportId: this._partyLeaderPassportId,
    });
    if (this._admission && this._admission.role === 'host') {
      this._admission.updateAuthorization({
        dualRealmEnforced: this._dualRealmEnforced,
        ownerPassportId: isNonEmptyString(this._ownerPassportId) ? this._ownerPassportId.trim() : null,
        accessGrants: this._accessGrants,
        partyMemberPassportIds: this._getNormalizedPartyPassportIds(),
        partyLeaderPassportId: isNonEmptyString(this._partyLeaderPassportId)
          ? this._partyLeaderPassportId.trim()
          : null,
      });
    }
  }

  _syncAuthorizationFromHubChannel(syncSpec = {}) {
    let mutated = false;
    if (Array.isArray(syncSpec.accessGrants)) {
      const mergedById = new Map();
      for (const g of this._accessGrants) {
        if (g && g.grantId) mergedById.set(g.grantId, g);
      }
      for (const g of syncSpec.accessGrants) {
        if (g && g.grantId) {
          const prev = mergedById.get(g.grantId);
          if (prev && prev.revoked && !g.revoked) {
            continue;
          }
          mergedById.set(g.grantId, Object.freeze({ ...g }));
          mutated = true;
        }
      }
      this._accessGrants = Object.freeze(Array.from(mergedById.values()));
    }

    if (syncSpec.partyMemberPassportIds) {
      const incomingIds = Array.from(syncSpec.partyMemberPassportIds);
      if (incomingIds.length > 1 || this._partyMemberPassportIds.size > 0) {
        this._partyMemberPassportIds = new Set(incomingIds);
        mutated = true;
      }
    }
    if (isNonEmptyString(syncSpec.partyLeaderPassportId)) {
      this._partyLeaderPassportId = syncSpec.partyLeaderPassportId.trim();
    }

    if (mutated && (this._accessGrants.length > 0 || this._partyMemberPassportIds.size > 1)) {
      this._dualRealmEnforced = true;
      if (!this._ownerPassportId && this._role === 'host' && this._passportId) {
        this._ownerPassportId = this._passportId;
      }
    }
    this._pushRealmContextToRegionManager();
  }

  /**
   * Issues an outer-world access grant (`party_invite`, `friend_pass`, or `estate_guest_pass`)
   * directly on the Host session and synchronizes it with RegionSubscriptionManager & L0 hub channel.
   */
  issueOuterWorldAccess(params = {}) {
    this._dualRealmEnforced = true;
    const ownerPassportId = isNonEmptyString(params.ownerPassportId)
      ? params.ownerPassportId.trim()
      : this._ownerPassportId || this._passportId;
    if (!this._ownerPassportId && ownerPassportId) {
      this._ownerPassportId = ownerPassportId;
    }

    const grant = issueOuterWorldAccessGrant({
      worldId: isNonEmptyString(params.worldId) ? params.worldId.trim() : this._worldDescriptor.worldId,
      ownerPassportId,
      guestPassportId: params.guestPassportId,
      grantKind: params.grantKind || OUTER_WORLD_ACCESS_GRANTS.FRIEND_PASS,
      issuedAtMs: params.issuedAtMs,
      expiresAtMs: params.expiresAtMs ?? null,
      grantId: params.grantId,
    });

    const nextList = this._accessGrants.filter((g) => g.grantId !== grant.grantId);
    nextList.push(grant);
    this._accessGrants = Object.freeze(nextList);

    if (params.addToActiveParty === true) {
      this._partyMemberPassportIds.add(ownerPassportId);
      this._partyMemberPassportIds.add(grant.guestPassportId);
      if (!this._partyLeaderPassportId) {
        this._partyLeaderPassportId = ownerPassportId;
      }
    }

    this._pushRealmContextToRegionManager();
    this._sharedHubPresenceChannel?._upsertGrantInternal?.(grant);
    return grant;
  }

  /**
   * Registers active party member passport IDs authorized to accompany the world owner.
   */
  setPartyRoster(partyMemberPassportIds = [], partyLeaderPassportId = null) {
    this._dualRealmEnforced = true;
    if (!this._ownerPassportId && this._passportId) {
      this._ownerPassportId = this._passportId;
    }
    this._partyMemberPassportIds = new Set(
      Array.from(partyMemberPassportIds).filter((id) => isNonEmptyString(id)).map((id) => id.trim())
    );
    if (isNonEmptyString(partyLeaderPassportId)) {
      this._partyLeaderPassportId = partyLeaderPassportId.trim();
    } else if (!this._partyLeaderPassportId && this._ownerPassportId) {
      this._partyLeaderPassportId = this._ownerPassportId;
    }
    this._pushRealmContextToRegionManager();
    return this.getPartyMemberPassportIds();
  }

  /**
   * Evaluates whether `viewerPeerId` is allowed to see `targetPeerId` using `evaluatePeerVisibility`.
   */
  _isPeerVisibleToViewer(viewerPeerId, targetPeerId) {
    if (viewerPeerId === targetPeerId) return true;
    if (!this._dualRealmEnforced) return true;

    const viewerPeer = this._peersById.get(viewerPeerId);
    const targetPeer = this._peersById.get(targetPeerId);
    const viewerPassportId =
      viewerPeerId === this._localPeerId
        ? this._passportId || viewerPeer?.passportId
        : viewerPeer?.passportId;
    const targetPassportId =
      targetPeerId === this._localPeerId
        ? this._passportId || targetPeer?.passportId
        : targetPeer?.passportId;

    const viewerZonePolicy = this._zonePolicyByPeerId.get(viewerPeerId) || null;
    const targetZonePolicy = this._zonePolicyByPeerId.get(targetPeerId) || null;
    if (!viewerZonePolicy || !targetZonePolicy) {
      return false;
    }

    const vis = evaluatePeerVisibility({
      viewerPassportId,
      targetPassportId,
      viewerZonePolicy,
      targetZonePolicy,
      worldId: this._worldDescriptor.worldId,
      ownerPassportId: this._ownerPassportId,
      accessGrants: this._accessGrants,
      partyMemberPassportIds: this._partyMemberPassportIds,
      partyLeaderPassportId: this._partyLeaderPassportId,
    });

    return vis.visible;
  }

  /**
   * Transitions the local player (on Host or Client) across a realm/zone gate (e.g. L0 `hub_grand_freeport`
   * into L1/L2 `private_outer_world` or back).
   */
  async transitionZone(zoneSpec = {}) {
    if (!this._roomId || this._role === 'offline') {
      const offlinePolicy = resolveNetworkZonePolicy({
        ...zoneSpec,
        worldId: this._worldDescriptor.worldId,
      });
      this._zonePolicyByPeerId.set(this._localPeerId, offlinePolicy);
      this._sharedHubPresenceChannel?.enterZone?.(zoneSpec);
      return {
        ok: true,
        zonePolicy: offlinePolicy,
      };
    }

    if (this._role === 'host') {
      const outcome = this.transitionPeerZone(this._localPeerId, zoneSpec);
      return outcome;
    }

    const cmdRes = await this.submitCommand('world/transition_zone', zoneSpec);
    if (cmdRes.ok && isPlainObject(cmdRes.data?.zonePolicy)) {
      this._zonePolicyByPeerId.set(this._localPeerId, Object.freeze({ ...cmdRes.data.zonePolicy }));
      if (isPlainObject(cmdRes.data?.regionKey)) {
        this.regionSubscriptionManager.setPeerRealmState(this._localPeerId, {
          passportId: this._passportId,
          zonePolicy: cmdRes.data.zonePolicy,
        });
        this.regionSubscriptionManager.setPeerActiveRegion(this._localPeerId, cmdRes.data.regionKey, {
          passportId: this._passportId,
          zonePolicy: cmdRes.data.zonePolicy,
        });
      }
      this._sharedHubPresenceChannel?.enterZone?.({
        hubId: zoneSpec.hubId ?? null,
        settlementId: zoneSpec.settlementId ?? null,
        topologyLayer: cmdRes.data.zonePolicy.topologyLayer,
        worldPos: zoneSpec.position || zoneSpec.worldPos || null,
      });
    }
    return cmdRes;
  }

  /**
   * Authoritatively transitions a peer across an L0 <-> L1/L2 realm boundary on the Host,
   * strictly enforcing `canPeerEnterOuterWorld` before admitting any peer into `private_outer_world`.
   */
  transitionPeerZone(peerId, zoneSpec = {}, options = {}) {
    if (this._role !== 'host') {
      throw new Error('transitionPeerZone can only be adjudicated on Host');
    }
    const cleanPeerId = String(peerId || this._localPeerId).trim();
    const peer = this._peersById.get(cleanPeerId);
    const snap = this._actorSnapshotsByPeerId.get(cleanPeerId);
    if (!peer || !snap) {
      return {
        ok: false,
        code: 'UNAUTHORIZED_ACTOR',
        message: `Unknown peer "${cleanPeerId}"`,
      };
    }

    this._dualRealmEnforced = true;
    if (!this._ownerPassportId && this._passportId) {
      this._ownerPassportId = this._passportId;
    }
    this._pushRealmContextToRegionManager();

    const candidatePassportId =
      cleanPeerId === this._localPeerId
        ? this._passportId || peer.passportId
        : peer.passportId;

    const targetPos = isPlainObject(zoneSpec.position)
      ? {
          x: roundDeterministic(zoneSpec.position.x ?? snap.position.x, 4),
          y: roundDeterministic(zoneSpec.position.y ?? snap.position.y, 4),
          z: roundDeterministic(zoneSpec.position.z ?? snap.position.z, 4),
        }
      : isPlainObject(zoneSpec.worldPos)
        ? {
            x: roundDeterministic(zoneSpec.worldPos.x ?? snap.position.x, 4),
            y: roundDeterministic(zoneSpec.worldPos.y ?? snap.position.y, 4),
            z: roundDeterministic(zoneSpec.worldPos.z ?? snap.position.z, 4),
          }
        : { ...snap.position };

    const targetZonePolicy = resolveNetworkZonePolicy({
      hubId: zoneSpec.hubId ?? null,
      settlementId: zoneSpec.settlementId ?? null,
      regionId: zoneSpec.regionId ?? null,
      topologyLayer: zoneSpec.topologyLayer ?? null,
      worldPos: targetPos,
      networkOnline: true,
      worldId: this._worldDescriptor.worldId,
    });

    if (targetZonePolicy.realmScope === REALM_SCOPES.PRIVATE_OUTER_WORLD) {
      const access = canPeerEnterOuterWorld({
        worldId: this._worldDescriptor.worldId,
        ownerPassportId: this._ownerPassportId,
        candidatePassportId,
        accessGrants: this._accessGrants,
        partyMemberPassportIds: this._partyMemberPassportIds,
        partyLeaderPassportId: this._partyLeaderPassportId,
        nowMs: zoneSpec.nowMs,
      });

      if (!access.allowed) {
        return {
          ok: false,
          code: PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE,
          reason: access.reason,
          realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
          message: `Peer "${cleanPeerId}" (${String(candidatePassportId)}) cannot enter private outer world "${this._worldDescriptor.worldId}" (${access.reason})`,
        };
      }
    }

    const nextDomainId = Number.isInteger(zoneSpec.domainId) ? zoneSpec.domainId : snap.domainId;
    const nextFloorId = Number.isInteger(zoneSpec.floorId) ? zoneSpec.floorId : snap.floorId;
    const effectiveRegionId =
      isNonEmptyString(zoneSpec.regionId)
        ? zoneSpec.regionId.trim()
        : targetZonePolicy.realmScope === REALM_SCOPES.SHARED_HUB_PUBLIC &&
            isNonEmptyString(targetZonePolicy.canonicalHubId)
          ? targetZonePolicy.canonicalHubId
          : undefined;

    const nextRegionKey = resolveRegionKeyFromPosition({
      worldId: this._worldDescriptor.worldId,
      domainId: nextDomainId,
      floorId: nextFloorId,
      regionId: effectiveRegionId,
      position: targetPos,
      regionSpanMeters: this.regionSubscriptionManager.regionSpanMeters,
    });

    this.regionSubscriptionManager.setRegionRealmMetadata(nextRegionKey, {
      hubId: zoneSpec.hubId ?? targetZonePolicy.canonicalHubId ?? null,
      settlementId: zoneSpec.settlementId ?? null,
      topologyLayer: targetZonePolicy.topologyLayer,
    });

    this._ports.release(snap.actorId);
    snap.position = targetPos;
    snap.domainId = nextDomainId;
    snap.floorId = nextFloorId;
    snap.realmScope = targetZonePolicy.realmScope;
    snap.publicShardKey = targetZonePolicy.publicShardKey || null;

    this._zonePolicyByPeerId.set(cleanPeerId, targetZonePolicy);
    this.regionSubscriptionManager.setPeerRealmState(cleanPeerId, {
      passportId: candidatePassportId,
      zonePolicy: targetZonePolicy,
    });

    if (targetZonePolicy.realmScope === REALM_SCOPES.SHARED_HUB_PUBLIC) {
      this.regionSubscriptionManager.stripPrivateOuterWorldSubscriptionsForPeer(
        cleanPeerId,
        nextRegionKey,
        {
          passportId: candidatePassportId,
          hubId: targetZonePolicy.canonicalHubId,
          topologyLayer: 'L0_fixed_core',
        }
      );
    } else {
      this.regionSubscriptionManager.setPeerActiveRegion(cleanPeerId, nextRegionKey, {
        passportId: candidatePassportId,
        hubId: zoneSpec.hubId ?? null,
        settlementId: zoneSpec.settlementId ?? null,
        topologyLayer: targetZonePolicy.topologyLayer,
        zonePolicy: targetZonePolicy,
      });
    }

    if (cleanPeerId === this._localPeerId) {
      this._sharedHubPresenceChannel?.enterZone?.({
        hubId: targetZonePolicy.canonicalHubId,
        settlementId: zoneSpec.settlementId ?? null,
        topologyLayer: targetZonePolicy.topologyLayer,
        worldPos: targetPos,
      });
    }

    if (options.skipBroadcast !== true) {
      this._serverRevision += 1;
      const ev = this._nextDomainEvent('world/realm_transitioned', 'spatial', snap.actorId, null, {
        peerId: cleanPeerId,
        passportId: candidatePassportId,
        realmScope: targetZonePolicy.realmScope,
        publicShardKey: targetZonePolicy.publicShardKey,
        regionKey: nextRegionKey,
        position: { ...targetPos },
      });
      const mutations = [
        {
          kind: 'actor_pose',
          peerId: cleanPeerId,
          snapshot: deepCloneJson(snap),
        },
      ];
      const { baseFrame, allPatches } = this._buildAuthoritativeSyncFrame([ev]);
      this._appendRevisionDeltaLog(
        this._serverRevision,
        baseFrame.frameSeq,
        `zone_${cleanPeerId}_${this._serverRevision}`,
        [ev],
        mutations
      );
      this._broadcastSyncFrameFromHost(baseFrame, allPatches, mutations);
      const hostViewFrame = this._scopeSyncFrameForPeer(baseFrame, allPatches, [], this._localPeerId);
      this._emitSyncFrame(hostViewFrame);
    }

    return {
      ok: true,
      peerId: cleanPeerId,
      passportId: candidatePassportId,
      zonePolicy: targetZonePolicy,
      regionKey: nextRegionKey,
      position: { ...targetPos },
    };
  }

  /**
   * Immediately revokes an outer-world access grant via `revokeOuterWorldAccessGrant`,
   * strips all `private_outer_world` region subscriptions for that guest, evicts them back
   * to the nearest L0 Shared Public Hub (`hub_grand_freeport`) with an idempotent `TravelReceipt`,
   * and stops sending them outer-world frames on the very next tick.
   *
   * @param {object} params
   * @param {string} [params.grantId]
   * @param {string} [params.guestPassportId]
   * @param {string} [params.guestPeerId]
   * @param {string} [params.worldId]
   * @param {string} [params.nearestHubId='hub_grand_freeport']
   * @param {{ x: number, y: number, z: number }} [params.evictionPosition]
   * @param {object} [params.receiptSpec]
   * @param {number} [params.revokedAtMs]
   */
  revokeOuterWorldAccess(params = {}) {
    if (this._role !== 'host') {
      throw new Error('Only Host can execute authoritative revokeOuterWorldAccess');
    }

    this._dualRealmEnforced = true;
    if (!this._ownerPassportId && this._passportId) {
      this._ownerPassportId = this._passportId;
    }

    const targetGrantId = isNonEmptyString(params.grantId) ? params.grantId.trim() : undefined;
    let targetGuestPassportId = isNonEmptyString(params.guestPassportId)
      ? params.guestPassportId.trim()
      : undefined;
    let targetGuestPeerId = isNonEmptyString(params.guestPeerId)
      ? params.guestPeerId.trim()
      : undefined;
    const targetWorldId = isNonEmptyString(params.worldId)
      ? params.worldId.trim()
      : this._worldDescriptor.worldId;

    if (!targetGuestPassportId && targetGrantId) {
      const foundGrant = this._accessGrants.find((g) => g.grantId === targetGrantId);
      if (foundGrant) {
        targetGuestPassportId = foundGrant.guestPassportId;
      }
    }

    if (!targetGuestPeerId && targetGuestPassportId) {
      for (const [pId, peer] of this._peersById.entries()) {
        if (peer.passportId === targetGuestPassportId) {
          targetGuestPeerId = pId;
          break;
        }
      }
    }
    if (!targetGuestPassportId && targetGuestPeerId) {
      targetGuestPassportId = this._peersById.get(targetGuestPeerId)?.passportId || undefined;
    }

    const prevRevoked = new Set(
      this._accessGrants.filter((g) => g.revoked).map((g) => g.grantId)
    );
    this._accessGrants = revokeOuterWorldAccessGrant(this._accessGrants, {
      grantId: targetGrantId,
      guestPassportId: targetGuestPassportId,
      worldId: targetWorldId,
      revokedAtMs: params.revokedAtMs,
    });
    const revokedGrants = this._accessGrants.filter(
      (g) => g.revoked && !prevRevoked.has(g.grantId)
    );

    if (targetGuestPassportId) {
      const revokedPartyInvite = revokedGrants.some(
        (g) => g.grantKind === OUTER_WORLD_ACCESS_GRANTS.PARTY_INVITE
      );
      if (!targetGrantId || revokedPartyInvite || params.removeFromParty === true) {
        this._partyMemberPassportIds.delete(targetGuestPassportId);
      }
    }

    this._pushRealmContextToRegionManager();

    if (
      this._sharedHubPresenceChannel &&
      typeof this._sharedHubPresenceChannel.revokeGuestAccess === 'function' &&
      !params._fromHubChannel
    ) {
      this._sharedHubPresenceChannel.revokeGuestAccess({
        ownerPassportId: this._ownerPassportId,
        guestPassportId: targetGuestPassportId,
        grantId: targetGrantId,
        worldId: targetWorldId,
        revokedAtMs: params.revokedAtMs,
        _fromHostSession: true,
      });
    }

    const nearestHubId = isNonEmptyString(params.nearestHubId)
      ? params.nearestHubId.trim()
      : 'hub_grand_freeport';
    const evictionPosition = isPlainObject(params.evictionPosition)
      ? {
          x: roundDeterministic(params.evictionPosition.x ?? 72, 4),
          y: roundDeterministic(params.evictionPosition.y ?? 0, 4),
          z: roundDeterministic(params.evictionPosition.z ?? 60, 4),
        }
      : { x: 72, y: 0, z: 60 };
    const assignedArrivalSocketId = isNonEmptyString(params.assignedArrivalSocketId)
      ? params.assignedArrivalSocketId.trim()
      : 'fp_arr_estate_return';

    let evicted = false;
    let strippedSubscriptionCount = 0;
    let issuedReceiptResult = null;

    const remainingAccess = targetGuestPassportId
      ? canPeerEnterOuterWorld({
          worldId: this._worldDescriptor.worldId,
          ownerPassportId: this._ownerPassportId,
          candidatePassportId: targetGuestPassportId,
          accessGrants: this._accessGrants,
          partyMemberPassportIds: this._partyMemberPassportIds,
          partyLeaderPassportId: this._partyLeaderPassportId,
          nowMs: params.revokedAtMs,
        })
      : { allowed: false, reason: 'private_world_invite_required' };

    if (!remainingAccess.allowed && targetGuestPeerId && targetGuestPeerId !== this._localPeerId) {
      const fallbackHubRegionKey = {
        worldId: this._worldDescriptor.worldId,
        domainId: 0,
        floorId: 0,
        regionId: nearestHubId,
      };
      const fallbackHubPolicy = resolveNetworkZonePolicy({
        hubId: nearestHubId,
        topologyLayer: 'L0_fixed_core',
        worldPos: evictionPosition,
        networkOnline: true,
        worldId: this._worldDescriptor.worldId,
      });

      this.regionSubscriptionManager.setRegionRealmMetadata(fallbackHubRegionKey, {
        hubId: nearestHubId,
        topologyLayer: 'L0_fixed_core',
      });

      strippedSubscriptionCount =
        this.regionSubscriptionManager.stripPrivateOuterWorldSubscriptionsForPeer(
          targetGuestPeerId,
          fallbackHubRegionKey,
          {
            passportId: targetGuestPassportId,
            hubId: nearestHubId,
            topologyLayer: 'L0_fixed_core',
          }
        );

      this._zonePolicyByPeerId.set(targetGuestPeerId, fallbackHubPolicy);
      this._cachedWelcomePacketByPeer.delete(targetGuestPeerId);
      this._cachedReconnectBundleByPeer.delete(targetGuestPeerId);
      const guestSnap = this._actorSnapshotsByPeerId.get(targetGuestPeerId);
      if (guestSnap) {
        this._ports.release(guestSnap.actorId, 'leave');
        guestSnap.position = { ...evictionPosition };
        guestSnap.domainId = 0;
        guestSnap.floorId = 0;
        guestSnap.velocity = { x: 0, y: 0, z: 0 };
        guestSnap.realmScope = REALM_SCOPES.SHARED_HUB_PUBLIC;
        guestSnap.publicShardKey = fallbackHubPolicy.publicShardKey;
      }

      const receiptSpec = isPlainObject(params.receiptSpec) ? params.receiptSpec : {};
      const txId =
        receiptSpec.transactionId ||
        `tx_evict_${targetGrantId || targetGuestPassportId || targetGuestPeerId}`;
      issuedReceiptResult = this.issueTravelReceiptForPeer(
        targetGuestPassportId || targetGuestPeerId,
        {
          ...receiptSpec,
          transactionId: txId,
        }
      );

      evicted = true;

      const evictionNotice = {
        wireType: WIRE_MESSAGE_TYPES.OUTER_WORLD_ACCESS_REVOKED_EVICT,
        roomId: this._roomId,
        hostPeerId: this._localPeerId,
        guestPeerId: targetGuestPeerId,
        guestPassportId: targetGuestPassportId,
        revokedGrantIds: revokedGrants.map((g) => g.grantId),
        evictedToHubId: fallbackHubPolicy.canonicalHubId || nearestHubId,
        publicShardKey: fallbackHubPolicy.publicShardKey,
        assignedArrivalSocketId,
        evictedPosition: { ...evictionPosition },
        fallbackRegionKey: fallbackHubRegionKey,
        zonePolicy: fallbackHubPolicy,
        travelReceipt: issuedReceiptResult.receipt,
        reason: 'outer_world_access_revoked',
      };

      const guestPeer = this._peersById.get(targetGuestPeerId);
      if (guestPeer?.connected) {
        this.transport.send(evictionNotice, {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: targetGuestPeerId,
        });
      }

      // Advance tick immediately so next sync frame reflects eviction across all peers
      this._serverRevision += 1;
      const ev = this._nextDomainEvent(
        'multiplayer/outer_world_guest_evicted',
        'multiplayer',
        guestSnap?.actorId || this._localActorId,
        null,
        {
          guestPeerId: targetGuestPeerId,
          guestPassportId: targetGuestPassportId,
          evictedToHubId: fallbackHubPolicy.canonicalHubId || nearestHubId,
          receiptId: issuedReceiptResult.receipt.receiptId,
        }
      );
      const mutations = guestSnap
        ? [
            {
              kind: 'actor_pose',
              peerId: targetGuestPeerId,
              snapshot: deepCloneJson(guestSnap),
            },
          ]
        : [];
      const { baseFrame, allPatches } = this._buildAuthoritativeSyncFrame([ev]);
      this._appendRevisionDeltaLog(
        this._serverRevision,
        baseFrame.frameSeq,
        `evict_${targetGuestPeerId}_${this._serverRevision}`,
        [ev],
        mutations
      );
      this._broadcastSyncFrameFromHost(baseFrame, allPatches, mutations);
      const hostScopedFrame = this._scopeSyncFrameForPeer(
        baseFrame,
        allPatches,
        [],
        this._localPeerId
      );
      this._emitSyncFrame(hostScopedFrame);
    }

    return Object.freeze({
      ok: true,
      evicted,
      guestPeerId: targetGuestPeerId || null,
      guestPassportId: targetGuestPassportId || null,
      evictedToHubId: evicted ? nearestHubId : null,
      assignedArrivalSocketId: evicted ? assignedArrivalSocketId : null,
      evictionPosition: evicted ? { ...evictionPosition } : null,
      strippedSubscriptionCount,
      travelReceipt: issuedReceiptResult ? issuedReceiptResult.receipt : null,
      revokedGrantIds: Object.freeze(revokedGrants.map((g) => g.grantId)),
      accessGrants: this._accessGrants,
    });
  }

  _applyOuterWorldEvictionOnClient(pkt) {
    const fallbackHubId = isNonEmptyString(pkt.evictedToHubId)
      ? pkt.evictedToHubId.trim()
      : 'hub_grand_freeport';
    const evictedPos = isPlainObject(pkt.evictedPosition)
      ? {
          x: roundDeterministic(pkt.evictedPosition.x ?? 72, 4),
          y: roundDeterministic(pkt.evictedPosition.y ?? 0, 4),
          z: roundDeterministic(pkt.evictedPosition.z ?? 60, 4),
        }
      : { x: 72, y: 0, z: 60 };

    const fallbackZonePolicy = isPlainObject(pkt.zonePolicy)
      ? Object.freeze({ ...pkt.zonePolicy })
      : resolveNetworkZonePolicy({
          hubId: fallbackHubId,
          topologyLayer: 'L0_fixed_core',
          worldPos: evictedPos,
          networkOnline: true,
          worldId: this._worldDescriptor.worldId,
        });

    const fallbackRegionKey = isPlainObject(pkt.fallbackRegionKey)
      ? normalizeRegionKey(pkt.fallbackRegionKey, this._worldDescriptor.worldId)
      : {
          worldId: this._worldDescriptor.worldId,
          domainId: 0,
          floorId: 0,
          regionId: fallbackHubId,
        };

    this._zonePolicyByPeerId.set(this._localPeerId, fallbackZonePolicy);
    this.regionSubscriptionManager.setRegionRealmMetadata(fallbackRegionKey, {
      hubId: fallbackHubId,
      topologyLayer: 'L0_fixed_core',
    });
    this.regionSubscriptionManager.stripPrivateOuterWorldSubscriptionsForPeer(
      this._localPeerId,
      fallbackRegionKey,
      {
        passportId: this._passportId,
        hubId: fallbackHubId,
        topologyLayer: 'L0_fixed_core',
      }
    );

    const localSnap = this._actorSnapshotsByPeerId.get(this._localPeerId);
    if (localSnap) {
      localSnap.position = { ...evictedPos };
      localSnap.domainId = 0;
      localSnap.floorId = 0;
      localSnap.velocity = { x: 0, y: 0, z: 0 };
      localSnap.realmScope = REALM_SCOPES.SHARED_HUB_PUBLIC;
      localSnap.publicShardKey = fallbackZonePolicy.publicShardKey;
    }

    // Clear remote private outer-world peer snapshots and 3D avatar rigs immediately
    for (const [pId, snap] of Array.from(this._actorSnapshotsByPeerId.entries())) {
      if (pId !== this._localPeerId && snap.realmScope === REALM_SCOPES.PRIVATE_OUTER_WORLD) {
        this._actorSnapshotsByPeerId.delete(pId);
      }
    }
    this._replicator3D?.evictOuterWorldTracks?.();
    this._effects.clearView('outer_world_evicted');

    if (isPlainObject(pkt.travelReceipt)) {
      this._applyIncomingTravelReceiptOnClient(pkt.travelReceipt);
    }

    // Re-enter Shared L0 Public Hub shard automatically
    this._sharedHubPresenceChannel?.enterZone?.({
      hubId: fallbackHubId,
      topologyLayer: 'L0_fixed_core',
      worldPos: evictedPos,
    });

    this._lastEvictionNotice = Object.freeze({
      evictedToHubId: fallbackHubId,
      publicShardKey: fallbackZonePolicy.publicShardKey,
      assignedArrivalSocketId: pkt.assignedArrivalSocketId || 'fp_arr_estate_return',
      evictedPosition: evictedPos,
      zonePolicy: fallbackZonePolicy,
      travelReceipt: pkt.travelReceipt || null,
      reason: pkt.reason || 'outer_world_access_revoked',
      evictedAtMs: Date.now(),
    });

    for (const fn of this._evictionListeners) {
      fn(this._lastEvictionNotice);
    }
  }

  /* ==========================================================================
   * Host-Private Isolation Vaults (Never Broadcast Across Wire)
   * ======================================================================== */

  setPrivateStashForActor(actorId, items = []) {
    if (!isNonEmptyString(actorId)) return;
    this._privateStashesByActor.set(actorId.trim(), deepCloneJson(Array.isArray(items) ? items : []));
  }

  getPrivateStashForActor(actorId) {
    if (!isNonEmptyString(actorId)) return [];
    return deepCloneJson(this._privateStashesByActor.get(actorId.trim()) || []);
  }

  setHiddenFortuneForActor(actorId, fortuneVector) {
    if (!isNonEmptyString(actorId) || !isPlainObject(fortuneVector)) return;
    this._hiddenFortuneByActor.set(actorId.trim(), deepCloneJson(fortuneVector));
  }

  getHiddenFortuneForActor(actorId) {
    if (!isNonEmptyString(actorId)) return null;
    return deepCloneJson(this._hiddenFortuneByActor.get(actorId.trim()) || null);
  }

  /**
   * Registers an undiscovered secret encounter on the Host. Zero bytes are transmitted
   * to any client until `revealSecretEncounter(...)` is explicitly triggered.
   */
  registerSecretEncounter(regionKeyInput, encounterId, secretData = {}) {
    const cleanId = String(encounterId || '').trim();
    if (!cleanId) {
      throw new TypeError('registerSecretEncounter requires a non-empty encounterId');
    }
    const regionKey = normalizeRegionKey(regionKeyInput, this._worldDescriptor.worldId);
    const clonedSecret = deepCloneJson(secretData);
    const hadPrevious = this._secretEncountersById.has(cleanId);
    const previousRecord = hadPrevious ? this._secretEncountersById.get(cleanId) : null;
    const action = this._runHostRegionAction({
      stage: (tx) => {
        tx.onRollback(() => {
          if (hadPrevious) {
            this._secretEncountersById.set(cleanId, previousRecord);
          } else {
            this._secretEncountersById.delete(cleanId);
          }
        });
        this._secretEncountersById.set(cleanId, {
          regionKey,
          encounterId: cleanId,
          revealed: false,
          secretData: clonedSecret,
          publicData: null,
        });
        // Privacy policy: unrevealed secret encounters remain strictly host-local.
        return {
          ok: true,
          result: cleanId,
          skipRegion: true,
        };
      },
    });
    if (!action.ok) {
      throw new Error(`Failed to register secret encounter (${action.reason})`);
    }
    return action.result;
  }

  /**
   * Reveals a previously undiscovered secret encounter within its partitioned region,
   * emitting an `encounter.revealed` RegionDeltaPatch ONLY to peers subscribed to that region.
   * Restores `revealed` and `publicData` (or removes a newly created entry) if the region
   * operation is rejected.
   */
  revealSecretEncounter(regionKeyInput, encounterId, publicRevealPayload = {}) {
    if (this._role !== 'host') return null;
    const cleanId = String(encounterId || '').trim();
    if (!cleanId) return null;
    const existing = this._secretEncountersById.get(cleanId);
    const regionKey = existing
      ? { ...existing.regionKey }
      : normalizeRegionKey(regionKeyInput, this._worldDescriptor.worldId);

    const safePublic = isPlainObject(publicRevealPayload)
      ? deepCloneJson(publicRevealPayload)
      : {};
    delete safePublic.hiddenFortune;
    delete safePublic.privateStash;

    const prevRevealed = existing ? existing.revealed : false;
    const prevPublicData =
      existing && existing.publicData !== null && existing.publicData !== undefined
        ? deepCloneJson(existing.publicData)
        : existing
          ? existing.publicData
          : null;

    const action = this._runHostRegionAction({
      stage: (tx) => {
        tx.onRollback(() => {
          if (existing) {
            existing.revealed = prevRevealed;
            existing.publicData = prevPublicData;
            this._secretEncountersById.set(cleanId, existing);
          } else {
            this._secretEncountersById.delete(cleanId);
          }
        });
        if (existing) {
          existing.revealed = true;
          existing.publicData = safePublic;
        } else {
          this._secretEncountersById.set(cleanId, {
            regionKey: { ...regionKey },
            encounterId: cleanId,
            revealed: true,
            secretData: {},
            publicData: safePublic,
          });
        }
        tx.onPublish(({ operation }) => {
          if (operation) {
            this._publishHostRegionOperation(regionKey, operation);
          }
        });
        return {
          ok: true,
          regionKey: { ...regionKey },
          spec: {
            kind: 'encounter.revealed',
            entityId: cleanId,
            gameSeconds: this._getSafeWorldClockSeconds(),
            payload: {
              encounterId: cleanId,
              ...safePublic,
              revealed: true,
            },
          },
        };
      },
    });
    return action.ok ? action.operation : null;
  }

  /**
   * Records an authoritative RegionOperation on the Host and immediately broadcasts
   * region-filtered DeltaSyncFrames ONLY to peers subscribed and authorized for that region.
   */
  recordRegionOperation(regionKeyInput, opSpec = {}) {
    if (this._role !== 'host') return null;
    const clonedSpec = cloneShallowPlainSpec(opSpec);
    if (!clonedSpec.ok) return null;
    const regionKey = normalizeRegionKey(regionKeyInput, this._worldDescriptor.worldId);
    const spec = {
      ...clonedSpec.value,
      gameSeconds:
        clonedSpec.value.gameSeconds !== undefined
          ? clonedSpec.value.gameSeconds
          : this._getSafeWorldClockSeconds(),
    };
    const action = this._runHostRegionAction({
      stage: (tx) => {
        tx.onPublish(({ operation }) => {
          if (operation) {
            this._publishHostRegionOperation(regionKey, operation);
          }
        });
        return {
          ok: true,
          regionKey: { ...regionKey },
          spec,
        };
      },
    });
    return action.ok ? action.operation : null;
  }

  /**
   * Updates a peer's active region subscription (on Host directly or from Client via wire notice),
   * strictly enforcing `canPeerSubscribeToRegion` when Dual-Realm outer-world protection is active.
   */
  updatePeerRegionSubscription(regionKeyInput, peerId = this._localPeerId) {
    const regionKey = normalizeRegionKey(regionKeyInput, this._worldDescriptor.worldId);
    const passportId =
      peerId === this._localPeerId ? this._passportId : this._peersById.get(peerId)?.passportId;

    if (this._role === 'host' && this._dualRealmEnforced) {
      const check = this.regionSubscriptionManager.canPeerSubscribeToRegion(peerId, regionKey, {
        passportId,
        isTransitioningActive: true,
      });
      if (!check.allowed) {
        return this.regionSubscriptionManager.getPeerSubscriptions(peerId);
      }
    }

    this.regionSubscriptionManager.setPeerActiveRegion(peerId, regionKey, {
      passportId,
    });
    if (this._role === 'host' && this._roomId && peerId !== this._localPeerId) {
      this.syncWorldEffects();
    }
    if (this._role === 'client' && this._roomId && peerId === this._localPeerId) {
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.REGION_SUBSCRIPTION_UPDATE,
          roomId: this._roomId,
          peerId: this._localPeerId,
          action: 'set_active',
          regionKey,
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: this._hostPeerId || '*',
        }
      );
    }
    return this.regionSubscriptionManager.getPeerSubscriptions(peerId);
  }

  /**
   * Sends a high-frequency movement snapshot over the coalescible WebSocket fast path.
   */
  sendCoalescedMovementSnapshot(posePayload = {}) {
    if (!this._roomId || this._role === 'offline') return 0;
    return this.transport.sendMovementSnapshot(
      {
        roomId: this._roomId,
        peerId: this._localPeerId,
        actorId: this._localActorId,
        position: posePayload.position,
        rotation: posePayload.rotation,
        velocity: posePayload.velocity,
        floorId: posePayload.floorId,
        domainId: posePayload.domainId,
        regionId: posePayload.regionId,
        animState: posePayload.animState,
      },
      {
        targetPeerId: this._role === 'client' ? this._hostPeerId || '*' : '*',
        coalesceKey: `move::${this._localPeerId}::${this._localActorId}`,
      }
    );
  }

  /**
   * Issues an idempotent mid-session TravelReceipt on Host and dispatches it to the visiting peer
   * (or queues it in TravelReceiptLedger for automatic reconnect delivery if offline).
   */
  issueTravelReceiptForPeer(peerOrPassportId, receiptSpec = {}) {
    if (this._role !== 'host') {
      throw new Error('Only Host can issue authoritative TravelReceipts');
    }
    let targetPeer = this._peersById.get(peerOrPassportId) || null;
    let passportId = isNonEmptyString(receiptSpec.passportId) ? receiptSpec.passportId.trim() : null;
    if (!targetPeer) {
      for (const p of this._peersById.values()) {
        if (p.passportId === peerOrPassportId) {
          targetPeer = p;
          break;
        }
      }
    }
    if (!passportId) {
      passportId = targetPeer?.passportId || String(peerOrPassportId || '').trim();
    }

    const { receipt, idempotentReplay } = this.travelReceiptLedger.issueTravelReceipt({
      ...receiptSpec,
      passportId,
      worldId: this._worldDescriptor.worldId,
      worldRevision: this._serverRevision,
    });

    if (this.rewardGrantService && !idempotentReplay && typeof this.rewardGrantService.recordTravelReceipt === 'function') {
      this.rewardGrantService.recordTravelReceipt(receipt);
    }

    if (
      targetPeer &&
      targetPeer.connected &&
      targetPeer.peerId !== this._localPeerId &&
      (!this._admission ||
        this._admission.isPeerAdmitted(targetPeer.peerId, {
          roomId: this._roomId,
          worldId: this._worldDescriptor.worldId,
        }))
    ) {
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.TRAVEL_RECEIPT_ISSUED,
          roomId: this._roomId,
          hostPeerId: this._localPeerId,
          receipt,
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: targetPeer.peerId,
        }
      );
    } else if (targetPeer && targetPeer.peerId === this._localPeerId) {
      this._applyIncomingTravelReceiptOnClient(receipt);
    }

    return { receipt, idempotentReplay };
  }

  _applyIncomingTravelReceiptOnClient(receipt) {
    if (!isPlainObject(receipt) || !isNonEmptyString(receipt.receiptId)) {
      return { applied: false, idempotentSkip: true };
    }
    const alreadySeen = this._appliedTravelReceiptIds.has(receipt.receiptId);
    if (!alreadySeen && this._attachedCharacterPassport && this._autoApplyTravelReceipts) {
      applyTravelReceiptToPassportIdempotent(
        this._attachedCharacterPassport,
        receipt,
        this._appliedTravelReceiptIds
      );
    } else {
      this._appliedTravelReceiptIds.add(receipt.receiptId);
    }

    if (!alreadySeen) {
      this._receivedTravelReceipts.push(deepCloneJson(receipt));
      for (const fn of this._travelReceiptListeners) {
        fn(receipt);
      }
    }
    if (Number.isInteger(receipt.sequence)) {
      this._lastAckedTravelReceiptSeq = Math.max(this._lastAckedTravelReceiptSeq, receipt.sequence);
    }

    if (this._role === 'client' && this._roomId && isNonEmptyString(receipt.passportId)) {
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.TRAVEL_RECEIPT_ACK,
          roomId: this._roomId,
          peerId: this._localPeerId,
          passportId: receipt.passportId,
          receiptId: receipt.receiptId,
          sequence: receipt.sequence,
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: this._hostPeerId || '*',
        }
      );
    }

    return {
      applied: !alreadySeen,
      idempotentSkip: alreadySeen,
    };
  }

  _getSafeWorldClockSeconds() {
    if (typeof this.worldClock?.getTotalGameSeconds === 'function') {
      return roundDeterministic(this.worldClock.getTotalGameSeconds(), 4);
    }
    if (typeof this.worldClock?.getState === 'function') {
      return roundDeterministic(Number(this.worldClock.getState()?.totalGameSeconds || 0), 4);
    }
    return 0;
  }

  _getSafeWorldClockState() {
    if (typeof this.worldClock?.getState === 'function') {
      return deepCloneJson(this.worldClock.getState());
    }
    return { totalGameSeconds: this._getSafeWorldClockSeconds() };
  }

  /**
   * Returns strictly real connected/registered room peers visible to the local player.
   * Before joining a room, ALWAYS returns an empty frozen array [] (zero fake peers).
   */
  getPeers() {
    if (!this._roomId || this._role === 'offline') {
      return Object.freeze([]);
    }
    const list = Array.from(this._peersById.values())
      .filter(
        (p) =>
          !this._dualRealmEnforced ||
          this._role !== 'host' ||
          this._isPeerVisibleToViewer(this._localPeerId, p.peerId)
      )
      .sort((a, b) => a.peerId.localeCompare(b.peerId))
      .map((p) => Object.freeze({ ...p }));
    return Object.freeze(list);
  }

  onSyncFrame(listener) {
    if (typeof listener !== 'function') return () => {};
    this._syncFrameListeners.add(listener);
    return () => {
      this._syncFrameListeners.delete(listener);
    };
  }

  _emitSyncFrame(frame) {
    const frozen = Object.freeze(frame);
    this._lastStateHash = frame.stateHash;
    this._frameSeq = Math.max(this._frameSeq, frame.frameSeq);
    for (const listener of this._syncFrameListeners) {
      try {
        listener(frozen);
      } catch (_err) {
        // Isolate post-commit sync frame listener exceptions.
      }
    }
  }

  _nextDomainEvent(type, category, actorId, causedByCommandId, payload = {}) {
    this._domainEventSeq += 1;
    return {
      eventId: `evt_mp_${this._roomId || 'room'}_${this._serverRevision}_${this._domainEventSeq}`,
      type,
      category,
      sessionId: this._sessionTag,
      sequence: this._domainEventSeq,
      revision: this._serverRevision,
      timestampMs: Date.now(),
      causedByCommandId: causedByCommandId || null,
      actorId: actorId || this._localActorId,
      payload,
    };
  }

  _settleQuestRewardsOnHost(settlement) {
    if (this._role !== 'host' || !settlement) return { ok: true };
    const recipient = settlement.actorId || this._localActorId;
    const rewards = settlement.rewards || {};
    const questId = settlement.questId || 'quest';
    const stageId = settlement.rewardStageId || 'final';

    if (typeof rewards.goldGp === 'number' && rewards.goldGp > 0) {
      if (typeof this.economyLedger.hasAccount === 'function' && !this.economyLedger.hasAccount(recipient)) {
        this.economyLedger.initializeAccount(recipient, { goldGp: 0 });
      }
      const creditRes = this.economyLedger.credit?.({
        commandId: `quest_gold_${questId}_${stageId}`,
        sessionId: this._sessionTag,
        actorId: recipient,
        amountGp: rewards.goldGp,
        kind: 'quest_reward',
        reason: `Quest reward ${questId} (${stageId})`,
      });
      if (creditRes && creditRes.ok === false) {
        return {
          ok: false,
          code: creditRes.code || 'REWARD_SETTLEMENT_FAILED',
          message: creditRes.reason || creditRes.message || 'Quest gold reward credit rejected',
        };
      }
    }

    if (Array.isArray(rewards.items) && rewards.items.length > 0) {
      this.inventoryService.ensureActor?.(recipient);
      const addRes = this.inventoryService.addItems?.(recipient, rewards.items, {
        commandId: `quest_items_${questId}_${stageId}`,
        sessionId: this._sessionTag,
      });
      if (addRes && addRes.ok === false) {
        return {
          ok: false,
          code: addRes.code || 'REWARD_SETTLEMENT_FAILED',
          message: addRes.reason || addRes.message || 'Quest item reward grant rejected',
        };
      }
    }
    return { ok: true };
  }

  /**
   * MultiplayerSession.joinRoom(roomId, options)
   */
  async joinRoom(roomId, options = {}) {
    if (this._disposed) {
      throw new Error('HostAuthoritativeSession has been disposed');
    }
    if (!this._roomId && this.combatService.engine?.inCombat) {
      throw new Error('请先结束单人遭遇，再进入联机房间。');
    }
    const cleanRoomId = String(roomId || '').trim();
    if (!cleanRoomId) {
      throw new TypeError('joinRoom requires a non-empty roomId');
    }
    const admHealth = this._admission.status();
    if (!admHealth.ok) {
      const err = new Error(`Room admission configuration invalid (${admHealth.lastError || 'invalid_options'})`);
      err.code = 'POLICY_VIOLATION';
      err.reason = admHealth.lastError || 'invalid_options';
      throw err;
    }

    const desiredRole =
      options.role === 'host' || options.role === 'client'
        ? options.role
        : this._configuredRole === 'host'
          ? 'host'
          : 'client';

    if (isPlainObject(options.passport)) {
      this._attachedCharacterPassport = options.passport;
      if (isNonEmptyString(options.passport.passportId)) {
        this._passportId = options.passport.passportId.trim();
      }
      if (isNonEmptyString(options.passport.profileId)) {
        this._profileId = options.passport.profileId.trim();
      }
      this._lastAckedTravelReceiptSeq = Math.max(
        this._lastAckedTravelReceiptSeq,
        Math.floor(Number(options.passport.lastCommittedReceiptSeq ?? 0) || 0)
      );
    }
    if (isNonEmptyString(options.passportId)) {
      this._passportId = options.passportId.trim();
    }
    if (isNonEmptyString(options.profileId)) {
      this._profileId = options.profileId.trim();
    }
    if (isNonEmptyString(options.ownerPassportId)) {
      this._ownerPassportId = options.ownerPassportId.trim();
    }
    if (isPlainObject(options.worldDescriptor)) {
      this._worldDescriptor = createDefaultWorldDescriptor({
        ...this._worldDescriptor,
        ...options.worldDescriptor,
      });
      this.regionSubscriptionManager.setWorldId(this._worldDescriptor.worldId);
      this.travelReceiptLedger.setWorldId(this._worldDescriptor.worldId);
      if (isNonEmptyString(this._worldDescriptor.ownerPassportId)) {
        this._ownerPassportId = this._worldDescriptor.ownerPassportId.trim();
      }
    }
    if (isPlainObject(options.admissionPolicy)) {
      this._admissionPolicy = normalizePassportAdmissionPolicy({
        ...this._admissionPolicy,
        ...options.admissionPolicy,
      });
    }
    if (Array.isArray(options.accessGrants)) {
      this._accessGrants = Object.freeze([...options.accessGrants]);
      this._dualRealmEnforced = true;
    }
    if (Array.isArray(options.partyMemberPassportIds)) {
      this._partyMemberPassportIds = new Set(options.partyMemberPassportIds);
      this._dualRealmEnforced = true;
    }

    const hasExplicitDualRealmZone = Boolean(
      options.enforceDualRealm === true ||
        options.dualRealmMode === true ||
        isNonEmptyString(options.ownerPassportId) ||
        isNonEmptyString(options.hubId) ||
        isNonEmptyString(options.settlementId) ||
        isNonEmptyString(options.topologyLayer) ||
        (desiredRole === 'host' &&
          Boolean(this._passportId) &&
          isNonEmptyString(options.regionId) &&
          options.regionId.trim() !== 'hub_greysail_freeport')
    );

    if (options.enforceDualRealm === false) {
      this._dualRealmEnforced = false;
    } else if (hasExplicitDualRealmZone) {
      this._dualRealmEnforced = true;
    }

    if (desiredRole === 'host' && this._dualRealmEnforced && !this._ownerPassportId && this._passportId) {
      this._ownerPassportId = this._passportId;
    }
    this._pushRealmContextToRegionManager();

    // Immediate client/host pre-check if decoupled passport identity fields are explicitly supplied
    const usesPassportMode = Boolean(
      options.passport ||
      options.passportManifest ||
      this._attachedCharacterPassport ||
      this._passportId ||
      options.requirePassportHandshake
    );
    if (usesPassportMode && desiredRole === 'host') {
      const hostActorId = isNonEmptyString(options.actorId) ? options.actorId.trim() : this._localActorId;
      const check = validateJoinIdentityDecoupling({
        profileId: this._profileId,
        passportId: this._passportId,
        worldId: this._worldDescriptor.worldId,
        roomId: cleanRoomId,
        peerId: this._localPeerId,
        actorId: hostActorId,
      });
      if (!check.ok) {
        const err = new Error(check.errors[0].message);
        err.code = check.errors[0].code;
        throw err;
      }
    }

    if (this.transport.state === 'DISCONNECTED') {
      const url = options.endpointUrl || this.transport.endpointUrl;
      if (!url) {
        throw new Error('Transport must be connected or given endpointUrl before joinRoom');
      }
      await this.transport.connect(url);
    }

    if (this._pendingReconnectTimer) {
      clearInterval(this._pendingReconnectTimer);
      this._pendingReconnectTimer = null;
    }
    if (this._pendingJoinPromise) {
      this._pendingJoinPromise.reject(new Error('SESSION_SWITCHED_ROOM'));
    }
    for (const pending of this._pendingClientCommands.values()) {
      clearInterval(pending.retryTimer);
      clearTimeout(pending.timeoutTimer);
      pending.reject(new Error('SESSION_SWITCHED_ROOM'));
    }
    this._pendingClientCommands.clear();
    for (const waiter of this._pendingCommandResolvesAwaitingRevision) {
      waiter.reject(new Error('SESSION_SWITCHED_ROOM'));
    }
    this._pendingCommandResolvesAwaitingRevision = [];
    if (this._role === 'host') {
      for (const existingPeerId of this._peersById.keys()) {
        if (existingPeerId !== this._localPeerId) {
          this.regionSubscriptionManager.removePeer(existingPeerId);
        }
      }
    }
    if (this._roomId && this._role !== 'offline') {
      this._admission.leave();
    }

    this._roomId = cleanRoomId;
    this._role = desiredRole;
    this._hostEpochSynced = false;
    if (isNonEmptyString(options.displayName)) {
      this._displayName = options.displayName.trim();
    }
    if (isNonEmptyString(options.actorId)) {
      this._localActorId = options.actorId.trim();
      this._replicator3D?.setLocalIdentity?.(this._localPeerId, this._localActorId);
    }

    this.transport.notifySessionPhase('SYNCING', 'syncing');

    if (desiredRole === 'host') {
      // The legacy rules bridge also exports networking. Bind after module initialization.
      this._RaidEncounter = (await import('./HostRaidEncounter.js')).HostRaidEncounter;
      this._hostPeerId = this._localPeerId;
      try {
        this._bootstrapHostRoomState(options);
      } catch (err) {
        this._admission.leave();
        this._ports.reset();
        this._effects.reset('host_open_failed');
        this._roomId = null;
        this._role = 'offline';
        this.transport.notifySessionPhase('FAILED', 'error');
        throw err;
      }
      const { baseFrame } = this._buildAuthoritativeSyncFrame([]);
      this._lastAckedServerRevision = this._serverRevision;
      this.transport.notifySessionPhase('CONNECTED', 'connected');
      this._emitSyncFrame(baseFrame);
      return;
    }

    if (this._releaseHostRaid()) {
      this._combatSummary = { inCombat: false, initiativeOrder: [], combatants: {}, round: 0, activeCombatantId: null };
      this._combatProjectionVersion++;
    }
    this._ports.reset();
    this._effects.reset('joining');
    this._expectedPeerStreamSeq = 1;
    this._inboundStreamHoldback.clear();
    this._pendingCommandResolvesAwaitingRevision = [];
    this._serverRevision = 0;
    this._frameSeq = 0;
    this._lastAckedServerRevision = 0;
    this._worldLootDrops.clear();
    this._peersById.clear();
    this._actorSnapshotsByPeerId.clear();
    this._zonePolicyByPeerId.clear();
    this._sessionProjectionByPeerId.clear();
    this._ackedCommandSeqByPeer = {};
    this._reconnectToken = null;
    this._lastJoinDecision = null;
    this._lastReconnectCatchupEnvelope = null;
    this._hostPeerId = isNonEmptyString(options.hostPeerId)
      ? options.hostPeerId.trim()
      : this._configuredHostPeerId;

    const beginInput = {
      roomId: cleanRoomId,
      peerId: this._localPeerId,
      actorId: this._localActorId,
      passportId: this._passportId || null,
      hostPeerId: this._hostPeerId || null,
      worldId: this._worldDescriptor.worldId,
      requireMatchingWorldId: options.requireMatchingWorldId === true,
    };
    copyOptionalOwnDescriptors(beginInput, options, [
      'plantDevelopment',
      'protocolCapabilities',
      'clientCapabilities',
      'explicitCapabilities',
    ]);
    const beginRes = this._admission.beginClientJoin(beginInput);
    if (!beginRes.ok) {
      this._effects.reset('join_rejected');
      this._roomId = null;
      this._role = 'offline';
      this.transport.notifySessionPhase('FAILED', 'error');
      const err = new Error(`Client join admission rejected (${beginRes.reason})`);
      err.code = 'POLICY_VIOLATION';
      err.reason = beginRes.reason;
      throw err;
    }

    const clientTargetZone = {
      ...(isNonEmptyString(options.hubId) ? { hubId: options.hubId.trim() } : {}),
      ...(isNonEmptyString(options.settlementId) ? { settlementId: options.settlementId.trim() } : {}),
      ...(isNonEmptyString(options.regionId) ? { regionId: options.regionId.trim() } : {}),
      ...(isNonEmptyString(options.topologyLayer) ? { topologyLayer: options.topologyLayer.trim() } : {}),
      ...(isPlainObject(options.initialPosition) ? { worldPos: { ...options.initialPosition } } : {}),
    };

    let handshakeEnvelope = null;
    if (usesPassportMode) {
      const manifestSource =
        options.passportManifest ||
        (this._attachedCharacterPassport
          ? buildPassportJoinManifest(this._attachedCharacterPassport, options)
          : {
              passportId: this._passportId,
              profileId: this._profileId,
              passportRevision: 1,
              progressionDigest: 'prog_00000000',
              trustDomain: options.trustDomain || 'personal',
              loadout: Array.isArray(options.loadout) ? options.loadout : [],
              learnedSkillIds: [],
              appearanceDescriptor: {
                raceId: 'human',
                appearanceHash: String(options.appearanceHash || `app_${this._localPeerId}`),
                equippedVisualIds: isPlainObject(options.equippedVisualIds) ? options.equippedVisualIds : {},
              },
              requestedCompanionIds: [],
              requestedTravelFundsCp: Number(options.requestedTravelFundsCp || 0),
              lastReceiptSeq: this._lastAckedTravelReceiptSeq,
              declaredLevel: Number(options.declaredLevel || 1),
            });

      const clientWorldDesc = isPlainObject(options.clientWorldDescriptor)
        ? { ...this._worldDescriptor, ...options.clientWorldDescriptor }
        : { ...this._worldDescriptor };

      handshakeEnvelope = {
        protocolVersion: 1,
        handshakeId: String(options.handshakeId || `hs_${cleanRoomId}_${this._localPeerId}_${Date.now()}`),
        roomId: cleanRoomId,
        peerId: this._localPeerId,
        actorId: this._localActorId,
        worldDescriptor: clientWorldDesc,
        worldRevision: this._serverRevision,
        admissionPolicy: this._admissionPolicy,
        passportManifest: manifestSource,
        clientCapabilities: this._effectiveClientCapabilitiesList(),
        visualManifestHash: String(
          options.visualManifestHash || clientWorldDesc.visualManifestHash || this._worldDescriptor.visualManifestHash
        ),
        ...(Object.keys(clientTargetZone).length > 0 ? { targetZone: clientTargetZone } : {}),
      };
    }

    const effectiveClientRegionId =
      isNonEmptyString(options.regionId)
        ? options.regionId.trim()
        : isNonEmptyString(options.hubId)
          ? options.hubId.trim()
          : undefined;

    const activeRegionKey = resolveRegionKeyFromPosition({
      worldId: this._worldDescriptor.worldId,
      domainId: Number.isInteger(options.domainId) ? options.domainId : 0,
      floorId: Number.isInteger(options.floorId) ? options.floorId : 0,
      regionId: effectiveClientRegionId,
      position: options.initialPosition,
      regionSpanMeters: this.regionSubscriptionManager.regionSpanMeters,
    });
    const clientZonePolicy = resolveNetworkZonePolicy({
      hubId: options.hubId ?? null,
      settlementId: options.settlementId ?? null,
      regionId: effectiveClientRegionId ?? activeRegionKey.regionId,
      topologyLayer: options.topologyLayer ?? null,
      worldPos: options.initialPosition ?? null,
      worldId: this._worldDescriptor.worldId,
    });
    this._zonePolicyByPeerId.set(this._localPeerId, clientZonePolicy);
    this.regionSubscriptionManager.setPeerActiveRegion(this._localPeerId, activeRegionKey, {
      passportId: this._passportId,
    });

    const joinReq = {
      wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REQUEST,
      channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
      roomId: cleanRoomId,
      peerId: this._localPeerId,
      actorId: this._localActorId,
      displayName: this._displayName,
      appearanceHash: String(
        handshakeEnvelope?.passportManifest?.appearanceDescriptor?.appearanceHash ||
          options.appearanceHash ||
          `app_${this._localPeerId}`
      ),
      equipmentRevision: Number.isInteger(options.equipmentRevision) ? options.equipmentRevision : 1,
      initialGoldGp: Number.isFinite(Number(options.initialGoldGp)) ? Number(options.initialGoldGp) : 100,
      initialItems: Array.isArray(options.initialItems) ? deepCloneJson(options.initialItems) : [],
      initialPosition: isPlainObject(options.initialPosition) ? { ...options.initialPosition } : null,
      domainId: activeRegionKey.domainId,
      floorId: activeRegionKey.floorId,
      regionId: effectiveClientRegionId,
      ...(isNonEmptyString(options.hubId) ? { hubId: options.hubId.trim() } : {}),
      ...(isNonEmptyString(options.settlementId) ? { settlementId: options.settlementId.trim() } : {}),
      ...(isNonEmptyString(options.topologyLayer) ? { topologyLayer: options.topologyLayer.trim() } : {}),
      ...(handshakeEnvelope ? { worldJoinHandshake: handshakeEnvelope } : {}),
      protocolCapabilities: this._effectiveClientProtocolCapabilities(),
      targetPeerId: this._hostPeerId || '*',
    };

    const timeoutMs = Math.max(2500, Number(options.joinTimeoutMs ?? 8000));
    await new Promise((resolve, reject) => {
      const retryTimer = setInterval(() => {
        if (!this._disposed && this.transport.state === 'SYNCING') {
          this.transport.send(joinReq, {
            channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
            targetPeerId: this._hostPeerId || '*',
          });
        }
      }, 250);

      const timeoutTimer = setTimeout(() => {
        clearInterval(retryTimer);
        this._pendingJoinPromise = null;
        this._admission.leave();
        this._effects.reset('join_timeout');
        this._ports.reset();
        this._roomId = null;
        this._role = 'offline';
        this.transport.notifySessionPhase('FAILED', 'error');
        reject(new Error(`Timed out waiting for ROOM_JOIN_WELCOME in room "${cleanRoomId}"`));
      }, timeoutMs);

      this._pendingJoinPromise = {
        roomId: cleanRoomId,
        resolve: () => {
          clearInterval(retryTimer);
          clearTimeout(timeoutTimer);
          this._pendingJoinPromise = null;
          resolve();
        },
        reject: (err) => {
          clearInterval(retryTimer);
          clearTimeout(timeoutTimer);
          this._pendingJoinPromise = null;
          reject(err);
        },
      };

      this.transport.send(joinReq, {
        channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
        targetPeerId: this._hostPeerId || '*',
      });
    });
  }

  _bootstrapHostRoomState(options = {}) {
    if (this._releaseHostRaid() || this._combatSummary.inCombat) {
      this._combatSummary = { inCombat: false, initiativeOrder: [], combatants: {}, round: 0, activeCombatantId: null };
      this._combatProjectionVersion++;
    }
    this._ports.reset();
    this._effects.beginHostRoom(options);
    const openInput = {
      worldId: this._worldDescriptor.worldId,
      roomId: this._roomId,
      hostPeerId: this._localPeerId,
      hostActorId: this._localActorId,
      hostPassportId: this._passportId || null,
      epoch: this._effects.epoch,
      worldDescriptor: this._worldDescriptor,
      supportedGeneratorVersions: this._supportedGeneratorVersions,
      dualRealmEnforced: this._dualRealmEnforced,
      ownerPassportId: isNonEmptyString(this._ownerPassportId) ? this._ownerPassportId.trim() : null,
      accessGrants: this._accessGrants,
      partyMemberPassportIds: this._getNormalizedPartyPassportIds(),
      partyLeaderPassportId: isNonEmptyString(this._partyLeaderPassportId)
        ? this._partyLeaderPassportId.trim()
        : null,
      locked: hasOwn(options, 'locked') ? options.locked : this._defaultAdmissionLocked,
    };
    copyOptionalOwnDescriptors(openInput, options, [
      'plantDevelopment',
      'protocolCapabilities',
      'supported',
      'clientCapabilities',
      'explicitCapabilities',
      'grantedRegions',
    ]);
    const openRes = this._admission.openHostRoom(openInput);
    if (!openRes.ok) {
      const err = new Error(`Failed to open host room admission (${openRes.reason})`);
      err.code = 'POLICY_VIOLATION';
      err.reason = openRes.reason;
      throw err;
    }
    this._reconnectVaultByPeerId.clear();
    this._commandReceiptsById.clear();
    this._commandReceiptMetaById.clear();
    this._commandReceiptsByPeerSeq.clear();
    this._revisionDeltaLog.length=0;
    this._worldLootDrops.clear();
    this._peersById.clear();
    this._actorSnapshotsByPeerId.clear();
    this._zonePolicyByPeerId.clear();
    this._sessionProjectionByPeerId.clear();
    this._lastBroadcastAppearanceByPeer.clear();
    this._outboundStreamSeqByPeer.clear();
    this._cachedWelcomePacketByPeer.clear();
    this._cachedReconnectBundleByPeer.clear();
    this._ackedCommandSeqByPeer = { [this._localPeerId]: 0 };
    this._serverRevision = 1;
    this._frameSeq = 0;
    this._hostStartRealMs = Date.now();

    if (this._sharedHubPresenceChannel) {
      this._syncAuthorizationFromHubChannel({
        accessGrants: this._sharedHubPresenceChannel.getAccessGrants?.() || [],
        partyMemberPassportIds: this._sharedHubPresenceChannel.getPartyMemberPassportIds?.() || [],
        partyLeaderPassportId: this._sharedHubPresenceChannel.getPartyLeaderPassportId?.() || null,
      });
    }

    const reconnectToken = sha256HexIsomorphic(
      `${this._roomId}::${this._localPeerId}::${createChallengeNonce('host_tok')}`
    );
    this._reconnectToken = reconnectToken;

    const appearanceHash = String(options.appearanceHash || `app_${this._localPeerId}`);
    const equipmentRevision = Number.isInteger(options.equipmentRevision) ? options.equipmentRevision : 1;
    const initPos = isPlainObject(options.initialPosition)
      ? {
          x: roundDeterministic(options.initialPosition.x ?? 0, 4),
          y: roundDeterministic(options.initialPosition.y ?? 0, 4),
          z: roundDeterministic(options.initialPosition.z ?? 0, 4),
        }
      : { x: 0, y: 0, z: 0 };
    const initDomainId = Number.isInteger(options.domainId) ? options.domainId : 0;
    const initFloorId = Number.isInteger(options.floorId) ? options.floorId : 0;
    const effectiveHostRegionId =
      isNonEmptyString(options.regionId)
        ? options.regionId.trim()
        : isNonEmptyString(options.hubId)
          ? options.hubId.trim()
          : undefined;

    const hostZonePolicy = resolveNetworkZonePolicy({
      hubId: options.hubId ?? null,
      settlementId: options.settlementId ?? null,
      regionId: effectiveHostRegionId ?? null,
      topologyLayer: options.topologyLayer ?? null,
      worldPos: initPos,
      networkOnline: true,
      worldId: this._worldDescriptor.worldId,
    });
    this._zonePolicyByPeerId.set(this._localPeerId, hostZonePolicy);

    const hostRegionKey = resolveRegionKeyFromPosition({
      worldId: this._worldDescriptor.worldId,
      domainId: initDomainId,
      floorId: initFloorId,
      regionId: effectiveHostRegionId,
      position: initPos,
      regionSpanMeters: this.regionSubscriptionManager.regionSpanMeters,
    });
    this.regionSubscriptionManager.setRegionRealmMetadata(hostRegionKey, {
      hubId: options.hubId ?? hostZonePolicy.canonicalHubId ?? null,
      settlementId: options.settlementId ?? null,
      topologyLayer: hostZonePolicy.topologyLayer,
    });
    this.regionSubscriptionManager.setPeerRealmState(this._localPeerId, {
      passportId: this._passportId,
      zonePolicy: hostZonePolicy,
    });
    this.regionSubscriptionManager.setPeerActiveRegion(this._localPeerId, hostRegionKey, {
      passportId: this._passportId,
      zonePolicy: hostZonePolicy,
    });

    if (this._dualRealmEnforced && this._sharedHubPresenceChannel) {
      this._sharedHubPresenceChannel.enterZone?.({
        hubId: hostZonePolicy.canonicalHubId,
        settlementId: options.settlementId ?? null,
        topologyLayer: hostZonePolicy.topologyLayer,
        worldPos: initPos,
      });
    }

    if (this._passportId && this._profileId) {
      this._lastDepartureReceipt = this.travelReceiptLedger.createDepartureReceipt({
        passportId: this._passportId,
        profileId: this._profileId,
        originWorldId: this._worldDescriptor.worldId,
        targetWorldId: this._worldDescriptor.worldId,
        roomId: this._roomId,
        admissionPolicy: this._admissionPolicy,
      });
      const hostProj = computeSessionCombatProjection(
        this._attachedCharacterPassport || { declaredLevel: options.declaredLevel || 4 },
        this._admissionPolicy
      );
      this._sessionProjectionByPeerId.set(this._localPeerId, hostProj);
    }

    this._peersById.set(this._localPeerId, {
      peerId: this._localPeerId,
      displayName: this._displayName,
      actorId: this._localActorId,
      role: 'host',
      appearanceHash,
      equipmentRevision,
      connected: true,
      latencyMs: 0,
      ...(this._passportId ? { passportId: this._passportId } : {}),
    });

    this._actorSnapshotsByPeerId.set(this._localPeerId, {
      peerId: this._localPeerId,
      actorId: this._localActorId,
      position: initPos,
      rotation: yawToQuat(0),
      velocity: { x: 0, y: 0, z: 0 },
      floorId: initFloorId,
      domainId: initDomainId,
      animState: 'idle_breathe',
      appearanceHash,
      equipmentRevision,
      hp: 36,
      maxHp: 36,
      ...(this._passportId ? { passportId: this._passportId } : {}),
      ...(this._dualRealmEnforced
        ? {
            realmScope: hostZonePolicy.realmScope,
            publicShardKey: hostZonePolicy.publicShardKey || null,
          }
        : {}),
    });

    this._lastBroadcastAppearanceByPeer.set(this._localPeerId, {
      appearanceHash,
      equipmentRevision,
      fallbackKey: '',
    });

    this._reconnectVaultByPeerId.set(this._localPeerId, {
      peerId: this._localPeerId,
      actorId: this._localActorId,
      passportId: this._passportId,
      profileId: this._profileId,
      displayName: this._displayName,
      reconnectToken,
    });

    // P0-2: Preserve pre-existing account balances on externally injected host EconomyLedger
    // unless caller explicitly passed initialGoldGp override.
    if (typeof this.economyLedger?.initializeAccount === 'function') {
      const hasExisting =
        typeof this.economyLedger.hasAccount === 'function' &&
        this.economyLedger.hasAccount(this._localActorId);
      if (options.initialGoldGp !== undefined) {
        this.economyLedger.initializeAccount(this._localActorId, {
          goldGp: Number(options.initialGoldGp),
          overwrite: true,
        });
      } else if (!hasExisting) {
        this.economyLedger.initializeAccount(this._localActorId, { goldGp: 100, overwrite: true });
      }
    }

    if (typeof this.inventoryService?.ensureActor === 'function') {
      this.inventoryService.ensureActor(
        this._localActorId,
        Array.isArray(options.initialItems) ? options.initialItems : undefined
      );
    }

    if (Array.isArray(options.quests)) {
      for (const q of options.quests) {
        if (q && (q.id || q.questId)) {
          this._questDefinitionsById.set(String(q.id || q.questId), deepCloneJson(q));
          this.questService.registerQuest?.(q);
        }
      }
    }
  }

  /**
   * MultiplayerSession.leaveRoom(reason)
   * Releases active passport travel lock and NEVER disposes host domain services (P0-2).
   */
  async leaveRoom(reason = 'leave_room') {
    this._releaseHostRaid();
    this._hostRaid = null;
    this._combatSummary = {inCombat:false,initiativeOrder:[],combatants:{},round:0,activeCombatantId:null};
    this._combatProjectionVersion++;
    if (this._pendingReconnectTimer) {
      clearInterval(this._pendingReconnectTimer);
      this._pendingReconnectTimer = null;
    }

    if (this._role === 'host' && this._passportId && this.travelReceiptLedger.isPassportActive(this._passportId)) {
      this._lastReturnReceipt = this.travelReceiptLedger.releasePassportAndCreateReturnReceipt({
        passportId: this._passportId,
        profileId: this._profileId,
        visitedWorldId: this._worldDescriptor.worldId,
        homeWorldId: this._attachedCharacterPassport?.homeWorldId ?? this._worldDescriptor.worldId,
        status: 'clean_return',
      });
    }

    if (this._roomId && this._role !== 'offline') {
      try {
        this.transport.send(
          {
            wireType: WIRE_MESSAGE_TYPES.ROOM_LEAVE_NOTICE,
            roomId: this._roomId,
            peerId: this._localPeerId,
            passportId: this._passportId,
            preserveSession: false,
            reason: String(reason || 'leave_room'),
          },
          {
            channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
            targetPeerId: this._hostPeerId || '*',
          }
        );
      } catch (_err) {
        // Ignore send error if transport already closed
      }
    }

    this._pendingJoinPromise?.reject(new Error('SESSION_LEFT_ROOM'));
    for (const pending of this._pendingClientCommands.values()) {
      clearInterval(pending.retryTimer);
      clearTimeout(pending.timeoutTimer);
      pending.reject(new Error('SESSION_LEFT_ROOM'));
    }
    this._pendingClientCommands.clear();
    for (const waiter of this._pendingCommandResolvesAwaitingRevision) {
      waiter.reject(new Error('SESSION_LEFT_ROOM'));
    }
    this._pendingCommandResolvesAwaitingRevision = [];
    this._inboundStreamHoldback.clear();
    this._outboundStreamSeqByPeer.clear();
    this._cachedWelcomePacketByPeer.clear();
    this._cachedReconnectBundleByPeer.clear();

    if (this._role === 'host') {
      for (const existingPeerId of this._peersById.keys()) {
        if (existingPeerId !== this._localPeerId) {
          this.regionSubscriptionManager.removePeer(existingPeerId);
        }
      }
    }
    this._admission.leave();
    this._ports.reset();
    this._effects.reset();
    this._hostEpochSynced = false;
    this._reconnectVaultByPeerId.clear();
    this._reconnectToken = null;
    this._expectedPeerStreamSeq = 1;
    this._serverRevision = 0;
    this._frameSeq = 0;
    this._lastAckedServerRevision = 0;
    this._worldLootDrops.clear();
    this._hostPeerId = this._configuredHostPeerId;
    this._commandReceiptsById.clear();
    this._commandReceiptMetaById.clear();
    this._commandReceiptsByPeerSeq.clear();
    this._revisionDeltaLog.length=0;
    this._peersById.clear();
    this._actorSnapshotsByPeerId.clear();
    this._zonePolicyByPeerId.clear();
    this._sessionProjectionByPeerId.clear();
    this._lastBroadcastAppearanceByPeer.clear();
    this._roomId = null;
    this._role = 'offline';
  }

  /**
   * MultiplayerSession.submitCommand(type, payload, options)
   */
  async submitCommand(typeOrObject, payloadArg = {}, optionsArg = {}) {
    if (this._disposed) {
      return {
        ok: false,
        contractVersion: CONTRACT_VERSION,
        commandId: 'cmd_disposed',
        code: 'SESSION_DISPOSED',
        message: 'MultiplayerSession is disposed',
        committedRevision: this._serverRevision,
        events: [],
      };
    }

    let type = typeOrObject;
    let payload = payloadArg;
    let options = optionsArg || {};

    if (isPlainObject(typeOrObject)) {
      type = String(typeOrObject.type || typeOrObject.commandType || '').trim();
      payload = typeOrObject.payload !== undefined ? typeOrObject.payload : {};
      options = {
        commandId: typeOrObject.commandId,
        expectedRevision: typeOrObject.expectedRevision,
        timeoutMs: typeOrObject.timeoutMs,
      };
    }

    if (!this._roomId || this._role === 'offline') {
      return {
        ok: false,
        contractVersion: CONTRACT_VERSION,
        commandId: String(options?.commandId || 'cmd_offline'),
        code: 'SESSION_MISMATCH',
        message: 'Cannot submit command while session is offline',
        committedRevision: this._serverRevision,
        events: [],
      };
    }

    const requestedCmdId = isNonEmptyString(options?.commandId) ? options.commandId.trim() : null;
    if (requestedCmdId && this._pendingClientCommands.has(requestedCmdId)) {
      return this._pendingClientCommands.get(requestedCmdId).promise;
    }
    this._localClientSeq += 1;
    const clientSeq = this._localClientSeq;

    const envelope = createNetworkCommandEnvelope({
      commandId: requestedCmdId || `cmd_${this._roomId}_${this._localPeerId}_${clientSeq}`,
      clientId: this._localPeerId,
      actorId: isNonEmptyString(payload?.actorId) ? payload.actorId.trim() : this._localActorId,
      roomId: this._roomId,
      clientSeq,
      expectedRevision:
        Number.isInteger(options?.expectedRevision) ? options.expectedRevision :
          type==='interaction/port' ? this._ports.revision() : this._serverRevision,
      type: String(type || '').trim(),
      payload,
    });

    if (envelope.type === 'player/move' && this._replicator3D && this._role === 'client') {
      const targetPos = isPlainObject(envelope.payload?.position) ? envelope.payload.position : null;
      this._replicator3D.recordPredictedMove(clientSeq, {
        targetPosition: targetPos,
        dx: Number(envelope.payload?.dx) || 0,
        dy: Number(envelope.payload?.dy) || 0,
        dz: Number(envelope.payload?.dz) || 0,
        rotation: isPlainObject(envelope.payload?.rotation)
          ? envelope.payload.rotation
          : envelope.payload?.yawRad !== undefined
            ? yawToQuat(envelope.payload.yawRad)
            : null,
        floorId: envelope.payload?.floorId,
        domainId: envelope.payload?.domainId,
        animState: envelope.payload?.animState,
      });
    }

    if (this._role === 'host') {
      const { result, baseFrame, allPatches, mutations } = await this._adjudicateEnvelopeOnHost(envelope);
      if (baseFrame && this._role === 'host' && this._roomId === envelope.roomId && !this._disposed) {
        this._broadcastSyncFrameFromHost(baseFrame, allPatches, mutations);
        const hostViewFrame = this._dualRealmEnforced
          ? this._scopeSyncFrameForPeer(baseFrame, allPatches, [], this._localPeerId)
          : baseFrame;
        this._emitSyncFrame(hostViewFrame);
      }
      return result;
    }

    const cmdTimeoutMs = Math.max(2000, Number(options?.timeoutMs ?? 8000));
    let outerResolve;
    let outerReject;
    const promise = new Promise((resolve, reject) => {
      outerResolve = resolve;
      outerReject = reject;
    });

    const wirePacket = {
      wireType: WIRE_MESSAGE_TYPES.COMMAND_SUBMIT,
      channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
      roomId: this._roomId,
      targetPeerId: this._hostPeerId || '*',
      envelope,
    };

    const retryTimer = setInterval(() => {
      if (this._disposed || this.transport.state !== 'CONNECTED') return;
      this.transport.send(wirePacket, {
        channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
        targetPeerId: this._hostPeerId || '*',
      });
    }, 260);

    const timeoutTimer = setTimeout(() => {
      this._pendingClientCommands.delete(envelope.commandId);
      clearInterval(retryTimer);
      outerResolve({
        ok: false,
        contractVersion: CONTRACT_VERSION,
        commandId: envelope.commandId,
        code: 'INTERNAL_ERROR',
        message: `Command "${envelope.commandId}" timed out waiting for host adjudication`,
        recoverable: true,
        committedRevision: this._serverRevision,
        events: [],
      });
    }, cmdTimeoutMs);

    this._pendingClientCommands.set(envelope.commandId, {
      envelope,
      promise,
      resolve: outerResolve,
      reject: outerReject,
      retryTimer,
      timeoutTimer,
    });

    this.transport.send(wirePacket, {
      channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
      targetPeerId: this._hostPeerId || '*',
    });

    return promise;
  }

  /* ==========================================================================
   * Host Authoritative Command Adjudication & Incremental Domain Deltas
   * ======================================================================== */

  async _adjudicateEnvelopeOnHost(envelope) {
    const valid = validateNetworkCommandEnvelope(envelope);
    if (!valid.ok) {
      return {
        result: this._makeFailureResult(envelope?.commandId || 'invalid_cmd', 'INVALID_COMMAND', valid.reason),
        baseFrame: null,
        allPatches: [],
        mutations: [],
      };
    }

    if (this._disposed || this._role !== 'host' || !this._roomId || envelope.roomId !== this._roomId) {
      return {
        result: this._makeFailureResult(envelope.commandId, 'SESSION_MISMATCH', 'Room ID mismatch'),
        baseFrame: null,
        allPatches: [],
        mutations: [],
      };
    }

    if (this._admission) {
      const admCheck = this._admission.canDeliverToPeer(envelope.clientId, {
        roomId: this._roomId,
        worldId: this._worldDescriptor.worldId,
      });
      if (!admCheck.ok) {
        return {
          result: this._makeFailureResult(
            envelope.commandId,
            'UNAUTHORIZED_ACTOR',
            `Peer not admitted (${admCheck.reason})`
          ),
          baseFrame: null,
          allPatches: [],
          mutations: [],
        };
      }
    }

    const portError=this._ports.check(envelope);
    if (portError) return {result:this._makeFailureResult(envelope.commandId,'UNAUTHORIZED_ACTOR',portError),
      baseFrame:null,allPatches:[],mutations:[]};

    if (envelope.type.startsWith('combat/') &&
        (this._peersById.get(envelope.clientId)?.connected !== true ||
        this._actorSnapshotsByPeerId.get(envelope.clientId)?.actorId !== envelope.actorId ||
        (envelope.type === 'combat/start' && envelope.clientId !== this._localPeerId))) {
      return {result:this._makeFailureResult(envelope.commandId,'UNAUTHORIZED_ACTOR','该成员不属于当前玩家。'),
        baseFrame:null,allPatches:[],mutations:[]};
    }

    const fingerprint = computeCanonicalStateHash({
      type: envelope.type,
      actorId: envelope.actorId,
      payload: envelope.payload,
    });

    if (this._commandReceiptsById.has(envelope.commandId)) {
      const cached = this._commandReceiptsById.get(envelope.commandId);
      const meta = this._commandReceiptMetaById.get(envelope.commandId);
      if (meta && meta.clientId !== envelope.clientId) {
        return {
          result: this._makeFailureResult(
            envelope.commandId,
            'UNAUTHORIZED_ACTOR',
            'Command ID already owned by another peer'
          ),
          baseFrame: null,
          allPatches: [],
          mutations: [],
        };
      }
      if (meta && meta.fingerprint !== fingerprint) {
        return {
          result: this._makeFailureResult(
            envelope.commandId,
            'INVALID_COMMAND',
            'Command ID conflict with different payload'
          ),
          baseFrame: null,
          allPatches: [],
          mutations: [],
        };
      }
      const replayResult = cached.ok
        ? Object.freeze({ ...cached, idempotentReplay: true })
        : cached;
      return { result: replayResult, baseFrame: null, allPatches: [], mutations: [] };
    }

    const peerSeqKey = `${envelope.clientId}::${envelope.clientSeq}`;
    if (this._commandReceiptsByPeerSeq.has(peerSeqKey)) {
      const cached = this._commandReceiptsByPeerSeq.get(peerSeqKey);
      if (cached.commandId !== envelope.commandId) {
        return {
          result: this._makeFailureResult(
            envelope.commandId,
            'INVALID_COMMAND',
            'Command sequence already used by another command'
          ),
          baseFrame: null,
          allPatches: [],
          mutations: [],
        };
      }
      const replayResult = cached.ok
        ? Object.freeze({ ...cached, idempotentReplay: true })
        : cached;
      return { result: replayResult, baseFrame: null, allPatches: [], mutations: [] };
    }

    const prevAck = this._ackedCommandSeqByPeer[envelope.clientId] || 0;
    if (envelope.clientSeq > prevAck) {
      this._ackedCommandSeqByPeer[envelope.clientId] = envelope.clientSeq;
    }

    // Port authority commits synchronously. Publish the receipt before another
    // delivery can enter this branch, including a retry in the same microtask.
    const execution=this._executeDomainCommandOnHost(envelope);
    const execOut=execution?.then ? await execution : execution;
    const outcome = execOut.result;
    const mutations = execOut.mutations || [];

    this._commandReceiptsById.set(envelope.commandId, outcome);
    this._commandReceiptMetaById.set(envelope.commandId, {
      clientId: envelope.clientId,
      clientSeq: envelope.clientSeq,
      fingerprint,
    });
    this._commandReceiptsByPeerSeq.set(peerSeqKey, outcome);

    if (!outcome.ok) {
      return { result: outcome, baseFrame: null, allPatches: [], mutations: [] };
    }

    const { baseFrame, allPatches } = this._buildAuthoritativeSyncFrame(outcome.events || []);
    this._appendRevisionDeltaLog(
      this._serverRevision,
      baseFrame.frameSeq,
      envelope.commandId,
      outcome.events || [],
      mutations
    );
    return { result: outcome, baseFrame, allPatches, mutations };
  }

  _makeFailureResult(commandId, code, message) {
    return Object.freeze({
      ok: false,
      contractVersion: CONTRACT_VERSION,
      commandId: String(commandId || 'cmd_failed'),
      code: String(code || 'INVALID_COMMAND'),
      message: String(message || 'Command rejected by host'),
      recoverable: true,
      committedRevision: this._serverRevision,
      events: [],
    });
  }

  _makeSuccessResult(commandId, events = [], data = {}, mutations = []) {
    this._serverRevision += 1;
    const res = {
      ok: true,
      contractVersion: CONTRACT_VERSION,
      commandId,
      committedRevision: this._serverRevision,
      events,
      data,
    };
    const check = validateCommandResult(res);
    if (!check.ok) {
      throw new Error(`Invalid CommandResult generated on Host: ${check.errors[0].message}`);
    }
    return {
      result: Object.freeze(res),
      mutations,
    };
  }

  _wrapFailure(commandId, code, message) {
    return {
      result: this._makeFailureResult(commandId, code, message),
      mutations: [],
    };
  }

  _getPeerRegionKey(peerId) {
    return (
      this.regionSubscriptionManager.getPeerActiveRegion(peerId) ||
      normalizeRegionKey({}, this._worldDescriptor.worldId)
    );
  }

  _exportSingleActorBalanceCp(actorId) {
    if (!isNonEmptyString(actorId) || typeof this.economyLedger?.serialize !== 'function') return undefined;
    const snap = this.economyLedger.serialize();
    const found = Array.isArray(snap.accounts)
      ? snap.accounts.find((a) => a.actorId === actorId)
      : null;
    return found ? found.balanceCp : undefined;
  }

  _exportSingleActorInventorySlice(actorId) {
    if (!isNonEmptyString(actorId) || typeof this.inventoryService?.serialize !== 'function') return undefined;
    const snap = this.inventoryService.serialize();
    return snap.actors?.[actorId] ? deepCloneJson(snap.actors[actorId]) : undefined;
  }

  _executeDomainCommandOnHost(env) {
    if (env.type==='interaction/port') return this._ports.execute(env);
    const { commandId, clientId, actorId, type, payload } = env;
    const p = isPlainObject(payload) ? payload : {};

    // 0. Dual-Realm Gate Crossing / Zone Transition Command (W8-B7-03)
    if (type === 'world/transition_zone') {
      const outcome = this.transitionPeerZone(clientId, p, { skipBroadcast: true });
      if (!outcome.ok) {
        return this._wrapFailure(
          commandId,
          outcome.code === PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE
            ? 'UNAUTHORIZED_ACTOR'
            : outcome.code || 'BLOCKED',
          `${outcome.code}: ${outcome.message}`
        );
      }
      const snap = this._actorSnapshotsByPeerId.get(clientId);
      const ev = this._nextDomainEvent('world/realm_transitioned', 'spatial', snap.actorId, commandId, {
        peerId: clientId,
        passportId: outcome.passportId,
        realmScope: outcome.zonePolicy.realmScope,
        publicShardKey: outcome.zonePolicy.publicShardKey,
        regionKey: outcome.regionKey,
        position: { ...outcome.position },
      });
      return this._makeSuccessResult(
        commandId,
        [ev],
        {
          realmScope: outcome.zonePolicy.realmScope,
          publicShardKey: outcome.zonePolicy.publicShardKey,
          zonePolicy: outcome.zonePolicy,
          regionKey: outcome.regionKey,
          position: outcome.position,
        },
        [
          {
            kind: 'actor_pose',
            peerId: clientId,
            snapshot: deepCloneJson(snap),
          },
        ]
      );
    }

    // 1. Exploration 3D transform / movement + region subscription tracking
    if (type === 'player/move') {
      const snap = this._actorSnapshotsByPeerId.get(clientId);
      if (!snap) {
        return this._wrapFailure(commandId, 'UNAUTHORIZED_ACTOR', `Unknown peer "${clientId}"`);
      }

      if (
        this._dualRealmEnforced &&
        (isNonEmptyString(p.regionId) || isNonEmptyString(p.topologyLayer) || isNonEmptyString(p.hubId))
      ) {
        const candidateZonePolicy = resolveNetworkZonePolicy({
          hubId: p.hubId ?? null,
          settlementId: p.settlementId ?? null,
          regionId: p.regionId ?? null,
          topologyLayer: p.topologyLayer ?? null,
          worldPos: isPlainObject(p.position) ? p.position : snap.position,
          worldId: this._worldDescriptor.worldId,
        });
        if (candidateZonePolicy.realmScope === REALM_SCOPES.PRIVATE_OUTER_WORLD) {
          const candidatePassportId =
            clientId === this._localPeerId
              ? this._passportId || snap.passportId
              : snap.passportId || this._peersById.get(clientId)?.passportId;
          const access = canPeerEnterOuterWorld({
            worldId: this._worldDescriptor.worldId,
            ownerPassportId: this._ownerPassportId,
            candidatePassportId,
            accessGrants: this._accessGrants,
            partyMemberPassportIds: this._partyMemberPassportIds,
            partyLeaderPassportId: this._partyLeaderPassportId,
          });
          if (!access.allowed) {
            return this._wrapFailure(
              commandId,
              'UNAUTHORIZED_ACTOR',
              `${PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE}: Uninvited peer "${clientId}" cannot enter private outer world`
            );
          }
        }
      }

      const prevPos = { ...snap.position };
      const nextPos = isPlainObject(p.position)
        ? {
            x: roundDeterministic(p.position.x ?? prevPos.x, 4),
            y: roundDeterministic(p.position.y ?? prevPos.y, 4),
            z: roundDeterministic(p.position.z ?? prevPos.z, 4),
          }
        : {
            x: roundDeterministic(prevPos.x + (Number(p.dx) || 0), 4),
            y: roundDeterministic(prevPos.y + (Number(p.dy) || 0), 4),
            z: roundDeterministic(prevPos.z + (Number(p.dz) || 0), 4),
          };

      const maxStepMeters = Number(p.maxStepMeters ?? 36);
      const stepDist = Math.hypot(nextPos.x - prevPos.x, nextPos.z - prevPos.z);
      if (stepDist > maxStepMeters) {
        return this._wrapFailure(commandId, 'OUT_OF_RANGE', `Movement step ${stepDist.toFixed(2)}m exceeds cap`);
      }

      const dtSec = Math.max(0.016, Number(p.dtSec ?? 0.05));
      snap.velocity = isPlainObject(p.velocity)
        ? {
            x: roundDeterministic(p.velocity.x ?? 0, 4),
            y: roundDeterministic(p.velocity.y ?? 0, 4),
            z: roundDeterministic(p.velocity.z ?? 0, 4),
          }
        : {
            x: roundDeterministic((nextPos.x - prevPos.x) / dtSec, 4),
            y: roundDeterministic((nextPos.y - prevPos.y) / dtSec, 4),
            z: roundDeterministic((nextPos.z - prevPos.z) / dtSec, 4),
          };
      snap.position = nextPos;
      if (isPlainObject(p.rotation)) {
        snap.rotation = {
          x: roundDeterministic(p.rotation.x ?? 0, 6),
          y: roundDeterministic(p.rotation.y ?? 0, 6),
          z: roundDeterministic(p.rotation.z ?? 0, 6),
          w: roundDeterministic(p.rotation.w ?? 1, 6),
        };
      } else if (p.yawRad !== undefined) {
        snap.rotation = yawToQuat(Number(p.yawRad) || 0);
      }
      if ((Number.isInteger(p.floorId) && snap.floorId!==p.floorId) ||
          (Number.isInteger(p.domainId) && snap.domainId!==p.domainId)) this._ports.release(snap.actorId);
      if (Number.isInteger(p.floorId)) snap.floorId = p.floorId;
      if (Number.isInteger(p.domainId)) snap.domainId = p.domainId;
      if (isNonEmptyString(p.animState)) snap.animState = p.animState.trim();

      if (isNonEmptyString(p.regionId) || p.updateRegionSubscription === true) {
        const nextRegion = resolveRegionKeyFromPosition({
          worldId: this._worldDescriptor.worldId,
          domainId: snap.domainId,
          floorId: snap.floorId,
          regionId: p.regionId,
          position: snap.position,
          regionSpanMeters: this.regionSubscriptionManager.regionSpanMeters,
        });
        if (this._getPeerRegionKey(clientId).regionId!==nextRegion.regionId) this._ports.release(snap.actorId);
        this.regionSubscriptionManager.setPeerActiveRegion(clientId, nextRegion, {
          passportId: snap.passportId,
        });
      }

      const ev = this._nextDomainEvent('spatial/actor_moved', 'spatial', snap.actorId, commandId, {
        peerId: clientId,
        actorId: snap.actorId,
        position: { ...snap.position },
        floorId: snap.floorId,
      });
      return this._makeSuccessResult(
        commandId,
        [ev],
        {
          actorId: snap.actorId,
          position: { ...snap.position },
          rotation: { ...snap.rotation },
        },
        [
          {
            kind: 'actor_pose',
            globalPartyScope: !this._dualRealmEnforced,
            peerId: clientId,
            snapshot: deepCloneJson(snap),
          },
        ]
      );
    }

    // 2. Version-diffed appearance & equipment revision sync
    if (type === 'player/appearance') {
      const peer = this._peersById.get(clientId);
      const snap = this._actorSnapshotsByPeerId.get(clientId);
      if (!peer || !snap) {
        return this._wrapFailure(commandId, 'UNAUTHORIZED_ACTOR', `Unknown peer "${clientId}"`);
      }
      if (isNonEmptyString(p.appearanceHash)) {
        peer.appearanceHash = p.appearanceHash.trim();
        snap.appearanceHash = peer.appearanceHash;
      }
      if (Number.isInteger(p.equipmentRevision) && p.equipmentRevision >= 0) {
        peer.equipmentRevision = p.equipmentRevision;
        snap.equipmentRevision = p.equipmentRevision;
      }
      const ev = this._nextDomainEvent('actor/appearance_updated', 'actor', snap.actorId, commandId, {
        peerId: clientId,
        appearanceHash: peer.appearanceHash,
        equipmentRevision: peer.equipmentRevision,
      });
      return this._makeSuccessResult(
        commandId,
        [ev],
        {
          appearanceHash: peer.appearanceHash,
          equipmentRevision: peer.equipmentRevision,
        },
        [
          {
            kind: 'peer_appearance',
            globalPartyScope: !this._dualRealmEnforced,
            peerId: clientId,
            appearanceHash: peer.appearanceHash,
            equipmentRevision: peer.equipmentRevision,
          },
        ]
      );
    }

    // 3. Explicit partitioned region operation command
    if (type === 'world/region_op') {
      const regionKey = isPlainObject(p.regionKey)
        ? normalizeRegionKey(p.regionKey, this._worldDescriptor.worldId)
        : resolveRegionKeyFromPosition({
            worldId: this._worldDescriptor.worldId,
            domainId: p.domainId ?? 0,
            floorId: p.floorId ?? 0,
            regionId: p.regionId,
            regionSpanMeters: this.regionSubscriptionManager.regionSpanMeters,
          });

      if (this._dualRealmEnforced) {
        const subCheck = this.regionSubscriptionManager.canPeerSubscribeToRegion(clientId, regionKey, {
          passportId: this._peersById.get(clientId)?.passportId || null,
          isTransitioningActive: true,
        });
        if (!subCheck.allowed) {
          return this._wrapFailure(
            commandId,
            'UNAUTHORIZED_ACTOR',
            `${PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE}: Uninvited peer "${clientId}" cannot mutate private outer-world region "${regionKey.regionId}"`
          );
        }
      }

      if (!isNonEmptyString(p.kind)) {
        return this._wrapFailure(commandId, 'INVALID_COMMAND', 'world/region_op requires a non-empty kind');
      }

      const action = this._runHostRegionAction({
        stage: () => ({
          ok: true,
          regionKey: { ...regionKey },
          spec: {
            kind: p.kind.trim(),
            entityId: p.entityId,
            actorId,
            passportId: this._peersById.get(clientId)?.passportId || null,
            gameSeconds: this._getSafeWorldClockSeconds(),
            payload: isPlainObject(p.payload) ? p.payload : {},
          },
        }),
      });
      if (!action.ok || !action.operation) {
        return this._wrapFailure(commandId, 'BLOCKED', `Region operation rejected (${action.reason || 'rejected'})`);
      }
      const op = action.operation;
      const ev = this._nextDomainEvent('world/region_delta', 'world', actorId, commandId, {
        regionId: regionKey.regionId,
        opId: op.opId,
        kind: op.kind,
        entityId: op.entityId,
      });
      return this._makeSuccessResult(commandId, [ev], { regionKey, opId: op.opId, revision: op.revision }, []);
    }

    // 4. Authoritative WorldClock advance
    if (type === 'time/advance') {
      const seconds = Number(p.seconds ?? p.deltaSeconds ?? 0);
      if (!Number.isFinite(seconds) || seconds <= 0) {
        return this._wrapFailure(commandId, 'INVALID_COMMAND', 'time/advance requires seconds > 0');
      }
      const reason = ['exploration', 'rest', 'travel', 'combat'].includes(p.reason)
        ? p.reason
        : 'exploration';
      const interval = this.worldClock.advanceBy(seconds, reason);
      const ev = this._nextDomainEvent('time/clock_advanced', 'time', actorId, commandId, {
        fromSec: interval.fromSec,
        toSec: interval.toSec,
        elapsedSec: interval.elapsedSec,
        reason,
      });
      return this._makeSuccessResult(
        commandId,
        [ev],
        {
          worldClockSeconds: this._getSafeWorldClockSeconds(),
          interval,
        },
        [
          {
            kind: 'clock_state',
            globalPartyScope: true,
            worldClockState: this._getSafeWorldClockState(),
          },
        ]
      );
    }

    // 5. Spawn unique ground loot drop
    if (type === 'world/spawn_loot') {
      const dropId = String(p.dropId || '').trim();
      const itemId = String(p.itemId || '').trim();
      const quantity = Math.max(1, Math.floor(Number(p.quantity ?? 1)));
      if (!dropId || !itemId) {
        return this._wrapFailure(commandId, 'INVALID_COMMAND', 'world/spawn_loot requires dropId and itemId');
      }
      if (this._worldLootDrops.has(dropId)) {
        return this._wrapFailure(commandId, 'ALREADY_OCCUPIED', `Loot drop "${dropId}" already exists`);
      }
      const pos = {
        x: roundDeterministic(p.position?.x ?? 0, 4),
        y: roundDeterministic(p.position?.y ?? 0, 4),
        z: roundDeterministic(p.position?.z ?? 0, 4),
      };
      const regionKey = resolveRegionKeyFromPosition({
        worldId: this._worldDescriptor.worldId,
        domainId: Number.isInteger(p.domainId) ? p.domainId : 0,
        floorId: Number.isInteger(p.floorId) ? p.floorId : 0,
        regionId: p.regionId,
        position: pos,
        regionSpanMeters: this.regionSubscriptionManager.regionSpanMeters,
      });
      const dropRecord = {
        dropId,
        itemId,
        quantity,
        position: pos,
        regionKey,
        claimedByActorId: null,
        claimedByPeerId: null,
        claimedByCommandId: null,
        claimedAtRevision: null,
      };
      const action = this._runHostRegionAction({
        stage: (tx) => {
          this._worldLootDrops.set(dropId, dropRecord);
          tx.onRollback(() => {
            this._worldLootDrops.delete(dropId);
          });
          return {
            ok: true,
            result: dropRecord,
            regionKey: { ...regionKey },
            spec: {
              kind: 'container.mutated',
              entityId: dropId,
              actorId: toOptionalRegionActorId(actorId),
              gameSeconds: this._getSafeWorldClockSeconds(),
              payload: { action: 'loot_spawned', dropId, itemId, quantity, position: pos },
            },
          };
        },
      });
      if (!action.ok) {
        return this._wrapFailure(commandId, 'BLOCKED', `Region operation rejected (${action.reason || 'rejected'})`);
      }
      const ev = this._nextDomainEvent('loot/spawned', 'world', actorId, commandId, { ...dropRecord });
      return this._makeSuccessResult(
        commandId,
        [ev],
        { drop: { ...dropRecord } },
        [
          {
            kind: 'loot_delta',
            regionKey,
            drop: deepCloneJson(dropRecord),
          },
        ]
      );
    }

    // 6. Atomic exclusive ground loot pickup
    if (type === 'world/pickup_loot') {
      const peer = this._peersById.get(clientId);
      const snap = this._actorSnapshotsByPeerId.get(clientId);
      if (!peer?.connected || !snap || peer.actorId !== actorId || snap.actorId !== actorId) {
        return this._wrapFailure(commandId, 'UNAUTHORIZED_ACTOR', `Actor "${actorId}" does not belong to peer "${clientId}"`);
      }
      const dropId = String(p.dropId || '').trim();
      const drop = this._worldLootDrops.get(dropId);
      if (!drop) {
        return this._wrapFailure(commandId, 'NOT_FOUND', `Ground drop "${dropId}" not found`);
      }
      if (drop.regionKey && !this.regionSubscriptionManager.isPeerSubscribed(clientId, drop.regionKey)) {
        return this._wrapFailure(commandId, 'OUT_OF_RANGE', `Ground drop "${dropId}" is outside subscribed regions`);
      }
      if (drop.claimedByActorId !== null) {
        return this._wrapFailure(
          commandId,
          'ALREADY_OCCUPIED',
          `Ground drop "${dropId}" already claimed by "${drop.claimedByActorId}"`
        );
      }

      const regionKey = drop.regionKey || this._getPeerRegionKey(clientId);
      const prevClaim = {
        claimedByActorId: drop.claimedByActorId,
        claimedByPeerId: drop.claimedByPeerId,
        claimedByCommandId: drop.claimedByCommandId,
        claimedAtRevision: drop.claimedAtRevision,
      };
      const action = this._runHostRegionAction({
        services: [this.inventoryService, this.questService],
        stage: (tx) => {
          this.inventoryService.ensureActor(actorId);
          const addRes = this.inventoryService.addItems(
            actorId,
            [{ id: drop.itemId, quantity: drop.quantity }],
            { commandId: `inv_pickup_${commandId}`, sessionId: this._sessionTag }
          );
          if (!addRes.ok) {
            return {
              ok: false,
              code: addRes.code || 'BLOCKED',
              reason: addRes.reason || 'Inventory full',
              result: addRes,
            };
          }

          drop.claimedByActorId = actorId;
          drop.claimedByPeerId = clientId;
          drop.claimedByCommandId = commandId;
          drop.claimedAtRevision = this._serverRevision + 1;
          tx.onRollback(() => {
            drop.claimedByActorId = prevClaim.claimedByActorId;
            drop.claimedByPeerId = prevClaim.claimedByPeerId;
            drop.claimedByCommandId = prevClaim.claimedByCommandId;
            drop.claimedAtRevision = prevClaim.claimedAtRevision;
          });

          this.questService.applyEvent?.({
            eventId: `quest_evt_pickup_${dropId}`,
            type: 'pickup',
            actorId,
            payload: { itemId: drop.itemId, quantity: drop.quantity, dropId },
          });

          return {
            ok: true,
            result: { addRes },
            regionKey: { ...regionKey },
            spec: {
              kind: 'container.mutated',
              entityId: dropId,
              actorId: toOptionalRegionActorId(actorId),
              gameSeconds: this._getSafeWorldClockSeconds(),
              payload: { action: 'loot_claimed', dropId, claimedByActorId: actorId },
            },
          };
        },
      });
      if (!action.ok) {
        if (action.phase === 'stage' && action.code) {
          return this._wrapFailure(commandId, action.code, action.reason);
        }
        return this._wrapFailure(commandId, 'BLOCKED', `Region operation rejected (${action.reason || 'rejected'})`);
      }
      const { addRes } = action.result;

      const ev = this._nextDomainEvent('loot/picked_up', 'inventory', actorId, commandId, {
        dropId,
        itemId: drop.itemId,
        quantity: drop.quantity,
        claimedByActorId: actorId,
        claimedByPeerId: clientId,
      });
      return this._makeSuccessResult(
        commandId,
        [...(addRes.events || []), ev],
        {
          dropId,
          itemId: drop.itemId,
          quantity: drop.quantity,
          claimedByActorId: actorId,
        },
        [
          {
            kind: 'loot_delta',
            regionKey,
            drop: deepCloneJson(drop),
            actorInventories: {
              [actorId]: this._exportSingleActorInventorySlice(actorId),
            },
            questSnapshotSlice: typeof this.questService?.serialize === 'function' ? roomQuests(this.questService) : null,
          },
        ]
      );
    }

    // 7. Seed merchant stock & account on Host
    if (type === 'economy/seed_merchant') {
      const merchantId = String(p.merchantId || '').trim();
      if (!merchantId) {
        return this._wrapFailure(commandId, 'INVALID_COMMAND', 'merchantId is required');
      }
      const goldGp = Math.max(0, Number(p.initialGoldGp ?? 500));
      const regionKey = this._getPeerRegionKey(clientId);
      const action = this._runHostRegionAction({
        services: [this.economyLedger, this.inventoryService],
        stage: () => {
          this.economyLedger.initializeAccount(merchantId, { goldGp, overwrite: true });
          this.inventoryService.ensureActor(merchantId, Array.isArray(p.items) ? p.items : []);
          return {
            ok: true,
            regionKey: { ...regionKey },
            spec: {
              kind: 'merchant.stock.changed',
              entityId: merchantId,
              actorId: toOptionalRegionActorId(actorId),
              gameSeconds: this._getSafeWorldClockSeconds(),
              payload: { merchantId, seeded: true },
            },
          };
        },
      });
      if (!action.ok) {
        return this._wrapFailure(commandId, 'BLOCKED', `Region operation rejected (${action.reason || 'rejected'})`);
      }
      const ev = this._nextDomainEvent('economy/merchant_seeded', 'economy', actorId, commandId, {
        merchantId,
        goldGp,
      });
      return this._makeSuccessResult(
        commandId,
        [ev],
        { merchantId, goldGp },
        [
          {
            kind: 'ledger_inventory_delta',
            regionKey,
            balancesCp: {
              [merchantId]: this._exportSingleActorBalanceCp(merchantId),
            },
            actorInventories: {
              [merchantId]: this._exportSingleActorInventorySlice(merchantId),
            },
          },
        ]
      );
    }

    // 8. Bilateral atomic trade via TransactionCoordinator
    if (type === 'economy/trade') {
      const buyerId = String(p.buyerId || actorId).trim();
      const sellerId = isNonEmptyString(p.sellerId) ? p.sellerId.trim() : null;
      const items = Array.isArray(p.items) ? p.items : [];
      const regionKey = this._getPeerRegionKey(clientId);
      const tradeServices = [this.transactionCoordinator];
      if (this.economyLedger && this.transactionCoordinator?._ledger !== this.economyLedger) {
        tradeServices.push(this.economyLedger);
      }
      if (this.inventoryService && this.transactionCoordinator?._inventory !== this.inventoryService) {
        tradeServices.push(this.inventoryService);
      }
      const action = this._runHostRegionAction({
        services: tradeServices,
        stage: () => {
          const txRes = this.transactionCoordinator.executeTrade({
            commandId: `tx_${commandId}`,
            sessionId: this._sessionTag,
            actorId: buyerId,
            buyerId,
            sellerId,
            items,
            totalCostGp: p.totalCostGp ?? p.totalPriceGp ?? p.priceGp,
            totalCostCp: p.totalCostCp ?? p.totalPriceCp ?? p.priceCp,
            requireSellerStock: p.requireSellerStock !== false,
            creditSeller: true,
            reason: String(p.reason || `Trade between ${buyerId} and ${sellerId || 'shop'}`),
          });
          if (!txRes.ok) {
            return {
              ok: false,
              code: txRes.code || 'INSUFFICIENT_FUNDS',
              reason: txRes.reason || 'Trade rejected',
              result: txRes,
            };
          }
          return {
            ok: true,
            result: { txRes },
            regionKey: { ...regionKey },
            spec: {
              kind: 'merchant.stock.changed',
              entityId: sellerId || buyerId,
              actorId: toOptionalRegionActorId(buyerId),
              gameSeconds: this._getSafeWorldClockSeconds(),
              payload: { transactionId: txRes.transactionId, buyerId, sellerId },
            },
          };
        },
      });
      if (!action.ok) {
        if (action.phase === 'stage' && action.code) {
          return this._wrapFailure(commandId, action.code, action.reason);
        }
        return this._wrapFailure(commandId, 'BLOCKED', `Region operation rejected (${action.reason || 'rejected'})`);
      }
      const { txRes } = action.result;

      const balancesCp = { [buyerId]: this._exportSingleActorBalanceCp(buyerId) };
      const actorInventories = { [buyerId]: this._exportSingleActorInventorySlice(buyerId) };
      if (sellerId) {
        balancesCp[sellerId] = this._exportSingleActorBalanceCp(sellerId);
        actorInventories[sellerId] = this._exportSingleActorInventorySlice(sellerId);
      }

      return this._makeSuccessResult(
        commandId,
        [...(txRes.events || [])],
        {
          transactionId: txRes.transactionId,
          buyerId,
          sellerId,
          balanceAfterGp: txRes.balanceAfterGp,
          balanceAfterCp: txRes.balanceAfterCp,
          itemsAdded: txRes.itemsAdded,
        },
        [
          {
            kind: 'ledger_inventory_delta',
            regionKey,
            balancesCp,
            actorInventories,
          },
        ]
      );
    }

    // 9. Atomic player-to-player inventory transfer
    if (type === 'inventory/transfer') {
      const fromActorId = String(p.fromActorId || actorId).trim();
      const toActorId = String(p.toActorId || '').trim();
      const items = Array.isArray(p.items) ? p.items : [];
      const xfer = this.inventoryService.transfer({
        commandId: `xfer_${commandId}`,
        sessionId: this._sessionTag,
        fromActorId,
        toActorId,
        items,
      });
      if (!xfer.ok) {
        return this._wrapFailure(commandId, xfer.code || 'BLOCKED', xfer.reason);
      }
      const regionKey = this._getPeerRegionKey(clientId);
      return this._makeSuccessResult(
        commandId,
        [...(xfer.events || [])],
        {
          fromActorId,
          toActorId,
          itemsTransferred: xfer.itemsTransferred,
        },
        [
          {
            kind: 'ledger_inventory_delta',
            regionKey,
            balancesCp: {},
            actorInventories: {
              [fromActorId]: this._exportSingleActorInventorySlice(fromActorId),
              [toActorId]: this._exportSingleActorInventorySlice(toActorId),
            },
          },
        ]
      );
    }

    // 10. Authoritative Quest lifecycle (register, accept, event, turn_in)
    if (type.startsWith('quest/') && personalCommand(this.questService,p))
      return this._wrapFailure(commandId,'BLOCKED','Personal journal is paused');
    if (type === 'quest/register') {
      const questDef = p.quest;
      if (!isPlainObject(questDef) || !isNonEmptyString(questDef.id || questDef.questId)) {
        return this._wrapFailure(commandId, 'INVALID_COMMAND', 'quest/register requires valid quest definition');
      }
      const qId = String(questDef.id || questDef.questId).trim();
      const clonedDef = deepCloneJson(questDef);
      this._questDefinitionsById.set(qId, clonedDef);
      this.questService.registerQuest(questDef);
      const ev = this._nextDomainEvent('quest/registered', 'quest', actorId, commandId, { questId: qId });
      return this._makeSuccessResult(
        commandId,
        [ev],
        { questId: qId },
        [
          {
            kind: 'quest_delta',
            globalPartyScope: true,
            newQuestDefinition: clonedDef,
            questSnapshotSlice: roomQuests(this.questService),
          },
        ]
      );
    }

    if (type === 'quest/accept') {
      const questId = String(p.questId || '').trim();
      let addedDef = null;
      if (p.questDefinition && !this._questDefinitionsById.has(questId)) {
        addedDef = deepCloneJson(p.questDefinition);
        this._questDefinitionsById.set(questId, addedDef);
        this.questService.registerQuest(p.questDefinition);
      }
      const qRes = this.questService.acceptQuest({
        commandId: `q_acc_${commandId}`,
        actorId,
        questId,
      });
      if (!qRes.ok) {
        return this._wrapFailure(commandId, qRes.code || 'INVALID_COMMAND', qRes.message);
      }
      return this._makeSuccessResult(
        commandId,
        [...(qRes.events || [])],
        qRes.data,
        [
          {
            kind: 'quest_delta',
            globalPartyScope: true,
            ...(addedDef ? { newQuestDefinition: addedDef } : {}),
            questSnapshotSlice: roomQuests(this.questService),
          },
        ]
      );
    }

    if (type === 'quest/event') {
      const qRes = this.questService.applyEvent({
        commandId: `q_evt_${commandId}`,
        actorId,
        type: String(p.eventType || p.type || 'interact'),
        eventId: String(p.eventId || `evt_${commandId}`),
        payload: isPlainObject(p.eventPayload) ? p.eventPayload : p,
      });
      if (!qRes.ok) {
        return this._wrapFailure(commandId, qRes.code || 'INVALID_COMMAND', qRes.message);
      }
      return this._makeSuccessResult(
        commandId,
        [...(qRes.events || [])],
        qRes.data,
        [
          {
            kind: 'quest_delta',
            globalPartyScope: true,
            questSnapshotSlice: roomQuests(this.questService),
          },
        ]
      );
    }

    if (type === 'quest/turn_in') {
      const recipientActorId = String(p.recipientActorId || actorId).trim();
      const questId = String(p.questId || '').trim();
      const regionKey = this._getPeerRegionKey(clientId);
      const turnInServices = [this.economyLedger, this.inventoryService, this.questService];
      if (
        this.rewardGrantService &&
        this.questService?._rewardGrantService !== this.rewardGrantService
      ) {
        turnInServices.push(this.rewardGrantService);
      }
      const action = this._runHostRegionAction({
        services: turnInServices,
        stage: () => {
          const qRes = this.questService.turnInAndClaimReward({
            commandId: `q_turnin_${commandId}`,
            actorId: recipientActorId,
            questId,
            rewardStageId: p.rewardStageId,
            ...(isNonEmptyString(p.recipientPassportId)
              ? { recipientPassportId: p.recipientPassportId.trim() }
              : {}),
          });
          if (!qRes.ok) {
            return {
              ok: false,
              code: qRes.code || 'INVALID_COMMAND',
              reason: qRes.message || qRes.reason || 'Quest turn-in rejected',
              result: qRes,
            };
          }

          if (!qRes.idempotentReplay && qRes.data?.rewards) {
            const settleRes = this._settleQuestRewardsOnHost({
              questId,
              rewardStageId: qRes.data.rewardStageId,
              actorId: recipientActorId,
              rewards: qRes.data.rewards,
            });
            if (settleRes && settleRes.ok === false) {
              return {
                ok: false,
                code: settleRes.code || 'REWARD_SETTLEMENT_FAILED',
                reason: settleRes.message || 'Quest reward settlement rejected',
              };
            }
          }

          return {
            ok: true,
            result: { qRes },
            regionKey: { ...regionKey },
            spec: {
              kind: 'quest.branch.resolved',
              entityId: questId,
              actorId: toOptionalRegionActorId(recipientActorId),
              gameSeconds: this._getSafeWorldClockSeconds(),
              payload: {
                questId,
                rewardStageId: qRes.data?.rewardStageId || 'final',
                status: qRes.data?.status || 'COMPLETED',
              },
            },
          };
        },
      });
      if (!action.ok) {
        if (action.phase === 'stage' && action.code) {
          return this._wrapFailure(commandId, action.code, action.reason);
        }
        return this._wrapFailure(commandId, 'BLOCKED', `Region operation rejected (${action.reason || 'rejected'})`);
      }
      const { qRes } = action.result;

      return this._makeSuccessResult(
        commandId,
        [...(qRes.events || [])],
        qRes.data,
        [
          {
            kind: 'quest_delta',
            globalPartyScope: true,
            questSnapshotSlice: roomQuests(this.questService),
            balancesCp: {
              [recipientActorId]: this._exportSingleActorBalanceCp(recipientActorId),
            },
            actorInventories: {
              [recipientActorId]: this._exportSingleActorInventorySlice(recipientActorId),
            },
          },
        ]
      );
    }

    // 11. Authoritative Turn-Based Co-op Combat
    if (type === 'combat/start') {
      if (this._combatSummary.inCombat) return this._wrapFailure(commandId,'BLOCKED','请先结束当前遭遇。');
      const encounterId = String(p.encounterId || 'enc_coop_01').trim();
      const enemySpecs = Array.isArray(p.enemies) ? p.enemies : [];
      const partyUnits = [];

      const sortedSnapshots = Array.from(this._actorSnapshotsByPeerId.values()).sort((a, b) =>
        a.actorId.localeCompare(b.actorId)
      );
      for (let idx = 0; idx < sortedSnapshots.length; idx += 1) {
        const snap = sortedSnapshots[idx];
        const trusted = this._combatActor(snap.actorId);
        if (trusted?.id===snap.actorId && trusted.faction==='party') {
          partyUnits.push(trusted);
          continue;
        }
        const proj = this._sessionProjectionByPeerId.get(snap.peerId);
        const sessionLevel = proj ? proj.effectiveSessionLevel : 4;
        const unit = createCharacter({
          id: snap.actorId,
          name: snap.actorId,
          classId: 'wizard',
          level: sessionLevel,
          faction: 'party',
          isPlayer: true,
        });
        unit.team = 'party';
        unit.hp = Number(snap.hp ?? unit.maxHp ?? 36);
        unit.maxHp = Number(snap.maxHp ?? unit.maxHp ?? 36);
        unit.initiativeBonus = 24 - idx;
        unit.floorId = snap.floorId || 0;
        unit.position = { ...snap.position };
        if (Array.isArray(unit.knownActions) && !unit.knownActions.includes('magic_missile')) {
          unit.knownActions.push('magic_missile');
        }
        partyUnits.push(unit);
      }

      const enemyUnits = enemySpecs.map((e, eIdx) => {
        const trusted = this._combatActor(e.id);
        if (trusted?.faction==='hostile') return trusted;
        const foe = createCharacter({
          id: String(e.id || `enemy_${eIdx + 1}`),
          name: String(e.name || e.id || `Enemy_${eIdx + 1}`),
          classId: 'fighter',
          level: 1,
          faction: 'hostile',
          isPlayer: false,
        });
        foe.team = 'enemy';
        foe.isHostile = true;
        foe.archetypeId = String(e.archetypeId || 'ash_raider');
        foe.hp = Math.max(1, Number(e.hp ?? 8));
        foe.maxHp = Math.max(1, Number(e.maxHp ?? e.hp ?? 8));
        foe.baseAC = Number(e.ac ?? 10);
        foe.initiativeBonus = Number(e.initiativeBonus ?? (-5 - eIdx));
        foe.floorId = Number(e.floorId ?? 0);
        foe.position = {
          x: roundDeterministic(e.position?.x ?? (4 + eIdx * 2), 4),
          y: roundDeterministic(e.position?.y ?? 0, 4),
          z: roundDeterministic(e.position?.z ?? 4, 4),
        };
        return foe;
      });

      const raidEpoch = ++this._raidEpoch;
      const raid = new this._RaidEncounter(this.combatService,encounterId,actorId,
        sortedSnapshots,this._raidCompanions(),raidEpoch,{
          worldId: () => this._effects.worldId() ?? this._worldDescriptor.worldId,
          authority: () => (this._role === 'host' && !this._disposed && this._roomId ? 'host' : 'guest'),
          clock: this.worldClock,
          ...this._effects.raidHooks(),
          onFact: createHostFactAdapter(this, {
            roomId: this._roomId,
            epoch: this._effects.epoch,
            encounterId,
            raidEpoch,
          }),
        });
      if (!raid.start(partyUnits,enemyUnits)) {
        raid.dispose();
        return this._wrapFailure(commandId,'INVALID_COMMAND','参战者编号重复。');
      }
      this._hostRaid?.dispose();
      this._ports.interrupt();
      this._hostRaid = raid;
      const botEvents = raid.advanceBots();
      const {questEvents,questDelta} = this._projectCombatDefeats(botEvents);
      this._syncCombatEngineToSummary(encounterId);

      const ev = this._nextDomainEvent('combat/encounter_started', 'combat', actorId, commandId, {
        encounterId,
        activeCombatantId: this._combatSummary.activeCombatantId,
        initiativeOrder: [...this._combatSummary.initiativeOrder],
      });
      return this._makeSuccessResult(
        commandId,
        [ev,...botEvents,...questEvents],
        deepCloneJson(this._combatSummary),
        [
          {
            kind: 'combat_delta',
            regionKey: this._getPeerRegionKey(clientId),
            combatSummary: deepCloneJson(this._combatSummary),
            ...questDelta,
          },
        ]
      );
    }

    if (type === 'combat/move') {
      const moveRes = this.combatService.move({
        commandId: `cb_mv_${commandId}`,
        actorId,
        targetPos: p.targetPos || p.destination || p.position,
        floorId: p.floorId,
      });
      if (!moveRes.ok) {
        return this._wrapFailure(commandId, moveRes.code || 'BLOCKED', moveRes.reason);
      }
      for (const snap of this._actorSnapshotsByPeerId.values()) {
        if (snap.actorId === actorId) {
          snap.position = { ...moveRes.position };
          snap.floorId = moveRes.floorId;
        }
      }
      this._syncCombatEngineToSummary(this._combatSummary.encounterId);
      return this._makeSuccessResult(
        commandId,
        [...(moveRes.events || [])],
        {
          moveResult: moveRes,
          combat: deepCloneJson(this._combatSummary),
        },
        [
          {
            kind: 'combat_delta',
            regionKey: this._getPeerRegionKey(clientId),
            combatSummary: deepCloneJson(this._combatSummary),
          },
        ]
      );
    }

    if (type === 'combat/action') {
      if (!this._hostRaid) return this._wrapFailure(commandId,'BLOCKED','遭遇尚未建立。');
      const actRes = this._hostRaid.action({
        commandId: 'cb_act_'+commandId,actorId,skillId:String(p.skillId || p.actionId || 'magic_missile'),
        targetIds:p.targetIds ?? (p.targetId ? [p.targetId] : []),targetPoint:p.targetPoint,
        partId:p.partId,
      });
      if (!actRes.ok) return this._wrapFailure(commandId,actRes.code || 'BLOCKED',actRes.reasonZh ?? actRes.reason);

      const {questEvents,questDelta} = this._projectCombatDefeats(actRes.events);
      this._syncCombatEngineToSummary(this._combatSummary.encounterId);
      return this._makeSuccessResult(
        commandId,
        [...(actRes.events || []), ...questEvents],
        {
          actionResult: actRes,
          combat: deepCloneJson(this._combatSummary),
        },
        [
          {
            kind: 'combat_delta',
            regionKey: this._getPeerRegionKey(clientId),
            combatSummary: deepCloneJson(this._combatSummary),
            ...questDelta,
          },
        ]
      );
    }

    if (type === 'combat/end_turn') {
      if (!this.combatService.engine.inCombat) {
        return this._wrapFailure(commandId, 'BLOCKED', 'Not currently in combat');
      }
      const active = this.combatService.engine.getActiveCombatant();
      if (active && active.id !== actorId && !(clientId === this._localPeerId && p.allowHostOverride === true)) {
        return this._wrapFailure(
          commandId,
          'UNAUTHORIZED_ACTOR',
          `Cannot end turn of "${active.id}" from "${actorId}"`
        );
      }

      this.combatService.endTurn();
      const botEvents = this._hostRaid?.advanceBots() ?? [];
      const {questEvents,questDelta} = this._projectCombatDefeats(botEvents);
      const snap = this.combatService.engine.getStateSnapshot();

      const prevRound = this._combatSummary.round || 1;
      this._syncCombatEngineToSummary(this._combatSummary.encounterId);
      let clockUpdated = false;
      if (this._combatSummary.round > prevRound) {
        this.worldClock.advanceBy((this._combatSummary.round - prevRound) * 6, 'combat');
        clockUpdated = true;
      }

      const ev = this._nextDomainEvent('combat/turn_advanced', 'combat', actorId, commandId, {
        round: snap.round,
        inCombat: snap.inCombat,
        activeCombatantId: snap.activeCombatantId,
      });
      return this._makeSuccessResult(
        commandId,
        [ev,...botEvents,...questEvents],
        deepCloneJson(this._combatSummary),
        [
          {
            kind: 'combat_delta',
            regionKey: this._getPeerRegionKey(clientId),
            combatSummary: deepCloneJson(this._combatSummary),
            ...questDelta,
            ...(clockUpdated ? { worldClockState: this._getSafeWorldClockState() } : {}),
          },
        ]
      );
    }

    return this._wrapFailure(commandId, 'UNSUPPORTED_COMMAND', `Unsupported command type "${type}"`);
  }

  _projectCombatDefeats(events = []) {
    const questEvents = [];
    let observed = false;
    for (const ev of events) {
      if (ev.type !== 'combat/unit_defeated' || ev.payload.faction === 'party') continue;
      const result = this.questService.applyEvent?.({
        eventId:ev.eventId,type:ev.type,actorId:ev.actorId,payload:ev.payload,
      });
      if (!result?.ok) continue;
      // With an injected domain bus, the quest listener may have already
      // consumed this kill. The guest still needs its updated objective.
      observed ||= result.data?.duplicateEventIgnored === true;
      questEvents.push(...(result.events ?? []));
    }
    const questDelta = (observed || questEvents.length) && this.questService.serialize
      ? {questSnapshotSlice:roomQuests(this.questService)} : {};
    return {questEvents,questDelta};
  }

  _syncCombatEngineToSummary(encounterId = 'enc_coop_01') {
    const eng = this.combatService.engine;
    const combatantsObj = {};
    let livingEnemies = 0;
    for (const [id, unit] of eng.combatants.entries()) {
      const hp = Math.max(0, Number(unit.hp) || 0);
      const maxHp = Math.max(1, Number(unit.maxHp) || 1);
      const isEnemy = unit.team === 'enemy' || unit.faction === 'enemy' || unit.faction === 'hostile';
      if (isEnemy && hp > 0) {
        livingEnemies += 1;
      }
      combatantsObj[id] = {
        id,
        team: isEnemy ? 'enemy' : 'party',
        archetypeId: unit.archetypeId || null,
        hp,
        maxHp,
        position: {
          x: roundDeterministic(unit.position?.x ?? 0, 4),
          y: roundDeterministic(unit.position?.y ?? 0, 4),
          z: roundDeterministic(unit.position?.z ?? 0, 4),
        },
        floorId: Number.isInteger(unit.floorId) ? unit.floorId : 0,
      };
      for (const snap of this._actorSnapshotsByPeerId.values()) {
        if (snap.actorId === id) {
          snap.hp = hp;
          snap.maxHp = maxHp;
        }
      }
    }

    if (eng.inCombat && livingEnemies === 0 && Object.keys(combatantsObj).length > 0) {
      eng.inCombat = false;
    }

    const active = eng.inCombat ? eng.getActiveCombatant() : null;
    const order = Array.isArray(eng.turnOrder)
      ? eng.turnOrder.map((u) => (typeof u === 'string' ? u : u?.id)).filter(Boolean)
      : [];

    this._combatProjectionVersion++;
    this._combatSummary = {
      inCombat: Boolean(eng.inCombat),
      encounterId: encounterId || 'enc_coop_01',
      round: Number(eng.round) || 1,
      activeCombatantId: active ? active.id : null,
      initiativeOrder: order,
      combatants: combatantsObj,
      ...(this._hostRaid ? {raid:this._hostRaid.snapshot()} : {}),
    };
  }

  /* ==========================================================================
   * Canonical Authoritative Domain Summary, Incremental DeltaSyncFrame & Hash
   * ======================================================================== */

  getAuthoritativeStateSummary() {
    const balancesCpByActor = {};
    if (typeof this.economyLedger?.serialize === 'function') {
      const economySnap = this.economyLedger.serialize();
      for (const acc of economySnap.accounts || []) {
        balancesCpByActor[acc.actorId] = acc.balanceCp;
      }
    }

    const inventoriesByActor = {};
    if (typeof this.inventoryService?.serialize === 'function') {
      const invSnap = this.inventoryService.serialize();
      for (const actorId of Object.keys(invSnap.actors || {}).sort()) {
        if (actorId.startsWith('port/')) continue;
        const items = [...invSnap.actors[actorId].items]
          .map((it) => ({ id: it.id, quantity: it.quantity }))
          .sort((a, b) => a.id.localeCompare(b.id) || a.quantity - b.quantity);
        inventoriesByActor[actorId] = items;
      }
    }

    const lootDrops = {};
    for (const dropId of Array.from(this._worldLootDrops.keys()).sort()) {
      const d = this._worldLootDrops.get(dropId);
      lootDrops[dropId] = {
        dropId: d.dropId,
        itemId: d.itemId,
        quantity: d.quantity,
        claimedByActorId: d.claimedByActorId,
      };
    }

    const questsSummary = {};
    let worldFlags = {};
    if (typeof this.questService?.serialize === 'function') {
      const questSnap = roomQuests(this.questService);
      for (const qId of Object.keys(questSnap.quests || {}).sort()) {
        const q = questSnap.quests[qId];
        questsSummary[qId] = {
          status: q.status,
          currentStageId: q.currentStageId,
          completedStageIds: [...(q.completedStageIds || [])].sort(),
          claimedRewardStageIds: [...(q.claimedRewardStageIds || [])].sort(),
        };
      }
      worldFlags = { ...(questSnap.worldFlags || {}) };
    }

    const peerPositions = {};
    for (const peerId of Array.from(this._actorSnapshotsByPeerId.keys()).sort()) {
      const s = this._actorSnapshotsByPeerId.get(peerId);
      peerPositions[peerId] = {
        actorId: s.actorId,
        position: { ...s.position },
        floorId: s.floorId,
        domainId: s.domainId,
        hp: s.hp ?? 36,
        maxHp: s.maxHp ?? 36,
      };
    }

    return {
      roomId: this._roomId,
      serverRevision: this._serverRevision,
      worldClockSeconds: this._getSafeWorldClockSeconds(),
      balancesCpByActor,
      inventoriesByActor,
      lootDrops,
      quests: questsSummary,
      worldFlags,
      combat: deepCloneJson(this._combatSummary),
      peerPositions,
    };
  }

  computeAuthoritativeStateHash() {
    return computeCanonicalStateHash(this.getAuthoritativeStateSummary());
  }

  /**
   * Builds a scoped one-time bootstrap checkpoint for a newly joining or checkpoint-recovering peer.
   * Strictly excludes private stashes, @internal hiddenFortune, unrevealed secret encounters,
   * invisible outer-world peers, and loot drops located outside the peer's subscribed regions.
   */
  _buildScopedBootstrapCheckpointForPeer(targetPeerId) {
    const regionCheckpoints = this.regionSubscriptionManager.exportInitialCheckpointsForPeer(targetPeerId);
    const subscribedDrops = [];
    for (const d of this._worldLootDrops.values()) {
      if (!d.regionKey || this.regionSubscriptionManager.isPeerSubscribed(targetPeerId, d.regionKey)) {
        const copy = deepCloneJson(d);
        subscribedDrops.push(copy);
      }
    }

    const visiblePeerIds = new Set();
    for (const peerId of this._peersById.keys()) {
      if (!this._dualRealmEnforced || this._isPeerVisibleToViewer(targetPeerId, peerId)) {
        visiblePeerIds.add(peerId);
      }
    }

    const visibleActorIds = new Set();
    for (const pId of visiblePeerIds) {
      const aId = this._peersById.get(pId)?.actorId;
      if (aId) visibleActorIds.add(aId);
    }

    const balancesCpByActor = {};
    if (typeof this.economyLedger?.serialize === 'function') {
      const ecoSnap = this.economyLedger.serialize();
      for (const acc of ecoSnap.accounts || []) {
        if (!this._dualRealmEnforced || visibleActorIds.has(acc.actorId) || acc.actorId.startsWith('merchant_')) {
          balancesCpByActor[acc.actorId] = acc.balanceCp;
        }
      }
    }

    const actorsInventory = {};
    if (typeof this.inventoryService?.serialize === 'function') {
      const invSnap = this.inventoryService.serialize();
      for (const [aId, slice] of Object.entries(invSnap.actors || {})) {
        if (aId.startsWith('port/')) continue;
        if (!this._dualRealmEnforced || visibleActorIds.has(aId) || aId.startsWith('merchant_')) {
          actorsInventory[aId] = deepCloneJson(slice);
        }
      }
    }

    const peersIdentity = Array.from(this._peersById.values())
      .filter((p) => visiblePeerIds.has(p.peerId))
      .map((p) => ({ ...p }));
    const actorSnapshots = Array.from(this._actorSnapshotsByPeerId.values())
      .filter((s) => visiblePeerIds.has(s.peerId))
      .map((s) => deepCloneJson(s));

    const worldEffects =
      targetPeerId === this._localPeerId
        ? null
        : this._effects.emitForPeer(targetPeerId, this._frameSeq, { forceSnapshot: true });

    return {
      frameSeq:this._frameSeq,
      portScene:this._ports.scene(targetPeerId),
      portInventoryRevision:this._ports.revision(),
      ...(worldEffects ? { worldEffects } : {}),
      serverRevision: this._serverRevision,
      worldClockState: this._getSafeWorldClockState(),
      regionCheckpoints,
      balancesCpByActor,
      actorsInventory,
      questDefinitions: Array.from(this._questDefinitionsById.values()).map((q) => deepCloneJson(q)),
      questSnapshot: typeof this.questService?.serialize === 'function' ? roomQuests(this.questService) : null,
      worldLootDrops: subscribedDrops,
      combatSummary: deepCloneJson(this._combatSummary),
      peersIdentity,
      actorSnapshots,
      ackedCommandSeqByPeer: { ...this._ackedCommandSeqByPeer },
    };
  }

  _applyScopedBootstrapCheckpointOnClient(bootstrap, observeOpts = undefined) {
    if (!isPlainObject(bootstrap)) return;
    if (Number.isInteger(bootstrap.serverRevision) && bootstrap.serverRevision < this._serverRevision) {
      return;
    }

    if (isPlainObject(bootstrap.worldClockState) && typeof this.worldClock?.restoreState === 'function') {
      this.worldClock.restoreState(bootstrap.worldClockState);
    }
    if (Array.isArray(bootstrap.regionCheckpoints) && bootstrap.regionCheckpoints.length > 0) {
      this.regionSubscriptionManager.applyClientRegionReplication({
        checkpoints: bootstrap.regionCheckpoints,
      });
    }
    if (isPlainObject(bootstrap.balancesCpByActor)) {
      this._mergeAccountBalancesOnClient(bootstrap.balancesCpByActor);
    }
    if (isPlainObject(bootstrap.actorsInventory)) {
      this._mergeActorInventoriesOnClient(bootstrap.actorsInventory, true);
    }
    if (Array.isArray(bootstrap.questDefinitions)) {
      for (const qDef of bootstrap.questDefinitions) {
        if (qDef && (qDef.id || qDef.questId) && !personalCommand(this.questService,{quest:qDef})) {
          this._questDefinitionsById.set(String(qDef.id || qDef.questId), deepCloneJson(qDef));
          this.questService.registerQuest?.(qDef);
        }
      }
    }
    if (isPlainObject(bootstrap.questSnapshot) && typeof this.questService?.restore === 'function') {
      applyRoomQuests(this.questService,bootstrap.questSnapshot);
    }
    if (Array.isArray(bootstrap.worldLootDrops)) {
      this._worldLootDrops.clear();
      for (const d of bootstrap.worldLootDrops) {
        this._worldLootDrops.set(d.dropId, deepCloneJson(d));
      }
    }
    if (isPlainObject(bootstrap.combatSummary)) {
      this._combatSummary = deepCloneJson(bootstrap.combatSummary);
      this._combatProjectionVersion++;
    }
    if (Array.isArray(bootstrap.peersIdentity)) {
      this._peersById.clear();
      for (const p of bootstrap.peersIdentity) {
        this._peersById.set(p.peerId, { ...p });
      }
    }
    if (Array.isArray(bootstrap.actorSnapshots)) {
      this._actorSnapshotsByPeerId.clear();
      for (const s of bootstrap.actorSnapshots) {
        this._actorSnapshotsByPeerId.set(s.peerId, deepCloneJson(s));
      }
    }
    if (isPlainObject(bootstrap.ackedCommandSeqByPeer)) {
      this._ackedCommandSeqByPeer = { ...bootstrap.ackedCommandSeqByPeer };
      this._localClientSeq=Math.max(this._localClientSeq,this._ackedCommandSeqByPeer[this._localPeerId]??0);
    }
    this._ports.observe(bootstrap);
    if (bootstrap.worldEffects !== undefined) {
      this._effects.observe(bootstrap.worldEffects, { barrier: true, ...observeOpts });
    }
    if (Number.isInteger(bootstrap.serverRevision)) {
      this._serverRevision = bootstrap.serverRevision;
      this._lastAckedServerRevision = Math.max(this._lastAckedServerRevision, bootstrap.serverRevision);
    }
  }

  _mergeAccountBalancesOnClient(balancesCpMap) {
    if (!isPlainObject(balancesCpMap) || typeof this.economyLedger?.initializeAccount !== 'function') return;
    for (const [actorId, cp] of Object.entries(balancesCpMap)) {
      if (isNonEmptyString(actorId) && Number.isInteger(cp) && cp >= 0) {
        this.economyLedger.initializeAccount(actorId, { balanceCp: cp, overwrite: true });
      }
    }
  }

  _mergeActorInventoriesOnClient(actorSlicesMap, replaceAll = false) {
    if (!isPlainObject(actorSlicesMap) || typeof this.inventoryService?.serialize !== 'function') return;
    const current = this.inventoryService.serialize();
    const nextActors = replaceAll ? Object.fromEntries(Object.entries(current.actors??{})
      .filter(([id])=>id.startsWith('port/'))) : { ...(current.actors || {}) };
    for (const [actorId, slice] of Object.entries(actorSlicesMap)) {
      if (isNonEmptyString(actorId) && !actorId.startsWith('port/') && isPlainObject(slice) && Array.isArray(slice.items)) {
        nextActors[actorId] = deepCloneJson(slice);
      }
    }
    this.inventoryService.restore({
      ...current,
      actors: nextActors,
    });
  }

  _applyIncrementalMutationsOnClient(mutations = []) {
    if (!Array.isArray(mutations) || mutations.length === 0) return;
    for (let i = 0; i < mutations.length; i += 1) {
      const m = mutations[i];
      if (!isPlainObject(m)) continue;

      if (m.kind === 'peer_joined' && isPlainObject(m.peerIdentity)) {
        this._peersById.set(m.peerIdentity.peerId, { ...m.peerIdentity });
        if (isPlainObject(m.actorSnapshot)) {
          this._actorSnapshotsByPeerId.set(m.peerIdentity.peerId, deepCloneJson(m.actorSnapshot));
        }
        if (isPlainObject(m.balancesCp)) {
          this._mergeAccountBalancesOnClient(m.balancesCp);
        }
        if (isPlainObject(m.actorInventories)) {
          this._mergeActorInventoriesOnClient(m.actorInventories, false);
        }
        continue;
      }

      if (m.kind === 'peer_left' && isNonEmptyString(m.peerId)) {
        if (m.preserved) {
          const existing = this._peersById.get(m.peerId);
          if (existing) existing.connected = false;
        } else {
          this._peersById.delete(m.peerId);
          this._actorSnapshotsByPeerId.delete(m.peerId);
        }
        continue;
      }

      if (m.kind === 'peer_reconnected' && isNonEmptyString(m.peerId)) {
        const existing = this._peersById.get(m.peerId);
        if (existing) existing.connected = true;
        continue;
      }

      if (m.kind === 'actor_pose' && isNonEmptyString(m.peerId) && isPlainObject(m.snapshot)) {
        this._actorSnapshotsByPeerId.set(m.peerId, deepCloneJson(m.snapshot));
        continue;
      }

      if (m.kind === 'peer_appearance' && isNonEmptyString(m.peerId)) {
        const peer = this._peersById.get(m.peerId);
        const snap = this._actorSnapshotsByPeerId.get(m.peerId);
        if (peer) {
          if (isNonEmptyString(m.appearanceHash)) peer.appearanceHash = m.appearanceHash;
          if (Number.isInteger(m.equipmentRevision)) peer.equipmentRevision = m.equipmentRevision;
        }
        if (snap) {
          if (isNonEmptyString(m.appearanceHash)) snap.appearanceHash = m.appearanceHash;
          if (Number.isInteger(m.equipmentRevision)) snap.equipmentRevision = m.equipmentRevision;
        }
        continue;
      }

      if (m.kind === 'clock_state' && isPlainObject(m.worldClockState)) {
        this.worldClock.restoreState?.(m.worldClockState);
        continue;
      }

      if (m.kind === 'loot_delta' && isPlainObject(m.drop)) {
        this._worldLootDrops.set(m.drop.dropId, deepCloneJson(m.drop));
        if (isPlainObject(m.actorInventories)) {
          this._mergeActorInventoriesOnClient(m.actorInventories, false);
        }
        if (isPlainObject(m.questSnapshotSlice)) {
          applyRoomQuests(this.questService,m.questSnapshotSlice);
        }
        continue;
      }

      if (m.kind === 'ledger_inventory_delta') {
        if (isPlainObject(m.balancesCp)) {
          this._mergeAccountBalancesOnClient(m.balancesCp);
        }
        if (isPlainObject(m.actorInventories)) {
          this._mergeActorInventoriesOnClient(m.actorInventories, false);
        }
        continue;
      }

      if (m.kind === 'quest_delta') {
        if (isPlainObject(m.newQuestDefinition) && !personalCommand(this.questService,{quest:m.newQuestDefinition})) {
          const qId = String(m.newQuestDefinition.id || m.newQuestDefinition.questId);
          this._questDefinitionsById.set(qId, deepCloneJson(m.newQuestDefinition));
          this.questService.registerQuest?.(m.newQuestDefinition);
        }
        if (isPlainObject(m.questSnapshotSlice)) {
          applyRoomQuests(this.questService,m.questSnapshotSlice);
        }
        if (isPlainObject(m.balancesCp)) {
          this._mergeAccountBalancesOnClient(m.balancesCp);
        }
        if (isPlainObject(m.actorInventories)) {
          this._mergeActorInventoriesOnClient(m.actorInventories, false);
        }
        continue;
      }

      if (m.kind === 'combat_delta' && isPlainObject(m.combatSummary)) {
        this._combatSummary = deepCloneJson(m.combatSummary);
        this._combatProjectionVersion++;
        if (isPlainObject(m.worldClockState)) {
          this.worldClock.restoreState?.(m.worldClockState);
        }
        if (isPlainObject(m.questSnapshotSlice)) {
          applyRoomQuests(this.questService,m.questSnapshotSlice);
        }
      }
    }
  }

  _collectAppearanceDiffs() {
    const diffs = [];
    for (const [peerId, snap] of this._actorSnapshotsByPeerId.entries()) {
      const fallbackIds = Array.isArray(snap.visualFallbackAssetIds) ? snap.visualFallbackAssetIds : [];
      const fallbackKey = fallbackIds.join(',');
      const prev = this._lastBroadcastAppearanceByPeer.get(peerId);
      if (
        !prev ||
        prev.appearanceHash !== snap.appearanceHash ||
        prev.equipmentRevision !== snap.equipmentRevision ||
        prev.fallbackKey !== fallbackKey
      ) {
        this._lastBroadcastAppearanceByPeer.set(peerId, {
          appearanceHash: snap.appearanceHash,
          equipmentRevision: snap.equipmentRevision,
          fallbackKey,
        });
        diffs.push({
          peerId,
          actorId: snap.actorId,
          appearanceHash: snap.appearanceHash,
          equipmentRevision: snap.equipmentRevision,
          ...(fallbackIds.length > 0 ? { visualFallbackAssetIds: [...fallbackIds] } : {}),
        });
      }
    }
    return diffs;
  }

  /**
   * Builds an authoritative incremental sync frame (P0-3: ZERO _exportFullDomainReplicationBundle()!).
   */
  _buildAuthoritativeSyncFrame(events = [], options = {}) {
    this._frameSeq += 1;
    const hostTimeSec = roundDeterministic((Date.now() - this._hostStartRealMs) / 1000, 4);
    const worldClockSeconds = this._getSafeWorldClockSeconds();
    const peers = Array.from(this._actorSnapshotsByPeerId.values())
      .sort((a, b) => a.peerId.localeCompare(b.peerId))
      .map((s) => deepCloneJson(s));
    const stateHash = this.computeAuthoritativeStateHash();

    const allPatches = this.regionSubscriptionManager.flushPendingPatches();
    const appearanceDiffs = this._collectAppearanceDiffs();
    const deltaSyncFrame = this.regionSubscriptionManager.buildDeltaSyncFrame({
      frameSeq: this._frameSeq,
      worldId: this._worldDescriptor.worldId,
      hostTimeSec,
      worldClockSeconds,
      patches: allPatches,
      ackedCommandSeqByPeer: this._ackedCommandSeqByPeer,
    });

    const baseFrame = {
      frameSeq: this._frameSeq,
      hostTimeSec,
      worldClockSeconds,
      stateHash,
      peers,
      ackedCommandSeqByPeer: { ...this._ackedCommandSeqByPeer },
      events: deepCloneJson(events),
      portInventoryRevision:this._ports.revision(),
      serverRevision: this._serverRevision,
      omitsFullDomainBundle: true,
      regionPatches: allPatches,
      deltaSyncFrame,
      ...(appearanceDiffs.length > 0 ? { appearanceDiffs } : {}),
      ...(options.regionScopedEventKey ? { _regionScopedEventKey: options.regionScopedEventKey } : {}),
      worldDescriptor: this._worldDescriptor,
      protocolCapabilities: this._effectiveHostCapabilities(),
    };

    return { baseFrame, allPatches };
  }

  _filterMutationsForPeer(peerId, mutations = []) {
    if (!Array.isArray(mutations) || mutations.length === 0) return [];
    const filtered = [];
    for (let i = 0; i < mutations.length; i += 1) {
      const m = mutations[i];
      if (!isPlainObject(m)) continue;

      if (m.privatePeerId && m.privatePeerId!==peerId) continue;
      if (this._dualRealmEnforced) {
        const subjectPeerId =
          m.kind === 'peer_joined'
            ? m.peerIdentity?.peerId
            : m.kind === 'actor_pose' || m.kind === 'peer_appearance' || m.kind === 'peer_reconnected'
              ? m.peerId
              : null;
        if (subjectPeerId && !this._isPeerVisibleToViewer(peerId, subjectPeerId)) {
          continue;
        }
      }

      if (m.globalPartyScope === true || (!m.regionKey && !this._dualRealmEnforced)) {
        filtered.push(deepCloneJson(m));
      } else if (m.regionKey && this.regionSubscriptionManager.isPeerSubscribed(peerId, m.regionKey)) {
        filtered.push(deepCloneJson(m));
      } else if (!m.regionKey) {
        filtered.push(deepCloneJson(m));
      }
    }
    return filtered;
  }

  _scopeSyncFrameForPeer(baseFrame, allPatches, mutations, targetPeerId, scopeOptions = {}) {
    const peerPatches = this.regionSubscriptionManager.filterPatchesForPeer(targetPeerId, allPatches);
    const peerMutations = this._filterMutationsForPeer(targetPeerId, mutations);
    const peerDeltaFrame = this.regionSubscriptionManager.buildDeltaSyncFrame({
      frameSeq: baseFrame.frameSeq,
      worldId: this._worldDescriptor.worldId,
      hostTimeSec: baseFrame.hostTimeSec,
      worldClockSeconds: baseFrame.worldClockSeconds,
      patches: allPatches,
      ackedCommandSeqByPeer: baseFrame.ackedCommandSeqByPeer,
      targetPeerId,
    });

    let scopedPeers = baseFrame.peers;
    let scopedAppearanceDiffs = baseFrame.appearanceDiffs;
    if (this._dualRealmEnforced) {
      scopedPeers = baseFrame.peers.filter((snap) =>
        this._isPeerVisibleToViewer(targetPeerId, snap.peerId)
      );
      if (Array.isArray(baseFrame.appearanceDiffs)) {
        const filteredDiffs = baseFrame.appearanceDiffs.filter((d) =>
          this._isPeerVisibleToViewer(targetPeerId, d.peerId)
        );
        scopedAppearanceDiffs = filteredDiffs.length > 0 ? filteredDiffs : undefined;
      }
    }

    let scopedEvents = baseFrame.events;
    if (
      baseFrame._regionScopedEventKey &&
      !this.regionSubscriptionManager.isPeerSubscribed(targetPeerId, baseFrame._regionScopedEventKey)
    ) {
      scopedEvents = [];
    } else if (this._dualRealmEnforced && Array.isArray(baseFrame.events)) {
      scopedEvents = baseFrame.events.filter((ev) => {
        const subjectPeerId = ev?.payload?.peerId;
        if (subjectPeerId && !this._isPeerVisibleToViewer(targetPeerId, subjectPeerId)) {
          return false;
        }
        return true;
      });
    }

    const worldEffects =
      targetPeerId === this._localPeerId
        ? null
        : this._effects.emitForPeer(targetPeerId, baseFrame.frameSeq, scopeOptions);

    const out = {
      frameSeq: baseFrame.frameSeq,
      hostTimeSec: baseFrame.hostTimeSec,
      worldClockSeconds: baseFrame.worldClockSeconds,
      stateHash: baseFrame.stateHash,
      peers: scopedPeers,
      ackedCommandSeqByPeer: { ...baseFrame.ackedCommandSeqByPeer },
      events: scopedEvents,
      portScene:this._ports.scene(targetPeerId),
      portInventoryRevision:baseFrame.portInventoryRevision,
      ...(worldEffects ? { worldEffects } : {}),
      serverRevision: baseFrame.serverRevision,
      omitsFullDomainBundle: true,
      regionPatches: peerPatches,
      deltaSyncFrame: peerDeltaFrame,
      ...(scopedAppearanceDiffs ? { appearanceDiffs: scopedAppearanceDiffs } : {}),
      ...(peerMutations.length > 0 ? { incrementalMutations: peerMutations } : {}),
      worldDescriptor: this._worldDescriptor,
      protocolCapabilities: this._effectiveHostCapabilities(),
    };
    return out;
  }

  _nextOutboundPeerStreamSeq(peerId) {
    const next = (this._outboundStreamSeqByPeer.get(peerId) || 0) + 1;
    this._outboundStreamSeqByPeer.set(peerId, next);
    return next;
  }

  _flushCommandResolvesUpToRevision() {
    if (this._pendingCommandResolvesAwaitingRevision.length === 0) return;
    const remaining = [];
    for (let i = 0; i < this._pendingCommandResolvesAwaitingRevision.length; i += 1) {
      const item = this._pendingCommandResolvesAwaitingRevision[i];
      if (this._serverRevision >= item.requiredRevision) {
        item.resolve(item.result);
      } else {
        remaining.push(item);
      }
    }
    this._pendingCommandResolvesAwaitingRevision = remaining;
  }

  _broadcastSyncFrameFromHost(baseFrame, allPatches = [], mutations = [], excludePeerId = null) {
    if (this._role !== 'host') return;
    const emitEpoch = this._shouldEmitAdmissionEpoch();
    for (const [peerId, peer] of this._peersById.entries()) {
      if (peerId === this._localPeerId || peerId === excludePeerId || !peer.connected) continue;
      if (
        this._admission &&
        !this._admission.isPeerAdmitted(peerId, {
          roomId: this._roomId,
          worldId: this._worldDescriptor.worldId,
        })
      ) {
        continue;
      }
      const peerScopedFrame = this._scopeSyncFrameForPeer(baseFrame, allPatches, mutations, peerId);
      const peerStreamSeq = this._nextOutboundPeerStreamSeq(peerId);
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME,
          roomId: this._roomId,
          hostPeerId: this._localPeerId,
          ...(emitEpoch ? { epoch: this._admission.epoch } : {}),
          peerStreamSeq,
          frame: peerScopedFrame,
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: peerId,
        }
      );
    }
  }

  _applyIncomingSyncFrameOnClient(frame, observeOpts = undefined) {
    if (!isPlainObject(frame)) return;
    if (Array.isArray(frame.regionPatches) && frame.regionPatches.length > 0) {
      this.regionSubscriptionManager.applyClientRegionReplication({
        patches: frame.regionPatches,
      });
    }
    if (Array.isArray(frame.incrementalMutations) && frame.incrementalMutations.length > 0) {
      this._applyIncrementalMutationsOnClient(frame.incrementalMutations);
    }
    if (Array.isArray(frame.peers)) {
      const visibleIds = new Set();
      for (let i = 0; i < frame.peers.length; i += 1) {
        const snap = frame.peers[i];
        if (snap && isNonEmptyString(snap.peerId)) {
          visibleIds.add(snap.peerId);
          this._actorSnapshotsByPeerId.set(snap.peerId, deepCloneJson(snap));
        }
      }
      // Prune snapshots no longer visible to this peer under Dual-Realm isolation
      for (const existingPeerId of Array.from(this._actorSnapshotsByPeerId.keys())) {
        if (existingPeerId !== this._localPeerId && !visibleIds.has(existingPeerId)) {
          this._actorSnapshotsByPeerId.delete(existingPeerId);
        }
      }
    }
    if (isPlainObject(frame.ackedCommandSeqByPeer)) {
      this._ackedCommandSeqByPeer = { ...frame.ackedCommandSeqByPeer };
      this._localClientSeq = Math.max(
        this._localClientSeq,
        this._ackedCommandSeqByPeer[this._localPeerId] ?? 0
      );
    }
    if (typeof frame.worldClockSeconds === 'number' && typeof this.worldClock?.getTotalGameSeconds === 'function') {
      const curSec = this.worldClock.getTotalGameSeconds();
      if (frame.worldClockSeconds > curSec) {
        this.worldClock.advanceBy(frame.worldClockSeconds - curSec, 'exploration');
      }
    }
    if (Number.isInteger(frame.serverRevision) && frame.serverRevision >= this._serverRevision) {
      this._ports.observe(frame);
      if (frame.worldEffects !== undefined) {
        this._effects.observe(frame.worldEffects, observeOpts);
      }
      this._serverRevision = frame.serverRevision;
      this._lastAckedServerRevision = Math.max(this._lastAckedServerRevision, frame.serverRevision);
    }
    this._emitSyncFrame(frame);
    this._flushCommandResolvesUpToRevision();
  }

  _appendRevisionDeltaLog(revision, frameSeq, commandId, events, mutations = []) {
    this._revisionDeltaLog.push({
      revision,
      frameSeq,
      commandId,
      events: deepCloneJson(events),
      mutations: deepCloneJson(mutations),
    });
    while (this._revisionDeltaLog.length > this._maxRevisionDeltaLogEntries) {
      this._revisionDeltaLog.shift();
    }
  }

  /* ==========================================================================
   * Wire Packet Dispatch, WorldJoinHandshake & ReconnectCatchupEnvelope
   * ======================================================================== */

  _handleTransportPacket(pkt) {
    if (this._disposed || !isPlainObject(pkt)) return;
    if (this._role === 'offline' || !this._roomId) return;
    if (pkt.roomId !== this._roomId) return;

    if (this._role === 'host') {
      if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_REQUEST) {
        if (pkt.fromPeerId && pkt.peerId && pkt.fromPeerId !== pkt.peerId) return;
        this._handleClientJoinRequestOnHost(pkt);
        return;
      }
      if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_RECONNECT_REQUEST) {
        if (pkt.fromPeerId && pkt.peerId && pkt.fromPeerId !== pkt.peerId) return;
        this._handleClientReconnectRequestOnHost(pkt);
        return;
      }
      if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_LEAVE_NOTICE) {
        if (pkt.fromPeerId && pkt.peerId && pkt.fromPeerId !== pkt.peerId) return;
        this._handleClientLeaveOrDropOnHost(pkt.peerId || pkt.fromPeerId, pkt.preserveSession === true);
        return;
      }
      if (pkt.wireType === WIRE_MESSAGE_TYPES.REGION_SUBSCRIPTION_UPDATE) {
        if (pkt.fromPeerId && pkt.peerId && pkt.fromPeerId !== pkt.peerId) return;
        const peerId = String(pkt.peerId || pkt.fromPeerId || '').trim();
        const peer = peerId ? this._peersById.get(peerId) : null;
        if (
          peer?.connected &&
          (!this._admission ||
            this._admission.isPeerAdmitted(peerId, {
              roomId: this._roomId,
              worldId: this._worldDescriptor.worldId,
            })) &&
          isPlainObject(pkt.regionKey)
        ) {
          const passportId = peer.passportId || null;
          if (pkt.action === 'watch_party') {
            this.regionSubscriptionManager.watchPartyRegion(peerId, pkt.regionKey, { passportId });
          } else if (pkt.action === 'unwatch_party') {
            this.regionSubscriptionManager.unwatchPartyRegion(peerId, pkt.regionKey);
          } else {
            this.regionSubscriptionManager.setPeerActiveRegion(peerId, pkt.regionKey, { passportId });
          }
          this.syncWorldEffects();
        }
        return;
      }
      if (pkt.wireType === WIRE_MESSAGE_TYPES.TRAVEL_RECEIPT_ACK) {
        if (isNonEmptyString(pkt.passportId) && Number.isInteger(pkt.sequence)) {
          this.travelReceiptLedger.ackReceipt(pkt.passportId, pkt.sequence);
        }
        return;
      }
      if (pkt.wireType === WIRE_MESSAGE_TYPES.MOVEMENT_SNAPSHOT) {
        if (pkt.fromPeerId && pkt.peerId && pkt.fromPeerId !== pkt.peerId) return;
        const peerId = String(pkt.peerId || pkt.fromPeerId || '').trim();
        const peer = peerId ? this._peersById.get(peerId) : null;
        const snap =
          peer?.connected &&
          (!this._admission ||
            this._admission.isPeerAdmitted(peerId, {
              roomId: this._roomId,
              worldId: this._worldDescriptor.worldId,
            }))
            ? this._actorSnapshotsByPeerId.get(peerId)
            : null;
        if (snap && isPlainObject(pkt.position)) {
          snap.position = {
            x: roundDeterministic(pkt.position.x ?? snap.position.x, 4),
            y: roundDeterministic(pkt.position.y ?? snap.position.y, 4),
            z: roundDeterministic(pkt.position.z ?? snap.position.z, 4),
          };
          if (isPlainObject(pkt.rotation)) snap.rotation = { ...pkt.rotation };
          if (isPlainObject(pkt.velocity)) snap.velocity = { ...pkt.velocity };
          if (Number.isInteger(pkt.floorId)) snap.floorId = pkt.floorId;
          if (Number.isInteger(pkt.domainId)) snap.domainId = pkt.domainId;
          if (isNonEmptyString(pkt.animState)) snap.animState = pkt.animState.trim();
        }
        return;
      }
      if (pkt.wireType === WIRE_MESSAGE_TYPES.COMMAND_SUBMIT && pkt.envelope) {
        if ((pkt.fromPeerId || pkt.envelope.type==='interaction/port') &&
            pkt.fromPeerId !== pkt.envelope.clientId) return;
        const boundRoomId = this._roomId;
        this._adjudicateEnvelopeOnHost(pkt.envelope).then(({ result, baseFrame, allPatches, mutations }) => {
          if (this._disposed || this._role !== 'host' || this._roomId !== boundRoomId) return;
          const senderPeerId = pkt.fromPeerId || pkt.envelope.clientId;
          if (baseFrame) {
            this._broadcastSyncFrameFromHost(baseFrame, allPatches, mutations);
            const hostViewFrame = this._dualRealmEnforced
              ? this._scopeSyncFrameForPeer(baseFrame, allPatches, [], this._localPeerId)
              : baseFrame;
            this._emitSyncFrame(hostViewFrame);
          }
          this.transport.send(
            {
              wireType: WIRE_MESSAGE_TYPES.COMMAND_RESULT,
              roomId: this._roomId,
              commandId: pkt.envelope.commandId,
              portInventoryRevision:this._ports.revision(),
              result,
            },
            {
              channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
              targetPeerId: senderPeerId,
            }
          );
        });
        return;
      }
      return;
    }

    // Client incoming handlers
    if (this._role !== 'client') return;
    if (
      this._hostPeerId &&
      ((pkt.fromPeerId && pkt.fromPeerId !== this._hostPeerId) ||
        (pkt.hostPeerId && pkt.hostPeerId !== this._hostPeerId))
    ) {
      return;
    }
    if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT) {
      if (isPlainObject(pkt.decision)) {
        this._lastJoinDecision = pkt.decision;
      }
      if (this._pendingReconnectTimer) {
        clearInterval(this._pendingReconnectTimer);
        this._pendingReconnectTimer = null;
      }
      const rejectErr = new Error(pkt.message || pkt.reason || 'ROOM_JOIN_REJECTED');
      rejectErr.code = pkt.code || pkt.reason || 'ROOM_JOIN_REJECTED';
      rejectErr.reason = pkt.reason || pkt.code || 'ROOM_JOIN_REJECTED';
      rejectErr.decision = pkt.decision || null;
      if (this._pendingJoinPromise) {
        this._admission.leave();
        this._effects.reset('join_rejected');
        this._ports.reset();
        this._hostEpochSynced = false;
        this._roomId = null;
        this._role = 'offline';
        this.transport.notifySessionPhase('FAILED', 'error');
        this._pendingJoinPromise.reject(rejectErr);
      } else {
        if (this._admission?.role === 'client') {
          this._admission.markClientDisconnected();
        }
        this.transport.notifySessionPhase('FAILED', 'error');
      }
      return;
    }

    const inboundEpoch = this._extractPacketEpoch(pkt);
    if (
      pkt.wireType !== WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME &&
      inboundEpoch !== undefined &&
      this._admission?.epoch !== null &&
      this._admission?.epoch !== undefined &&
      !this._admission.isCurrentEpoch(inboundEpoch)
    ) {
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.OUTER_WORLD_ACCESS_REVOKED_EVICT) {
      this._applyOuterWorldEvictionOnClient(pkt);
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.TRAVEL_RECEIPT_ISSUED && pkt.receipt) {
      this._applyIncomingTravelReceiptOnClient(pkt.receipt);
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.COMMAND_RESULT) {
      const pending = this._pendingClientCommands.get(pkt.commandId);
      if (pending) {
        this._ports.observe(pkt);
        this._pendingClientCommands.delete(pkt.commandId);
        clearInterval(pending.retryTimer);
        clearTimeout(pending.timeoutTimer);
        const reqRev = pkt.result?.ok && Number.isInteger(pkt.result?.committedRevision)
          ? pkt.result.committedRevision
          : 0;
        if (reqRev <= 0 || this._serverRevision >= reqRev) {
          pending.resolve(pkt.result);
        } else {
          this._pendingCommandResolvesAwaitingRevision.push({
            requiredRevision: reqRev,
            result: pkt.result,
            resolve: pending.resolve,
            reject: pending.reject,
          });
        }
      }
      return;
    }

    if (
      pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME ||
      pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_RECONNECT_BUNDLE ||
      (pkt.wireType === WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME && pkt.frame)
    ) {
      this._processOrderedClientStreamPacket(pkt);
    }
  }

  _purgeStaleHoldback() {
    const activeEpoch = this._effects.epoch;
    const activeAdmissionEpoch = this._admission?.epoch ?? null;
    for (const [heldSeq, heldPkt] of Array.from(this._inboundStreamHoldback.entries())) {
      const heldEpoch = this._extractPacketEpoch(heldPkt);
      if (
        heldPkt.roomId !== this._roomId ||
        (this._hostPeerId && heldPkt.hostPeerId && heldPkt.hostPeerId !== this._hostPeerId) ||
        (activeEpoch && heldEpoch !== undefined && heldEpoch !== activeEpoch) ||
        (activeAdmissionEpoch && heldEpoch !== undefined && heldEpoch !== activeAdmissionEpoch)
      ) {
        this._inboundStreamHoldback.delete(heldSeq);
      }
    }
  }

  _executeSingleClientStreamPacket(pkt) {
    if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME) {
      if (pkt.fromPeerId && pkt.hostPeerId && pkt.fromPeerId !== pkt.hostPeerId) return false;
      if (this._admission && this._admission.role === 'client') {
        if (this._admission.phase !== 'joining') return false;
        const welcomeEpoch = this._extractPacketEpoch(pkt);
        const wdField = readOwnDataField(pkt, 'worldDescriptor');
        const widField = readOwnDataField(pkt, 'worldId');
        const incomingWorldId =
          wdField.valid && isPlainObject(wdField.value)
            ? readOwnDataField(wdField.value, 'worldId').value
            : widField.valid && widField.value !== undefined
              ? widField.value
              : this._worldDescriptor.worldId;
        const welcomeInput = {
          roomId: pkt.roomId,
          hostPeerId: pkt.hostPeerId,
          worldId: incomingWorldId,
          ...(wdField.valid && isPlainObject(wdField.value) ? { worldDescriptor: wdField.value } : {}),
          ...(welcomeEpoch !== undefined ? { epoch: welcomeEpoch } : {}),
        };
        copyOptionalOwnDescriptors(welcomeInput, pkt, ['protocolCapabilities']);
        const welcomePrep = this._admission.prepareWelcome(welcomeInput);
        const welcomeCommit = welcomePrep.ok ? welcomePrep.commit() : null;
        if (!welcomePrep.ok || !welcomeCommit?.ok) {
          const reason = !welcomePrep.ok ? welcomePrep.reason : welcomeCommit.reason;
          this._admission.leave();
          this._effects.reset('join_rejected');
          this._ports.reset();
          this._hostEpochSynced = false;
          this._roomId = null;
          this._role = 'offline';
          this.transport.notifySessionPhase('FAILED', 'error');
          const err = new Error(`Welcome rejected by admission (${reason})`);
          err.code = 'POLICY_VIOLATION';
          err.reason = reason;
          this._pendingJoinPromise?.reject(err);
          return false;
        }
        this._hostEpochSynced = welcomeEpoch !== undefined;
      }
      this._hostPeerId = pkt.hostPeerId;
      this._reconnectToken = pkt.reconnectToken;
      if (isPlainObject(pkt.worldDescriptor)) {
        this._worldDescriptor = pkt.worldDescriptor;
        this.regionSubscriptionManager.setWorldId(this._worldDescriptor.worldId);
      }
      this._effects.handleWelcome(pkt);
      if (isPlainObject(pkt.joinDecision)) {
        this._lastJoinDecision = pkt.joinDecision;
      }
      if (isPlainObject(pkt.assignedZonePolicy)) {
        this._zonePolicyByPeerId.set(this._localPeerId, Object.freeze({ ...pkt.assignedZonePolicy }));
      }
      if (isPlainObject(pkt.departureReceipt)) {
        this._lastDepartureReceipt = pkt.departureReceipt;
      }
      if (isPlainObject(pkt.sessionProjection)) {
        this._sessionProjectionByPeerId.set(this._localPeerId, pkt.sessionProjection);
      }
      if (isPlainObject(pkt.initialBootstrap)) {
        this._applyScopedBootstrapCheckpointOnClient(pkt.initialBootstrap, { barrier: true });
      }
      if (pkt.syncFrame) {
        this._applyIncomingSyncFrameOnClient(pkt.syncFrame, { barrier: true });
      } else {
        this._flushCommandResolvesUpToRevision();
      }
      this._purgeStaleHoldback();
      this.transport.notifySessionPhase('CONNECTED', 'connected');
      this._pendingJoinPromise?.resolve();
      return true;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_RECONNECT_BUNDLE) {
      if (this._admission && this._admission.role === 'client') {
        const bundleEpoch = this._extractPacketEpoch(pkt);
        const sfField = readOwnDataField(pkt, 'syncFrame');
        const sfWorldDesc =
          sfField.valid && isPlainObject(sfField.value) && isPlainObject(sfField.value.worldDescriptor)
            ? sfField.value.worldDescriptor
            : undefined;
        const widField = readOwnDataField(pkt, 'worldId');
        const incomingWorldId =
          widField.valid && widField.value !== undefined
            ? widField.value
            : sfWorldDesc?.worldId;
        const bundleInput = {
          roomId: pkt.roomId,
          hostPeerId: pkt.hostPeerId,
          ...(incomingWorldId !== undefined ? { worldId: incomingWorldId } : {}),
          ...(sfWorldDesc !== undefined ? { worldDescriptor: sfWorldDesc } : {}),
          ...(bundleEpoch !== undefined ? { epoch: bundleEpoch } : {}),
        };
        copyOptionalOwnDescriptors(bundleInput, pkt, ['protocolCapabilities']);
        const bundlePrep = this._admission.prepareReconnectBundle(bundleInput);
        const bundleCommit = bundlePrep.ok ? bundlePrep.commit() : null;
        if (!bundlePrep.ok || !bundleCommit?.ok) {
          return false;
        }
      }
      if (this._pendingReconnectTimer) {
        clearInterval(this._pendingReconnectTimer);
        this._pendingReconnectTimer = null;
      }
      this._effects.handleReconnect(pkt);
      if (isPlainObject(pkt.catchupEnvelope)) {
        this._lastReconnectCatchupEnvelope = pkt.catchupEnvelope;
        this.regionSubscriptionManager.applyClientRegionReplication({
          checkpoints: pkt.catchupEnvelope.checkpoints || [],
          patches: pkt.catchupEnvelope.trailingPatches || [],
        });
      }
      if (isPlainObject(pkt.scopedPartyCheckpoint)) {
        this._applyScopedBootstrapCheckpointOnClient(pkt.scopedPartyCheckpoint, { barrier: true });
      }
      if (Array.isArray(pkt.missedMutations) && pkt.missedMutations.length > 0) {
        this._applyIncrementalMutationsOnClient(pkt.missedMutations);
      }
      if (Array.isArray(pkt.missedTravelReceipts)) {
        for (let i = 0; i < pkt.missedTravelReceipts.length; i += 1) {
          this._applyIncomingTravelReceiptOnClient(pkt.missedTravelReceipts[i]);
        }
      }
      if (pkt.syncFrame) {
        this._applyIncomingSyncFrameOnClient(pkt.syncFrame, { barrier: true });
      } else {
        this._flushCommandResolvesUpToRevision();
      }
      this._purgeStaleHoldback();
      this.transport.notifySessionPhase('CONNECTED', 'connected');
      return true;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME && pkt.frame) {
      if (this._admission && this._admission.role === 'client') {
        if (this._admission.phase !== 'connected') return false;
        const frameEpoch = this._extractPacketEpoch(pkt);
        const frameWorldId = isPlainObject(pkt.frame.worldDescriptor)
          ? pkt.frame.worldDescriptor.worldId
          : undefined;
        if (
          frameWorldId !== undefined &&
          this._admission.worldId !== null &&
          frameWorldId !== this._admission.worldId
        ) {
          return false;
        }
        const capsField = readOwnDataField(pkt.frame, 'protocolCapabilities');
        if (!capsField.valid) return false;
        if (capsField.present && capsField.value !== undefined) {
          const obs = this._admission.observeHostCapabilities({
            roomId: pkt.roomId,
            hostPeerId: pkt.hostPeerId,
            ...(frameWorldId !== undefined ? { worldId: frameWorldId } : {}),
            ...(frameEpoch !== undefined ? { epoch: frameEpoch } : {}),
            protocolCapabilities: capsField.value,
          });
          if (!obs.ok) return false;
        }
      }
      this._applyIncomingSyncFrameOnClient(pkt.frame);
      return true;
    }
    return false;
  }

  _processOrderedClientStreamPacket(pkt) {
    if (this._effects.isStaleEpochPacket(pkt)) {
      return;
    }
    const seq = pkt.peerStreamSeq;
    if (!Number.isInteger(seq)) {
      this._executeSingleClientStreamPacket(pkt);
      return;
    }

    if (pkt.isReconnectBarrier === true) {
      if (seq < this._expectedPeerStreamSeq) {
        return;
      }
      const applied = this._executeSingleClientStreamPacket(pkt);
      if (applied === false) {
        return;
      }
      for (const heldSeq of Array.from(this._inboundStreamHoldback.keys())) {
        if (heldSeq <= seq) {
          this._inboundStreamHoldback.delete(heldSeq);
        }
      }
      this._expectedPeerStreamSeq = seq + 1;
      while (this._inboundStreamHoldback.has(this._expectedPeerStreamSeq)) {
        const nextPkt = this._inboundStreamHoldback.get(this._expectedPeerStreamSeq);
        this._inboundStreamHoldback.delete(this._expectedPeerStreamSeq);
        this._executeSingleClientStreamPacket(nextPkt);
        this._expectedPeerStreamSeq += 1;
      }
      return;
    }

    if (seq < this._expectedPeerStreamSeq) {
      return;
    }
    if (seq > this._expectedPeerStreamSeq) {
      this._inboundStreamHoldback.set(seq, pkt);
      return;
    }

    const applied = this._executeSingleClientStreamPacket(pkt);
    if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME && applied === false) {
      return;
    }
    this._expectedPeerStreamSeq += 1;
    while (this._inboundStreamHoldback.has(this._expectedPeerStreamSeq)) {
      const nextPkt = this._inboundStreamHoldback.get(this._expectedPeerStreamSeq);
      this._inboundStreamHoldback.delete(this._expectedPeerStreamSeq);
      this._executeSingleClientStreamPacket(nextPkt);
      this._expectedPeerStreamSeq += 1;
    }
  }

  _handleClientJoinRequestOnHost(pkt) {
    const peerId = String(pkt.peerId || pkt.fromPeerId || '').trim();
    if (!peerId) return;

    const actorId = String(pkt.actorId || `actor_${peerId}`).trim();
    if (!actorId || actorId.startsWith('port/') || actorId.startsWith('system/') ||
        [...this._peersById.values()].some(p=>p.peerId!==peerId && p.actorId===actorId) ||
        (this._peersById.has(peerId) && this._peersById.get(peerId).actorId!==actorId)) {
      this.transport.send({wireType:WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,roomId:this._roomId,
        code:'UNAUTHORIZED_ACTOR',reason:'Invalid room actor'},
        {channel:RELIABILITY_CHANNELS.RELIABLE_ORDERED,targetPeerId:peerId});
      return;
    }
    const existingVault = this._reconnectVaultByPeerId.get(peerId);
    const connectedCount = Array.from(this._peersById.values()).length;
    const isExistingPeer = this._peersById.has(peerId);

    if (
      isExistingPeer &&
      this._peersById.get(peerId)?.connected &&
      this._cachedWelcomePacketByPeer.has(peerId) &&
      (!this._admission ||
        this._admission.isPeerAdmitted(peerId, {
          roomId: this._roomId,
          worldId: this._worldDescriptor.worldId,
        }))
    ) {
      const cachedWelcome = this._cachedWelcomePacketByPeer.get(peerId);
      const effectiveCaps = this._effectiveHostCapabilities();
      const packetToSend =
        cachedWelcome.protocolCapabilities === effectiveCaps
          ? cachedWelcome
          : { ...cachedWelcome, protocolCapabilities: effectiveCaps };
      this.transport.send(packetToSend, {
        channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
        targetPeerId: peerId,
      });
      return;
    }

    const hsField = readOwnDataField(pkt, 'worldJoinHandshake');
    const protoField = readOwnDataField(pkt, 'protocolCapabilities');
    const cliCapsField = readOwnDataField(pkt, 'clientCapabilities');
    if (!hsField.valid || !protoField.valid || !cliCapsField.valid) {
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
          roomId: this._roomId,
          reason: 'accessor_property',
          code: 'POLICY_VIOLATION',
          message: 'Join request rejected (invalid descriptor)',
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: peerId,
        }
      );
      return;
    }

    if (this._sharedHubPresenceChannel) {
      this._syncAuthorizationFromHubChannel({
        accessGrants: this._sharedHubPresenceChannel.getAccessGrants?.() || [],
        partyMemberPassportIds: this._sharedHubPresenceChannel.getPartyMemberPassportIds?.() || [],
        partyLeaderPassportId: this._sharedHubPresenceChannel.getPartyLeaderPassportId?.() || null,
      });
    }

    const hostZonePolicy = this._zonePolicyByPeerId.get(this._localPeerId) || null;
    const requestedHasZone = Boolean(
      isNonEmptyString(pkt.hubId) ||
        isNonEmptyString(pkt.settlementId) ||
        isNonEmptyString(pkt.regionId) ||
        isNonEmptyString(pkt.topologyLayer) ||
        isPlainObject(pkt.worldJoinHandshake?.targetZone)
    );

    const targetZonePolicy = requestedHasZone
      ? resolveNetworkZonePolicy({
          hubId: pkt.hubId ?? pkt.worldJoinHandshake?.targetZone?.hubId ?? null,
          settlementId: pkt.settlementId ?? pkt.worldJoinHandshake?.targetZone?.settlementId ?? null,
          regionId: pkt.regionId ?? pkt.worldJoinHandshake?.targetZone?.regionId ?? null,
          topologyLayer: pkt.topologyLayer ?? pkt.worldJoinHandshake?.targetZone?.topologyLayer ?? null,
          worldPos: pkt.initialPosition ?? pkt.worldJoinHandshake?.targetZone?.worldPos ?? null,
          networkOnline: true,
          worldId: this._worldDescriptor.worldId,
        })
      : hostZonePolicy ||
        resolveNetworkZonePolicy({
          worldPos: pkt.initialPosition ?? null,
          networkOnline: true,
          worldId: this._worldDescriptor.worldId,
        });

    let joinDecision = null;
    let departureReceipt = null;
    let sanitizedManifest = null;
    let sessionProjection = null;
    let verifiedPassportId = null;
    let verifiedProfileId = null;
    let visualFallbackAssetIds = [];

    const admStatus = this._admission.status();
    const isPlantDevLocked = admStatus.locked && admStatus.agreement !== null;
    const requiredPlantDev = isPlantDevLocked
      ? admStatus.agreement
      : admStatus.locked
        ? null
        : admStatus.localPlantDevelopment;

    if (hsField.present && isPlainObject(hsField.value)) {
      const hsShallow = cloneShallowPlainSpec(hsField.value);
      if (!hsShallow.ok) {
        this.transport.send(
          {
            wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
            roomId: this._roomId,
            reason: 'invalid_handshake',
            code: 'POLICY_VIOLATION',
            message: 'Join handshake rejected (invalid fields)',
          },
          {
            channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
            targetPeerId: peerId,
          }
        );
        return;
      }
      const activePassportIds = this.travelReceiptLedger.getActivePassportIds();
      if (isExistingPeer && existingVault?.passportId) {
        activePassportIds.delete(existingVault.passportId);
      }

      const evaluation = evaluateWorldJoinHandshake({
        handshake: {
          ...hsShallow.value,
          roomId: this._roomId,
          peerId,
          actorId,
        },
        actorId,
        hostWorldDescriptor: this._worldDescriptor,
        hostAdmissionPolicy: this._admissionPolicy,
        targetZonePolicy: this._dualRealmEnforced ? targetZonePolicy : undefined,
        ownerPassportId: this._dualRealmEnforced ? this._ownerPassportId : undefined,
        accessGrants: this._dualRealmEnforced ? this._accessGrants : undefined,
        partyMemberPassportIds: this._dualRealmEnforced ? this._partyMemberPassportIds : undefined,
        partyLeaderPassportId: this._dualRealmEnforced ? this._partyLeaderPassportId : undefined,
        enforceOuterWorldInvite: this._dualRealmEnforced,
        activePassportIds,
        connectedPeerCount: isExistingPeer ? Math.max(0, connectedCount - 1) : connectedCount,
        maxPeers: MAX_PARTY_PEERS,
        supportedGeneratorVersions: this._supportedGeneratorVersions,
        knownVisualAssetIds: this._knownVisualAssetIds,
        clientProtocolCapabilities: protoField.present ? protoField.value : undefined,
        hostProtocolCapabilities: this._protocolCapabilities,
        plantDevelopment: requiredPlantDev
          ? {
              version: requiredPlantDev.version,
              digest: requiredPlantDev.digest,
              locked: isPlantDevLocked,
            }
          : null,
        plantDevelopmentLocked: isPlantDevLocked,
      });

      joinDecision = evaluation.decision;
      if (!joinDecision.accepted) {
        this.transport.send(
          {
            wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
            roomId: this._roomId,
            reason: joinDecision.code,
            code: joinDecision.code,
            message: joinDecision.message,
            decision: joinDecision,
          },
          {
            channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
            targetPeerId: peerId,
          }
        );
        return;
      }

      sanitizedManifest = evaluation.sanitizedManifest;
      sessionProjection = evaluation.sessionProjection;
      verifiedPassportId = evaluation.sanitizedManifest.passportId;
      verifiedProfileId = evaluation.sanitizedManifest.profileId;
      visualFallbackAssetIds = Array.isArray(joinDecision.visualFallbackAssetIds)
        ? [...joinDecision.visualFallbackAssetIds]
        : [];
    } else if (
      this._dualRealmEnforced &&
      targetZonePolicy.realmScope === REALM_SCOPES.PRIVATE_OUTER_WORLD
    ) {
      const rejectDecision = {
        accepted: false,
        handshakeId: `hs_missing_${peerId}`,
        code: PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE,
        reason: 'private_world_invite_required',
        realmScope: REALM_SCOPES.PRIVATE_OUTER_WORLD,
        message: `Unauthenticated stranger "${peerId}" cannot enter private outer world "${this._worldDescriptor.worldId}" without passport handshake and owner invite`,
      };
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
          roomId: this._roomId,
          reason: PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE,
          code: PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE,
          message: rejectDecision.message,
          decision: rejectDecision,
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: peerId,
        }
      );
      return;
    } else if (!isExistingPeer && connectedCount >= MAX_PARTY_PEERS) {
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
          roomId: this._roomId,
          reason: 'ROOM_FULL',
          code: 'ROOM_FULL',
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: peerId,
        }
      );
      return;
    }

    const displayName = String(pkt.displayName || peerId).trim();
    const appearanceHash = String(pkt.appearanceHash || `app_${peerId}`);
    const equipmentRevision = Number.isInteger(pkt.equipmentRevision) ? pkt.equipmentRevision : 1;
    const reconnectToken =
      existingVault?.reconnectToken ||
      sha256HexIsomorphic(`${this._roomId}::${peerId}::${createChallengeNonce('peer_tok')}`);

    const slotIndex = this._actorSnapshotsByPeerId.size;
    const initPos = isPlainObject(pkt.initialPosition)
      ? {
          x: roundDeterministic(pkt.initialPosition.x ?? slotIndex * 2.0, 4),
          y: roundDeterministic(pkt.initialPosition.y ?? 0, 4),
          z: roundDeterministic(pkt.initialPosition.z ?? 0, 4),
        }
      : { x: roundDeterministic(slotIndex * 2.0, 4), y: 0, z: 0 };
    const initDomainId = Number.isInteger(pkt.domainId) ? pkt.domainId : 0;
    const initFloorId = Number.isInteger(pkt.floorId) ? pkt.floorId : 0;

    const effectiveJoinRegionId = isNonEmptyString(pkt.regionId)
      ? pkt.regionId.trim()
      : requestedHasZone && targetZonePolicy.canonicalHubId
        ? targetZonePolicy.canonicalHubId
        : !requestedHasZone && this._dualRealmEnforced
          ? this.regionSubscriptionManager.getPeerActiveRegion(this._localPeerId)?.regionId
          : undefined;

    const peerRegionKey = resolveRegionKeyFromPosition({
      worldId: this._worldDescriptor.worldId,
      domainId: initDomainId,
      floorId: initFloorId,
      regionId: effectiveJoinRegionId,
      position: initPos,
      regionSpanMeters: this.regionSubscriptionManager.regionSpanMeters,
    });

    const hsWorldField =
      hsField.present && isPlainObject(hsField.value)
        ? readOwnDataField(hsField.value, 'worldDescriptor')
        : { present: false, valid: true, value: undefined };
    const hsProtoVerField =
      hsField.present && isPlainObject(hsField.value)
        ? readOwnDataField(hsField.value, 'protocolVersion')
        : { present: false, valid: true, value: undefined };
    const joinPrepInput = {
      peerId,
      actorId,
      roomId: this._roomId,
      worldId: this._worldDescriptor.worldId,
      passportId: verifiedPassportId,
      profileId: verifiedProfileId,
      reconnectToken,
      ...(hsField.present && hsField.value !== undefined ? { handshake: hsField.value } : {}),
      ...(hsWorldField.valid && hsWorldField.present && hsWorldField.value !== undefined
        ? { worldDescriptor: hsWorldField.value }
        : {}),
      ...(hsProtoVerField.valid && hsProtoVerField.present && hsProtoVerField.value !== undefined
        ? { protocolVersion: hsProtoVerField.value }
        : {}),
      ...(this._dualRealmEnforced ? { targetZonePolicy } : {}),
      dualRealmEnforced: this._dualRealmEnforced,
      ownerPassportId: isNonEmptyString(this._ownerPassportId) ? this._ownerPassportId.trim() : null,
      accessGrants: this._accessGrants,
      partyMemberPassportIds: this._getNormalizedPartyPassportIds(),
      partyLeaderPassportId: isNonEmptyString(this._partyLeaderPassportId)
        ? this._partyLeaderPassportId.trim()
        : null,
      activeRegion: peerRegionKey,
      supportedGeneratorVersions: this._supportedGeneratorVersions,
    };
    copyOptionalOwnDescriptors(joinPrepInput, pkt, [
      'protocolCapabilities',
      'clientCapabilities',
      'epoch',
    ]);
    const joinPrep = this._admission.prepareJoin(joinPrepInput);
    const joinCommit = joinPrep.ok ? joinPrep.commit({ reconnectToken }) : null;
    if (!joinPrep.ok || !joinCommit?.ok) {
      const reason = !joinPrep.ok ? joinPrep.reason : joinCommit.reason;
      const code = mapAdmissionRejectionCode(reason, !joinPrep.ok ? joinPrep.decisionCode : null);
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
          roomId: this._roomId,
          reason,
          code,
          message: `Join rejected by room admission (${reason})`,
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: peerId,
        }
      );
      return;
    }

    if (sanitizedManifest && joinDecision) {
      departureReceipt = this.travelReceiptLedger.createDepartureReceipt({
        travelId: joinDecision.travelId,
        passportId: verifiedPassportId,
        profileId: verifiedProfileId,
        originWorldId: null,
        targetWorldId: this._worldDescriptor.worldId,
        roomId: this._roomId,
        manifest: sanitizedManifest,
        admissionPolicy: this._admissionPolicy,
      });
      this._sessionProjectionByPeerId.set(peerId, sessionProjection);
    }

    const isNewPeer = !isExistingPeer;
    const peerIdentity = {
      peerId,
      displayName,
      actorId,
      role: 'client',
      appearanceHash,
      equipmentRevision,
      connected: true,
      latencyMs: this.transport.impairment.latencyMs || null,
      ...(verifiedPassportId ? { passportId: verifiedPassportId } : {}),
    };
    this._peersById.set(peerId, peerIdentity);
    this._zonePolicyByPeerId.set(peerId, targetZonePolicy);

    if (!this._actorSnapshotsByPeerId.has(peerId)) {
      const effectiveMaxHp = sessionProjection ? sessionProjection.effectiveMaxHp : 36;
      this._actorSnapshotsByPeerId.set(peerId, {
        peerId,
        actorId,
        position: initPos,
        rotation: yawToQuat(0),
        velocity: { x: 0, y: 0, z: 0 },
        floorId: initFloorId,
        domainId: initDomainId,
        animState: 'idle_breathe',
        appearanceHash,
        equipmentRevision,
        hp: effectiveMaxHp,
        maxHp: effectiveMaxHp,
        ...(verifiedPassportId ? { passportId: verifiedPassportId } : {}),
        ...(visualFallbackAssetIds.length > 0 ? { visualFallbackAssetIds } : {}),
        ...(this._dualRealmEnforced
          ? {
              realmScope: targetZonePolicy.realmScope,
              publicShardKey: targetZonePolicy.publicShardKey || null,
            }
          : {}),
      });
    }

    this.regionSubscriptionManager.setRegionRealmMetadata(peerRegionKey, {
      hubId: pkt.hubId ?? targetZonePolicy.canonicalHubId ?? null,
      settlementId: pkt.settlementId ?? null,
      topologyLayer: targetZonePolicy.topologyLayer,
    });
    this.regionSubscriptionManager.setPeerRealmState(peerId, {
      passportId: verifiedPassportId,
      zonePolicy: targetZonePolicy,
    });
    this.regionSubscriptionManager.setPeerActiveRegion(peerId, peerRegionKey, {
      passportId: verifiedPassportId,
      zonePolicy: targetZonePolicy,
    });

    this._reconnectVaultByPeerId.set(peerId, {
      peerId,
      actorId,
      passportId: verifiedPassportId,
      profileId: verifiedProfileId,
      displayName,
      reconnectToken,
    });

    if (this._ackedCommandSeqByPeer[peerId] === undefined) {
      this._ackedCommandSeqByPeer[peerId] = 0;
    }
    this._effects.negotiatePeer(peerId, pkt);

    if (isNewPeer) {
      const goldGp = Number.isFinite(Number(pkt.initialGoldGp)) ? Number(pkt.initialGoldGp) : 100;
      if (typeof this.economyLedger?.hasAccount === 'function' && !this.economyLedger.hasAccount(actorId)) {
        this.economyLedger.initializeAccount(actorId, { goldGp });
      }
      if (!this.inventoryService.hasActor?.(actorId))
        this.inventoryService.ensureActor?.(actorId, Array.isArray(pkt.initialItems) ? pkt.initialItems : []);
      this._serverRevision += 1;
    }

    const joinEv = this._nextDomainEvent('multiplayer/peer_joined', 'multiplayer', actorId, null, {
      peerId,
      actorId,
      displayName,
      ...(verifiedPassportId ? { passportId: verifiedPassportId } : {}),
    });

    const joinMutations = [
      {
        kind: 'peer_joined',
        globalPartyScope: !this._dualRealmEnforced,
        peerIdentity: { ...peerIdentity },
        actorSnapshot: deepCloneJson(this._actorSnapshotsByPeerId.get(peerId)),
        balancesCp: {
          [actorId]: this._exportSingleActorBalanceCp(actorId),
        },
        actorInventories: {
          [actorId]: this._exportSingleActorInventorySlice(actorId),
        },
      },
    ];

    const { baseFrame, allPatches } = this._buildAuthoritativeSyncFrame([joinEv]);
    this._appendRevisionDeltaLog(
      this._serverRevision,
      baseFrame.frameSeq,
      `join_${peerId}`,
      [joinEv],
      joinMutations
    );

    const initialBootstrap = this._buildScopedBootstrapCheckpointForPeer(peerId);
    const welcomeSyncFrame = this._scopeSyncFrameForPeer(baseFrame, allPatches, [], peerId);
    this._outboundStreamSeqByPeer.set(peerId, 1);
    const welcomePacket = {
      wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME,
      roomId: this._roomId,
      hostPeerId: this._localPeerId,
      ...(this._shouldEmitAdmissionEpoch() ? { epoch: this._admission.epoch } : {}),
      peerStreamSeq: 1,
      reconnectToken,
      serverRevision: this._serverRevision,
      worldDescriptor: this._worldDescriptor,
      protocolCapabilities: this._effectiveHostCapabilities(),
      joinDecision,
      assignedZonePolicy: targetZonePolicy,
      departureReceipt,
      sessionProjection,
      initialBootstrap,
      syncFrame: welcomeSyncFrame,
    };
    this._cachedWelcomePacketByPeer.set(peerId, welcomePacket);
    this._cachedReconnectBundleByPeer.delete(peerId);

    this.transport.send(welcomePacket, {
      channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
      targetPeerId: peerId,
    });

    this._broadcastSyncFrameFromHost(baseFrame, allPatches, joinMutations, peerId);
    const hostViewFrame = this._dualRealmEnforced
      ? this._scopeSyncFrameForPeer(baseFrame, allPatches, [], this._localPeerId)
      : baseFrame;
    this._emitSyncFrame(hostViewFrame);
  }

  _handleClientLeaveOrDropOnHost(peerId, preserveSession = true) {
    if (!peerId || peerId === this._localPeerId) return;
    const peer = this._peersById.get(peerId);
    if (!peer) return;

    const vault = this._reconnectVaultByPeerId.get(peerId);
    if (preserveSession) {
      const admRes = this._admission.markDisconnected(peerId, { preserveSession: true });
      if (!admRes.ok && peer.connected) {
        this._ports.release(peer.actorId, 'disconnect');
      }
      peer.connected = false;
      this._effects.markPeerDisconnected(peerId);
    } else {
      const admRes = this._admission.removePeer(peerId, { reason: 'leave' });
      if (!admRes.ok && peer.connected) {
        this._ports.release(peer.actorId, 'leave');
      }
      this._effects.removePeer(peerId);
      if (vault?.passportId && this.travelReceiptLedger.isPassportActive(vault.passportId)) {
        this.travelReceiptLedger.releasePassportAndCreateReturnReceipt({
          passportId: vault.passportId,
          profileId: vault.profileId,
          visitedWorldId: this._worldDescriptor.worldId,
          status: 'clean_return',
        });
      }
      this.regionSubscriptionManager.removePeer(peerId);
      this._peersById.delete(peerId);
      this._actorSnapshotsByPeerId.delete(peerId);
      this._zonePolicyByPeerId.delete(peerId);
      this._sessionProjectionByPeerId.delete(peerId);
      this._lastBroadcastAppearanceByPeer.delete(peerId);
      this._reconnectVaultByPeerId.delete(peerId);
      this._outboundStreamSeqByPeer.delete(peerId);
      this._cachedWelcomePacketByPeer.delete(peerId);
    }
    this._cachedReconnectBundleByPeer.delete(peerId);

    this._serverRevision += 1;
    const ev = this._nextDomainEvent(
      preserveSession ? 'multiplayer/peer_disconnected' : 'multiplayer/peer_left',
      'multiplayer',
      peer.actorId,
      null,
      { peerId, preservedForReconnect: preserveSession }
    );
    const leaveMutations = [
      {
        kind: 'peer_left',
        globalPartyScope: true,
        peerId,
        preserved: preserveSession,
      },
    ];
    const { baseFrame, allPatches } = this._buildAuthoritativeSyncFrame([ev]);
    this._appendRevisionDeltaLog(
      this._serverRevision,
      baseFrame.frameSeq,
      `leave_${peerId}`,
      [ev],
      leaveMutations
    );
    this._broadcastSyncFrameFromHost(baseFrame, allPatches, leaveMutations);
    const hostViewFrame = this._dualRealmEnforced
      ? this._scopeSyncFrameForPeer(baseFrame, allPatches, [], this._localPeerId)
      : baseFrame;
    this._emitSyncFrame(hostViewFrame);
  }

  _initiateAutomaticReconnectRecovery() {
    if (this._disposed || this._role !== 'client' || !this._roomId || !this._reconnectToken) {
      return;
    }
    if (this._admission && this._admission.role === 'client') {
      this._admission.markClientDisconnected();
    }
    this.transport.notifySessionPhase('SYNCING', 'syncing');

    const reconnectRequestId = `reconn_${this._localPeerId}_${++this._reconnectAttemptSeq}_${createChallengeNonce('reconn')}`;
    const buildReq = () => ({
      wireType: WIRE_MESSAGE_TYPES.ROOM_RECONNECT_REQUEST,
      roomId: this._roomId,
      peerId: this._localPeerId,
      actorId: this._localActorId,
      passportId: this._passportId,
      reconnectToken: this._reconnectToken,
      reconnectRequestId,
      ...(this._hostEpochSynced && this._admission?.epoch ? { epoch: this._admission.epoch } : {}),
      lastAckedServerRevision: this._lastAckedServerRevision,
      lastAckedRegionRevisions: this.regionSubscriptionManager.getClientKnownRevisionsMap(),
      lastAckedTravelReceiptSeq: this._lastAckedTravelReceiptSeq,
      protocolCapabilities: this._effectiveClientProtocolCapabilities(),
    });

    const rawLatencyMs = Number(this.transport?.impairment?.latencyMs ?? 0);
    const rawJitterMs = Number(this.transport?.impairment?.jitterMs ?? 0);
    const oneWayLatencyMs = Number.isFinite(rawLatencyMs) && rawLatencyMs > 0 ? rawLatencyMs : 0;
    const jitterMs = Number.isFinite(rawJitterMs) && rawJitterMs > 0 ? rawJitterMs : 0;
    const reconnectRetryMs = Math.max(450, Math.round((oneWayLatencyMs + jitterMs) * 3 + 200));

    if (this._pendingReconnectTimer) {
      clearInterval(this._pendingReconnectTimer);
    }
    this._pendingReconnectTimer = setInterval(() => {
      if (this._disposed || this.transport.state === 'CONNECTED') {
        clearInterval(this._pendingReconnectTimer);
        this._pendingReconnectTimer = null;
        return;
      }
      this.transport.send(buildReq(), {
        channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
        targetPeerId: this._hostPeerId || '*',
      });
    }, reconnectRetryMs);

    this.transport.send(buildReq(), {
      channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
      targetPeerId: this._hostPeerId || '*',
    });
  }

  _handleClientReconnectRequestOnHost(pkt) {
    const peerId = String(pkt.peerId || pkt.fromPeerId || '').trim();
    const vault = this._reconnectVaultByPeerId.get(peerId);
    const peer = this._peersById.get(peerId);
    if (
      !vault ||
      !peer ||
      vault.reconnectToken !== pkt.reconnectToken ||
      (isNonEmptyString(pkt.actorId) && pkt.actorId.trim() !== vault.actorId)
    ) {
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
          roomId: this._roomId,
          reason: 'INVALID_RECONNECT_TOKEN',
          code: 'INVALID_RECONNECT_TOKEN',
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: peerId,
        }
      );
      return;
    }

    const peerZone = this._zonePolicyByPeerId.get(peerId);
    const activeRegion = this.regionSubscriptionManager.getPeerActiveRegion(peerId);
    const kindField = readOwnDataField(pkt, 'kind');
    const catchupOnlyField = readOwnDataField(pkt, 'catchupOnly');
    const reqIdField = readOwnDataField(pkt, 'reconnectRequestId');
    const rebuildField = readOwnDataField(pkt, 'rebuildWorldEffects');
    const barrierField = readOwnDataField(pkt, 'snapshotBarrier');
    const reqRegionsField = readOwnDataField(pkt, 'requestedRegions');
    if (
      !kindField.valid ||
      !catchupOnlyField.valid ||
      !reqIdField.valid ||
      !rebuildField.valid ||
      !barrierField.valid ||
      !reqRegionsField.valid
    ) {
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
          roomId: this._roomId,
          reason: 'accessor_property',
          code: 'POLICY_VIOLATION',
          message: 'Reconnect request rejected (invalid descriptor)',
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: peerId,
        }
      );
      return;
    }
    const isStrictCatchup =
      kindField.value === 'catchup' || (kindField.value === undefined && catchupOnlyField.value === true);
    const isStandardReconnectKind = kindField.value === undefined || kindField.value === 'reconnect';
    const hasBarrierOverride = rebuildField.value === true || barrierField.value === true;
    const reqId = isNonEmptyString(reqIdField.value) ? reqIdField.value.trim() : null;
    const reqPassportId = isNonEmptyString(pkt.passportId) ? pkt.passportId.trim() : null;
    const reqLastAckedRev = Number.isInteger(pkt.lastAckedServerRevision) ? pkt.lastAckedServerRevision : null;
    const reqRegionsKey = Array.isArray(reqRegionsField.value)
      ? reqRegionsField.value.map((r) => String(r)).join(',')
      : (reqRegionsField.present ? '__non_array__' : '');
    const currentEpoch = this._shouldEmitAdmissionEpoch() ? this._admission.epoch : undefined;
    const cachedReconnect = reqId ? this._cachedReconnectBundleByPeer.get(peerId) : null;
    if (
      cachedReconnect &&
      isStandardReconnectKind &&
      !isStrictCatchup &&
      !hasBarrierOverride &&
      cachedReconnect.reconnectRequestId === reqId &&
      cachedReconnect.epoch === currentEpoch &&
      cachedReconnect.passportId === reqPassportId &&
      cachedReconnect.lastAckedServerRevision === reqLastAckedRev &&
      cachedReconnect.requestedRegionsKey === reqRegionsKey &&
      !this._effects.isStaleEpochPacket(pkt) &&
      peer.connected &&
      (!this._admission ||
        this._admission.isPeerAdmitted(peerId, {
          roomId: this._roomId,
          worldId: this._worldDescriptor.worldId,
        }))
    ) {
      const effectiveCaps = this._effectiveHostCapabilities();
      const bundleToSend =
        cachedReconnect.packet.protocolCapabilities === effectiveCaps
          ? cachedReconnect.packet
          : { ...cachedReconnect.packet, protocolCapabilities: effectiveCaps };
      this.transport.send(bundleToSend, {
        channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
        targetPeerId: peerId,
      });
      return;
    }
    const reconnInput = {
      packet: pkt,
      peerId,
      dualRealmEnforced: this._dualRealmEnforced,
      ownerPassportId: isNonEmptyString(this._ownerPassportId) ? this._ownerPassportId.trim() : null,
      accessGrants: this._accessGrants,
      partyMemberPassportIds: this._getNormalizedPartyPassportIds(),
      partyLeaderPassportId: isNonEmptyString(this._partyLeaderPassportId)
        ? this._partyLeaderPassportId.trim()
        : null,
      ...(this._dualRealmEnforced && peerZone ? { targetZonePolicy: peerZone } : {}),
      ...(activeRegion ? { activeRegion } : {}),
      ...(kindField.present && kindField.value !== undefined ? { kind: kindField.value } : {}),
    };
    copyOptionalOwnDescriptors(reconnInput, pkt, ['requestedRegions']);
    const reconnPrep = isStrictCatchup
      ? this._admission.prepareCatchup(reconnInput)
      : this._admission.prepareReconnect(reconnInput);
    const reconnCommit = reconnPrep.ok ? reconnPrep.commit() : null;
    if (!reconnPrep.ok || !reconnCommit?.ok) {
      const reason = !reconnPrep.ok ? reconnPrep.reason : reconnCommit.reason;
      const code = mapAdmissionRejectionCode(reason, !reconnPrep.ok ? reconnPrep.decisionCode : null);
      if (reason === 'access_revoked') {
        if (peer.connected) peer.connected = false;
        this._cachedReconnectBundleByPeer.delete(peerId);
      }
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
          roomId: this._roomId,
          reason: code === PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE ? code : reason,
          code,
          message:
            code === PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE
              ? 'Outer-world access was revoked while disconnected'
              : `Reconnect rejected by room admission (${reason})`,
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: peerId,
        }
      );
      return;
    }

    if (reconnCommit.kind === 'rejoin') {
      peer.connected = true;
    }
    this._effects.onPeerReconnect(peerId, pkt);

    const fromRev = Number.isInteger(pkt.lastAckedServerRevision) ? pkt.lastAckedServerRevision : 0;
    const rawCatchupEnvelope = this.regionSubscriptionManager.buildReconnectCatchupEnvelope({
      peerId,
      passportId: vault.passportId || pkt.passportId || 'pass_legacy0000000000',
      requestedFromRevisions: isPlainObject(pkt.lastAckedRegionRevisions)
        ? pkt.lastAckedRegionRevisions
        : {},
      currentWorldRevision: this._serverRevision,
    });
    let catchupEnvelope = rawCatchupEnvelope;
    if (Array.isArray(reconnCommit.grantedRegions)) {
      const allowedTokens = new Set(reconnCommit.grantedRegions);
      const checkpoints = Array.isArray(rawCatchupEnvelope.checkpoints)
        ? rawCatchupEnvelope.checkpoints.filter((cp) =>
            allowedTokens.has(formatRegionKey(cp.regionKey, this._worldDescriptor.worldId))
          )
        : [];
      const trailingPatches = Array.isArray(rawCatchupEnvelope.trailingPatches)
        ? rawCatchupEnvelope.trailingPatches.filter((patch) =>
            allowedTokens.has(
              formatRegionKey(
                {
                  worldId: patch.worldId,
                  domainId: patch.domainId,
                  floorId: patch.floorId,
                  regionId: patch.regionId,
                },
                this._worldDescriptor.worldId
              )
            )
          )
        : [];
      catchupEnvelope = Object.freeze({
        ...rawCatchupEnvelope,
        mode: checkpoints.length > 0 ? 'checkpoint_plus_deltas' : 'delta_log_replay',
        checkpoints,
        trailingPatches,
      });
    }

    const oldestRetainedRev =
      this._revisionDeltaLog.length > 0 ? this._revisionDeltaLog[0].revision : this._serverRevision + 1;
    const withinRevisionLog = fromRev >= this._serverRevision || oldestRetainedRev <= fromRev + 1;

    let missedMutations = [];
    let scopedPartyCheckpoint = null;
    if (withinRevisionLog) {
      const missedEntries = this._revisionDeltaLog.filter((entry) => entry.revision > fromRev);
      for (let i = 0; i < missedEntries.length; i += 1) {
        const filtered = this._filterMutationsForPeer(peerId, missedEntries[i].mutations || []);
        missedMutations.push(...filtered);
      }
    } else {
      scopedPartyCheckpoint = this._buildScopedBootstrapCheckpointForPeer(peerId);
    }

    const missedTravelReceipts = vault.passportId
      ? this.travelReceiptLedger.getMissedReceiptsSince(
          vault.passportId,
          Number.isInteger(pkt.lastAckedTravelReceiptSeq) ? pkt.lastAckedTravelReceiptSeq : null
        )
      : [];

    this._serverRevision += 1;
    const ev = this._nextDomainEvent('multiplayer/peer_reconnected', 'multiplayer', vault.actorId, null, {
      peerId,
      recoveredFromRevision: fromRev,
      caughtUpToRevision: this._serverRevision,
      catchupMode: catchupEnvelope.mode,
    });
    const reconnectMutations = [
      {
        kind: 'peer_reconnected',
        globalPartyScope: !this._dualRealmEnforced,
        peerId,
      },
    ];
    const { baseFrame, allPatches } = this._buildAuthoritativeSyncFrame([ev]);
    this._appendRevisionDeltaLog(
      this._serverRevision,
      baseFrame.frameSeq,
      `reconn_${peerId}`,
      [ev],
      reconnectMutations
    );

    const peerScopedFrame = this._scopeSyncFrameForPeer(baseFrame, allPatches, reconnectMutations, peerId, {
      forceSnapshot: true,
    });
    const reconnectStreamSeq = this._nextOutboundPeerStreamSeq(peerId);

    const reconnectBundlePacket = {
      wireType: WIRE_MESSAGE_TYPES.ROOM_RECONNECT_BUNDLE,
      roomId: this._roomId,
      hostPeerId: this._localPeerId,
      ...(this._shouldEmitAdmissionEpoch() ? { epoch: this._admission.epoch } : {}),
      isReconnectBarrier: true,
      peerStreamSeq: reconnectStreamSeq,
      omitsFullDomainBundle: true,
      protocolCapabilities: this._effectiveHostCapabilities(),
      catchupEnvelope,
      missedMutations,
      ...(scopedPartyCheckpoint ? { scopedPartyCheckpoint } : {}),
      missedTravelReceipts,
      syncFrame: peerScopedFrame,
    };
    if (reqId && isStandardReconnectKind && !isStrictCatchup && !hasBarrierOverride) {
      this._cachedReconnectBundleByPeer.set(peerId, {
        reconnectRequestId: reqId,
        epoch: currentEpoch,
        passportId: reqPassportId,
        lastAckedServerRevision: reqLastAckedRev,
        requestedRegionsKey: reqRegionsKey,
        packet: reconnectBundlePacket,
      });
    } else {
      this._cachedReconnectBundleByPeer.delete(peerId);
    }

    this.transport.send(reconnectBundlePacket, {
      channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
      targetPeerId: peerId,
    });

    this._broadcastSyncFrameFromHost(baseFrame, allPatches, reconnectMutations, peerId);
    const hostViewFrame = this._dualRealmEnforced
      ? this._scopeSyncFrameForPeer(baseFrame, allPatches, [], this._localPeerId)
      : baseFrame;
    this._emitSyncFrame(hostViewFrame);
  }

  /**
   * Disposes session network listeners and ONLY internally constructed fallback domain services.
   * Externally injected host WorldSession services are NEVER disposed (cures Astra P0-2).
   */
  async dispose() {
    if (this._disposed) return;
    await this.leaveRoom('dispose');
    this._disposed = true;
    this._admission.dispose();
    this._unsubTransportMsg?.();
    this._unsubTransportReconnect?.();
    this._unsubTransportState?.();
    this._syncFrameListeners.clear();
    this._travelReceiptListeners.clear();
    this._evictionListeners.clear();
    this._sharedHubPresenceChannel = null;

    if (this._serviceOwnership.combatService === 'internal') {
      this.combatService?.dispose?.();
    }
    if (this._serviceOwnership.questService === 'internal') {
      this.questService?.dispose?.();
    }
    if (this._serviceOwnership.inventoryService === 'internal') {
      this.inventoryService?.dispose?.();
    }
    if (this._serviceOwnership.economyLedger === 'internal') {
      this.economyLedger?.dispose?.();
    }
    if (this._serviceOwnership.worldClock === 'internal') {
      this.worldClock?.dispose?.();
    }
  }
}

export default HostAuthoritativeSession;
