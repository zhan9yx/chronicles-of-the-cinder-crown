import test from 'node:test';
import assert from 'node:assert/strict';

import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { decideMonster } from '../src/ai/ecology/MonsterTactics.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { WildPopulation } from '../src/ai/ecology/families/WildPopulation.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { appearance, rollCamp } from '../src/ai/ecology/VariantSpawner.js';
import { decideNpc, rankGoals } from '../src/ai/npc/NpcUtilityPlanner.js';
import { LivingNpcEngine } from '../src/ai/npc/LivingNpcEngine.js';
import { WitnessAndDisposition } from '../src/ai/npc/WitnessAndDisposition.js';
import { generateSettlementHouseholdGraph } from '../src/domain/population/HouseholdGraphGenerator.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { entityRoll, readFrame, subject, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { createRegionRngStreams, ENCOUNTER_VISIBILITY_MODES } from '../src/world/generation/WorldRngStreams.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { SECONDS_PER_HOUR } from '../src/time/CalendarRules.js';
import { createActorId, createInstanceId, createWorldId } from '../src/core/IdentityIds.js';

const WORLD_ID = createWorldId({ deterministicSeed: 'turn18-decisions-world' });
const FOOD_ID = createInstanceId({ deterministicSeed: 'turn18-owned-ration' });
const FOOD_KEY = subjectKey({ worldId: WORLD_ID, kind: 'item', id: FOOD_ID });
const OWNER_ID = createActorId({ deterministicSeed: 'turn18-ration-owner' });
const OWNER_KEY = subjectKey({ worldId: WORLD_ID, kind: 'actor', id: OWNER_ID });

const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });

function makeFrameAtHour(hour, tick = 10) {
  const clock = new WorldClock({ totalGameSeconds: Math.floor(hour * SECONDS_PER_HOUR) });
  return readFrame({
    worldId: WORLD_ID,
    authority: 'solo',
    clock,
    tick,
    simMs: tick * 50,
    round: 0,
    paused: false,
  });
}

function ownedFoodCandidates(targetKey = OWNER_KEY) {
  return [
    { id: 'contest_food', verb: 'contest_food', targetKey, score: 0, features: { food: 1, owned: 1, risk: 0.6, active: 1, allyCount: 1 } },
    { id: 'warn', verb: 'warn', targetKey, score: 0, features: { alert: 1, owned: 1, risk: 0.2, allyCount: 1 } },
    { id: 'share_food', verb: 'share_food', targetKey, score: 0, features: { food: 1, share: 1, owned: 1, risk: 0.3, allyCount: 1 } },
    { id: 'yield_food', verb: 'yield_food', targetKey, score: 0, features: { yield: 1, food: 1, owned: 1, risk: 0, restful: 0.8 } },
    { id: 'confront', verb: 'confront', targetKey, score: 0, features: { conflict: 1, food: 0.6, owned: 1, risk: 0.9, active: 1, allyCount: 1 } },
  ];
}

function makeActor(seed, tags, values) {
  const id = createActorId({ deterministicSeed: seed });
  return subject({ worldId: WORLD_ID, kind: 'actor', id, tags, values });
}

