/**
 * @file tests/turn23-resident-party-port.test.js
 * Turn 23 WP-23AN verification suite: room-scoped free resident recruitment,
 * dismissal, hostile encounter transactions, real RaidRoster two-phase
 * reservation, HostRaidEncounter single-start and single-settlement,
 * disconnect/resume with reconnect vault, 4-player vs 24-unit capacity split,
 * cross-room/solo isolation, rollback/cleanup reporting, strict descriptor
 * validation, and dispose lifecycle.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { createActorId, createWorldId } from '../src/core/IdentityIds.js';
import { ResidentInteractions } from '../src/app/ResidentInteractions.js';
import * as ResidentPartyPortModule from '../src/app/ResidentPartyPort.js';
import { createResidentPartyPort } from '../src/app/ResidentPartyPort.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import * as HostRaidEncounterModule from '../src/network/HostRaidEncounter.js';
import { HostRaidEncounter } from '../src/network/HostRaidEncounter.js';
import { MAX_PARTY_PEERS } from '../src/network/WireProtocol.js';
import * as RaidRosterModule from '../src/party/raid/RaidRoster.js';
import { RaidRoster } from '../src/party/raid/RaidRoster.js';
import { RaidRuntime } from '../src/party/raid/RaidRuntime.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';

const WORLD_ID = createWorldId({ deterministicSeed: 'turn23-wp23an-world' });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 'turn23-wp23an-other' });
const ROOM_ID = 'room_wp23an_alpha';
const OTHER_ROOM_ID = 'room_wp23an_beta';
const EPOCH = 'epoch_wp23an_1';
const OTHER_EPOCH = 'epoch_wp23an_2';

const HOST_ID = createActorId({ deterministicSeed: 'wp23an-host' });
const GUEST_A_ID = createActorId({ deterministicSeed: 'wp23an-guest-a' });
const GUEST_B_ID = createActorId({ deterministicSeed: 'wp23an-guest-b' });
const GUEST_C_ID = createActorId({ deterministicSeed: 'wp23an-guest-c' });
const GUEST_D_ID = createActorId({ deterministicSeed: 'wp23an-guest-d' });

function makeScope(overrides = {}) {
  return { worldId: WORLD_ID, roomId: ROOM_ID, epoch: EPOCH, ...overrides };
}

function makePos(x = 0, z = 0, y = 0) {
  return { x, y, z };
}

function makeFrame(tick, { revision = tick, hour = 10, secOffset = 0, worldId = WORLD_ID } = {}) {
  const gameSeconds = 86400 + hour * 3600 + secOffset;
  const secondOfDay = (hour * 3600 + secOffset) % 86400;
  return {
    tick,
    revision,
    simMs: tick * 50,
    dtMs: 50,
    gameSeconds,
    gameSec: gameSeconds,
    weather: 'clear',
    worldId,
    date: {
      day: 1,
      dayOfSeason: 1,
      season: 'spring',
      year: 1,
      hour,
      minute: 0,
      second: secOffset % 60,
      secondOfDay,
      phase: 'morning',
    },
    interval: null,
  };
}

function makeEntity(id, opts = {}) {
  return {
    id,
    kind: opts.kind ?? 'npc',
    name: opts.name ?? id,
    classId: opts.classId ?? 'fighter',
    residentId: opts.residentId ?? null,
    factionId: opts.factionId ?? 'independent',
    recruitable: opts.recruitable ?? true,
    removed: false,
    alive: opts.alive ?? true,
    animState: opts.animState ?? 'idle',
    domainId: opts.domainId ?? SpatialDomainId.OVERWORLD,
    floorId: opts.floorId ?? 0,
    courage: opts.courage ?? 0.6,
    stats: opts.stats ?? { role: 'SUPPORT', squadIndex: 0 },
    mesh: {
      visible: true,
      position: makePos(opts.x ?? 1, opts.z ?? 0, opts.y ?? 0),
    },
  };
}

function makeSceneAdapter(overrides = {}) {
  const entities = new Map();
  const factions = new Map();
  const removed = new Map();
  const restoreCounts = new Map();
  const log = [];
  let disposed = false;

  const adapter = {
    entities,
    factions,
    removed,
    restoreCounts,
    log,
    seed(npcId, data = {}) {
      entities.set(npcId, { npcId, position: makePos(1, 0, 0), ...data });
      factions.set(npcId, data.faction ?? 'neutral');
    },
    setFaction(npcId, faction, meta) {
      log.push(['setFaction', npcId, faction, meta?.reason ?? null]);
      if (overrides.onSetFaction) {
        const res = overrides.onSetFaction(npcId, faction, meta);
        if (res !== undefined) return res;
      }
      factions.set(npcId, faction);
      return { ok: true };
    },
    removeEntity(npcId, meta) {
      log.push(['removeEntity', npcId, meta?.reason ?? null]);
      if (overrides.onRemoveEntity) {
        const res = overrides.onRemoveEntity(npcId, meta);
        if (res !== undefined) return res;
      }
      const snap = entities.get(npcId) ?? { npcId };
      entities.delete(npcId);
      removed.set(npcId, structuredClone(snap));
      return { ok: true, snap: structuredClone(snap) };
    },
    restoreEntity(npcId, meta) {
      log.push(['restoreEntity', npcId, meta?.reason ?? null, meta?.origin?.position ?? null]);
      if (overrides.onRestoreEntity) {
        const res = overrides.onRestoreEntity(npcId, meta);
        if (res !== undefined) return res;
      }
      restoreCounts.set(npcId, (restoreCounts.get(npcId) ?? 0) + 1);
      const restored = { npcId, origin: meta?.origin ?? null };
      entities.set(npcId, restored);
      removed.delete(npcId);
      return { ok: true };
    },
    isDead: overrides.isDead ?? undefined,
    dispose() {
      disposed = true;
    },
    getDisposed() {
      return disposed;
    },
  };
  return adapter;
}

function makeDirectCtx(verb, npcId, {
  commandId = `cmd_${verb}_${npcId}`,
  actorId = GUEST_A_ID,
  peerId = 'peer_a',
  scope = makeScope(),
  x = 2,
  y = 0,
  z = 3,
  domainId = SpatialDomainId.OVERWORLD,
  floorId = 0,
  role = 'SUPPORT',
  squadIndex = 0,
  questProtected = false,
  courage = 0.6,
  status = 'active',
  stance = 'NEUTRAL',
  faction = 'neutral',
  factionId = null,
  recruitable,
  npcOverrides = {},
  actorOverrides = {},
  ctxOverrides = {},
} = {}) {
  return {
    commandId,
    scope,
    actor: {
      actorId,
      peerId,
      position: makePos(0, 0, 0),
      domainId: SpatialDomainId.OVERWORLD,
      floorId: 0,
      ...actorOverrides,
    },
    npcId,
    residentId: null,
    inventoryId: npcId,
    intent: { v: 1, npcId, verb, expectedRevision: 0 },
    npc: {
      npcId,
      position: makePos(x, z, y),
      domainId,
      floorId,
      role,
      squadIndex,
      questProtected,
      courage,
      status,
      stance,
      faction,
      ...(factionId !== null ? { factionId } : null),
      ...(recruitable !== undefined ? { recruitable } : null),
      ...npcOverrides,
    },
    ...ctxOverrides,
  };
}

function makeIntegratedFixture(t, { maxCompanions, maxCompanionsPerPlayer, overlayFor, adapterOverrides } = {}) {
  const hero = {
    id: 'offline_hero_0',
    name: 'OfflineHero',
    faction: 'party',
    position: makePos(0, 0, 0),
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    hp: 30,
    maxHp: 30,
  };
  let partyTouches = 0;
  const backingParty = [hero];
  const spatial = {
    revision: 1,
    check: () => ({ ok: true, visible: true, revision: 1 }),
  };
  const game = {
    activeWorldId: WORLD_ID,
    worldRevision: 1,
    worldEntities: [],
    party: backingParty,
    activePaths: new Set(),
    combat: { inCombat: false, combatants: new Map() },
    spatialWorld: { revision: 1 },
    worldPorts: { spatial, seed: { residents: true } },
    multiplayerRuntime: {
      session: {
        roomId: ROOM_ID,
        worldId: WORLD_ID,
        epoch: EPOCH,
        role: 'host',
        isHost: true,
        disposed: false,
      },
    },
    _rebuildInteractableCache() {},
    _syncHud() {},
    _beginCombatEncounterWithNearby() {},
  };
  const soloRaid = new RaidRuntime('solo_raid', hero.id);
  const residents = new ResidentInteractions(game, soloRaid, {
    spatial,
    seed: { residents: true },
  });

  const roomRaid = new RaidRuntime(`room_${ROOM_ID}`, HOST_ID);
  const adapter = makeSceneAdapter(adapterOverrides);
  const vault = new Map([
    ['peer_host', { peerId: 'peer_host', actorId: HOST_ID, reconnectToken: 'tok_host' }],
    ['peer_a', { peerId: 'peer_a', actorId: GUEST_A_ID, reconnectToken: 'tok_a' }],
    ['peer_b', { peerId: 'peer_b', actorId: GUEST_B_ID, reconnectToken: 'tok_b' }],
  ]);
  const combat = new CombatService({ deterministicSeed: 'wp23an-combat' });
  let nowMs = 1000;
  let liveScope = makeScope();

  const partyPort = createResidentPartyPort({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    commanderId: HOST_ID,
    raid: roomRaid,
    combat,
    entityAdapter: adapter,
    reconnectVault: vault,
    reconnectTtlMs: 5000,
    clock: { now: () => nowMs },
    getRoomScope: () => liveScope,
    getQuestOverlay: overlayFor ?? null,
    ...(maxCompanions !== undefined ? { maxCompanions } : null),
    ...(maxCompanionsPerPlayer !== undefined ? { maxCompanionsPerPlayer } : null),
    players: [
      { actorId: HOST_ID, peerId: 'peer_host', position: makePos(0, 0, 0) },
      { actorId: GUEST_A_ID, peerId: 'peer_a', position: makePos(0.5, 0, 0) },
      { actorId: GUEST_B_ID, peerId: 'peer_b', position: makePos(0.8, 0, 0) },
    ],
  });

  const actors = new Map([
    [HOST_ID, { actorId: HOST_ID, peerId: 'peer_host', connected: true, alive: true, position: makePos(0, 0, 0), domainId: SpatialDomainId.OVERWORLD, floorId: 0 }],
    [GUEST_A_ID, { actorId: GUEST_A_ID, peerId: 'peer_a', connected: true, alive: true, position: makePos(0.5, 0, 0), domainId: SpatialDomainId.OVERWORLD, floorId: 0 }],
    [GUEST_B_ID, { actorId: GUEST_B_ID, peerId: 'peer_b', connected: true, alive: true, position: makePos(0.8, 0, 0), domainId: SpatialDomainId.OVERWORLD, floorId: 0 }],
  ]);

  const npcScout = makeEntity('npc_scout', { x: 1.5, z: 0.5, stats: { role: 'DPS', squadIndex: 0 } });
  const npcEnvoy = makeEntity('npc_envoy', { x: 1.2, z: -0.2, stats: { role: 'SUPPORT', squadIndex: 0 } });
  const npcMiller = makeEntity('npc_miller', { x: 2.0, z: 0, courage: 0.1, stats: { role: 'HEALER', squadIndex: 1 } });
  game.worldEntities.push(npcScout, npcEnvoy, npcMiller);
  adapter.seed('npc_scout', { position: makePos(1.5, 0.5, 0) });
  adapter.seed('npc_envoy', { position: makePos(1.2, -0.2, 0) });
  adapter.seed('npc_miller', { position: makePos(2.0, 0, 0) });
  residents.step(makeFrame(1));

  // Trap offline game.party after solo indexing.
  game.party = new Proxy(backingParty, {
    get(target, prop) {
      if (prop === '0' || prop === 'push' || prop === 'splice') {
        partyTouches += 1;
        throw new Error('offline game.party must not be accessed or mutated');
      }
      return Reflect.get(target, prop);
    },
    set() {
      partyTouches += 1;
      throw new Error('offline game.party must not be mutated');
    },
  });

  const auth = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
    getQuestOverlay: overlayFor ?? (id => (id === 'npc_envoy' ? { blockedVerbs: ['fight'], recruitable: false } : null)),
    party: partyPort,
    clock: { now: () => nowMs, getTick: () => 1, getGameSec: () => Math.floor(nowMs / 1000) },
  });

  t.after(() => {
    auth.dispose();
    partyPort.dispose();
    residents.brain.dispose();
    combat.dispose();
  });

  return {
    game,
    backingParty,
    getPartyTouches: () => partyTouches,
    residents,
    soloRaid,
    roomRaid,
    adapter,
    vault,
    combat,
    partyPort,
    auth,
    actors,
    setNow: ms => { nowMs = ms; },
    setLiveScope: s => { liveScope = s; },
  };
}

test('exact named export surface and frozen descriptor-safe handle', () => {
  assert.deepEqual(Object.keys(ResidentPartyPortModule).sort(), ['createResidentPartyPort']);
  assert.deepEqual(Object.keys(RaidRosterModule).sort(), ['RaidRoster']);
  assert.deepEqual(Object.keys(HostRaidEncounterModule).sort(), ['HostRaidEncounter']);

  const port = createResidentPartyPort(makeScope());
  assert.equal(Object.isFrozen(port), true);
  for (const key of Reflect.ownKeys(port)) {
    assert.equal(typeof key, 'string');
    const desc = Object.getOwnPropertyDescriptor(port, key);
    assert.equal(desc.enumerable, true);
    assert.equal('value' in desc, true);
    assert.equal(typeof desc.value, 'function');
    assert.equal(Object.prototype.toString.call(desc.value), '[object Function]');
  }
  assert.equal(Object.prototype.hasOwnProperty.call(port, 'then'), false);
  port.dispose();
});

test('two players racing for the same free resident: reserve, block rival, abort/retry, commit, never mutate offline party', t => {
  const fx = makeIntegratedFixture(t);
  const { auth, partyPort, roomRaid, adapter } = fx;

  const beforeRev = roomRaid.roster.revision;
  const beforeSave = roomRaid.roster.serialize();

  // Guest A prepares recruit -> reserves real seat without mutating committed roster or scene.
  const prepA = auth.prepare({
    commandId: 'cmd_rec_a',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_scout', verb: 'recruit', expectedRevision: 0 },
  });
  assert.equal(prepA.ok, true);
  assert.equal(roomRaid.roster.revision, beforeRev);
  assert.deepEqual(roomRaid.roster.serialize(), beforeSave);
  assert.equal(roomRaid.roster.list().some(s => s.actorId === 'npc_scout'), false);
  assert.equal(roomRaid.roster.listReservations().length, 1);
  assert.equal(roomRaid.roster.listReservations()[0].actorId, 'npc_scout');
  assert.equal(partyPort.getRecruited('npc_scout'), null);
  assert.equal(adapter.log.length, 0);

  // Direct roster.join for the reserved actor or companion is rejected.
  const directCollide = roomRaid.roster.join({
    commandId: 'cmd_direct_collide',
    actorId: 'npc_scout',
    controller: 'npc_ai',
    peerId: null,
    companionId: 'npc_scout',
    role: 'DPS',
    squadIndex: 0,
    expectedRevision: beforeRev,
  });
  assert.equal(directCollide.ok, false);
  assert.equal(directCollide.code, 'DUPLICATE_ACTOR');

  // Guest B races for the same free resident -> rejected.
  const prepB1 = auth.prepare({
    commandId: 'cmd_rec_b1',
    actorId: GUEST_B_ID,
    peerId: 'peer_b',
    intent: { v: 1, npcId: 'npc_scout', verb: 'recruit', expectedRevision: 0 },
  });
  assert.equal(prepB1.ok, false);
  assert.equal(prepB1.code, 'ALREADY_RESERVED');
  assert.equal(prepB1.reason, 'already_reserved');

  // Guest A aborts -> reservation released cleanly.
  const abortA = prepA.abort();
  assert.equal(abortA.ok, true);
  assert.equal(roomRaid.roster.listReservations().length, 0);
  assert.equal(roomRaid.roster.revision, beforeRev);

  // Guest B now prepares and commits.
  const prepB2 = auth.prepare({
    commandId: 'cmd_rec_b2',
    actorId: GUEST_B_ID,
    peerId: 'peer_b',
    intent: { v: 1, npcId: 'npc_scout', verb: 'recruit', expectedRevision: 0 },
  });
  assert.equal(prepB2.ok, true);
  const commitB = prepB2.commit();
  assert.equal(commitB.ok, true);
  assert.deepEqual(commitB.removed, ['npc_scout']);

  // Seat committed, faction switched, entity removed from room scene.
  const seat = roomRaid.roster.list().find(s => s.actorId === 'npc_scout');
  assert.ok(seat);
  assert.equal(seat.controller, 'npc_ai');
  assert.equal(seat.peerId, null);
  assert.equal(seat.companionId, 'npc_scout');
  assert.equal(adapter.factions.get('npc_scout'), 'party');
  assert.equal(adapter.entities.has('npc_scout'), false);

  const rec = partyPort.getRecruited('npc_scout');
  assert.equal(rec.ownerActorId, GUEST_B_ID);
  assert.equal(rec.status, 'recruited');
  assert.deepEqual(rec.position, { x: 1.5, y: 0, z: 0.5 });

  // Second recruit attempt by Guest A is rejected.
  const prepA2 = auth.prepare({
    commandId: 'cmd_rec_a2',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_scout', verb: 'recruit', expectedRevision: 1 },
  });
  assert.equal(prepA2.ok, false);
  assert.equal(prepA2.code, 'ALREADY_JOINED');

  // Offline party and offline worldEntities untouched.
  assert.equal(fx.getPartyTouches(), 0);
  assert.equal(fx.backingParty.length, 1);
  assert.equal(fx.soloRaid.roster.list().length, 0);
});

test('leave returns companion to exact origin once; wrong owner rejected; rebound authority sees getRecruited', t => {
  const fx = makeIntegratedFixture(t);
  const { auth, partyPort, roomRaid, adapter, residents, actors } = fx;

  const recTx = auth.prepare({
    commandId: 'cmd_rec_1',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_scout', verb: 'recruit', expectedRevision: 0 },
  });
  assert.equal(recTx.commit().ok, true);

  // Wrong owner cannot dismiss.
  const wrongLeave = auth.prepare({
    commandId: 'cmd_leave_wrong',
    actorId: GUEST_B_ID,
    peerId: 'peer_b',
    intent: { v: 1, npcId: 'npc_scout', verb: 'leave', expectedRevision: 1 },
  });
  assert.equal(wrongLeave.ok, false);
  assert.equal(wrongLeave.code, 'NOT_OWNER');

  // Direct wrong owner rejected too.
  const directWrong = partyPort.prepareLeave(makeDirectCtx('leave', 'npc_scout', {
    commandId: 'cmd_leave_wrong_direct',
    actorId: GUEST_B_ID,
    peerId: 'peer_b',
  }));
  assert.equal(directWrong.ok, false);
  assert.equal(directWrong.code, 'NOT_OWNER');

  // Rebind a fresh authority (simulating authority rebuild) -> discovers companion via getRecruited.
  const auth2 = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
    party: partyPort,
  });
  t.after(() => auth2.dispose());

  const leaveTx = auth2.prepare({
    commandId: 'cmd_leave_ok',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_scout', verb: 'leave', expectedRevision: 0 },
  });
  assert.equal(leaveTx.ok, true);
  // Before commit, still recruited.
  assert.equal(roomRaid.roster.list().some(s => s.actorId === 'npc_scout'), true);
  assert.equal(adapter.restoreCounts.get('npc_scout') ?? 0, 0);

  const leaveCommit = leaveTx.commit();
  assert.equal(leaveCommit.ok, true);
  assert.equal(leaveCommit.publicRows[0].status, 'active');
  assert.deepEqual(leaveCommit.publicRows[0].position, { x: 1.5, y: 0, z: 0.5 });
  assert.equal(roomRaid.roster.list().some(s => s.actorId === 'npc_scout'), false);
  assert.equal(partyPort.getRecruited('npc_scout'), null);
  assert.equal(adapter.factions.get('npc_scout'), 'neutral');
  assert.equal(adapter.restoreCounts.get('npc_scout'), 1);

  // Second leave rejected without duplicate restore.
  const leaveAgain = partyPort.prepareLeave(makeDirectCtx('leave', 'npc_scout', {
    commandId: 'cmd_leave_again',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
  }));
  assert.equal(leaveAgain.ok, false);
  assert.equal(leaveAgain.code, 'NOT_JOINED');
  assert.equal(adapter.restoreCounts.get('npc_scout'), 1);

  // Alive returned NPC can be recruited again later.
  const reRecruit = partyPort.prepareRecruit(makeDirectCtx('recruit', 'npc_scout', {
    commandId: 'cmd_rec_again',
    actorId: GUEST_B_ID,
    peerId: 'peer_b',
    x: 1.5,
    z: 0.5,
  }));
  assert.equal(reRecruit.ok, true);
  assert.equal(reRecruit.commit().ok, true);
});

test('temporary disconnect preserves seat via reconnect vault, resume restores, timeout returns alive once, dead never duplicated', () => {
  const roster = new RaidRoster({ raidId: `room_${ROOM_ID}`, commanderId: HOST_ID });
  const adapter = makeSceneAdapter();
  adapter.seed('npc_c1', { position: makePos(3, 4, 0) });
  adapter.seed('npc_c2', { position: makePos(5, 6, 0) });
  adapter.seed('npc_pending', { position: makePos(7, 8, 0) });
  const vault = new Map([
    ['peer_a', { peerId: 'peer_a', actorId: GUEST_A_ID, reconnectToken: 'tok_secret_a' }],
  ]);
  let nowMs = 1000;
  const port = createResidentPartyPort({
    ...makeScope(),
    commanderId: HOST_ID,
    roster,
    entityAdapter: adapter,
    reconnectVault: vault,
    reconnectTtlMs: 4000,
    clock: () => nowMs,
    players: [
      { actorId: HOST_ID, peerId: 'peer_host' },
      { actorId: GUEST_A_ID, peerId: 'peer_a' },
    ],
  });

  // Recruit c1, c2 and leave one pending tx for npc_pending.
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_c1', { commandId: 'r1', x: 3, z: 4 })).commit().ok, true);
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_c2', { commandId: 'r2', x: 5, z: 6 })).commit().ok, true);
  const pendingTx = port.prepareRecruit(makeDirectCtx('recruit', 'npc_pending', { commandId: 'r3', x: 7, z: 8 }));
  assert.equal(pendingTx.ok, true);

  // Disconnect without vault entry fails closed when preserveSession=true.
  const noVault = port.disconnect({ peerId: 'peer_host', actorId: HOST_ID, preserveSession: true });
  assert.equal(noVault.ok, false);
  assert.equal(noVault.code, 'NO_RECONNECT_VAULT');

  // Disconnect peer_a with preserveSession=true -> pending aborted, human seat handed off, c1/c2 preserved.
  const disc1 = port.disconnect({ peerId: 'peer_a', preserveSession: true });
  assert.equal(disc1.ok, true);
  assert.equal(disc1.preserved, true);
  assert.deepEqual(disc1.preservedNpcIds, ['npc_c1', 'npc_c2']);
  assert.deepEqual(disc1.returnedNpcIds, []);
  assert.equal(disc1.expiresAtMs, 5000);
  assert.equal(roster.listReservations().length, 0);
  assert.equal(pendingTx.commit().code, 'TX_ABORTED');
  const humanSlot = roster.list().find(s => s.actorId === GUEST_A_ID);
  assert.equal(humanSlot.controller, 'npc_ai');
  assert.equal(humanSlot.peerId, null);
  assert.equal(adapter.restoreCounts.get('npc_c1') ?? 0, 0);
  assert.equal(adapter.restoreCounts.get('npc_c2') ?? 0, 0);

  // Disconnected actor cannot recruit.
  const whileDisc = port.prepareRecruit(makeDirectCtx('recruit', 'npc_pending', { commandId: 'r4' }));
  assert.equal(whileDisc.ok, false);
  assert.equal(whileDisc.code, 'DISCONNECTED');

  // Wrong actor / wrong token / wrong scope resume rejected.
  assert.equal(port.resume({ peerId: 'peer_a', actorId: GUEST_B_ID, reconnectToken: 'tok_secret_a' }).code, 'INVALID_OWNER');
  assert.equal(port.resume({ peerId: 'peer_a', reconnectToken: 'wrong_tok' }).code, 'INVALID_RECONNECT_TOKEN');
  assert.equal(port.resume({ peerId: 'peer_a', reconnectToken: 'tok_secret_a', scope: makeScope({ roomId: OTHER_ROOM_ID }) }).code, 'SCOPE_MISMATCH');

  // Valid resume before TTL restores control and companions without duplicating seats or restoring to scene.
  nowMs = 3000;
  const seatsBeforeResume = roster.list().length;
  const res1 = port.resume({ peerId: 'peer_a', reconnectToken: 'tok_secret_a' });
  assert.equal(res1.ok, true);
  assert.deepEqual(res1.restoredNpcIds, ['npc_c1', 'npc_c2']);
  assert.equal(roster.list().length, seatsBeforeResume);
  const restoredHuman = roster.list().find(s => s.actorId === GUEST_A_ID);
  assert.equal(restoredHuman.controller, 'human');
  assert.equal(restoredHuman.peerId, 'peer_a');
  assert.equal(adapter.restoreCounts.get('npc_c1') ?? 0, 0);

  // Disconnect again; c2 dies while preserved.
  const disc2 = port.disconnect({ peerId: 'peer_a', preserveSession: true });
  assert.equal(disc2.ok, true);
  assert.equal(disc2.expiresAtMs, 7000);
  const deadRes = port.markCompanionDead({ npcId: 'npc_c2', reason: 'slain' });
  assert.equal(deadRes.ok, true);
  assert.equal(roster.list().some(s => s.actorId === 'npc_c2'), false);
  assert.equal(adapter.restoreCounts.get('npc_c2') ?? 0, 0);

  // Sweep before expiry does nothing.
  nowMs = 7000;
  const sweepEarly = port.sweepExpired();
  assert.deepEqual(sweepEarly.expiredPeerIds, []);

  // Sweep after expiry returns c1 ONCE, skips dead c2.
  nowMs = 7001;
  const sweep1 = port.sweepExpired();
  assert.equal(sweep1.ok, true);
  assert.deepEqual(sweep1.expiredPeerIds, ['peer_a']);
  assert.deepEqual(sweep1.returnedNpcIds, ['npc_c1']);
  assert.deepEqual(sweep1.skippedDeadNpcIds, ['npc_c2']);
  assert.equal(adapter.restoreCounts.get('npc_c1'), 1);
  assert.equal(adapter.restoreCounts.get('npc_c2') ?? 0, 0);

  // Repeated sweep, permanent disconnect, and dispose never duplicate c1 or resurrect c2.
  assert.deepEqual(port.sweepExpired().returnedNpcIds, []);
  port.disconnect({ peerId: 'peer_a', actorId: GUEST_A_ID, preserveSession: false });
  assert.equal(adapter.restoreCounts.get('npc_c1'), 1);
  assert.equal(adapter.restoreCounts.get('npc_c2') ?? 0, 0);

  // Dead c2 cannot be re-recruited, left, or fought.
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_c2', { commandId: 'r_dead', actorId: HOST_ID, peerId: 'peer_host' })).reason, 'npc_dead');
  assert.equal(port.prepareLeave(makeDirectCtx('leave', 'npc_c2', { commandId: 'l_dead', actorId: GUEST_A_ID, peerId: 'peer_a' })).reason, 'npc_dead');
  assert.equal(port.prepareFight(makeDirectCtx('fight', 'npc_c2', { commandId: 'f_dead', actorId: HOST_ID, peerId: 'peer_host' })).reason, 'npc_dead');

  // Vault entry was never mutated by read-only port.
  assert.equal(vault.get('peer_a').reconnectToken, 'tok_secret_a');
  port.dispose();
  assert.equal(adapter.restoreCounts.get('npc_c1'), 1);
  assert.equal(adapter.restoreCounts.get('npc_c2') ?? 0, 0);
});

test('resume after TTL expires returns RECONNECT_EXPIRED and releases alive companions once', () => {
  const adapter = makeSceneAdapter();
  adapter.seed('npc_c1', { position: makePos(1, 2, 0) });
  const port = createResidentPartyPort({
    ...makeScope(),
    entityAdapter: adapter,
    reconnectTtlMs: 1000,
    players: [{ actorId: GUEST_A_ID, peerId: 'peer_a' }],
  });
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_c1', { commandId: 'r1' })).commit().ok, true);
  assert.equal(port.disconnect({ peerId: 'peer_a', nowMs: 100 }).ok, true);
  const late = port.resume({ peerId: 'peer_a', nowMs: 1101 });
  assert.equal(late.ok, false);
  assert.equal(late.code, 'RECONNECT_EXPIRED');
  assert.deepEqual(late.returnedNpcIds, ['npc_c1']);
  assert.equal(adapter.restoreCounts.get('npc_c1'), 1);
  port.dispose();
  assert.equal(adapter.restoreCounts.get('npc_c1'), 1);
});

test('quest-protected residents cannot be fought or recruited; companions cannot be fought', t => {
  const fx = makeIntegratedFixture(t);
  const { auth, partyPort, combat } = fx;

  // Integrated via ResidentAuthority.
  const fightAuth = auth.prepare({
    commandId: 'cmd_fight_envoy',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_envoy', verb: 'fight', expectedRevision: 0 },
  });
  assert.equal(fightAuth.ok, false);
  assert.equal(fightAuth.code, 'PROTECTED');
  assert.equal(combat.engine.inCombat, false);

  // Direct calls covering npc.questProtected, eligibility.questProtected, isQuestProtected, getQuestOverlay, throwing hook.
  assert.equal(partyPort.prepareFight(makeDirectCtx('fight', 'npc_scout', { commandId: 'f1', questProtected: true })).code, 'PROTECTED');
  assert.equal(partyPort.prepareFight(makeDirectCtx('fight', 'npc_scout', {
    commandId: 'f2',
    ctxOverrides: { eligibility: { ok: true, verb: 'fight', questProtected: true } },
  })).code, 'PROTECTED');
  assert.equal(partyPort.prepareRecruit(makeDirectCtx('recruit', 'npc_scout', { commandId: 'rq1', questProtected: true })).code, 'PROTECTED');

  const hookPort = createResidentPartyPort({
    ...makeScope(),
    combat,
    isQuestProtected: id => {
      if (id === 'npc_throw') throw new Error('boom');
      return id === 'npc_guard';
    },
    getQuestOverlay: id => (id === 'npc_ov' ? {} : null),
  });
  assert.equal(hookPort.prepareFight(makeDirectCtx('fight', 'npc_guard', { commandId: 'fh1' })).code, 'PROTECTED');
  assert.equal(hookPort.prepareFight(makeDirectCtx('fight', 'npc_throw', { commandId: 'fh2' })).code, 'PROTECTED');
  assert.equal(hookPort.prepareFight(makeDirectCtx('fight', 'npc_ov', { commandId: 'fh3' })).code, 'PROTECTED');
  assert.equal(hookPort.prepareRecruit(makeDirectCtx('recruit', 'npc_ov', { commandId: 'rh1' })).code, 'PROTECTED');
  hookPort.dispose();

  // Cannot fight own recruited companion.
  assert.equal(partyPort.prepareRecruit(makeDirectCtx('recruit', 'npc_scout', { commandId: 'rs1' })).commit().ok, true);
  assert.equal(partyPort.prepareFight(makeDirectCtx('fight', 'npc_scout', { commandId: 'fs1' })).code, 'ALREADY_JOINED');
  assert.equal(combat.engine.inCombat, false);
});

test('distinguishes 4-player connection limit from 24-unit combat capacity and companion caps', () => {
  assert.equal(MAX_PARTY_PEERS, 4);
  // Reject maxPlayers > 4 and maxCombatCapacity > 24.
  assert.equal(createResidentPartyPort({ ...makeScope(), maxPlayers: 5 }).getCapacity().reason, 'player_limit_exceeds_max');
  assert.equal(createResidentPartyPort({ ...makeScope(), maxCombatCapacity: 25 }).getCapacity().reason, 'capacity_exceeds_max');

  const roster = new RaidRoster({ raidId: `room_${ROOM_ID}`, commanderId: HOST_ID });
  const port = createResidentPartyPort({ ...makeScope(), commanderId: HOST_ID, roster });

  const four = [
    { actorId: HOST_ID, peerId: 'peer_1' },
    { actorId: GUEST_A_ID, peerId: 'peer_2' },
    { actorId: GUEST_B_ID, peerId: 'peer_3' },
    { actorId: GUEST_C_ID, peerId: 'peer_4' },
  ];
  for (const p of four) {
    assert.equal(port.registerPlayer(p).ok, true);
  }

  // 5th player rejected even though only 4/24 combat seats are used.
  const fifth = port.registerPlayer({ actorId: GUEST_D_ID, peerId: 'peer_5' });
  assert.equal(fifth.ok, false);
  assert.equal(fifth.code, 'ROOM_PLAYERS_FULL');
  assert.equal(fifth.reason, 'player_connection_limit');

  // 4 connected players can still recruit 20 NPC companions across squads A..D (total 24).
  for (let i = 1; i <= 20; i += 1) {
    const owner = four[(i - 1) % 4];
    const tx = port.prepareRecruit(makeDirectCtx('recruit', `npc_ally_${i}`, {
      commandId: `cmd_cap_${i}`,
      actorId: owner.actorId,
      peerId: owner.peerId,
      squadIndex: 0, // intentionally request squad 0 to verify spill into squads 1..3
    }));
    assert.equal(tx.ok, true, `expected recruit ${i} to succeed, got ${tx.reason}`);
    assert.equal(tx.commit().ok, true);
  }
  const cap = port.getCapacity();
  assert.equal(cap.connectedPlayers, 4);
  assert.equal(cap.companions, 20);
  assert.equal(cap.totalSeatsUsed, 24);
  assert.equal(roster.list().length, 24);

  // 21st NPC companion rejected (25 > 24).
  const overflow = port.prepareRecruit(makeDirectCtx('recruit', 'npc_ally_21', {
    commandId: 'cmd_cap_21',
    actorId: HOST_ID,
    peerId: 'peer_1',
  }));
  assert.equal(overflow.ok, false);
  assert.equal(overflow.code, 'PARTY_FULL');
  assert.equal(overflow.reason, 'combat_capacity_full');

  // Preserved disconnect still holds player connection slot against 5th player.
  assert.equal(port.disconnect({ peerId: 'peer_4', preserveSession: true }).ok, true);
  assert.equal(port.getCapacity().preservedPlayers, 1);
  assert.equal(port.registerPlayer({ actorId: GUEST_D_ID, peerId: 'peer_5' }).code, 'ROOM_PLAYERS_FULL');

  // Permanent removal frees player slot and returns peer_4's companions, letting peer_5 join.
  assert.equal(port.removePlayer({ peerId: 'peer_4' }).ok, true);
  assert.equal(port.registerPlayer({ actorId: GUEST_D_ID, peerId: 'peer_5' }).ok, true);
  port.dispose();

  // Separate maxCompanions and maxCompanionsPerPlayer.
  const subCap = createResidentPartyPort({
    ...makeScope(),
    maxCompanions: 2,
    maxCompanionsPerPlayer: 1,
    players: [
      { actorId: GUEST_A_ID, peerId: 'peer_a' },
      { actorId: GUEST_B_ID, peerId: 'peer_b' },
    ],
  });
  assert.equal(subCap.prepareRecruit(makeDirectCtx('recruit', 'npc_1', { commandId: 's1', actorId: GUEST_A_ID, peerId: 'peer_a' })).commit().ok, true);
  assert.equal(subCap.prepareRecruit(makeDirectCtx('recruit', 'npc_2', { commandId: 's2', actorId: GUEST_A_ID, peerId: 'peer_a' })).reason, 'player_companion_limit_reached');
  assert.equal(subCap.prepareRecruit(makeDirectCtx('recruit', 'npc_2', { commandId: 's3', actorId: GUEST_B_ID, peerId: 'peer_b' })).commit().ok, true);
  assert.equal(subCap.prepareRecruit(makeDirectCtx('recruit', 'npc_3', { commandId: 's4', actorId: GUEST_B_ID, peerId: 'peer_b' })).reason, 'companion_limit_reached');
  subCap.dispose();
});

test('prevents cross-room, cross-world, stale epoch carry-out and rejects guest/solo authority', () => {
  assert.equal(createResidentPartyPort({ ...makeScope(), authority: 'guest' }).getCapacity().reason, 'guest_authority_forbidden');
  assert.equal(createResidentPartyPort({ ...makeScope(), authority: 'solo' }).getCapacity().reason, 'not_host_authority');

  let liveScope = makeScope();
  const vault = new Map([
    ['peer_a', { peerId: 'peer_a', actorId: GUEST_A_ID, reconnectToken: 'tok_a', roomId: OTHER_ROOM_ID }],
  ]);
  const port = createResidentPartyPort({
    ...makeScope(),
    getRoomScope: () => liveScope,
    reconnectVault: vault,
    players: [{ actorId: GUEST_A_ID, peerId: 'peer_a' }],
  });

  // Wrong room/world/epoch on prepare rejected.
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_x', { commandId: 'x1', scope: makeScope({ roomId: OTHER_ROOM_ID }) })).reason, 'cross_room_identity');
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_x', { commandId: 'x2', scope: makeScope({ worldId: OTHER_WORLD_ID }) })).reason, 'cross_world_identity');
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_x', { commandId: 'x3', scope: makeScope({ epoch: OTHER_EPOCH }) })).reason, 'stale_epoch');

  // Vault bound to another room blocks resume.
  assert.equal(port.disconnect({ peerId: 'peer_a', preserveSession: true }).ok, true);
  assert.equal(port.resume({ peerId: 'peer_a', reconnectToken: 'tok_a' }).reason, 'cross_room_identity');
  vault.set('peer_a', { peerId: 'peer_a', actorId: GUEST_A_ID, reconnectToken: 'tok_a', roomId: ROOM_ID });
  assert.equal(port.resume({ peerId: 'peer_a', reconnectToken: 'tok_a' }).ok, true);

  // Recruit then drift live room scope -> readouts return empty/null and commit aborts.
  const tx1 = port.prepareRecruit(makeDirectCtx('recruit', 'npc_x', { commandId: 'x4' }));
  assert.equal(tx1.commit().ok, true);
  const tx2 = port.prepareRecruit(makeDirectCtx('recruit', 'npc_y', { commandId: 'x5' }));
  assert.equal(tx2.ok, true);
  liveScope = makeScope({ epoch: OTHER_EPOCH });
  assert.equal(tx2.commit().reason, 'stale_epoch');
  assert.equal(port.getRecruited('npc_x'), null);
  assert.deepEqual(port.getRaidCompanions(), []);
  assert.equal(port.prepareLeave(makeDirectCtx('leave', 'npc_x', { commandId: 'x6' })).reason, 'stale_epoch');

  // Forbidden carry-out/override keys rejected.
  liveScope = makeScope();
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_z', { commandId: 'x7', ctxOverrides: { carryOut: true } })).reason, 'forbidden_override_field');
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_z', { commandId: 'x8', ctxOverrides: { exportToSolo: true } })).reason, 'forbidden_override_field');
  port.dispose();
});

test('failure rollback restores roster, faction, scene, and preserves unrelated reservations; reports cleanup errors', () => {
  // Non-reversible entityAdapter rejected at construction.
  const badAdapterPort = createResidentPartyPort({
    ...makeScope(),
    entityAdapter: { removeEntity: () => ({ ok: true }) },
  });
  assert.equal(badAdapterPort.getCapacity().reason, 'non_reversible_entity_adapter');

  // Recruit commit failure on removeEntity rolls back faction + roster.
  let failRemove = true;
  let failRestore = false;
  const roster = new RaidRoster({ raidId: `room_${ROOM_ID}`, commanderId: HOST_ID });
  const adapter = makeSceneAdapter({
    onRemoveEntity: () => { if (failRemove) throw new Error('scene_locked'); },
    onRestoreEntity: () => { if (failRestore) throw new Error('restore_boom'); },
  });
  adapter.seed('npc_a');
  adapter.seed('npc_b');
  const port = createResidentPartyPort({ ...makeScope(), roster, entityAdapter: adapter });

  const beforeSave = roster.serialize();
  const txA = port.prepareRecruit(makeDirectCtx('recruit', 'npc_a', { commandId: 'fa1' }));
  const txB = port.prepareRecruit(makeDirectCtx('recruit', 'npc_b', { commandId: 'fb1' }));
  assert.equal(txA.ok, true);
  assert.equal(txB.ok, true);

  // rollback before commit rejected.
  assert.equal(txA.rollback().code, 'NOT_COMMITTED');

  const resFail = txA.commit();
  assert.equal(resFail.ok, false);
  assert.equal(resFail.reason, 'scene_remove_failed');
  assert.equal(adapter.factions.get('npc_a'), 'neutral');
  assert.deepEqual(roster.serialize(), beforeSave);
  assert.equal(port.getRecruited('npc_a'), null);
  // Idempotent abort after failed commit.
  assert.equal(txA.abort().ok, true);
  // Unrelated reservation txB survived roster.restore(..., { preserveReservations: true })!
  assert.equal(roster.listReservations().length, 1);
  assert.equal(roster.listReservations()[0].actorId, 'npc_b');

  // Succeed recruit of npc_a, then rollback with cleanup error still restores roster.
  failRemove = false;
  const txA2 = port.prepareRecruit(makeDirectCtx('recruit', 'npc_a', { commandId: 'fa2' }));
  assert.equal(txA2.commit().ok, true);
  // Double commit and abort-after-commit rejected.
  assert.equal(txA2.commit().code, 'ALREADY_COMMITTED');
  assert.equal(txA2.abort().code, 'ALREADY_COMMITTED');

  failRestore = true;
  const rbErr = txA2.rollback();
  assert.equal(rbErr.ok, false);
  assert.equal(rbErr.code, 'ROLLBACK_FAILED');
  assert.ok(rbErr.cleanupErrors.some(e => e.includes('restore_boom')));
  assert.equal(roster.list().some(s => s.actorId === 'npc_a'), false);
  assert.equal(adapter.factions.get('npc_a'), 'neutral');
  assert.equal(port.getRecruited('npc_a'), null);

  // Leave commit failure rolls back faction and keeps npc_b recruited in exact slot.
  failRestore = true;
  assert.equal(txB.commit().ok, true);
  const slotBeforeLeave = roster.list().find(s => s.actorId === 'npc_b').slotId;
  const revBeforeLeave = roster.revision;
  const leaveB = port.prepareLeave(makeDirectCtx('leave', 'npc_b', { commandId: 'lb1' }));
  const leaveFail = leaveB.commit();
  assert.equal(leaveFail.ok, false);
  assert.equal(leaveFail.reason, 'scene_restore_failed');
  assert.equal(roster.revision, revBeforeLeave);
  assert.equal(roster.list().find(s => s.actorId === 'npc_b').slotId, slotBeforeLeave);
  assert.equal(adapter.factions.get('npc_b'), 'party');
  assert.ok(port.getRecruited('npc_b'));

  // Rollback after subsequent commit rejected with rollback_revision_conflict.
  failRestore = false;
  const txA3 = port.prepareRecruit(makeDirectCtx('recruit', 'npc_a', { commandId: 'fa3' }));
  assert.equal(txA3.commit().ok, true);
  roster.leave('npc_b');
  assert.equal(txA3.rollback().reason, 'rollback_revision_conflict');
  port.dispose();
});

test('hostile fight binds real HostRaidEncounter once, rolls back cleanly, and settles exactly once', t => {
  const combat = new CombatService({ deterministicSeed: 'wp23an-fight' });
  t.after(() => combat.dispose());

  // Direct HostRaidEncounter single-start and single-settlement verification.
  const h = createCharacter({ id: 'h1', name: 'H1', faction: 'party', position: makePos(0, 0), isPlayer: true });
  const f = createCharacter({ id: 'f1', name: 'F1', faction: 'hostile', position: makePos(2, 0) });
  const enc = new HostRaidEncounter(combat, 'enc_direct', 'h1', [{ actorId: 'h1', peerId: 'peer_h1' }], [], 1, { worldId: WORLD_ID });
  assert.equal(enc.start([h], [f]), true);
  assert.equal(enc.start([h], [f]), false); // second start rejected
  const s1 = enc.settle({ commandId: 'cs1', outcome: 'victory', defeatedIds: ['f1'], nowMs: 500 });
  assert.equal(s1.ok, true);
  assert.equal(s1.idempotent, false);
  const sReplay = enc.settle({ commandId: 'cs1', outcome: 'victory', defeatedIds: ['f1'], nowMs: 500 });
  assert.equal(sReplay.ok, true);
  assert.equal(sReplay.idempotent, true);
  assert.equal(enc.settle({ commandId: 'cs2', outcome: 'victory' }).reason, 'already_settled');
  assert.equal(enc.settle({ commandId: 'cs1', outcome: 'defeat' }).reason, 'already_settled');
  assert.equal(enc.action({ commandId: 'act1', actorId: 'h1', skillId: 'strike', targetIds: ['f1'] }).code, 'ALREADY_SETTLED');
  enc.dispose();
  combat.dispose();

  // Integrated fight with rollback and single-settlement.
  const fx = makeIntegratedFixture(t);
  const { auth, partyPort, adapter, combat: roomCombat } = fx;
  const beforeCombat = roomCombat.serializeCombatState();

  // Recruit npc_scout first so it joins the encounter as a companion.
  assert.equal(auth.prepare({
    commandId: 'cmd_r_scout',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_scout', verb: 'recruit', expectedRevision: 0 },
  }).commit().ok, true);

  // Prepare fight against npc_miller (low courage -> FLEE, removed: true).
  const fTx1 = auth.prepare({
    commandId: 'cmd_f_miller_1',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_miller', verb: 'fight', expectedRevision: 0 },
  });
  assert.equal(fTx1.ok, true);
  assert.equal(roomCombat.engine.inCombat, false); // not started before commit

  // Concurrent second fight rejected while first is pending.
  const fTxConcurrent = auth.prepare({
    commandId: 'cmd_f_miller_2',
    actorId: GUEST_B_ID,
    peerId: 'peer_b',
    intent: { v: 1, npcId: 'npc_miller', verb: 'fight', expectedRevision: 0 },
  });
  assert.equal(fTxConcurrent.ok, false);
  assert.equal(fTxConcurrent.code, 'ALREADY_RESERVED');

  const fCommit = fTx1.commit();
  assert.equal(fCommit.ok, true);
  assert.equal(fCommit.privateResult.stance, 'FLEE');
  assert.deepEqual(fCommit.removed, ['npc_miller']);
  assert.equal(roomCombat.engine.inCombat, true);
  assert.equal(roomCombat.engine.combatants.has('npc_scout'), true);
  assert.equal(roomCombat.engine.combatants.has('npc_miller'), true);
  assert.equal(adapter.entities.has('npc_miller'), false);

  // Rollback restores combat engine, faction, and scene entity.
  assert.equal(fTx1.rollback().ok, true);
  assert.equal(roomCombat.engine.inCombat, false);
  assert.equal(roomCombat.serializeCombatState().rollerSeedState, beforeCombat.rollerSeedState);
  assert.equal(adapter.entities.has('npc_miller'), true);
  assert.equal(adapter.factions.get('npc_miller'), 'neutral');

  // Re-fight and settle once with npc_scout defeated.
  const fTx2 = auth.prepare({
    commandId: 'cmd_f_miller_3',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_miller', verb: 'fight', expectedRevision: 0 },
  });
  const fCommit2 = fTx2.commit();
  assert.equal(fCommit2.ok, true);
  const encId = fCommit2.privateResult.result.encounterId;

  // Second fight while active encounter exists rejected.
  assert.equal(partyPort.prepareFight(makeDirectCtx('fight', 'npc_other', { commandId: 'f_dup' })).code, 'IN_COMBAT');

  const settle1 = partyPort.settleFight({
    encounterId: encId,
    commandId: 'cmd_settle_1',
    outcome: 'victory',
    defeatedIds: ['npc_miller', 'npc_scout'],
    survivorIds: [HOST_ID, GUEST_A_ID, GUEST_B_ID],
  });
  assert.equal(settle1.ok, true);
  assert.equal(settle1.idempotent, false);
  assert.deepEqual(settle1.settlement.deadCompanionIds, ['npc_scout']);
  assert.equal(partyPort.getRecruited('npc_scout').status, 'dead');
  assert.equal(fx.roomRaid.roster.list().some(s => s.actorId === 'npc_scout'), false);
  assert.equal(adapter.restoreCounts.get('npc_scout') ?? 0, 0);

  // Exact replay is idempotent; second distinct settlement rejected.
  const settleReplay = partyPort.settleFight({
    encounterId: encId,
    commandId: 'cmd_settle_1',
    outcome: 'victory',
    defeatedIds: ['npc_miller', 'npc_scout'],
    survivorIds: [HOST_ID, GUEST_A_ID, GUEST_B_ID],
  });
  assert.equal(settleReplay.ok, true);
  assert.equal(settleReplay.idempotent, true);
  assert.equal(partyPort.settleFight({
    encounterId: encId,
    commandId: 'cmd_settle_2',
    outcome: 'victory',
    defeatedIds: ['npc_miller'],
  }).code, 'ALREADY_SETTLED');
  assert.equal(partyPort.settleFight({
    encounterId: encId,
    commandId: 'cmd_settle_1',
    outcome: 'defeat',
  }).code, 'ALREADY_SETTLED');

  // External startEncounter without rollback hook rejected and rolls back scene.
  const extAdapter = makeSceneAdapter();
  extAdapter.seed('npc_ext');
  const extPort = createResidentPartyPort({
    ...makeScope(),
    entityAdapter: extAdapter,
    startEncounter: () => ({ ok: true }),
  });
  const extTx = extPort.prepareFight(makeDirectCtx('fight', 'npc_ext', { commandId: 'fe1' }));
  assert.equal(extTx.commit().reason, 'non_reversible_encounter');
  assert.equal(extAdapter.entities.has('npc_ext'), true);
  assert.equal(extAdapter.factions.get('npc_ext'), 'neutral');
  extPort.dispose();
});

test('rejects getters, dangerous keys, custom prototypes, cycles, thenables, async hooks, and bad coercions without invoking getters', () => {
  let getterCalls = 0;
  const getterObj = makeScope();
  Object.defineProperty(getterObj, 'commanderId', {
    enumerable: true,
    get() { getterCalls += 1; return HOST_ID; },
  });
  assert.equal(createResidentPartyPort(getterObj).getCapacity().reason, 'accessor_property');
  assert.equal(getterCalls, 0);

  // Dangerous own key.
  const protoObj = makeScope();
  Object.defineProperty(protoObj, '__proto__', { enumerable: true, value: {} });
  assert.equal(createResidentPartyPort(protoObj).getCapacity().reason, 'dangerous_property');

  // Async hook and thenable services rejected.
  assert.equal(createResidentPartyPort({ ...makeScope(), canRecruit: async () => true }).getCapacity().reason, 'async_hook_unsupported');
  assert.equal(createResidentPartyPort({ ...makeScope(), then: () => {} }).getCapacity().reason, 'async_input_unsupported');
  assert.equal(createResidentPartyPort({ ...makeScope(), maxPlayers: '4' }).getCapacity().reason, 'invalid_max_players');
  assert.equal(createResidentPartyPort({ ...makeScope(), maxPlayers: NaN }).getCapacity().reason, 'invalid_max_players');

  const vault = new Map();
  const badVaultEntry = { peerId: 'peer_a', actorId: GUEST_A_ID };
  Object.defineProperty(badVaultEntry, 'reconnectToken', {
    enumerable: true,
    get() { getterCalls += 1; return 'tok'; },
  });
  vault.set('peer_a', badVaultEntry);

  const port = createResidentPartyPort({
    ...makeScope(),
    reconnectVault: vault,
    players: [{ actorId: GUEST_A_ID, peerId: 'peer_a' }],
  });

  // Getter on ctx, actor, npc, intent.
  const ctxGetter = makeDirectCtx('recruit', 'npc_g');
  Object.defineProperty(ctxGetter, 'nowMs', { enumerable: true, get() { getterCalls += 1; return 1; } });
  assert.equal(port.prepareRecruit(ctxGetter).reason, 'accessor_property');

  const actorGetter = makeDirectCtx('recruit', 'npc_g');
  Object.defineProperty(actorGetter.actor, 'peerId', { enumerable: true, get() { getterCalls += 1; return 'peer_a'; } });
  assert.equal(port.prepareRecruit(actorGetter).reason, 'accessor_property');

  const npcGetter = makeDirectCtx('recruit', 'npc_g');
  Object.defineProperty(npcGetter.npc, 'questProtected', { enumerable: true, get() { getterCalls += 1; return false; } });
  assert.equal(port.prepareRecruit(npcGetter).reason, 'accessor_property');

  const intentGetter = makeDirectCtx('recruit', 'npc_g');
  Object.defineProperty(intentGetter.intent, 'verb', { enumerable: true, get() { getterCalls += 1; return 'recruit'; } });
  assert.equal(port.prepareRecruit(intentGetter).reason, 'accessor_property');

  // Dangerous keys & custom prototype & symbol key & non-enumerable & override keys & bad version.
  const symCtx = makeDirectCtx('recruit', 'npc_g');
  symCtx[Symbol('x')] = 1;
  assert.equal(port.prepareRecruit(symCtx).reason, 'invalid_field_key');

  const nonEnumCtx = makeDirectCtx('recruit', 'npc_g');
  Object.defineProperty(nonEnumCtx, 'hidden', { enumerable: false, value: 1 });
  assert.equal(port.prepareRecruit(nonEnumCtx).reason, 'non_enumerable_property');

  const customProto = Object.assign(Object.create({ inherited: 1 }), makeDirectCtx('recruit', 'npc_g'));
  assert.equal(port.prepareRecruit(customProto).reason, 'invalid_context');

  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_g', { ctxOverrides: { bypass: true } })).reason, 'forbidden_override_field');
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_g', { ctxOverrides: { unknownKey: 1 } })).reason, 'unknown_field');
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_g', { ctxOverrides: { intent: { v: 2, npcId: 'npc_g', verb: 'recruit' } } })).reason, 'unsupported_version');

  // Cyclic input rejected.
  const cyc = makeDirectCtx('recruit', 'npc_g');
  cyc.npc.position = cyc;
  assert.equal(port.prepareRecruit(cyc).reason, 'cyclic_input');

  // Vault getter rejected on disconnect.
  assert.equal(port.disconnect({ peerId: 'peer_a', preserveSession: true }).reason, 'accessor_property');

  // Sparse array in settleFight rejected.
  const sparse = new Array(2);
  sparse[0] = 'npc_a';
  assert.equal(port.settleFight({ encounterId: 'e1', commandId: 'c1', outcome: 'victory', defeatedIds: sparse }).reason, 'invalid_id_list');

  assert.equal(getterCalls, 0);
  port.dispose();
});

test('dispose aborts pending txs, disposes owned encounter, returns alive once, keeps pre-existing borrowed seats and services', t => {
  const borrowedRoster = new RaidRoster({ raidId: `room_${ROOM_ID}`, commanderId: HOST_ID });
  // Pre-existing seat added outside the port.
  assert.equal(borrowedRoster.join({
    commandId: 'ext_host_seat',
    actorId: HOST_ID,
    controller: 'human',
    peerId: 'peer_host',
    companionId: null,
    role: 'TANK',
    squadIndex: 0,
    expectedRevision: 0,
  }).ok, true);

  const adapter = makeSceneAdapter();
  adapter.seed('npc_alive');
  adapter.seed('npc_dead');
  adapter.seed('npc_pend');
  const combat = new CombatService({ deterministicSeed: 'wp23an-dispose' });
  let combatDisposed = false;
  const origCombatDispose = combat.dispose.bind(combat);
  combat.dispose = () => { combatDisposed = true; origCombatDispose(); };
  t.after(() => origCombatDispose());

  let onDisposeCalls = 0;
  const port = createResidentPartyPort({
    ...makeScope(),
    commanderId: HOST_ID,
    roster: borrowedRoster,
    combat,
    entityAdapter: adapter,
    onDispose: () => { onDisposeCalls += 1; },
    players: [
      { actorId: HOST_ID, peerId: 'peer_host' },
      { actorId: GUEST_A_ID, peerId: 'peer_a' },
    ],
  });

  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_alive', { commandId: 'd1' })).commit().ok, true);
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_dead', { commandId: 'd2' })).commit().ok, true);
  assert.equal(port.markCompanionDead({ npcId: 'npc_dead' }).ok, true);
  const pending = port.prepareRecruit(makeDirectCtx('recruit', 'npc_pend', { commandId: 'd3' }));
  assert.equal(pending.ok, true);
  assert.equal(borrowedRoster.listReservations().length, 1);

  const d1 = port.dispose();
  assert.equal(d1.ok, true);
  assert.equal(d1.disposed, true);
  assert.equal(onDisposeCalls, 1);
  assert.equal(borrowedRoster.listReservations().length, 0);
  assert.equal(pending.commit().code, 'TX_ABORTED');
  assert.equal(adapter.restoreCounts.get('npc_alive'), 1);
  assert.equal(adapter.restoreCounts.get('npc_dead') ?? 0, 0);
  // Pre-existing host seat preserved; port-seated guest & companions removed.
  assert.deepEqual(borrowedRoster.list().map(s => s.actorId), [HOST_ID]);
  // Borrowed services NOT disposed.
  assert.equal(combatDisposed, false);
  assert.equal(adapter.getDisposed(), false);

  // Idempotent second dispose.
  const d2 = port.dispose();
  assert.equal(d2.ok, true);
  assert.equal(onDisposeCalls, 1);
  assert.equal(adapter.restoreCounts.get('npc_alive'), 1);

  // All post-dispose operations fail closed.
  assert.equal(port.prepareRecruit(makeDirectCtx('recruit', 'npc_x', { commandId: 'pd1' })).code, 'DISPOSED');
  assert.equal(port.prepareLeave(makeDirectCtx('leave', 'npc_x', { commandId: 'pd2' })).code, 'DISPOSED');
  assert.equal(port.prepareFight(makeDirectCtx('fight', 'npc_x', { commandId: 'pd3' })).code, 'DISPOSED');
  assert.equal(port.disconnect({ peerId: 'peer_a' }).code, 'DISPOSED');
  assert.equal(port.resume({ peerId: 'peer_a' }).code, 'DISPOSED');
  assert.equal(port.sweepExpired().code, 'DISPOSED');
  assert.equal(port.registerPlayer({ actorId: GUEST_B_ID, peerId: 'peer_b' }).code, 'DISPOSED');
  assert.equal(port.settleFight({ encounterId: 'e1', commandId: 'c1', outcome: 'victory' }).code, 'DISPOSED');
  assert.equal(port.markCompanionDead({ npcId: 'npc_x' }).code, 'DISPOSED');
  assert.equal(port.getCapacity().code, 'DISPOSED');
  assert.equal(port.getRecruited('npc_alive'), null);
  assert.deepEqual(port.getRaidCompanions(), []);
});

test('ResidentAuthority dispose auto-aborts pending partyPort reservation without disposing partyPort', t => {
  const fx = makeIntegratedFixture(t);
  const { auth, partyPort, roomRaid } = fx;
  const prep = auth.prepare({
    commandId: 'cmd_auto_abort',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_scout', verb: 'recruit', expectedRevision: 0 },
  });
  assert.equal(prep.ok, true);
  assert.equal(roomRaid.roster.listReservations().length, 1);

  auth.dispose();
  assert.equal(roomRaid.roster.listReservations().length, 0);
  // partyPort itself stays alive and usable.
  assert.equal(partyPort.getCapacity().ok, true);
});
