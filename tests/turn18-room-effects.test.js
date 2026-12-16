import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Scene, Vector3 } from 'three';
import { connectAtomicWorld } from '../src/app/SessionServices.js';
import { createWorldSystems } from '../src/app/WorldSystems.js';
import {
  createActorId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import { subject, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { commitServing, recordServing } from '../src/domain/dining/ServingTransfer.js';
import { EconomyLedger, ProductionService, TransactionCoordinator } from '../src/domain/economy/index.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { WorldClock } from '../src/time/index.js';
import { InteriorFurnishingAndFurnitureInteraction } from '../src/systems/InteriorFurnishingAndFurnitureInteraction.js';
import { displayPort, hostSpec, itemSpec, rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { RoomPorts } from '../src/network/routes/RoomPorts.js';
import { WORLD_EFFECTS_CAPABILITY, createHostFactAdapter } from '../src/network/routes/RoomEffects.js';
import {
  DEFAULT_PROTOCOL_CAPABILITIES,
  WIRE_MESSAGE_TYPES,
  deserializeWirePacket,
  serializeWirePacket,
} from '../src/network/WireProtocol.js';
import { OUTER_WORLD_ACCESS_GRANTS } from '../src/core/RealmVisibilityPolicy.js';

const flush = async (turns = 6) => {
  for (let i = 0; i < turns; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
};

function createWireHub() {
  const routes = new Map();
  const reconnectHandlers = new Map();
  const droppedPeers = new Set();
  const log = [];
  let intercept = null;

  function deliver(fromPeerId, toPeerId, rawJson) {
    const fn = routes.get(toPeerId);
    if (!fn || droppedPeers.has(toPeerId)) return;
    const parsed = deserializeWirePacket(rawJson);
    assert.equal(parsed.ok, true);
    const packet = { ...parsed.packet, fromPeerId };
    log.push({ fromPeerId, toPeerId, packet: structuredClone(packet) });
    if (intercept) {
      const decision = intercept(packet, toPeerId, (overridePkt = packet) => {
        const targetFn = routes.get(toPeerId);
        if (targetFn) targetFn(structuredClone(overridePkt));
      });
      if (decision === 'drop' || decision === 'hold') return;
    }
    queueMicrotask(() => {
      const targetFn = routes.get(toPeerId);
      if (targetFn && !droppedPeers.has(toPeerId)) targetFn(structuredClone(packet));
    });
  }

  function createTransport(peerId) {
    return {
      localPeerId: peerId,
      impairment: {},
      state: 'HANDSHAKING',
      onMessage(fn) {
        routes.set(peerId, fn);
        return () => routes.delete(peerId);
      },
      onTransportReconnected(fn) {
        reconnectHandlers.set(peerId, fn);
        return () => reconnectHandlers.delete(peerId);
      },
      notifySessionPhase(next) {
        this.state = next;
      },
      getMetrics() {
        return {};
      },
      send(packet, { targetPeerId } = {}) {
        if (droppedPeers.has(peerId)) return 0;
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
  }

  return {
    log,
    createTransport,
    setIntercept(fn) {
      intercept = fn;
    },
    inject(fromPeerId, toPeerId, packet) {
      const fn = routes.get(toPeerId);
      if (!fn) return false;
      const encoded = serializeWirePacket(packet);
      const parsed = deserializeWirePacket(encoded);
      assert.equal(parsed.ok, true);
      fn({ ...parsed.packet, fromPeerId });
      return true;
    },
    dropPeer(peerId) {
      droppedPeers.add(peerId);
    },
    reconnectPeer(peerId) {
      droppedPeers.delete(peerId);
      const fn = reconnectHandlers.get(peerId);
      if (fn) fn({ peerId });
    },
    sentTo(peerId) {
      return log.filter((entry) => entry.toPeerId === peerId).map((entry) => entry.packet);
    },
  };
}

function createAtomicTableFixture(t, worldId) {
  const inventoryService = new InventoryService({ sessionId: `inv_${worldId}` });
  const productionService = new ProductionService({ inventoryService });
  const economyLedger = new EconomyLedger({ sessionId: `eco_${worldId}` });
  const transactionCoordinator = new TransactionCoordinator({
    inventoryService,
    productionService,
    economyLedger,
  });
  const ctrl = new InteriorFurnishingAndFurnitureInteraction({ scene: new Scene() });
  const dishItem = {
    id: 'soup_flask',
    quantity: 1,
    instanceId: 'dish_uid_01',
    metadata: { recipeId: 'hearth_soup' },
  };
  const party = [{ id: 'host_actor', position: new Vector3(0, 0, 1), hp: 20, floorId: 0, yaw: Math.PI }];
  inventoryService.ensureActor('host_actor', [dishItem]);
  const packId = 'pack_dining_test';
  const assetId = 'soup_flask_asset';
  const entry = {
    id: assetId,
    atomicSpec: itemSpec(['goods'], { kind: 'display', at: [0, 0, 0], sizeM: [0.1, 0.1, 0.1] }),
    buildVisual: () => ({ object3D: new Group() }),
  };
  const facts = [];
  const atomic = {
    worldId,
    packs: [{ packId, entries: [entry] }],
    items: [{ itemId: 'soup_flask', cardId: 'soup_flask', packId, assetId }],
    hasItem: (id) => id === 'soup_flask',
    clearSweep: () => true,
    buildItem: () => ({ group: Object.assign(new Group(), { name: 'dish_mesh' }), dispose() {} }),
    onFact: (fact) => facts.push(fact),
  };
  const game = {
    activeWorldId: worldId,
    inventoryService,
    productionService,
    transactionCoordinator,
    economyLedger,
    party,
    interiorFurnitureController: ctrl,
    worldPorts: { atomic },
  };
  const world = connectAtomicWorld(game, ctrl);
  t.after(async () => {
    game.atomicWorld?.dispose();
    await ctrl.dispose();
  });
  const placeTable = () => {
    const { rack: base } = rackExample();
    base.atomicSpec = hostSpec(
      displayPort('plate', 'front', [0, 0.8, 0], [0.4, 0.4, 0.4], ['goods'])
    );
    return ctrl.placeFurnitureInstance({
      entry: { ...base, id: 'dining_table' },
      instanceId: 'table_1',
      buildingId: 'inn',
    });
  };
  return { game, world, ctrl, inv: inventoryService, dishItem, placeTable, facts };
}

function makeRoomSystems(worldId, initialSubjects) {
  const map = new Map(initialSubjects.map((s) => [s.key, s]));
  const systems = createWorldSystems({
    worldId,
    authority: 'host',
    subjects: (key) => map.get(key) ?? null,
    neighbors: () => [],
    environment: (key) => {
      const s = map.get(key);
      if (!s) return null;
      if (s.kind === 'actor') {
        return { ambientC: -6, rain01: 0, shelter01: 0, wind: { x: 0, z: 0 }, heatC: 0 };
      }
      return { ambientC: 20, rain01: 0, shelter01: 0, wind: { x: 0, z: 0 }, heatC: 0 };
    },
    publicTags: ['warmth', 'burning', 'wet', 'warm'],
  });
  return { systems, map };
}

test('reference exemplar: two peers contend for one food, observer sees public state only, reconnect stays read-only, old room packets fail', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 'wp18r_exemplar_world' });
  const worldDescriptor = { worldId };
  const clock = new WorldClock({ totalGameSeconds: 100, baseRate: 1 });
  const hub = createWireHub();

  const aliceKey = subjectKey({ worldId, kind: 'actor', id: 'alice' });
  const bobKey = subjectKey({ worldId, kind: 'actor', id: 'bob' });
  const foodKey = subjectKey({ worldId, kind: 'item', id: 'dish_uid_01' });

  const { systems, map } = makeRoomSystems(worldId, [
    subject({
      worldId,
      kind: 'actor',
      id: 'alice',
      tags: ['secret_faction_member', 'warmth_eligible'],
      values: { hiddenLuck: 99, hunger: 0.8 },
    }),
    subject({ worldId, kind: 'actor', id: 'bob', tags: ['private_note'], values: { hiddenLuck: 42 } }),
    subject({ worldId, kind: 'item', id: 'dish_uid_01', tags: ['warm'], values: { moisture01: 0.4 } }),
  ]);

  const tableFixture = createAtomicTableFixture(t, worldId);
  tableFixture.game.worldClock = clock;

  let visibleToObserver = [aliceKey, bobKey, foodKey];
  const host = new HostAuthoritativeSession({
    transport: hub.createTransport('host'),
    localPeerId: 'host',
    localActorId: 'host_actor',
    worldDescriptor,
    worldClock: clock,
    inventoryService: tableFixture.inv,
    getAtomicWorld: () => tableFixture.world,
    getWorldSystems: () => systems,
    visibleSubjectKeys: (peerId) => {
      if (peerId === 'p_carol') return visibleToObserver;
      if (peerId === 'p_alice') return [aliceKey, foodKey];
      if (peerId === 'p_bob') return [bobKey, foodKey];
      return [];
    },
  });

  const alice = new HostAuthoritativeSession({
    transport: hub.createTransport('p_alice'),
    localPeerId: 'p_alice',
    localActorId: 'alice',
    worldDescriptor,
  });
  const bob = new HostAuthoritativeSession({
    transport: hub.createTransport('p_bob'),
    localPeerId: 'p_bob',
    localActorId: 'bob',
    worldDescriptor,
  });
  const carol = new HostAuthoritativeSession({
    transport: hub.createTransport('p_carol'),
    localPeerId: 'p_carol',
    localActorId: 'carol',
    worldDescriptor,
  });
  t.after(async () => {
    for (const peer of [carol, bob, alice, host]) await peer.dispose();
    systems.dispose();
  });

  const pos = { x: 0, y: 0, z: 1 };
  await host.joinRoom('room_alpha', { role: 'host', initialPosition: pos });
  tableFixture.game.multiplayerRuntime = { session: host };
  const placed = tableFixture.placeTable();
  assert.equal(placed.atomicError, null);
  const putRes = await tableFixture.world.request('host_actor', {
    hostId: 'table_1',
    portId: 'plate',
    verb: 'place',
    args: { itemId: 'soup_flask', quantity: 1, instanceId: 'dish_uid_01' },
  });
  assert.equal(putRes.ok, true);
  assert.equal(tableFixture.facts.length, 1);

  for (const guest of [alice, bob, carol]) {
    await guest.joinRoom('room_alpha', { role: 'client', hostPeerId: 'host', initialPosition: pos });
  }
  await flush();

  // Observer sees public food/actor state only; zero private tags/values or instanceId.
  const carolWire = JSON.stringify(hub.sentTo('p_carol'));
  assert.equal(carolWire.includes('secret_faction_member'), false);
  assert.equal(carolWire.includes('private_note'), false);
  assert.equal(carolWire.includes('hiddenLuck'), false);
  assert.equal(carolWire.includes('port/'), false);
  assert.equal(JSON.stringify(carol.portScene).includes('dish_uid_01'), false);
  assert.deepEqual(carol.portScene.slots, [['table_1', 'plate', 'soup_flask']]);

  // Two players contend simultaneously for the exact same single portion on the table.
  const takePayload = {
    hostId: 'table_1',
    portId: 'plate',
    verb: 'take',
    args: { itemId: 'soup_flask', quantity: 1, instanceId: 'dish_uid_01' },
  };
  const [resAlice, resBob] = await Promise.all([
    alice.submitCommand('interaction/port', takePayload, { commandId: 'grab_alice' }),
    bob.submitCommand('interaction/port', takePayload, { commandId: 'grab_bob' }),
  ]);
  assert.equal(Number(resAlice.ok) + Number(resBob.ok), 1, 'exactly one contender wins the food');
  const winner = resAlice.ok ? alice : bob;
  const winnerId = winner.localActorId;
  const loser = resAlice.ok ? bob : alice;
  assert.equal(tableFixture.inv.getInventory(winnerId).length, 1);
  assert.equal(tableFixture.inv.getInventory(loser.localActorId).length, 0);

  // Duplicate retry returns idempotentReplay without doubling stock or bumping revision.
  const revBeforeRetry = host.serverRevision;
  const retry = await winner.submitCommand('interaction/port', takePayload, {
    commandId: resAlice.ok ? 'grab_alice' : 'grab_bob',
  });
  assert.equal(retry.ok, true);
  assert.equal(retry.idempotentReplay, true);
  assert.equal(host.serverRevision, revBeforeRetry);

  // Observer does not receive winner's private inventory slice or port account.
  assert.equal(carol.inventoryService.getInventory(winnerId).length, 0);
  const portOwner = tableFixture.world.authority.inspect('table_1', 'plate').owner;
  assert.equal(carol.inventoryService.hasActor(portOwner), false);
  assert.deepEqual(carol.portScene.slots, []);

  // Winner consumes the warm soup on the host via real ServingTransfer + MealEffects.
  const binding = {
    version: 1,
    foodItemId: 'soup_flask',
    recipeId: 'hearth_soup',
    portions: 1,
  };
  const dishState = {
    dishUid: 'dish_uid_01',
    ownerId: winnerId,
    tableId: 'table_1',
    dish: { uid: 'dish_uid_01', itemId: 'soup_flask', recipeId: 'hearth_soup' },
    binding,
    remaining: 1,
    revision: 0,
    commands: [],
    receipts: new Map(),
  };
  const serveRes = commitServing({
    binding,
    command: { actorId: winnerId, commandId: 'eat_1', dishUid: 'dish_uid_01', expectedRevision: 0 },
    state: dishState,
    transact: (plan) => {
      const receipt = recordServing(dishState, plan.command, dishState.receipts);
      return { ok: true, receipt };
    },
    factContext: () => ({
      frame: { worldId, authority: 'host', gameSec: 100, paused: false },
      food: map.get(foodKey),
      actor: map.get(subjectKey({ worldId, kind: 'actor', id: winnerId })),
      actorId: winnerId,
      status: { kind: 'warm', startedAtGameSec: 100 },
    }),
    onFact: (fact) => {
      const acc = systems.accept(fact);
      assert.equal(acc.ok, true);
    },
  });
  assert.equal(serveRes.ok, true);
  map.delete(foodKey);
  visibleToObserver = [aliceKey, bobKey];

  const adv = systems.advance({ worldId, authority: 'host', gameSec: 100, tick: 1, simMs: 1000 });
  assert.equal(adv.ok, true);
  assert.equal(host.syncWorldEffects(), true);
  await flush();

  const winnerView = carol.worldEffectsView.subjects.find(
    (s) => s.key === subjectKey({ worldId, kind: 'actor', id: winnerId })
  );
  const loserView = carol.worldEffectsView.subjects.find(
    (s) => s.key === subjectKey({ worldId, kind: 'actor', id: loser.localActorId })
  );
  assert.ok(winnerView);
  assert.ok(winnerView.tags.includes('warmth'));
  assert.equal(winnerView.values.coldExposure, 0.5);
  assert.equal(winnerView.values.hiddenLuck, undefined);
  assert.equal(winnerView.tags.includes('secret_faction_member'), false);
  assert.deepEqual(loserView.tags, []);
  assert.equal(loserView.values.coldExposure, 1);

  // Capture a room_alpha sync frame to replay later as a stale old-room packet.
  const capturedOldRoomPkt = hub
    .sentTo('p_carol')
    .filter((p) => p.wireType === WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME && p.frame?.worldEffects)
    .at(-1);
  assert.ok(capturedOldRoomPkt);
  const oldEpoch = capturedOldRoomPkt.frame.worldEffects.epoch;

  // Disconnect and reconnect observer; view stays strictly read-only after reconnect.
  hub.dropPeer('p_carol');
  host._handleClientLeaveOrDropOnHost('p_carol', true);
  await flush();
  hub.reconnectPeer('p_carol');
  await flush(10);

  assert.equal(carol.worldEffectsView.subjects.length, 2);
  assert.equal(Object.isFrozen(carol.worldEffectsView), true);
  assert.equal(Object.isFrozen(carol.worldEffectsView.subjects), true);
  assert.throws(() => {
    carol.worldEffectsView.revision = 999;
  }, TypeError);
  assert.throws(() => {
    carol.worldEffectsView.subjects.push({ key: 'x', tags: [], values: {} });
  }, TypeError);
  assert.throws(() => {
    carol.worldEffectsView.subjects[0].values.coldExposure = 0;
  }, TypeError);
  assert.throws(() => {
    carol.worldEffectsView = null;
  }, TypeError);

  // Reconnected client cannot push state mutations to host.
  const badMut = await carol.submitCommand('interaction/port', {
    ...takePayload,
    worldEffects: { version: 1, subjects: [] },
  });
  assert.equal(badMut.ok, false);
  const badCmd = await carol.submitCommand('world_effects/set', { revision: 99 });
  assert.equal(badCmd.ok, false);

  // Leave room -> view is cleared; late packet from room_alpha is ignored while offline.
  await carol.leaveRoom('done');
  assert.deepEqual(carol.worldEffectsView.subjects, []);
  assert.equal(carol.worldEffectsView.worldId, null);
  assert.equal(carol.portScene, null);
  hub.inject('host', 'p_carol', capturedOldRoomPkt);
  assert.deepEqual(carol.worldEffectsView.subjects, []);
  assert.equal(carol.worldEffectsView.worldId, null);

  // Join a new room_beta with a fresh host -> old room_alpha packet is dropped.
  const worldIdB = createWorldId({ deterministicSeed: 'wp18r_world_beta' });
  const { systems: systemsB } = makeRoomSystems(worldIdB, []);
  const hostB = new HostAuthoritativeSession({
    transport: hub.createTransport('host_b'),
    localPeerId: 'host_b',
    localActorId: 'host_b_actor',
    worldDescriptor: { worldId: worldIdB },
    getWorldSystems: () => systemsB,
    visibleSubjectKeys: () => [],
  });
  t.after(async () => {
    await hostB.dispose();
    systemsB.dispose();
  });
  await hostB.joinRoom('room_beta', { role: 'host', initialPosition: pos });
  await carol.joinRoom('room_beta', { role: 'client', hostPeerId: 'host_b', initialPosition: pos });
  await flush();
  assert.equal(carol.worldEffectsView.worldId, worldIdB);
  assert.deepEqual(carol.worldEffectsView.subjects, []);
  hub.inject('host', 'p_carol', capturedOldRoomPkt);
  assert.equal(carol.worldEffectsView.worldId, worldIdB);
  assert.deepEqual(carol.worldEffectsView.subjects, []);

  // Rejoin a restarted room_alpha (same roomId, new host epoch) -> old epoch packet is dropped.
  await carol.leaveRoom('switch');
  await host.leaveRoom('restart');
  visibleToObserver = [];
  await host.joinRoom('room_alpha', { role: 'host', initialPosition: pos });
  await carol.joinRoom('room_alpha', { role: 'client', hostPeerId: 'host', initialPosition: pos });
  await flush();
  assert.notEqual(carol.worldEffectsStatus.epoch, oldEpoch);
  assert.deepEqual(carol.worldEffectsView.subjects, []);
  const replayedSameRoom = structuredClone(capturedOldRoomPkt);
  replayedSameRoom.peerStreamSeq = 2;
  replayedSameRoom.frame.frameSeq = 999;
  replayedSameRoom.frame.serverRevision = 999;
  hub.inject('host', 'p_carol', replayedSameRoom);
  assert.deepEqual(carol.worldEffectsView.subjects, []);
});

test('missing or untrusted visibleSubjectKeys defaults to empty and host re-crops region, realm, stash, and secrets', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 'wp18r_crop_world' });
  const otherWorldId = createWorldId({ deterministicSeed: 'wp18r_crop_other' });
  const hub = createWireHub();

  const portActorKey = subjectKey({ worldId, kind: 'actor', id: 'port/table_1/plate' });
  const sysActorKey = subjectKey({ worldId, kind: 'actor', id: 'system/rain' });
  const crossWorldKey = subjectKey({ worldId: otherWorldId, kind: 'actor', id: 'bob' });
  const farSiteKey = subjectKey({
    worldId,
    kind: 'site',
    id: JSON.stringify([1, 0, 0, 'region_far', 'berry_1']),
  });
  const nearSiteKey = subjectKey({
    worldId,
    kind: 'site',
    id: JSON.stringify([1, 0, 0, 'hub_grand_freeport', 'berry_2']),
  });
  const stashItemKey = subjectKey({ worldId, kind: 'item', id: 'stash_gem_1' });
  const secretKey = subjectKey({ worldId, kind: 'site', id: 'enc_hidden_1' });
  const stealthKey = subjectKey({ worldId, kind: 'actor', id: 'rogue' });

  const ownerPassport = createPassportId({ deterministicSeed: 'owner_p' });
  const ownerProfile = createProfileId({ deterministicSeed: 'owner_prof' });
  const guestPassport = createPassportId({ deterministicSeed: 'guest_p' });
  const guestProfile = createProfileId({ deterministicSeed: 'guest_prof' });
  const cropRoomId = createRoomId({ deterministicSeed: 'room_crop' });
  const hostPeer = createPeerId({ deterministicSeed: 'peer_host_crop' });
  const guestPeer = createPeerId({ deterministicSeed: 'peer_guest_crop' });
  const aliceActor = createActorId({ deterministicSeed: 'actor_alice_crop' });
  const bobActor = createActorId({ deterministicSeed: 'actor_bob_crop' });
  const alicePeerKey = subjectKey({ worldId, kind: 'actor', id: aliceActor });
  const bobPeerKey = subjectKey({ worldId, kind: 'actor', id: bobActor });
  const { systems: cropSystems } = makeRoomSystems(worldId, [
    subject({ worldId, kind: 'actor', id: aliceActor, tags: ['warmth'] }),
    subject({ worldId, kind: 'actor', id: bobActor, tags: ['warmth'] }),
    subject({ worldId, kind: 'actor', id: 'port/table_1/plate', tags: ['warmth'] }),
    subject({ worldId, kind: 'actor', id: 'system/rain', tags: ['warmth'] }),
    subject({
      worldId,
      kind: 'site',
      id: JSON.stringify([1, 0, 0, 'region_far', 'berry_1']),
      tags: ['burning'],
    }),
    subject({
      worldId,
      kind: 'site',
      id: JSON.stringify([1, 0, 0, 'hub_grand_freeport', 'berry_2']),
      tags: ['wet'],
    }),
    subject({ worldId, kind: 'item', id: 'stash_gem_1', tags: ['warm'] }),
    subject({ worldId, kind: 'site', id: 'enc_hidden_1', tags: ['burning'] }),
    subject({ worldId, kind: 'actor', id: 'rogue', tags: ['hidden', 'warmth'] }),
  ]);

  let visProvider = undefined;
  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(hostPeer),
    localPeerId: hostPeer,
    localActorId: aliceActor,
    passportId: ownerPassport,
    profileId: ownerProfile,
    ownerPassportId: ownerPassport,
    enforceDualRealm: true,
    worldDescriptor: { worldId, ownerPassportId: ownerPassport },
    getWorldSystems: () => cropSystems,
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport(guestPeer),
    localPeerId: guestPeer,
    localActorId: bobActor,
    passportId: guestPassport,
    profileId: guestProfile,
    worldDescriptor: { worldId },
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
    cropSystems.dispose();
  });

  await host.joinRoom(cropRoomId, { role: 'host', regionId: 'hub_grand_freeport', hubId: 'hub_grand_freeport' });
  host.setPrivateStashForActor(aliceActor, [{ instanceId: 'stash_gem_1', id: 'gem', quantity: 1 }]);
  host.registerSecretEncounter({ regionId: 'hub_grand_freeport' }, 'enc_hidden_1', { loot: 'secret' });
  await guest.joinRoom(cropRoomId, {
    role: 'client',
    hostPeerId: hostPeer,
    regionId: 'hub_grand_freeport',
    hubId: 'hub_grand_freeport',
    passportId: guestPassport,
    profileId: guestProfile,
  });
  await flush();

  // Omitted visibleSubjectKeys defaults to empty.
  assert.equal(host.worldEffectsStatus.hasVisibility, false);
  assert.equal(host.worldEffectsStatus.reason, 'missing_visible_subject_keys');
  assert.deepEqual(guest.worldEffectsView.subjects, []);

  // Re-host with a leaky/untrusted visibleSubjectKeys returning every forbidden key.
  await guest.leaveRoom();
  await host.leaveRoom();
  visProvider = () => [
    'not-a-subject-key',
    crossWorldKey,
    portActorKey,
    sysActorKey,
    farSiteKey,
    nearSiteKey,
    stashItemKey,
    secretKey,
    stealthKey,
    alicePeerKey,
    bobPeerKey,
  ];
  await host.joinRoom(cropRoomId, {
    role: 'host',
    regionId: 'hub_grand_freeport',
    hubId: 'hub_grand_freeport',
    visibleSubjectKeys: (peerId) => visProvider(peerId),
  });
  host.setPrivateStashForActor(aliceActor, [{ instanceId: 'stash_gem_1', id: 'gem', quantity: 1 }]);
  host.registerSecretEncounter({ regionId: 'hub_grand_freeport' }, 'enc_hidden_1', { loot: 'secret' });
  await guest.joinRoom(cropRoomId, {
    role: 'client',
    hostPeerId: hostPeer,
    regionId: 'hub_grand_freeport',
    hubId: 'hub_grand_freeport',
    passportId: guestPassport,
    profileId: guestProfile,
  });
  await flush();

  assert.deepEqual(
    guest.worldEffectsView.subjects.map((s) => s.key),
    [alicePeerKey, bobPeerKey, nearSiteKey].sort()
  );

  // Move owner into private outer world without granting guest access -> alice is cropped out.
  const moveRes = host.transitionPeerZone(hostPeer, { regionId: 'wild_outer_1', topologyLayer: 'L1_outer' });
  assert.equal(moveRes.ok, true);
  await flush();
  assert.deepEqual(
    guest.worldEffectsView.subjects.map((s) => s.key),
    [bobPeerKey, nearSiteKey].sort()
  );

  // Throwing or async visibleSubjectKeys fails closed to empty.
  visProvider = () => {
    throw new Error('boom');
  };
  assert.equal(host.syncWorldEffects(), true);
  await flush();
  assert.deepEqual(guest.worldEffectsView.subjects, []);

  visProvider = () => Promise.resolve([bobPeerKey]);
  assert.equal(host.syncWorldEffects(), false);
  await flush();
  assert.deepEqual(guest.worldEffectsView.subjects, []);

  // Grant guest entry to outer world, verify outer actor visible, then revoke -> evicted & cleared.
  const outerSiteKey = subjectKey({
    worldId,
    kind: 'site',
    id: JSON.stringify([1, 0, 0, 'wild_outer_1', 'camp_1']),
  });
  host.issueOuterWorldAccess({
    guestPassportId: guestPassport,
    grantKind: OUTER_WORLD_ACCESS_GRANTS.FRIEND_PASS,
  });
  const enterRes = await guest.transitionZone({ regionId: 'wild_outer_1', topologyLayer: 'L1_outer' });
  assert.equal(enterRes.ok, true);
  visProvider = () => [alicePeerKey, bobPeerKey, outerSiteKey];
  assert.equal(host.syncWorldEffects(), true);
  await flush();
  assert.ok(guest.worldEffectsView.subjects.some((s) => s.key === alicePeerKey));

  const revoked = host.revokeOuterWorldAccess({ guestPeerId: guestPeer });
  assert.equal(revoked.evicted, true);
  await flush();
  assert.equal(
    guest.worldEffectsView.subjects.some((s) => s.key === alicePeerKey),
    false
  );
});

