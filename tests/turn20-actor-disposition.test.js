import test from 'node:test';
import assert from 'node:assert/strict';

import { decisionSelf } from '../src/ai/ActorDisposition.js';
import { chooseIntent, deriveActorValues } from '../src/ai/DecisionPolicy.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { LivingNpcEngine } from '../src/ai/npc/LivingNpcEngine.js';
import { createActorId, createInstanceId, createWorldId } from '../src/core/IdentityIds.js';
import { createWorldSystemPorts, readEphemeralRows } from '../src/app/WorldSystemPorts.js';
import { createWorldSystems } from '../src/app/WorldSystems.js';
import { LivingPopulationRegistry } from '../src/domain/population/LivingPopulationRegistry.js';
import { entityRoll, readFrame, subject, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { SECONDS_PER_HOUR } from '../src/time/CalendarRules.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { createRegionRngStreams } from '../src/world/generation/WorldRngStreams.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';

const WORLD_ID = createWorldId({ deterministicSeed: 'turn20-actor-disposition-world' });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 'turn20-actor-disposition-other' });
const THREAT_ID = createActorId({ deterministicSeed: 'turn20-threat-raider' });
const THREAT_KEY = subjectKey({ worldId: WORLD_ID, kind: 'actor', id: THREAT_ID });
const OWNER_ID = createActorId({ deterministicSeed: 'turn20-ration-owner' });
const OWNER_KEY = subjectKey({ worldId: WORLD_ID, kind: 'actor', id: OWNER_ID });
const DISH_ID = createInstanceId({ deterministicSeed: 'turn20-hot-stew' });
const DISH_KEY = subjectKey({ worldId: WORLD_ID, kind: 'item', id: DISH_ID });

function makeFrame(gameSec, extra = {}) {
  const clock = new WorldClock({ totalGameSeconds: Math.floor(gameSec) });
  const base = readFrame({
    worldId: WORLD_ID,
    authority: 'solo',
    clock,
    tick: extra.tick ?? 1,
    simMs: extra.simMs ?? (extra.tick ?? 1) * 50,
    round: 0,
    paused: extra.paused ?? false,
  });
  return { ...base, ...extra };
}

function actorKeyOf(id, worldId = WORLD_ID) {
  return subjectKey({ worldId, kind: 'actor', id });
}

function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const key of Reflect.ownKeys(value)) {
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc && Object.prototype.hasOwnProperty.call(desc, 'value')) {
      deepFreeze(desc.value);
    }
  }
  return value;
}

function assertRejected(result, reason) {
  assert.equal(Object.isFrozen(result), true);
  assert.deepEqual(result, { ok: false, reason });
}

