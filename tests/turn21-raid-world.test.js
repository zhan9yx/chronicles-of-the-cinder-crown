/**
 * @file tests/turn21-raid-world.test.js
 * Turn 21 WP-21G verification suite:
 * - HostRaidEncounter reads active worldId via `_readConfiguredWorldId()` (including sync
 *   functions) instead of falling back to `'local'`, rejects stale/invalid worlds, non-host
 *   authority, and conflicting/invalid explicit `getFrame()` frames before advancing turns.
 * - RoomEffects.raidHooks() synchronously validates and isolates `chooseIntent`, isolates
 *   per-room overrides on reset/room-switch, revokes stale wrappers, and blocks cross-world
 *   delivery to baseline or room-scoped observers.
 * - EncounterConditions.selectCombatTarget() supports an optional synchronous `chooseIntent`
 *   observer port with exact unobserved parity, single-roll guarantees, and full fault,
 *   thenable, mutation, and late-call isolation.
 * - Export surfaces for all three production modules stay unchanged (0 new named exports).
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import * as HostRaidEncounterModule from '../src/network/HostRaidEncounter.js';
import { HostRaidEncounter } from '../src/network/HostRaidEncounter.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import * as RoomEffectsModule from '../src/network/routes/RoomEffects.js';
import { RoomEffects } from '../src/network/routes/RoomEffects.js';
import {
  DEFAULT_PROTOCOL_CAPABILITIES,
  deserializeWirePacket,
  serializeWirePacket,
} from '../src/network/WireProtocol.js';
import * as EncounterConditionsModule from '../src/combat/effects/EncounterConditions.js';
import { selectCombatTarget } from '../src/combat/effects/EncounterConditions.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { createCausalTrace, replayCausalTrace } from '../src/app/CausalTrace.js';
import { createWorldSystems } from '../src/app/WorldSystems.js';
import { subject, subjectKey } from '../src/domain/world/WorldContext.js';
import {
  createActorId,
  createPeerId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';

async function flush(turns = 8) {
  for (let i = 0; i < turns; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}

function makeIds(tag) {
  return {
    worldId: createWorldId({ deterministicSeed: `wp21g_w_${tag}` }),
    roomId: createRoomId({ deterministicSeed: `wp21g_r_${tag}` }),
    hostPeerId: createPeerId({ deterministicSeed: `wp21g_hp_${tag}` }),
    hostActorId: createActorId({ deterministicSeed: `wp21g_ha_${tag}` }),
    guestPeerId: createPeerId({ deterministicSeed: `wp21g_gp_${tag}` }),
    guestActorId: createActorId({ deterministicSeed: `wp21g_ga_${tag}` }),
  };
}

function createMemoryTransportHub() {
  const routes = new Map();
  const stateListeners = new Map();
  return {
    createTransport(peerId) {
      return {
        localPeerId: peerId,
        impairment: {},
        state: 'HANDSHAKING',
        phase: 'handshaking',
        onMessage(fn) {
          routes.set(peerId, fn);
          return () => routes.delete(peerId);
        },
        onTransportReconnected() {
          return () => {};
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
          if (nextPhase) this.phase = nextPhase;
          if (prevState !== nextState) {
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
          const encoded = serializeWirePacket(packet);
          let sent = 0;
          for (const key of routes.keys()) {
            if (key === peerId) continue;
            if (targetPeerId && targetPeerId !== '*' && key !== targetPeerId) continue;
            const parsed = deserializeWirePacket(encoded);
            assert.equal(parsed.ok, true);
            const delivered = { ...parsed.packet, fromPeerId: peerId };
            queueMicrotask(() => {
              const target = routes.get(key);
              if (target) target(structuredClone(delivered));
            });
            sent += 1;
          }
          return sent;
        },
      };
    },
  };
}

function makeUnit(id, faction, overrides = {}) {
  const unit = createCharacter({
    id,
    name: id,
    classId: overrides.classId ?? 'fighter',
    level: overrides.level ?? 5,
    faction,
    isPlayer: overrides.isPlayer ?? false,
    position: { x: 0, y: 0, z: 0, ...(overrides.position ?? {}) },
  });
  Object.assign(unit, overrides);
  unit.team = faction === 'party' ? 'party' : 'enemy';
  return unit;
}

function makeFullRoster(hostActorId, guestActorId) {
  const hostUnit = makeUnit(hostActorId, 'party', {
    classId: 'wizard',
    isPlayer: true,
    role: 'DPS',
    initiativeBonus: 100,
    knownActions: ['basic_melee', 'magic_missile'],
    spellSlots: { 1: 4 },
    maxSpellSlots: { 1: 4 },
    position: { x: 0, y: 0, z: 0 },
  });
  const guestUnit = makeUnit(guestActorId, 'party', {
    classId: 'fighter',
    isPlayer: true,
    role: 'TANK',
    initiativeBonus: 60,
    knownActions: ['basic_melee'],
    position: { x: 0, y: 0, z: 2 },
  });
  const allyScout = makeUnit('ally_scout', 'party', {
    classId: 'fighter',
    role: 'DPS',
    initiativeBonus: 80,
    hp: 40,
    maxHp: 40,
    knownActions: ['basic_melee'],
    position: { x: 1, y: 0, z: 0 },
  });
  allyScout.abilities = { ...allyScout.abilities, INT: 14 };
  const guards = Array.from({ length: 21 }, (_, idx) =>
    makeUnit(`guard_${idx + 1}`, 'party', {
      classId: 'fighter',
      role: 'DPS',
      initiativeBonus: -10 - idx,
      knownActions: ['basic_melee'],
      position: { x: -2 - (idx % 5), y: 0, z: -2 - Math.floor(idx / 5) },
    })
  );
  return { hostUnit, guestUnit, allyScout, companions: [allyScout, ...guards] };
}

function makeTiedIntentInput(worldId, actorId = 'scout', roll = undefined) {
  const selfSubj = subject({
    worldId,
    kind: 'actor',
    id: actorId,
    tags: ['diurnal'],
    values: { intelligence: 12, morale: 0.6, boldness: 0.55, sociability: 0.5, hunger: 0.2 },
  });
  const targetA = subjectKey({ worldId, kind: 'actor', id: 'foe_a' });
  const targetB = subjectKey({ worldId, kind: 'actor', id: 'foe_b' });
  return {
    self: selfSubj,
    known: [],
    candidates: [
      { id: 'foe_a', verb: 'attack', targetKey: targetA, score: 1, features: { conflict: 1, distance: 3 } },
      { id: 'foe_b', verb: 'attack', targetKey: targetB, score: 1, features: { conflict: 1, distance: 3 } },
    ],
    frame: { gameSec: 120, phase: 'morning', hour: 9, tick: 2, paused: false },
    ...(roll !== undefined ? { roll } : {}),
  };
}

function makeUniqueIntentInput(worldId, actorId = 'scout', roll = undefined) {
  const input = makeTiedIntentInput(worldId, actorId, roll);
  return {
    ...input,
    candidates: [
      { ...input.candidates[0], score: 5 },
      { ...input.candidates[1], score: 0 },
    ],
  };
}

function makeStandaloneRaid(t, { options = {}, botOverrides = {}, foeOverrides = {} } = {}) {
  const clock = new WorldClock({ totalGameSeconds: 240, baseRate: 1 });
  const combat = new CombatService({ sessionId: 'wp21g_sa', seed: 'wp21g_sa_1', enforceTurnOrder: true });
  const hero = makeUnit('hero', 'party', { isPlayer: true, initiativeBonus: -20, position: { x: 0, y: 0, z: 4 } });
  const bot = makeUnit('bot_ally', 'party', {
    role: 'DPS',
    initiativeBonus: 40,
    hp: 40,
    maxHp: 40,
    knownActions: ['basic_melee'],
    position: { x: 1, y: 0, z: 0 },
    ...botOverrides,
  });
  bot.abilities = { ...bot.abilities, INT: 14 };
  const foe = makeUnit('foe_1', 'hostile', {
    hp: 60,
    maxHp: 60,
    baseAC: 10,
    initiativeBonus: -10,
    position: { x: 2, y: 0, z: 0 },
    ...foeOverrides,
  });
  const raid = new HostRaidEncounter(
    combat,
    'enc_sa',
    'hero',
    [{ actorId: 'hero', peerId: 'peer_h' }],
    [bot],
    1,
    { clock, ...options }
  );
  assert.equal(raid.start([hero], [foe]), true);
  t.after(() => {
    raid.dispose();
    combat.dispose();
    clock.dispose();
  });
  return { raid, combat, clock, hero, bot, foe };
}

test('WP-21G: production modules add zero new named exports', () => {
  assert.deepEqual(Object.keys(HostRaidEncounterModule).sort(), ['HostRaidEncounter']);
  assert.deepEqual(Object.keys(RoomEffectsModule).sort(), [
    'RoomEffects',
    'WORLD_EFFECTS_CAPABILITY',
    'createHostFactAdapter',
  ]);
  assert.deepEqual(Object.keys(EncounterConditionsModule).sort(), [
    'combatEffects',
    'combatRows',
    'contactFromHit',
    'createConditionProjection',
    'encounterConditions',
    'selectCombatTarget',
  ]);
});

test('WP-21G exemplar: full 24-seat host raid uses function-provided real worldId, preserves human seats and parity, and stops old observer after room switch', async (t) => {
  const idsA = makeIds('exemplar_a');
  const idsB = makeIds('exemplar_b');
  const sysA = createWorldSystems({ worldId: idsA.worldId, authority: 'host' });
  const sysB = createWorldSystems({ worldId: idsB.worldId, authority: 'host' });
  t.after(() => {
    sysA.dispose();
    sysB.dispose();
  });

  const makeGetEffective = (worldId) => (actorId) => {
    if (actorId !== 'ally_scout') return null;
    return {
      key: subjectKey({ worldId, kind: 'actor', id: 'ally_scout' }),
      kind: 'actor',
      tags: ['frightened'],
      values: { intelligence: 12, morale: 0.05, fear: 0.9, boldness: 0.1, sociability: 0.5, hunger: 0.5 },
    };
  };
  const isWalkable = (pos) => Boolean(pos && pos.z >= 0 && pos.x <= 0.5);
  const canSee = () => true;

  // Baseline unobserved run in worldA for strict off/on parity.
  const hubOff = createMemoryTransportHub();
  const rosterOff = makeFullRoster(idsA.hostActorId, idsA.guestActorId);
  const hostOff = new HostAuthoritativeSession({
    transport: hubOff.createTransport(idsA.hostPeerId),
    localPeerId: idsA.hostPeerId,
    localActorId: idsA.hostActorId,
    seed: 'wp21g_ex_seed',
    worldDescriptor: { worldId: idsA.worldId },
    protocolCapabilities: DEFAULT_PROTOCOL_CAPABILITIES,
    getCombatActor: (id) => (id === idsA.hostActorId ? rosterOff.hostUnit : id === idsA.guestActorId ? rosterOff.guestUnit : null),
    getRaidCompanions: () => rosterOff.companions,
  });
  const guestOff = new HostAuthoritativeSession({
    transport: hubOff.createTransport(idsA.guestPeerId),
    localPeerId: idsA.guestPeerId,
    localActorId: idsA.guestActorId,
    worldDescriptor: { worldId: idsA.worldId },
    protocolCapabilities: DEFAULT_PROTOCOL_CAPABILITIES,
  });
  t.after(async () => {
    await guestOff.dispose();
    await hostOff.dispose();
  });
  await hostOff.joinRoom(`${idsA.roomId}_off`, {
    role: 'host',
    getWorldSystems: () => sysA,
    tactics: true,
    canSee,
    isWalkable,
    getEffective: makeGetEffective(idsA.worldId),
  });
  await guestOff.joinRoom(`${idsA.roomId}_off`, { role: 'client', hostPeerId: idsA.hostPeerId });
  await flush();
  assert.equal(hostOff._effects.raidHooks().chooseIntent, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(hostOff._effects.raidHooks(), 'chooseIntent'), false);
  const startOff = await hostOff.submitCommand('combat/start', {
    encounterId: 'enc_ex_off',
    enemies: [{ id: 'foe_1', hp: 120, maxHp: 120, ac: 5, initiativeBonus: -50, position: { x: 2, y: 0, z: 0 } }],
  });
  assert.equal(startOff.ok, true);
  assert.equal((await hostOff.submitCommand('combat/end_turn', {})).ok, true);
  const offScoutOutcome = hostOff._hostRaid.lastBotOutcomes.find((o) => o.actorId === 'ally_scout');
  const offScoutPos = { ...hostOff.combatService.getCombatant('ally_scout').position };
  const offFoeHp = hostOff.combatService.getCombatant('foe_1').hp;
  assert.equal(offScoutOutcome?.status, 'move', 'real worldId getEffective must succeed and trigger tactical retreat');

  // Observed run in worldA, then switch to room 2 in worldB (via leaveRoom) and room 3 (direct switch).
  const traceA = createCausalTrace({ limit: 64, worldId: idsA.worldId });
  const traceB = createCausalTrace({ limit: 64, worldId: idsB.worldId });
  const seenA = [];
  const seenB = [];
  const wrappedA = traceA.wrapDecide(chooseIntent);
  const wrappedB = traceB.wrapDecide(chooseIntent);
  const obsA = (inp) => {
    seenA.push(inp.self.key);
    return wrappedA(inp);
  };
  const obsB = (inp) => {
    seenB.push(inp.self.key);
    return wrappedB(inp);
  };
  t.after(() => {
    traceA.dispose();
    traceB.dispose();
  });

  const hub = createMemoryTransportHub();
  let roster = makeFullRoster(idsA.hostActorId, idsA.guestActorId);
  const host = new HostAuthoritativeSession({
    transport: hub.createTransport(idsA.hostPeerId),
    localPeerId: idsA.hostPeerId,
    localActorId: idsA.hostActorId,
    seed: 'wp21g_ex_seed',
    worldDescriptor: { worldId: idsA.worldId },
    protocolCapabilities: DEFAULT_PROTOCOL_CAPABILITIES,
    getCombatActor: (id) => (id === idsA.hostActorId ? roster.hostUnit : id === idsA.guestActorId ? roster.guestUnit : null),
    getRaidCompanions: () => roster.companions,
  });
  const guest = new HostAuthoritativeSession({
    transport: hub.createTransport(idsA.guestPeerId),
    localPeerId: idsA.guestPeerId,
    localActorId: idsA.guestActorId,
    worldDescriptor: { worldId: idsA.worldId },
    protocolCapabilities: DEFAULT_PROTOCOL_CAPABILITIES,
  });
  t.after(async () => {
    await guest.dispose();
    await host.dispose();
  });

  await host.joinRoom(`${idsA.roomId}_1`, {
    role: 'host',
    getWorldSystems: () => sysA,
    tactics: true,
    canSee,
    isWalkable,
    getEffective: makeGetEffective(idsA.worldId),
    chooseIntent: obsA,
  });
  await guest.joinRoom(`${idsA.roomId}_1`, { role: 'client', hostPeerId: idsA.hostPeerId });
  await flush();

  const hooksRoom1 = host._effects.raidHooks();
  assert.equal(typeof hooksRoom1.chooseIntent, 'function');
  assert.notEqual(hooksRoom1.chooseIntent, obsA, 'raidHooks must wrap chooseIntent in an isolated adapter');

  const start1 = await host.submitCommand('combat/start', {
    encounterId: 'enc_ex_1',
    enemies: [{ id: 'foe_1', hp: 120, maxHp: 120, ac: 5, initiativeBonus: -50, position: { x: 2, y: 0, z: 0 } }],
  });
  assert.equal(start1.ok, true);
  const raid1 = host._hostRaid;
  assert.equal(raid1.raid.slots.size, 24);
  assert.equal(typeof raid1._options.worldId, 'function', 'HostAuthoritativeSession provides worldId as a function');
  assert.equal(raid1._worldId, idsA.worldId);
  assert.equal(raid1._policyFrame().worldId, idsA.worldId);
  assert.notEqual(raid1._policyFrame().worldId, 'local');

  // Human host keeps opening turn; zero bot delegation or observer hits.
  assert.equal(host.combatService.engine.getActiveCombatant().id, idsA.hostActorId);
  assert.deepEqual(raid1.lastBotOutcomes, []);
  assert.equal(seenA.length, 0);

  assert.equal((await host.submitCommand('combat/end_turn', {})).ok, true);
  assert.equal(host.combatService.engine.getActiveCombatant().id, idsA.guestActorId);
  assert.equal(
    raid1.lastBotOutcomes.some((o) => o.actorId === idsA.hostActorId || o.actorId === idsA.guestActorId),
    false,
    'human seats must never be delegated to bots'
  );
  const normalizeOutcome = (outcome) => ({
    actorId: outcome.actorId,
    turnId: outcome.turnId,
    status: outcome.status,
    kind: outcome.kind,
    reason: outcome.reason,
    ok: outcome.ok,
    moved: outcome.moved
      ? {
          ok: outcome.moved.ok,
          actorId: outcome.moved.actorId,
          fromPos: outcome.moved.fromPos,
          position: outcome.moved.position,
          floorId: outcome.moved.floorId,
          movedMeters: outcome.moved.movedMeters,
          moveCostMeters: outcome.moved.moveCostMeters,
          difficultTerrain: outcome.moved.difficultTerrain,
          moveRemainingMeters: outcome.moved.moveRemainingMeters,
          opportunityCount: outcome.moved.opportunityCount,
          committedRevision: outcome.moved.committedRevision,
          events: outcome.moved.events.map((ev) => ({
            type: ev.type,
            actorId: ev.actorId,
            payload: ev.payload,
          })),
        }
      : null,
  });
  const onScoutOutcome = raid1.lastBotOutcomes.find((o) => o.actorId === 'ally_scout');
  assert.deepEqual(normalizeOutcome(onScoutOutcome), normalizeOutcome(offScoutOutcome));
  assert.deepEqual({ ...host.combatService.getCombatant('ally_scout').position }, offScoutPos);
  assert.equal(host.combatService.getCombatant('foe_1').hp, offFoeHp);

  assert.ok(seenA.length >= 1);
  assert.equal(seenA.every((k) => k === subjectKey({ worldId: idsA.worldId, kind: 'actor', id: 'ally_scout' })), true);
  const snapA = traceA.snapshot();
  assert.equal(snapA.rejectedRecords, 0);
  assert.equal(snapA.observerErrors, 0);
  assert.equal(snapA.entries.filter((e) => e.kind === 'decision').length, seenA.length);
  assert.equal(replayCausalTrace(snapA).ok, true);
  const countABeforeSwitch = seenA.length;

  // Leave room 1: per-room overrides cleared, saved hook & raid1 revoked.
  await guest.leaveRoom('switch');
  await host.leaveRoom('switch');
  assert.deepEqual(host._effects.raidHooks(), {});
  assert.deepEqual(raid1.advanceBots(), []);
  const staleInputA = makeUniqueIntentInput(idsA.worldId, 'ally_scout');
  assert.deepEqual(hooksRoom1.chooseIntent(staleInputA), chooseIntent(staleInputA));
  assert.equal(seenA.length, countABeforeSwitch);

  // Room 2 in worldB with traceB: only obsB observes worldB decisions; obsA stays untouched.
  roster = makeFullRoster(idsA.hostActorId, idsA.guestActorId);
  await host.joinRoom(`${idsB.roomId}_2`, {
    role: 'host',
    worldDescriptor: { worldId: idsB.worldId },
    getWorldSystems: () => sysB,
    tactics: true,
    canSee,
    isWalkable,
    getEffective: makeGetEffective(idsB.worldId),
    chooseIntent: obsB,
  });
  const hooksRoom2 = host._effects.raidHooks();
  const start2 = await host.submitCommand('combat/start', {
    encounterId: 'enc_ex_2',
    enemies: [{ id: 'foe_2', hp: 120, maxHp: 120, ac: 5, initiativeBonus: -50, position: { x: 2, y: 0, z: 0 } }],
  });
  assert.equal(start2.ok, true);
  assert.equal(host._hostRaid._policyFrame().worldId, idsB.worldId);
  assert.equal((await host.submitCommand('combat/end_turn', {})).ok, true);
  assert.equal(seenA.length, countABeforeSwitch, 'worldA observer must never receive worldB decisions');
  assert.ok(seenB.length >= 1);
  assert.equal(seenB.includes(subjectKey({ worldId: idsB.worldId, kind: 'actor', id: 'ally_scout' })), true);
  assert.equal(seenB.every((k) => JSON.parse(k)[0] === idsB.worldId), true);
  assert.equal(seenB.every((k) => JSON.parse(k)[2] !== idsA.hostActorId), true);
  const snapB = traceB.snapshot();
  assert.equal(snapB.rejectedRecords, 0);
  assert.equal(snapB.observerErrors, 0);
  assert.equal(replayCausalTrace(snapB).ok, true);
  const countBBeforeDirectSwitch = seenB.length;

  // Direct room-to-room switch without leaveRoom: clears room 2 chooseIntent and revokes hooksRoom2.
  roster = makeFullRoster(idsA.hostActorId, idsA.guestActorId);
  await host.joinRoom(`${idsB.roomId}_3`, {
    role: 'host',
    worldDescriptor: { worldId: idsB.worldId },
    getWorldSystems: () => sysB,
  });
  assert.deepEqual(host._effects.raidHooks(), {});
  const staleInputB = makeUniqueIntentInput(idsB.worldId, 'ally_scout');
  assert.deepEqual(hooksRoom2.chooseIntent(staleInputB), chooseIntent(staleInputB));
  const start3 = await host.submitCommand('combat/start', {
    encounterId: 'enc_ex_3',
    enemies: [{ id: 'foe_3', hp: 120, maxHp: 120, ac: 5, initiativeBonus: -50, position: { x: 2, y: 0, z: 0 } }],
  });
  assert.equal(start3.ok, true);
  assert.equal((await host.submitCommand('combat/end_turn', {})).ok, true);
  assert.equal(seenA.length, countABeforeSwitch);
  assert.equal(seenB.length, countBBeforeDirectSwitch);
});

test('WP-21G: HostRaidEncounter validates active worldId reader, authority, explicit getFrame, and keeps anonymous legacy path', async (t) => {
  const worldA = createWorldId({ deterministicSeed: 'wp21g_sa_a' });
  const worldB = createWorldId({ deterministicSeed: 'wp21g_sa_b' });
  const actorNotWorld = createActorId({ deterministicSeed: 'wp21g_sa_actor' });

  // 1. Dynamic worldId reader transitions and authority flips fail closed before observer/roll/turn advance.
  let curWorld = worldA;
  let curAuth = 'host';
  let curFrame = null;
  let observerHits = 0;
  let rollHits = 0;
  let throwWorld = false;
  let throwAuth = false;
  let throwFrame = false;
  const fx = makeStandaloneRaid(t, {
    options: {
      worldId: () => {
        if (throwWorld) throw new Error('world_down');
        return curWorld;
      },
      authority: () => {
        if (throwAuth) throw new Error('auth_down');
        return curAuth;
      },
      getFrame: () => {
        if (throwFrame) throw new Error('frame_down');
        return curFrame;
      },
      chooseIntent: (inp) => {
        observerHits += 1;
        return chooseIntent(inp);
      },
      roll: () => {
        rollHits += 1;
        return 0.25;
      },
    },
  });
  assert.equal(fx.raid._policyFrame().worldId, worldA);

  const expectRejected = (expectedReason, label) => {
    const turnBefore = fx.combat.engine.turnIndex;
    const foeHpBefore = fx.combat.getCombatant('foe_1').hp;
    const evs = fx.raid.advanceBots();
    assert.deepEqual(evs, [], label);
    assert.equal(fx.raid.lastDecision?.ok, false, label);
    assert.equal(fx.raid.lastDecision?.reason, expectedReason, label);
    assert.equal(fx.raid.lastBotOutcomes.at(-1)?.reason, expectedReason, label);
    assert.equal(fx.combat.engine.turnIndex, turnBefore, `${label}: turn must not advance`);
    assert.equal(fx.combat.getCombatant('foe_1').hp, foeHpBefore, `${label}: foe hp unchanged`);
    assert.equal(observerHits, 0, `${label}: observer must not run`);
    assert.equal(rollHits, 0, `${label}: roll must not run`);
  };

  curWorld = worldB;
  expectRejected('cross_world_identity', 'world flipped A->B');
  for (const bad of [undefined, null, '', '   ', ' trimmed ', 123, actorNotWorld, Promise.resolve(worldA)]) {
    curWorld = bad;
    expectRejected('invalid_world_id', `bad world ${String(bad)}`);
  }
  curWorld = Promise.reject(new Error('late_world'));
  expectRejected('invalid_world_id', 'rejected world promise');
  await flush(2);
  throwWorld = true;
  expectRejected('invalid_world_id', 'throwing worldId');
  throwWorld = false;
  curWorld = worldA;

  for (const badAuth of ['guest', 'solo', 'admin', null, '']) {
    curAuth = badAuth;
    expectRejected('not_host_authority', `bad authority ${String(badAuth)}`);
  }
  throwAuth = true;
  expectRejected('not_host_authority', 'throwing authority');
  throwAuth = false;
  curAuth = 'host';

  // Explicit getFrame validation: conflicts, missing worldId, bad authority, malformed, accessor trap, paused.
  curFrame = { worldId: worldB, gameSec: 100 };
  expectRejected('cross_world_identity', 'conflicting frame worldB');
  curFrame = { worldId: 'local', gameSec: 100 };
  expectRejected('cross_world_identity', 'conflicting frame local');
  curFrame = { gameSec: 100 };
  expectRejected('invalid_frame', 'frame missing worldId');
  curFrame = { worldId: '', gameSec: 100 };
  expectRejected('invalid_frame', 'frame empty worldId');
  curFrame = { worldId: worldA, authority: 'guest', gameSec: 100 };
  expectRejected('not_host_authority', 'frame guest authority');
  curFrame = { worldId: worldA, authority: 'solo', gameSec: 100 };
  expectRejected('not_host_authority', 'frame solo authority');
  curFrame = { worldId: worldA, authority: 'other', gameSec: 100 };
  expectRejected('invalid_frame', 'frame unknown authority');
  curFrame = { worldId: worldA, ok: false, reason: 'disposed' };
  expectRejected('invalid_frame', 'frame ok:false');
  curFrame = { worldId: worldA, gameSec: -1 };
  expectRejected('invalid_frame', 'frame negative gameSec');
  curFrame = { worldId: worldA, tick: 1.5 };
  expectRejected('invalid_frame', 'frame fractional tick');
  curFrame = { worldId: worldA, paused: 'yes' };
  expectRejected('invalid_frame', 'frame non-boolean paused');
  curFrame = new Date();
  expectRejected('invalid_frame', 'frame Date instance');
  curFrame = [];
  expectRejected('invalid_frame', 'frame array');
  curFrame = 42;
  expectRejected('invalid_frame', 'frame primitive');
  curFrame = Promise.reject(new Error('late_frame'));
  expectRejected('invalid_frame', 'frame rejected promise');
  await flush(2);
  let frameGetterHits = 0;
  const getterFrame = {};
  Object.defineProperty(getterFrame, 'worldId', {
    enumerable: true,
    get() {
      frameGetterHits += 1;
      return worldA;
    },
  });
  Object.defineProperty(getterFrame, 'then', {
    enumerable: true,
    get() {
      frameGetterHits += 1;
      return () => {};
    },
  });
  curFrame = getterFrame;
  expectRejected('invalid_frame', 'frame with getters');
  assert.equal(frameGetterHits, 0, 'frame getters must never be invoked');
  throwFrame = true;
  expectRejected('invalid_frame', 'throwing getFrame');
  throwFrame = false;

  // Explicit paused frame returns [] without rejecting or advancing turn or invoking observer.
  curFrame = { worldId: worldA, gameSec: 300, paused: true };
  assert.deepEqual(fx.raid.advanceBots(), []);
  assert.equal(observerHits, 0);
  assert.equal(fx.combat.engine.getActiveCombatant().id, 'bot_ally');

  // Matching explicit frame succeeds (and turn was not poisoned by earlier rejections).
  curFrame = { worldId: worldA, gameSec: 300, tick: 5, authority: 'host' };
  const pf = fx.raid._policyFrame();
  assert.equal(pf.worldId, worldA);
  assert.equal(pf.gameSec, 300);
  assert.equal(pf.tick, 5);
  fx.raid.advanceBots();
  assert.equal(observerHits, 2); // target selection + action selection after WP-21R
  assert.equal(fx.raid.lastBotOutcomes.at(-1)?.status, 'action');

  // 2. Constructor-time invalid worldId/authority/getFrame & getter traps.
  let optGetterHits = 0;
  const trapOpts = {};
  for (const key of ['worldId', 'authority', 'getFrame', 'chooseIntent']) {
    Object.defineProperty(trapOpts, key, {
      enumerable: true,
      get() {
        optGetterHits += 1;
        return () => worldA;
      },
    });
  }
  const trapCombat = new CombatService({ sessionId: 'wp21g_trap', seed: 't1', enforceTurnOrder: true });
  const trapRaid = new HostRaidEncounter(
    trapCombat,
    'enc_trap',
    'hero',
    [{ actorId: 'hero', peerId: 'ph' }],
    [makeUnit('bot_t', 'party', { initiativeBonus: 40, position: { x: 1, y: 0, z: 0 } })],
    1,
    trapOpts
  );
  t.after(() => {
    trapRaid.dispose();
    trapCombat.dispose();
  });
  assert.equal(optGetterHits, 0, 'constructor option getters must never be invoked');
  assert.equal(trapRaid._worldId, null);
  assert.equal(
    trapRaid.start(
      [makeUnit('hero', 'party', { isPlayer: true, initiativeBonus: -20 })],
      [makeUnit('foe_t', 'hostile', { initiativeBonus: -10, position: { x: 2, y: 0, z: 0 } })]
    ),
    true
  );
  assert.deepEqual(trapRaid.advanceBots(), []);
  assert.equal(trapRaid.lastDecision?.reason, 'not_host_authority');
  assert.equal(optGetterHits, 0);

  for (const badInit of [() => undefined, async () => worldA, null, '', 99]) {
    const r = makeStandaloneRaid(t, { options: { worldId: badInit } });
    assert.equal(r.raid._worldId, null);
    assert.deepEqual(r.raid._policyFrame(), { ok: false, reason: 'invalid_world_id' });
    assert.deepEqual(r.raid.advanceBots(), []);
    assert.equal(r.raid.lastDecision?.reason, 'invalid_world_id');
  }

  // 3. Mismatched 'local' getEffective on a real-world raid is rejected (never silently aliased).
  const mismatch = makeStandaloneRaid(t, {
    options: {
      worldId: () => worldA,
      tactics: true,
      getEffective: () => ({
        key: subjectKey({ worldId: 'local', kind: 'actor', id: 'bot_ally' }),
        kind: 'actor',
        tags: [],
        values: { intelligence: 12, morale: 0.5, boldness: 0.5, sociability: 0.5, hunger: 0.5 },
      }),
    },
  });
  mismatch.raid.advanceBots();
  assert.equal(mismatch.raid.lastDecision?.reason, 'cross_world_identity');
  assert.equal(mismatch.raid.lastBotOutcomes.at(-1)?.status, 'rejected');

  // 4. Anonymous legacy 6-arg constructor stays 'local' and supports explicit null opt-out on chooseIntent.
  const legCombat = new CombatService({ sessionId: 'wp21g_leg', seed: 'l1', enforceTurnOrder: true });
  const legRaid = new HostRaidEncounter(
    legCombat,
    'enc_leg',
    'hero',
    [{ actorId: 'hero', peerId: 'ph' }],
    [makeUnit('bot_l', 'party', { initiativeBonus: 40, knownActions: ['basic_melee'], position: { x: 1, y: 0, z: 0 } })],
    1
  );
  t.after(() => {
    legRaid.dispose();
    legCombat.dispose();
  });
  assert.equal(legRaid._worldId, 'local');
  assert.equal(legRaid._policyFrame().worldId, 'local');
  assert.equal(
    legRaid.start(
      [makeUnit('hero', 'party', { isPlayer: true, initiativeBonus: -20 })],
      [makeUnit('foe_l', 'hostile', { initiativeBonus: -10, position: { x: 2, y: 0, z: 0 } })]
    ),
    true
  );
  let legObsHits = 0;
  legRaid.advanceBots({
    chooseIntent: (inp) => {
      legObsHits += 1;
      assert.equal(inp.self.key, subjectKey({ worldId: 'local', kind: 'actor', id: 'bot_l' }));
      return { id: 'forged_id', reasons: ['spoof'] };
    },
  });
  assert.equal(legObsHits, 2); // target selection + action selection after WP-21R
  assert.equal(legRaid.lastBotOutcomes.at(-1)?.status, 'action');

  let baseOptHits = 0;
  const optOut = makeStandaloneRaid(t, {
    options: {
      worldId: () => worldA,
      chooseIntent: () => {
        baseOptHits += 1;
      },
    },
  });
  optOut.raid.advanceBots({ chooseIntent: null });
  assert.equal(baseOptHits, 0, 'explicit chooseIntent: null must opt out of base observer');
});

test('WP-21G: RoomEffects.raidHooks validates, isolates, and resets chooseIntent across rooms, worlds, and failures', async (t) => {
  const worldA = createWorldId({ deterministicSeed: 'wp21g_re_a' });
  const worldB = createWorldId({ deterministicSeed: 'wp21g_re_b' });
  const hub = createMemoryTransportHub();

  // 1. Reject async, generator, async generator, non-function, non-enumerable, inherited, and accessor chooseIntent.
  let getterHits = 0;
  const invalidValues = [
    async () => null,
    function* gen() { yield null; },
    async function* agen() { yield null; },
    true,
    42,
    'chooseIntent',
    {},
    [],
    null,
    undefined,
  ];
  for (const bad of invalidValues) {
    const effects = new RoomEffects({ role: 'host', roomId: 'r1', worldDescriptor: { worldId: worldA } }, { chooseIntent: bad });
    assert.deepEqual(effects.raidHooks(), {});
    assert.equal(Object.prototype.hasOwnProperty.call(effects.raidHooks(), 'chooseIntent'), false);
  }
  const accessorOpts = {};
  Object.defineProperty(accessorOpts, 'chooseIntent', {
    enumerable: true,
    get() {
      getterHits += 1;
      return () => null;
    },
  });
  const accEffects = new RoomEffects({ role: 'host', roomId: 'r1' }, accessorOpts);
  assert.equal(getterHits, 0);
  assert.deepEqual(accEffects.raidHooks(), {});

  const nonEnumOpts = {};
  Object.defineProperty(nonEnumOpts, 'chooseIntent', { enumerable: false, value: () => null });
  assert.deepEqual(new RoomEffects({ role: 'host', roomId: 'r1' }, nonEnumOpts).raidHooks(), {});

  const inheritedOpts = Object.create({ chooseIntent: () => null });
  assert.deepEqual(new RoomEffects({ role: 'host', roomId: 'r1' }, inheritedOpts).raidHooks(), {});

  // Passing canonical chooseIntent returns it directly without unnecessary wrapper.
  const directEff = new RoomEffects({ role: 'host', roomId: 'r1' }, { chooseIntent });
  assert.equal(directEff.raidHooks().chooseIntent, chooseIntent);

  // 2. Constructor baseline restored on reset, overridden per-room, cleared by null, and suppressed on world change.
  let baseHits = 0;
  let room1Hits = 0;
  const obsBase = () => { baseHits += 1; };
  const obsRoom1 = () => { room1Hits += 1; };
  const session = { role: 'offline', roomId: null, _disposed: false, worldDescriptor: { worldId: worldA } };
  const eff = new RoomEffects(session, { chooseIntent: obsBase });

  const inputA = makeUniqueIntentInput(worldA);
  const inputB = makeUniqueIntentInput(worldB);
  const expectedA = chooseIntent(inputA);
  const expectedB = chooseIntent(inputB);

  // While offline, baseline wrapper exists in raidHooks but refuses to invoke observer.
  const offlineHook = eff.raidHooks().chooseIntent;
  assert.equal(typeof offlineHook, 'function');
  assert.deepEqual(offlineHook(inputA), expectedA);
  assert.equal(baseHits, 0);

  // Room 1 overrides with obsRoom1.
  session.role = 'host';
  session.roomId = 'r1';
  eff.beginHostRoom({ chooseIntent: obsRoom1 });
  const r1Hook = eff.raidHooks().chooseIntent;
  assert.deepEqual(r1Hook(inputA), expectedA);
  assert.equal(room1Hits, 1);
  assert.equal(baseHits, 0);
  // Cross-world subject passed to worldA hook does not reach obsRoom1.
  assert.deepEqual(r1Hook(inputB), expectedB);
  assert.equal(room1Hits, 1);

  // Reset restores baseline and permanently revokes r1Hook.
  session.role = 'offline';
  session.roomId = null;
  eff.reset('leave');
  assert.deepEqual(r1Hook(inputA), expectedA);
  assert.equal(room1Hits, 1);

  // Room 2 in same worldA restores obsBase.
  session.role = 'host';
  session.roomId = 'r2';
  eff.beginHostRoom({});
  const r2Hook = eff.raidHooks().chooseIntent;
  assert.deepEqual(r2Hook(inputA), expectedA);
  assert.equal(baseHits, 1);

  // Room 3 explicitly passes chooseIntent: null -> omits hook.
  session.roomId = 'r3';
  eff.beginHostRoom({ chooseIntent: null });
  assert.deepEqual(eff.raidHooks(), {});

  // Room 4 switches to worldB -> baseline bound to worldA is suppressed and r2Hook is revoked.
  session.worldDescriptor = { worldId: worldB };
  session.roomId = 'r4';
  eff.beginHostRoom({});
  assert.deepEqual(eff.raidHooks(), {});
  assert.deepEqual(r2Hook(inputB), expectedB);
  assert.equal(baseHits, 1);

  // 3. Disposing/replacing getWorldSystems disables an active hook bound to those systems.
  const sysA = createWorldSystems({ worldId: worldA, authority: 'host' });
  t.after(() => sysA.dispose());
  let sysObsHits = 0;
  const sysSession = { role: 'host', roomId: 'rs1', _disposed: false, worldDescriptor: { worldId: worldA } };
  const sysEff = new RoomEffects(sysSession, {});
  sysEff.beginHostRoom({
    getWorldSystems: () => sysA,
    chooseIntent: () => { sysObsHits += 1; },
  });
  const sysHook = sysEff.raidHooks().chooseIntent;
  assert.deepEqual(sysHook(inputA), expectedA);
  assert.equal(sysObsHits, 1);
  sysA.dispose();
  assert.deepEqual(sysHook(inputA), expectedA);
  assert.equal(sysObsHits, 1, 'disposed world systems must silence previously bound observer');

  // 4. Full observer isolation: throw, thenable (resolve/reject), forged/invalid return, mutation, extra/late roll, re-entrancy.
  const tieExpected = chooseIntent(makeTiedIntentInput(worldA, 'scout', () => 0.85));
  assert.equal(tieExpected.id, 'foe_b');

  let capturedLateRoll = null;
  const badObservers = [
    () => { throw new Error('sync_boom'); },
    () => Promise.resolve({ id: 'foe_a', reasons: ['late'] }),
    () => Promise.reject(new Error('late_reject')),
    () => ({ id: 'foe_a', reasons: ['forged'] }),
    () => ({ id: 'nonexistent', reasons: [] }),
    () => ({ ok: false, reason: 'fake_reject' }),
    () => null,
    () => undefined,
    () => 42,
    (inp) => {
      assert.equal(Object.isFrozen(inp), true);
      assert.equal(Object.isFrozen(inp.candidates), true);
      assert.equal(Object.isFrozen(inp.candidates[0]), true);
      capturedLateRoll = inp.roll;
      for (let i = 0; i < 5; i += 1) {
        assert.equal(inp.roll('decision_tie', 2), 0.85);
      }
      assert.deepEqual(inp.roll('bogus', 99), { ok: false, reason: 'roll_unavailable' });
      try { inp.candidates.push({ id: 'x' }); } catch { /* frozen */ }
      try { inp.candidates[0].score = 9999; } catch { /* frozen */ }
      try { inp.frame.gameSec = 0; } catch { /* frozen */ }
      return { id: 'foe_a', reasons: ['mutated'] };
    },
  ];
  for (const obs of badObservers) {
    const isoSession = { role: 'host', roomId: 'riso', _disposed: false, worldDescriptor: { worldId: worldA } };
    const isoEff = new RoomEffects(isoSession, {});
    isoEff.beginHostRoom({ chooseIntent: obs });
    const hook = isoEff.raidHooks().chooseIntent;
    let rolls = 0;
    const tiedInput = makeTiedIntentInput(worldA, 'scout', () => {
      rolls += 1;
      return 0.85;
    });
    const beforeSnapshot = JSON.stringify(tiedInput.candidates);
    const out = hook(tiedInput);
    assert.deepEqual(out, tieExpected);
    assert.equal(rolls, 1, 'authoritative roll must execute exactly once on tie');
    assert.equal(JSON.stringify(tiedInput.candidates), beforeSnapshot);
    assert.equal(tiedInput.frame.gameSec, 120);
  }
  await flush(2);
  assert.equal(typeof capturedLateRoll, 'function');
  assert.deepEqual(capturedLateRoll('decision_tie', 2), { ok: false, reason: 'observer_inactive' });

  // Re-entrant observer call is suppressed cleanly.
  let reentrantCount = 0;
  let reentrantHook = null;
  const reSession = { role: 'host', roomId: 'rre', _disposed: false, worldDescriptor: { worldId: worldA } };
  const reEff = new RoomEffects(reSession, {});
  reEff.beginHostRoom({
    chooseIntent: (inp) => {
      reentrantCount += 1;
      if (reentrantCount === 1) reentrantHook(inp);
      return chooseIntent(inp);
    },
  });
  reentrantHook = reEff.raidHooks().chooseIntent;
  assert.deepEqual(reentrantHook(inputA), expectedA);
  assert.equal(reentrantCount, 1);

  // Real HostAuthoritativeSession rejects invalid chooseIntent in constructor and joinRoom without leaking.
  const ids = makeIds('re_bad_sess');
  const badHost = new HostAuthoritativeSession({
    transport: hub.createTransport(ids.hostPeerId),
    localPeerId: ids.hostPeerId,
    localActorId: ids.hostActorId,
    worldDescriptor: { worldId: ids.worldId },
    chooseIntent: async () => null,
  });
  t.after(async () => { await badHost.dispose(); });
  assert.deepEqual(badHost._effects.raidHooks(), {});
  await badHost.joinRoom(ids.roomId, { role: 'host', chooseIntent: 'not_a_fn' });
  assert.deepEqual(badHost._effects.raidHooks(), {});
});