test('same revision visibility change, delayed replay rejection, duplicate idempotency, gap rebuild, and host rollback', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 'wp18r_order_world' });
  const hub = createWireHub();
  const aKey = subjectKey({ worldId, kind: 'actor', id: 'a' });
  const bKey = subjectKey({ worldId, kind: 'actor', id: 'b' });
  const { systems } = makeRoomSystems(worldId, [
    subject({ worldId, kind: 'actor', id: 'a', tags: ['warmth'] }),
    subject({ worldId, kind: 'actor', id: 'b', tags: ['wet'] }),
  ]);

  let visible = [aKey, bKey];
  const host = new HostAuthoritativeSession({
    transport: hub.createTransport('host'),
    localPeerId: 'host',
    localActorId: 'a',
    worldDescriptor: { worldId },
    getWorldSystems: () => systems,
    visibleSubjectKeys: () => visible,
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport('p_b'),
    localPeerId: 'p_b',
    localActorId: 'b',
    worldDescriptor: { worldId },
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
    systems.dispose();
  });

  await host.joinRoom('room_ord', { role: 'host' });
  await guest.joinRoom('room_ord', { role: 'client', hostPeerId: 'host' });
  await flush();
  assert.equal(guest.worldEffectsView.revision, 0);
  assert.deepEqual(guest.worldEffectsView.subjects.map((s) => s.key), [aKey, bKey]);

  // Same revision (0), visibility shrinks to [bKey].
  const rev0 = guest.worldEffectsView.revision;
  visible = [bKey];
  assert.equal(host.syncWorldEffects(), true);
  await flush();
  assert.equal(guest.worldEffectsView.revision, rev0);
  assert.deepEqual(guest.worldEffectsView.subjects.map((s) => s.key), [bKey]);

  // No-op when nothing changed.
  assert.equal(host.syncWorldEffects(), false);

  // Delayed copy of the earlier revision-0 packet with [aKey, bKey] must not resurrect aKey.
  const pktWithA = hub
    .sentTo('p_b')
    .find((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME);
  const delayedFrame = {
    wireType: WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME,
    roomId: 'room_ord',
    hostPeerId: 'host',
    frame: {
      frameSeq: pktWithA.initialBootstrap.frameSeq,
      serverRevision: host.serverRevision,
      worldEffects: pktWithA.initialBootstrap.worldEffects,
      peers: [],
      ackedCommandSeqByPeer: {},
      events: [],
      stateHash: 'h',
    },
  };
  hub.inject('host', 'p_b', delayedFrame);
  assert.deepEqual(guest.worldEffectsView.subjects.map((s) => s.key), [bKey]);

  // Duplicate latest packet is an idempotent no-op.
  const latestPkt = hub
    .sentTo('p_b')
    .filter((p) => p.wireType === WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME && p.frame?.worldEffects)
    .at(-1);
  const viewRef = guest.worldEffectsView;
  hub.inject('host', 'p_b', latestPkt);
  assert.equal(guest.worldEffectsView, viewRef);

  // Inject a sequence gap (skip seq 3, send seq 4) -> triggers rebuild and recovers cleanly.
  visible = [aKey];
  const gapPkt = {
    wireType: WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME,
    roomId: 'room_ord',
    hostPeerId: 'host',
    frame: {
      frameSeq: latestPkt.frame.frameSeq + 1,
      serverRevision: host.serverRevision,
      worldEffects: {
        ...latestPkt.frame.worldEffects,
        seq: latestPkt.frame.worldEffects.seq + 2,
        frameSeq: latestPkt.frame.frameSeq + 1,
        mode: 'update',
        subjects: [],
      },
      peers: [],
      ackedCommandSeqByPeer: {},
      events: [],
      stateHash: 'h2',
    },
  };
  hub.inject('host', 'p_b', gapPkt);
  assert.equal(guest.worldEffectsStatus.gapCount >= 1, true);
  assert.deepEqual(guest.worldEffectsView.subjects.map((s) => s.key), [bKey], 'gap frame not blindly applied');
  await flush(10);
  assert.equal(guest.worldEffectsStatus.rebuildInFlight, false);
  assert.deepEqual(guest.worldEffectsView.subjects.map((s) => s.key), [aKey], 'rebuilt from host barrier snapshot');

  // Host rollback (revision drops) emits snapshot and guest accepts it.
  const snap0 = systems.snapshot();
  const cellKey = subjectKey({ worldId, kind: 'cell', id: JSON.stringify([1, 0, 0, 'sector_0_0', 0, 0]) });
  const fact = worldFact({
    eventId: 'ev_rb_1',
    type: 'facility.changed',
    actorId: 'a',
    sourceKey: aKey,
    targetKey: cellKey,
    gameSec: 10,
    payload: { verb: 'open', portId: 'p' },
  });
  assert.equal(systems.accept(fact).ok, true);
  assert.equal(systems.advance({ worldId, authority: 'host', gameSec: 10 }).ok, true);
  assert.equal(systems.revision, 1);
  assert.equal(host.syncWorldEffects(), true);
  await flush();
  assert.equal(guest.worldEffectsView.revision, 1);

  const prep = systems.prepare(snap0);
  assert.equal(prep.ok, true);
  assert.equal(prep.apply().ok, true);
  assert.equal(systems.revision, 0);
  assert.equal(host.syncWorldEffects(), true);
  await flush();
  assert.equal(guest.worldEffectsView.revision, 0);
});

