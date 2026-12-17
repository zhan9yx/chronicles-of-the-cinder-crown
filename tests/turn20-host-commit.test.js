/**
 * @file tests/turn20-host-commit.test.js
 * Turn 20 WP-20I integration & P0 closure verification suite for `HostAuthoritativeSession`:
 * - P0 domain/region commit atomicity via `runRegionAction` + `prepareOperation` across
 *   `world/region_op`, `world/spawn_loot`, `world/pickup_loot`, `economy/seed_merchant`,
 *   `economy/trade`, `quest/turn_in`, `recordRegionOperation`, `revealSecretEncounter`,
 *   and privacy-isolated `registerSecretEncounter` (`skipRegion: true`).
 * - Reference exemplar: external store rejects pickup or quest turn-in -> disconnected
 *   and rejoining guest sees zero fake ownership or rewards -> valid retry after recovery
 *   settles exactly once.
 * - Distinction between tickets, failure receipts, command sequence numbers, domain
 *   revisions, and server/region revisions; replay idempotency and conflict rejection;
 *   resent receipts never double-charge; post-commit listener exception isolation.
 * - Full `createRoomAdmission` lifecycle wiring: construct, open/lock, join, disconnect,
 *   same-connection `catchup` (preserves lease), `rejoin` (evicts stale lease, never
 *   revives released lease), revocation, granted-region filtering, leave, same-session
 *   room switching, and dispose.
 * - Read-only `plantDevelopmentAgreement()` (WP-20R contract), `RoomPorts` 3rd-arg wiring
 *   and anti-masking collision-drift gate, explicit capability omission, legacy parity,
 *   and strict getter/missing-savepoint rejection.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as HostSessionModule from '../src/network/HostAuthoritativeSession.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';
import { formatRegionKey } from '../src/network/RegionSubscriptionManager.js';
import {
  DEFAULT_PROTOCOL_CAPABILITIES,
  WIRE_MESSAGE_TYPES,
  createNetworkCommandEnvelope,
  deserializeWirePacket,
  serializeWirePacket,
} from '../src/network/WireProtocol.js';
import { PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE } from '../src/network/WorldJoinHandshake.js';
import { createWorldSystems } from '../src/app/WorldSystems.js';
import { subject, subjectKey } from '../src/domain/world/WorldContext.js';
import { EventBus } from '../src/core/EventBus.js';
import { EconomyLedger, TransactionCoordinator } from '../src/domain/economy/index.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { ClaimBoxService } from '../src/domain/rewards/ClaimBoxService.js';
import { RewardGrantService } from '../src/domain/rewards/RewardGrantService.js';
import {
  computeDeterministicHash128,
  createActorId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { OUTER_WORLD_ACCESS_GRANTS } from '../src/core/RealmVisibilityPolicy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const DIGEST_A = computeDeterministicHash128('wp20i_plant_profile_alpha_v1');
const DIGEST_B = computeDeterministicHash128('wp20i_plant_profile_beta_v1');
const TOKEN_A1 = `plant_dev_v1_1_${DIGEST_A}`;
const TOKEN_B1 = `plant_dev_v1_1_${DIGEST_B}`;
const TOKEN_A2 = `plant_dev_v1_2_${DIGEST_A}`;

async function flush(turns = 8) {
  for (let i = 0; i < turns; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}

async function waitFor(predicate, timeoutMs = 2000, label = 'condition') {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (predicate()) return;
    await new Promise((resolve) => setImmediate(resolve));
  }
  throw new Error(`Timed out waiting for ${label}`);
}

function makeIds(tag) {
  return {
    worldId: createWorldId({ deterministicSeed: `wp20i_w_${tag}` }),
    roomId: createRoomId({ deterministicSeed: `wp20i_r_${tag}` }),
    hostPeerId: createPeerId({ deterministicSeed: `wp20i_hp_${tag}` }),
    hostActorId: createActorId({ deterministicSeed: `wp20i_ha_${tag}` }),
    hostProfileId: createProfileId({ deterministicSeed: `wp20i_hprof_${tag}` }),
    hostPassportId: createPassportId({ deterministicSeed: `wp20i_hpass_${tag}` }),
    guestPeerId: createPeerId({ deterministicSeed: `wp20i_gp_${tag}` }),
    guestActorId: createActorId({ deterministicSeed: `wp20i_ga_${tag}` }),
    guestProfileId: createProfileId({ deterministicSeed: `wp20i_gprof_${tag}` }),
    guestPassportId: createPassportId({ deterministicSeed: `wp20i_gpass_${tag}` }),
    peer2Id: createPeerId({ deterministicSeed: `wp20i_p2_${tag}` }),
    actor2Id: createActorId({ deterministicSeed: `wp20i_a2_${tag}` }),
    profile2Id: createProfileId({ deterministicSeed: `wp20i_prof2_${tag}` }),
    passport2Id: createPassportId({ deterministicSeed: `wp20i_pass2_${tag}` }),
  };
}

/**
 * Dual-endpoint in-memory wire transport using real WireProtocol JSON framing,
 * supporting drop, reconnect, packet interception, state-change listeners, and injection.
 */
function createMemoryTransportHub() {
  const routes = new Map();
  const reconnectListeners = new Map();
  const stateListeners = new Map();
  const transports = new Map();
  const dropped = new Set();
  const log = [];
  let intercept = null;

  function deliver(fromPeerId, toPeerId, rawJson) {
    const fn = routes.get(toPeerId);
    if (!fn || dropped.has(toPeerId)) return;
    const parsed = deserializeWirePacket(rawJson);
    assert.equal(parsed.ok, true);
    const packet = { ...parsed.packet, fromPeerId };
    log.push({ fromPeerId, toPeerId, packet: structuredClone(packet) });
    if (intercept) {
      const action = intercept(packet, toPeerId, (overridePkt = packet) => {
        const target = routes.get(toPeerId);
        if (target) target(structuredClone(overridePkt));
      });
      if (action === 'drop' || action === 'hold') return;
    }
    queueMicrotask(() => {
      const target = routes.get(toPeerId);
      if (target && !dropped.has(toPeerId)) target(structuredClone(packet));
    });
  }

  function createTransport(peerId) {
    const t = {
      localPeerId: peerId,
      impairment: {},
      state: 'HANDSHAKING',
      phase: 'handshaking',
      stateHistory: ['HANDSHAKING'],
      phaseHistory: ['handshaking'],
      onMessage(fn) {
        routes.set(peerId, fn);
        return () => routes.delete(peerId);
      },
      onTransportReconnected(fn) {
        reconnectListeners.set(peerId, fn);
        return () => reconnectListeners.delete(peerId);
      },
      onStateChange(fn) {
        let set = stateListeners.get(peerId);
        if (!set) {
          set = new Set();
          stateListeners.set(peerId, set);
        }
        set.add(fn);
        return () => set.delete(fn);
      },
      notifySessionPhase(nextState, nextPhase = null) {
        const prevState = this.state;
        const prevPhase = this.phase;
        this.state = nextState;
        if (nextPhase) {
          this.phase = nextPhase;
          this.phaseHistory.push(nextPhase);
        }
        if (prevState !== nextState) {
          this.stateHistory.push(nextState);
          const set = stateListeners.get(peerId);
          if (set) {
            for (const fn of set) fn(nextState, prevState, { phase: this.phase, prevPhase });
          }
        }
      },
      getMetrics() {
        return {};
      },
      send(packet, { targetPeerId } = {}) {
        if (dropped.has(peerId)) return 0;
        const encoded = serializeWirePacket(packet);
        let sent = 0;
        for (const key of routes.keys()) {
          if (key === peerId) continue;
          if (targetPeerId && targetPeerId !== '*' && key !== targetPeerId) continue;
          deliver(peerId, key, encoded);
          sent += 1;
        }
        return sent;
      },
    };
    transports.set(peerId, t);
    return t;
  }

  return {
    log,
    createTransport,
    setIntercept(fn) {
      intercept = fn;
    },
    sentTo(peerId) {
      return log.filter((e) => e.toPeerId === peerId).map((e) => e.packet);
    },
    sentFrom(peerId) {
      return log.filter((e) => e.fromPeerId === peerId).map((e) => e.packet);
    },
    clearLog() {
      log.length = 0;
    },
    inject(fromPeerId, toPeerId, packet) {
      const fn = routes.get(toPeerId);
      if (!fn) return false;
      const parsed = deserializeWirePacket(serializeWirePacket(packet));
      assert.equal(parsed.ok, true);
      fn({ ...parsed.packet, fromPeerId });
      return true;
    },
    injectRaw(fromPeerId, toPeerId, rawPacket) {
      const fn = routes.get(toPeerId);
      if (!fn) return false;
      fn(rawPacket);
      return true;
    },
    dropPeer(peerId) {
      dropped.add(peerId);
      const t = transports.get(peerId);
      if (t) t.notifySessionPhase('RECONNECTING', 'reconnecting');
    },
    reconnectPeer(peerId) {
      dropped.delete(peerId);
      const fn = reconnectListeners.get(peerId);
      if (fn) fn();
    },
  };
}

function createFaultableRegionStore(worldId) {
  const backing = new RegionDeltaStore({ worldId, nowMs: () => 50000 });
  const stats = {
    mode: 'accept', // 'accept' | 'prepare_reject' | 'prepare_throw' | 'commit_reject' | 'commit_throw' | 'commit_null' | 'commit_promise'
    prepareCalls: 0,
    commitCalls: 0,
    cancelCalls: 0,
    rejectReason: 'external_store_denied',
  };
  const store = {
    synchronous: true,
    atomic: true,
    prepareOperation(regionKey, operation) {
      stats.prepareCalls += 1;
      if (stats.mode === 'prepare_reject') {
        return { ok: false, reason: stats.rejectReason };
      }
      if (stats.mode === 'prepare_throw') {
        throw new Error('injected_prepare_throw');
      }
      if (stats.mode === 'accept') {
        const handle = backing.prepareOperation(regionKey, operation);
        if (!handle.ok) return handle;
        return {
          ok: true,
          commit: () => {
            stats.commitCalls += 1;
            return handle.commit();
          },
          cancel: () => {
            stats.cancelCalls += 1;
            return handle.cancel();
          },
        };
      }
      return {
        ok: true,
        commit: () => {
          stats.commitCalls += 1;
          if (stats.mode === 'commit_reject') return { ok: false, reason: stats.rejectReason };
          if (stats.mode === 'commit_throw') throw new Error('injected_commit_throw');
          if (stats.mode === 'commit_null') return null;
          if (stats.mode === 'commit_promise') return Promise.resolve({ ok: true });
          return { ok: false, reason: stats.rejectReason };
        },
        cancel: () => {
          stats.cancelCalls += 1;
          return { ok: true, cancelled: true };
        },
      };
    },
  };
  return { store, backing, stats };
}

