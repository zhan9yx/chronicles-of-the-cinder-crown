import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorldId } from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/index.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import { readFrame, subject, subjectKey } from '../src/domain/world/WorldContext.js';
import { UnifiedWorldRuntime } from '../src/app/UnifiedWorldRuntime.js';
import { LiveEncounter } from '../src/app/LiveEncounter.js';
import { readEphemeralRows } from '../src/app/WorldSystemPorts.js';
import { installWorldBinding, roomWorldOptions } from '../src/app/WorldSystemBinding.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import { HostRaidEncounter } from '../src/network/HostRaidEncounter.js';
import {
  DEFAULT_PROTOCOL_CAPABILITIES,
  deserializeWirePacket,
  serializeWirePacket,
} from '../src/network/WireProtocol.js';
import { advanceEffects } from '../src/combat/effects/EffectTiming.js';

const flush = async (turns = 6) => {
  for (let i = 0; i < turns; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
};

function makeClock(sec = 300) {
  const clock = new WorldClock({ totalGameSeconds: sec, baseRate: 1 });
  return clock;
}

function makeFrame(clock, worldId, authority = 'host', patch = {}) {
  const frame = readFrame({
    worldId,
    authority,
    clock,
    tick: 1,
    simMs: 0,
    round: 1,
    paused: false,
    ...patch,
  });
  assert.notEqual(frame.ok, false, frame.reason);
  return frame;
}

function makeUnit(id, faction, overrides = {}) {
  const unit = createCharacter({
    id,
    name: id,
    classId: overrides.classId ?? 'wizard',
    level: overrides.level ?? 5,
    faction,
    position: { x: 0, y: 0, z: 0, ...(overrides.position ?? {}) },
  });
  Object.assign(unit, overrides);
  if (overrides.abilities) {
    unit.abilities = { ...unit.abilities, ...overrides.abilities };
  }
  return unit;
}

function findSeed(actionId, wantHit, targetBaseAC = 10) {
  for (let i = 1; i <= 400; i += 1) {
    const seed = `t19h_${actionId}_${wantHit ? 'hit' : 'miss'}_${i}`;
    const combat = new CombatService({ sessionId: 'probe', seed, enforceTurnOrder: false });
    const caster = makeUnit('caster', 'party', { classId: 'wizard', level: 5, position: { x: 0, y: 0, z: 0 } });
    const target = makeUnit('target', 'hostile', {
      classId: 'fighter',
      level: 5,
      baseAC: targetBaseAC,
      hp: 120,
      maxHp: 120,
      autoUseShieldReaction: false,
      position: { x: 4, y: 0, z: 0 },
    });
    combat.startEncounter([caster, target]);
    const res = combat.resolveAction({
      commandId: 'probe_cmd',
      actorId: 'caster',
      actionId,
      targetIds: ['target'],
      enforceTurnOrder: false,
    });
    combat.dispose();
    if (res.ok && res.hit === wantHit && (wantHit ? res.totalDamage > 0 : res.totalDamage === 0)) {
      return seed;
    }
  }
  throw new Error(`Could not find seed for ${actionId} wantHit=${wantHit}`);
}

const FIRE_HIT_SEED = findSeed('fire_bolt', true, 10);
const FIRE_MISS_SEED = findSeed('fire_bolt', false, 24);
const FROST_HIT_SEED = findSeed('ray_of_frost', true, 10);

function createWireHub() {
  const routes = new Map();
  const log = [];
  function createTransport(peerId) {
    return {
      localPeerId: peerId,
      impairment: {},
      state: 'HANDSHAKING',
      onMessage(fn) {
        routes.set(peerId, fn);
        return () => routes.delete(peerId);
      },
      onTransportReconnected() {
        return () => {};
      },
      notifySessionPhase(next) {
        this.state = next;
      },
      getMetrics() {
        return {};
      },
      send(packet, { targetPeerId } = {}) {
        const encoded = serializeWirePacket(packet);
        let sent = 0;
        for (const [toPeerId, fn] of routes.entries()) {
          if (toPeerId === peerId) continue;
          if (targetPeerId && targetPeerId !== '*' && toPeerId !== targetPeerId) continue;
          const parsed = deserializeWirePacket(encoded);
          assert.equal(parsed.ok, true);
          const delivered = { ...parsed.packet, fromPeerId: peerId };
          log.push({ fromPeerId: peerId, toPeerId, packet: structuredClone(delivered) });
          queueMicrotask(() => {
            const targetFn = routes.get(toPeerId);
            if (targetFn) targetFn(structuredClone(delivered));
          });
          sent += 1;
        }
        return sent;
      },
    };
  }
  return {
    log,
    createTransport,
    sentTo(peerId) {
      return log.filter((e) => e.toPeerId === peerId).map((e) => e.packet);
    },
  };
}

function makeSyntheticConditionState(targetId, effectId, skillId = 'ember') {
  const res = advanceEffects(
    null,
    { mode: 'TURN_BASED', simMs: 0, round: 1, paused: false },
    [
      {
        sessionId: 'sess_syn',
        commandId: `cmd_${targetId}_${effectId}`,
        targetId,
        skillId,
        effectId,
        kind: 'condition',
        amount: 1,
        stackPolicy: 'refresh',
        maxStacks: 1,
        duration: { unit: 'round', value: 2 },
      },
    ]
  );
  assert.ok(res.state);
  return res.state;
}

function runLocalSpell(t, { worldId, seed, skillId, casterPatch = {}, targetPatch = {} }) {
  const clock = makeClock(300);
  const combatService = new CombatService({ sessionId: 'local_sess', seed, enforceTurnOrder: false });
  const caster = makeUnit('mage', 'party', {
    classId: 'wizard',
    level: 5,
    initiativeBonus: 40,
    position: { x: 0, y: 0, z: 0 },
    ...casterPatch,
  });
  const foe = makeUnit('foe', 'hostile', {
    classId: 'fighter',
    level: 5,
    baseAC: 10,
    hp: 120,
    maxHp: 120,
    initiativeBonus: -20,
    autoUseShieldReaction: false,
    moveSpeedMeters: 9,
    position: { x: 4, y: 0, z: 0 },
    ...targetPatch,
  });
  const game = {
    seed,
    activeWorldId: worldId,
    party: [caster],
    combatService,
    combat: combatService.engine,
    worldEntities: [],
    worldClock: clock,
    worldPorts: {},
  };
  const binding = installWorldBinding(game);
  combatService.startEncounter([caster, foe]);
  const runtime = new UnifiedWorldRuntime(game);
  game.unifiedWorld = runtime;
  runtime.mode = 'TURN_BASED';
  runtime.begin();
  assert.ok(runtime.battle instanceof LiveEncounter);
  runtime.battle.nextDecision = 999999;

  t.after(() => {
    binding?.dispose();
    runtime.dispose();
    combatService.dispose();
    clock.dispose();
  });

  const sub = runtime.battle.submit({ commandId: 'local_cast', actorId: 'mage', skillId, targetIds: ['foe'] });
  assert.equal(sub.ok, true);
  runtime.battle.tick(135);
  return {
    game,
    binding,
    runtime,
    combatService,
    clock,
    inspected: binding.inspectActor('foe'),
    casterInspected: binding.inspectActor('mage'),
  };
}

function makeHostFixture(t, {
  worldId,
  seed = FIRE_HIT_SEED,
  shareCombatService = true,
  worldPorts = {},
  casterPatch = {},
  targetPatch = {},
  companions = [],
  includeFoeInCombatActor = true,
} = {}) {
  const clock = makeClock(300);
  const hub = createWireHub();
  const mage = makeUnit('mage', 'party', {
    classId: 'wizard',
    level: 5,
    initiativeBonus: 40,
    isPlayer: true,
    team: 'party',
    position: { x: 0, y: 0, z: 0 },
    ...casterPatch,
  });
  const foe = makeUnit('foe', 'hostile', {
    classId: 'fighter',
    level: 5,
    baseAC: 10,
    hp: 120,
    maxHp: 120,
    initiativeBonus: -20,
    autoUseShieldReaction: false,
    moveSpeedMeters: 9,
    position: { x: 4, y: 0, z: 0 },
    ...targetPatch,
  });
  const gameCombat = new CombatService({ sessionId: 'host_combat', seed, enforceTurnOrder: false });
  const game = {
    seed,
    activeWorldId: worldId,
    party: [mage],
    combatService: gameCombat,
    combat: gameCombat.engine,
    worldEntities: [],
    worldClock: clock,
    worldPorts,
  };
  const binding = installWorldBinding(game);
  const descriptor = { worldId };
  let hostRef = null;
  const host = new HostAuthoritativeSession({
    transport: hub.createTransport('peer_host'),
    localPeerId: 'peer_host',
    localActorId: 'mage',
    seed,
    worldClock: clock,
    worldDescriptor: descriptor,
    ...(shareCombatService ? { combatService: gameCombat } : {}),
    getCombatActor: (id) => {
      if (id === 'mage') return mage;
      if (includeFoeInCombatActor && id === 'foe') return foe;
      return null;
    },
    getRaidCompanions: () => companions,
    ...roomWorldOptions(game, descriptor, () => hostRef),
  });
  hostRef = host;
  game.multiplayerRuntime = { session: host };

  t.after(async () => {
    binding?.dispose();
    await host.dispose();
    gameCombat.dispose();
    clock.dispose();
  });

  return { clock, hub, mage, foe, game, gameCombat, binding, host, descriptor };
}

test('same spells yield identical ephemeral combatRows in local LiveEncounter and real HostAuthoritativeSession', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 't19h_parity_world' });
  const foeKey = subjectKey({ worldId, kind: 'actor', id: 'foe' });

  for (const shareCombatService of [true, false]) {
    // 1. ember -> EffectTiming-projected combat.burning
    const localFire = runLocalSpell(t, { worldId, seed: FIRE_HIT_SEED, skillId: 'ember' });
    const cellKey = subjectKey({ worldId, kind: 'cell', id: JSON.stringify([1, 0, 0, 's0', 4, 0]) });
    const cells = new Map([
      [
        JSON.stringify([1, 0, 0, 's0', 4, 0]),
        { id: JSON.stringify([1, 0, 0, 's0', 4, 0]), position: { x: 4, y: 0, z: 0 }, tags: ['wood', 'dry'], values: { flammability: 1, moisture01: 0 } },
      ],
    ]);
    const hostFire = makeHostFixture(t, {
      worldId,
      seed: FIRE_HIT_SEED,
      shareCombatService,
      worldPorts: {
        cells,
        resolveContactTarget: () => ({ targetKey: cellKey, tempC: 300 }),
      },
    });
    await hostFire.host.joinRoom('room_fire', { role: 'host', initialPosition: { x: 0, y: 0, z: 0 } });
    hostFire.binding.ensure();
    const started = await hostFire.host.submitCommand('combat/start', {
      encounterId: 'enc_fire',
      enemies: [{ id: 'foe', hp: 120, ac: 10, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
    });
    assert.equal(started.ok, true);

    const cast = await hostFire.host.submitCommand('combat/action', {
      skillId: 'ember',
      targetIds: ['foe'],
    });
    assert.equal(cast.ok, true);
    assert.deepEqual(Object.keys(cast.data.combat.raid).sort(), ['seats', 'timelines']);

    // Ensure snapshot() is never called during inspect/readEphemeralRows/readRaidCombatRows.
    const raid = hostFire.host._hostRaid;
    let snapshotCalls = 0;
    const origSnapshot = raid.snapshot.bind(raid);
    raid.snapshot = () => {
      snapshotCalls += 1;
      return origSnapshot();
    };
    const fakeTimeline = { commandId: 'tl_sentinel', actorId: 'mage', phase: 'DONE', settled: true };
    raid.timelines.push(fakeTimeline);

    const hostInspected = hostFire.binding.inspectActor('foe');
    const hostMageInspected = hostFire.binding.inspectActor('mage');
    assert.ok(localFire.inspected);
    assert.ok(hostInspected);
    assert.equal(localFire.inspected.active.length, 1);
    assert.equal(localFire.inspected.active[0].effectId, 'combat.burning');
    assert.deepEqual(hostInspected.active, localFire.inspected.active);
    assert.deepEqual(hostInspected.tags, localFire.inspected.tags);
    assert.equal(hostInspected.values.vulnerable, localFire.inspected.values.vulnerable);
    // Single-actor isolation: caster has no burning row.
    assert.deepEqual(hostMageInspected.active, []);

    const frame = makeFrame(hostFire.clock, worldId, 'host');
    const directRows = hostFire.host.readRaidCombatRows('foe', frame);
    assert.equal(Array.isArray(directRows), true);
    assert.equal(Object.isFrozen(directRows), true);
    assert.equal(Object.isFrozen(directRows[0]), true);
    assert.deepEqual(Object.keys(directRows[0]).sort(), ['effectId', 'expiresAt', 'sourceKey', 'stacks', 'targetKey']);
    assert.equal(directRows[0].expiresAt, null);
    assert.deepEqual(directRows, [
      {
        targetKey: foeKey,
        effectId: 'combat.burning',
        sourceKey: subjectKey({ worldId, kind: 'skill', id: 'ember' }),
        stacks: 1,
        expiresAt: null,
      },
    ]);
    assert.equal(snapshotCalls, 0);
    assert.equal(raid.timelines.length, 1);
    assert.equal(raid.timelines[0], fakeTimeline);
    raid.timelines.length = 0;

    // Settle pending contact.heat fact; persistent rows may contain surface.burning, zero combat.* rows.
    const adv = hostFire.game.worldSystems.advance(frame);
    assert.equal(adv.ok, true);
    const snap = hostFire.game.worldSystems.snapshot();
    assert.equal(snap.rows.some((r) => r.effectId === 'surface.burning'), true);
    assert.equal(snap.rows.some((r) => r.effectId.startsWith('combat.')), false);

    // 2. rime -> DnD unit.conditions slowed_frost (deduplicated)
    const localFrost = runLocalSpell(t, {
      worldId,
      seed: FROST_HIT_SEED,
      skillId: 'rime',
      casterPatch: { equippedIds: ['rime_rune'] },
    });
    const hostFrost = makeHostFixture(t, {
      worldId,
      seed: FROST_HIT_SEED,
      shareCombatService,
      casterPatch: { equippedIds: ['rime_rune'] },
    });
    await hostFrost.host.joinRoom('room_frost', { role: 'host', initialPosition: { x: 0, y: 0, z: 0 } });
    hostFrost.binding.ensure();
    assert.equal(
      (await hostFrost.host.submitCommand('combat/start', {
        encounterId: 'enc_frost',
        enemies: [{ id: 'foe', hp: 120, ac: 10, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
      })).ok,
      true
    );
    assert.equal(
      (await hostFrost.host.submitCommand('combat/action', {
        skillId: 'rime',
        targetIds: ['foe'],
      })).ok,
      true
    );
    const hostFrostInspected = hostFrost.binding.inspectActor('foe');
    assert.equal(localFrost.inspected.active.filter((r) => r.effectId === 'combat.slowed_frost').length, 1);
    assert.deepEqual(hostFrostInspected.active, localFrost.inspected.active);
    assert.deepEqual(hostFrostInspected.tags, localFrost.inspected.tags);
    assert.equal(hostFrostInspected.values.moveSpeedMeters, 6);
    assert.equal(
      hostFrost.game.worldSystems.snapshot().rows.some((r) => r.effectId.startsWith('combat.')),
      false
    );
  }

  // 3. Miss yields empty combatRows.
  const hostMiss = makeHostFixture(t, {
    worldId,
    seed: FIRE_MISS_SEED,
    targetPatch: { baseAC: 24 },
  });
  await hostMiss.host.joinRoom('room_miss', { role: 'host' });
  hostMiss.binding.ensure();
  assert.equal(
    (await hostMiss.host.submitCommand('combat/start', {
      encounterId: 'enc_miss',
      enemies: [{ id: 'foe', hp: 120, ac: 24, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
    })).ok,
    true
  );
  assert.equal(
    (await hostMiss.host.submitCommand('combat/action', {
      skillId: 'ember',
      targetIds: ['foe'],
    })).ok,
    true
  );
  assert.deepEqual(hostMiss.host.readRaidCombatRows('foe', makeFrame(hostMiss.clock, worldId, 'host')), []);
});

test('guest receives only approved public fields, stealth and private NPC data stay hidden, legacy peer gets zero worldEffects', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 't19h_privacy_world' });
  const foeKey = subjectKey({ worldId, kind: 'actor', id: 'foe' });
  const allyKey = subjectKey({ worldId, kind: 'actor', id: 'ally' });
  const outsiderKey = subjectKey({ worldId, kind: 'actor', id: 'town_npc' });
  const actors = new Map([
    ['town_npc', { id: 'town_npc', position: { x: 1, y: 0, z: 1 }, isNpc: true, temperamentTag: 'secret_npc' }],
  ]);
  let visibleKeys = [allyKey];
  const fx = makeHostFixture(t, {
    worldId,
    shareCombatService: false,
    worldPorts: {
      actors,
      worldSystems: { publicTags: ['warmth', 'burning'] },
      visibleSubjectKeys: () => visibleKeys,
    },
    targetPatch: {
      abilities: { INT: 22 },
      temperamentTag: 'secret_scheme',
      hiddenFortune: { secretGold: 99999 },
      privateNote: 'top_secret_npc_note',
      tags: ['secret_faction_member'],
    },
  });

  const guest = new HostAuthoritativeSession({
    transport: fx.hub.createTransport('peer_guest'),
    localPeerId: 'peer_guest',
    localActorId: 'ally',
    worldDescriptor: fx.descriptor,
  });
  const legacy = new HostAuthoritativeSession({
    transport: fx.hub.createTransport('peer_legacy'),
    localPeerId: 'peer_legacy',
    localActorId: 'old_ally',
    worldDescriptor: fx.descriptor,
    protocolCapabilities: DEFAULT_PROTOCOL_CAPABILITIES,
  });
  t.after(async () => {
    await legacy.dispose();
    await guest.dispose();
  });

  await fx.host.joinRoom('room_priv', { role: 'host', initialPosition: { x: 0, y: 0, z: 0 } });
  fx.binding.ensure();
  await guest.joinRoom('room_priv', { role: 'client', hostPeerId: 'peer_host', initialPosition: { x: 1, y: 0, z: 0 } });
  await legacy.joinRoom('room_priv', { role: 'client', hostPeerId: 'peer_host', initialPosition: { x: 2, y: 0, z: 0 } });
  await flush();

  assert.equal(guest._hostRaid, undefined);
  assert.equal(legacy._hostRaid, undefined);

  assert.equal(
    (await fx.host.submitCommand('combat/start', {
      encounterId: 'enc_priv',
      enemies: [{ id: 'foe', hp: 120, ac: 10, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
    })).ok,
    true
  );
  assert.equal(
    (await fx.host.submitCommand('combat/action', {
      skillId: 'ember',
      targetIds: ['foe'],
    })).ok,
    true
  );
  await flush();

  // Host-local combatant descriptor excludes private NPC data and raw conditionState.
  const desc = fx.host.readRaidCombatant('foe', worldId);
  assert.ok(desc && Object.isFrozen(desc) && Object.isFrozen(desc.position));
  assert.equal(desc.id, 'foe');
  assert.equal(desc.faction, 'hostile');
  assert.equal(desc.abilities, undefined);
  assert.equal(desc.temperamentTag, undefined);
  assert.equal(desc.hiddenFortune, undefined);
  assert.equal(desc.privateNote, undefined);
  assert.equal(desc.conditions, undefined);
  assert.equal(desc.conditionState, undefined);

  // Default/restricted visibility omits foe.
  assert.equal(guest.worldEffectsView.subjects.some((s) => s.key === foeKey), false);

  // Grant visibility to foe and outsider (non-combatant must not abort view()).
  visibleKeys = [allyKey, foeKey, outsiderKey];
  assert.equal(fx.host.syncWorldEffects(), true);
  await flush();

  const foeView = guest.worldEffectsView.subjects.find((s) => s.key === foeKey);
  assert.ok(foeView);
  assert.deepEqual(Object.keys(foeView).sort(), ['key', 'tags', 'values']);
  // WorldSystems.publicTags merges approved status definition tags (combat.burning) while stripping actor/hostile/private tags.
  assert.deepEqual(foeView.tags, ['burning', 'condition', 'vulnerable']);
  assert.equal(foeView.tags.includes('secret_faction_member'), false);
  assert.equal(foeView.tags.includes('hostile'), false);
  assert.equal(foeView.tags.includes('actor'), false);
  assert.equal(foeView.values.vulnerable, undefined);
  assert.equal(foeView.values.intelligence, undefined);
  assert.equal(foeView.values.moveSpeedMeters, undefined);
  assert.equal(foeView.values.ac, undefined);

  // Wire contains zero private/internal fields and no new protocol fields.
  const guestPackets = fx.hub.sentTo('peer_guest');
  const guestWire = JSON.stringify(guestPackets);
  for (const forbidden of [
    'conditionState',
    'combatRows',
    'secret_scheme',
    'secret_faction_member',
    'secretGold',
    'top_secret_npc_note',
    'secret_npc',
    'combat.burning',
  ]) {
    assert.equal(guestWire.includes(forbidden), false, `wire leaked ${forbidden}`);
  }
  const effectsWire = JSON.stringify(
    guestPackets
      .map((p) => p.initialBootstrap?.worldEffects ?? p.frame?.worldEffects ?? p.syncFrame?.worldEffects ?? null)
      .filter(Boolean)
  );
  for (const forbidden of ['schemaVersion', 'processed', 'remaining', 'commandId', 'conditionState']) {
    assert.equal(effectsWire.includes(forbidden), false, `worldEffects leaked ${forbidden}`);
  }
  const combatWire = JSON.stringify(
    guestPackets
      .flatMap((p) => p.frame?.incrementalMutations ?? [])
      .filter((m) => m.kind === 'combat_delta')
      .map((m) => m.combatSummary)
  );
  for (const forbidden of ['conditionState', 'combatRows', 'processed', 'schemaVersion']) {
    assert.equal(combatWire.includes(forbidden), false, `combatSummary leaked ${forbidden}`);
  }
  const legacyHasEffects = fx.hub
    .sentTo('peer_legacy')
    .some(
      (p) =>
        p.initialBootstrap?.worldEffects !== undefined ||
        p.frame?.worldEffects !== undefined ||
        p.syncFrame?.worldEffects !== undefined
    );
  assert.equal(legacyHasEffects, false);

  // Stealth foe is dropped from guest view even while listed in visibleSubjectKeys.
  fx.foe.isStealth = true;
  assert.equal(fx.host.syncWorldEffects(), true);
  await flush();
  assert.equal(guest.worldEffectsView.subjects.some((s) => s.key === foeKey), false);
  fx.foe.isStealth = false;

  // Guest session always rejects raid condition queries even if _hostRaid is tampered onto it.
  const frame = makeFrame(fx.clock, worldId, 'host');
  assert.deepEqual(guest.readRaidCombatRows('foe', frame), { ok: false, reason: 'not_host_authority' });
  guest._hostRaid = fx.host._hostRaid;
  assert.deepEqual(guest.readRaidCombatRows('foe', frame), { ok: false, reason: 'not_host_authority' });
  assert.equal(guest.readRaidCombatant('foe', worldId), null);
  const foeSubj = subject({ worldId, kind: 'actor', id: 'foe', tags: ['actor'], values: {} });
  const guestGame = {
    activeWorldId: worldId,
    party: [fx.foe],
    multiplayerRuntime: { session: guest },
    unifiedWorld: { battle: { conditionState: makeSyntheticConditionState('foe', 'poisoned') } },
  };
  assert.deepEqual(readEphemeralRows(guestGame, foeKey, foeSubj, frame), []);
  delete guest._hostRaid;

  // Leaving clears guest view.
  await guest.leaveRoom('done');
  assert.deepEqual(guest.worldEffectsView.subjects, []);
  assert.equal(guest._hostRaid, null);
});

test('readEphemeralRows picks host raid or local battle strictly by authority without stacking', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 't19h_branch_world' });
  const foeKey = subjectKey({ worldId, kind: 'actor', id: 'foe' });
  const foeSubj = subject({ worldId, kind: 'actor', id: 'foe', tags: ['actor'], values: {} });
  const fx = makeHostFixture(t, { worldId, shareCombatService: false });

  await fx.host.joinRoom('room_branch', { role: 'host' });
  assert.equal(
    (await fx.host.submitCommand('combat/start', {
      encounterId: 'enc_branch',
      enemies: [{ id: 'foe', hp: 120, ac: 10, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
    })).ok,
    true
  );
  assert.equal(
    (await fx.host.submitCommand('combat/action', {
      skillId: 'ember',
      targetIds: ['foe'],
    })).ok,
    true
  );

  // Inject a stale local battle with a different condition on the same actor.
  fx.game.unifiedWorld = { battle: { conditionState: makeSyntheticConditionState('foe', 'poisoned', 'venom') } };
  const hostFrame = { worldId, gameSec: 300 };
  const hostRows = readEphemeralRows(fx.game, foeKey, foeSubj, hostFrame);
  assert.deepEqual(hostRows.map((r) => r.effectId), ['combat.burning']);

  // Host branch with explicit guest or solo frame returns empty.
  assert.deepEqual(readEphemeralRows(fx.game, foeKey, foeSubj, { worldId, authority: 'guest', gameSec: 300 }), []);
  assert.deepEqual(readEphemeralRows(fx.game, foeKey, foeSubj, { worldId, authority: 'solo', gameSec: 300 }), []);

  // Solo branch (offline session / no room) reads local battle only, never stacking a spoofed raid.
  const offlineSession = new HostAuthoritativeSession({
    transport: fx.hub.createTransport('peer_offline'),
    localPeerId: 'peer_offline',
    localActorId: 'mage',
    worldDescriptor: fx.descriptor,
  });
  t.after(() => offlineSession.dispose());
  offlineSession._hostRaid = fx.host._hostRaid;
  const soloFoe = makeUnit('foe', 'hostile', { hp: 80 });
  const soloGame = {
    activeWorldId: worldId,
    party: [soloFoe],
    multiplayerRuntime: { session: offlineSession },
    unifiedWorld: { battle: { conditionState: makeSyntheticConditionState('foe', 'poisoned', 'venom') } },
  };
  const soloRows = readEphemeralRows(soloGame, foeKey, foeSubj, { worldId, gameSec: 300 });
  assert.deepEqual(soloRows.map((r) => r.effectId), ['combat.poisoned']);

  // Solo branch without active battle still projects legacy unit.conditions.
  soloFoe.conditions = [{ id: 'slowed_frost', turns: 2, sourceId: 'mage' }];
  soloGame.unifiedWorld = null;
  soloGame.multiplayerRuntime = null;
  const legacySolo = readEphemeralRows(soloGame, foeKey, foeSubj, { worldId, gameSec: 300 });
  assert.deepEqual(legacySolo.map((r) => r.effectId), ['combat.slowed_frost']);
});

test('leaveRoom, room switch, room restart, direct re-join, raid epoch advance, expiry, and dispose invalidate stale queries', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 't19h_lifecycle_world' });
  const foeKey = subjectKey({ worldId, kind: 'actor', id: 'foe' });
  const foeSubj = subject({ worldId, kind: 'actor', id: 'foe', tags: ['actor'], values: {} });
  const fx = makeHostFixture(t, {
    worldId,
    shareCombatService: true,
    casterPatch: { hp: 500, maxHp: 500, baseAC: 25 },
  });

  await fx.host.joinRoom('room_alpha', { role: 'host' });
  const oldSystems = fx.binding.ensure();
  assert.ok(oldSystems);

  // Before raid starts: no_active_raid.
  const frame = makeFrame(fx.clock, worldId, 'host');
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame), { ok: false, reason: 'no_active_raid' });
  assert.equal(fx.host.readRaidCombatant('foe', worldId), null);

  assert.equal(
    (await fx.host.submitCommand('combat/start', {
      encounterId: 'enc_1',
      enemies: [{ id: 'foe', hp: 120, ac: 10, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
    })).ok,
    true
  );
  const oldRaid = fx.host._hostRaid;
  const alphaScope = {
    roomId: fx.host.roomId,
    epoch: fx.host.worldEffectsStatus.epoch,
    encounterId: 'enc_1',
    raidEpoch: fx.host._raidEpoch,
    worldId,
  };

  assert.equal(
    (await fx.host.submitCommand('combat/action', {
      skillId: 'ember',
      targetIds: ['foe'],
    })).ok,
    true
  );
  assert.equal(fx.host.readRaidCombatRows('foe', frame, alphaScope).length, 1);

  // Two round rollovers expire burning (2 rounds).
  assert.equal((await fx.host.submitCommand('combat/end_turn', {})).ok, true);
  assert.equal(fx.host.readRaidCombatRows('foe', frame, alphaScope).length, 1);
  assert.equal((await fx.host.submitCommand('combat/end_turn', {})).ok, true);
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame, alphaScope), []);

  // Re-apply burning, then leaveRoom() -> oldRaid disposed, host offline, oldSystems disposed on ensure().
  fx.foe.baseAC = -50;
  assert.equal(
    (await fx.host.submitCommand('combat/action', {
      skillId: 'ember',
      targetIds: ['foe'],
    })).ok,
    true
  );
  assert.equal(fx.host.readRaidCombatRows('foe', frame, alphaScope).length, 1);

  await fx.host.leaveRoom('leaving');
  assert.equal(fx.host._hostRaid, null);
  assert.equal(fx.gameCombat.engine.inCombat, false);
  assert.deepEqual(oldRaid.readCombatRows('foe', frame), { ok: false, reason: 'disposed' });
  assert.equal(oldRaid.readCombatant('foe'), null);
  assert.equal(oldRaid.start([], []), false);
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame), { ok: false, reason: 'not_host_authority' });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame, alphaScope), { ok: false, reason: 'not_host_authority' });
  assert.equal(fx.host.readRaidCombatant('foe', worldId), null);
  assert.deepEqual(readEphemeralRows(fx.game, foeKey, foeSubj, frame), []);

  fx.binding.ensure();
  assert.equal(oldSystems.disposed, true);
  assert.deepEqual(oldSystems.inspect(foeKey, frame), { ok: false, reason: 'disposed' });
  assert.equal(fx.game.worldSystems.inspect(foeKey, frame), null);
  assert.deepEqual(fx.binding.inspectActor('mage').active, []);

  // Switch to room_beta: old alphaScope fails with room_mismatch even after starting a new raid.
  await fx.host.joinRoom('room_beta', { role: 'host' });
  fx.binding.ensure();
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame), { ok: false, reason: 'no_active_raid' });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame, alphaScope), { ok: false, reason: 'room_mismatch' });
  fx.foe.hp = 120;
  fx.foe.conditions = [];
  assert.equal(
    (await fx.host.submitCommand('combat/start', {
      encounterId: 'enc_1',
      enemies: [{ id: 'foe', hp: 120, ac: 10, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
    })).ok,
    true
  );
  const betaRaid = fx.host._hostRaid;
  assert.equal(
    (await fx.host.submitCommand('combat/action', {
      skillId: 'ember',
      targetIds: ['foe'],
    })).ok,
    true
  );
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame, alphaScope), { ok: false, reason: 'room_mismatch' });
  assert.deepEqual(readEphemeralRows(fx.game, foeKey, foeSubj, frame, { raidScope: alphaScope }), []);

  // Direct joinRoom without leaveRoom releases betaRaid cleanly.
  await fx.host.joinRoom('room_alpha', { role: 'host' });
  assert.equal(fx.host._hostRaid, null);
  assert.deepEqual(betaRaid.readCombatRows('foe', frame), { ok: false, reason: 'disposed' });
  // Same roomId 'room_alpha' restarted -> fresh epoch rejects old alphaScope.
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame, alphaScope), { ok: false, reason: 'epoch_mismatch' });

  // End raid via lethal hit -> encounter_inactive, then start second raid with same encounterId -> stale_encounter for old raidEpoch.
  fx.foe.hp = 1;
  fx.foe.conditions = [];
  assert.equal(
    (await fx.host.submitCommand('combat/start', {
      encounterId: 'enc_same',
      enemies: [{ id: 'foe', hp: 1, ac: 10, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
    })).ok,
    true
  );
  const raid1 = fx.host._hostRaid;
  const raid1Scope = {
    roomId: fx.host.roomId,
    epoch: fx.host.worldEffectsStatus.epoch,
    encounterId: 'enc_same',
    raidEpoch: fx.host._raidEpoch,
    worldId,
  };
  assert.equal(
    (await fx.host.submitCommand('combat/action', {
      skillId: 'ember',
      targetIds: ['foe'],
    })).ok,
    true
  );
  assert.equal(fx.gameCombat.engine.inCombat, false);
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame, raid1Scope), { ok: false, reason: 'encounter_inactive' });
  assert.equal(fx.host.readRaidCombatant('foe', worldId, raid1Scope), null);
  assert.deepEqual(readEphemeralRows(fx.game, foeKey, foeSubj, frame), []);

  fx.foe.hp = 120;
  fx.foe.conditions = [];
  assert.equal(
    (await fx.host.submitCommand('combat/start', {
      encounterId: 'enc_same',
      enemies: [{ id: 'foe', hp: 120, ac: 10, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
    })).ok,
    true
  );
  assert.deepEqual(raid1.readCombatRows('foe', frame), { ok: false, reason: 'disposed' });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame, raid1Scope), { ok: false, reason: 'stale_encounter' });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame), []);

  // Disposed host rejects with disposed.
  await fx.host.dispose();
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frame), { ok: false, reason: 'disposed' });
});

