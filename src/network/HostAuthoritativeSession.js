/**
 * @file src/network/HostAuthoritativeSession.js
 * Host-authoritative multiplayer session implementing MultiplayerSession (src/contracts/Multiplayer.d.ts)
 * and orchestrating authoritative WorldClock, EconomyLedger, TransactionCoordinator, InventoryService,
 * CombatService, world loot pickup locks, and QuestService across up to 4 independent connected peers.
 */

import { CONTRACT_VERSION, validateCommandResult } from '../contracts/validators.js';
import { WorldClock } from '../time/index.js';
import { EconomyLedger, TransactionCoordinator } from '../domain/economy/index.js';
import { InventoryService } from '../domain/inventory/index.js';
import { CombatService } from '../domain/combat/index.js';
import { createCharacter } from '../rules/DnD5eCombatAndSpells.js';
import { QuestService } from '../domain/quests/index.js';
import {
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

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function deepCloneJson(v) {
  return JSON.parse(JSON.stringify(v));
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
      : this._localPeerId;
    this._hostPeerId = isNonEmptyString(options.hostPeerId) ? options.hostPeerId.trim() : null;
    this._replicator3D = options.replicator3D || null;

    // Authoritative / replicated domain services (read-only domain modules reused directly)
    this._sessionTag = isNonEmptyString(options.sessionId)
      ? options.sessionId.trim()
      : `mp_session_${this._localPeerId}`;

    this.worldClock =
      options.worldClock instanceof WorldClock
        ? options.worldClock
        : new WorldClock({
            totalGameSeconds: Number(options.initialWorldClockSeconds ?? 36000), // 10:00 AM Day 1
            baseRate: Number(options.clockBaseRate ?? 60),
          });

    this.economyLedger =
      options.economyLedger instanceof EconomyLedger
        ? options.economyLedger
        : new EconomyLedger({
            sessionId: this._sessionTag,
            clock: this.worldClock,
          });

    this.inventoryService =
      options.inventoryService instanceof InventoryService
        ? options.inventoryService
        : new InventoryService({
            sessionId: this._sessionTag,
          });

    this.transactionCoordinator =
      options.transactionCoordinator instanceof TransactionCoordinator
        ? options.transactionCoordinator
        : new TransactionCoordinator({
            economyLedger: this.economyLedger,
            inventoryService: this.inventoryService,
            sessionId: this._sessionTag,
          });

    this.combatService =
      options.combatService instanceof CombatService
        ? options.combatService
        : new CombatService({
            sessionId: this._sessionTag,
            seed: String(options.seed || 'CINDER-MP-COMBAT-V1'),
            enforceTurnOrder: true,
          });

    this.questService =
      options.questService instanceof QuestService
        ? options.questService
        : new QuestService({
            sessionId: this._sessionTag,
            autoSubscribeEvents: false,
            onDispatchRewardSettlement: (settlement) => {
              this._settleQuestRewardsOnHost(settlement);
            },
          });

    if (Array.isArray(options.quests) && options.quests.length > 0) {
      this.questService.registerQuests(options.quests);
    }

    // Registered quest definitions catalog (replicated so reconnecting/joining clients register definitions before restore)
    this._questDefinitionsById = new Map();
    if (Array.isArray(options.quests)) {
      for (const q of options.quests) {
        if (q && (q.id || q.questId)) {
          this._questDefinitionsById.set(String(q.id || q.questId), deepCloneJson(q));
        }
      }
    }

    // Peer table, 3D actor snapshots, ground loot pickup locks, combat summary & revision log
    /** @type {Map<string, import('../contracts/Multiplayer.js').PeerIdentity>} */
    this._peersById = new Map();
    /** @type {Map<string, import('../contracts/Multiplayer.js').PeerActorSnapshot>} */
    this._actorSnapshotsByPeerId = new Map();
    /** @type {Map<string, { dropId: string, itemId: string, quantity: number, position: object, claimedByActorId: string | null, claimedByPeerId: string | null, claimedByCommandId: string | null, claimedAtRevision: number | null }>} */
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

    // Client command sequencing & Host idempotency / reconnect vaults
    this._localClientSeq = 0;
    this._reconnectToken = null;
    this._lastAckedServerRevision = 0;
    /** @type {Record<string, number>} */
    this._ackedCommandSeqByPeer = {};
    /** @type {Map<string, object>} */
    this._commandReceiptsById = new Map();
    /** @type {Map<string, object>} */
    this._commandReceiptsByPeerSeq = new Map();
    /** @type {Map<string, { peerId: string, actorId: string, displayName: string, reconnectToken: string }>} */
    this._reconnectVaultByPeerId = new Map();
    /** @type {Array<{ revision: number, frameSeq: number, commandId: string, events: Array<object> }>} */
    this._revisionDeltaLog = [];
    this._domainEventSeq = 0;

    /** @type {Map<string, { envelope: object, resolve: Function, reject: Function, retryTimer: any, timeoutTimer: any }>} */
    this._pendingClientCommands = new Map();
    this._pendingJoinPromise = null;
    this._pendingReconnectTimer = null;

    this._syncFrameListeners = new Set();
    this._disposed = false;

    this._unsubTransportMsg = this.transport.onMessage((pkt) => this._handleTransportPacket(pkt));
    this._unsubTransportReconnect = this.transport.onTransportReconnected(() => {
      this._initiateAutomaticReconnectRecovery();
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

  attachReplicator3D(replicator) {
    this._replicator3D = replicator || null;
    if (this._replicator3D && typeof this._replicator3D.setLocalIdentity === 'function') {
      this._replicator3D.setLocalIdentity(this._localPeerId, this._localActorId);
    }
  }

  /**
   * Returns strictly real connected/registered room peers.
   * Before joining a room, ALWAYS returns an empty frozen array [] (zero fake peers).
   */
  getPeers() {
    if (!this._roomId || this._role === 'offline') {
      return Object.freeze([]);
    }
    const list = Array.from(this._peersById.values())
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
      listener(frozen);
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
    if (this._role !== 'host' || !settlement) return;
    const recipient = settlement.actorId || this._localActorId;
    const rewards = settlement.rewards || {};
    const questId = settlement.questId || 'quest';
    const stageId = settlement.rewardStageId || 'final';

    if (typeof rewards.goldGp === 'number' && rewards.goldGp > 0) {
      if (!this.economyLedger.hasAccount(recipient)) {
        this.economyLedger.initializeAccount(recipient, { goldGp: 0 });
      }
      this.economyLedger.credit({
        commandId: `quest_gold_${questId}_${stageId}`,
        sessionId: this._sessionTag,
        actorId: recipient,
        amountGp: rewards.goldGp,
        kind: 'quest_reward',
        reason: `Quest reward ${questId} (${stageId})`,
      });
    }

    if (Array.isArray(rewards.items) && rewards.items.length > 0) {
      this.inventoryService.ensureActor(recipient);
      this.inventoryService.addItems(recipient, rewards.items, {
        commandId: `quest_items_${questId}_${stageId}`,
        sessionId: this._sessionTag,
      });
    }
  }

  /**
   * MultiplayerSession.joinRoom(roomId, options)
   */
  async joinRoom(roomId, options = {}) {
    if (this._disposed) {
      throw new Error('HostAuthoritativeSession has been disposed');
    }
    const cleanRoomId = String(roomId || '').trim();
    if (!cleanRoomId) {
      throw new TypeError('joinRoom requires a non-empty roomId');
    }

    const desiredRole =
      options.role === 'host' || options.role === 'client'
        ? options.role
        : this._configuredRole === 'host'
          ? 'host'
          : 'client';

    if (this.transport.state === 'DISCONNECTED') {
      const url = options.endpointUrl || this.transport.endpointUrl;
      if (!url) {
        throw new Error('Transport must be connected or given endpointUrl before joinRoom');
      }
      await this.transport.connect(url);
    }

    this._roomId = cleanRoomId;
    this._role = desiredRole;
    if (isNonEmptyString(options.displayName)) {
      this._displayName = options.displayName.trim();
    }
    if (isNonEmptyString(options.actorId)) {
      this._localActorId = options.actorId.trim();
      this._replicator3D?.setLocalIdentity?.(this._localPeerId, this._localActorId);
    }

    this.transport.notifySessionPhase('SYNCING', 'syncing');

    if (desiredRole === 'host') {
      this._hostPeerId = this._localPeerId;
      this._bootstrapHostRoomState(options);
      const syncFrame = this._buildAuthoritativeSyncFrame([]);
      this._lastAckedServerRevision = this._serverRevision;
      this.transport.notifySessionPhase('CONNECTED', 'connected');
      this._emitSyncFrame(syncFrame);
      return;
    }

    // Client role: exchange ROOM_JOIN_REQUEST -> ROOM_JOIN_WELCOME with Host over real transport
    if (isNonEmptyString(options.hostPeerId)) {
      this._hostPeerId = options.hostPeerId.trim();
    }

    const joinReq = {
      wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REQUEST,
      channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
      roomId: cleanRoomId,
      peerId: this._localPeerId,
      actorId: this._localActorId,
      displayName: this._displayName,
      appearanceHash: String(options.appearanceHash || `app_${this._localPeerId}`),
      equipmentRevision: Number.isInteger(options.equipmentRevision) ? options.equipmentRevision : 1,
      initialGoldGp: Number.isFinite(Number(options.initialGoldGp)) ? Number(options.initialGoldGp) : 100,
      initialItems: Array.isArray(options.initialItems) ? deepCloneJson(options.initialItems) : [],
      initialPosition: isPlainObject(options.initialPosition) ? { ...options.initialPosition } : null,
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
    this._peersById.clear();
    this._actorSnapshotsByPeerId.clear();
    this._ackedCommandSeqByPeer = { [this._localPeerId]: 0 };
    this._serverRevision = 1;
    this._frameSeq = 0;
    this._hostStartRealMs = Date.now();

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

    this._peersById.set(this._localPeerId, {
      peerId: this._localPeerId,
      displayName: this._displayName,
      actorId: this._localActorId,
      role: 'host',
      appearanceHash,
      equipmentRevision,
      connected: true,
      latencyMs: 0,
    });

    this._actorSnapshotsByPeerId.set(this._localPeerId, {
      peerId: this._localPeerId,
      actorId: this._localActorId,
      position: initPos,
      rotation: yawToQuat(0),
      velocity: { x: 0, y: 0, z: 0 },
      floorId: 0,
      domainId: 0,
      animState: 'idle_breathe',
      appearanceHash,
      equipmentRevision,
      hp: 36,
      maxHp: 36,
    });

    this._reconnectVaultByPeerId.set(this._localPeerId, {
      peerId: this._localPeerId,
      actorId: this._localActorId,
      displayName: this._displayName,
      reconnectToken,
    });

    const initialGoldGp = Number.isFinite(Number(options.initialGoldGp)) ? Number(options.initialGoldGp) : 100;
    this.economyLedger.initializeAccount(this._localActorId, { goldGp: initialGoldGp, overwrite: true });
    this.inventoryService.ensureActor(
      this._localActorId,
      Array.isArray(options.initialItems) ? options.initialItems : []
    );

    if (Array.isArray(options.quests)) {
      for (const q of options.quests) {
        if (q && (q.id || q.questId)) {
          this._questDefinitionsById.set(String(q.id || q.questId), deepCloneJson(q));
          this.questService.registerQuest(q);
        }
      }
    }
  }

  /**
   * MultiplayerSession.leaveRoom(reason)
   */
  async leaveRoom(reason = 'leave_room') {
    if (this._pendingReconnectTimer) {
      clearInterval(this._pendingReconnectTimer);
      this._pendingReconnectTimer = null;
    }
    if (this._roomId && this._role !== 'offline') {
      try {
        this.transport.send(
          {
            wireType: WIRE_MESSAGE_TYPES.ROOM_LEAVE_NOTICE,
            roomId: this._roomId,
            peerId: this._localPeerId,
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

    for (const pending of this._pendingClientCommands.values()) {
      clearInterval(pending.retryTimer);
      clearTimeout(pending.timeoutTimer);
      pending.reject(new Error('SESSION_LEFT_ROOM'));
    }
    this._pendingClientCommands.clear();

    this._peersById.clear();
    this._actorSnapshotsByPeerId.clear();
    this._roomId = null;
    this._role = 'offline';
  }

  /**
   * MultiplayerSession.submitCommand(type, payload, options)
   * Also normalizes legacy 1-arg object signature submitCommand({ type | commandType, payload, ... }).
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

    // Reuse identical clientSeq if caller explicitly replays an already-issued commandId
    const requestedCmdId = isNonEmptyString(options?.commandId) ? options.commandId.trim() : null;
    let clientSeq;
    if (requestedCmdId && this._pendingClientCommands.has(requestedCmdId)) {
      return this._pendingClientCommands.get(requestedCmdId).promise;
    }
    this._localClientSeq += 1;
    clientSeq = this._localClientSeq;

    const envelope = createNetworkCommandEnvelope({
      commandId: requestedCmdId || `cmd_${this._roomId}_${this._localPeerId}_${clientSeq}`,
      clientId: this._localPeerId,
      actorId: isNonEmptyString(payload?.actorId) ? payload.actorId.trim() : this._localActorId,
      roomId: this._roomId,
      clientSeq,
      expectedRevision:
        Number.isInteger(options?.expectedRevision) ? options.expectedRevision : this._serverRevision,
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
      const { result, syncFrame } = await this._adjudicateEnvelopeOnHost(envelope);
      if (syncFrame) {
        this._broadcastSyncFrameFromHost(syncFrame);
        this._emitSyncFrame(syncFrame);
      }
      return result;
    }

    // Client path: dispatch envelope to Host with automatic application-level idempotent retry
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
   * Host Authoritative Command Adjudication & Domain Synchronization
   * ======================================================================== */

  async _adjudicateEnvelopeOnHost(envelope) {
    const valid = validateNetworkCommandEnvelope(envelope);
    if (!valid.ok) {
      return {
        result: this._makeFailureResult(envelope?.commandId || 'invalid_cmd', 'INVALID_COMMAND', valid.reason),
        syncFrame: null,
      };
    }

    if (envelope.roomId !== this._roomId) {
      return {
        result: this._makeFailureResult(envelope.commandId, 'SESSION_MISMATCH', 'Room ID mismatch'),
        syncFrame: null,
      };
    }

    // 1. Strict commandId & (clientId, clientSeq) idempotency protection (anti-double-spend & anti-dup-pickup!)
    if (this._commandReceiptsById.has(envelope.commandId)) {
      const cached = this._commandReceiptsById.get(envelope.commandId);
      const replayResult = cached.ok
        ? Object.freeze({ ...cached, idempotentReplay: true })
        : cached;
      return { result: replayResult, syncFrame: null };
    }

    const peerSeqKey = `${envelope.clientId}::${envelope.clientSeq}`;
    if (this._commandReceiptsByPeerSeq.has(peerSeqKey)) {
      const cached = this._commandReceiptsByPeerSeq.get(peerSeqKey);
      const replayResult = cached.ok
        ? Object.freeze({ ...cached, idempotentReplay: true })
        : cached;
      return { result: replayResult, syncFrame: null };
    }

    // Update highest acknowledged clientSeq for Server Reconciliation
    const prevAck = this._ackedCommandSeqByPeer[envelope.clientId] || 0;
    if (envelope.clientSeq > prevAck) {
      this._ackedCommandSeqByPeer[envelope.clientId] = envelope.clientSeq;
    }

    const outcome = await this._executeDomainCommandOnHost(envelope);
    this._commandReceiptsById.set(envelope.commandId, outcome);
    this._commandReceiptsByPeerSeq.set(peerSeqKey, outcome);

    if (!outcome.ok) {
      return { result: outcome, syncFrame: null };
    }

    const syncFrame = this._buildAuthoritativeSyncFrame(outcome.events || []);
    this._appendRevisionDeltaLog(this._serverRevision, syncFrame.frameSeq, envelope.commandId, outcome.events || []);
    return { result: outcome, syncFrame };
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

  _makeSuccessResult(commandId, events = [], data = {}) {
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
    return Object.freeze(res);
  }

  async _executeDomainCommandOnHost(env) {
    const { commandId, clientId, actorId, type, payload } = env;
    const p = isPlainObject(payload) ? payload : {};

    // 1. Exploration 3D transform / movement
    if (type === 'player/move') {
      const snap = this._actorSnapshotsByPeerId.get(clientId);
      if (!snap) {
        return this._makeFailureResult(commandId, 'UNAUTHORIZED_ACTOR', `Unknown peer "${clientId}"`);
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
        return this._makeFailureResult(commandId, 'OUT_OF_RANGE', `Movement step ${stepDist.toFixed(2)}m exceeds cap`);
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
      if (Number.isInteger(p.floorId)) snap.floorId = p.floorId;
      if (Number.isInteger(p.domainId)) snap.domainId = p.domainId;
      if (isNonEmptyString(p.animState)) snap.animState = p.animState.trim();

      const ev = this._nextDomainEvent('spatial/actor_moved', 'spatial', snap.actorId, commandId, {
        peerId: clientId,
        actorId: snap.actorId,
        position: { ...snap.position },
        floorId: snap.floorId,
      });
      return this._makeSuccessResult(commandId, [ev], {
        actorId: snap.actorId,
        position: { ...snap.position },
        rotation: { ...snap.rotation },
      });
    }

    // 2. Appearance & equipment revision sync
    if (type === 'player/appearance') {
      const peer = this._peersById.get(clientId);
      const snap = this._actorSnapshotsByPeerId.get(clientId);
      if (!peer || !snap) {
        return this._makeFailureResult(commandId, 'UNAUTHORIZED_ACTOR', `Unknown peer "${clientId}"`);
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
      return this._makeSuccessResult(commandId, [ev], {
        appearanceHash: peer.appearanceHash,
        equipmentRevision: peer.equipmentRevision,
      });
    }

    // 3. Authoritative WorldClock advance
    if (type === 'time/advance') {
      const seconds = Number(p.seconds ?? p.deltaSeconds ?? 0);
      if (!Number.isFinite(seconds) || seconds <= 0) {
        return this._makeFailureResult(commandId, 'INVALID_COMMAND', 'time/advance requires seconds > 0');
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
      return this._makeSuccessResult(commandId, [ev], {
        worldClockSeconds: this.worldClock.getTotalGameSeconds(),
        interval,
      });
    }

    // 4. Spawn unique ground loot drop
    if (type === 'world/spawn_loot') {
      const dropId = String(p.dropId || '').trim();
      const itemId = String(p.itemId || '').trim();
      const quantity = Math.max(1, Math.floor(Number(p.quantity ?? 1)));
      if (!dropId || !itemId) {
        return this._makeFailureResult(commandId, 'INVALID_COMMAND', 'world/spawn_loot requires dropId and itemId');
      }
      if (this._worldLootDrops.has(dropId)) {
        return this._makeFailureResult(commandId, 'ALREADY_OCCUPIED', `Loot drop "${dropId}" already exists`);
      }
      const dropRecord = {
        dropId,
        itemId,
        quantity,
        position: {
          x: roundDeterministic(p.position?.x ?? 0, 4),
          y: roundDeterministic(p.position?.y ?? 0, 4),
          z: roundDeterministic(p.position?.z ?? 0, 4),
        },
        claimedByActorId: null,
        claimedByPeerId: null,
        claimedByCommandId: null,
        claimedAtRevision: null,
      };
      this._worldLootDrops.set(dropId, dropRecord);
      const ev = this._nextDomainEvent('loot/spawned', 'world', actorId, commandId, { ...dropRecord });
      return this._makeSuccessResult(commandId, [ev], { drop: { ...dropRecord } });
    }

    // 5. Atomic exclusive ground loot pickup (prevents duplicate item minting across concurrent racers!)
    if (type === 'world/pickup_loot') {
      const dropId = String(p.dropId || '').trim();
      const drop = this._worldLootDrops.get(dropId);
      if (!drop) {
        return this._makeFailureResult(commandId, 'NOT_FOUND', `Ground drop "${dropId}" not found`);
      }
      if (drop.claimedByActorId !== null) {
        return this._makeFailureResult(
          commandId,
          'ALREADY_OCCUPIED',
          `Ground drop "${dropId}" already claimed by "${drop.claimedByActorId}"`
        );
      }

      this.inventoryService.ensureActor(actorId);
      const addRes = this.inventoryService.addItems(
        actorId,
        [{ id: drop.itemId, quantity: drop.quantity }],
        { commandId: `inv_pickup_${commandId}`, sessionId: this._sessionTag }
      );
      if (!addRes.ok) {
        return this._makeFailureResult(commandId, addRes.code || 'BLOCKED', addRes.reason || 'Inventory full');
      }

      drop.claimedByActorId = actorId;
      drop.claimedByPeerId = clientId;
      drop.claimedByCommandId = commandId;
      drop.claimedAtRevision = this._serverRevision + 1;

      this.questService.applyEvent({
        eventId: `quest_evt_pickup_${dropId}`,
        type: 'pickup',
        actorId,
        payload: { itemId: drop.itemId, quantity: drop.quantity, dropId },
      });

      const ev = this._nextDomainEvent('loot/picked_up', 'inventory', actorId, commandId, {
        dropId,
        itemId: drop.itemId,
        quantity: drop.quantity,
        claimedByActorId: actorId,
        claimedByPeerId: clientId,
      });
      return this._makeSuccessResult(commandId, [...(addRes.events || []), ev], {
        dropId,
        itemId: drop.itemId,
        quantity: drop.quantity,
        claimedByActorId: actorId,
      });
    }

    // 6. Seed merchant stock & account on Host
    if (type === 'economy/seed_merchant') {
      const merchantId = String(p.merchantId || '').trim();
      if (!merchantId) {
        return this._makeFailureResult(commandId, 'INVALID_COMMAND', 'merchantId is required');
      }
      const goldGp = Math.max(0, Number(p.initialGoldGp ?? 500));
      this.economyLedger.initializeAccount(merchantId, { goldGp, overwrite: true });
      this.inventoryService.ensureActor(merchantId, Array.isArray(p.items) ? p.items : []);
      const ev = this._nextDomainEvent('economy/merchant_seeded', 'economy', actorId, commandId, {
        merchantId,
        goldGp,
      });
      return this._makeSuccessResult(commandId, [ev], { merchantId, goldGp });
    }

    // 7. Bilateral atomic trade (Shop purchase/sale or Player-to-Player paid trade) via TransactionCoordinator
    if (type === 'economy/trade') {
      const buyerId = String(p.buyerId || actorId).trim();
      const sellerId = isNonEmptyString(p.sellerId) ? p.sellerId.trim() : null;
      const items = Array.isArray(p.items) ? p.items : [];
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
        return this._makeFailureResult(commandId, txRes.code || 'INSUFFICIENT_FUNDS', txRes.reason);
      }
      return this._makeSuccessResult(commandId, [...(txRes.events || [])], {
        transactionId: txRes.transactionId,
        buyerId,
        sellerId,
        balanceAfterGp: txRes.balanceAfterGp,
        balanceAfterCp: txRes.balanceAfterCp,
        itemsAdded: txRes.itemsAdded,
      });
    }

    // 8. Atomic player-to-player inventory transfer via InventoryService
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
        return this._makeFailureResult(commandId, xfer.code || 'BLOCKED', xfer.reason);
      }
      return this._makeSuccessResult(commandId, [...(xfer.events || [])], {
        fromActorId,
        toActorId,
        itemsTransferred: xfer.itemsTransferred,
      });
    }

    // 9. Authoritative Quest lifecycle (register, accept, event, turn_in)
    if (type === 'quest/register') {
      const questDef = p.quest;
      if (!isPlainObject(questDef) || !isNonEmptyString(questDef.id || questDef.questId)) {
        return this._makeFailureResult(commandId, 'INVALID_COMMAND', 'quest/register requires valid quest definition');
      }
      const qId = String(questDef.id || questDef.questId).trim();
      this._questDefinitionsById.set(qId, deepCloneJson(questDef));
      this.questService.registerQuest(questDef);
      const ev = this._nextDomainEvent('quest/registered', 'quest', actorId, commandId, { questId: qId });
      return this._makeSuccessResult(commandId, [ev], { questId: qId });
    }

    if (type === 'quest/accept') {
      const questId = String(p.questId || '').trim();
      if (p.questDefinition && !this._questDefinitionsById.has(questId)) {
        this._questDefinitionsById.set(questId, deepCloneJson(p.questDefinition));
        this.questService.registerQuest(p.questDefinition);
      }
      const qRes = this.questService.acceptQuest({
        commandId: `q_acc_${commandId}`,
        actorId,
        questId,
      });
      if (!qRes.ok) {
        return this._makeFailureResult(commandId, qRes.code || 'INVALID_COMMAND', qRes.message);
      }
      return this._makeSuccessResult(commandId, [...(qRes.events || [])], qRes.data);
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
        return this._makeFailureResult(commandId, qRes.code || 'INVALID_COMMAND', qRes.message);
      }
      return this._makeSuccessResult(commandId, [...(qRes.events || [])], qRes.data);
    }

    if (type === 'quest/turn_in') {
      const recipientActorId = String(p.recipientActorId || actorId).trim();
      const qRes = this.questService.turnInAndClaimReward({
        commandId: `q_turnin_${commandId}`,
        actorId: recipientActorId,
        questId: String(p.questId || '').trim(),
        rewardStageId: p.rewardStageId,
      });
      if (!qRes.ok) {
        return this._makeFailureResult(commandId, qRes.code || 'INVALID_COMMAND', qRes.message);
      }
      return this._makeSuccessResult(commandId, [...(qRes.events || [])], qRes.data);
    }

    // 10. Authoritative Turn-Based Co-op Combat (start, move, action, end_turn) via CombatService
    if (type === 'combat/start') {
      const encounterId = String(p.encounterId || 'enc_coop_01').trim();
      const enemySpecs = Array.isArray(p.enemies) ? p.enemies : [];
      const partyUnits = [];

      const sortedSnapshots = Array.from(this._actorSnapshotsByPeerId.values()).sort((a, b) =>
        a.actorId.localeCompare(b.actorId)
      );
      for (let idx = 0; idx < sortedSnapshots.length; idx += 1) {
        const snap = sortedSnapshots[idx];
        const unit = createCharacter({
          id: snap.actorId,
          name: snap.actorId,
          classId: 'wizard',
          level: 4,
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

      this.combatService.startEncounter([...partyUnits, ...enemyUnits]);
      this._syncCombatEngineToSummary(encounterId);

      const ev = this._nextDomainEvent('combat/encounter_started', 'combat', actorId, commandId, {
        encounterId,
        activeCombatantId: this._combatSummary.activeCombatantId,
        initiativeOrder: [...this._combatSummary.initiativeOrder],
      });
      return this._makeSuccessResult(commandId, [ev], deepCloneJson(this._combatSummary));
    }

    if (type === 'combat/move') {
      const moveRes = this.combatService.move({
        commandId: `cb_mv_${commandId}`,
        actorId,
        targetPos: p.targetPos || p.destination || p.position,
        floorId: p.floorId,
      });
      if (!moveRes.ok) {
        return this._makeFailureResult(commandId, moveRes.code || 'BLOCKED', moveRes.reason);
      }
      // Sync authoritative combat movement back to PeerActorSnapshot
      for (const snap of this._actorSnapshotsByPeerId.values()) {
        if (snap.actorId === actorId) {
          snap.position = { ...moveRes.position };
          snap.floorId = moveRes.floorId;
        }
      }
      this._syncCombatEngineToSummary(this._combatSummary.encounterId);
      return this._makeSuccessResult(commandId, [...(moveRes.events || [])], {
        moveResult: moveRes,
        combat: deepCloneJson(this._combatSummary),
      });
    }

    if (type === 'combat/action') {
      const actRes = this.combatService.resolveAction({
        commandId: `cb_act_${commandId}`,
        actorId,
        actionId: String(p.actionId || 'magic_missile'),
        targetId: p.targetId,
        targetIds: p.targetIds,
        targetPoint: p.targetPoint,
      });
      if (!actRes.ok) {
        return this._makeFailureResult(commandId, actRes.code || 'BLOCKED', actRes.reason);
      }

      // Forward any combat/unit_defeated events directly into authoritative QuestService!
      const questEvents = [];
      for (const ev of actRes.events || []) {
        if (ev.type === 'combat/unit_defeated') {
          const qApply = this.questService.applyEvent({
            eventId: ev.eventId,
            type: 'combat/unit_defeated',
            actorId,
            payload: ev.payload,
          });
          if (qApply.ok && Array.isArray(qApply.events)) {
            questEvents.push(...qApply.events);
          }
        }
      }

      this._syncCombatEngineToSummary(this._combatSummary.encounterId);
      return this._makeSuccessResult(commandId, [...(actRes.events || []), ...questEvents], {
        actionResult: actRes,
        combat: deepCloneJson(this._combatSummary),
      });
    }

    if (type === 'combat/end_turn') {
      if (!this.combatService.engine.inCombat) {
        return this._makeFailureResult(commandId, 'BLOCKED', 'Not currently in combat');
      }
      const active = this.combatService.engine.getActiveCombatant();
      if (active && active.id !== actorId && p.allowHostOverride !== true) {
        return this._makeFailureResult(
          commandId,
          'UNAUTHORIZED_ACTOR',
          `Cannot end turn of "${active.id}" from "${actorId}"`
        );
      }

      let snap = this.combatService.endTurn();
      // Automatically step past AI enemy turns deterministically on Host until a living player turn or victory
      let safety = 0;
      while (this.combatService.engine.inCombat && safety < 16) {
        const cur = this.combatService.engine.getActiveCombatant();
        if (!cur || cur.team === 'party' || cur.faction === 'party') break;
        snap = this.combatService.endTurn();
        safety += 1;
      }

      // Advance authoritative WorldClock by 6s whenever combat round increments
      const prevRound = this._combatSummary.round || 1;
      this._syncCombatEngineToSummary(this._combatSummary.encounterId);
      if (this._combatSummary.round > prevRound) {
        this.worldClock.advanceBy((this._combatSummary.round - prevRound) * 6, 'combat');
      }

      const ev = this._nextDomainEvent('combat/turn_advanced', 'combat', actorId, commandId, {
        round: snap.round,
        inCombat: snap.inCombat,
        activeCombatantId: snap.activeCombatantId,
      });
      return this._makeSuccessResult(commandId, [ev], deepCloneJson(this._combatSummary));
    }

    return this._makeFailureResult(commandId, 'UNSUPPORTED_COMMAND', `Unsupported command type "${type}"`);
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

    this._combatSummary = {
      inCombat: Boolean(eng.inCombat),
      encounterId: encounterId || 'enc_coop_01',
      round: Number(eng.round) || 1,
      activeCombatantId: active ? active.id : null,
      initiativeOrder: order,
      combatants: combatantsObj,
    };
  }

  /* ==========================================================================
   * Canonical Authoritative Domain Summary, Snapshot Bundle & SHA-256 State Hash
   * ======================================================================== */

  getAuthoritativeStateSummary() {
    const economySnap = this.economyLedger.serialize();
    const balancesCpByActor = {};
    for (const acc of economySnap.accounts) {
      balancesCpByActor[acc.actorId] = acc.balanceCp;
    }

    const invSnap = this.inventoryService.serialize();
    const inventoriesByActor = {};
    for (const actorId of Object.keys(invSnap.actors).sort()) {
      const items = [...invSnap.actors[actorId].items]
        .map((it) => ({ id: it.id, quantity: it.quantity }))
        .sort((a, b) => a.id.localeCompare(b.id) || a.quantity - b.quantity);
      inventoriesByActor[actorId] = items;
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

    const questSnap = this.questService.serialize();
    const questsSummary = {};
    for (const qId of Object.keys(questSnap.quests).sort()) {
      const q = questSnap.quests[qId];
      questsSummary[qId] = {
        status: q.status,
        currentStageId: q.currentStageId,
        completedStageIds: [...(q.completedStageIds || [])].sort(),
        claimedRewardStageIds: [...(q.claimedRewardStageIds || [])].sort(),
      };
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
      worldClockSeconds: roundDeterministic(this.worldClock.getTotalGameSeconds(), 4),
      balancesCpByActor,
      inventoriesByActor,
      lootDrops,
      quests: questsSummary,
      worldFlags: { ...questSnap.worldFlags },
      combat: deepCloneJson(this._combatSummary),
      peerPositions,
    };
  }

  computeAuthoritativeStateHash() {
    return computeCanonicalStateHash(this.getAuthoritativeStateSummary());
  }

  _exportFullDomainReplicationBundle() {
    return {
      serverRevision: this._serverRevision,
      worldClockState: deepCloneJson(this.worldClock.getState()),
      economySnapshot: this.economyLedger.serialize(),
      inventorySnapshot: this.inventoryService.serialize(),
      questDefinitions: Array.from(this._questDefinitionsById.values()).map((q) => deepCloneJson(q)),
      questSnapshot: this.questService.serialize(),
      worldLootDrops: Array.from(this._worldLootDrops.values()).map((d) => deepCloneJson(d)),
      combatSummary: deepCloneJson(this._combatSummary),
      peersIdentity: Array.from(this._peersById.values()).map((p) => ({ ...p })),
      actorSnapshots: Array.from(this._actorSnapshotsByPeerId.values()).map((s) => deepCloneJson(s)),
      ackedCommandSeqByPeer: { ...this._ackedCommandSeqByPeer },
    };
  }

  _applyFullDomainReplicationBundleOnClient(bundle) {
    if (!isPlainObject(bundle)) return;
    if (Number.isInteger(bundle.serverRevision) && bundle.serverRevision < this._serverRevision) {
      return;
    }

    if (isPlainObject(bundle.worldClockState)) {
      this.worldClock.restoreState(bundle.worldClockState);
    }
    if (isPlainObject(bundle.economySnapshot)) {
      this.economyLedger.restore(bundle.economySnapshot);
    }
    if (isPlainObject(bundle.inventorySnapshot)) {
      this.inventoryService.restore(bundle.inventorySnapshot);
    }
    if (Array.isArray(bundle.questDefinitions)) {
      for (const qDef of bundle.questDefinitions) {
        if (qDef && (qDef.id || qDef.questId)) {
          this._questDefinitionsById.set(String(qDef.id || qDef.questId), deepCloneJson(qDef));
          this.questService.registerQuest(qDef);
        }
      }
    }
    if (isPlainObject(bundle.questSnapshot)) {
      this.questService.restore(bundle.questSnapshot);
    }
    if (Array.isArray(bundle.worldLootDrops)) {
      this._worldLootDrops.clear();
      for (const d of bundle.worldLootDrops) {
        this._worldLootDrops.set(d.dropId, deepCloneJson(d));
      }
    }
    if (isPlainObject(bundle.combatSummary)) {
      this._combatSummary = deepCloneJson(bundle.combatSummary);
    }
    if (Array.isArray(bundle.peersIdentity)) {
      this._peersById.clear();
      for (const p of bundle.peersIdentity) {
        this._peersById.set(p.peerId, { ...p });
      }
    }
    if (Array.isArray(bundle.actorSnapshots)) {
      this._actorSnapshotsByPeerId.clear();
      for (const s of bundle.actorSnapshots) {
        this._actorSnapshotsByPeerId.set(s.peerId, deepCloneJson(s));
      }
    }
    if (isPlainObject(bundle.ackedCommandSeqByPeer)) {
      this._ackedCommandSeqByPeer = { ...bundle.ackedCommandSeqByPeer };
    }
    if (Number.isInteger(bundle.serverRevision)) {
      this._serverRevision = bundle.serverRevision;
      this._lastAckedServerRevision = Math.max(this._lastAckedServerRevision, bundle.serverRevision);
    }
  }

  _buildAuthoritativeSyncFrame(events = []) {
    this._frameSeq += 1;
    const hostTimeSec = roundDeterministic((Date.now() - this._hostStartRealMs) / 1000, 4);
    const peers = Array.from(this._actorSnapshotsByPeerId.values())
      .sort((a, b) => a.peerId.localeCompare(b.peerId))
      .map((s) => deepCloneJson(s));
    const stateHash = this.computeAuthoritativeStateHash();

    return {
      frameSeq: this._frameSeq,
      hostTimeSec,
      worldClockSeconds: roundDeterministic(this.worldClock.getTotalGameSeconds(), 4),
      stateHash,
      peers,
      ackedCommandSeqByPeer: { ...this._ackedCommandSeqByPeer },
      events: deepCloneJson(events),
      serverRevision: this._serverRevision,
      domainBundle: this._exportFullDomainReplicationBundle(),
    };
  }

  _broadcastSyncFrameFromHost(syncFrame) {
    if (this._role !== 'host') return;
    this.transport.send(
      {
        wireType: WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME,
        roomId: this._roomId,
        hostPeerId: this._localPeerId,
        frame: syncFrame,
      },
      {
        channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
        targetPeerId: '*',
      }
    );
  }

  _appendRevisionDeltaLog(revision, frameSeq, commandId, events) {
    this._revisionDeltaLog.push({
      revision,
      frameSeq,
      commandId,
      events: deepCloneJson(events),
    });
    if (this._revisionDeltaLog.length > 512) {
      this._revisionDeltaLog.shift();
    }
  }

  /* ==========================================================================
   * Wire Packet Dispatch & Automatic Disconnect/Rejoin Recovery
   * ======================================================================== */

  _handleTransportPacket(pkt) {
    if (this._disposed || !isPlainObject(pkt)) return;
    if (pkt.roomId && this._roomId && pkt.roomId !== this._roomId) return;

    if (this._role === 'host') {
      if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_REQUEST) {
        this._handleClientJoinRequestOnHost(pkt);
        return;
      }
      if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_RECONNECT_REQUEST) {
        this._handleClientReconnectRequestOnHost(pkt);
        return;
      }
      if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_LEAVE_NOTICE) {
        this._handleClientLeaveOrDropOnHost(pkt.peerId || pkt.fromPeerId, pkt.preserveSession === true);
        return;
      }
      if (pkt.wireType === WIRE_MESSAGE_TYPES.COMMAND_SUBMIT && pkt.envelope) {
        this._adjudicateEnvelopeOnHost(pkt.envelope).then(({ result, syncFrame }) => {
          this.transport.send(
            {
              wireType: WIRE_MESSAGE_TYPES.COMMAND_RESULT,
              roomId: this._roomId,
              commandId: pkt.envelope.commandId,
              result,
              syncFrame: syncFrame || null,
            },
            {
              channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
              targetPeerId: pkt.fromPeerId || pkt.envelope.clientId,
            }
          );
          if (syncFrame) {
            this._broadcastSyncFrameFromHost(syncFrame);
            this._emitSyncFrame(syncFrame);
          }
        });
        return;
      }
      return;
    }

    // Client incoming handlers
    if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME) {
      this._hostPeerId = pkt.hostPeerId;
      this._reconnectToken = pkt.reconnectToken;
      if (pkt.domainBundle) {
        this._applyFullDomainReplicationBundleOnClient(pkt.domainBundle);
      }
      if (pkt.syncFrame) {
        if (pkt.syncFrame.domainBundle) {
          this._applyFullDomainReplicationBundleOnClient(pkt.syncFrame.domainBundle);
        }
        this._emitSyncFrame(pkt.syncFrame);
      }
      this.transport.notifySessionPhase('CONNECTED', 'connected');
      this._pendingJoinPromise?.resolve();
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT) {
      this.transport.notifySessionPhase('FAILED', 'error');
      this._pendingJoinPromise?.reject(new Error(pkt.reason || 'ROOM_JOIN_REJECTED'));
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_RECONNECT_BUNDLE) {
      if (this._pendingReconnectTimer) {
        clearInterval(this._pendingReconnectTimer);
        this._pendingReconnectTimer = null;
      }
      if (pkt.domainBundle) {
        this._applyFullDomainReplicationBundleOnClient(pkt.domainBundle);
      }
      if (pkt.syncFrame) {
        this._emitSyncFrame(pkt.syncFrame);
      }
      this.transport.notifySessionPhase('CONNECTED', 'connected');
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.COMMAND_RESULT) {
      if (pkt.syncFrame) {
        if (pkt.syncFrame.domainBundle) {
          this._applyFullDomainReplicationBundleOnClient(pkt.syncFrame.domainBundle);
        }
        this._emitSyncFrame(pkt.syncFrame);
      }
      const pending = this._pendingClientCommands.get(pkt.commandId);
      if (pending) {
        this._pendingClientCommands.delete(pkt.commandId);
        clearInterval(pending.retryTimer);
        clearTimeout(pending.timeoutTimer);
        pending.resolve(pkt.result);
      }
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME && pkt.frame) {
      if (pkt.frame.domainBundle) {
        this._applyFullDomainReplicationBundleOnClient(pkt.frame.domainBundle);
      }
      this._emitSyncFrame(pkt.frame);
    }
  }

  _handleClientJoinRequestOnHost(pkt) {
    const peerId = String(pkt.peerId || pkt.fromPeerId || '').trim();
    if (!peerId) return;

    const existingVault = this._reconnectVaultByPeerId.get(peerId);
    const connectedCount = Array.from(this._peersById.values()).length;
    if (!this._peersById.has(peerId) && connectedCount >= MAX_PARTY_PEERS) {
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
          roomId: this._roomId,
          reason: 'ROOM_FULL',
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: peerId,
        }
      );
      return;
    }

    const actorId = String(pkt.actorId || `actor_${peerId}`).trim();
    const displayName = String(pkt.displayName || peerId).trim();
    const appearanceHash = String(pkt.appearanceHash || `app_${peerId}`);
    const equipmentRevision = Number.isInteger(pkt.equipmentRevision) ? pkt.equipmentRevision : 1;
    const reconnectToken =
      existingVault?.reconnectToken ||
      sha256HexIsomorphic(`${this._roomId}::${peerId}::${createChallengeNonce('peer_tok')}`);

    const isNewPeer = !this._peersById.has(peerId);
    this._peersById.set(peerId, {
      peerId,
      displayName,
      actorId,
      role: 'client',
      appearanceHash,
      equipmentRevision,
      connected: true,
      latencyMs: this.transport.impairment.latencyMs || null,
    });

    if (!this._actorSnapshotsByPeerId.has(peerId)) {
      const slotIndex = this._actorSnapshotsByPeerId.size;
      const initPos = isPlainObject(pkt.initialPosition)
        ? {
            x: roundDeterministic(pkt.initialPosition.x ?? slotIndex * 2.0, 4),
            y: roundDeterministic(pkt.initialPosition.y ?? 0, 4),
            z: roundDeterministic(pkt.initialPosition.z ?? 0, 4),
          }
        : { x: roundDeterministic(slotIndex * 2.0, 4), y: 0, z: 0 };

      this._actorSnapshotsByPeerId.set(peerId, {
        peerId,
        actorId,
        position: initPos,
        rotation: yawToQuat(0),
        velocity: { x: 0, y: 0, z: 0 },
        floorId: 0,
        domainId: 0,
        animState: 'idle_breathe',
        appearanceHash,
        equipmentRevision,
        hp: 36,
        maxHp: 36,
      });
    }

    this._reconnectVaultByPeerId.set(peerId, {
      peerId,
      actorId,
      displayName,
      reconnectToken,
    });

    if (this._ackedCommandSeqByPeer[peerId] === undefined) {
      this._ackedCommandSeqByPeer[peerId] = 0;
    }

    if (isNewPeer) {
      const goldGp = Number.isFinite(Number(pkt.initialGoldGp)) ? Number(pkt.initialGoldGp) : 100;
      if (!this.economyLedger.hasAccount(actorId)) {
        this.economyLedger.initializeAccount(actorId, { goldGp });
      }
      this.inventoryService.ensureActor(actorId, Array.isArray(pkt.initialItems) ? pkt.initialItems : []);
      this._serverRevision += 1;
    }

    const joinEv = this._nextDomainEvent('multiplayer/peer_joined', 'multiplayer', actorId, null, {
      peerId,
      actorId,
      displayName,
    });
    const syncFrame = this._buildAuthoritativeSyncFrame([joinEv]);

    this.transport.send(
      {
        wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME,
        roomId: this._roomId,
        hostPeerId: this._localPeerId,
        reconnectToken,
        serverRevision: this._serverRevision,
        domainBundle: syncFrame.domainBundle,
        syncFrame,
      },
      {
        channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
        targetPeerId: peerId,
      }
    );

    this._broadcastSyncFrameFromHost(syncFrame);
    this._emitSyncFrame(syncFrame);
  }

  _handleClientLeaveOrDropOnHost(peerId, preserveSession = true) {
    if (!peerId || peerId === this._localPeerId) return;
    const peer = this._peersById.get(peerId);
    if (!peer) return;

    if (preserveSession) {
      peer.connected = false;
    } else {
      this._peersById.delete(peerId);
      this._actorSnapshotsByPeerId.delete(peerId);
      this._reconnectVaultByPeerId.delete(peerId);
    }
    this._serverRevision += 1;
    const ev = this._nextDomainEvent(
      preserveSession ? 'multiplayer/peer_disconnected' : 'multiplayer/peer_left',
      'multiplayer',
      peer.actorId,
      null,
      { peerId, preservedForReconnect: preserveSession }
    );
    const syncFrame = this._buildAuthoritativeSyncFrame([ev]);
    this._broadcastSyncFrameFromHost(syncFrame);
    this._emitSyncFrame(syncFrame);
  }

  _initiateAutomaticReconnectRecovery() {
    if (this._disposed || this._role !== 'client' || !this._roomId || !this._reconnectToken) {
      return;
    }
    this.transport.notifySessionPhase('SYNCING', 'syncing');

    const req = {
      wireType: WIRE_MESSAGE_TYPES.ROOM_RECONNECT_REQUEST,
      roomId: this._roomId,
      peerId: this._localPeerId,
      actorId: this._localActorId,
      reconnectToken: this._reconnectToken,
      lastAckedServerRevision: this._lastAckedServerRevision,
    };

    if (this._pendingReconnectTimer) {
      clearInterval(this._pendingReconnectTimer);
    }
    this._pendingReconnectTimer = setInterval(() => {
      if (this._disposed || this.transport.state === 'CONNECTED') {
        clearInterval(this._pendingReconnectTimer);
        this._pendingReconnectTimer = null;
        return;
      }
      this.transport.send(req, {
        channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
        targetPeerId: this._hostPeerId || '*',
      });
    }, 220);

    this.transport.send(req, {
      channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
      targetPeerId: this._hostPeerId || '*',
    });
  }

  _handleClientReconnectRequestOnHost(pkt) {
    const peerId = String(pkt.peerId || pkt.fromPeerId || '').trim();
    const vault = this._reconnectVaultByPeerId.get(peerId);
    if (!vault || vault.reconnectToken !== pkt.reconnectToken) {
      this.transport.send(
        {
          wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT,
          roomId: this._roomId,
          reason: 'INVALID_RECONNECT_TOKEN',
        },
        {
          channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
          targetPeerId: peerId,
        }
      );
      return;
    }

    const peer = this._peersById.get(peerId);
    if (peer) {
      peer.connected = true;
    }

    const fromRev = Number.isInteger(pkt.lastAckedServerRevision) ? pkt.lastAckedServerRevision : 0;
    const missedDeltas = this._revisionDeltaLog.filter((entry) => entry.revision > fromRev);

    this._serverRevision += 1;
    const ev = this._nextDomainEvent('multiplayer/peer_reconnected', 'multiplayer', vault.actorId, null, {
      peerId,
      recoveredFromRevision: fromRev,
      caughtUpToRevision: this._serverRevision,
    });
    const syncFrame = this._buildAuthoritativeSyncFrame([ev]);

    this.transport.send(
      {
        wireType: WIRE_MESSAGE_TYPES.ROOM_RECONNECT_BUNDLE,
        roomId: this._roomId,
        hostPeerId: this._localPeerId,
        missedDeltas,
        domainBundle: syncFrame.domainBundle,
        syncFrame,
      },
      {
        channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
        targetPeerId: peerId,
      }
    );

    this._broadcastSyncFrameFromHost(syncFrame);
    this._emitSyncFrame(syncFrame);
  }

  async dispose() {
    if (this._disposed) return;
    await this.leaveRoom('dispose');
    this._disposed = true;
    this._unsubTransportMsg?.();
    this._unsubTransportReconnect?.();
    this._syncFrameListeners.clear();
    this.combatService?.dispose?.();
    this.questService?.dispose?.();
    this.inventoryService?.dispose?.();
    this.economyLedger?.dispose?.();
    this.worldClock?.dispose?.();
  }
}

export default HostAuthoritativeSession;
