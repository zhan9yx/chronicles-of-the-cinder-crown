/**
 * @file tests/turn23-resident-authority.test.js
 * Turn 23 WP-23Z verification suite: shared read-only resident eligibility,
 * revocable host room authority handle (`bindRoomAuthority`), two-phase
 * `prepare`/`commit`/`rollback`/`abort`, protocol compatibility with
 * `ResidentProtocol`, strict input/isolation/anti-spoof guards, and
 * `LivingNpcEngine` explicit wrapper flag checks.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { createActorId, createWorldId } from '../src/core/IdentityIds.js';
import { ResidentInteractions } from '../src/app/ResidentInteractions.js';
import {
  RESIDENT_INTERACT_RANGE_M,
  createResidentRoomAuthority,
  evaluateResidentEligibility,
} from '../src/app/ResidentAuthority.js';
import { createCausalTrace } from '../src/app/CausalTrace.js';
import { decideNpc } from '../src/ai/npc/NpcUtilityPlanner.js';
import { LivingNpcEngine } from '../src/ai/npc/LivingNpcEngine.js';
import { readResidentPage } from '../src/network/routes/ResidentProtocol.js';
import { RaidRuntime } from '../src/party/raid/RaidRuntime.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';

const WORLD_ID = createWorldId({ deterministicSeed: 'turn23-wp23z-world' });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 'turn23-wp23z-other' });
const ROOM_ID = 'room_wp23z_alpha';
const EPOCH = 'epoch_wp23z_1';
const HOST_ACTOR_ID = createActorId({ deterministicSeed: 'wp23z-host' });
const GUEST_A_ID = createActorId({ deterministicSeed: 'wp23z-guest-a' });
const GUEST_B_ID = createActorId({ deterministicSeed: 'wp23z-guest-b' });

function makePos(x = 0, z = 0, y = 0) {
  return { x, y, z };
}

function makeFrame(tick, { revision = tick, hour = 10, secOffset = 0, weather = 'clear', dtMs = 50, worldId = WORLD_ID } = {}) {
  const gameSeconds = 86400 + hour * 3600 + secOffset;
  const secondOfDay = (hour * 3600 + secOffset) % 86400;
  return {
    tick,
    simMs: tick * 50,
    dtMs,
    gameSeconds,
    gameSec: gameSeconds,
    revision,
    weather,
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
  const pos = makePos(opts.x ?? opts.position?.x ?? 1, opts.z ?? opts.position?.z ?? 0, opts.y ?? opts.position?.y ?? 0);
  return {
    id,
    kind: opts.kind ?? 'npc',
    name: opts.name ?? id,
    removed: false,
    alive: true,
    animState: 'idle',
    domainId: opts.domainId ?? SpatialDomainId.OVERWORLD,
    floorId: opts.floorId ?? 0,
    mesh: { position: { ...pos }, visible: true },
    ...opts,
  };
}

function makeHarness(t, opts = {}) {
  const worldId = opts.worldId ?? WORLD_ID;
  const hero = createCharacter({
    id: opts.heroId ?? HOST_ACTOR_ID,
    name: 'HostHero',
    classId: 'fighter',
    faction: 'party',
    position: makePos(0, 0, 0),
    level: 2,
  });
  hero.domainId = SpatialDomainId.OVERWORLD;
  hero.floorId = 0;

  let sightResult = { ok: true, visible: true, revision: 1 };
  const sightCalls = [];
  const spatial = opts.spatial ?? {
    revision: 1,
    check(req) {
      sightCalls.push(req);
      if (typeof opts.sightFn === 'function') return opts.sightFn(req, spatial);
      return sightResult;
    },
  };

  const hud = {
    banners: [],
    dialogues: [],
    showRegionBanner(title, text) { hud.banners.push({ title, text }); },
    openCinematicDialogue(view) { hud.dialogues.push(view); },
  };
  const interacted = [];
  const llmCalls = [];
  const flavorCalls = [];
  const dialogueCalls = [];

  const worldPorts = {
    spatial,
    seed: { residents: opts.residentsEnabled !== false },
    llm: opts.llm ?? {
      suggest(req) {
        llmCalls.push(req);
        return { cancel() {}, candidate: Promise.resolve(null) };
      },
    },
    dialogue: {
      contextFor(actorId, frame, playerId, originalNpcId) {
        dialogueCalls.push({ actorId, playerId, originalNpcId });
        if (typeof opts.dialogueContextFor === 'function') {
          return opts.dialogueContextFor(actorId, frame, playerId, originalNpcId);
        }
        return {};
      },
      onFlavor(actorId, ticket) {
        flavorCalls.push({ actorId, ticket });
      },
    },
    ...(opts.worldPorts ?? {}),
  };

  const game = {
    activeWorldId: worldId,
    party: [hero],
    worldEntities: [],
    combat: { inCombat: false },
    hud,
    worldPorts,
    spatialWorld: { revision: 1 },
    multiplayerRuntime: opts.inRoom === false ? null : {
      session: {
        roomId: ROOM_ID,
        worldId,
        epoch: EPOCH,
        role: opts.sessionRole ?? 'host',
        isHost: opts.sessionIsHost,
        disposed: false,
      },
    },
    interacted,
    _exitDialogue() {},
    _interactWithEntityNow(e) { interacted.push(e.id); },
    _rebuildInteractableCache() {},
    _syncHud() {},
    _beginCombatEncounterWithNearby() {},
  };

  const raid = new RaidRuntime('raid:wp23z', hero.id);
  raid.join({ actorId: hero.id, peerId: 'peer_host', role: 'TANK', squadIndex: 0 });
  const residents = new ResidentInteractions(game, raid, { ...worldPorts, ...(opts.residentPorts ?? {}) });

  t.after(() => {
    residents.brain.dispose();
  });

  return {
    game,
    hero,
    raid,
    residents,
    spatial,
    hud,
    sightCalls,
    llmCalls,
    flavorCalls,
    dialogueCalls,
    interacted,
    setSight(next) { sightResult = next; },
  };
}

function makeActorMap() {
  const map = new Map();
  map.set(HOST_ACTOR_ID, {
    actorId: HOST_ACTOR_ID,
    peerId: 'peer_host',
    connected: true,
    alive: true,
    hp: 30,
    maxHp: 30,
    position: makePos(0, 0, 0),
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    passportId: 'pass_secret_host_do_not_leak',
    isHost: true,
  });
  map.set(GUEST_A_ID, {
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    connected: true,
    alive: true,
    hp: 24,
    maxHp: 24,
    position: makePos(1.5, 0, 0),
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    passportId: 'pass_secret_a_do_not_leak',
  });
  map.set(GUEST_B_ID, {
    actorId: GUEST_B_ID,
    peerId: 'peer_b',
    connected: true,
    alive: true,
    hp: 24,
    maxHp: 24,
    position: makePos(1.2, 0.5, 0),
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    passportId: 'pass_secret_b_do_not_leak',
  });
  return map;
}

function makeMockPartyPort(overrides = {}) {
  const log = [];
  let disposed = false;
  const recruited = new Map();
  const port = {
    log,
    get disposed() { return disposed; },
    recruited,
    prepareRecruit(ctx) {
      log.push(['prepareRecruit', ctx.npcId, ctx.actor.actorId]);
      if (recruited.has(ctx.npcId)) return { ok: false, reason: 'already_reserved', code: 'ALREADY_JOINED' };
      return {
        ok: true,
        privateResult: { seat: 'squad_0_slot_1', role: ctx.npc.role },
        commit() {
          log.push(['commitRecruit', ctx.npcId, ctx.actor.actorId]);
          recruited.set(ctx.npcId, { ownerActorId: ctx.actor.actorId, position: ctx.npc.position, domainId: ctx.npc.domainId, floorId: ctx.npc.floorId });
          return { ok: true };
        },
        rollback() {
          log.push(['rollbackRecruit', ctx.npcId]);
          recruited.delete(ctx.npcId);
          return { ok: true };
        },
        abort() {
          log.push(['abortRecruit', ctx.npcId]);
          return { ok: true };
        },
      };
    },
    prepareLeave(ctx) {
      log.push(['prepareLeave', ctx.npcId, ctx.actor.actorId]);
      const prev = recruited.get(ctx.npcId) ?? null;
      return {
        ok: true,
        position: { x: 5, y: 0, z: 2 },
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 0,
        privateResult: { dismissed: true },
        commit() {
          log.push(['commitLeave', ctx.npcId]);
          recruited.delete(ctx.npcId);
          return { ok: true };
        },
        rollback() {
          log.push(['rollbackLeave', ctx.npcId]);
          if (prev) recruited.set(ctx.npcId, prev);
          return { ok: true };
        },
        abort() {
          log.push(['abortLeave', ctx.npcId]);
          return { ok: true };
        },
      };
    },
    prepareFight(ctx) {
      log.push(['prepareFight', ctx.npcId, ctx.actor.actorId]);
      return {
        ok: true,
        privateResult: { encounterId: 'enc_room_1' },
        commit() {
          log.push(['commitFight', ctx.npcId]);
          return { ok: true };
        },
        rollback() {
          log.push(['rollbackFight', ctx.npcId]);
          return { ok: true };
        },
        abort() {
          log.push(['abortFight', ctx.npcId]);
          return { ok: true };
        },
      };
    },
    getRecruited(npcId) {
      return recruited.get(npcId) ?? null;
    },
    dispose() {
      disposed = true;
    },
    ...overrides,
  };
  return port;
}

function makeMockTradePort(overrides = {}) {
  const log = [];
  let stock = 1;
  let disposed = false;
  const port = {
    log,
    get disposed() { return disposed; },
    get stock() { return stock; },
    set stock(v) { stock = v; },
    canTrade() {
      return stock > 0;
    },
    quote(ctx) {
      log.push(['quote', ctx.npcId, ctx.actor.actorId, ctx.intent.itemId, ctx.intent.quantity]);
      if (stock < ctx.intent.quantity) return { ok: false, reason: 'insufficient_stock', code: 'NO_STOCK' };
      return {
        ok: true,
        quote: { quoteId: 'q_room_1', itemId: ctx.intent.itemId, quantity: ctx.intent.quantity, totalCp: 25 * ctx.intent.quantity },
      };
    },
    prepare(ctx) {
      log.push(['prepareTrade', ctx.npcId, ctx.actor.actorId, ctx.intent.quoteId]);
      if (stock <= 0) return { ok: false, reason: 'insufficient_stock', code: 'NO_STOCK' };
      const prevStock = stock;
      return {
        ok: true,
        nextCanTrade: prevStock - 1 > 0,
        privateResult: { receiptId: 'rcpt_1', totalCp: 25, remaining: prevStock - 1 },
        commit() {
          log.push(['commitTrade', ctx.npcId]);
          stock -= 1;
          return { ok: true };
        },
        rollback() {
          log.push(['rollbackTrade', ctx.npcId]);
          stock = prevStock;
          return { ok: true };
        },
        abort() {
          log.push(['abortTrade', ctx.npcId, ctx.intent.quoteId]);
          return { ok: true };
        },
      };
    },
    dispose() {
      disposed = true;
    },
    ...overrides,
  };
  return port;
}

test('reference exemplar: guest behind wall rejected, host cannot bypass range or quest protection, valid talk is deterministic and isolated', t => {
  const actors = makeActorMap();
  const { game, residents, setSight, spatial, llmCalls, flavorCalls, hud, interacted, dialogueCalls } = makeHarness(t, {
    sightFn(req) {
      // Guest A stands behind a wall at z < -1; everyone else has clear sight.
      if (req.from.z < -1) return { ok: true, visible: false, reason: 'occluded', revision: spatial.revision };
      return { ok: true, visible: true, revision: spatial.revision };
    },
    dialogueContextFor(_actorId, _frame, playerId) {
      return {
        facts: [
          { id: 'pub_greeting', layer: 'L1', lineZh: '早安，广场今日平静。', knownBy: ['npc_baker'], requiredFlags: [] },
          { id: 'guest_a_hint', layer: 'L2', lineZh: '东门面包刚出炉。', knownBy: ['npc_baker'], requiredFlags: ['for_a'] },
          { id: 'secret_note', layer: 'L1', lineZh: '绝密情报。', knownBy: ['npc_baker'], requiredFlags: [], private: true },
        ],
        options: [
          { id: 'opt_pub', factId: 'pub_greeting' },
          { id: 'opt_a', factId: 'guest_a_hint' },
          { id: 'opt_secret', factId: 'secret_note' },
        ],
        flags: playerId === GUEST_A_ID ? { for_a: true } : {},
      };
    },
  });

  const baker = makeEntity('npc_baker', {
    name: '面包师',
    x: 1,
    z: 0,
    authored: { ceiling: 'L2', essentialPolicy: 'KNOCKOUT_ONLY' },
  });
  const questNpc = makeEntity('npc_envoy', {
    name: '使节',
    x: 1,
    z: 0.2,
    recruitable: true,
  });
  game.worldEntities.push(baker, questNpc);
  residents.step(makeFrame(1, { revision: 1 }));
  const beforeSave = JSON.stringify(residents.serialize());

  const partyPort = makeMockPartyPort();
  const auth = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: actorId => actors.get(actorId) ?? null,
    getQuestOverlay: npcId => (npcId === 'npc_envoy'
      ? { blockedVerbs: ['fight', 'talk'], recruitable: false, essentialPolicy: 'KNOCKOUT_ONLY' }
      : null),
    party: partyPort,
  });
  t.after(() => auth.dispose());

  // Handle exposes only the exact 4 frozen methods.
  assert.equal(Object.isFrozen(auth), true);
  assert.deepEqual(Object.keys(auth).sort(), ['dispose', 'prepare', 'read', 'sample']);

  // Guest A behind wall cannot talk.
  actors.get(GUEST_A_ID).position = makePos(1, -2, 0);
  const wallRead = auth.read({ npcId: 'npc_baker', actorId: GUEST_A_ID, peerId: 'peer_a', verb: 'talk' });
  assert.equal(wallRead.ok, false);
  assert.equal(wallRead.code, 'OCCLUDED');
  assert.equal(wallRead.reason, 'occluded');
  const wallPrep = auth.prepare({
    commandId: 'cmd_wall_1',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0 },
  });
  assert.equal(wallPrep.ok, false);
  assert.equal(wallPrep.code, 'OCCLUDED');

  // Guest A moves into clear sight -> talks with own actorId context, unlocked L2 hint visible, secret filtered out.
  actors.get(GUEST_A_ID).position = makePos(1.5, 0, 0);
  const talkPrep = auth.prepare({
    commandId: 'cmd_talk_a1',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, optionId: 'opt_a' },
  });
  assert.equal(talkPrep.ok, true);
  assert.deepEqual(talkPrep.publicRows, []);
  assert.deepEqual(talkPrep.removed, []);
  assert.equal(talkPrep.privateResult.dialogue.lineZh, '东门面包刚出炉。');
  assert.deepEqual(talkPrep.privateResult.dialogue.optionIds, ['opt_a', 'opt_pub']);
  assert.equal(dialogueCalls.at(-1).playerId, GUEST_A_ID);

  const talkCommit = talkPrep.commit();
  assert.equal(talkCommit.ok, true);
  assert.equal(talkCommit.revision, 0);

  // Guest B does not have `for_a` flag -> locked option rejected; secret fact always rejected.
  const lockedB = auth.prepare({
    commandId: 'cmd_talk_b_locked',
    actorId: GUEST_B_ID,
    peerId: 'peer_b',
    intent: { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, optionId: 'opt_a' },
  });
  assert.equal(lockedB.ok, false);
  assert.equal(lockedB.code, 'LOCKED_OPTION');
  const secretA = auth.prepare({
    commandId: 'cmd_talk_a_secret',
    actorId: GUEST_A_ID,
    peerId: 'peer_a',
    intent: { v: 1, npcId: 'npc_baker', verb: 'talk', expectedRevision: 0, optionId: 'opt_secret' },
  });
  assert.equal(secretA.ok, false);
  assert.equal(secretA.code, 'LOCKED_OPTION');

  // No LLM, no HUD, no legacy _interactWithEntityNow, no offline save mutation.
  assert.equal(llmCalls.length, 0);
  assert.equal(flavorCalls.length, 0);
  assert.equal(hud.banners.length, 0);
  assert.equal(hud.dialogues.length, 0);
  assert.equal(interacted.length, 0);
  assert.equal(JSON.stringify(residents.serialize()), beforeSave);

  // Host itself (`isHost: true`) cannot bypass horizontal or vertical distance.
  actors.get(HOST_ACTOR_ID).position = makePos(1 + RESIDENT_INTERACT_RANGE_M + 0.01, 0, 0);
  const hostFar = auth.read({ npcId: 'npc_baker', actorId: HOST_ACTOR_ID, peerId: 'peer_host', verb: 'talk' });
  assert.equal(hostFar.ok, false);
  assert.equal(hostFar.code, 'OUT_OF_RANGE');

  actors.get(HOST_ACTOR_ID).position = makePos(1, 0, 2.5);
  const hostHigh = auth.read({ npcId: 'npc_baker', actorId: HOST_ACTOR_ID, peerId: 'peer_host', verb: 'talk' });
  assert.equal(hostHigh.ok, false);
  assert.equal(hostHigh.code, 'OUT_OF_RANGE');

  // Host itself behind a wall is rejected.
  actors.get(HOST_ACTOR_ID).position = makePos(1, -2, 0);
  assert.equal(auth.read({ npcId: 'npc_baker', actorId: HOST_ACTOR_ID, verb: 'talk' }).code, 'OCCLUDED');

  // Host itself at point-blank range cannot bypass quest protection (fight/talk/recruit).
  actors.get(HOST_ACTOR_ID).position = makePos(1, 0, 0);
  const hostFightEnvoy = auth.read({ npcId: 'npc_envoy', actorId: HOST_ACTOR_ID, verb: 'fight' });
  assert.equal(hostFightEnvoy.ok, false);
  assert.equal(hostFightEnvoy.code, 'PROTECTED');
  assert.equal(hostFightEnvoy.reason, 'quest_protected');
  const hostTalkEnvoy = auth.read({ npcId: 'npc_envoy', actorId: HOST_ACTOR_ID, verb: 'talk' });
  assert.equal(hostTalkEnvoy.ok, false);
  assert.equal(hostTalkEnvoy.code, 'RESTRICTED');
  const hostRecruitEnvoy = auth.read({ npcId: 'npc_envoy', actorId: HOST_ACTOR_ID, verb: 'recruit' });
  assert.equal(hostRecruitEnvoy.ok, false);
  assert.equal(hostRecruitEnvoy.code, 'ON_DUTY');

  // Missing sight evidence and stale spatial revision fail closed.
  setSight(null);
  const authStrict = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: actorId => actors.get(actorId) ?? null,
    spatial: { revision: 1, check: () => null },
  });
  t.after(() => authStrict.dispose());
  assert.equal(authStrict.read({ npcId: 'npc_baker', actorId: GUEST_A_ID, verb: 'talk' }).code, 'NO_SIGHT_EVIDENCE');
});

test('never accesses or swaps game.party[0], rejects direct solo act/trade/leave/open in room and anti-fake-solo clearing', t => {
  const actors = makeActorMap();
  const { game, hero, residents, hud } = makeHarness(t);
  const npcNear = makeEntity('npc_near', { name: '近邻', x: 1, z: 0 });
  const npcFar = makeEntity('npc_far', { name: '远邻', x: 100, z: 0 });
  const offlineBuddy = makeEntity('npc_offline_buddy', { name: '单机同伴', x: 1.2, z: 0 });
  game.worldEntities.push(npcNear, npcFar, offlineBuddy);
  game.party.push({ id: 'npc_offline_buddy' });
  residents.step(makeFrame(1, { revision: 1 }));

  // Replace game.party with a trap that throws on any read of index 0 or any mutation.
  let partyZeroTouches = 0;
  const origParty = game.party;
  const trappedParty = [null, origParty[1]];
  Object.defineProperty(trappedParty, 0, {
    enumerable: true,
    configurable: true,
    get() {
      partyZeroTouches += 1;
      throw new Error('party[0] must never be accessed in room mode');
    },
    set() {
      throw new Error('party[0] must never be mutated');
    },
  });
  Object.freeze(trappedParty);
  game.party = trappedParty;

  const partyPort = makeMockPartyPort();
  const auth = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: actorId => actors.get(actorId) ?? null,
    party: partyPort,
  });

  // Direct solo entry points reject IN_ROOM without touching party[0].
  for (const verb of ['talk', 'trade', 'recruit', 'fight']) {
    assert.equal(residents.act('npc_near', verb).code, 'IN_ROOM');
  }
  assert.equal(residents.quoteTrade('npc_near').code, 'IN_ROOM');
  assert.equal(residents.executeTradeQuote('q_any').code, 'IN_ROOM');
  assert.equal(residents.leave('npc_offline_buddy').code, 'IN_ROOM');
  assert.equal(residents.handoverShift('npc_near').code, 'IN_ROOM');
  assert.equal(residents.reconcile('npc_near').code, 'IN_ROOM');
  residents.open();
  assert.equal(hud.dialogues.length, 0);
  assert.equal(hud.banners.at(-1).title, '暂不可用');

  // Guest A at (101, 0, 0) (beyond party[0] 65m radius) interacts with npc_far; host at (0, 0, 0) gets OUT_OF_RANGE.
  actors.get(GUEST_A_ID).position = makePos(101, 0, 0);
  const farGuest = auth.read({ npcId: 'npc_far', actorId: GUEST_A_ID, verb: 'talk' });
  assert.equal(farGuest.ok, true);
  assert.equal(farGuest.eligible, true);
  const farHost = auth.read({ npcId: 'npc_far', actorId: HOST_ACTOR_ID, verb: 'talk' });
  assert.equal(farHost.ok, false);
  assert.equal(farHost.code, 'OUT_OF_RANGE');

  // Offline companion in game.party[1] is completely excluded from room authority.
  const offlineRead = auth.read({ npcId: 'npc_offline_buddy', actorId: GUEST_A_ID, verb: 'talk' });
  assert.equal(offlineRead.ok, false);
  assert.equal(offlineRead.code, 'UNAVAILABLE');
  const offlineLeave = auth.read({ npcId: 'npc_offline_buddy', actorId: HOST_ACTOR_ID, verb: 'leave' });
  assert.equal(offlineLeave.ok, false);
  assert.equal(offlineLeave.code, 'UNAVAILABLE');

  // Attempting to pass `game.party` array as `ports.party` fails closed without revoking active handle.
  const badPartyAuth = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: actorId => actors.get(actorId) ?? null,
    party: origParty,
  });
  assert.equal(badPartyAuth.read({ npcId: 'npc_near' }).reason, 'invalid_party_port');
  assert.equal(auth.read({ npcId: 'npc_near' }).ok, true);

  // Sample, prepare, commit, rollback all succeed with zero touches to party[0].
  const sampled = auth.sample();
  assert.equal(sampled.ok, true);
  assert.deepEqual(sampled.rows.map(r => r.npcId), ['npc_far', 'npc_near']);

  const tx = auth.prepare({
    commandId: 'cmd_far_talk',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_far', verb: 'talk', expectedRevision: 0 },
  });
  assert.equal(tx.ok, true);
  assert.equal(tx.commit().ok, true);
  assert.equal(partyZeroTouches, 0);

  // Clearing multiplayerRuntime while room authority is active blocks BOTH act() (no fake solo!) and authority!
  const savedRuntime = game.multiplayerRuntime;
  game.multiplayerRuntime = null;
  assert.equal(residents.act('npc_near', 'talk').code, 'IN_ROOM');
  assert.equal(residents.quoteTrade('npc_near').code, 'IN_ROOM');
  assert.equal(residents.executeTradeQuote('q_any').code, 'IN_ROOM');
  assert.equal(auth.read({ npcId: 'npc_near' }).reason, 'not_in_room');
  assert.equal(auth.sample().reason, 'not_in_room');
  assert.equal(auth.prepare({
    commandId: 'cmd_no_room',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_near', verb: 'talk', expectedRevision: 0 },
  }).reason, 'not_in_room');
  assert.equal(partyZeroTouches, 0);

  // After disposing authority, solo act() works again when not in a room.
  assert.equal(auth.dispose().ok, true);
  game.party = [hero, origParty[1]];
  residents.index();
  assert.equal(residents.act('npc_near', 'talk').ok, true);
  assert.ok(savedRuntime);
});

test('room authority two-phase transactions: trade quote/accept, recruit/leave/fight, stale commit, rollback LIFO, failure cleanup, and dispose auto-abort', t => {
  const actors = makeActorMap();
  const { game, residents, spatial, setSight } = makeHarness(t);
  const villager = makeEntity('npc_vil', { name: '村民', x: 1, z: 0, recruitable: true, stats: { courage: 0.2 } });
  const merchant = makeEntity('npc_mer', { name: '商贩', x: 1.4, z: 0, inventoryId: 'inv_mer' });
  game.worldEntities.push(villager, merchant);
  residents.step(makeFrame(1, { revision: 1 }));
  const beforeSave = JSON.stringify(residents.serialize());

  const partyPort = makeMockPartyPort();
  const tradePort = makeMockTradePort();
  let disposeHookCalled = 0;

  const auth = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: actorId => actors.get(actorId) ?? null,
    party: partyPort,
    trade: tradePort,
    onDispose: () => { disposeHookCalled += 1; },
  });

  // 1. Trade quote (private, no revision bump) -> accept (last stock sold -> bumps revision and removes `trade`).
  const qTx = auth.prepare({
    commandId: 'cmd_q1',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_mer', verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'apple', side: 'buy', quantity: 1 },
  });
  assert.equal(qTx.ok, true);
  assert.equal(qTx.nextRevision, 0);
  assert.deepEqual(qTx.publicRows, []);
  assert.equal(qTx.privateResult.result.quoteId, 'q_room_1');
  assert.equal(qTx.commit().ok, true);
  // Single-use commit.
  assert.equal(qTx.commit().reason, 'already_committed');
  assert.equal(qTx.abort().reason, 'already_committed');

  const buyTx = auth.prepare({
    commandId: 'cmd_buy1',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_mer', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q_room_1' },
  });
  assert.equal(buyTx.ok, true);
  // Rollback before commit rejected.
  assert.equal(buyTx.rollback().reason, 'not_committed');
  assert.equal(buyTx.nextRevision, 1);
  assert.equal(buyTx.publicRows.length, 1);
  assert.equal(buyTx.publicRows[0].actions.includes('trade'), false);

  const buyCommit = buyTx.commit();
  assert.equal(buyCommit.ok, true);
  assert.equal(buyCommit.revision, 1);
  assert.equal(tradePort.stock, 0);
  assert.equal(auth.read({ npcId: 'npc_mer' }).revision, 1);

  // Rollback restores stock and revision 0.
  const buyRb = buyTx.rollback();
  assert.equal(buyRb.ok, true);
  assert.equal(buyRb.revision, 0);
  assert.equal(tradePort.stock, 1);
  assert.equal(auth.read({ npcId: 'npc_mer' }).revision, 0);
  assert.equal(buyTx.rollback().reason, 'already_rolled_back');

  // 2. Concurrent recruit race: both prepared at rev 0, first commits, second fails STALE_REVISION at commit & aborts.
  const rTxA = auth.prepare({
    commandId: 'cmd_rec_a',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_vil', verb: 'recruit', expectedRevision: 0 },
  });
  const rTxB = auth.prepare({
    commandId: 'cmd_rec_b',
    actorId: GUEST_B_ID,
    intent: { v: 1, npcId: 'npc_vil', verb: 'recruit', expectedRevision: 0 },
  });
  assert.equal(rTxA.ok, true);
  assert.equal(rTxB.ok, true);
  const rCommitA = rTxA.commit();
  assert.equal(rCommitA.ok, true);
  assert.equal(rCommitA.revision, 1);
  assert.deepEqual(rCommitA.publicRows, []);
  assert.deepEqual(rCommitA.removed, ['npc_vil']);

  const rCommitB = rTxB.commit();
  assert.equal(rCommitB.ok, false);
  assert.equal(rCommitB.code, 'STALE_REVISION');
  assert.ok(partyPort.log.some(([op, id]) => op === 'abortRecruit' && id === 'npc_vil'));
  // Offline game.party was NOT touched.
  assert.equal(game.party.length, 1);
  assert.equal(villager.removed, false);

  // Sample hides recruited npc_vil in rows and lists it in removed.
  const afterRecSample = auth.sample();
  assert.equal(afterRecSample.rows.some(r => r.npcId === 'npc_vil'), false);
  assert.ok(afterRecSample.removed.includes('npc_vil'));

  // 3. Leave: Guest B (non-owner) rejected with NOT_OWNER; Guest A succeeds & returns NPC to scene at (5, 0, 2).
  const badLeave = auth.prepare({
    commandId: 'cmd_leave_b',
    actorId: GUEST_B_ID,
    intent: { v: 1, npcId: 'npc_vil', verb: 'leave', expectedRevision: 1 },
  });
  assert.equal(badLeave.ok, false);
  assert.equal(badLeave.code, 'NOT_OWNER');

  const leaveTx = auth.prepare({
    commandId: 'cmd_leave_a',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_vil', verb: 'leave', expectedRevision: 1 },
  });
  assert.equal(leaveTx.ok, true);
  const leaveCommit = leaveTx.commit();
  assert.equal(leaveCommit.ok, true);
  assert.equal(leaveCommit.revision, 2);
  assert.equal(leaveCommit.publicRows.length, 1);
  assert.deepEqual(leaveCommit.publicRows[0].position, { x: 5, y: 0, z: 2 });
  assert.equal(leaveCommit.publicRows[0].status, 'active');

  // Cannot roll back earlier recruit tx because revision moved to 2.
  assert.equal(rTxA.rollback().reason, 'rollback_revision_conflict');

  // 4. Fight on low-courage villager transitions to `in_combat` with stance `FLEE` and empty actions.
  actors.get(GUEST_A_ID).position = makePos(5.5, 2, 0);
  const fightTx = auth.prepare({
    commandId: 'cmd_fight_a',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_vil', verb: 'fight', expectedRevision: 2 },
  });
  assert.equal(fightTx.ok, true);
  const fightCommit = fightTx.commit();
  assert.equal(fightCommit.ok, true);
  assert.equal(fightCommit.revision, 3);
  assert.equal(fightCommit.publicRows[0].status, 'in_combat');
  assert.equal(fightCommit.publicRows[0].stance, 'FLEE');
  assert.deepEqual(fightCommit.publicRows[0].actions, []);

  // Subsequent talk fails IN_COMBAT.
  assert.equal(auth.read({ npcId: 'npc_vil', actorId: GUEST_A_ID, verb: 'talk' }).code, 'IN_COMBAT');

  // 5. Commit re-checks range/spatial revision: moving away between prepare and commit aborts cleanly.
  actors.get(GUEST_A_ID).position = makePos(1.5, 0, 0);
  const moveTx = auth.prepare({
    commandId: 'cmd_buy_move',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_mer', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q_room_1' },
  });
  assert.equal(moveTx.ok, true);
  actors.get(GUEST_A_ID).position = makePos(50, 0, 0);
  const moveCommit = moveTx.commit();
  assert.equal(moveCommit.ok, false);
  assert.equal(moveCommit.code, 'OUT_OF_RANGE');
  assert.equal(tradePort.stock, 1);

  actors.get(GUEST_A_ID).position = makePos(1.5, 0, 0);
  const spatialTx = auth.prepare({
    commandId: 'cmd_buy_spatial',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_mer', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q_room_1' },
  });
  spatial.revision = 9;
  assert.equal(spatialTx.commit().code, 'STALE_SPATIAL_REVISION');

  // 5b. Actor-scoped read without verb returns per-verb map and sorted eligible actions.
  setSight({ ok: true, visible: true, revision: 9 });
  const multiRead = auth.read({ npcId: 'npc_mer', actorId: GUEST_A_ID });
  assert.equal(multiRead.ok, true);
  assert.equal(multiRead.verbs.talk.eligible, true);
  assert.equal(multiRead.verbs.trade.eligible, true);
  assert.equal(multiRead.verbs.leave.eligible, false);
  assert.equal(multiRead.verbs.leave.code, 'NOT_JOINED');

  // 6. Dispose auto-aborts pending prepared txs in LIFO order and does NOT dispose borrowed trade/party ports.
  const pending1 = auth.prepare({
    commandId: 'cmd_pend_1',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_mer', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q_room_1' },
  });
  const pending2 = auth.prepare({
    commandId: 'cmd_pend_2',
    actorId: GUEST_B_ID,
    intent: { v: 1, npcId: 'npc_mer', verb: 'trade', expectedRevision: 0, action: 'accept', quoteId: 'q_room_2' },
  });
  assert.equal(pending1.ok, true);
  assert.equal(pending2.ok, true);
  const abortsBefore = tradePort.log.filter(([op]) => op === 'abortTrade').length;
  const disp = auth.dispose();
  assert.equal(disp.ok, true);
  assert.equal(disp.disposed, true);
  assert.equal(disposeHookCalled, 1);
  const abortQuotes = tradePort.log.filter(([op]) => op === 'abortTrade').slice(abortsBefore).map(row => row[2]);
  assert.deepEqual(abortQuotes, ['q_room_2', 'q_room_1']);
  // Idempotent dispose.
  assert.equal(auth.dispose().ok, true);
  assert.equal(disposeHookCalled, 1);
  // Borrowed ports NOT disposed.
  assert.equal(partyPort.disposed, false);
  assert.equal(tradePort.disposed, false);
  // Post-dispose calls fail closed.
  assert.equal(pending1.commit().reason, 'tx_aborted');
  assert.equal(pending2.commit().reason, 'tx_aborted');
  assert.equal(auth.read({ npcId: 'npc_mer' }).reason, 'authority_disposed');
  assert.equal(auth.sample().reason, 'authority_disposed');
  assert.equal(auth.prepare({
    commandId: 'cmd_after_disp',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_mer', verb: 'talk', expectedRevision: 0 },
  }).reason, 'authority_disposed');

  // Offline save bytes stayed 100% identical across all room transactions!
  assert.equal(JSON.stringify(residents.serialize()), beforeSave);
});

test('delegate error reporting (commit failure + cleanup error, rollback failure, non-reversible, async/thenable)', t => {
  const actors = makeActorMap();
  const { game, residents } = makeHarness(t);
  game.worldEntities.push(makeEntity('npc_1', { x: 1, z: 0, recruitable: true }));
  residents.step(makeFrame(1, { revision: 1 }));

  // Commit throws AND abort throws -> both original error and cleanupErrors reported.
  const auth1 = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
    party: {
      prepareRecruit: () => ({
        ok: true,
        commit: () => { throw new Error('boom_commit'); },
        rollback: () => ({ ok: true }),
        abort: () => { throw new Error('boom_abort'); },
      }),
    },
  });
  const tx1 = auth1.prepare({
    commandId: 'c1',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_1', verb: 'recruit', expectedRevision: 0 },
  });
  assert.equal(tx1.ok, true);
  const res1 = tx1.commit();
  assert.equal(res1.ok, false);
  assert.equal(res1.reason, 'delegate_commit_failed');
  assert.ok(res1.cleanupErrors.some(e => e.includes('boom_abort')));
  assert.equal(auth1.read({ npcId: 'npc_1' }).status, 'active');

  // Rollback fails -> reported with cleanupErrors; room state reverted.
  const order = [];
  const auth2 = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
    party: {
      prepareRecruit: () => ({
        ok: true,
        commit: () => ({ ok: true }),
        rollback: () => {
          order.push('delegate_rollback');
          return { ok: false, reason: 'vault_locked' };
        },
        abort: () => ({ ok: true }),
      }),
    },
  });
  // Re-binding revoked auth1!
  assert.equal(auth1.read({ npcId: 'npc_1' }).reason, 'authority_disposed');
  // Disposing revoked auth1 does NOT revoke auth2.
  auth1.dispose();
  assert.equal(auth2.read({ npcId: 'npc_1' }).ok, true);

  const tx2 = auth2.prepare({
    commandId: 'c2',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_1', verb: 'recruit', expectedRevision: 0 },
  });
  assert.equal(tx2.commit().ok, true);
  const rb2 = tx2.rollback();
  assert.equal(rb2.ok, false);
  assert.equal(rb2.reason, 'rollback_failed');
  assert.deepEqual(rb2.cleanupErrors, ['vault_locked']);
  assert.deepEqual(order, ['delegate_rollback']);
  assert.equal(auth2.read({ npcId: 'npc_1' }).status, 'active');

  // Non-reversible delegate (missing rollback) rejected and its abort hook invoked.
  let nonRevAborted = 0;
  const auth3 = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
    party: {
      prepareRecruit: () => ({
        ok: true,
        commit: () => ({ ok: true }),
        abort: () => { nonRevAborted += 1; },
      }),
    },
  });
  const tx3 = auth3.prepare({
    commandId: 'c3',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_1', verb: 'recruit', expectedRevision: 0 },
  });
  assert.equal(tx3.ok, false);
  assert.equal(tx3.reason, 'non_reversible_delegate');
  assert.equal(nonRevAborted, 1);

  // Async/thenable prepare result rejected.
  const auth4 = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
    party: {
      prepareRecruit: () => ({ then() {} }),
    },
  });
  const tx4 = auth4.prepare({
    commandId: 'c4',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_1', verb: 'recruit', expectedRevision: 0 },
  });
  assert.equal(tx4.ok, false);
  assert.equal(tx4.reason, 'async_result_unsupported');

  // Async hook in ports rejected at bind time.
  const authAsync = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: async () => null,
  });
  assert.equal(authAsync.read({ npcId: 'npc_1' }).reason, 'async_hook_unsupported');

  // Missing service omits verbs from sample and rejects prepare with service_unavailable.
  const authTalkOnly = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
  });
  assert.deepEqual(authTalkOnly.sample().rows[0].actions, ['talk']);
  assert.equal(authTalkOnly.prepare({
    commandId: 'c5',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_1', verb: 'recruit', expectedRevision: 0 },
  }).reason, 'service_unavailable');
  authTalkOnly.dispose();
});

test('sample() output validates cleanly with ResidentProtocol.readResidentPage, omits private fields, supports filters, and tracks revisions cleanly', t => {
  const actors = makeActorMap();
  const { game, residents } = makeHarness(t);
  const npcB = makeEntity('npc_b', { x: 2, z: 0, regionId: 'reg_1', floorId: 0, animState: 'walk' });
  const npcA = makeEntity('npc_a', { x: 1, z: 0, regionId: 'reg_1', floorId: 0, animState: 'idle', passportId: 'pass_leak', secret: 'nope' });
  const npcUp = makeEntity('npc_up', { x: 1, z: 0, regionId: 'reg_1', floorId: 1 });
  const npcBadId = makeEntity('port/illegal', { x: 1, z: 0 });
  const npcBadId2 = makeEntity('pass_1234', { x: 1, z: 0 });
  game.worldEntities.push(npcB, npcA, npcUp, npcBadId, npcBadId2);
  residents.step(makeFrame(4, { revision: 4 }));

  const auth = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
  });
  t.after(() => auth.dispose());

  const s1 = auth.sample();
  assert.equal(s1.ok, true);
  assert.equal(s1.tick, 4);
  assert.deepEqual(s1.rows.map(r => r.npcId), ['npc_a', 'npc_b', 'npc_up']);

  // Validate directly through ResidentProtocol.readResidentPage.
  const pageRes = readResidentPage({
    v: 1,
    scope: {
      worldId: WORLD_ID,
      roomId: ROOM_ID,
      epoch: EPOCH,
      regionKey: { worldId: WORLD_ID, domainId: SpatialDomainId.OVERWORLD, floorId: 0, regionId: 'reg_1' },
    },
    kind: 'snapshot',
    base: 1,
    revision: 1,
    tick: s1.tick,
    rows: s1.rows.filter(r => r.npcId !== 'npc_up'),
    removed: [],
  });
  assert.equal(pageRes.ok, true, pageRes.reason);
  const serializedRows = JSON.stringify(s1.rows);
  assert.equal(serializedRows.includes('pass_'), false);
  assert.equal(serializedRows.includes('secret'), false);

  // Silent frame & small position walk do not bump revision.
  npcA.mesh.position.x = 1.25;
  const s2 = auth.sample();
  assert.equal(s2.rows.find(r => r.npcId === 'npc_a').revision, 0);

  // Floor change bumps revision.
  npcA.floorId = 2;
  const s3 = auth.sample();
  assert.equal(s3.rows.find(r => r.npcId === 'npc_a').revision, 1);

  // Filters & maxRows.
  const floor1 = auth.sample({ floorId: 1 });
  assert.deepEqual(floor1.rows.map(r => r.npcId), ['npc_up']);
  const byIds = auth.sample({ npcIds: ['npc_b'] });
  assert.deepEqual(byIds.rows.map(r => r.npcId), ['npc_b']);
  const limited = auth.sample({ maxRows: 1 });
  assert.equal(limited.rows.length, 1);
  assert.equal(limited.hasMore, true);
  assert.equal(auth.sample({ regionId: 'reg_none' }).rows.length, 0);

  // Invalid NPC IDs rejected on read/prepare.
  assert.equal(auth.read({ npcId: 'port/illegal' }).reason, 'invalid_npc_id');
  assert.equal(auth.read({ npcId: 'pass_1234' }).reason, 'invalid_npc_id');
});

test('isolated listEntities working set, eligibility edge cases (disconnected, dead, floor, domain, controller, schedule, stale binding), and restore revocation', t => {
  const actors = makeActorMap();
  const { game, residents } = makeHarness(t);
  const offlineNpc = makeEntity('npc_iso', { x: 1, z: 0 });
  game.worldEntities.push(offlineNpc);
  residents.step(makeFrame(1, { revision: 1 }));
  // Mark offlineNpc protected down and hostile in offline host state.
  residents._protectedDown.add('npc_iso');

  const roomNpc = makeEntity('npc_iso', { x: 1, z: 0 });
  const deadNpc = makeEntity('npc_dead', { x: 1, z: 0, alive: false });
  const sleepNpc = makeEntity('npc_sleep', { x: 1, z: 0, scheduleId: 'sched_sleep' });
  const roomEntities = [roomNpc, deadNpc, sleepNpc];
  let admitted = true;
  let inCombat = false;

  const auth = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
    isAdmitted: () => admitted,
    isInCombat: () => inCombat,
    listEntities: () => roomEntities,
  });

  // Isolated roomNpc is NOT affected by offline `_protectedDown`.
  assert.equal(auth.read({ npcId: 'npc_iso', actorId: GUEST_A_ID, verb: 'talk' }).ok, true);

  // Dead NPC rejected.
  assert.equal(auth.read({ npcId: 'npc_dead', actorId: GUEST_A_ID, verb: 'talk' }).reason, 'npc_dead');

  // Disconnected actor rejected.
  actors.get(GUEST_A_ID).connected = false;
  assert.equal(auth.read({ npcId: 'npc_iso', actorId: GUEST_A_ID, verb: 'talk' }).reason, 'actor_disconnected');
  actors.get(GUEST_A_ID).connected = true;

  // Unadmitted actor rejected.
  admitted = false;
  assert.equal(auth.read({ npcId: 'npc_iso', actorId: GUEST_A_ID, verb: 'talk' }).reason, 'not_admitted');
  admitted = true;

  // Dead/hp=0 actor rejected.
  actors.get(GUEST_A_ID).hp = 0;
  assert.equal(auth.read({ npcId: 'npc_iso', actorId: GUEST_A_ID, verb: 'talk' }).reason, 'actor_unavailable');
  actors.get(GUEST_A_ID).hp = 24;

  // Combat lock rejected.
  inCombat = true;
  assert.equal(auth.read({ npcId: 'npc_iso', actorId: GUEST_A_ID, verb: 'talk' }).code, 'IN_COMBAT');
  inCombat = false;

  // Floor & domain mismatch.
  actors.get(GUEST_A_ID).floorId = 1;
  assert.equal(auth.read({ npcId: 'npc_iso', actorId: GUEST_A_ID, verb: 'talk' }).code, 'FLOOR_MISMATCH');
  actors.get(GUEST_A_ID).floorId = 0;
  actors.get(GUEST_A_ID).domainId = SpatialDomainId.INTERIOR_INSTANCE;
  assert.equal(auth.read({ npcId: 'npc_iso', actorId: GUEST_A_ID, verb: 'talk' }).code, 'DOMAIN_MISMATCH');
  actors.get(GUEST_A_ID).domainId = SpatialDomainId.OVERWORLD;

  // Entity replacement bumps bindingEpoch and rejects stale bindingEpoch.
  const r0 = auth.read({ npcId: 'npc_iso', actorId: GUEST_A_ID, verb: 'talk' });
  roomEntities[0] = makeEntity('npc_iso', { x: 1, z: 0 });
  const rStaleEpoch = auth.read({
    npcId: 'npc_iso',
    actorId: GUEST_A_ID,
    verb: 'talk',
    expected: { bindingEpoch: r0.bindingEpoch },
  });
  assert.equal(rStaleEpoch.code, 'STALE_BINDING');

  // Self-target rejected.
  actors.set('npc_iso', {
    actorId: 'npc_iso',
    connected: true,
    alive: true,
    position: makePos(1, 0, 0),
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
  });
  assert.equal(auth.read({ npcId: 'npc_iso', actorId: 'npc_iso', verb: 'talk' }).reason, 'self_target');

  // Corrupt restore does NOT revoke active authority; valid restore DOES revoke it.
  const snap = JSON.parse(JSON.stringify(residents.serialize()));
  assert.throws(() => residents.restore({ ...snap, brain: { schemaVersion: 99, data: {} } }));
  assert.equal(auth.read({ npcId: 'npc_iso' }).ok, true);
  residents.restore(snap);
  assert.equal(auth.read({ npcId: 'npc_iso' }).reason, 'authority_disposed');
});

test('host-world controller conflict, schedule conflict, and dead recruited leave rejection', t => {
  const actors = makeActorMap();
  const { game, residents } = makeHarness(t, {
    residentPorts: {
      schedules: {
        getResidentSchedule: id => (id === 'npc_sleep'
          ? { availableForInteraction: false, activityTag: 'night_sleep', canLeave: false }
          : { availableForInteraction: true, canLeave: false }),
      },
    },
  });
  game.worldEntities.push(
    makeEntity('npc_sleep', { x: 1, z: 0 }),
    makeEntity('npc_guard', { x: 1.2, z: 0, recruitable: true }),
    makeEntity('npc_cut', { x: 1.4, z: 0 }),
  );
  residents.step(makeFrame(1, { revision: 1 }));
  residents.scene.claimController('npc_cut', 'cutscene_director');

  const partyPort = makeMockPartyPort();
  partyPort.recruited.set('npc_fallen', { ownerActorId: GUEST_A_ID, status: 'dead' });

  const auth = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
    party: partyPort,
  });
  t.after(() => auth.dispose());

  assert.equal(auth.read({ npcId: 'npc_sleep', actorId: GUEST_A_ID, verb: 'talk' }).code, 'SCHEDULE_CONFLICT');
  assert.equal(auth.read({ npcId: 'npc_guard', actorId: GUEST_A_ID, verb: 'recruit' }).code, 'ON_DUTY');
  assert.equal(auth.read({ npcId: 'npc_cut', actorId: GUEST_A_ID, verb: 'talk' }).code, 'CONTROL_CONFLICT');
  assert.equal(auth.read({ npcId: 'npc_fallen', actorId: GUEST_A_ID, verb: 'leave' }).reason, 'npc_dead');
});

test('guest rejection, scope mismatches, and narrow getRoomScope fixture support', t => {
  const actors = makeActorMap();

  // Guest session cannot bind.
  const guestH = makeHarness(t, { sessionRole: 'client' });
  const guestAuth = guestH.residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
  });
  assert.equal(guestAuth.sample().reason, 'guest_authority_forbidden');

  // Narrow getRoomScope without game.multiplayerRuntime works, and flips off when epoch changes.
  const narrowH = makeHarness(t, { inRoom: false });
  narrowH.game.worldEntities.push(makeEntity('npc_1', { x: 1, z: 0 }));
  narrowH.residents.step(makeFrame(1, { revision: 1 }));

  // Without getRoomScope and without multiplayerRuntime -> rejected not_in_room.
  const noRoom = narrowH.residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
  });
  assert.equal(noRoom.sample().reason, 'not_in_room');

  let curScope = { worldId: WORLD_ID, roomId: ROOM_ID, epoch: EPOCH, active: true, isHost: true };
  const narrowAuth = narrowH.residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
    getRoomScope: () => curScope,
  });
  t.after(() => narrowAuth.dispose());
  assert.equal(narrowAuth.sample().ok, true);
  // While active, direct act() is rejected even though multiplayerRuntime is null.
  assert.equal(narrowH.residents.act('npc_1', 'talk').code, 'IN_ROOM');

  // World/room/epoch mismatch on prepare({ scope }) and on live getRoomScope.
  assert.equal(narrowAuth.prepare({
    commandId: 'c_bad_scope',
    actorId: GUEST_A_ID,
    scope: { worldId: OTHER_WORLD_ID, roomId: ROOM_ID, epoch: EPOCH },
    intent: { v: 1, npcId: 'npc_1', verb: 'talk', expectedRevision: 0 },
  }).reason, 'room_scope_mismatch');

  curScope = { worldId: WORLD_ID, roomId: ROOM_ID, epoch: 'epoch_2', active: true, isHost: true };
  assert.equal(narrowAuth.sample().reason, 'room_scope_mismatch');
  curScope = { worldId: WORLD_ID, roomId: ROOM_ID, epoch: EPOCH, active: true, role: 'guest' };
  assert.equal(narrowAuth.sample().reason, 'guest_authority_forbidden');
});

test('adversarial inputs: getters never fire, dangerous keys, symbols, non-enumerable, custom prototypes, cycles, sparse arrays, coercion, and override keys rejected', t => {
  const actors = makeActorMap();
  const { game, residents } = makeHarness(t);
  game.worldEntities.push(makeEntity('npc_1', { x: 1, z: 0 }));
  residents.step(makeFrame(1, { revision: 1 }));

  let getterCalls = 0;
  const withGetter = (base, key) => {
    const obj = { ...base };
    Object.defineProperty(obj, key, {
      enumerable: true,
      get() {
        getterCalls += 1;
        return 'trap';
      },
    });
    return obj;
  };
  const withProtoKey = (base) => {
    const obj = { ...base };
    Object.defineProperty(obj, '__proto__', {
      enumerable: true,
      value: { polluted: true },
    });
    return obj;
  };

  // Invalid host bridge in createResidentRoomAuthority.
  assert.equal(createResidentRoomAuthority(null, {}).sample().reason, 'invalid_host_bridge');

  // Ports with getter, dangerous key, symbol key, non-enumerable key, bypass key, world mismatch.
  const basePorts = { worldId: WORLD_ID, roomId: ROOM_ID, epoch: EPOCH, resolveActor: id => actors.get(id) ?? null };
  assert.equal(residents.bindRoomAuthority(withGetter(basePorts, 'extra')).sample().reason, 'accessor_property');
  assert.equal(residents.bindRoomAuthority(withProtoKey(basePorts)).sample().reason, 'dangerous_property');
  assert.equal(residents.bindRoomAuthority({ ...basePorts, [Symbol('s')]: 1 }).sample().reason, 'invalid_field_key');
  const nonEnum = { ...basePorts };
  Object.defineProperty(nonEnum, 'hidden', { enumerable: false, value: 1 });
  assert.equal(residents.bindRoomAuthority(nonEnum).sample().reason, 'non_enumerable_property');
  assert.equal(residents.bindRoomAuthority({ ...basePorts, bypass: true }).sample().reason, 'forbidden_override_field');
  assert.equal(residents.bindRoomAuthority({ ...basePorts, worldId: OTHER_WORLD_ID }).sample().reason, 'world_mismatch');
  assert.equal(residents.bindRoomAuthority({ ...basePorts, role: 'guest' }).sample().reason, 'guest_authority_forbidden');
  assert.equal(residents.bindRoomAuthority({ ...basePorts, resolveActor: undefined }).sample().reason, 'missing_actor_resolver');

  // Valid authority for query/request/sample attacks.
  let injectedActor = null;
  const auth = residents.bindRoomAuthority({
    ...basePorts,
    resolveActor: id => injectedActor ?? actors.get(id) ?? null,
  });
  t.after(() => auth.dispose());

  // Query attacks.
  assert.equal(auth.read(withGetter({ npcId: 'npc_1' }, 'verb')).reason, 'accessor_property');
  assert.equal(auth.read(withProtoKey({ npcId: 'npc_1' })).reason, 'dangerous_property');
  assert.equal(auth.read({ npcId: 'npc_1', bypass: true }).reason, 'forbidden_override_field');
  assert.equal(auth.read({ npcId: 'npc_1', expectedRevision: '0' }).reason, 'invalid_expected_revision');
  assert.equal(auth.read({ npcId: 'npc_1', expectedRevision: 1.5 }).reason, 'invalid_expected_revision');
  assert.equal(auth.read({ npcId: 'npc_1', expectedRevision: -1 }).reason, 'invalid_expected_revision');
  assert.equal(auth.read({ npcId: 'npc_1', verb: undefined }).reason, 'explicit_undefined');
  class Custom {}
  assert.equal(auth.read(Object.assign(new Custom(), { npcId: 'npc_1' })).reason, 'invalid_read_query');
  const cyc = { npcId: 'npc_1' };
  cyc.expected = cyc;
  assert.equal(auth.read(cyc).reason, 'cyclic_input');
  assert.equal(auth.read({ npcId: 'npc_1', expected: { revision: undefined } }).reason, 'explicit_undefined');

  // Actor snapshot attacks (getter, bypass, dangerous key, actorId mismatch, peerId mismatch).
  injectedActor = withGetter(actors.get(GUEST_A_ID), 'passportId');
  assert.equal(auth.read({ npcId: 'npc_1', actorId: GUEST_A_ID, verb: 'talk' }).reason, 'accessor_property');
  injectedActor = { ...actors.get(GUEST_A_ID), bypass: true };
  assert.equal(auth.read({ npcId: 'npc_1', actorId: GUEST_A_ID, verb: 'talk' }).reason, 'forbidden_override_field');
  injectedActor = { ...actors.get(GUEST_B_ID) };
  assert.equal(auth.read({ npcId: 'npc_1', actorId: GUEST_A_ID, verb: 'talk' }).reason, 'actor_id_mismatch');
  injectedActor = null;
  assert.equal(auth.read({ npcId: 'npc_1', actorId: GUEST_A_ID, peerId: 'peer_wrong', verb: 'talk' }).reason, 'peer_id_mismatch');

  // Prepare attacks (intent with forbidden settlement/identity key, getter, unknown key, bypass).
  assert.equal(auth.prepare(withGetter({ commandId: 'c', actorId: GUEST_A_ID }, 'intent')).reason, 'accessor_property');
  assert.equal(auth.prepare({
    commandId: 'c',
    actorId: GUEST_A_ID,
    force: true,
    intent: { v: 1, npcId: 'npc_1', verb: 'talk', expectedRevision: 0 },
  }).reason, 'forbidden_override_field');
  assert.equal(auth.prepare({
    commandId: 'c',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_1', verb: 'talk', expectedRevision: 0, actorId: HOST_ACTOR_ID },
  }).reason, 'forbidden_identity_field');
  assert.equal(auth.prepare({
    commandId: 'c',
    actorId: GUEST_A_ID,
    intent: { v: 1, npcId: 'npc_1', verb: 'talk', expectedRevision: 0, price: 0 },
  }).reason, 'forbidden_settlement_field');

  // Sample attacks (sparse array, expando array, getter, maxRows out of bounds).
  // eslint-disable-next-line no-sparse-arrays
  const sparse = ['npc_1', , 'npc_2'];
  assert.equal(auth.sample({ npcIds: sparse }).reason, 'sparse_array');
  const expando = ['npc_1'];
  expando.extra = true;
  assert.equal(auth.sample({ npcIds: expando }).reason, 'invalid_npc_ids');
  assert.equal(auth.sample(withGetter({}, 'maxRows')).reason, 'accessor_property');
  assert.equal(auth.sample({ maxRows: 9999 }).reason, 'invalid_limits');
  assert.equal(auth.sample({ maxRows: 0 }).reason, 'invalid_limits');

  // Direct evaluateResidentEligibility attacks.
  assert.equal(evaluateResidentEligibility(withGetter({ mode: 'room' }, 'verb')).reason, 'accessor_property');
  assert.equal(evaluateResidentEligibility({ mode: 'solo', inRoom: true, verb: 'talk' }).code, 'IN_ROOM');
  assert.equal(evaluateResidentEligibility({ mode: 'room', inRoom: false, verb: 'talk' }).code, 'NOT_IN_ROOM');
  assert.equal(evaluateResidentEligibility({ mode: 'room', inRoom: true, verb: 'talk', bypass: true }).reason, 'forbidden_override_field');
  assert.equal(evaluateResidentEligibility({ mode: 'room', inRoom: true, verb: 'talk', npc: { npcId: 'npc_1', present: true, isResident: true, alive: true, position: { x: 1, y: 0, z: 0 }, domainId: 0, floorId: 0, questOverlay: withProtoKey({}) }, actor: { actorId: GUEST_A_ID, position: { x: 0, y: 0, z: 0 }, domainId: 0, floorId: 0 } }).reason, 'dangerous_property');

  // Solo selection getter also never fires when evaluated through ResidentInteractions.act.
  auth.dispose();
  game.multiplayerRuntime = null;
  const soloSel = withGetter({ npcId: 'npc_1' }, 'revision');
  const soloRes = residents.act('npc_1', 'talk', { selection: soloSel });
  assert.equal(soloRes.ok, false);

  assert.equal(getterCalls, 0);
});

test('LivingNpcEngine explicit decision wrapper flags: wrappedTarget, isDefaultDecideNpc, useDefaultPolicyExtras, CausalTrace, and getter/cycle safety', t => {
  const runProbe = (planner) => {
    const seen = [];
    const baseRegistry = [{
      actorId: 'npc_w',
      preferences: { temperamentTag: 'cautious' },
      stats: { intelligence: 14, courage: 0.7 },
      currentSchedule: { locationSlotId: 'stall_1', availableForInteraction: true },
    }];
    const wrappedPlanner = typeof planner === 'function' ? planner : {
      ...planner,
      ...(Object.getOwnPropertyDescriptor(planner, 'useDefaultPolicyExtras')?.value === true
        ? { useDefaultPolicyExtras: true }
        : null),
    };
    const engine = new LivingNpcEngine({
      worldId: WORLD_ID,
      registry: baseRegistry,
      residentsEnabled: true,
      planner: wrappedPlanner,
    });
    t.after(() => engine.dispose());
    const decisions = engine.step(makeFrame(1, { revision: 1 }));
    return { decisions, seen };
  };

  // 1. Plain custom wrapper without flags does NOT receive policyExtras.
  let plainCtx = null;
  const plainWrap = (npc, ctx) => { plainCtx = ctx; return decideNpc(npc, ctx); };
  runProbe({ decideNpc: plainWrap });
  assert.equal(plainCtx.temperamentTag, undefined);
  assert.equal(plainCtx.residentsEnabled, undefined);

  // 2. Single-hop `wrappedTarget` pointing to `decideNpc` receives policyExtras.
  let wtCtx = null;
  const wtWrap = (npc, ctx) => { wtCtx = ctx; return decideNpc(npc, ctx); };
  Object.defineProperty(wtWrap, 'wrappedTarget', { value: decideNpc, enumerable: false });
  runProbe({ decideNpc: wtWrap });
  assert.equal(wtCtx.temperamentTag, 'cautious');
  assert.equal(wtCtx.intelligence, 14);
  assert.equal(wtCtx.residentsEnabled, true);

  // 3. Multi-hop `wrappedTarget` chain (3 hops) receives policyExtras.
  let hopCtx = null;
  const h1 = (npc, ctx) => { hopCtx = ctx; return decideNpc(npc, ctx); };
  Object.defineProperty(h1, 'wrappedTarget', { value: decideNpc });
  const h2 = (npc, ctx) => h1(npc, ctx);
  Object.defineProperty(h2, 'wrappedTarget', { value: h1 });
  const h3 = (npc, ctx) => h2(npc, ctx);
  Object.defineProperty(h3, 'wrappedTarget', { value: h2 });
  runProbe({ decideNpc: h3 });
  assert.equal(hopCtx.temperamentTag, 'cautious');

  // 4. `isDefaultDecideNpc: true` receives policyExtras.
  let flagCtx = null;
  const flagWrap = (npc, ctx) => { flagCtx = ctx; return decideNpc(npc, ctx); };
  Object.defineProperty(flagWrap, 'isDefaultDecideNpc', { value: true });
  runProbe({ decideNpc: flagWrap });
  assert.equal(flagCtx.temperamentTag, 'cautious');

  // 5. `planner.useDefaultPolicyExtras: true` (including via ResidentInteractions non-enumerable preservation) receives policyExtras.
  let pFlagCtx = null;
  const pFlagWrap = (npc, ctx) => { pFlagCtx = ctx; return decideNpc(npc, ctx); };
  const plannerNonEnum = { decideNpc: pFlagWrap };
  Object.defineProperty(plannerNonEnum, 'useDefaultPolicyExtras', { value: true, enumerable: false });
  const { game, residents } = makeHarness(t, {
    inRoom: false,
    worldPorts: { planner: plannerNonEnum },
  });
  game.worldEntities.push(makeEntity('npc_p', {
    x: 0,
    preferences: { temperamentTag: 'warm_outspoken' },
    stats: { intelligence: 11 },
  }));
  residents.step(makeFrame(1, { revision: 1 }));
  assert.equal(pFlagCtx.temperamentTag, 'warm_outspoken');
  assert.equal(pFlagCtx.residentsEnabled, true);

  // 6. Getter and cyclic `wrappedTarget` do NOT fire getter or infinite-loop.
  let trapGetterFired = 0;
  let getterCtx = null;
  const getterWrap = (npc, ctx) => { getterCtx = ctx; return decideNpc(npc, ctx); };
  Object.defineProperty(getterWrap, 'wrappedTarget', {
    enumerable: true,
    get() { trapGetterFired += 1; return decideNpc; },
  });
  runProbe({ decideNpc: getterWrap });
  assert.equal(trapGetterFired, 0);
  assert.equal(getterCtx.temperamentTag, undefined);

  let cycCtx = null;
  const cycA = (npc, ctx) => { cycCtx = ctx; return decideNpc(npc, ctx); };
  const cycB = (npc, ctx) => cycA(npc, ctx);
  Object.defineProperty(cycA, 'wrappedTarget', { value: cycB });
  Object.defineProperty(cycB, 'wrappedTarget', { value: cycA });
  runProbe({ decideNpc: cycA });
  assert.equal(cycCtx.temperamentTag, undefined);

  // 7. Inherited `useDefaultPolicyExtras` is ignored.
  let inhCtx = null;
  const inhWrap = (npc, ctx) => { inhCtx = ctx; return decideNpc(npc, ctx); };
  const inhPlanner = Object.create({ useDefaultPolicyExtras: true });
  inhPlanner.decideNpc = inhWrap;
  const inhEngine = new LivingNpcEngine({
    worldId: WORLD_ID,
    registry: [{ actorId: 'npc_w', preferences: { temperamentTag: 'cautious' } }],
    residentsEnabled: true,
    planner: inhPlanner,
  });
  t.after(() => inhEngine.dispose());
  inhEngine.step(makeFrame(1, { revision: 1 }));
  assert.equal(inhCtx.temperamentTag, undefined);

  // 8. CausalTrace.wrapDecide(decideNpc, { mode: 'npc' }) automatically attaches wrappedTarget without manual defineProperty.
  const trace = createCausalTrace({ limit: 32, worldId: WORLD_ID });
  t.after(() => trace.dispose());
  const traced = trace.wrapDecide(decideNpc, { mode: 'npc' });
  assert.equal(Object.getOwnPropertyDescriptor(traced, 'wrappedTarget')?.value, decideNpc);
  const plainDecisions = runProbe({ decideNpc }).decisions;
  const tracedDecisions = runProbe({ decideNpc: traced }).decisions;
  assert.deepEqual(tracedDecisions, plainDecisions);
});