test('strict validation rejects cross-world, unknown/reserved actors, getters, dangerous keys, unstarted and replaced raids', async (t) => {
  const worldA = createWorldId({ deterministicSeed: 't19h_val_a' });
  const worldB = createWorldId({ deterministicSeed: 't19h_val_b' });
  const clock = makeClock(200);
  const frameA = makeFrame(clock, worldA, 'host');
  const frameB = makeFrame(clock, worldB, 'host');
  const fx = makeHostFixture(t, { worldId: worldA });
  t.after(() => clock.dispose());

  await fx.host.joinRoom('room_val', { role: 'host' });
  assert.equal(
    (await fx.host.submitCommand('combat/start', {
      encounterId: 'enc_val',
      enemies: [{ id: 'foe', hp: 120, ac: 10, initiativeBonus: -20, position: { x: 4, y: 0, z: 0 } }],
    })).ok,
    true
  );
  assert.equal(
    (await fx.host.submitCommand('combat/action', {
      skillId: 'ember',
      targetIds: ['foe'],
    })).ok,
    true
  );

  // Cross-world frame and scope rejected.
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frameB), { ok: false, reason: 'cross_world_identity' });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frameA, { worldId: worldB }), {
    ok: false,
    reason: 'cross_world_identity',
  });
  assert.equal(fx.host.readRaidCombatant('foe', worldB), null);
  const foeKeyB = subjectKey({ worldId: worldB, kind: 'actor', id: 'foe' });
  const foeSubjB = subject({ worldId: worldB, kind: 'actor', id: 'foe', tags: ['actor'], values: {} });
  assert.deepEqual(readEphemeralRows(fx.game, foeKeyB, foeSubjB, frameB), []);
  assert.deepEqual(readEphemeralRows(fx.game, foeKeyB, foeSubjB, frameA), []);

  // Unknown combatant (even if manually inserted into CombatService) and reserved IDs rejected.
  fx.gameCombat.engine.combatants.set('intruder', makeUnit('intruder', 'hostile'));
  assert.deepEqual(fx.host.readRaidCombatRows('intruder', frameA), { ok: false, reason: 'unknown_combatant' });
  assert.equal(fx.host.readRaidCombatant('intruder', worldA), null);
  assert.deepEqual(fx.host.readRaidCombatRows('port/table/plate', frameA), { ok: false, reason: 'unauthorized_actor' });
  assert.deepEqual(fx.host.readRaidCombatRows('system/rain', frameA), { ok: false, reason: 'unauthorized_actor' });
  for (const badId of ['', ' foe', null, undefined, 42]) {
    assert.deepEqual(fx.host.readRaidCombatRows(badId, frameA), { ok: false, reason: 'invalid_actor_id' });
  }

  // Scope and frame getter traps, unknown keys, dangerous keys, malformed values.
  let getterRan = false;
  const getterScope = {};
  Object.defineProperty(getterScope, 'roomId', {
    enumerable: true,
    get() {
      getterRan = true;
      return 'room_val';
    },
  });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frameA, getterScope), { ok: false, reason: 'invalid_scope' });
  assert.equal(getterRan, false);

  const getterFrame = { gameSec: 200 };
  Object.defineProperty(getterFrame, 'worldId', {
    enumerable: true,
    get() {
      getterRan = true;
      return worldA;
    },
  });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', getterFrame), { ok: false, reason: 'invalid_frame' });
  assert.equal(getterRan, false);

  const getterAuthFrame = { worldId: worldA, gameSec: 200 };
  Object.defineProperty(getterAuthFrame, 'authority', {
    enumerable: true,
    get() {
      getterRan = true;
      return 'host';
    },
  });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', getterAuthFrame), { ok: false, reason: 'invalid_frame' });
  assert.equal(getterRan, false);

  const getterOpts = {};
  Object.defineProperty(getterOpts, 'raidScope', {
    enumerable: true,
    get() {
      getterRan = true;
      return undefined;
    },
  });
  const foeKeyA = subjectKey({ worldId: worldA, kind: 'actor', id: 'foe' });
  const foeSubjA = subject({ worldId: worldA, kind: 'actor', id: 'foe', tags: ['actor'], values: {} });
  assert.deepEqual(readEphemeralRows(fx.game, foeKeyA, foeSubjA, frameA, getterOpts), []);
  assert.equal(getterRan, false);

  const protoScope = {};
  Object.defineProperty(protoScope, '__proto__', { value: {}, enumerable: true, configurable: true, writable: true });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frameA, protoScope), { ok: false, reason: 'dangerous_property' });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', frameA, { extra: 1 }), { ok: false, reason: 'unknown_field' });
  for (const badScope of [null, [], 'room_val', 1]) {
    assert.deepEqual(fx.host.readRaidCombatRows('foe', frameA, badScope), { ok: false, reason: 'invalid_scope' });
  }
  for (const badEpoch of [-1, 1.5, Number.NaN, '1']) {
    assert.deepEqual(fx.host.readRaidCombatRows('foe', frameA, { raidEpoch: badEpoch }), {
      ok: false,
      reason: 'stale_encounter',
    });
  }
  assert.deepEqual(fx.host.readRaidCombatRows('foe', { worldId: worldA, gameSec: 200, authority: 'solo' }), {
    ok: false,
    reason: 'not_host_authority',
  });
  assert.deepEqual(fx.host.readRaidCombatRows('foe', { worldId: worldA, gameSec: 200, authority: 'guest' }), {
    ok: false,
    reason: 'not_host_authority',
  });

  // Standalone HostRaidEncounter checks: unstarted, dynamic authority/world flip, undisposed replacement.
  let curAuth = 'host';
  let curWorld = worldA;
  const standaloneCombat = new CombatService({ sessionId: 'standalone', seed: FIRE_HIT_SEED, enforceTurnOrder: false });
  const h = makeUnit('hero', 'party', { initiativeBonus: 40 });
  const f = makeUnit('foe', 'hostile', { hp: 100, baseAC: 10, initiativeBonus: -20, autoUseShieldReaction: false });
  const raid = new HostRaidEncounter(
    standaloneCombat,
    'enc_sa',
    'hero',
    [{ actorId: 'hero', peerId: 'p1' }],
    [],
    3,
    { worldId: () => curWorld, authority: () => curAuth, clock }
  );
  t.after(() => {
    raid.dispose();
    standaloneCombat.dispose();
  });
  assert.deepEqual(raid.readCombatRows('foe', frameA), { ok: false, reason: 'encounter_not_started' });
  assert.equal(raid.start([h], [f]), true);
  assert.deepEqual(raid.readCombatRows('foe', frameA, { raidEpoch: 2 }), { ok: false, reason: 'stale_encounter' });
  assert.deepEqual(raid.readCombatRows('foe', frameA, { encounterId: 'other' }), {
    ok: false,
    reason: 'stale_encounter',
  });
  assert.deepEqual(raid.readCombatRows('foe', frameA, { raidEpoch: 3, encounterId: 'enc_sa', worldId: worldA }), []);

  curAuth = 'guest';
  assert.deepEqual(raid.readCombatRows('foe', frameA), { ok: false, reason: 'not_host_authority' });
  curAuth = 'host';

  curWorld = worldB;
  assert.deepEqual(raid.readCombatRows('foe', frameB), { ok: false, reason: 'cross_world_identity' });
  curWorld = worldA;

  // Replacing encounter units in CombatService without calling raid.dispose() is caught as stale_encounter.
  const f2 = makeUnit('foe', 'hostile', { hp: 100, baseAC: 10 });
  standaloneCombat.startEncounter([makeUnit('hero', 'party'), f2]);
  assert.deepEqual(raid.readCombatRows('foe', frameA), { ok: false, reason: 'stale_encounter' });

  // Cloned raid companion is tracked by its live CombatService instance and rejects disposed reads.
  const compCombat = new CombatService({ sessionId: 'comp_sa', seed: FIRE_HIT_SEED, enforceTurnOrder: false });
  const comp = makeUnit('comp_1', 'party', { hp: 40, maxHp: 40, role: 'DPS', position: { x: 1, y: 0, z: 0 } });
  const compRaid = new HostRaidEncounter(
    compCombat,
    'enc_comp',
    'hero',
    [{ actorId: 'hero', peerId: 'p1' }],
    [comp],
    1,
    { worldId: worldA, clock }
  );
  t.after(() => {
    compRaid.dispose();
    compCombat.dispose();
  });
  assert.equal(compRaid.start([makeUnit('hero', 'party')], [makeUnit('foe', 'hostile')]), true);
  const liveComp = compCombat.getCombatant('comp_1');
  assert.notEqual(liveComp, comp);
  liveComp.conditions = [{ id: 'sundered_armor', turns: 2, sourceId: 'foe' }];
  const compRows = compRaid.readCombatRows('comp_1', frameA);
  assert.deepEqual(compRows.map((r) => r.effectId), ['combat.sundered_armor']);
  assert.equal(compRaid.readCombatant('comp_1')?.isParty, true);
});