function keyedRoll(seed) {
  return key => {
    let h = 2166136261;
    const text = `${seed}/${key}`;
    for (let i = 0; i < text.length; i += 1) {
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    }
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

function assertRejected(result, reason) {
  assert.equal(Object.isFrozen(result), true);
  assert.deepEqual(result, { ok: false, reason });
}

test('reference exemplar: nocturnal group facing owned food diverges by hunger, boldness, and sociability', () => {
  const night = makeFrameAtHour(22, 12);
  const candidates = ownedFoodCandidates();

  const grabber = makeActor('ex-grab', ['nocturnal'], {
    intelligence: 8, morale: 0.6, hunger: 0.95, boldness: 0.7, sociability: 0.2,
  });
  const brawler = makeActor('ex-brawl', ['nocturnal'], {
    intelligence: 8, morale: 0.9, hunger: 0.95, boldness: 0.95, sociability: 0.15,
  });
  const lookout = makeActor('ex-warn', ['nocturnal'], {
    intelligence: 8, morale: 0.6, hunger: 0.45, boldness: 0.25, sociability: 0.9,
  });
  const sharer = makeActor('ex-share', ['nocturnal'], {
    intelligence: 8, morale: 0.6, hunger: 0.2, boldness: 0.55, sociability: 0.9,
  });
  const timid = makeActor('ex-yield', ['nocturnal'], {
    intelligence: 8, morale: 0.4, hunger: 0.55, boldness: 0.2, sociability: 0.25,
  });

  const pick = self => chooseIntent({ self, known: [], candidates, frame: night });
  const rGrab = pick(grabber);
  const rBrawl = pick(brawler);
  const rWarn = pick(lookout);
  const rShare = pick(sharer);
  const rYield = pick(timid);

  assert.equal(rGrab.id, 'contest_food');
  assert.equal(rBrawl.id, 'confront');
  assert.equal(rWarn.id, 'warn');
  assert.equal(rShare.id, 'share_food');
  assert.equal(rYield.id, 'yield_food');
  assert.equal(Object.isFrozen(rGrab), true);
  assert.equal(Object.isFrozen(rGrab.reasons), true);
  assert.deepEqual(Object.keys(rGrab).sort(), ['id', 'reasons']);
  assert.ok(rGrab.reasons.includes('hunger_drive'));

  // Same threat: cautious vs cooperative individual choose differently.
  const threatCandidates = [
    { id: 'retreat', verb: 'retreat', targetKey: OWNER_KEY, score: 0, features: { yield: 1, restful: 0.5 } },
    { id: 'warn', verb: 'warn', targetKey: OWNER_KEY, score: 0, features: { alert: 1, allyCount: 2 } },
    { id: 'flank', verb: 'flank', targetKey: OWNER_KEY, score: 0, features: { conflict: 1, coordination: 1, allyCount: 2 } },
    { id: 'attack', verb: 'attack', targetKey: OWNER_KEY, score: 0, features: { conflict: 1, risk: 0.85 } },
  ];
  const cautious = makeActor('ex-cautious', ['nocturnal'], {
    intelligence: 8, morale: 0.35, hunger: 0.5, boldness: 0.15, sociability: 0.25,
  });
  const cooperative = makeActor('ex-coop', ['nocturnal'], {
    intelligence: 8, morale: 0.65, hunger: 0.5, boldness: 0.55, sociability: 0.9,
  });
  const cautiousChoice = chooseIntent({ self: cautious, known: [], candidates: threatCandidates, frame: night });
  const coopChoice = chooseIntent({ self: cooperative, known: [], candidates: threatCandidates, frame: night });
  assert.equal(cautiousChoice.id, 'retreat');
  assert.equal(coopChoice.id, 'flank');
  assert.notEqual(cautiousChoice.id, coopChoice.id);
});

test('night vs day flips circadian choices using canonical WorldClock readFrame phases', () => {
  const night = makeFrameAtHour(22, 1);
  const noon = makeFrameAtHour(12, 2);
  const nocturnal = makeActor('circ-noc', ['nocturnal'], {
    intelligence: 6, morale: 0.5, hunger: 0.68, boldness: 0.55, sociability: 0.25,
  });
  const diurnal = makeActor('circ-diu', ['diurnal'], {
    intelligence: 6, morale: 0.5, hunger: 0.68, boldness: 0.55, sociability: 0.25,
  });
  const candidates = [
    { id: 'forage_owned', verb: 'contest_food', targetKey: FOOD_KEY, score: 0, features: { food: 1, owned: 1, active: 1.2, risk: 0.4 } },
    { id: 'yield_rest', verb: 'yield_food', targetKey: FOOD_KEY, score: 0, features: { yield: 1, food: 1, owned: 1, restful: 1.2 } },
  ];

  const nocNight = chooseIntent({ self: nocturnal, known: [], candidates, frame: night });
  const nocNoon = chooseIntent({ self: nocturnal, known: [], candidates, frame: noon });
  assert.equal(nocNight.id, 'forage_owned');
  assert.equal(nocNoon.id, 'yield_rest');

  const diuNoon = chooseIntent({ self: diurnal, known: [], candidates, frame: noon });
  const diuNight = chooseIntent({ self: diurnal, known: [], candidates, frame: night });
  assert.equal(diuNoon.id, 'forage_owned');
  assert.equal(diuNight.id, 'yield_rest');
});

test('low vs high intelligence with identical other attributes diverges and never reveals hidden targets', () => {
  const frame = makeFrameAtHour(14, 5);
  const shared = { morale: 0.6, hunger: 0.5, boldness: 0.55, sociability: 0.5 };
  const low = makeActor('int-low', [], { ...shared, intelligence: 3 });
  const high = makeActor('int-high', [], { ...shared, intelligence: 14 });
  const genius = makeActor('int-max', [], { ...shared, intelligence: 30 });

  const candidates = [
    { id: 'brute_charge', verb: 'attack', targetKey: OWNER_KEY, score: 1, features: { power: 1.0, counterRisk: 1.0, lookahead: 0 } },
    { id: 'disrupt_healer', verb: 'attack', targetKey: FOOD_KEY, score: 0, features: { power: 0.4, healer: 1, lookahead: 1, counterRisk: 0.1 } },
    { id: 'feint_trap', verb: 'flank', targetKey: OWNER_KEY, score: 2, features: { minIntelligence: 12, complexity: 2, objective: 2, coordination: 1 } },
  ];
  const lowPick = chooseIntent({ self: low, known: [], candidates, frame });
  const highPick = chooseIntent({ self: high, known: [], candidates, frame });
  assert.equal(lowPick.id, 'brute_charge');
  assert.equal(highPick.id, 'feint_trap');

  // Even without complexity gates, depth-2 lookahead/counterRisk shifts target choice.
  const openCandidates = candidates.slice(0, 2);
  assert.equal(chooseIntent({ self: low, known: [], candidates: openCandidates, frame }).id, 'brute_charge');
  assert.equal(chooseIntent({ self: high, known: [], candidates: openCandidates, frame }).id, 'disrupt_healer');

  // High intelligence cannot bypass visibility, occlusion, reachability, cost, or missing known entry.
  const illegal = [
    { id: 'hidden', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { hidden: 1 } },
    { id: 'invisible', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { visible: 0 } },
    { id: 'occluded', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { occluded: 1 } },
    { id: 'unreachable', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { reachable: 0 } },
    { id: 'unaffordable', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { affordable: 0 } },
    { id: 'unseen_known', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { requiresKnown: 1 } },
  ];
  assert.equal(chooseIntent({ self: genius, known: [], candidates: illegal, frame }), null);

  // MonsterTactics integration: hidden/occluded targets skipped, unready moves emit no action.
  const mob = {
    actorId: 'mob/1', pos: pos(), alive: true, hpRatio: 1, int: 14,
    parts: ['arm_r', 'throat'], brokenParts: [], equippedIds: ['sword'],
    availableActions: ['idle', 'walk', 'run', 'attack', 'special', 'roar'],
  };
  const legacyFrame = { tick: 5, simMs: 250, revision: 1, gameSec: frame.gameSec, date: { day: 0, phase: 'afternoon' } };
  const hiddenOnly = decideMonster(mob, {
    frame: legacyFrame, ready: () => true, moves: undefined, role: 'flank',
    targets: [
      { actorId: 'ghost', pos: pos(1), alive: true, hidden: true, healer: true, score: 50 },
      { actorId: 'walled', pos: pos(1), alive: true, occlusion: 1, score: 50 },
    ],
  });
  assert.equal(hiddenOnly.kind, 'idle');
  assert.equal(hiddenOnly.action, null);
  assert.equal(hiddenOnly.intent, null);

  const visibleTargets = [
    { actorId: 'tank', pos: pos(1), alive: true, hpRatio: 1, power: 1.0, counterRisk: 1.0 },
    { actorId: 'healer', pos: pos(1.5), alive: true, hpRatio: 0.4, healer: true, lookahead: 1.0, counterRisk: 0.1 },
  ];
  const lowMobDec = decideMonster({ ...mob, int: 3 }, {
    frame: legacyFrame, ready: () => true, role: 'flank', targets: visibleTargets,
    values: shared,
  });
  const highMobDec = decideMonster({ ...mob, int: 14 }, {
    frame: legacyFrame, ready: () => true, role: 'flank', targets: visibleTargets,
    values: shared,
  });
  assert.equal(lowMobDec.action.targetIds[0], 'tank');
  assert.equal(highMobDec.action.targetIds[0], 'healer');

  const notReady = decideMonster(mob, {
    frame: legacyFrame, ready: () => false, role: 'flank', targets: visibleTargets,
  });
  assert.equal(notReady.action, null);
});

test('empty candidates, tie-breaking via entityRoll, order invariance, and redacted guest stream', () => {
  const frame = makeFrameAtHour(9, 42);
  const self = makeActor('tie-actor', [], {
    intelligence: 10, morale: 0.5, hunger: 0.5, boldness: 0.5, sociability: 0.5,
  });

  // Empty candidates -> null, not rejection.
  assert.equal(chooseIntent({ self, known: [], candidates: [], frame }), null);

  // Unique winner -> roll MUST NOT be called.
  const distinct = [
    { id: 'a', verb: 'attack', targetKey: OWNER_KEY, score: 1, features: {} },
    { id: 'b', verb: 'attack', targetKey: FOOD_KEY, score: 2, features: {} },
  ];
  const uniqueRes = chooseIntent({
    self, known: [], candidates: distinct, frame,
    roll: () => assert.fail('roll must not be called without a tie'),
  });
  assert.equal(uniqueRes.id, 'b');

  // Redacted guest stream succeeds when there is no tie, fails cleanly on a tie.
  const guestStreams = createRegionRngStreams(
    { worldSeed: 'T18-SEED', regionId: 'reg-1' },
    { encounterVisibility: ENCOUNTER_VISIBILITY_MODES.GUEST_REDACTED }
  );
  const guestRoll = (purpose, ordinal) => entityRoll(guestStreams, 'encounter', self.key, purpose, ordinal);
  assert.equal(chooseIntent({ self, known: [], candidates: distinct, frame, roll: guestRoll }).id, 'b');

  const tied = [
    { id: 'cand_c', verb: 'attack', targetKey: OWNER_KEY, score: 1, features: { power: 0.5 } },
    { id: 'cand_a', verb: 'attack', targetKey: FOOD_KEY, score: 1, features: { power: 0.5 } },
    { id: 'cand_b', verb: 'attack', targetKey: null, score: 1, features: { power: 0.5 } },
  ];
  assertRejected(chooseIntent({ self, known: [], candidates: tied, frame, roll: guestRoll }), 'redacted_stream');

  // Omitted roll breaks ties deterministically by smallest Unicode code point ID.
  const noRollRes = chooseIntent({ self, known: [], candidates: tied, frame });
  assert.equal(noRollRes.id, 'cand_a');
  assert.ok(noRollRes.reasons.includes('tie_break_id'));

  // Host entityRoll breaks tie once, without advancing parent ecology stream, invariant to candidate order.
  const streams = createRegionRngStreams({ worldSeed: 'T18-SEED', regionId: 'reg-1' });
  const rollCalls = [];
  const hostRoll = (purpose, ordinal) => {
    rollCalls.push([purpose, ordinal]);
    return entityRoll(streams, 'ecology', self.key, purpose, ordinal);
  };
  const first = chooseIntent({ self, known: [], candidates: tied, frame, roll: hostRoll });
  const reversed = chooseIntent({ self, known: [], candidates: [...tied].reverse(), frame, roll: hostRoll });
  assert.deepEqual(first, reversed);
  assert.ok(first.reasons.includes('tie_break_roll'));
  assert.deepEqual(rollCalls, [['decision_tie', 42], ['decision_tie', 42]]);
  assert.equal(streams.snapshotDrawCounts().ecology, 0);
});

test('amnesia (expiry boundary gameSec >= expiresAt) and future-dated records are respected', () => {
  const self = makeActor('mem-loser', [], {
    intelligence: 10, morale: 0.55, hunger: 0.5, boldness: 0.55, sociability: 0.72,
  });
  const candidates = [
    { id: 'cooperate', verb: 'cooperate', targetKey: OWNER_KEY, score: 0, features: { share: 1, allyCount: 1 } },
    { id: 'confront', verb: 'confront', targetKey: OWNER_KEY, score: 0, features: { conflict: 1, risk: 0.5 } },
    { id: 'yield', verb: 'yield', targetKey: OWNER_KEY, score: 0, features: { yield: 1 } },
  ];
  const known = [{
    key: OWNER_KEY, observedAt: 1000, expiresAt: 2000, kind: 'ration_contest',
    eventId: 'ev-1', role: 'loser', outcome: 'lost', relation: 'rival', weight: 1,
  }];

  const before = chooseIntent({ self, known, candidates, frame: { gameSec: 999, phase: 'morning', tick: 1 } });
  const active = chooseIntent({ self, known, candidates, frame: { gameSec: 1999, phase: 'morning', tick: 2 } });
  const atBoundary = chooseIntent({ self, known, candidates, frame: { gameSec: 2000, phase: 'morning', tick: 3 } });
  const baseline = chooseIntent({ self, known: [], candidates, frame: { gameSec: 1999, phase: 'morning', tick: 2 } });

  assert.equal(baseline.id, 'cooperate');
  assert.equal(before.id, baseline.id);
  assert.equal(active.id, 'confront');
  assert.equal(atBoundary.id, baseline.id);
  assert.notEqual(active.id, atBoundary.id);

  // Permanent record (expiresAt: null) stays active indefinitely.
  const perm = [{ ...known[0], expiresAt: null }];
  const farFuture = chooseIntent({ self, known: perm, candidates, frame: { gameSec: 9999999, phase: 'morning', tick: 4 } });
  assert.equal(farFuture.id, 'confront');
});

test('strict pure-data validation rejects getters, dangerous keys, NaN, duplicates, and bad rolls without invoking getters', () => {
  const frame = makeFrameAtHour(10, 1);
  const self = makeActor('val-actor', [], { intelligence: 10 });
  const cand = { id: 'c1', verb: 'idle', targetKey: null, score: 0, features: {} };
  const tied = [cand, { id: 'c2', verb: 'idle', targetKey: null, score: 0, features: {} }];

  let getterRan = false;
  const withGetter = {};
  Object.defineProperty(withGetter, 'intelligence', {
    enumerable: true,
    get() { getterRan = true; return 10; },
  });

  assertRejected(chooseIntent(null), 'invalid_input');
  assertRejected(chooseIntent({ self, known: [], candidates: [cand], frame, extra: 1 }), 'unknown_field');
  assertRejected(chooseIntent({ self: { ...self, values: withGetter }, known: [], candidates: [cand], frame }), 'invalid_self');
  assert.equal(getterRan, false);

  const dangerous = JSON.parse('{"__proto__":{"polluted":true},"intelligence":10}');
  assertRejected(chooseIntent({ self: { ...self, values: dangerous }, known: [], candidates: [cand], frame }), 'invalid_self');
  assertRejected(chooseIntent({ self: { ...self, values: { intelligence: NaN } }, known: [], candidates: [cand], frame }), 'invalid_self');
  assertRejected(chooseIntent({ self, known: [{ key: OWNER_KEY, observedAt: 100, expiresAt: 50 }], candidates: [cand], frame }), 'invalid_known_record');
  assertRejected(chooseIntent({
    self,
    known: [
      { key: OWNER_KEY, observedAt: 10, expiresAt: 50, eventId: 'dup' },
      { key: OWNER_KEY, observedAt: 20, expiresAt: 60, eventId: 'dup' },
    ],
    candidates: [cand],
    frame,
  }), 'duplicate_known_record');
  assertRejected(chooseIntent({ self, known: [], candidates: [cand, cand], frame }), 'duplicate_candidate_id');
  assertRejected(chooseIntent({ self, known: [], candidates: [{ ...cand, features: { x: Infinity } }], frame }), 'invalid_candidate');
  assertRejected(chooseIntent({ self, known: [], candidates: [cand], frame: { gameSec: -1 } }), 'invalid_frame');
  assertRejected(chooseIntent({ self, known: [], candidates: [cand], frame: { gameSec: 10, phase: 'invalid_phase' } }), 'invalid_frame');
  assertRejected(chooseIntent({ self, known: [], candidates: [cand], frame: { gameSec: 10, hour: 24 } }), 'invalid_frame');
  const cyclic = { gameSec: 10 };
  cyclic.selfRef = cyclic;
  assertRejected(chooseIntent({ self, known: [], candidates: [cand], frame: cyclic }), 'invalid_frame');
  assertRejected(chooseIntent({ self, known: [], candidates: [cand], frame, roll: 'bad' }), 'invalid_roll');
  assertRejected(chooseIntent({ self, known: [], candidates: tied, frame, roll: () => 1 }), 'invalid_roll_value');
  assertRejected(chooseIntent({ self, known: [], candidates: tied, frame, roll: () => -0.1 }), 'invalid_roll_value');
  assertRejected(chooseIntent({ self, known: [], candidates: tied, frame, roll: () => { throw new Error('boom'); } }), 'invalid_roll_value');
});

test('CampSimulation: sight budget, proposal-only food contention, winner/loser/witness facts, persistence, expiry, and legacy save compat', () => {
  const spawn = {
    campId: 'bear_hollow', regionId: 'north', biomeId: 'frost', center: pos(), radiusM: 20,
    ring: 'R3', allowedTiers: [0], capacity: 6,
    anchors: [
      { id: 'den', kind: 'den', slots: 4, pos: pos(-4, 0) },
      { id: 'route', kind: 'route', slots: 4, pos: pos(4, 0) },
    ],
  };
  const roll = keyedRoll('camp-turn18');
  const roster = rollCamp(spawn, { species: SPECIES.mossback_bear, roll });
  // Give 6 bears distinct traits; 0=winner(bold/sociable), 1=loser(bold), 2=witness(sociable), 3=bystander, 4-5=extra for sight budget
  const [a, b, c, d] = roster.actors;
  roster.records = [
    { actorId: a.actorId, hungry: true, morale: 85, values: { intelligence: 8, hunger: 0.9, boldness: 0.72, sociability: 0.7 } },
    { actorId: b.actorId, hungry: true, morale: 75, values: { intelligence: 8, hunger: 0.9, boldness: 0.7, sociability: 0.25 } },
    { actorId: c.actorId, hungry: false, morale: 60, values: { intelligence: 8, hunger: 0.45, boldness: 0.25, sociability: 0.9 } },
    { actorId: d.actorId, hungry: false, morale: 50, values: { intelligence: 8, hunger: 0.5, boldness: 0.5, sociability: 0.5 } },
  ];
  roster.actors[0].pos = pos(0, 0);
  roster.actors[1].pos = pos(2, 0);
  roster.actors[2].pos = pos(0, 2);
  roster.actors[3].pos = pos(-2, 0);

  const observedIds = [];
  let mode = 'food';
  const sim = new CampSimulation({
    worldId: WORLD_ID,
    species: SPECIES,
    roll,
    observe: id => {
      observedIds.push(id);
      if (mode === 'food') {
        return [
          { kind: 'food', sourceId: 'stew_1', origin: pos(1, 0), simMs: 1000, owned: true, ownerId: OWNER_ID },
          { kind: 'food', sourceId: 'hidden_stew', origin: pos(0.5, 0), simMs: 1000, owned: true, occlusion: 1 },
        ];
      }
      if (mode === 'social') {
        if (id === a.actorId) return [{ kind: 'ally', sourceId: b.actorId, origin: pos(2, 0), simMs: 2000 }];
        if (id === b.actorId) return [{ kind: 'ally', sourceId: a.actorId, origin: pos(0, 0), simMs: 2000 }];
        if (id === c.actorId) return [
          { kind: 'ally', sourceId: b.actorId, origin: pos(2, 0), simMs: 2000 },
          { kind: 'ally', sourceId: a.actorId, origin: pos(0, 0), simMs: 2000 },
        ];
        if (id === d.actorId) return [{ kind: 'ally', sourceId: a.actorId, origin: pos(0, 0), simMs: 2000 }];
      }
      if (mode === 'occluded') {
        return [{ kind: 'ally', sourceId: a.actorId, origin: pos(0, 0), simMs: 2500, occlusion: 1 }];
      }
      return [];
    },
  });
  sim.mount(spawn, roster);

  const nightSec = 22 * SECONDS_PER_HOUR;
  const players = [{ actorId: OWNER_ID, pos: pos(10, 0), alive: true }];
  const step1 = sim.step({ tick: 1, simMs: 1000, dtMs: 50, revision: 1, gameSec: nightSec, date: { day: 0, phase: 'night' }, weather: 'clear' }, players);

  // Reuses existing 4-actor sight budget (no full-map scan of all 6).
  assert.equal(observedIds.length, 4);
  // Proposal-only: no inventory mutation and c.taken stays empty.
  const campState = sim.serialize().data.camps[0];
  assert.deepEqual(campState.taken, []);
  assert.ok(campState.actors.every(actor => actor.equippedIds.length === 0));
  // Only one bear reserves stew_1; hidden_stew is never seen.
  const reservedStew = step1.decisions.filter(dec => dec.anchorId === 'stew_1');
  assert.ok(reservedStew.length <= 1);
  assert.ok(!step1.decisions.some(dec => dec.anchorId === 'hidden_stew'));
  // Ensure no private leak keywords in decisions output.
  assert.doesNotMatch(JSON.stringify(step1.decisions), /bluff|toll|private|memory|suspicion|cunning|seed/i);

  // Unconfirmed event (ok: false) is ignored.
  sim.consume({ eventId: 'bad-1', ok: false, type: 'ration.contested', actorId: a.actorId, gameSec: nightSec, payload: { campId: 'bear_hollow', winnerId: a.actorId, loserId: b.actorId, witnessIds: [c.actorId] } });
  assert.ok(sim.serialize().data.camps[0].records.every(r => r.known === undefined));

  // Confirmed worldFact records facts for winner, loser, and witness only (NOT bystander d).
  const fact = worldFact({
    eventId: 'rc-1',
    type: 'ration.contested',
    actorId: a.actorId,
    sourceKey: FOOD_KEY,
    targetKey: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: b.actorId }),
    gameSec: nightSec,
    payload: { campId: 'bear_hollow', itemId: 'stew_1', winnerId: a.actorId, loserId: b.actorId, witnessIds: [c.actorId], forced: true, ttlSec: 1800 },
  });
  sim.consume(fact);
  sim.consume(fact); // Idempotent replay.

  const afterFact = sim.serialize();
  const recs = new Map(afterFact.data.camps[0].records.map(r => [r.actorId, r]));
  assert.equal(recs.get(a.actorId).known.length, 1);
  assert.equal(recs.get(b.actorId).known.length, 1);
  assert.equal(recs.get(c.actorId).known.length, 1);
  assert.equal(recs.get(d.actorId).known, undefined);
  assert.equal(afterFact.data.camps[0].events.filter(e => e === 'rc-1').length, 1);
  // Public actors() projection must not leak private known records.
  assert.equal(JSON.stringify(sim.actors()).includes('known'), false);

  // Also ensure winner is sated so cooperation shows cleanly after restore.
  sim.consume({ eventId: 'fed-a', type: 'actor.needs', actorId: a.actorId, payload: { targetId: a.actorId, hungry: false } });

  // Save/restore round-trip into a fresh CampSimulation with 4 bears (or 6 bears; step twice so a,b,c are queried).
  const restored = new CampSimulation({
    worldId: WORLD_ID,
    species: SPECIES,
    roll,
    observe: id => {
      if (mode === 'social') {
        if (id === a.actorId) return [{ kind: 'ally', sourceId: b.actorId, origin: pos(2, 0), simMs: 2000 }];
        if (id === b.actorId) return [{ kind: 'ally', sourceId: a.actorId, origin: pos(0, 0), simMs: 2000 }];
        if (id === c.actorId) return [
          { kind: 'ally', sourceId: b.actorId, origin: pos(2, 0), simMs: 2000 },
          { kind: 'ally', sourceId: a.actorId, origin: pos(0, 0), simMs: 2000 },
        ];
        if (id === d.actorId) return [{ kind: 'ally', sourceId: a.actorId, origin: pos(0, 0), simMs: 2000 }];
      }
      if (mode === 'occluded') {
        return [{ kind: 'ally', sourceId: a.actorId, origin: pos(0, 0), simMs: 2500, occlusion: 1 }];
      }
      return [];
    },
  });
  const saved = JSON.parse(JSON.stringify(sim.serialize()));
  // Reject malformed known in save without corrupting state.
  const badSave = structuredClone(saved);
  badSave.data.camps[0].records[0].known[0].expiresAt = 1;
  assert.throws(() => restored.restore(badSave));

  // Restore valid save with legacy-like camp minus 2 extra bears to inspect all 4 in one tick.
  saved.data.camps[0].actors = saved.data.camps[0].actors.slice(0, 4);
  saved.data.camps[0].records = saved.data.camps[0].records.slice(0, 4);
  saved.data.camps[0].appearances = saved.data.camps[0].appearances.slice(0, 4);
  restored.restore(saved);

  // Occluded observation -> no social intent triggered.
  mode = 'occluded';
  const occStep = restored.step({ tick: 2, simMs: 1100, dtMs: 100, revision: 1, gameSec: nightSec + 60, date: { day: 0, phase: 'night' }, weather: 'clear' }, players);
  assert.ok(occStep.decisions.every(dec => dec.intent === undefined));

  // Visible observation -> winner cooperates, bold loser confronts (proposal only), sociable witness warns against winner (not victim b!).
  mode = 'social';
  const socStep = restored.step({ tick: 3, simMs: 1200, dtMs: 100, revision: 1, gameSec: nightSec + 120, date: { day: 0, phase: 'night' }, weather: 'clear' }, players);
  const byActor = new Map(socStep.decisions.map(dec => [dec.actorId, dec]));
  assert.equal(byActor.get(a.actorId).intent.verb, 'cooperate');
  assert.equal(byActor.get(b.actorId).intent.verb, 'confront');
  assert.equal(byActor.get(b.actorId).action, null);
  assert.equal(byActor.get(c.actorId).intent.verb, 'warn');
  assert.equal(byActor.get(c.actorId).intent.targetKey, subjectKey({ worldId: WORLD_ID, kind: 'actor', id: a.actorId }));
  assert.equal(byActor.get(d.actorId).intent, undefined);

  // Expiry boundary prunes known records and removes the field from snapshot.
  restored.step({ tick: 4, simMs: 1300, dtMs: 100, revision: 1, gameSec: nightSec + 1800, date: { day: 0, phase: 'night' }, weather: 'clear' }, players);
  assert.ok(restored.serialize().data.camps[0].records.every(r => r.known === undefined));

  // Legacy save without known/values/gameSec restores cleanly and defaults to neutral.
  const legacyCamp = new CampSimulation({ species: SPECIES, roll });
  legacyCamp.mount({ ...spawn, capacity: 1 }, rollCamp({ ...spawn, capacity: 1 }, { species: SPECIES.goblin_scavenger, roll }));
  const legacySnap = legacyCamp.serialize();
  assert.equal(Object.hasOwn(legacySnap.data.camps[0], 'gameSec'), false);
  assert.equal(Object.hasOwn(legacySnap.data.camps[0].records[0], 'known'), false);
  assert.equal(Object.hasOwn(legacySnap.data.camps[0].records[0], 'values'), false);
  const legacyRestored = new CampSimulation({ species: SPECIES, roll });
  legacyRestored.restore(legacySnap);
  assert.deepEqual(legacyRestored.serialize(), legacySnap);
});