function close(actual, expected, eps = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} within ${eps} of ${expected}`);
}

test('reference exemplar: timid vs brave actors of the same profession diverge under identical threat', () => {
  const frame = makeFrame(10 * SECONDS_PER_HOUR, { tick: 4 });
  const candidates = [
    { id: 'defend', verb: 'defend', targetKey: THREAT_KEY, score: 1, features: { conflict: 1, risk: 0.7 } },
    { id: 'flee', verb: 'flee', targetKey: THREAT_KEY, score: 1, features: { yield: 1, restful: 0.5 } },
  ];

  const timidByTemp = decisionSelf({
    base: { worldId: WORLD_ID, id: 'hunter_timid', professionId: 'forest_hunter', temperamentTag: 'frugal_careful' },
    known: [],
    frame,
  });
  const braveByTemp = decisionSelf({
    base: { worldId: WORLD_ID, id: 'hunter_brave', professionId: 'forest_hunter', temperamentTag: 'stubborn_proud' },
    known: [],
    frame,
  });

  assert.equal(timidByTemp.values.boldness < braveByTemp.values.boldness, true);
  assert.equal(chooseIntent({ self: timidByTemp, known: [], candidates, frame }).id, 'flee');
  assert.equal(chooseIntent({ self: braveByTemp, known: [], candidates, frame }).id, 'defend');

  // Same profession + same temperament, diverging strictly by individual override.
  const timidOverride = decisionSelf({
    base: {
      worldId: WORLD_ID,
      id: 'smith_timid',
      professionId: 'blacksmith',
      temperamentTag: 'contract_minded',
      overrides: { boldness: 0.15 },
    },
    known: [],
    frame,
  });
  const braveOverride = decisionSelf({
    base: {
      worldId: WORLD_ID,
      id: 'smith_brave',
      professionId: 'blacksmith',
      temperamentTag: 'contract_minded',
      overrides: { boldness: 0.85 },
    },
    known: [],
    frame,
  });

  assert.equal(chooseIntent({ self: timidOverride, known: [], candidates, frame }).id, 'flee');
  assert.equal(chooseIntent({ self: braveOverride, known: [], candidates, frame }).id, 'defend');
});

test('reference exemplar: hot meal halves coldExposure exactly once, stays idempotent, and restores on expiry', () => {
  const coldEnv = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.25,
    hour: 12,
    weather: 'rain',
    shelter: 0,
    wind: { x: 3, z: 0 },
    heatSources: [],
  });
  const actorId = createActorId({ deterministicSeed: 'turn20-baker' });
  const key = actorKeyOf(actorId);
  const baseSubject = decisionSelf({
    base: {
      worldId: WORLD_ID,
      id: actorId,
      tags: ['actor', 'npc', 'diurnal'],
      professionId: 'stone_oven_baker',
      temperamentTag: 'hospitable_chatty',
      values: { moveSpeedMeters: 9 },
    },
  });

  const systems = createWorldSystems({
    worldId: WORLD_ID,
    authority: 'solo',
    subjects: (k) => (k === key ? baseSubject : null),
    neighbors: () => Object.freeze([]),
    environment: (k) => (k === key ? coldEnv : null),
    request: () => ({ ok: false, reason: 'unused' }),
    consumptionRules: {
      warm: { effectId: 'actor.warmth', durationSec: 600 },
      chilled: { effectId: 'actor.heat_relief', durationSec: 600 },
    },
  });

  const startSec = 10 * SECONDS_PER_HOUR;
  const t0 = makeFrame(startSec, { tick: 1 });
  const beforeInspect = systems.inspect(key, t0);
  const rawCold = beforeInspect.values.coldExposure;
  assert.ok(rawCold > 0.5, `expected coldExposure > 0.5, got ${rawCold}`);

  const beforeSelf = decisionSelf({ base: baseSubject, effective: beforeInspect, known: [], frame: t0 });
  close(beforeSelf.values.coldExposure, rawCold);

  // Consume hot meal -> actor.warmth halves coldExposure for 600s.
  const mealFact = worldFact({
    eventId: 'meal-warm-1',
    type: 'meal.consumed',
    actorId,
    sourceKey: DISH_KEY,
    targetKey: key,
    gameSec: startSec,
    payload: { temperature: 'warm', dishUid: DISH_ID, recipeId: 'hearth_stew' },
  });
  assert.equal(systems.accept(mealFact).accepted, true);
  assert.equal(systems.advance(t0).ok, true);

  const warmInspect = systems.inspect(key, t0);
  assert.ok(warmInspect.tags.includes('warmth'));
  assert.equal(warmInspect.active.length, 1);
  close(warmInspect.values.coldExposure, rawCold * 0.5);

  // Passing full inspect projection (including active, tags, environment) must NOT halve again.
  const warmSelf = decisionSelf({ base: baseSubject, effective: warmInspect, known: [], frame: t0 });
  close(warmSelf.values.coldExposure, rawCold * 0.5);
  assert.ok(warmSelf.tags.includes('warmth'));

  // Even if base already carried rawCold, effective replaces it without halving twice or summing.
  const baseWithRawCold = { ...baseSubject, values: { ...baseSubject.values, coldExposure: rawCold } };
  const warmFromRaw = decisionSelf({ base: baseWithRawCold, effective: warmInspect, known: [], frame: t0 });
  close(warmFromRaw.values.coldExposure, rawCold * 0.5);

  // Idempotent re-application with its own output stays halved exactly once.
  const warmAgain = decisionSelf({ base: warmSelf, effective: warmSelf, known: [], frame: t0 });
  assert.deepEqual(warmAgain, warmSelf);
  close(warmAgain.values.coldExposure, rawCold * 0.5);

  // Compare shelter vs routine choice using DecisionPolicy: cold seeks shelter, warm keeps working.
  const candidates = [
    { id: 'routine', verb: 'routine', targetKey: null, score: 1 + rawCold * 1.9, features: { active: 0 } },
    { id: 'shelter', verb: 'shelter', targetKey: null, score: 1, features: { shelter: 1, restful: 0 } },
  ];
  assert.equal(chooseIntent({ self: beforeSelf, known: [], candidates, frame: t0 }).id, 'shelter');
  assert.equal(chooseIntent({ self: warmSelf, known: [], candidates, frame: t0 }).id, 'routine');

  // After expiry (startSec + 600), coldExposure restores and choice returns to shelter.
  const tExpired = makeFrame(startSec + 600, { tick: 2 });
  assert.equal(systems.advance(tExpired).ok, true);
  const expiredInspect = systems.inspect(key, tExpired);
  assert.equal(expiredInspect.tags.includes('warmth'), false);
  const expiredSelf = decisionSelf({ base: baseSubject, effective: expiredInspect, known: [], frame: tExpired });
  close(expiredSelf.values.coldExposure, rawCold);
  assert.equal(chooseIntent({ self: expiredSelf, known: [], candidates, frame: tExpired }).id, 'shelter');

  // Combat status (moveSpeedMeters already projected from 9 to 6) and heat_relief are not double-applied.
  const hotInspect = subject({
    worldId: WORLD_ID,
    kind: 'actor',
    id: actorId,
    tags: ['actor', 'heat_relief', 'slowed_frost'],
    values: { heatExposure: 0.5, moveSpeedMeters: 6 },
  });
  const merged = decisionSelf({ base: baseSubject, effective: hotInspect, known: [], frame: tExpired });
  assert.equal(merged.values.heatExposure, 0.5);
  assert.equal(merged.values.moveSpeedMeters, 6);
  // Partial effective subject preserves baseline temperament values from base.
  assert.equal(merged.values.sociability, baseSubject.values.sociability);
  assert.equal(merged.values.morale, baseSubject.values.morale);
});

test('WorldSystemPorts resolves real LivingPopulationRegistry preferences, capabilities, wild species, and cross-world isolation', () => {
  const registry = new LivingPopulationRegistry({ worldId: WORLD_ID, worldSeed: 'T20-POP-SEED' });
  const graph = registry.ensureSettlementPopulated('village_morningstar_millbrook');
  const firstResident = graph.residents[0];
  const expectedTemp = deriveActorValues({ temperamentTag: firstResident.preferences.temperamentTag });

  const sceneNpcId = 'scene_stall_keeper';
  const sceneEntity = {
    id: sceneNpcId,
    kind: 'npc',
    residentId: firstResident.actorId,
    mesh: { position: { x: 2, y: 0, z: 3 }, visible: true },
  };
  const directEntity = {
    id: firstResident.actorId,
    kind: 'npc',
    mesh: { position: { x: 4, y: 0, z: 1 }, visible: true },
  };
  // Cached def intentionally omits preferences and professionId (matching ResidentInteractions.index).
  const cachedDef = {
    actorId: sceneNpcId,
    residentId: firstResident.actorId,
    stats: { courage: 0.22, int: 13 },
  };
  const directDef = {
    actorId: firstResident.actorId,
    residentId: firstResident.actorId,
  };
  const wildBearEntity = {
    id: 'bear_1',
    kind: 'camp_resident',
    mesh: { position: { x: 10, y: 0, z: 0 }, visible: true },
    unit: { id: 'bear_1', monsterSpeciesId: 'mossback_bear', faction: 'hostile' },
  };
  const wildSkeletonEntity = {
    id: 'skel_1',
    kind: 'camp_resident',
    mesh: { position: { x: 12, y: 0, z: 0 }, visible: true },
    unit: { id: 'skel_1', monsterSpeciesId: 'skeleton_warden', faction: 'hostile' },
  };
  const recruitUnit = {
    id: 'recruit_1',
    residentId: firstResident.actorId,
    raidCompanion: true,
    abilities: { INT: 15 },
    position: { x: 0, y: 0, z: 0 },
  };
  const heroUnit = {
    id: 'hero_1',
    abilities: { INT: 14 },
    position: { x: 0, y: 0, z: 0 },
  };
  const worldEntityResident = {
    id: 'unindexed_villager',
    kind: 'villager',
    residentId: firstResident.actorId,
    mesh: { position: { x: 6, y: 0, z: 0 }, visible: true },
  };

  const game = {
    activeWorldId: WORLD_ID,
    livingPopulationRegistry: registry,
    party: [heroUnit, recruitUnit],
    worldEntities: [worldEntityResident],
    unifiedWorld: {
      residents: {
        visible: new Map([
          [sceneNpcId, sceneEntity],
          [firstResident.actorId, directEntity],
        ]),
        defs: new Map([
          [sceneNpcId, cachedDef],
          [firstResident.actorId, directDef],
        ]),
      },
      wild: {
        species: SPECIES,
        entities: new Map([
          ['bear_1', wildBearEntity],
          ['skel_1', wildSkeletonEntity],
        ]),
      },
    },
  };

  const ports = createWorldSystemPorts(game);

  // Explicit residentId resolves live preferences even when defs omitted them; def.stats overrides courage/int.
  const sceneSubj = ports.subjects(actorKeyOf(sceneNpcId));
  assert.ok(sceneSubj);
  assert.deepEqual(Object.keys(sceneSubj).sort(), ['key', 'kind', 'tags', 'values']);
  assert.equal(Object.isFrozen(sceneSubj), true);
  assert.equal(sceneSubj.values.sociability, expectedTemp.sociability);
  assert.equal(sceneSubj.values.morale, expectedTemp.morale);
  assert.equal(sceneSubj.values.boldness, 0.22);
  assert.equal(sceneSubj.values.intelligence, 13);
  assert.equal(sceneSubj.values.hunger, 0.5);
  assert.equal(Object.prototype.hasOwnProperty.call(sceneSubj.values, 'coldExposure'), false);

  // Direct actorId resident matches full temperament profile.
  const directSubj = ports.subjects(actorKeyOf(firstResident.actorId));
  assert.equal(directSubj.values.intelligence, expectedTemp.intelligence);
  assert.equal(directSubj.values.boldness, expectedTemp.boldness);
  assert.equal(directSubj.values.sociability, expectedTemp.sociability);

  // Unindexed worldEntity with explicit residentId also receives registry preferences.
  const unindexedSubj = ports.subjects(actorKeyOf('unindexed_villager'));
  assert.equal(unindexedSubj.values.sociability, expectedTemp.sociability);

  // Recruited party companion retains preferences while unit.abilities.INT overrides intelligence.
  const recruitSubj = ports.subjects(actorKeyOf('recruit_1'));
  assert.equal(recruitSubj.values.sociability, expectedTemp.sociability);
  assert.equal(recruitSubj.values.intelligence, 15);

  // Regular hero without residentId stays neutral except explicit INT.
  const heroSubj = ports.subjects(actorKeyOf('hero_1'));
  assert.equal(heroSubj.values.intelligence, 14);
  assert.equal(heroSubj.values.sociability, 0.5);
  assert.equal(heroSubj.values.boldness, 0.5);

  // Wild species capabilities flow into baseline values and tags.
  const bearSubj = ports.subjects(actorKeyOf('bear_1'));
  assert.equal(bearSubj.values.intelligence, SPECIES.mossback_bear.int);
  assert.ok(bearSubj.tags.includes('nocturnal'));
  assert.equal(bearSubj.values.hunger, 0.5);

  const skelSubj = ports.subjects(actorKeyOf('skel_1'));
  assert.equal(skelSubj.values.intelligence, SPECIES.skeleton_warden.int);
  assert.equal(skelSubj.values.boldness, 0.95);
  assert.equal(skelSubj.values.hunger, 0);
  assert.ok(skelSubj.tags.includes('fearless'));
  assert.ok(skelSubj.tags.includes('can_signal'));

  // Cross-world LivingPopulationRegistry must not bleed into another worldId.
  const otherGame = {
    ...game,
    activeWorldId: OTHER_WORLD_ID,
  };
  const otherPorts = createWorldSystemPorts(otherGame);
  const crossSubj = otherPorts.subjects(actorKeyOf(firstResident.actorId, OTHER_WORLD_ID));
  assert.equal(crossSubj.values.intelligence, 10);
  assert.equal(crossSubj.values.boldness, 0.5);
  assert.equal(crossSubj.values.sociability, 0.5);

  // Cross-check readEphemeralRows stays functional and returns empty array for peaceful resident.
  assert.deepEqual(readEphemeralRows(game, sceneSubj.key, sceneSubj, makeFrame(100)), []);
});

test('short-term tension/trust/fear modifiers decay by absolute seconds, respect pause/expiry/future/cap, and never accumulate', () => {
  const actorId = createActorId({ deterministicSeed: 'turn20-mood-actor' });
  const base = deepFreeze({
    worldId: WORLD_ID,
    id: actorId,
    tags: ['actor', 'diurnal'],
    values: { intelligence: 10, morale: 0.5, boldness: 0.45, sociability: 0.55 },
  });
  const baseSnapshot = JSON.stringify(base);
  const assault = deepFreeze({
    key: THREAT_KEY,
    observedAt: 1000,
    expiresAt: 2200,
    kind: 'assault',
    eventId: 'ev-assault-1',
    role: 'victim',
    relation: 'hostile',
    weight: 1,
  });

  const neutral = decisionSelf({ base, known: [], frame: makeFrame(1000) });
  assert.equal(Object.prototype.hasOwnProperty.call(neutral.values, 'tension'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(neutral.values, 'fear'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(neutral.values, 'trust'), false);

  // Future fact (observedAt > gameSec) is excluded.
  const before = decisionSelf({ base, known: [assault], frame: makeFrame(999) });
  assert.deepEqual(before, neutral);

  // Monotonic decay by absolute seconds.
  const atStart = decisionSelf({ base, known: [assault], frame: makeFrame(1000) });
  const atMid = decisionSelf({ base, known: [assault], frame: makeFrame(1500) });
  const atLate = decisionSelf({ base, known: [assault], frame: makeFrame(2100) });
  const atExpiry = decisionSelf({ base, known: [assault], frame: makeFrame(2200) });

  assert.ok(atStart.values.tension > atMid.values.tension);
  assert.ok(atMid.values.tension > atLate.values.tension);
  assert.ok(atLate.values.tension > 0);
  assert.ok(atStart.values.fear > atMid.values.fear);
  assert.ok(atMid.values.fear > atLate.values.fear);
  assert.deepEqual(atExpiry, neutral);

  // Paused frames advancing tick/simMs with fixed gameSec never decay mood or grow hunger.
  const paused1 = decisionSelf({ base, known: [assault], frame: makeFrame(1500, { tick: 10, simMs: 500, paused: true }) });
  const paused2 = decisionSelf({ base, known: [assault], frame: makeFrame(1500, { tick: 9999, simMs: 999999, paused: true }) });
  assert.deepEqual(paused1, atMid);
  assert.deepEqual(paused2, atMid);
  assert.equal(paused2.values.hunger, 0.5);

  // Never accumulates when called repeatedly or when prior output is passed back.
  let current = atStart;
  for (let i = 0; i < 5; i += 1) {
    current = decisionSelf({ base: current, effective: current, known: [assault], frame: makeFrame(1000) });
  }
  assert.deepEqual(current, atStart);
  // Stale mood fields on base/effective are discarded once known is empty.
  assert.deepEqual(decisionSelf({ base: atStart, effective: atStart, known: [], frame: makeFrame(1000) }), neutral);

  // Permanent fact decays smoothly by absolute seconds and drops out once negligible.
  const perm = { ...assault, expiresAt: null };
  const permNow = decisionSelf({ base, known: [perm], frame: makeFrame(1000) });
  const permHalf = decisionSelf({ base, known: [perm], frame: makeFrame(2800) });
  const permFar = decisionSelf({ base, known: [perm], frame: makeFrame(200000) });
  close(permHalf.values.tension, permNow.values.tension * 0.5);
  assert.deepEqual(permFar, neutral);

  // Reconciliation after assault lowers tension/fear and raises trust; input order invariant.
  const truce = {
    key: THREAT_KEY,
    observedAt: 1100,
    expiresAt: 2200,
    kind: 'truce',
    eventId: 'ev-truce-1',
    outcome: 'reconciled',
    weight: 1,
  };
  const recA = decisionSelf({ base, known: [assault, truce], frame: makeFrame(1200) });
  const recB = decisionSelf({ base, known: [truce, assault], frame: makeFrame(1200) });
  const noTruce = decisionSelf({ base, known: [assault], frame: makeFrame(1200) });
  assert.deepEqual(recA, recB);
  assert.ok((recA.values.tension ?? 0) < noTruce.values.tension);
  assert.ok((recA.values.trust ?? 0) > 0);

  // Hearsay is strictly weaker than direct victim observation.
  const hearsay = { ...assault, eventId: 'ev-rumor-1', role: 'hearsay' };
  const fromHearsay = decisionSelf({ base, known: [hearsay], frame: makeFrame(1000) });
  assert.ok(fromHearsay.values.tension < atStart.values.tension);
  assert.ok(fromHearsay.values.fear < atStart.values.fear);

  // Fearless actor suppresses fear to 0 while keeping tension.
  const fearless = decisionSelf({
    base: { ...base, family: { fearless: true } },
    known: [assault],
    frame: makeFrame(1000),
  });
  assert.equal(Object.prototype.hasOwnProperty.call(fearless.values, 'fear'), false);
  assert.ok(fearless.values.tension > 0);

  // Active cap of 32 most recent entries (expired entries pruned first so they do not crowd out recent ones).
  const manyKnown = [];
  for (let i = 0; i < 40; i += 1) {
    manyKnown.push({
      key: THREAT_KEY,
      observedAt: 100 + i,
      expiresAt: 500,
      eventId: `exp-${i}`,
      valence: -1,
      weight: 1,
    });
  }
  for (let i = 0; i < 40; i += 1) {
    manyKnown.push({
      key: OWNER_KEY,
      observedAt: 900 + i,
      expiresAt: 5000,
      eventId: `fresh-${i}`,
      valence: i < 8 ? -0.2 : 0.05,
      weight: 1,
    });
  }
  const capped = decisionSelf({ base, known: manyKnown, frame: makeFrame(1000) });
  // Only the 32 newest (i = 8..39, all positive valence) should count.
  assert.equal(Object.prototype.hasOwnProperty.call(capped.values, 'tension'), false);
  assert.ok(capped.values.trust > 0);

  // Short-term mood affects neutral-target chooseIntent and reverts cleanly on expiry.
  const bystanderCandidates = [
    { id: 'chat', verb: 'chat', targetKey: null, score: 1, features: { share: 1 } },
    { id: 'watch', verb: 'watch', targetKey: null, score: 0.9, features: { alert: 1 } },
  ];
  assert.equal(chooseIntent({ self: neutral, known: [], candidates: bystanderCandidates, frame: makeFrame(1000) }).id, 'chat');
  const tensePick = chooseIntent({ self: atStart, known: [assault], candidates: bystanderCandidates, frame: makeFrame(1000) });
  assert.equal(tensePick.id, 'watch');
  assert.ok(tensePick.reasons.includes('short_term_tension'));
  assert.equal(chooseIntent({ self: atExpiry, known: [assault], candidates: bystanderCandidates, frame: makeFrame(2200) }).id, 'chat');

  // Input base was never mutated.
  assert.equal(JSON.stringify(base), baseSnapshot);
});

test('hunger vs morale conflict, legal null, stable tie-breaking, and clamping bounds', () => {
  const frame = makeFrame(12 * SECONDS_PER_HOUR, { tick: 7 });
  const foodCandidates = [
    { id: 'contest_food', verb: 'contest_food', targetKey: OWNER_KEY, score: 0, features: { food: 1, owned: 1 } },
    { id: 'yield_food', verb: 'yield_food', targetKey: OWNER_KEY, score: 0, features: { yield: 1, food: 1, owned: 1 } },
  ];

  // Low morale + mild hunger yields.
  const mildHungry = decisionSelf({
    base: { worldId: WORLD_ID, id: 'm1', values: { morale: 0.05, hunger: 0.65, boldness: 0.5, sociability: 0.5 } },
  });
  assert.equal(chooseIntent({ self: mildHungry, known: [], candidates: foodCandidates, frame }).id, 'yield_food');

  // Low morale + starvation overrides morale and contests food.
  const starving = decisionSelf({
    base: { worldId: WORLD_ID, id: 'm2', values: { morale: 0.05, hunger: 0.95, boldness: 0.5, sociability: 0.5 } },
  });
  assert.equal(chooseIntent({ self: starving, known: [], candidates: foodCandidates, frame }).id, 'contest_food');

  // Legal null on empty or all-ineligible candidates.
  assert.equal(chooseIntent({ self: mildHungry, known: [], candidates: [], frame }), null);
  const culled = [
    { id: 'c_hidden', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { hidden: 1 } },
    { id: 'c_occ', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { occluded: 1 } },
    { id: 'c_far', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { reachable: 0 } },
    { id: 'c_cost', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { affordable: 0 } },
    { id: 'c_int', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { minIntelligence: 20 } },
    { id: 'c_known', verb: 'attack', targetKey: OWNER_KEY, score: 99, features: { requiresKnown: 1 } },
  ];
  assert.equal(chooseIntent({ self: mildHungry, known: [], candidates: culled, frame }), null);

  // Stable tie-breaking and zero extra RNG draws on unique winner or retry.
  const tied = [
    { id: 'b_opt', verb: 'idle', targetKey: null, score: 2, features: {} },
    { id: 'a_opt', verb: 'idle', targetKey: null, score: 2, features: {} },
  ];
  assert.equal(chooseIntent({ self: mildHungry, known: [], candidates: tied, frame }).id, 'a_opt');

  const streams = createRegionRngStreams({ worldSeed: 'T20-TIE-SEED', regionId: 'reg-1' });
  let rollCalls = 0;
  const roll = (purpose, ordinal) => {
    rollCalls += 1;
    return entityRoll(streams, 'ecology', mildHungry.key, purpose, ordinal);
  };
  const r1 = chooseIntent({ self: mildHungry, known: [], candidates: tied, frame, roll });
  const r2 = chooseIntent({ self: mildHungry, known: [], candidates: [...tied].reverse(), frame, roll });
  assert.deepEqual(r1, r2);
  assert.equal(rollCalls, 2);
  assert.equal(streams.snapshotDrawCounts().ecology, 0);

  // Unique winner does not invoke roll at all.
  const unique = [{ id: 'only', verb: 'idle', targetKey: null, score: 5, features: {} }, tied[0]];
  assert.equal(
    chooseIntent({ self: mildHungry, known: [], candidates: unique, frame, roll: () => assert.fail('unexpected roll') }).id,
    'only',
  );

  // Clamping and -0 normalization + unknown profession fallback + Unicode code point ordering.
  const clamped = decisionSelf({
    base: {
      worldId: WORLD_ID,
      id: 'clamp_1',
      professionId: 'unknown_future_craft',
      temperamentTag: 'unknown_future_temp',
      tags: ['\u{10000}', '\uE000', 'a', 'a'],
      values: {
        intelligence: 99,
        morale: -2,
        hunger: 3.5,
        boldness: -0,
        sociability: 1.2,
        coldExposure: 7,
        heatExposure: -1,
        customOffset: -3.5,
      },
    },
  });
  assert.equal(clamped.values.intelligence, 30);
  assert.equal(clamped.values.morale, 0);
  assert.equal(clamped.values.hunger, 1);
  assert.equal(Object.is(clamped.values.boldness, 0), true);
  assert.equal(clamped.values.sociability, 1);
  assert.equal(clamped.values.coldExposure, 2);
  assert.equal(clamped.values.heatExposure, 0);
  assert.equal(clamped.values.customOffset, -3.5);
  assert.deepEqual(clamped.tags, ['a', '\uE000', '\u{10000}']);

  const intLow = decisionSelf({ base: { worldId: WORLD_ID, id: 'low_int', values: { intelligence: -10 } } });
  assert.equal(intLow.values.intelligence, 0);

  // Layering: profession applies when temperamentTag absent, temperamentTag overrides profession, family sets defaults.
  const profOnly = decisionSelf({ base: { worldId: WORLD_ID, id: 'p1', professionId: 'clock_tinker' } });
  assert.equal(profOnly.values.intelligence, 12);
  const profAndTemp = decisionSelf({
    base: { worldId: WORLD_ID, id: 'p2', professionId: 'forest_hunter', temperamentTag: 'contract_minded' },
  });
  assert.equal(profAndTemp.values.boldness, 0.5);
  assert.equal(profAndTemp.values.intelligence, 12);
});

test('strict pure-data validation rejects getters, dangerous keys, sparse/oversized lists, and mismatches without invoking getters', () => {
  const actorId = 'val_1';
  const key = actorKeyOf(actorId);
  const validBase = { worldId: WORLD_ID, id: actorId, tags: ['actor'], values: { intelligence: 10 } };
  const validFrame = { gameSec: 100 };

  let getterRan = false;
  const withGetter = (prop) => {
    const obj = {};
    Object.defineProperty(obj, prop, {
      enumerable: true,
      get() {
        getterRan = true;
        return 10;
      },
    });
    return obj;
  };

  assertRejected(decisionSelf(null), 'invalid_input');
  assertRejected(decisionSelf([]), 'invalid_input');
  assertRejected(decisionSelf(new Date()), 'invalid_input');
  assertRejected(decisionSelf({ base: validBase, extra: 1 }), 'unknown_field');
  assertRejected(decisionSelf({}), 'invalid_base');
  assertRejected(decisionSelf({ base: {} }), 'invalid_base');
  assertRejected(decisionSelf({ base: { key: 'not-canonical' } }), 'invalid_subject_key');
  assertRejected(decisionSelf({ base: { key, worldId: OTHER_WORLD_ID } }), 'invalid_base');
  assertRejected(decisionSelf({ base: { key, kind: 'item' } }), 'invalid_base');
  assertRejected(decisionSelf({ base: { key, id: 'other' } }), 'invalid_base');
  assertRejected(decisionSelf({ base: { ...validBase, unknown: 1 } }), 'invalid_base');
  assertRejected(decisionSelf({ base: { ...validBase, family: { int: 4, intelligence: 8 } } }), 'invalid_family');
  assertRejected(decisionSelf({ base: { ...validBase, family: { social: 'invalid' } } }), 'invalid_family');

  // Getters never executed across nested positions.
  assertRejected(decisionSelf(withGetter('base')), 'invalid_input');
  assertRejected(decisionSelf({ base: withGetter('id') }), 'invalid_base');
  assertRejected(decisionSelf({ base: { ...validBase, values: withGetter('intelligence') } }), 'invalid_values');
  assertRejected(decisionSelf({ base: { ...validBase, overrides: withGetter('boldness') } }), 'invalid_overrides');
  assertRejected(decisionSelf({ base: { ...validBase, family: withGetter('int') } }), 'invalid_family');
  assertRejected(decisionSelf({ base: validBase, effective: withGetter('key') }), 'invalid_effective');
  assertRejected(decisionSelf({ base: validBase, known: [withGetter('key')], frame: validFrame }), 'invalid_known_record');
  assertRejected(decisionSelf({ base: validBase, frame: withGetter('gameSec') }), 'invalid_frame');
  const getterArr = ['a'];
  Object.defineProperty(getterArr, 1, { enumerable: true, get() { getterRan = true; return 'b'; } });
  assertRejected(decisionSelf({ base: { ...validBase, tags: getterArr } }), 'invalid_tags');
  assert.equal(getterRan, false);

  // Dangerous keys, symbol keys, non-enumerable properties, Object.prototype names.
  const protoPolluted = JSON.parse('{"__proto__":{"x":1},"intelligence":10}');
  assertRejected(decisionSelf({ base: { ...validBase, values: protoPolluted } }), 'invalid_values');
  assertRejected(decisionSelf({ base: { ...validBase, values: { toString: 1 } } }), 'invalid_values');
  assertRejected(decisionSelf({ base: { ...validBase, values: { [Symbol('s')]: 1 } } }), 'invalid_values');
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'intelligence', { enumerable: false, value: 10 });
  assertRejected(decisionSelf({ base: { ...validBase, values: nonEnum } }), 'invalid_values');

  // Non-finite numbers rejected (never silently clamped).
  assertRejected(decisionSelf({ base: { ...validBase, values: { intelligence: NaN } } }), 'invalid_values');
  assertRejected(decisionSelf({ base: { ...validBase, values: { boldness: Infinity } } }), 'invalid_values');
  assertRejected(decisionSelf({ base: { ...validBase, overrides: { morale: -Infinity } } }), 'invalid_overrides');
  assertRejected(decisionSelf({ base: { ...validBase, values: { tension: NaN } } }), 'invalid_values');

  // Sparse and oversized arrays/objects rejected.
  // eslint-disable-next-line no-sparse-arrays
  const sparse = ['a', , 'b'];
  assertRejected(decisionSelf({ base: { ...validBase, tags: sparse } }), 'invalid_tags');
  assertRejected(decisionSelf({ base: { ...validBase, tags: Array.from({ length: 129 }, (_, i) => `t${i}`) } }), 'oversized_tags');
  const bigValues = {};
  for (let i = 0; i < 129; i += 1) bigValues[`k${i}`] = i;
  assertRejected(decisionSelf({ base: { ...validBase, values: bigValues } }), 'oversized_values');
  const sparseKnown = [];
  sparseKnown[2] = { key: OWNER_KEY, observedAt: 1, expiresAt: 10 };
  assertRejected(decisionSelf({ base: validBase, known: sparseKnown, frame: validFrame }), 'invalid_known');
  assertRejected(decisionSelf({ base: validBase, known: Array.from({ length: 257 }, (_, i) => ({ key: OWNER_KEY, observedAt: i, expiresAt: i + 10 })), frame: validFrame }), 'oversized_known');
  assertRejected(decisionSelf({ base: validBase, known: new Array(1000000), frame: validFrame }), 'oversized_known');
  assertRejected(decisionSelf({ base: validBase, known: null }), 'invalid_known');

  // Effective validation: mismatch, cross-world, tampered subject, unknown field.
  assertRejected(
    decisionSelf({ base: validBase, effective: { key: actorKeyOf('other'), kind: 'actor', tags: [], values: {} } }),
    'subject_mismatch',
  );
  assertRejected(
    decisionSelf({ base: validBase, effective: { key: actorKeyOf(actorId, OTHER_WORLD_ID), kind: 'actor', tags: [], values: {} } }),
    'cross_world_identity',
  );
  assertRejected(
    decisionSelf({
      base: validBase,
      effective: {
        key,
        kind: 'actor',
        tags: [],
        values: { coldExposure: 0.4 },
        subject: { key, kind: 'actor', tags: [], values: { coldExposure: 0.9 } },
      },
    }),
    'invalid_effective',
  );
  assertRejected(
    decisionSelf({ base: validBase, effective: { key, kind: 'actor', tags: [], values: {}, bogus: 1 } }),
    'invalid_effective',
  );

  // Known & frame validation.
  assertRejected(decisionSelf({ base: validBase, known: [{ key: OWNER_KEY, observedAt: 10, expiresAt: 20 }] }), 'invalid_frame');
  assertRejected(decisionSelf({ base: validBase, frame: null }), 'invalid_frame');
  assertRejected(decisionSelf({ base: validBase, frame: { gameSec: -1 } }), 'invalid_frame');
  assertRejected(decisionSelf({ base: validBase, frame: { gameSec: 10, paused: 'yes' } }), 'invalid_frame');
  assertRejected(decisionSelf({ base: validBase, frame: { gameSec: 10, hour: 24 } }), 'invalid_frame');
  assertRejected(decisionSelf({ base: validBase, frame: { gameSec: 10, phase: 'bogus' } }), 'invalid_frame');
  assertRejected(decisionSelf({ base: validBase, frame: { gameSec: 10, worldId: OTHER_WORLD_ID } }), 'cross_world_identity');
  const cyclic = { gameSec: 10 };
  cyclic.self = cyclic;
  assertRejected(decisionSelf({ base: validBase, frame: cyclic }), 'invalid_frame');
  assertRejected(
    decisionSelf({ base: validBase, known: [{ key: OWNER_KEY, observedAt: 50, expiresAt: 10 }], frame: validFrame }),
    'invalid_known_record',
  );
  assertRejected(
    decisionSelf({ base: validBase, known: [{ key: OWNER_KEY, observedAt: 10, expiresAt: 50, extra: 1 }], frame: validFrame }),
    'invalid_known_record',
  );
  assertRejected(
    decisionSelf({
      base: validBase,
      known: [{ key: actorKeyOf('x', OTHER_WORLD_ID), observedAt: 10, expiresAt: 50 }],
      frame: validFrame,
    }),
    'cross_world_identity',
  );
  assertRejected(
    decisionSelf({
      base: validBase,
      known: [
        { key: OWNER_KEY, observedAt: 10, expiresAt: 50, eventId: 'dup', role: 'witness' },
        { key: OWNER_KEY, observedAt: 20, expiresAt: 60, eventId: 'dup', role: 'witness' },
      ],
      frame: validFrame,
    }),
    'duplicate_known_record',
  );
});

test('save/load parity across JSON, WorldSystems snapshot/restore, and LivingNpcEngine; legacy path unchanged', () => {
  const actorId = createActorId({ deterministicSeed: 'turn20-save-npc' });
  const key = actorKeyOf(actorId);
  const coldEnv = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.2,
    hour: 12,
    weather: 'rain',
    shelter: 0,
    wind: { x: 2, z: 0 },
    heatSources: [],
  });
  const baseSubj = decisionSelf({
    base: { worldId: WORLD_ID, id: actorId, tags: ['actor', 'npc'], temperamentTag: 'quiet_observant' },
  });
  const makeSys = () => createWorldSystems({
    worldId: WORLD_ID,
    authority: 'solo',
    subjects: (k) => (k === key ? baseSubj : null),
    neighbors: () => Object.freeze([]),
    environment: (k) => (k === key ? coldEnv : null),
    request: () => ({ ok: false, reason: 'unused' }),
    consumptionRules: {
      warm: { effectId: 'actor.warmth', durationSec: 900 },
      chilled: { effectId: 'actor.heat_relief', durationSec: 900 },
    },
  });

  const frame = makeFrame(500, { tick: 3 });
  const sys1 = makeSys();
  sys1.accept(worldFact({
    eventId: 'save-meal-1',
    type: 'meal.consumed',
    actorId,
    sourceKey: DISH_KEY,
    targetKey: key,
    gameSec: 500,
    payload: { temperature: 'warm', dishUid: DISH_ID, recipeId: 'stew' },
  }));
  sys1.advance(frame);

  const known = [{
    key: THREAT_KEY,
    observedAt: 420,
    expiresAt: 1420,
    kind: 'theft',
    eventId: 'save-theft-1',
    role: 'witness',
    relation: 'wary',
    weight: 0.9,
  }];
  const eff1 = sys1.inspect(key, frame);
  const self1 = decisionSelf({ base: baseSubj, effective: eff1, known, frame });

  const snap = JSON.parse(JSON.stringify(sys1.snapshot()));
  const sys2 = makeSys();
  const prepared = sys2.prepare(snap);
  assert.equal(prepared.ok, true);
  assert.equal(prepared.apply().ok, true);
  const eff2 = sys2.inspect(key, frame);
  const self2 = decisionSelf({
    base: JSON.parse(JSON.stringify(baseSubj)),
    effective: JSON.parse(JSON.stringify(eff2)),
    known: JSON.parse(JSON.stringify(known)),
    frame: JSON.parse(JSON.stringify(frame)),
  });
  assert.deepEqual(self2, self1);

  const candidates = [
    { id: 'watch', verb: 'watch', targetKey: THREAT_KEY, score: 1, features: { alert: 1 } },
    { id: 'chat', verb: 'chat', targetKey: THREAT_KEY, score: 1, features: { share: 1 } },
  ];
  assert.deepEqual(
    chooseIntent({ self: self2, known, candidates, frame }),
    chooseIntent({ self: self1, known, candidates, frame }),
  );

  // Legacy LivingNpcEngine without Turn 20 fields preserves exact 7-key decision shape and snapshot.
  const registry = new Map([[actorId, {
    actorId,
    factionId: 'millbrook',
    homeSlotId: 'home_1',
    stats: { courage: 0.5 },
  }]]);
  const npcEngine = new LivingNpcEngine({ worldId: WORLD_ID, registry });
  const npcClock = new WorldClock({ totalGameSeconds: 500 });
  const npcFrame = {
    tick: 1,
    simMs: 50,
    dtMs: 50,
    gameSeconds: npcClock.getTotalGameSeconds(),
    revision: 1,
    weather: 'clear',
    date: { ...npcClock.getCalendarDate() },
    interval: null,
  };
  const decs = npcEngine.step(npcFrame);
  assert.equal(decs.length, 1);
  assert.deepEqual(Object.keys(decs[0]).sort(), ['action', 'actorId', 'anchorId', 'clip', 'destination', 'dialogue', 'kind']);
  const npcSnap = JSON.parse(JSON.stringify(npcEngine.serialize()));
  assert.deepEqual(npcSnap.data.residents, []);
  const restoredNpc = new LivingNpcEngine({ worldId: WORLD_ID, registry });
  restoredNpc.restore(npcSnap);
  assert.deepEqual(restoredNpc.serialize(), npcSnap);

  // Confirm LivingNpcEngine known record round-trip produces identical decisionSelf output.
  restoredNpc.consume({
    eventId: 'npc-theft-rt',
    type: 'crime.theft',
    actorId: THREAT_ID,
    gameSec: 500,
    payload: { npcId: actorId, sourceId: THREAT_ID, witnessIds: [], ttlSec: 600 },
  });
  const savedWithKnown = JSON.parse(JSON.stringify(restoredNpc.serialize()));
  const reloadedNpc = new LivingNpcEngine({ worldId: WORLD_ID, registry });
  reloadedNpc.restore(savedWithKnown);
  const kBefore = restoredNpc.serialize().data.residents[0][1].known;
  const kAfter = reloadedNpc.serialize().data.residents[0][1].known;
  assert.deepEqual(
    decisionSelf({ base: baseSubj, known: kAfter, frame: makeFrame(560) }),
    decisionSelf({ base: baseSubj, known: kBefore, frame: makeFrame(560) }),
  );

  // Legacy chooseIntent without tension/trust/fear emits no short_term_* reason tags.
  const legacySelf = subject({ worldId: WORLD_ID, kind: 'actor', id: actorId, tags: [], values: { intelligence: 10 } });
  const legacyPick = chooseIntent({ self: legacySelf, known: [], candidates, frame });
  assert.equal(legacyPick.reasons.some((r) => r.startsWith('short_term_')), false);
});