function makeQuestDef(questId = 'q_lantern_recovery', itemId = 'ember_lantern', goldGp = 25) {
  return {
    id: questId,
    title: 'Recover the Ember Lantern',
    objectives: [{ id: 'obj_pick', type: 'pickup', targetId: itemId, requiredCount: 1 }],
    rewards: {
      goldGp,
      items: [{ id: 'guild_token', quantity: 2 }],
    },
  };
}

function buildDomainBundle(worldId, tag, { includeRewardGrant = false, defaultMaxSlots = 12, quests = undefined } = {}) {
  const bus = new EventBus({ sessionId: `sess_${tag}` });
  const events = [];
  bus.subscribeAll((ev) => events.push(ev), `observer_${tag}`);
  const economyLedger = new EconomyLedger({ sessionId: `sess_${tag}`, eventBus: bus });
  const inventoryService = new InventoryService({
    sessionId: `sess_${tag}`,
    eventBus: bus,
    defaultMaxSlots,
  });
  const transactionCoordinator = new TransactionCoordinator({
    economyLedger,
    inventoryService,
    eventBus: bus,
    sessionId: `sess_${tag}`,
  });
  let claimBoxService = null;
  let rewardGrantService = null;
  if (includeRewardGrant) {
    const fixedClock = () => '2026-01-01T00:00:00.000Z';
    claimBoxService = new ClaimBoxService({ nowUtcFn: fixedClock });
    rewardGrantService = new RewardGrantService({
      defaultWorldId: worldId,
      eventBus: bus,
      inventoryService,
      claimBoxService,
      nowUtcFn: fixedClock,
    });
  }
  const questService = new QuestService({
    sessionId: `sess_${tag}`,
    worldId,
    eventBus: bus,
    autoSubscribeEvents: false,
    ...(Array.isArray(quests) ? { quests } : {}),
    ...(rewardGrantService ? { rewardGrantService, claimBoxService, inventoryService } : {}),
  });
  return {
    bus,
    events,
    economyLedger,
    inventoryService,
    transactionCoordinator,
    questService,
    claimBoxService,
    rewardGrantService,
  };
}

function captureHostSnapshot(session, regionKey, actorIds = []) {
  const token = formatRegionKey(regionKey, session.worldDescriptor.worldId);
  const bucket = session.regionSubscriptionManager._regions.get(token) || null;
  const balances = {};
  const inventories = {};
  for (const aId of actorIds) {
    balances[aId] = session.economyLedger.hasAccount(aId)
      ? session.economyLedger.getBalanceCp(aId)
      : null;
    inventories[aId] = session.inventoryService.hasActor(aId)
      ? structuredClone(session.inventoryService.getInventory(aId))
      : null;
  }
  return {
    serverRevision: session.serverRevision,
    frameSeq: session.lastFrameSeq,
    domainEventSeq: session._domainEventSeq,
    deltaLogLen: session._revisionDeltaLog.length,
    acked: { ...session._ackedCommandSeqByPeer },
    ecoRev: session.economyLedger.getRevision(),
    ecoReceipts: Array.from(session.economyLedger._receipts.keys()).sort(),
    invRev: session.inventoryService.getRevision(),
    invReceipts: Array.from(session.inventoryService._receipts.keys()).sort(),
    txReceipts: Array.from(session.transactionCoordinator._tradeReceipts.keys()).sort(),
    questRev: session.questService.getRevision(),
    questCmdReceipts: Array.from(session.questService._commandReceipts.keys()).sort(),
    questSerialized: session.questService.serialize(),
    regionOpCounter: session.regionSubscriptionManager._opCounter,
    regionRev: bucket ? bucket.revision : 0,
    regionHash: bucket ? bucket.stateHash : null,
    regionPendingLen: bucket ? bucket.pendingOps.length : 0,
    loot: structuredClone(Array.from(session._worldLootDrops.entries())),
    balances,
    inventories,
  };
}

function makeFakeAtomicWorld({ initialScene = { slots: [], active: null } } = {}) {
  const heldLeases = new Map();
  const releases = [];
  const receivedScenes = [];
  let scene = initialScene;
  return {
    disposed: false,
    heldLeases,
    releases,
    receivedScenes,
    setScene(next) {
      scene = next;
    },
    acquireLease(actorId, portId = 'seat_1') {
      heldLeases.set(actorId, portId);
    },
    hasLease(actorId) {
      return heldLeases.has(actorId);
    },
    release(actorId, reason = 'disconnect') {
      releases.push({ actorId, reason });
      return heldLeases.delete(actorId);
    },
    interrupt() {},
    publicScene() {
      return scene;
    },
    receiveScene(next) {
      receivedScenes.push(next);
    },
  };
}

test('module export surface stays minimal and zero direct recordOperation calls remain', () => {
  const exportKeys = Object.keys(HostSessionModule).sort();
  assert.deepEqual(exportKeys, ['HostAuthoritativeSession', 'default']);

  const src = fs.readFileSync(
    path.join(REPO_ROOT, 'src/network/HostAuthoritativeSession.js'),
    'utf8'
  );
  assert.equal(src.includes('.recordOperation('), false, 'all region writes must route via runRegionAction');
  assert.equal(src.includes('runRegionAction'), true);
  assert.equal(src.includes('createRoomAdmission'), true);
  assert.equal(src.includes('new RoomPorts(this, options.getAtomicWorld, this._admission)'), true);
});