test('legacy peer negotiation, lazy WorldSystems availability, and invalid host WorldSystems fail closed', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 'wp18r_legacy_world' });
  const hub = createWireHub();
  const aKey = subjectKey({ worldId, kind: 'actor', id: 'a' });
  const { systems } = makeRoomSystems(worldId, [
    subject({ worldId, kind: 'actor', id: 'a', tags: ['warmth'] }),
  ]);

  let currentSystems = null;
  const host = new HostAuthoritativeSession({
    transport: hub.createTransport('host'),
    localPeerId: 'host',
    localActorId: 'a',
    worldDescriptor: { worldId },
    getWorldSystems: () => currentSystems,
    visibleSubjectKeys: () => [aKey],
  });
  const legacyClient = new HostAuthoritativeSession({
    transport: hub.createTransport('p_old'),
    localPeerId: 'p_old',
    localActorId: 'old_actor',
    worldDescriptor: { worldId },
    protocolCapabilities: DEFAULT_PROTOCOL_CAPABILITIES,
  });
  const modernClient = new HostAuthoritativeSession({
    transport: hub.createTransport('p_new'),
    localPeerId: 'p_new',
    localActorId: 'new_actor',
    worldDescriptor: { worldId },
  });
  t.after(async () => {
    for (const p of [modernClient, legacyClient, host]) await p.dispose();
    systems.dispose();
  });

  await host.joinRoom('room_leg', { role: 'host' });
  await legacyClient.joinRoom('room_leg', { role: 'client', hostPeerId: 'host' });
  await modernClient.joinRoom('room_leg', { role: 'client', hostPeerId: 'host' });
  await flush();

  assert.equal(host.protocolCapabilities.supportedFeatureIds.includes(WORLD_EFFECTS_CAPABILITY), true);
  assert.equal(legacyClient.protocolCapabilities.supportedFeatureIds.includes(WORLD_EFFECTS_CAPABILITY), false);
  assert.equal(host.worldEffectsStatus.disabledPeers.p_old, 'peer_capability_missing');
  assert.equal(host.worldEffectsStatus.negotiatedPeers.includes('p_new'), true);
  assert.equal(legacyClient.worldEffectsStatus.negotiated, false);
  assert.equal(legacyClient.worldEffectsStatus.reason, 'local_capability_disabled');

  // Lazy WorldSystems appears later -> only modern client receives projection.
  currentSystems = systems;
  assert.equal(host.syncWorldEffects(), true);
  await flush();
  assert.equal(modernClient.worldEffectsView.subjects.length, 1);
  assert.deepEqual(legacyClient.worldEffectsView.subjects, []);
  const legacyHasField = hub
    .sentTo('p_old')
    .some((p) => p.initialBootstrap?.worldEffects !== undefined || p.frame?.worldEffects !== undefined || p.syncFrame?.worldEffects !== undefined);
  assert.equal(legacyHasField, false, 'legacy peer never receives worldEffects wire fields');

  // Disposing WorldSystems clears the modern client view on next sync.
  systems.dispose();
  assert.equal(host.syncWorldEffects(), true);
  await flush();
  assert.deepEqual(modernClient.worldEffectsView.subjects, []);

  // Legacy host without getWorldSystems omits capability; modern client rejects injected worldEffects.
  await modernClient.leaveRoom();
  const legacyHost = new HostAuthoritativeSession({
    transport: hub.createTransport('host_old'),
    localPeerId: 'host_old',
    localActorId: 'old_host',
    worldDescriptor: { worldId },
  });
  t.after(() => legacyHost.dispose());
  await legacyHost.joinRoom('room_old_host', { role: 'host' });
  await modernClient.joinRoom('room_old_host', { role: 'client', hostPeerId: 'host_old' });
  await flush();
  assert.equal(modernClient.worldEffectsStatus.negotiated, false);
  assert.equal(modernClient.worldEffectsStatus.reason, 'host_capability_missing');

  // Injecting bogus worldEffects from legacy host is ignored.
  hub.inject('host_old', 'p_new', {
    wireType: WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME,
    roomId: 'room_old_host',
    hostPeerId: 'host_old',
    frame: {
      frameSeq: 99,
      serverRevision: legacyHost.serverRevision,
      worldEffects: {
        version: 1,
        roomId: 'room_old_host',
        epoch: 'fake',
        seq: 1,
        frameSeq: 99,
        worldId,
        revision: 0,
        mode: 'snapshot',
        subjects: [{ key: aKey, tags: ['warmth'], values: {} }],
      },
      peers: [],
      ackedCommandSeqByPeer: {},
      events: [],
      stateHash: 'x',
    },
  });
  assert.deepEqual(modernClient.worldEffectsView.subjects, []);

  // Host with guest-authority or cross-world WorldSystems refuses to project.
  const guestSys = createWorldSystems({ worldId, authority: 'guest' });
  const badHost = new HostAuthoritativeSession({
    transport: hub.createTransport('host_bad'),
    localPeerId: 'host_bad',
    localActorId: 'bad_actor',
    worldDescriptor: { worldId },
    getWorldSystems: () => guestSys,
    visibleSubjectKeys: () => [aKey],
  });
  const watcher = new HostAuthoritativeSession({
    transport: hub.createTransport('p_watch'),
    localPeerId: 'p_watch',
    localActorId: 'watch_actor',
    worldDescriptor: { worldId },
  });
  t.after(async () => {
    await watcher.dispose();
    await badHost.dispose();
    guestSys.dispose();
  });
  await badHost.joinRoom('room_bad', { role: 'host' });
  await watcher.joinRoom('room_bad', { role: 'client', hostPeerId: 'host_bad' });
  await flush();
  assert.deepEqual(watcher.worldEffectsView.subjects, []);
  assert.equal(badHost.worldEffectsStatus.lastError, 'invalid_world_systems_authority');
});