test('WP-21G: selectCombatTarget routes through optional chooseIntent observer with exact parity, single roll, and legacy anonymous path', async () => {
  const worldId = createWorldId({ deterministicSeed: 'wp21g_sct' });
  const frame = { worldId, gameSec: 180, simMs: 5000, tick: 3 };
  const actor = makeUnit('ranger', 'party', { abilities: { INT: 14 }, position: { x: 0, y: 0, z: 0 } });
  const foeA = makeUnit('foe_a', 'hostile', { hp: 30, maxHp: 30, baseAC: 12, position: { x: 4, y: 0, z: 0 } });
  const foeB = makeUnit('foe_b', 'hostile', { hp: 30, maxHp: 30, baseAC: 12, position: { x: 4, y: 0, z: 0 } });
  const foeWeak = makeUnit('foe_weak', 'hostile', { hp: 2, maxHp: 30, baseAC: 8, position: { x: 2, y: 0, z: 0 } });

  // 1. Unique winner: 0 rolls even if observer attempts to call roll; trace replays cleanly.
  const traceUnique = createCausalTrace({ limit: 16, worldId });
  const baseUnique = selectCombatTarget({ actor, targets: [foeA, foeWeak], frame });
  assert.equal(baseUnique.targetId, 'foe_weak');
  let uniqueRolls = 0;
  const tracedUnique = selectCombatTarget({
    actor,
    targets: [foeA, foeWeak],
    frame,
    roll: () => {
      uniqueRolls += 1;
      return 0.5;
    },
    chooseIntent: (inp) => {
      assert.deepEqual(inp.roll('decision_tie', 3), { ok: false, reason: 'roll_unavailable' });
      return traceUnique.wrapDecide(chooseIntent)(inp);
    },
  });
  assert.deepEqual(tracedUnique, baseUnique);
  assert.equal(uniqueRolls, 0);
  const snapU = traceUnique.snapshot();
  assert.equal(snapU.rejectedRecords, 0);
  assert.equal(snapU.observerErrors, 0);
  assert.equal(replayCausalTrace(snapU).ok, true);
  assert.equal(snapU.entries[0].input.self.key, subjectKey({ worldId, kind: 'actor', id: 'ranger' }));
  traceUnique.dispose();

  // 2. Tied targets: exact parity with trace, single roll across normal and hostile observers, plus late roll guard.
  const baseTie = selectCombatTarget({ actor, targets: [foeA, foeB], frame, roll: () => 0.9 });
  assert.equal(baseTie.targetId, 'foe_b');

  const traceTie = createCausalTrace({ limit: 16, worldId });
  let tieRolls = 0;
  const tracedTie = selectCombatTarget({
    actor,
    targets: [foeA, foeB],
    frame,
    roll: () => {
      tieRolls += 1;
      return 0.9;
    },
    chooseIntent: traceTie.wrapDecide(chooseIntent),
  });
  assert.deepEqual(tracedTie, baseTie);
  assert.equal(tieRolls, 1);
  const snapT = traceTie.snapshot();
  assert.equal(snapT.rejectedRecords, 0);
  assert.equal(snapT.observerErrors, 0);
  assert.equal(replayCausalTrace(snapT).ok, true);
  traceTie.dispose();

  let savedRoll = null;
  const hostileObservers = [
    () => { throw new Error('observer_crash'); },
    () => Promise.resolve({ id: 'foe_a', reasons: ['async'] }),
    () => Promise.reject(new Error('observer_async_crash')),
    () => ({ id: 'foe_a', reasons: ['forged'] }),
    () => ({ id: 'ghost', reasons: [] }),
    () => ({ ok: false, reason: 'fake' }),
    () => null,
    () => undefined,
    () => 'bad',
    (inp) => {
      savedRoll = inp.roll;
      inp.roll('decision_tie', 3);
      inp.roll('decision_tie', 3);
      inp.roll('extra', 0);
      try { inp.candidates[0].score = 999; } catch { /* frozen */ }
      return { id: 'foe_a', reasons: ['tampered'] };
    },
  ];
  for (const obs of hostileObservers) {
    let count = 0;
    const picked = selectCombatTarget({
      actor,
      targets: [foeA, foeB],
      frame,
      roll: () => {
        count += 1;
        return 0.9;
      },
      chooseIntent: obs,
    });
    assert.deepEqual(picked, baseTie);
    assert.equal(count, 1);
  }
  await flush(2);
  assert.deepEqual(savedRoll('decision_tie', 3), { ok: false, reason: 'observer_inactive' });

  // 3. Roll rejection and roll throw stay identical and single-roll with observer attached.
  let budgetCalls = 0;
  let budgetObsHits = 0;
  const budgetRes = selectCombatTarget({
    actor,
    targets: [foeA, foeB],
    frame,
    roll: () => {
      budgetCalls += 1;
      return { ok: false, reason: 'budget_exhausted' };
    },
    chooseIntent: (inp) => {
      budgetObsHits += 1;
      return chooseIntent(inp);
    },
  });
  assert.deepEqual(budgetRes, { ok: false, reason: 'budget_exhausted' });
  assert.equal(budgetCalls, 1);
  assert.equal(budgetObsHits, 1);

  let throwCalls = 0;
  let throwObsHits = 0;
  const throwRes = selectCombatTarget({
    actor,
    targets: [foeA, foeB],
    frame,
    roll: () => {
      throwCalls += 1;
      throw new Error('rng_broken');
    },
    chooseIntent: (inp) => {
      throwObsHits += 1;
      return chooseIntent(inp);
    },
  });
  assert.deepEqual(throwRes, { ok: false, reason: 'invalid_roll_value' });
  assert.equal(throwCalls, 1);
  assert.equal(throwObsHits, 1);

  // 4. Invalid chooseIntent ports (getter, non-enumerable, inherited, async, generator, primitives) are ignored.
  let getterHits = 0;
  const getterInput = { actor, targets: [foeA, foeB], frame, roll: () => 0.9 };
  Object.defineProperty(getterInput, 'chooseIntent', {
    enumerable: true,
    get() {
      getterHits += 1;
      return () => null;
    },
  });
  assert.deepEqual(selectCombatTarget(getterInput), baseTie);
  assert.equal(getterHits, 0);

  let asyncHits = 0;
  let genHits = 0;
  for (const bad of [
    async () => { asyncHits += 1; return null; },
    function* gen() { genHits += 1; yield null; },
    null,
    42,
    'fn',
    {},
  ]) {
    assert.deepEqual(selectCombatTarget({ actor, targets: [foeA, foeB], frame, roll: () => 0.9, chooseIntent: bad }), baseTie);
  }
  assert.equal(asyncHits, 0);
  assert.equal(genHits, 0);

  const nonEnum = { actor, targets: [foeA, foeB], frame, roll: () => 0.9 };
  let nonEnumHits = 0;
  Object.defineProperty(nonEnum, 'chooseIntent', { enumerable: false, value: () => { nonEnumHits += 1; } });
  assert.deepEqual(selectCombatTarget(nonEnum), baseTie);
  assert.equal(nonEnumHits, 0);

  let inhHits = 0;
  const inh = Object.assign(Object.create({ chooseIntent: () => { inhHits += 1; } }), {
    actor,
    targets: [foeA, foeB],
    frame,
    roll: () => 0.9,
  });
  assert.deepEqual(selectCombatTarget(inh), baseTie);
  assert.equal(inhHits, 0);

  // Canonical chooseIntent passed directly still rolls once.
  let directRolls = 0;
  assert.deepEqual(
    selectCombatTarget({
      actor,
      targets: [foeA, foeB],
      frame,
      roll: () => {
        directRolls += 1;
        return 0.9;
      },
      chooseIntent,
    }),
    baseTie
  );
  assert.equal(directRolls, 1);

  // 5. Anonymous legacy path (no frame) and early-exit rejections do not invoke observer.
  let anonKey = null;
  const anon = selectCombatTarget({
    actor,
    targets: [foeA, foeWeak],
    chooseIntent: (inp) => {
      anonKey = inp.self.key;
      return chooseIntent(inp);
    },
  });
  assert.equal(anon.targetId, 'foe_weak');
  assert.equal(anonKey, subjectKey({ worldId: 'local', kind: 'actor', id: 'ranger' }));
  assert.deepEqual(selectCombatTarget({ actor, targets: [foeA, foeWeak] }), anon);

  let earlyHits = 0;
  const earlyObs = () => { earlyHits += 1; };
  assert.equal(selectCombatTarget({ actor, targets: [], frame, chooseIntent: earlyObs }), null);
  assert.equal(
    selectCombatTarget({ actor: makeUnit('dead', 'party', { hp: 0 }), targets: [foeA], frame, chooseIntent: earlyObs }),
    null
  );
  assert.equal(
    selectCombatTarget({ actor, targets: [makeUnit('hid', 'hostile', { isStealth: true })], frame, chooseIntent: earlyObs }),
    null
  );
  const otherWorld = createWorldId({ deterministicSeed: 'wp21g_sct_other' });
  const badSelf = selectCombatTarget({
    actor,
    targets: [foeA],
    frame,
    self: { key: subjectKey({ worldId: otherWorld, kind: 'actor', id: 'ranger' }), kind: 'actor', tags: [], values: {} },
    chooseIntent: earlyObs,
  });
  assert.deepEqual(badSelf, { ok: false, reason: 'subject_mismatch' });
  const badEff = selectCombatTarget({
    actor,
    targets: [foeA],
    frame,
    effective: { key: subjectKey({ worldId: otherWorld, kind: 'actor', id: 'ranger' }), kind: 'actor', tags: [], values: {} },
    chooseIntent: earlyObs,
  });
  assert.deepEqual(badEff, { ok: false, reason: 'cross_world_identity' });
  assert.equal(earlyHits, 0);
});