test('WildPopulation: nocturnal owned food contention, wolf default compatibility, persistence, and zero extra rolls', () => {
  const boarSpec = families.wild.wild_boar;
  const site = {
    id: 'boar_grove', habitatId: boarSpec.family.habitats[0], biomeId: boarSpec.biomes[0],
    center: pos(), radiusM: 20, capacity: 5,
    anchors: [{ id: 'den', kind: 'den', slots: 5, pos: pos(-5, 0) }, { id: 'grove', kind: 'grove', slots: 5, pos: pos(2, 0) }],
  };
  const makeBoar = (actorId, values) => ({
    actorId, pos: pos(), alive: true, hpRatio: 1,
    parts: [...boarSpec.parts], brokenParts: [],
    availableActions: [...boarSpec.availableActions], equippedIds: [], values,
  });
  const actors = [
    makeBoar('boar_grab', { intelligence: 6, morale: 0.6, hunger: 0.95, boldness: 0.7, sociability: 0.2 }),
    makeBoar('boar_warn', { intelligence: 6, morale: 0.6, hunger: 0.45, boldness: 0.25, sociability: 0.9 }),
    makeBoar('boar_share', { intelligence: 6, morale: 0.6, hunger: 0.2, boldness: 0.55, sociability: 0.9 }),
    makeBoar('boar_yield', { intelligence: 6, morale: 0.4, hunger: 0.55, boldness: 0.2, sociability: 0.25 }),
  ];
  const roster = {
    actors,
    appearances: actors.map(a => appearance(a.actorId, boarSpec.speciesId, site.biomeId, 0, 'beef0001', [])),
  };
  let showFood = true;
  const wild = new WildPopulation({
    worldId: WORLD_ID,
    profiles: families.wild,
    roll: keyedRoll('wild-turn18'),
    reachable: () => true,
    observe: () => showFood
      ? [{ kind: 'food', sourceId: 'ration_wild', origin: pos(2, 0), owned: true, ownerId: OWNER_ID }]
      : [],
  });
  wild.mount(site, roster);

  const nightSec = 22 * SECONDS_PER_HOUR;
  const out = wild.step({
    tick: 1, dtMs: 50, simMs: 100, gameSec: nightSec,
    date: { day: 0, phase: 'night' }, weather: 'clear',
    players: [{ actorId: OWNER_ID, pos: pos(6, 0), alive: true }],
  });
  const byId = new Map(out.decisions.map(d => [d.actorId, d]));
  assert.equal(byId.get('boar_grab').intent.verb, 'contest_food');
  assert.equal(byId.get('boar_warn').intent.verb, 'warn');
  assert.equal(byId.get('boar_share').intent.verb, 'share_food');
  assert.equal(byId.get('boar_yield').intent.verb, 'yield_food');
  assert.ok(out.decisions.every(d => d.action === null));
  assert.ok(out.decisions.every(d => boarSpec.availableActions.includes(d.clip)));

  // Confirmed item.rejected event updates loser/witness memory and survives serialize/restore.
  showFood = false;
  wild.step({
    tick: 2, dtMs: 50, simMs: 200, gameSec: nightSec + 10,
    date: { day: 0, phase: 'night' }, weather: 'clear', players: [],
  }, [{
    eventId: 'rej-1', type: 'item.rejected', actorId: 'boar_grab', gameSec: nightSec + 10,
    payload: { siteId: 'boar_grove', itemId: 'ration_wild', targetId: 'boar_grab', holderId: OWNER_ID, witnessIds: ['boar_warn'], ttlSec: 600 },
  }]);
  const saved = JSON.parse(JSON.stringify(wild.serialize()));
  const restored = new WildPopulation({ worldId: WORLD_ID, profiles: families.wild, roll: keyedRoll('wild-turn18'), reachable: () => true });
  restored.restore(saved);
  const grabMem = restored.serialize().data.sites[0].members.find(m => m.actorId === 'boar_grab');
  assert.equal(grabMem.known.length, 1);

  // Expiry prunes known records.
  restored.step({
    tick: 3, dtMs: 50, simMs: 300, gameSec: nightSec + 610,
    date: { day: 0, phase: 'night' }, weather: 'clear',
    players: [{ actorId: OWNER_ID, pos: pos(6, 0), alive: true }],
  });
  assert.equal(restored.serialize().data.sites[0].members.find(m => m.actorId === 'boar_grab').known, undefined);

  // Malformed known throws on restore without altering state.
  const bad = structuredClone(saved);
  bad.data.sites[0].members[0].known = [{ key: 'bad', observedAt: 100, expiresAt: 10 }];
  assert.throws(() => restored.restore(bad));

  // Default wolf with unowned food preserves guard_food and does NOT call roll.
  const wolfSpec = families.wild.wolf;
  const wolfSite = {
    id: 'wolf_den', habitatId: wolfSpec.family.habitats[0], biomeId: wolfSpec.biomes[0],
    center: pos(), radiusM: 20, capacity: 2, anchors: [{ id: 'den', kind: 'den', slots: 2, pos: pos(-2, 0) }],
  };
  const wolfSim = new WildPopulation({
    profiles: families.wild,
    roll: () => assert.fail('default wolf must not draw from roll'),
    reachable: () => true,
    observe: () => [{ kind: 'food', sourceId: 'carcass', origin: pos(2, 0) }],
  });
  wolfSim.mount(wolfSite, {
    actors: [{ actorId: 'w1', pos: pos(), alive: true, hpRatio: 1, parts: [...wolfSpec.parts], brokenParts: [], availableActions: [...wolfSpec.availableActions], equippedIds: [] }],
    appearances: [appearance('w1', wolfSpec.speciesId, wolfSite.biomeId, 0, 'beef0001', [])],
  });
  const wOut = wolfSim.step({
    tick: 1, dtMs: 50, simMs: 100, date: { day: 0, phase: 'dawn' }, weather: 'clear',
    players: [{ actorId: 'p', pos: pos(4, 0), alive: true }],
  });
  assert.equal(wOut.decisions[0].activity, 'guard_food');
  assert.equal(Object.hasOwn(wolfSim.serialize().data.sites[0].members[0], 'known'), false);
  assert.equal(Object.hasOwn(wolfSim.serialize().data.sites[0].members[0], 'values'), false);
});