test('reference exemplar: rejected pickup and quest turn-in stay invisible across disconnect/rejoin, then valid retry settles once', async (t) => {
  const ids = makeIds('exemplar');
  const hub = createMemoryTransportHub();
  const region = { worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'market_square' };
  const fault = createFaultableRegionStore(ids.worldId);
  const hostDomain = buildDomainBundle(ids.worldId, 'ex_host');

  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
    regionDeltaStore: fault.store,
    economyLedger: hostDomain.economyLedger,
    inventoryService: hostDomain.inventoryService,
    transactionCoordinator: hostDomain.transactionCoordinator,
    questService: hostDomain.questService,
    quests: [makeQuestDef()],
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    worldDescriptor: { worldId: ids.worldId },
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
  });

  await host.joinRoom(ids.roomId, { role: 'host', regionId: 'market_square', initialGoldGp: 100 });
  await guest.joinRoom(ids.roomId, {
    role: 'client',
    hostPeerId: ids.hostPeerId,
    regionId: 'market_square',
    initialGoldGp: 50,
  });
  await flush();

  const acceptRes = await guest.submitCommand('quest/accept', { questId: 'q_lantern_recovery' });
  assert.equal(acceptRes.ok, true);
  const spawnRes = await host.submitCommand('world/spawn_loot', {
    dropId: 'drop_lantern_1',
    itemId: 'ember_lantern',
    quantity: 1,
    regionId: 'market_square',
  });
  assert.equal(spawnRes.ok, true);
  await waitFor(() => guest.serverRevision >= host.serverRevision, 2000, 'guest synced spawn');

  const hostFrames = [];
  host.onSyncFrame((f) => hostFrames.push(f));
  hostDomain.events.length = 0;
  hub.clearLog();

  // Inject commit rejection on pickup.
  const beforePickup = captureHostSnapshot(host, region, [ids.hostActorId, ids.guestActorId]);
  fault.stats.mode = 'commit_reject';
  const failedPickup = await guest.submitCommand(
    'world/pickup_loot',
    { dropId: 'drop_lantern_1' },
    { commandId: 'cmd_pickup_fail_1' }
  );
  assert.equal(failedPickup.ok, false);
  assert.equal(failedPickup.code, 'BLOCKED');
  assert.equal(failedPickup.committedRevision, beforePickup.serverRevision);
  assert.deepEqual(failedPickup.events, []);
  await flush();

  const afterFailedPickup = captureHostSnapshot(host, region, [ids.hostActorId, ids.guestActorId]);
  // Command sequence advanced, while serverRevision, frameSeq, domainEventSeq, domain revisions, and region stayed untouched.
  assert.equal(afterFailedPickup.acked[ids.guestPeerId], (beforePickup.acked[ids.guestPeerId] || 0) + 1);
  assert.deepEqual(
    { ...afterFailedPickup, acked: null },
    { ...beforePickup, acked: null },
    'rejected pickup must leave zero domain, drop, quest, or region delta leakage'
  );
  assert.equal(hostFrames.length, 0);
  assert.equal(hostDomain.events.length, 0);
  assert.equal(
    hub.sentTo(ids.guestPeerId).some((p) => p.wireType === WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME),
    false
  );
  assert.deepEqual(host.regionSubscriptionManager.flushPendingPatches(), []);

  // Guest disconnects and reconnects: must see zero fake ownership or inventory item.
  hub.dropPeer(ids.guestPeerId);
  host._handleClientLeaveOrDropOnHost(ids.guestPeerId, true);
  hub.reconnectPeer(ids.guestPeerId);
  await waitFor(() => guest.transport.state === 'CONNECTED', 2000, 'guest rejoin after failed pickup');
  await flush();
  assert.equal(guest.inventoryService.getInventory(ids.guestActorId).length, 0);
  assert.equal(guest._worldLootDrops.get('drop_lantern_1').claimedByActorId, null);

  // Store recovers. Replaying the SAME failed commandId must return the cached failure receipt, never turn into a new success.
  fault.stats.mode = 'accept';
  const cachedFail = await host._adjudicateEnvelopeOnHost(
    createNetworkCommandEnvelope({
      commandId: 'cmd_pickup_fail_1',
      clientId: ids.guestPeerId,
      actorId: ids.guestActorId,
      roomId: ids.roomId,
      clientSeq: afterFailedPickup.acked[ids.guestPeerId],
      expectedRevision: beforePickup.serverRevision,
      issuedAtMs: Date.now(),
      type: 'world/pickup_loot',
      payload: { dropId: 'drop_lantern_1' },
    })
  );
  assert.equal(cachedFail.result.ok, false);
  assert.equal(cachedFail.result.code, 'BLOCKED');
  assert.equal(cachedFail.baseFrame, null);
  assert.equal(host.inventoryService.getInventory(ids.guestActorId).length, 0);

  // Legitimate retry with new commandId succeeds once and advances quest objective.
  const okPickup = await guest.submitCommand(
    'world/pickup_loot',
    { dropId: 'drop_lantern_1' },
    { commandId: 'cmd_pickup_ok_2' }
  );
  assert.equal(okPickup.ok, true);
  await waitFor(() => guest.serverRevision >= host.serverRevision, 2000, 'guest synced pickup');
  assert.equal(host.inventoryService.getInventory(ids.guestActorId).length, 1);
  assert.equal(guest.inventoryService.getInventory(ids.guestActorId).length, 1);
  assert.equal(host._worldLootDrops.get('drop_lantern_1').claimedByActorId, ids.guestActorId);
  assert.equal(host.questService.getQuestState('q_lantern_recovery').status, 'READY_TO_TURN_IN');

  // Now reject quest turn-in at commit: quest state, gold, guild_token, receipts, and EventBus must all roll back.
  hostFrames.length = 0;
  hostDomain.events.length = 0;
  const beforeTurnIn = captureHostSnapshot(host, region, [ids.hostActorId, ids.guestActorId]);
  fault.stats.mode = 'commit_reject';
  const failedTurnIn = await guest.submitCommand(
    'quest/turn_in',
    { questId: 'q_lantern_recovery' },
    { commandId: 'cmd_turnin_fail_1' }
  );
  assert.equal(failedTurnIn.ok, false);
  assert.equal(failedTurnIn.code, 'BLOCKED');
  assert.equal(failedTurnIn.committedRevision, beforeTurnIn.serverRevision);
  assert.deepEqual(failedTurnIn.events, []);
  await flush();

  const afterFailedTurnIn = captureHostSnapshot(host, region, [ids.hostActorId, ids.guestActorId]);
  assert.equal(afterFailedTurnIn.acked[ids.guestPeerId], beforeTurnIn.acked[ids.guestPeerId] + 1);
  assert.deepEqual({ ...afterFailedTurnIn, acked: null }, { ...beforeTurnIn, acked: null });
  assert.equal(hostFrames.length, 0);
  assert.equal(hostDomain.events.length, 0);

  // Guest drops and rejoins: must NOT see fake gold or reward tokens.
  hub.dropPeer(ids.guestPeerId);
  host._handleClientLeaveOrDropOnHost(ids.guestPeerId, true);
  hub.reconnectPeer(ids.guestPeerId);
  await waitFor(() => guest.transport.state === 'CONNECTED', 2000, 'guest rejoin after failed turn-in');
  await flush();
  assert.equal(guest.economyLedger.getBalanceCp(ids.guestActorId), 5000);
  assert.equal(
    guest.inventoryService.getInventory(ids.guestActorId).some((i) => i.id === 'guild_token'),
    false
  );
  assert.equal(guest.questService.getQuestState('q_lantern_recovery').status, 'READY_TO_TURN_IN');

  // Store recovers; valid retry settles exactly once (50 + 25 = 75 gp, 2 guild_token).
  fault.stats.mode = 'accept';
  const okTurnIn = await guest.submitCommand(
    'quest/turn_in',
    { questId: 'q_lantern_recovery' },
    { commandId: 'cmd_turnin_ok_2' }
  );
  assert.equal(okTurnIn.ok, true);
  await waitFor(() => guest.serverRevision >= host.serverRevision, 2000, 'guest synced turn-in');
  assert.equal(host.economyLedger.getBalanceCp(ids.guestActorId), 7500);
  assert.equal(guest.economyLedger.getBalanceCp(ids.guestActorId), 7500);
  assert.equal(
    host.inventoryService.getInventory(ids.guestActorId).find((i) => i.id === 'guild_token')?.quantity,
    2
  );
  assert.equal(host.questService.getQuestState('q_lantern_recovery').status, 'COMPLETED');

  // Replaying cmd_turnin_ok_2 returns idempotentReplay and does not double-grant.
  const replayTurnIn = await guest.submitCommand(
    'quest/turn_in',
    { questId: 'q_lantern_recovery' },
    { commandId: 'cmd_turnin_ok_2' }
  );
  assert.equal(replayTurnIn.ok, true);
  assert.equal(replayTurnIn.idempotentReplay, true);
  assert.equal(host.economyLedger.getBalanceCp(ids.guestActorId), 7500);
});

test('all public region-mutating commands roll back cleanly across prepare/commit/throw/null/promise failures', async (t) => {
  const ids = makeIds('all_cmds');
  const hub = createMemoryTransportHub();
  const region = { worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'bazaar_01' };
  const fault = createFaultableRegionStore(ids.worldId);
  const hostDomain = buildDomainBundle(ids.worldId, 'all_host');

  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
    regionDeltaStore: fault.store,
    economyLedger: hostDomain.economyLedger,
    inventoryService: hostDomain.inventoryService,
    transactionCoordinator: hostDomain.transactionCoordinator,
    questService: hostDomain.questService,
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    worldDescriptor: { worldId: ids.worldId },
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
  });

  await host.joinRoom(ids.roomId, { role: 'host', regionId: 'bazaar_01', initialGoldGp: 100 });
  await guest.joinRoom(ids.roomId, {
    role: 'client',
    hostPeerId: ids.hostPeerId,
    regionId: 'bazaar_01',
    initialGoldGp: 80,
  });
  await flush();

  const actors = [ids.hostActorId, ids.guestActorId, 'merchant_bazaar_1', 'seller_temp_1'];
  const modes = ['prepare_reject', 'prepare_throw', 'commit_reject', 'commit_throw', 'commit_null', 'commit_promise'];

  // 1. world/spawn_loot rollback
  for (let i = 0; i < modes.length; i += 1) {
    const before = captureHostSnapshot(host, region, actors);
    hostDomain.events.length = 0;
    fault.stats.mode = modes[i];
    const res = await host.submitCommand('world/spawn_loot', {
      dropId: `drop_fail_${i}`,
      itemId: 'iron_ore',
      quantity: 3,
      regionId: 'bazaar_01',
    });
    assert.equal(res.ok, false, `spawn_loot must fail for mode=${modes[i]}`);
    assert.equal(res.code, 'BLOCKED');
    assert.equal(host._worldLootDrops.has(`drop_fail_${i}`), false);
    const after = captureHostSnapshot(host, region, actors);
    assert.deepEqual({ ...after, acked: null }, { ...before, acked: null });
    assert.equal(hostDomain.events.length, 0);
  }

  // 2. economy/seed_merchant rollback (new merchant account and inventory container must not remain)
  {
    const before = captureHostSnapshot(host, region, actors);
    hostDomain.events.length = 0;
    fault.stats.mode = 'commit_reject';
    const res = await host.submitCommand('economy/seed_merchant', {
      merchantId: 'merchant_bazaar_1',
      initialGoldGp: 500,
      items: [{ id: 'rope_coil', quantity: 5 }],
    });
    assert.equal(res.ok, false);
    assert.equal(res.code, 'BLOCKED');
    assert.equal(host.economyLedger.hasAccount('merchant_bazaar_1'), false);
    assert.equal(host.inventoryService.hasActor('merchant_bazaar_1'), false);
    const after = captureHostSnapshot(host, region, actors);
    assert.deepEqual({ ...after, acked: null }, { ...before, acked: null });
    assert.equal(hostDomain.events.length, 0);
  }

  // Seed merchant legitimately, then verify failed trade (including temp seller account) rolls back
  fault.stats.mode = 'accept';
  const seedOk = await host.submitCommand('economy/seed_merchant', {
    merchantId: 'merchant_bazaar_1',
    initialGoldGp: 500,
    items: [{ id: 'rope_coil', quantity: 5 }],
  });
  assert.equal(seedOk.ok, true);

  {
    const before = captureHostSnapshot(host, region, actors);
    hostDomain.events.length = 0;
    fault.stats.mode = 'commit_throw';
    const res = await guest.submitCommand(
      'economy/trade',
      {
        buyerId: ids.guestActorId,
        sellerId: 'merchant_bazaar_1',
        items: [{ id: 'rope_coil', quantity: 2 }],
        totalCostGp: 20,
      },
      { commandId: 'cmd_trade_fail_1' }
    );
    assert.equal(res.ok, false);
    assert.equal(res.code, 'BLOCKED');
    assert.equal(host.economyLedger.getBalanceCp(ids.guestActorId), 8000);
    assert.equal(host.economyLedger.getBalanceCp('merchant_bazaar_1'), 50000);
    const after = captureHostSnapshot(host, region, actors);
    assert.deepEqual({ ...after, acked: null }, { ...before, acked: null });
    assert.equal(hostDomain.events.length, 0);
  }

  // Failed trade with brand-new seller account rolls back temp account creation
  host.inventoryService.ensureActor('seller_temp_1', [{ id: 'chalk', quantity: 1 }]);
  {
    const before = captureHostSnapshot(host, region, actors);
    fault.stats.mode = 'prepare_reject';
    const res = await guest.submitCommand('economy/trade', {
      buyerId: ids.guestActorId,
      sellerId: 'seller_temp_1',
      items: [{ id: 'chalk', quantity: 1 }],
      totalCostGp: 5,
    });
    assert.equal(res.ok, false);
    assert.equal(host.economyLedger.hasAccount('seller_temp_1'), false);
    const after = captureHostSnapshot(host, region, actors);
    assert.deepEqual({ ...after, acked: null }, { ...before, acked: null });
  }

  // 3. world/region_op rollback
  {
    const before = captureHostSnapshot(host, region, actors);
    fault.stats.mode = 'commit_reject';
    const res = await host.submitCommand('world/region_op', {
      regionKey: region,
      kind: 'crop.harvested',
      entityId: 'wheat_01',
      payload: { count: 4 },
    });
    assert.equal(res.ok, false);
    assert.equal(res.code, 'BLOCKED');
    const after = captureHostSnapshot(host, region, actors);
    assert.deepEqual({ ...after, acked: null }, { ...before, acked: null });
  }

  // 4. Legitimate trade succeeds once even when EventBus & onSyncFrame listeners throw post-commit
  fault.stats.mode = 'accept';
  let busThrowCount = 0;
  let frameThrowCount = 0;
  const unsubBus = hostDomain.bus.subscribeAll(() => {
    busThrowCount += 1;
    throw new Error('post_commit_bus_boom');
  }, 'throwing_bus_obs');
  const unsubFrame = host.onSyncFrame(() => {
    frameThrowCount += 1;
    throw new Error('post_commit_frame_boom');
  });
  const tradeOk = await guest.submitCommand(
    'economy/trade',
    {
      buyerId: ids.guestActorId,
      sellerId: 'merchant_bazaar_1',
      items: [{ id: 'rope_coil', quantity: 2 }],
      totalCostGp: 20,
    },
    { commandId: 'cmd_trade_ok_1' }
  );
  unsubBus();
  unsubFrame();
  assert.equal(tradeOk.ok, true);
  assert.equal(host.economyLedger.getBalanceCp(ids.guestActorId), 6000);
  assert.equal(host.economyLedger.getBalanceCp('merchant_bazaar_1'), 52000);
  assert.ok(busThrowCount >= 1);
  assert.ok(frameThrowCount >= 1);
  assert.ok(fault.backing.getRegionSnapshot(region).revision >= 2);
});