test('HostRaidEncounter receives host-authoritative onFact adapter and clients cannot emit facts or spoof senders', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 'wp18r_raid_world' });
  const clock = new WorldClock({ totalGameSeconds: 250, baseRate: 1 });
  const hub = createWireHub();
  const cellKey = subjectKey({
    worldId,
    kind: 'cell',
    id: JSON.stringify([1, 0, 0, 'sector_0_0', 1, 2]),
  });
  const receivedFacts = [];
  const { systems } = makeRoomSystems(worldId, [
    subject({
      worldId,
      kind: 'cell',
      id: JSON.stringify([1, 0, 0, 'sector_0_0', 1, 2]),
      tags: ['wood', 'dry'],
      values: { flammability: 1, moisture01: 0, burning01: 0, heatC: 0 },
    }),
  ]);

  const mage = createCharacter({
    id: 'mage',
    name: 'Mage',
    classId: 'wizard',
    level: 5,
    faction: 'party',
    isPlayer: true,
  });
  mage.team = 'party';
  mage.position = { x: 0, y: 0, z: 0 };
  mage.floorId = 0;
  mage.initiativeBonus = 50;
  if (!mage.knownActions.includes('fire_bolt')) mage.knownActions.push('fire_bolt');

  const host = new HostAuthoritativeSession({
    transport: hub.createTransport('host'),
    localPeerId: 'host',
    localActorId: 'mage',
    seed: 'wp18r_raid_seed',
    worldClock: clock,
    worldDescriptor: { worldId },
    getCombatActor: (id) => (id === 'mage' ? mage : null),
    getWorldSystems: () => systems,
    visibleSubjectKeys: () => [cellKey],
    resolveContactTarget: () => ({ targetKey: cellKey, tempC: 300 }),
    onFact: (fact) => {
      receivedFacts.push(fact);
      return systems.accept(fact);
    },
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport('p_guest'),
    localPeerId: 'p_guest',
    localActorId: 'ally',
    worldDescriptor: { worldId },
    onFact: () => assert.fail('client must never invoke onFact'),
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
    systems.dispose();
  });

  await host.joinRoom('room_raid', { role: 'host', initialPosition: { x: 0, y: 0, z: 0 } });
  await guest.joinRoom('room_raid', { role: 'client', hostPeerId: 'host', initialPosition: { x: 1, y: 0, z: 0 } });
  await flush();

  // Client cannot run combat/start or emit facts through createHostFactAdapter.
  const deniedStart = await guest.submitCommand('combat/start', { enemies: [{ id: 'dummy', hp: 50, ac: 1 }] });
  assert.equal(deniedStart.ok, false);
  const clientAdapter = createHostFactAdapter(guest);
  const clientFactRes = clientAdapter({
    eventId: 'forged_1',
    type: 'contact.heat',
    actorId: 'ally',
    sourceKey: subjectKey({ worldId, kind: 'actor', id: 'ally' }),
    targetKey: cellKey,
    gameSec: 250,
    payload: {},
  });
  assert.deepEqual(clientFactRes, { ok: false, reason: 'not_host_authority' });
  assert.equal(receivedFacts.length, 0);

  // Host starts raid; fire_bolt hits and routes contact.heat into WorldSystems via host adapter.
  const started = await host.submitCommand('combat/start', {
    encounterId: 'enc_fire_1',
    enemies: [{ id: 'straw_dummy', hp: 200, ac: -50, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
  });
  assert.equal(started.ok, true);
  assert.equal(guest._hostRaid, undefined);

  const staleAdapter = createHostFactAdapter(host, {
    roomId: 'room_raid',
    epoch: host._effects.epoch,
    encounterId: 'enc_fire_1',
    raidEpoch: host._raidEpoch,
  });

  const cast = await host.submitCommand('combat/action', {
    skillId: 'fire_bolt',
    targetIds: ['straw_dummy'],
  });
  assert.equal(cast.ok, true);
  assert.equal(receivedFacts.length, 1);
  assert.equal(receivedFacts[0].type, 'contact.heat');
  assert.equal(receivedFacts[0].targetKey, cellKey);
  const adv = systems.advance({ worldId, authority: 'host', gameSec: 250, tick: 1, simMs: 500 });
  assert.equal(adv.ok, true);
  assert.equal(host.syncWorldEffects(), true);
  await flush();
  const cellView = guest.worldEffectsView.subjects.find((s) => s.key === cellKey);
  assert.ok(cellView?.tags.includes('burning'));

  // Adapter rejects cross-world, reserved actor, and unknown combatant facts.
  const otherWorld = createWorldId({ deterministicSeed: 'wp18r_raid_other' });
  assert.deepEqual(
    staleAdapter({
      eventId: 'bad_w',
      type: 'contact.heat',
      actorId: 'mage',
      sourceKey: subjectKey({ worldId: otherWorld, kind: 'actor', id: 'mage' }),
      targetKey: subjectKey({ worldId: otherWorld, kind: 'cell', id: 'c' }),
      gameSec: 250,
      payload: {},
    }),
    { ok: false, reason: 'cross_world_identity' }
  );
  assert.deepEqual(
    staleAdapter({
      eventId: 'bad_actor',
      type: 'contact.heat',
      actorId: 'port/x/y',
      sourceKey: null,
      targetKey: cellKey,
      gameSec: 250,
      payload: {},
    }),
    { ok: false, reason: 'unauthorized_actor' }
  );
  assert.deepEqual(
    staleAdapter({
      eventId: 'bad_unknown',
      type: 'contact.heat',
      actorId: 'outsider',
      sourceKey: null,
      targetKey: cellKey,
      gameSec: 250,
      payload: {},
    }),
    { ok: false, reason: 'unknown_actor' }
  );

  // Spoofed packet from non-host peer is ignored by guest.
  hub.inject('p_intruder', 'p_guest', {
    wireType: WIRE_MESSAGE_TYPES.PEER_SYNC_FRAME,
    roomId: 'room_raid',
    hostPeerId: 'host',
    frame: {
      frameSeq: 500,
      serverRevision: host.serverRevision + 1,
      worldEffects: {
        version: 1,
        roomId: 'room_raid',
        epoch: host._effects.epoch,
        seq: guest.worldEffectsStatus.seq + 1,
        frameSeq: 500,
        worldId,
        revision: 99,
        mode: 'snapshot',
        subjects: [],
      },
      peers: [],
      ackedCommandSeqByPeer: {},
      events: [],
      stateHash: 'spoof',
    },
  });
  assert.notEqual(guest.worldEffectsView.revision, 99);

  // After host leaves room, previously captured encounter adapter is permanently rejected.
  await host.leaveRoom('ended');
  assert.deepEqual(
    staleAdapter({
      eventId: 'after_leave',
      type: 'contact.heat',
      actorId: 'mage',
      sourceKey: null,
      targetKey: cellKey,
      gameSec: 251,
      payload: {},
    }),
    { ok: false, reason: 'not_host_authority' }
  );
});