test('LivingNpcEngine + HouseholdGraphGenerator + WitnessAndDisposition + StatusEffects + EnvironmentSample integration', () => {
  const graph = generateSettlementHouseholdGraph({
    worldSeed: 'T18-NPC-SEED',
    settlement: 'village_morningstar_millbrook',
  });
  assert.ok(graph.residents.length >= 4);
  const baseResidents = graph.residents.slice(0, 4).map((r, idx) => ({
    ...r,
    preferences: {
      ...r.preferences,
      temperamentTag: ['hospitable_chatty', 'frugal_careful', 'stubborn_proud', 'quiet_observant'][idx],
    },
    stats: {
      courage: [0.55, 0.25, 0.78, 0.3][idx],
      intelligence: [10, 11, 10, 12][idx],
    },
  }));
  const [victim, sawWitness, blindWitness, bystander] = baseResidents;
  const thiefId = createActorId({ deterministicSeed: 'turn18-thief' });
  const thiefKey = subjectKey({ worldId: WORLD_ID, kind: 'actor', id: thiefId });

  const streams = createRegionRngStreams({ worldSeed: 'T18-NPC-SEED', regionId: graph.regionId });
  const clock = new WorldClock({ totalGameSeconds: 10 * SECONDS_PER_HOUR });
  const date = clock.getCalendarDate();
  const makeNpcFrame = (tick, secOffset = 0) => ({
    tick, simMs: tick * 50, dtMs: 50, gameSeconds: clock.getTotalGameSeconds() + secOffset,
    revision: 1, weather: 'clear', date: { ...date }, interval: null,
  });

  // WitnessAndDisposition verifies real LOS: sawWitness sees, blindWitness is behind wall.
  const witnessSvc = new WitnessAndDisposition({
    lineOfSight: (_from, _to, actorId) => actorId === sawWitness.actorId,
  });
  const theftEvent = {
    eventId: 'theft-1', type: 'crime.theft', actorId: thiefId,
    gameSec: clock.getTotalGameSeconds(),
    payload: {
      npcId: victim.actorId, sourceId: thiefId, itemId: FOOD_ID,
      factionId: victim.polityId, origin: pos(0, 0), courage: 0.55, ttlSec: 1200,
    },
  };
  const observed = witnessSvc.observe(theftEvent, [
    { actorId: sawWitness.actorId, pos: pos(3, 0), factionId: 'other', courage: 0.25 },
    { actorId: blindWitness.actorId, pos: pos(3, 0), factionId: 'other', courage: 0.25 },
  ]);
  assert.deepEqual(observed.witnessIds, [sawWitness.actorId]);

  const makeEngine = () => new LivingNpcEngine({
    worldId: WORLD_ID,
    registry: baseResidents,
    roll: (actorId, purpose, ordinal) => entityRoll(
      streams, 'population', subjectKey({ worldId: WORLD_ID, kind: 'actor', id: actorId }), purpose, ordinal
    ),
    planner: {
      contextFor: () => ({
        trade: true,
        partnerId: thiefId,
        targetKey: thiefKey,
        includeIntent: true,
      }),
    },
  });

  const engine = makeEngine();
  engine.step(makeNpcFrame(1));
  const legacySave = JSON.parse(JSON.stringify(engine.serialize()));
  // Legacy 6-key resident record compatibility.
  engine.restore(legacySave);

  // Feed confirmed theft event with verified witnessIds (unconfirmed ok:false ignored).
  engine.consume({ ...theftEvent, eventId: 'theft-bad', ok: false, payload: { ...theftEvent.payload, witnessIds: observed.witnessIds } });
  engine.consume({ ...theftEvent, payload: { ...theftEvent.payload, witnessIds: observed.witnessIds } });
  engine.consume({ ...theftEvent, payload: { ...theftEvent.payload, witnessIds: observed.witnessIds } });

  const afterSave = JSON.parse(JSON.stringify(engine.serialize()));
  const restored = makeEngine();
  restored.restore(afterSave);

  // Malformed known rejects atomically.
  const badSave = structuredClone(afterSave);
  badSave.data.residents[0][1].known = [{ key: thiefKey, observedAt: 50, expiresAt: 10 }];
  assert.throws(() => restored.restore(badSave));

  const decisions = restored.step(makeNpcFrame(2, 60));
  const byNpc = new Map(decisions.map(dec => [dec.actorId, dec]));
  // Victim refuses trade and shifts to adverse intent against thief.
  assert.notEqual(byNpc.get(victim.actorId).intent.verb, 'trade');
  // Visible witness refuses trade and shifts to warn/yield.
  assert.ok(['warn', 'yield'].includes(byNpc.get(sawWitness.actorId).intent.verb));
  // Occluded witness and bystander still trade normally.
  assert.equal(byNpc.get(blindWitness.actorId).intent.verb, 'trade');
  assert.equal(byNpc.get(bystander.actorId).intent.verb, 'trade');

  // Reconciled lifts victim grievance (and expires after TTL).
  restored.step(makeNpcFrame(3, 1200));
  const afterExpiry = new Map(restored.step(makeNpcFrame(4, 1201)).map(dec => [dec.actorId, dec]));
  assert.equal(afterExpiry.get(sawWitness.actorId).intent.verb, 'trade');
  assert.equal(afterExpiry.get(victim.actorId).intent.verb, 'trade');

  // Cold exposure via StatusEffects + sampleEnvironment: actor.warmth halves coldExposure and avoids shelter.
  const statuses = compileStatuses([{
    id: 'actor.warmth', targets: ['actor'], unit: 'gameSec', policy: 'refresh', maxStacks: 1,
    modifiers: [{ field: 'coldExposure', op: 'mul', value: 0.5 }], tags: ['warmth'],
  }]);
  const env = sampleEnvironment({
    position: pos(0, 0, 0), climate01: 0.15, hour: 6, weather: 'clear', shelter: 0, wind: { x: 4, z: 0 }, heatSources: [],
  });
  assert.ok(env.ambientC < 0);
  const coldFrame = makeFrameAtHour(6, 5);
  const npcSubj = subject({
    worldId: WORLD_ID, kind: 'actor', id: bystander.actorId, tags: ['diurnal'],
    values: { intelligence: 10, morale: 0.5, hunger: 0.5, boldness: 0.5, sociability: 0.5, coldExposure: 0.8 },
  });
  const npcObj = { actorId: bystander.actorId, stance: 'NEUTRAL' };
  const shelterCtx = {
    frame: makeNpcFrame(5), environment: env, shelter: { id: 'hearth_inn' },
    trade: true, schedule: { locationSlotId: 'stall_1', isWorking: true, availableForInteraction: true },
  };
  const coldDec = decideNpc(npcObj, { ...shelterCtx, self: npcSubj });
  assert.equal(coldDec.intent.verb, 'shelter');
  assert.equal(coldDec.anchorId, 'hearth_inn');

  const applied = statuses.reduce([], [{
    op: 'apply', targetKey: npcSubj.key, targetKind: 'actor', effectId: 'actor.warmth', sourceKey: FOOD_KEY, durationSec: 600,
  }], coldFrame);
  assert.equal(applied.ok, true);
  const queried = statuses.query(npcSubj, applied.rows, coldFrame);
  assert.equal(queried.values.coldExposure, 0.4);
  const warmSubj = { ...npcSubj, values: queried.values, tags: queried.tags };
  const warmDec = decideNpc(npcObj, { ...shelterCtx, self: warmSubj });
  assert.equal(warmDec.intent.verb, 'trade');
  assert.ok(rankGoals(npcObj, { ...shelterCtx, self: warmSubj }).every(g => g.goalId !== 'shelter'));

  // Legacy decideNpc without policy context preserves exact 7-key decision shape.
  const legacyNpcDec = decideNpc(npcObj, {
    frame: makeNpcFrame(6), trade: true, schedule: { locationSlotId: 'stall_1', isWorking: true, availableForInteraction: true },
  });
  assert.deepEqual(Object.keys(legacyNpcDec).sort(), ['action', 'actorId', 'anchorId', 'clip', 'destination', 'dialogue', 'kind']);
  assert.equal(legacyNpcDec.kind, 'interact');
  assert.equal(legacyNpcDec.clip, 'trade');

  // Household temperamentTag shifts HOSTILE threat response (frugal_careful flees vs stubborn_proud defends).
  const cautiousThreat = decideNpc({ actorId: sawWitness.actorId, stance: 'HOSTILE' }, {
    frame: makeNpcFrame(7), threatId: thiefId, skillId: 'slash', temperamentTag: 'frugal_careful', courage: 0.25, safeAnchorId: 'home_1',
  });
  const proudThreat = decideNpc({ actorId: blindWitness.actorId, stance: 'HOSTILE' }, {
    frame: makeNpcFrame(7), threatId: thiefId, skillId: 'slash', temperamentTag: 'stubborn_proud', courage: 0.78, safeAnchorId: 'home_2',
  });
  assert.equal(cautiousThreat.anchorId, 'home_1');
  assert.equal(proudThreat.kind, 'combat');

  // Friendly ration.shared witness still trades normally; reconciled lifts active grievance.
  restored.consume({
    eventId: 'share-1', type: 'ration.shared', actorId: thiefId,
    gameSec: clock.getTotalGameSeconds() + 1300,
    payload: { giverId: thiefId, recipientId: bystander.actorId, witnessIds: [sawWitness.actorId], ttlSec: 1200 },
  });
  const afterShare = new Map(restored.step(makeNpcFrame(8, 1310)).map(dec => [dec.actorId, dec]));
  assert.equal(afterShare.get(sawWitness.actorId).intent.verb, 'trade');
  assert.equal(afterShare.get(bystander.actorId).intent.verb, 'trade');

  // Cautious loser yields (not confronts) on ration_contest loss; shuffled known is order-invariant.
  const cautiousLoser = makeActor('cautious-loser', [], {
    intelligence: 10, morale: 0.4, hunger: 0.5, boldness: 0.2, sociability: 0.5,
  });
  const socialCands = [
    { id: 'cooperate', verb: 'cooperate', targetKey: OWNER_KEY, score: 0, features: { share: 1, allyCount: 1 } },
    { id: 'yield', verb: 'yield', targetKey: OWNER_KEY, score: 0, features: { yield: 1 } },
    { id: 'confront', verb: 'confront', targetKey: OWNER_KEY, score: 0, features: { conflict: 1, risk: 0.7 } },
  ];
  const mixedKnown = [
    { key: OWNER_KEY, observedAt: 10, expiresAt: 1000, kind: 'ration_contest', eventId: 'm1', role: 'loser', outcome: 'lost', relation: 'rival', weight: 1 },
    { key: OWNER_KEY, observedAt: 20, expiresAt: 1000, kind: 'theft', eventId: 'm2', role: 'witness', outcome: 'stolen', relation: 'wary', weight: 0.8 },
  ];
  const r1 = chooseIntent({ self: cautiousLoser, known: mixedKnown, candidates: socialCands, frame: { gameSec: 50, phase: 'morning', tick: 1 } });
  const r2 = chooseIntent({ self: cautiousLoser, known: [...mixedKnown].reverse(), candidates: socialCands, frame: { gameSec: 50, phase: 'morning', tick: 1 } });
  assert.equal(r1.id, 'yield');
  assert.deepEqual(r1, r2);

  // Legacy decideMonster without policy context preserves exact 7-key decision shape.
  const legacyMobDec = decideMonster(
    { actorId: 'm1', pos: pos(), alive: true, hpRatio: 1, int: 6, parts: ['arm_r'], brokenParts: [], equippedIds: ['sword'], availableActions: ['idle', 'walk', 'attack'] },
    { frame: { tick: 1, simMs: 50, revision: 1 }, ready: () => true, target: { actorId: 'p1', pos: pos(1) }, role: 'flank' }
  );
  assert.deepEqual(Object.keys(legacyMobDec).sort(), ['action', 'actorId', 'anchorId', 'clip', 'destination', 'dialogue', 'kind']);
});