test('secret encounters stay host-local via skipRegion and explicit reveal rolls back revealed/publicData on rejection', async (t) => {
  const ids = makeIds('secrets');
  const hub = createMemoryTransportHub();
  const region = { worldId: ids.worldId, domainId: 2, floorId: -1, regionId: 'crypt_01' };
  const fault = createFaultableRegionStore(ids.worldId);

  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
    regionDeltaStore: fault.store,
  });
  const subscriber = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    worldDescriptor: { worldId: ids.worldId },
  });
  const outsider = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.peer2Id),
    localPeerId: ids.peer2Id,
    localActorId: ids.actor2Id,
    worldDescriptor: { worldId: ids.worldId },
  });
  t.after(async () => {
    await outsider.dispose();
    await subscriber.dispose();
    await host.dispose();
  });

  await host.joinRoom(ids.roomId, { role: 'host', regionId: 'crypt_01', domainId: 2, floorId: -1 });
  await subscriber.joinRoom(ids.roomId, {
    role: 'client',
    hostPeerId: ids.hostPeerId,
    regionId: 'crypt_01',
    domainId: 2,
    floorId: -1,
  });
  await outsider.joinRoom(ids.roomId, {
    role: 'client',
    hostPeerId: ids.hostPeerId,
    regionId: 'sunlit_gate',
    domainId: 0,
    floorId: 0,
  });
  await flush();
  hub.clearLog();

  // Registering a secret encounter uses skipRegion: true -> 0 prepare/commit calls, revealed stays false, zero wire bytes.
  const prepBefore = fault.stats.prepareCalls;
  const revBefore = host.serverRevision;
  const encId = host.registerSecretEncounter(region, 'enc_hidden_shrine', {
    trapSecret: 'TRAP_CODE_42',
    hiddenFortune: { roll: 0.99 },
  });
  assert.equal(encId, 'enc_hidden_shrine');
  assert.equal(fault.stats.prepareCalls, prepBefore);
  assert.equal(host.serverRevision, revBefore);
  const rec = host._secretEncountersById.get('enc_hidden_shrine');
  assert.equal(rec.revealed, false);
  assert.equal(rec.publicData, null);
  assert.equal(hub.log.length, 0);

  // Explicit reveal rejected by external store -> restores revealed=false and publicData=null (and removes brand-new entry).
  fault.stats.mode = 'commit_reject';
  const failedRevealExisting = host.revealSecretEncounter(region, 'enc_hidden_shrine', {
    shrineName: 'Ashen Altar',
    hiddenFortune: { leak: 1 },
  });
  assert.equal(failedRevealExisting, null);
  assert.equal(rec.revealed, false);
  assert.equal(rec.publicData, null);
  assert.equal(host.serverRevision, revBefore);
  assert.equal(hub.log.length, 0);

  const failedRevealNew = host.revealSecretEncounter(region, 'enc_brand_new', {
    shrineName: 'Unseen Vault',
  });
  assert.equal(failedRevealNew, null);
  assert.equal(host._secretEncountersById.has('enc_brand_new'), false);
  assert.equal(host.serverRevision, revBefore);

  // Store rejects direct recordRegionOperation with getter payload without executing getter.
  let getterHits = 0;
  const badSpec = {};
  Object.defineProperty(badSpec, 'kind', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'crop.harvested';
    },
  });
  assert.equal(host.recordRegionOperation(region, badSpec), null);
  assert.equal(getterHits, 0);

  // Store recovers -> explicit reveal commits and broadcasts only to subscriber (stripping hiddenFortune).
  fault.stats.mode = 'accept';
  const okReveal = host.revealSecretEncounter(region, 'enc_hidden_shrine', {
    shrineName: 'Ashen Altar',
    hiddenFortune: { leak: 1 },
  });
  assert.ok(okReveal);
  assert.equal(okReveal.kind, 'encounter.revealed');
  assert.equal(rec.revealed, true);
  assert.deepEqual(rec.publicData, { shrineName: 'Ashen Altar' });
  await flush();

  const subWire = JSON.stringify(hub.sentTo(ids.guestPeerId));
  const outWire = JSON.stringify(hub.sentTo(ids.peer2Id));
  assert.equal(subWire.includes('Ashen Altar'), true);
  assert.equal(subWire.includes('TRAP_CODE_42'), false);
  assert.equal(subWire.includes('leak'), false);
  assert.equal(outWire.includes('Ashen Altar'), false);
});

test('resent receipts never double-charge and command/sequence/peer conflicts are rejected', async (t) => {
  const ids = makeIds('replay');
  const hub = createMemoryTransportHub();
  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
  });
  const guestPassport = {
    version: 1,
    passportId: ids.guestPassportId,
    profileId: ids.guestProfileId,
    revision: 1,
    lastCommittedReceiptSeq: 0,
    identity: { name: 'Guest', raceId: 'human', appearance: {} },
    progression: { level: 3, experience: 100, learnedSkillIds: [] },
    possessions: { inventory: [], equippedBySlot: {}, companions: [], walletCp: 0 },
  };
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    profileId: ids.guestProfileId,
    passportId: ids.guestPassportId,
    passport: guestPassport,
    worldDescriptor: { worldId: ids.worldId },
  });
  const peer2 = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.peer2Id),
    localPeerId: ids.peer2Id,
    localActorId: ids.actor2Id,
    worldDescriptor: { worldId: ids.worldId },
  });
  t.after(async () => {
    await peer2.dispose();
    await guest.dispose();
    await host.dispose();
  });

  await host.joinRoom(ids.roomId, { role: 'host', regionId: 'hub_grand_freeport', initialGoldGp: 200 });
  await guest.joinRoom(ids.roomId, {
    role: 'client',
    hostPeerId: ids.hostPeerId,
    regionId: 'hub_grand_freeport',
    initialGoldGp: 100,
    passport: guestPassport,
  });
  await peer2.joinRoom(ids.roomId, {
    role: 'client',
    hostPeerId: ids.hostPeerId,
    regionId: 'hub_grand_freeport',
    initialGoldGp: 100,
  });
  await flush();

  const seed = await host.submitCommand('economy/seed_merchant', {
    merchantId: 'merchant_inn',
    initialGoldGp: 300,
    items: [{ id: 'bread_loaf', quantity: 10 }],
  });
  assert.equal(seed.ok, true);

  const buyPayload = {
    buyerId: ids.guestActorId,
    sellerId: 'merchant_inn',
    items: [{ id: 'bread_loaf', quantity: 2 }],
    totalCostGp: 15,
  };
  const buy1 = await guest.submitCommand('economy/trade', buyPayload, { commandId: 'cmd_buy_bread_1' });
  assert.equal(buy1.ok, true);
  const revAfterBuy = host.serverRevision;
  const seqAfterBuy = host._ackedCommandSeqByPeer[ids.guestPeerId];
  assert.equal(host.economyLedger.getBalanceCp(ids.guestActorId), 8500);
  assert.equal(host.economyLedger.getBalanceCp('merchant_inn'), 31500);

  // Exact duplicate replay (even across new submitCommand invocation) returns idempotentReplay with zero debit.
  const buyReplay = await guest.submitCommand('economy/trade', buyPayload, { commandId: 'cmd_buy_bread_1' });
  assert.equal(buyReplay.ok, true);
  assert.equal(buyReplay.idempotentReplay, true);
  assert.equal(host.serverRevision, revAfterBuy);
  assert.equal(host.economyLedger.getBalanceCp(ids.guestActorId), 8500);

  // Same commandId with different payload -> rejected conflict, zero debit.
  const buyConflict = await guest.submitCommand(
    'economy/trade',
    { ...buyPayload, totalCostGp: 50 },
    { commandId: 'cmd_buy_bread_1' }
  );
  assert.equal(buyConflict.ok, false);
  assert.equal(buyConflict.code, 'INVALID_COMMAND');
  assert.equal(host.economyLedger.getBalanceCp(ids.guestActorId), 8500);

  // Cross-peer commandId reuse -> rejected UNAUTHORIZED_ACTOR.
  const crossPeer = await peer2.submitCommand(
    'economy/trade',
    buyPayload,
    { commandId: 'cmd_buy_bread_1' }
  );
  assert.equal(crossPeer.ok, false);
  assert.equal(crossPeer.code, 'UNAUTHORIZED_ACTOR');
  assert.equal(host.economyLedger.getBalanceCp(ids.guestActorId), 8500);

  // Sequence reuse with different commandId -> rejected INVALID_COMMAND.
  const seqConflict = await host._adjudicateEnvelopeOnHost(
    createNetworkCommandEnvelope({
      commandId: 'cmd_seq_hijack',
      clientId: ids.guestPeerId,
      actorId: ids.guestActorId,
      roomId: ids.roomId,
      clientSeq: seqAfterBuy,
      expectedRevision: revAfterBuy,
      issuedAtMs: Date.now(),
      type: 'economy/trade',
      payload: buyPayload,
    })
  );
  assert.equal(seqConflict.result.ok, false);
  assert.equal(seqConflict.result.code, 'INVALID_COMMAND');
  assert.equal(host.economyLedger.getBalanceCp(ids.guestActorId), 8500);

  // Re-sending the exact raw wire COMMAND_SUBMIT packet returns cached replay without re-charging.
  const rawResults = [];
  const prevIntercept = (pkt, toPeer) => {
    if (toPeer === ids.guestPeerId && pkt.wireType === WIRE_MESSAGE_TYPES.COMMAND_RESULT) {
      rawResults.push(pkt);
    }
  };
  hub.setIntercept(prevIntercept);
  const firstSubmit = hub
    .sentFrom(ids.guestPeerId)
    .find((p) => p.wireType === WIRE_MESSAGE_TYPES.COMMAND_SUBMIT && p.envelope.commandId === 'cmd_buy_bread_1');
  assert.ok(firstSubmit);
  hub.inject(ids.guestPeerId, ids.hostPeerId, firstSubmit);
  hub.inject(ids.guestPeerId, ids.hostPeerId, firstSubmit);
  await flush();
  assert.equal(host.economyLedger.getBalanceCp(ids.guestActorId), 8500);
  assert.equal(host.economyLedger.getBalanceCp('merchant_inn'), 31500);
  assert.ok(rawResults.some((r) => r.result.idempotentReplay === true));
  hub.setIntercept(null);

  // Duplicate TravelReceipt delivery (wire resend) applies strictly once.
  const issued = host.issueTravelReceiptForPeer(ids.guestPeerId, {
    transactionId: 'tx_bonus_1',
    progressionDelta: { experienceDelta: 250 },
  });
  assert.equal(issued.idempotentReplay, false);
  await waitFor(() => guestPassport.progression.experience === 350, 2000, 'travel receipt applied');
  hub.inject(ids.hostPeerId, ids.guestPeerId, {
    wireType: WIRE_MESSAGE_TYPES.TRAVEL_RECEIPT_ISSUED,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    receipt: issued.receipt,
  });
  hub.inject(ids.hostPeerId, ids.guestPeerId, {
    wireType: WIRE_MESSAGE_TYPES.TRAVEL_RECEIPT_ISSUED,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    receipt: issued.receipt,
  });
  await flush();
  assert.equal(guestPassport.progression.experience, 350);
  assert.equal(guest.getReceivedTravelReceipts().length, 1);
});