test('RoomPorts enforces room/actor/subscription binding, rejects state mutation keys, and stays compatible with minimal stub', () => {
  const scenes = [];
  const stubPorts = new RoomPorts({}, () => ({ receiveScene: (s) => scenes.push(s) }));
  stubPorts.observe({ portScene: { slots: [['h', 'p', 'i']] }, serverRevision: 1, frameSeq: 1 });
  assert.equal(scenes.length, 1);

  const clientRoom = { role: 'client', roomId: 'r1' };
  const clientPorts = new RoomPorts(clientRoom, () => ({ receiveScene: (s) => scenes.push(s) }));
  clientPorts.observe({ roomId: 'r_old', portScene: { slots: [['h', 'p', 'old']] }, frameSeq: 2 });
  assert.equal(scenes.length, 1);
  clientPorts.observe({ roomId: 'r1', portScene: { slots: [['h', 'p', 'ok']] }, frameSeq: 2 });
  assert.equal(scenes.length, 2);
  clientRoom.role = 'offline';
  clientRoom.roomId = null;
  clientPorts.observe({ roomId: 'r1', portScene: { slots: [['h', 'p', 'late']] }, frameSeq: 3 });
  assert.equal(scenes.length, 2);

  const hostRoom = { role: 'host', roomId: 'r1', _peersById: new Map(), _actorSnapshotsByPeerId: new Map() };
  const hostPorts = new RoomPorts(hostRoom, () => null);
  assert.equal(
    hostPorts.check({ clientId: 'p1', commandId: 'c1', clientSeq: 1, actorId: 'system/x', type: 'interaction/port', roomId: 'r1', payload: {} }),
    'Reserved inventory'
  );
  assert.equal(
    hostPorts.check({ clientId: 'p1', commandId: 'c2', clientSeq: 2, actorId: 'a1', type: 'interaction/port', roomId: 'r1', payload: { worldEffects: {} } }),
    'Forbidden state mutation'
  );
  assert.equal(
    hostPorts.check({ clientId: 'p1', commandId: 'c3', clientSeq: 3, actorId: 'a1', type: 'interaction/port', roomId: 'r_wrong', payload: {} }),
    'Session mismatch'
  );
});