test('plantDevelopmentAgreement, RoomPorts anti-masking, locked mismatch rejection, explicit omission, and legacy parity', async (t) => {
  const ids = makeIds('plant_adm');
  const hub = createMemoryTransportHub();
  const hostWorld = makeFakeAtomicWorld({
    initialScene: {
      slots: [['h1', 'p1', 'apple']],
      active: null,
      plants: {
        version: 1,
        worldId: ids.worldId,
        rows: [['oak_1', 'ready']],
        development: { version: 1, digest: DIGEST_A, stages: [['oak_1', 2]] },
      },
    },
  });
  const guestWorld = makeFakeAtomicWorld();

  // 1. Offline agreement is null; RoomPorts receives _admission as 3rd constructor argument.
  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
    plantDevelopment: { version: 1, digest: DIGEST_A },
    getAtomicWorld: () => hostWorld,
  });
  assert.equal(host._ports._explicitAdmission, host._admission);
  assert.equal(host.plantDevelopmentAgreement(), null);

  const matchingGuest = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    worldDescriptor: { worldId: ids.worldId },
    plantDevelopment: { version: 1, digest: DIGEST_A },
    getAtomicWorld: () => guestWorld,
  });
  const mismatchedGuest = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.peer2Id),
    localPeerId: ids.peer2Id,
    localActorId: ids.actor2Id,
    worldDescriptor: { worldId: ids.worldId },
    plantDevelopment: { version: 1, digest: DIGEST_B },
  });
  const callerExplicitCaps = Object.freeze({
    wireVersion: 1,
    supportedFeatureIds: Object.freeze(['region_delta_v1']),
  });
  const explicitOmitGuest = new HostAuthoritativeSession({
    transport: hub.createTransport('peer_omit_0001'),
    localPeerId: 'peer_omit_0001',
    localActorId: 'actor_omit_0001',
    worldDescriptor: { worldId: ids.worldId },
    plantDevelopment: { version: 1, digest: DIGEST_A },
    protocolCapabilities: callerExplicitCaps,
  });
  t.after(async () => {
    for (const s of [explicitOmitGuest, mismatchedGuest, matchingGuest, host]) {
      await s.dispose();
    }
  });

  // Explicit caller supportedFeatureIds omitting plant_dev is preserved (not injected or mutated).
  assert.deepEqual(explicitOmitGuest.protocolCapabilities.supportedFeatureIds, ['region_delta_v1']);
  assert.equal(Object.isFrozen(callerExplicitCaps.supportedFeatureIds), true);

  // Open host locked with plantDevelopment -> frozen 5-key agreement, epoch matches _effects.epoch.
  await host.joinRoom(ids.roomId, { role: 'host', regionId: 'grove_01', locked: true });
  const hostAgr = host.plantDevelopmentAgreement();
  assert.ok(hostAgr);
  assert.equal(Object.isFrozen(hostAgr), true);
  assert.deepEqual(Object.keys(hostAgr).sort(), ['digest', 'epoch', 'roomId', 'version', 'worldId']);
  assert.equal(hostAgr.epoch, host._effects.epoch);
  assert.equal(hostAgr.version, 1);
  assert.equal(hostAgr.digest, DIGEST_A);
  // WorldDescriptor never contains plant_dev tokens.
  assert.equal(JSON.stringify(host.worldDescriptor).includes('plant_dev'), false);

  // Matching guest joins and obtains identical 5-key frozen agreement.
  await matchingGuest.joinRoom(ids.roomId, {
    role: 'client',
    hostPeerId: ids.hostPeerId,
    regionId: 'grove_01',
  });
  await flush();
  assert.deepEqual(matchingGuest.plantDevelopmentAgreement(), hostAgr);
  assert.equal(Object.isFrozen(matchingGuest.plantDevelopmentAgreement()), true);
  assert.equal(guestWorld.receivedScenes.length >= 1, true);
  assert.equal(guestWorld.receivedScenes.at(-1).plants.development.digest, DIGEST_A);

  // Mismatched guest (same version, different digest) is rejected by locked room with zero leaked peer/state.
  const revBeforeReject = host.serverRevision;
  await assert.rejects(
    () =>
      mismatchedGuest.joinRoom(ids.roomId, {
        role: 'client',
        hostPeerId: ids.hostPeerId,
        regionId: 'grove_01',
        joinTimeoutMs: 1500,
      }),
    /digest_mismatch|incompatible|POLICY_VIOLATION/i
  );
  assert.equal(host._peersById.has(ids.peer2Id), false);
  assert.equal(host.serverRevision, revBeforeReject);
  assert.equal(mismatchedGuest.plantDevelopmentAgreement(), null);
  assert.notEqual(mismatchedGuest.transport.state, 'CONNECTED');

  // Guest with explicit capability list omitting plant_dev is also rejected by locked room.
  await assert.rejects(
    () =>
      explicitOmitGuest.joinRoom(ids.roomId, {
        role: 'client',
        hostPeerId: ids.hostPeerId,
        regionId: 'grove_01',
        joinTimeoutMs: 1500,
      }),
    /missing_dependency|incompatible|POLICY_VIOLATION/i
  );

  // Anti-masking: host scene with drifted plants.development fails closed to empty scene on host RoomPorts.scene.
  hostWorld.setScene({
    slots: [['h1', 'p1', 'apple']],
    active: null,
    plants: {
      version: 1,
      worldId: ids.worldId,
      rows: [['oak_1', 'ready']],
      development: { version: 1, digest: DIGEST_B, stages: [['oak_1', 3]] },
    },
  });
  const cropped = host._ports.scene(ids.guestPeerId);
  assert.deepEqual(cropped, { slots: [], active: null });
  assert.equal(Object.hasOwn(cropped, 'plants'), false);
  assert.equal(host._ports.lastError, 'plant_development_mismatch');

  // Also test plantDevelopment: false strips stray token on outbound client packets.
  const disabledClient = new HostAuthoritativeSession({
    transport: hub.createTransport('peer_dis_0001'),
    localPeerId: 'peer_dis_0001',
    localActorId: 'actor_dis_0001',
    plantDevelopment: false,
    protocolCapabilities: { supportedFeatureIds: ['region_delta_v1', TOKEN_A1] },
  });
  t.after(() => disabledClient.dispose());
  assert.deepEqual(disabledClient.protocolCapabilities.supportedFeatureIds, ['region_delta_v1']);

  // Legacy room parity: no plantDevelopment, no getWorldSystems -> null agreement, exact original protocolCapabilities & zero epoch field.
  const legIds = makeIds('legacy_parity');
  const legHost = new HostAuthoritativeSession({
    transport: hub.createTransport(legIds.hostPeerId),
    localPeerId: legIds.hostPeerId,
    localActorId: legIds.hostActorId,
    worldDescriptor: { worldId: legIds.worldId },
  });
  const legGuest = new HostAuthoritativeSession({
    transport: hub.createTransport(legIds.guestPeerId),
    localPeerId: legIds.guestPeerId,
    localActorId: legIds.guestActorId,
    protocolCapabilities: DEFAULT_PROTOCOL_CAPABILITIES,
  });
  t.after(async () => {
    await legGuest.dispose();
    await legHost.dispose();
  });
  hub.clearLog();
  await legHost.joinRoom(legIds.roomId, { role: 'host' });
  await legGuest.joinRoom(legIds.roomId, { role: 'client', hostPeerId: legIds.hostPeerId });
  await flush();
  assert.equal(legHost.plantDevelopmentAgreement(), null);
  assert.equal(legGuest.plantDevelopmentAgreement(), null);
  const legWelcome = hub
    .sentTo(legIds.guestPeerId)
    .find((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME);
  assert.ok(legWelcome);
  assert.equal(Object.hasOwn(legWelcome, 'epoch'), false);
  assert.equal(
    legWelcome.protocolCapabilities.supportedFeatureIds.some((s) => s.startsWith('plant_dev')),
    false
  );
  assert.equal(legHost.protocolCapabilities, legHost._protocolCapabilities);
});

test('catchup vs rejoin lease semantics, worldEffects rebuild on locked room, revocation, and drift rejection', async (t) => {
  const ids = makeIds('reconnect');
  const hub = createMemoryTransportHub();
  const hostWorld = makeFakeAtomicWorld();
  const aKey = subjectKey({ worldId: ids.worldId, kind: 'actor', id: ids.hostActorId });
  const actorSub = subject({ worldId: ids.worldId, kind: 'actor', id: ids.hostActorId, tags: ['warmth'] });
  const systems = createWorldSystems({
    worldId: ids.worldId,
    authority: 'host',
    subjects: (key) => (key === aKey ? actorSub : null),
    neighbors: () => [],
    environment: (key) =>
      key === aKey
        ? { ambientC: 20, rain01: 0, shelter01: 0, wind: { x: 0, z: 0 }, heatC: 0 }
        : null,
    publicTags: ['warmth'],
  });

  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
    plantDevelopment: { version: 1, digest: DIGEST_A },
    getAtomicWorld: () => hostWorld,
    getWorldSystems: () => systems,
    visibleSubjectKeys: () => [aKey],
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    worldDescriptor: { worldId: ids.worldId },
    plantDevelopment: { version: 1, digest: DIGEST_A },
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
    systems.dispose();
  });

  await host.joinRoom(ids.roomId, { role: 'host', regionId: 'hall_01', locked: true });
  await guest.joinRoom(ids.roomId, {
    role: 'client',
    hostPeerId: ids.hostPeerId,
    regionId: 'hall_01',
  });
  await flush();
  assert.ok(guest.plantDevelopmentAgreement());

  // Guest acquires a port lease.
  hostWorld.acquireLease(ids.guestActorId, 'bench_1');
  assert.equal(hostWorld.hasLease(ids.guestActorId), true);
  assert.equal(hostWorld.releases.length, 0);

  // 1. Same-connection catchup via requestWorldEffectsRebuild (rebuildWorldEffects: true) preserves lease even on locked plant_dev room!
  assert.equal(guest.requestWorldEffectsRebuild(), true);
  await flush();
  assert.equal(hostWorld.hasLease(ids.guestActorId), true, 'same-connection catchup must NOT release lease');
  assert.equal(hostWorld.releases.length, 0);
  assert.equal(guest.transport.state, 'CONNECTED');
  assert.deepEqual(guest.plantDevelopmentAgreement(), host.plantDevelopmentAgreement());

  // 2. Unannounced rejoin while host still marks peer connected evicts stale lease.
  hub.inject(ids.guestPeerId, ids.hostPeerId, {
    wireType: WIRE_MESSAGE_TYPES.ROOM_RECONNECT_REQUEST,
    roomId: ids.roomId,
    peerId: ids.guestPeerId,
    actorId: ids.guestActorId,
    passportId: null,
    reconnectToken: guest.reconnectToken,
    epoch: host._admission.epoch,
    lastAckedServerRevision: host.serverRevision,
    protocolCapabilities: guest.protocolCapabilities,
  });
  await flush();
  assert.equal(hostWorld.hasLease(ids.guestActorId), false, 'unannounced rejoin must evict stale lease');
  assert.equal(hostWorld.releases.length, 1);

  // 3. Re-acquire lease, then announced disconnect releases lease once; strict catchup while disconnected is rejected.
  hostWorld.acquireLease(ids.guestActorId, 'bench_1');
  hub.dropPeer(ids.guestPeerId);
  assert.equal(guest.plantDevelopmentAgreement(), null, 'agreement must be null while reconnecting');
  host._handleClientLeaveOrDropOnHost(ids.guestPeerId, true);
  assert.equal(hostWorld.hasLease(ids.guestActorId), false);
  assert.equal(hostWorld.releases.length, 2);

  // Commands submitted while peer is disconnected are rejected without advancing ackedCommandSeqByPeer.
  const ackBeforeDropCmd = host._ackedCommandSeqByPeer[ids.guestPeerId] || 0;
  const whileDropped = await host._adjudicateEnvelopeOnHost(
    createNetworkCommandEnvelope({
      commandId: 'cmd_while_dropped',
      clientId: ids.guestPeerId,
      actorId: ids.guestActorId,
      roomId: ids.roomId,
      clientSeq: ackBeforeDropCmd + 1,
      expectedRevision: host.serverRevision,
      issuedAtMs: Date.now(),
      type: 'time/advance',
      payload: { seconds: 5 },
    })
  );
  assert.equal(whileDropped.result.ok, false);
  assert.equal(whileDropped.result.code, 'UNAUTHORIZED_ACTOR');
  assert.equal(host._ackedCommandSeqByPeer[ids.guestPeerId] || 0, ackBeforeDropCmd);

  // Strict catchup while disconnected fails with peer_disconnected and leaves peer disconnected.
  hub.clearLog();
  hub.inject(ids.guestPeerId, ids.hostPeerId, {
    wireType: WIRE_MESSAGE_TYPES.ROOM_RECONNECT_REQUEST,
    roomId: ids.roomId,
    peerId: ids.guestPeerId,
    actorId: ids.guestActorId,
    passportId: null,
    reconnectToken: guest.reconnectToken,
    kind: 'catchup',
    protocolCapabilities: guest.protocolCapabilities,
  });
  assert.equal(host._peersById.get(ids.guestPeerId).connected, false);
  assert.equal(host._admission.isPeerAdmitted(ids.guestPeerId), false);

  // Client rejects a drifted ROOM_RECONNECT_BUNDLE without transitioning CONNECTED or applying state.
  const clientRevBeforeDrift = guest.serverRevision;
  hub.inject(ids.hostPeerId, ids.guestPeerId, {
    wireType: WIRE_MESSAGE_TYPES.ROOM_RECONNECT_BUNDLE,
    roomId: ids.roomId,
    hostPeerId: ids.hostPeerId,
    epoch: host._admission.epoch,
    isReconnectBarrier: true,
    peerStreamSeq: 99,
    protocolCapabilities: {
      ...DEFAULT_PROTOCOL_CAPABILITIES,
      supportedFeatureIds: [...DEFAULT_PROTOCOL_CAPABILITIES.supportedFeatureIds, TOKEN_B1],
    },
    syncFrame: {
      frameSeq: 99,
      serverRevision: clientRevBeforeDrift + 5,
      worldDescriptor: host.worldDescriptor,
      peers: [],
      events: [],
    },
  });
  assert.notEqual(guest.transport.state, 'CONNECTED');
  assert.equal(guest.serverRevision, clientRevBeforeDrift);
  assert.equal(guest.plantDevelopmentAgreement(), null);

  // Valid rejoin succeeds without reviving old lease.
  hub.reconnectPeer(ids.guestPeerId);
  await waitFor(() => guest.transport.state === 'CONNECTED', 2000, 'guest valid rejoin');
  await flush();
  assert.equal(hostWorld.hasLease(ids.guestActorId), false, 'old lease must never revive on rejoin');
  assert.deepEqual(guest.plantDevelopmentAgreement(), host.plantDevelopmentAgreement());

  // 4. Revoking peer releases lease, blocks sync frames, blocks port scene, blocks commands, and rejects reconnect.
  hostWorld.acquireLease(ids.guestActorId, 'bench_2');
  const revRes = host._admission.revoke({ peerId: ids.guestPeerId });
  assert.equal(revRes.ok, true);
  assert.equal(revRes.releasedLease, true);
  assert.equal(hostWorld.hasLease(ids.guestActorId), false);
  assert.deepEqual(host._ports.scene(ids.guestPeerId), { slots: [], active: null });

  hub.clearLog();
  await host.submitCommand('time/advance', { seconds: 10 });
  await flush();
  assert.equal(
    hub.sentTo(ids.guestPeerId).some((p) => p.wireType === WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME),
    false,
    'revoked peer must receive zero sync frames'
  );

  // Duplicate ROOM_JOIN_REQUEST does not resend cached welcome to revoked peer.
  hub.clearLog();
  hub.inject(ids.guestPeerId, ids.hostPeerId, {
    wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REQUEST,
    roomId: ids.roomId,
    peerId: ids.guestPeerId,
    actorId: ids.guestActorId,
    protocolCapabilities: guest.protocolCapabilities,
  });
  await flush();
  assert.equal(
    hub.sentTo(ids.guestPeerId).some((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME),
    false
  );
  assert.equal(
    hub.sentTo(ids.guestPeerId).some((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT),
    true
  );

  // Reconnect after revocation is rejected and leaves peer disconnected.
  hub.clearLog();
  hub.inject(ids.guestPeerId, ids.hostPeerId, {
    wireType: WIRE_MESSAGE_TYPES.ROOM_RECONNECT_REQUEST,
    roomId: ids.roomId,
    peerId: ids.guestPeerId,
    actorId: ids.guestActorId,
    passportId: null,
    reconnectToken: guest.reconnectToken,
    protocolCapabilities: guest.protocolCapabilities,
  });
  await flush();
  const reconnReject = hub
    .sentTo(ids.guestPeerId)
    .find((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT);
  assert.ok(reconnReject);
  assert.equal(reconnReject.reason, 'access_revoked');
  assert.equal(host._peersById.get(ids.guestPeerId).connected, false);
});

test('same-session room switching resets epoch, agreements, revocations, loot, and leases cleanly', async (t) => {
  const idsA = makeIds('switch_a');
  const idsB = makeIds('switch_b');
  const hub = createMemoryTransportHub();
  const worldA = makeFakeAtomicWorld();
  const worldB = makeFakeAtomicWorld();

  const hostA = new HostAuthoritativeSession({
    transport: hub.createTransport(idsA.hostPeerId),
    localPeerId: idsA.hostPeerId,
    localActorId: idsA.hostActorId,
    worldDescriptor: { worldId: idsA.worldId },
    plantDevelopment: { version: 1, digest: DIGEST_A },
    getAtomicWorld: () => worldA,
  });
  const hostB = new HostAuthoritativeSession({
    transport: hub.createTransport(idsB.hostPeerId),
    localPeerId: idsB.hostPeerId,
    localActorId: idsB.hostActorId,
    worldDescriptor: { worldId: idsB.worldId },
    plantDevelopment: { version: 2, digest: DIGEST_B },
    getAtomicWorld: () => worldB,
  });
  const client = new HostAuthoritativeSession({
    transport: hub.createTransport(idsA.guestPeerId),
    localPeerId: idsA.guestPeerId,
    localActorId: idsA.guestActorId,
  });
  t.after(async () => {
    await client.dispose();
    await hostB.dispose();
    await hostA.dispose();
  });

  await hostA.joinRoom(idsA.roomId, { role: 'host', regionId: 'r_a', locked: true });
  await hostB.joinRoom(idsB.roomId, { role: 'host', regionId: 'r_b', locked: true });
  const epochA1 = hostA._admission.epoch;

  await client.joinRoom(idsA.roomId, {
    role: 'client',
    hostPeerId: idsA.hostPeerId,
    regionId: 'r_a',
    plantDevelopment: { version: 1, digest: DIGEST_A },
  });
  await flush();
  assert.equal(client.plantDevelopmentAgreement().digest, DIGEST_A);
  assert.equal(client.plantDevelopmentAgreement().roomId, idsA.roomId);
  worldA.acquireLease(idsA.guestActorId, 's1');

  // Switch client directly to room B via leaveRoom -> joinRoom.
  await client.leaveRoom('switch_to_b');
  assert.equal(client.plantDevelopmentAgreement(), null);
  assert.equal(client.roomId, null);
  await flush();
  assert.equal(worldA.hasLease(idsA.guestActorId), false, 'leaving room A releases lease on host A');

  await client.joinRoom(idsB.roomId, {
    role: 'client',
    hostPeerId: idsB.hostPeerId,
    regionId: 'r_b',
    plantDevelopment: { version: 2, digest: DIGEST_B },
  });
  await flush();
  assert.equal(client.plantDevelopmentAgreement().digest, DIGEST_B);
  assert.equal(client.plantDevelopmentAgreement().version, 2);
  assert.equal(client.plantDevelopmentAgreement().roomId, idsB.roomId);

  // Stale packet from room A is ignored while connected to room B.
  const revInB = client.serverRevision;
  hub.inject(idsA.hostPeerId, idsA.guestPeerId, {
    wireType: WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME,
    roomId: idsA.roomId,
    hostPeerId: idsA.hostPeerId,
    epoch: epochA1,
    peerStreamSeq: 2,
    frame: { frameSeq: 99, serverRevision: revInB + 10, peers: [], events: [] },
  });
  assert.equal(client.serverRevision, revInB);

  // Host A spawns loot and revokes a peer, then re-opens the same roomId without leaveRoom -> fresh epoch, clean loot & revocations.
  await hostA.submitCommand('world/spawn_loot', { dropId: 'old_drop', itemId: 'coin', quantity: 1, regionId: 'r_a' });
  hostA._admission.revoke({ peerId: idsA.guestPeerId });
  await hostA.joinRoom(idsA.roomId, { role: 'host', regionId: 'r_a', locked: true });
  const epochA2 = hostA._admission.epoch;
  assert.notEqual(epochA2, epochA1);
  assert.equal(hostA._worldLootDrops.size, 0);

  // Client switches directly from room B to restarted room A WITHOUT calling leaveRoom first.
  await client.joinRoom(idsA.roomId, {
    role: 'client',
    hostPeerId: idsA.hostPeerId,
    regionId: 'r_a',
    plantDevelopment: { version: 1, digest: DIGEST_A },
  });
  await flush();
  assert.equal(client.plantDevelopmentAgreement().epoch, epochA2);
  assert.equal(client.plantDevelopmentAgreement().digest, DIGEST_A);
  assert.equal(hostA._peersById.get(idsA.guestPeerId).connected, true);

  // Disposing clears agreement permanently.
  await client.dispose();
  assert.equal(client.plantDevelopmentAgreement(), null);
  assert.equal(client._admission.status().disposed, true);
});

test('dual-realm party removal while disconnected rejects reconnect and grantedRegions filters catchup', async (t) => {
  const ids = makeIds('dual_reconn');
  const hub = createMemoryTransportHub();
  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    profileId: ids.hostProfileId,
    passportId: ids.hostPassportId,
    ownerPassportId: ids.hostPassportId,
    enforceDualRealm: true,
    worldDescriptor: { worldId: ids.worldId, ownerPassportId: ids.hostPassportId },
  });
  const guestPassport = {
    version: 1,
    passportId: ids.guestPassportId,
    profileId: ids.guestProfileId,
    revision: 1,
    lastCommittedReceiptSeq: 0,
    identity: { name: 'Companion', raceId: 'human', appearance: {} },
    progression: { level: 5, experience: 0, learnedSkillIds: [] },
    possessions: { inventory: [], equippedBySlot: {}, companions: [], walletCp: 0 },
  };
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    profileId: ids.guestProfileId,
    passportId: ids.guestPassportId,
    passport: guestPassport,
    worldDescriptor: { worldId: ids.worldId },
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
  });

  await host.joinRoom(ids.roomId, {
    role: 'host',
    regionId: 'l2_private_glade',
    topologyLayer: 'L2_wilds',
  });
  host.setPartyRoster([ids.hostPassportId, ids.guestPassportId], ids.hostPassportId);
  host.issueOuterWorldAccess({
    guestPassportId: ids.guestPassportId,
    grantKind: OUTER_WORLD_ACCESS_GRANTS.PARTY_INVITE,
    addToActiveParty: true,
  });

  await guest.joinRoom(ids.roomId, {
    role: 'client',
    hostPeerId: ids.hostPeerId,
    regionId: 'l2_private_glade',
    topologyLayer: 'L2_wilds',
    passport: guestPassport,
  });
  await flush();
  assert.equal(host._peersById.get(ids.guestPeerId).connected, true);

  // Guest drops; host revokes grant and removes from party roster without L0 fallback.
  hub.dropPeer(ids.guestPeerId);
  host._handleClientLeaveOrDropOnHost(ids.guestPeerId, true);
  host._accessGrants = Object.freeze([]);
  host.setPartyRoster([ids.hostPassportId], ids.hostPassportId);

  hub.clearLog();
  hub.reconnectPeer(ids.guestPeerId);
  await flush();
  const rejectPkt = hub
    .sentTo(ids.guestPeerId)
    .find((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT);
  assert.ok(rejectPkt);
  assert.equal(rejectPkt.code, PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE);
  assert.equal(host._peersById.get(ids.guestPeerId).connected, false);
  assert.equal(guest.transport.state, 'FAILED');
});