test('checkpoint reconnect, region subscription change, sender spoofing, raw legacy peer, and malformed worldEffects rejection', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 'wp18r_extra_world' });
  const otherWorldId = createWorldId({ deterministicSeed: 'wp18r_extra_other' });
  const hub = createWireHub();
  const siteA = subjectKey({ worldId, kind: 'site', id: JSON.stringify([1, 0, 0, 'reg_a', 's1']) });
  const siteB = subjectKey({ worldId, kind: 'site', id: JSON.stringify([1, 0, 0, 'reg_b', 's2']) });
  const { systems } = makeRoomSystems(worldId, [
    subject({ worldId, kind: 'site', id: JSON.stringify([1, 0, 0, 'reg_a', 's1']), tags: ['wet'] }),
    subject({ worldId, kind: 'site', id: JSON.stringify([1, 0, 0, 'reg_b', 's2']), tags: ['burning'] }),
  ]);

  const host = new HostAuthoritativeSession({
    transport: hub.createTransport('host'),
    localPeerId: 'host',
    localActorId: 'host_a',
    worldDescriptor: { worldId },
    maxRevisionDeltaLogEntries: 8,
    getWorldSystems: () => systems,
    visibleSubjectKeys: () => [siteA, siteB],
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport('p_g'),
    localPeerId: 'p_g',
    localActorId: 'g_a',
    worldDescriptor: { worldId },
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
    systems.dispose();
  });

  await host.joinRoom('room_ex', { role: 'host', regionId: 'reg_a' });
  await guest.joinRoom('room_ex', { role: 'client', hostPeerId: 'host', regionId: 'reg_a' });
  await flush();
  assert.deepEqual(guest.worldEffectsView.subjects.map((s) => s.key), [siteA]);

  // Spoofed REGION_SUBSCRIPTION_UPDATE and ROOM_LEAVE_NOTICE from another peer are ignored.
  hub.inject('p_evil', 'host', {
    wireType: WIRE_MESSAGE_TYPES.REGION_SUBSCRIPTION_UPDATE,
    roomId: 'room_ex',
    peerId: 'p_g',
    action: 'set_active',
    regionKey: { worldId, domainId: 0, floorId: 0, regionId: 'reg_b' },
  });
  hub.inject('p_evil', 'host', {
    wireType: WIRE_MESSAGE_TYPES.ROOM_LEAVE_NOTICE,
    roomId: 'room_ex',
    peerId: 'p_g',
    preserveSession: false,
  });
  await flush();
  assert.equal(host.getPeers().some((p) => p.peerId === 'p_g' && p.connected), true);
  assert.deepEqual(guest.worldEffectsView.subjects.map((s) => s.key), [siteA]);

  // Legitimate REGION_SUBSCRIPTION_UPDATE updates visible site at same WorldSystems revision.
  const rev = guest.worldEffectsView.revision;
  guest.updatePeerRegionSubscription({ worldId, domainId: 0, floorId: 0, regionId: 'reg_b' });
  await flush();
  assert.equal(guest.worldEffectsView.revision, rev);
  assert.deepEqual(guest.worldEffectsView.subjects.map((s) => s.key), [siteB]);

  // Loot pickup rejects actor spoofing and unsubscribed region.
  const spawn = await host.submitCommand('world/spawn_loot', {
    dropId: 'food_drop_1',
    itemId: 'bread',
    quantity: 1,
    regionId: 'reg_a',
  });
  assert.equal(spawn.ok, true);
  const wrongRegion = await guest.submitCommand('world/pickup_loot', { dropId: 'food_drop_1' });
  assert.equal(wrongRegion.ok, false);
  const spoofActor = await guest.submitCommand('world/pickup_loot', { dropId: 'food_drop_1', actorId: 'host_a' });
  assert.equal(spoofActor.ok, false);

  // Raw legacy peer sending ROOM_JOIN_REQUEST with no capabilities gets zero worldEffects fields.
  const rawWelcome = [];
  hub.createTransport('p_raw').onMessage((pkt) => rawWelcome.push(pkt));
  hub.inject('p_raw', 'host', {
    wireType: WIRE_MESSAGE_TYPES.ROOM_JOIN_REQUEST,
    roomId: 'room_ex',
    peerId: 'p_raw',
    actorId: 'raw_actor',
  });
  await flush();
  const welcome = rawWelcome.find((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME);
  assert.ok(welcome);
  assert.equal(welcome.initialBootstrap.worldEffects, undefined);
  assert.equal(welcome.syncFrame.worldEffects, undefined);
  assert.equal(host.worldEffectsStatus.disabledPeers.p_raw, 'peer_capability_missing');

  // Disconnect guest and advance beyond maxRevisionDeltaLogEntries -> checkpoint reconnect recovers view.
  hub.dropPeer('p_g');
  host._handleClientLeaveOrDropOnHost('p_g', true);
  for (let i = 0; i < 12; i += 1) {
    await host.submitCommand('time/advance', { seconds: 1 });
  }
  const bundlesBefore = hub.sentTo('p_g').filter((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_RECONNECT_BUNDLE).length;
  hub.reconnectPeer('p_g');
  await flush(10);
  const bundles = hub.sentTo('p_g').filter((p) => p.wireType === WIRE_MESSAGE_TYPES.ROOM_RECONNECT_BUNDLE);
  assert.equal(bundles.length, bundlesBefore + 1);
  assert.ok(bundles.at(-1).scopedPartyCheckpoint?.worldEffects);
  assert.equal(bundles.at(-1).syncFrame.worldEffects.mode, 'snapshot');
  assert.deepEqual(guest.worldEffectsView.subjects.map((s) => s.key), [siteB]);

  // Client observe rejects getter, unknown field, dangerous key, NaN, private tag, and cross-world payloads.
  const baseEnv = {
    version: 1,
    roomId: 'room_ex',
    epoch: guest.worldEffectsStatus.epoch,
    seq: guest.worldEffectsStatus.seq + 1,
    frameSeq: guest.worldEffectsStatus.frameSeq + 1,
    worldId,
    revision: guest.worldEffectsView.revision,
    mode: 'update',
    subjects: [],
  };
  let getterRan = false;
  const withGetter = { ...baseEnv };
  Object.defineProperty(withGetter, 'mode', {
    enumerable: true,
    get() {
      getterRan = true;
      return 'update';
    },
  });
  assert.equal(guest._effects.observe(withGetter).ok, false);
  assert.equal(getterRan, false);
  assert.equal(guest._effects.observe({ ...baseEnv, extra: 1 }).ok, false);
  const protoObj = JSON.parse(JSON.stringify(baseEnv));
  Object.defineProperty(protoObj, '__proto__', { value: {}, enumerable: true, configurable: true, writable: true });
  assert.equal(guest._effects.observe(protoObj).ok, false);
  assert.equal(
    guest._effects.observe({ ...baseEnv, subjects: [{ key: siteB, tags: [], values: { heatC: Number.NaN } }] }).ok,
    false
  );
  assert.equal(
    guest._effects.observe({ ...baseEnv, subjects: [{ key: siteB, tags: ['secret'], values: {} }] }).ok,
    false
  );
  assert.equal(
    guest._effects.observe({ ...baseEnv, worldId: otherWorldId, subjects: [] }).ok,
    false
  );
  assert.deepEqual(guest.worldEffectsView.subjects.map((s) => s.key), [siteB]);

  // Host dispose must NEVER dispose externally injected WorldSystems.
  await host.leaveRoom('close');
  assert.equal(systems.disposed, false);
});