test('invalid admission config, getter injection, and missing-savepoint services fail closed', async (t) => {
  const ids = makeIds('guards');
  const hub = createMemoryTransportHub();
  let getterHits = 0;

  const optsWithGetter = {
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
  };
  Object.defineProperty(optsWithGetter, 'plantDevelopment', {
    enumerable: true,
    get() {
      getterHits += 1;
      return { version: 1, digest: DIGEST_A };
    },
  });
  const badGetterHost = new HostAuthoritativeSession(optsWithGetter);
  t.after(() => badGetterHost.dispose());
  assert.equal(getterHits, 0);
  assert.equal(badGetterHost._admission.status().ok, false);
  assert.equal(badGetterHost.plantDevelopmentAgreement(), null);
  await assert.rejects(() => badGetterHost.joinRoom(ids.roomId, { role: 'host' }), /accessor_property|invalid/);
  assert.equal(badGetterHost.roomId, null);

  // Short 8-char digest is rejected (must be 32 lowercase hex chars).
  const badDigestHost = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.peer2Id),
    localPeerId: ids.peer2Id,
    localActorId: ids.actor2Id,
    plantDevelopment: { version: 1, digest: 'deadbeef' },
  });
  t.after(() => badDigestHost.dispose());
  assert.equal(badDigestHost._admission.status().ok, false);
  await assert.rejects(() => badDigestHost.joinRoom(ids.roomId, { role: 'host' }), /invalid_plant_dev_digest/);

  // Service missing createSavepoint fails closed without invoking stage mutations.
  let stageMutated = false;
  const hostNoSp = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    worldDescriptor: { worldId: ids.worldId },
    economyLedger: {
      hasAccount: () => false,
      initializeAccount: () => {
        stageMutated = true;
      },
      serialize: () => ({ accounts: [] }),
    },
    transactionCoordinator: {
      executeTrade: () => ({ ok: true }),
    },
  });
  t.after(() => hostNoSp.dispose());
  await hostNoSp.joinRoom(ids.roomId, { role: 'host', regionId: 'r_guard' });
  stageMutated = false;
  const res = await hostNoSp.submitCommand('economy/seed_merchant', {
    merchantId: 'merchant_nope',
    initialGoldGp: 10,
  });
  assert.equal(res.ok, false);
  assert.equal(res.code, 'BLOCKED');
  assert.equal(stageMutated, false);
  assert.equal(hostNoSp.inventoryService.hasActor('merchant_nope'), false);

  // Version mismatch token format check.
  assert.equal(TOKEN_A2.includes(`_${DIGEST_A}`), true);
  assert.equal(TOKEN_A1 !== TOKEN_A2, true);
});

test('quest/turn_in with RewardGrantService and ClaimBoxService overflow rolls back cleanly on commit reject, then succeeds once', async (t) => {
  const ids = makeIds('reward_overflow');
  const hub = createMemoryTransportHub();
  const fault = createFaultableRegionStore(ids.worldId);
  const region = { worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'r_vault' };
  const bundle = buildDomainBundle(ids.worldId, 'reward_overflow', {
    includeRewardGrant: true,
    defaultMaxSlots: 0,
    quests: [
      {
        id: 'q_relic_claim',
        title: 'Relic Claim Overflow',
        objectives: [],
        rewards: {
          goldGp: 15,
          rareRewards: [
            { rewardDefinitionId: 'rew_lif_t0_stone_hearth_sourdough' },
            { rewardDefinitionId: 'rew_wpn_t0_militia_billhook' },
          ],
        },
      },
    ],
  });
  bundle.questService.acceptQuest({ actorId: ids.guestActorId, questId: 'q_relic_claim' });

  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
    regionDeltaStore: fault.store,
    eventBus: bundle.bus,
    economyLedger: bundle.economyLedger,
    inventoryService: bundle.inventoryService,
    transactionCoordinator: bundle.transactionCoordinator,
    questService: bundle.questService,
    rewardGrantService: bundle.rewardGrantService,
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    worldDescriptor: { worldId: ids.worldId },
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
  });

  await host.joinRoom(ids.roomId, { role: 'host', ...region });
  await guest.joinRoom(ids.roomId, { role: 'client', hostPeerId: ids.hostPeerId, ...region });
  await flush();

  // Reject at commit -> gold, quest state, life-knowledge unlock, and ClaimBox overflow entry all roll back.
  fault.stats.mode = 'commit_reject';
  const before = captureHostSnapshot(host, region, [ids.guestActorId]);
  bundle.events.length = 0;
  const rejected = await guest.submitCommand(
    'quest/turn_in',
    { questId: 'q_relic_claim', recipientPassportId: ids.guestPassportId },
    { commandId: 'cmd_relic_fail_1' }
  );
  assert.equal(rejected.ok, false);
  assert.equal(rejected.code, 'BLOCKED');
  assert.equal(bundle.questService._claimedRewardLocks.size, 0);
  assert.equal(bundle.questService._scopedClaimKeyLocks.size, 0);
  assert.equal(bundle.questService.getQuestState('q_relic_claim').status, 'READY_TO_TURN_IN');
  assert.equal(bundle.rewardGrantService.getLifeKnowledgeUnlocks(ids.guestPassportId).length, 0);
  assert.equal(bundle.claimBoxService.listEntries(ids.guestPassportId).length, 0);
  assert.equal(bundle.economyLedger.getBalanceCp(ids.guestActorId), before.balances[ids.guestActorId]);
  assert.equal(host.serverRevision, before.serverRevision);
  assert.equal(bundle.events.length, 0);

  // Store recovers -> retry with new commandId succeeds once and persists unlock + claim-box entry + gold.
  fault.stats.mode = 'accept';
  const ok = await guest.submitCommand(
    'quest/turn_in',
    { questId: 'q_relic_claim', recipientPassportId: ids.guestPassportId },
    { commandId: 'cmd_relic_ok_2' }
  );
  assert.equal(ok.ok, true);
  assert.equal(bundle.questService._claimedRewardLocks.size, 1);
  assert.equal(bundle.questService._scopedClaimKeyLocks.size, 2);
  assert.equal(bundle.questService.getQuestState('q_relic_claim').status, 'COMPLETED');
  assert.equal(bundle.rewardGrantService.getLifeKnowledgeUnlocks(ids.guestPassportId).length, 1);
  assert.equal(bundle.claimBoxService.listEntries(ids.guestPassportId).length, 1);
  assert.equal(bundle.economyLedger.getBalanceCp(ids.guestActorId), before.balances[ids.guestActorId] + 1500);
});

test('grantedRegions filters reconnect catchupEnvelope and blocks reconnect to ungranted active region', async (t) => {
  const ids = makeIds('region_filter');
  const hub = createMemoryTransportHub();
  const regionA = { worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'r_keep_a' };
  const regionB = { worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'r_keep_b' };
  const tokenA = formatRegionKey(regionA, ids.worldId);
  const tokenB = formatRegionKey(regionB, ids.worldId);

  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    worldDescriptor: { worldId: ids.worldId },
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
  });

  await host.joinRoom(ids.roomId, { role: 'host', ...regionA });
  await guest.joinRoom(ids.roomId, { role: 'client', hostPeerId: ids.hostPeerId, ...regionA });
  await flush();

  // Subscribe guest to regionB in addition to active regionA, then disconnect and record ops in both while offline.
  assert.ok(host.regionSubscriptionManager.watchPartyRegion(ids.guestPeerId, regionB));
  hub.dropPeer(ids.guestPeerId);
  host._handleClientLeaveOrDropOnHost(ids.guestPeerId, true);

  const opA = host.recordRegionOperation(regionA, {
    kind: 'crop.harvested',
    entityId: 'wheat_a',
    actorId: ids.hostActorId,
    payload: { count: 2 },
  });
  const opB = host.recordRegionOperation(regionB, {
    kind: 'crop.harvested',
    entityId: 'wheat_b',
    actorId: ids.hostActorId,
    payload: { count: 3 },
  });
  assert.ok(opA);
  assert.ok(opB);

  // Restrict guest grantedRegions to regionA only, then reconnect.
  const upd = host._admission.updatePeerRegions(ids.guestPeerId, [regionA]);
  assert.equal(upd.ok, true);
  hub.clearLog();
  hub.reconnectPeer(ids.guestPeerId);
  await waitFor(() => guest.transport.state === 'CONNECTED', 2000, 'guest reconnected with region filter');
  await flush();

  const bundlePkt = hub
    .sentTo(ids.guestPeerId)
    .find((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_RECONNECT_BUNDLE);
  assert.ok(bundlePkt);
  const cpTokens = (bundlePkt.catchupEnvelope?.checkpoints || []).map((cp) =>
    formatRegionKey(cp.regionKey, ids.worldId)
  );
  const patchTokens = (bundlePkt.catchupEnvelope?.trailingPatches || []).map((patch) =>
    formatRegionKey(
      {
        worldId: patch.worldId,
        domainId: patch.domainId,
        floorId: patch.floorId,
        regionId: patch.regionId,
      },
      ids.worldId
    )
  );
  assert.equal(cpTokens.includes(tokenB), false, 'ungranted regionB checkpoint must be filtered out');
  assert.equal(patchTokens.includes(tokenB), false, 'ungranted regionB patch must be filtered out');
  assert.equal(
    cpTokens.includes(tokenA) || patchTokens.includes(tokenA),
    true,
    'granted regionA catchup must remain present'
  );

  // Move grantedRegions exclusively to regionB while guest active region is regionA -> reconnect rejected.
  assert.equal(host._admission.updatePeerRegions(ids.guestPeerId, [regionB]).ok, true);
  hub.dropPeer(ids.guestPeerId);
  host._handleClientLeaveOrDropOnHost(ids.guestPeerId, true);
  hub.clearLog();
  hub.reconnectPeer(ids.guestPeerId);
  await flush(16);
  const rejectPkt = hub
    .sentTo(ids.guestPeerId)
    .find((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_REJECT);
  assert.ok(rejectPkt, 'reconnect targeting ungranted active region must be rejected');
  assert.equal(rejectPkt.reason, 'region_access_denied');
  assert.equal(host._peersById.get(ids.guestPeerId).connected, false);
  assert.notEqual(guest.transport.state, 'CONNECTED');
});

test('unlocked room lock() promotes matching client to frozen agreement, keeps null with legacy peer, and rejects invalid raw region actorId', async (t) => {
  const ids = makeIds('unlock_lock');
  const hub = createMemoryTransportHub();

  // Case 1: unlocked -> matching guest -> lock() -> next sync frame promotes guest agreement.
  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
    plantDevelopment: { version: 1, digest: DIGEST_A },
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.guestPeerId),
    localPeerId: ids.guestPeerId,
    localActorId: ids.guestActorId,
    worldDescriptor: { worldId: ids.worldId },
    plantDevelopment: { version: 1, digest: DIGEST_A },
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
  });

  await host.joinRoom(ids.roomId, { role: 'host', regionId: 'r_open', locked: false });
  await guest.joinRoom(ids.roomId, { role: 'client', hostPeerId: ids.hostPeerId, regionId: 'r_open' });
  await flush();
  assert.equal(host.plantDevelopmentAgreement(), null);
  assert.equal(guest.plantDevelopmentAgreement(), null);

  const lockRes = host._admission.lock();
  assert.equal(lockRes.ok, true);
  assert.ok(host.plantDevelopmentAgreement());
  await host.submitCommand('time/advance', { seconds: 5 });
  await flush();

  const clientAgr = guest.plantDevelopmentAgreement();
  assert.deepEqual(clientAgr, host.plantDevelopmentAgreement());
  assert.equal(Object.isFrozen(clientAgr), true);
  assert.throws(() => {
    clientAgr.digest = DIGEST_B;
  }, TypeError);

  // Raw recordRegionOperation and world/region_op preserve strict canonical actorId validation (never coerced to null).
  const openRegion = { worldId: ids.worldId, domainId: 0, floorId: 0, regionId: 'r_open' };
  assert.ok(
    host.recordRegionOperation(openRegion, {
      kind: 'crop.harvested',
      entityId: 'wheat_ok',
      actorId: ids.hostActorId,
      payload: { count: 1 },
    })
  );
  const badRawOp = host.recordRegionOperation(openRegion, {
    kind: 'crop.harvested',
    entityId: 'wheat_bad',
    actorId: 'hero_legacy_noncanonical',
    payload: { count: 1 },
  });
  assert.equal(badRawOp, null);
  const badCmdOp = await host.submitCommand('world/region_op', {
    regionKey: openRegion,
    kind: 'crop.harvested',
    entityId: 'wheat_bad_2',
    actorId: 'hero_legacy_noncanonical',
    payload: { count: 1 },
  });
  assert.equal(badCmdOp.ok, false);

  // Case 2: unlocked -> legacy peer (no plant_dev) -> lock() -> agreement stays null.
  const legIds = makeIds('unlock_legacy');
  const legHost = new HostAuthoritativeSession({
    transport: hub.createTransport(legIds.hostPeerId),
    localPeerId: legIds.hostPeerId,
    localActorId: legIds.hostActorId,
    worldDescriptor: { worldId: legIds.worldId },
    plantDevelopment: { version: 1, digest: DIGEST_A },
  });
  const legGuest = new HostAuthoritativeSession({
    transport: hub.createTransport(legIds.guestPeerId),
    localPeerId: legIds.guestPeerId,
    localActorId: legIds.guestActorId,
    worldDescriptor: { worldId: legIds.worldId },
  });
  t.after(async () => {
    await legGuest.dispose();
    await legHost.dispose();
  });

  await legHost.joinRoom(legIds.roomId, { role: 'host', regionId: 'r_leg', locked: false });
  await legGuest.joinRoom(legIds.roomId, { role: 'client', hostPeerId: legIds.hostPeerId, regionId: 'r_leg' });
  await flush();
  assert.equal(legHost._admission.lock().ok, true);
  assert.equal(legHost.plantDevelopmentAgreement(), null);
  await legHost.submitCommand('time/advance', { seconds: 5 });
  await flush();
  assert.equal(legGuest.plantDevelopmentAgreement(), null);
});
