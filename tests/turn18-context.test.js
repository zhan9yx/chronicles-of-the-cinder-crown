import test from 'node:test';
import assert from 'node:assert/strict';

import {
  subjectKey,
  subject,
  readFrame,
  entityRoll,
  worldFact,
} from '../src/domain/world/WorldContext.js';
import {
  createActorId,
  createCampaignId,
  createInstanceId,
  createPassportId,
  createPlotId,
  createWorldId,
  deriveMigrationId,
} from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import {
  DAY_PHASE_WINDOWS,
  SECONDS_PER_DAY,
  SECONDS_PER_HOUR,
  deriveCalendarDate,
  enumerateCrossedPhaseBoundaries,
} from '../src/time/CalendarRules.js';
import { createReadonlyWorldClockView } from '../src/time/WorldTimeAdapters.js';
import {
  ENCOUNTER_VISIBILITY_MODES,
  WORLD_RNG_STREAM_NAMES,
  createRegionRngStreams,
} from '../src/world/generation/WorldRngStreams.js';
import { LivingPopulationRegistry } from '../src/domain/population/LivingPopulationRegistry.js';
import {
  ResidentScheduleAndLivelihoodService,
  computeResidentScheduleSlot,
  evaluateSettlementLivelihoodPressures,
  resolveTimeOfDayPhase,
} from '../src/domain/population/ResidentScheduleAndLivelihoodService.js';
import { compileQuestSignals } from '../src/domain/quests/signals/QuestSignals.js';

function assertRejected(result, expectedReason) {
  assert.equal(Object.isFrozen(result), true);
  assert.deepEqual(result, { ok: false, reason: expectedReason });
}

function makePopulationGraphs(worldId, worldSeed = 'TURN18-CTX-SEED-1') {
  const registry = new LivingPopulationRegistry({ worldId, worldSeed });
  const millbrook = registry.ensureSettlementPopulated('village_morningstar_millbrook');
  const silverleaf = registry.ensureSettlementPopulated('town_emeraldbough_silverleaf');
  return { registry, millbrook, silverleaf };
}

test('reference exemplar: two servings of same dish, resident crossing 21:30 shift, and shuffled next-day rolls', () => {
  const worldId = createWorldId({ deterministicSeed: 'exemplar-world-a' });
  const otherWorldId = createWorldId({ deterministicSeed: 'exemplar-world-b' });
  const servingAId = createInstanceId({ deterministicSeed: 'stew-serving-1' });
  const servingBId = createInstanceId({ deterministicSeed: 'stew-serving-2' });

  const servingA = subject({
    worldId,
    kind: 'item',
    id: servingAId,
    tags: ['dish', 'warm', 'dish'],
    values: { portions: 1, temperatureC: 68 },
  });
  const servingB = subject({
    worldId,
    kind: 'item',
    id: servingBId,
    tags: ['warm', 'dish'],
    values: { temperatureC: 68, portions: 1 },
  });
  const servingOtherWorld = subjectKey({
    worldId: otherWorldId,
    kind: 'item',
    id: servingAId,
  });

  assert.equal(servingA.key, JSON.stringify([worldId, 'item', servingAId]));
  assert.notEqual(servingA.key, servingB.key);
  assert.notEqual(servingA.key, servingOtherWorld);
  assert.deepEqual(servingA.tags, ['dish', 'warm']);
  assert.deepEqual(servingA.values, servingB.values);

  const { millbrook, silverleaf } = makePopulationGraphs(worldId);
  const patron = millbrook.residents.find(
    (r) =>
      r.professionId !== 'tavern_keeper' &&
      r.professionId !== 'brewer' &&
      r.professionId !== 'retired_tailor' &&
      r.professionId !== 'caravan_drover' &&
      r.professionId !== 'forest_hunter' &&
      r.ageBracket !== 'youth'
  );
  assert.ok(patron);

  const beforeShiftSec = 21 * SECONDS_PER_HOUR + 29 * 60 + 59;
  const clock = new WorldClock({ totalGameSeconds: beforeShiftSec });
  const frameBefore = readFrame({
    worldId,
    authority: 'solo',
    clock,
    tick: 1,
    simMs: 1000,
    round: 0,
    paused: false,
  });
  assert.equal(frameBefore.phase, 'night');
  assert.ok(frameBefore.hour < 21.5);

  const service = new ResidentScheduleAndLivelihoodService({ worldId });
  const deltaBefore = service.advanceClock({
    settlementGraphs: [millbrook, silverleaf],
    frame: frameBefore,
    hourOfDay: 10,
    seasonId: 'winter',
    dayNumber: 99,
  });
  assert.equal(deltaBefore.phaseId, 'dusk_tavern');
  assert.equal(deltaBefore.seasonId, 'spring');
  assert.equal(service.getResidentSchedule(patron.actorId).locationKind, 'tavern');
  assert.equal(service.getResidentSchedule(patron.actorId).isAtTavern, true);

  clock.advanceBy(1, 'exploration');
  const frameAtShift = readFrame({
    worldId,
    authority: 'solo',
    clock,
    tick: 2,
    simMs: 2000,
    round: 0,
    paused: false,
  });
  assert.equal(frameAtShift.gameSec, 77400);
  assert.equal(frameAtShift.hour, 21.5);
  assert.equal(frameAtShift.phase, 'night');

  const deltaAtShift = service.advanceClock({
    settlementGraphs: [millbrook, silverleaf],
    frame: frameAtShift,
  });
  assert.equal(deltaAtShift.phaseId, 'night_rest');
  assert.equal(service.getResidentSchedule(patron.actorId).locationKind, 'home');
  assert.equal(service.getResidentSchedule(patron.actorId).activityTag, 'night_sleep');
  assert.ok(
    deltaAtShift.operationsByRegion[millbrook.regionId].some(
      (op) => op.actorId === patron.actorId && op.gameSeconds === 77400
    )
  );

  // Shuffled region and actor evaluation order matches canonical schedule deltas
  const serviceShuffled = new ResidentScheduleAndLivelihoodService({ worldId });
  const millbrookRev = { ...millbrook, residents: millbrook.residents.slice().reverse() };
  const silverleafRev = { ...silverleaf, residents: silverleaf.residents.slice().reverse() };
  const shuffledBefore = serviceShuffled.advanceClock({
    settlementGraphs: [silverleafRev, millbrookRev],
    frame: frameBefore,
  });
  const shuffledAtShift = serviceShuffled.advanceClock({
    settlementGraphs: [silverleafRev, millbrookRev],
    frame: frameAtShift,
  });
  assert.deepEqual(shuffledBefore, deltaBefore);
  assert.deepEqual(shuffledAtShift, deltaAtShift);

  // Next day decision sampling is invariant to shuffled region and actor evaluation order
  const regions = [millbrook, silverleaf];
  const sampleNextDay = (orderedRegions, reverseActors) => {
    const out = new Map();
    for (const graph of orderedRegions) {
      const streams = createRegionRngStreams({
        worldSeed: 'TURN18-CTX-SEED-1',
        generatorVersion: 1,
        domainId: 0,
        floorId: 0,
        regionId: graph.regionId,
      });
      const actors = reverseActors ? graph.residents.slice().reverse() : graph.residents;
      for (const actor of actors) {
        const key = subjectKey({ worldId, kind: 'actor', id: actor.actorId });
        const roll = entityRoll(streams, 'population', key, 'next_day_choice', 1);
        assert.equal(typeof roll, 'number');
        assert.ok(roll >= 0 && roll < 1);
        out.set(key, roll);
      }
      assert.deepEqual(streams.snapshotDrawCounts(), {
        terrain: 0,
        settlement: 0,
        population: 0,
        economy: 0,
        ecology: 0,
        encounter: 0,
      });
    }
    return out;
  };

  const forwardRolls = sampleNextDay(regions, false);
  const reversedRolls = sampleNextDay(regions.slice().reverse(), true);
  assert.equal(forwardRolls.size, millbrook.residents.length + silverleaf.residents.length);
  for (const [key, val] of forwardRolls.entries()) {
    assert.equal(reversedRolls.get(key), val);
  }
});

test('subjectKey encodes IdentityIds, nested keys, and separators without collisions and rejects invalid inputs', () => {
  const worldId = createWorldId({ deterministicSeed: 'w-alpha' });
  const actorId = createActorId({ deterministicSeed: 'a-1' });
  const plotId = createPlotId({ deterministicSeed: 'p-1' });
  const migratedId = deriveMigrationId('instance', 'v19_slot_1', 'slot_0:bread');

  assert.equal(
    subjectKey({ worldId, kind: 'actor', id: actorId }),
    JSON.stringify([worldId, 'actor', actorId])
  );
  assert.equal(
    subjectKey({ worldId, kind: 'site', id: plotId }),
    JSON.stringify([worldId, 'site', plotId])
  );
  assert.equal(
    subjectKey({ worldId, kind: 'item', id: migratedId }),
    JSON.stringify([worldId, 'item', migratedId])
  );

  // Nested keys encoded as JSON arrays (port and cell)
  const portId = JSON.stringify(['host_hearth_01', 'fuel_slot']);
  const cellId = JSON.stringify([1, 0, 'region_west', 14, -3]);
  const portKey = subjectKey({ worldId, kind: 'port', id: portId });
  const cellKey = subjectKey({ worldId, kind: 'cell', id: cellId });
  assert.deepEqual(JSON.parse(portKey), [worldId, 'port', portId]);
  assert.deepEqual(JSON.parse(cellKey), [worldId, 'cell', cellId]);

  // Separator-containing tuples and cross-world/cross-kind keys stay strictly distinct
  const separatorTuples = [
    { worldId: 'a:b', kind: 'c', id: 'd' },
    { worldId: 'a', kind: 'b:c', id: 'd' },
    { worldId: 'a', kind: 'b', id: 'c:d' },
    { worldId: 'w', kind: 'a::b', id: 'c' },
    { worldId: 'w', kind: 'a', id: 'b::c' },
    { worldId: 'w', kind: 'a|b', id: 'c' },
    { worldId: 'w', kind: 'a', id: 'b|c' },
    { worldId: 'w', kind: 'a/b', id: 'c' },
    { worldId: 'w', kind: 'a', id: 'b/c' },
    { worldId: 'w', kind: 'a","b', id: 'c' },
    { worldId: 'w', kind: 'a', id: 'b","c' },
    { worldId: 'w1', kind: 'item', id: 'shared_id' },
    { worldId: 'w2', kind: 'item', id: 'shared_id' },
    { worldId: 'w1', kind: 'actor', id: 'shared_id' },
  ];
  const encoded = new Set(separatorTuples.map((tuple) => subjectKey(tuple)));
  assert.equal(encoded.size, separatorTuples.length);

  // Null-prototype plain object is accepted
  const nullProto = Object.assign(Object.create(null), {
    worldId: 'w1',
    kind: 'item',
    id: 'inst_01',
  });
  assert.equal(subjectKey(nullProto), '["w1","item","inst_01"]');

  // Rejections
  assertRejected(subjectKey(null), 'invalid_subject_key_input');
  assertRejected(subjectKey([]), 'invalid_subject_key_input');
  assertRejected(subjectKey(new Map()), 'invalid_subject_key_input');
  assertRejected(subjectKey({ worldId: '', kind: 'item', id: 'i' }), 'invalid_world_id');
  assertRejected(subjectKey({ worldId: ' w', kind: 'item', id: 'i' }), 'invalid_world_id');
  assertRejected(subjectKey({ worldId: 'w ', kind: 'item', id: 'i' }), 'invalid_world_id');
  assertRejected(
    subjectKey({ worldId: createActorId({ deterministicSeed: 'not-a-world' }), kind: 'item', id: 'i' }),
    'invalid_world_id'
  );
  assertRejected(
    subjectKey({ worldId: createCampaignId({ deterministicSeed: 'not-a-world' }), kind: 'item', id: 'i' }),
    'invalid_world_id'
  );
  assertRejected(subjectKey({ worldId: 'w', kind: '\t', id: 'i' }), 'invalid_kind');
  assertRejected(subjectKey({ worldId: 'w', kind: 'item', id: 'i\n' }), 'invalid_id');
  assertRejected(subjectKey({ worldId: 'w', kind: 'item', id: ['nested'] }), 'invalid_id');
  assertRejected(subjectKey({ worldId: 'w', kind: 'item', id: 'i', extra: 1 }), 'unknown_field');
  assertRejected(
    subjectKey(JSON.parse('{"worldId":"w","kind":"item","id":"i","__proto__":{"x":1}}')),
    'dangerous_property'
  );
  assertRejected(
    subjectKey({ worldId: 'w', kind: 'item', id: 'i', constructor: 'bad' }),
    'dangerous_property'
  );
  assertRejected(
    subjectKey({ worldId: 'w', kind: 'item', id: 'i', [Symbol('s')]: 1 }),
    'invalid_field_key'
  );

  let getterCalled = false;
  const withGetter = { worldId: 'w', kind: 'item' };
  Object.defineProperty(withGetter, 'id', {
    enumerable: true,
    get() {
      getterCalled = true;
      return 'i';
    },
  });
  assertRejected(subjectKey(withGetter), 'accessor_property');
  assert.equal(getterCalled, false);

  const withNonEnum = { worldId: 'w', kind: 'item' };
  Object.defineProperty(withNonEnum, 'id', { enumerable: false, value: 'i' });
  assertRejected(subjectKey(withNonEnum), 'non_enumerable_property');
});

test('subject deduplicates tags, validates finite values, isolates callers, and freezes output', () => {
  const inputTags = ['z', 'A', 'm', 'A', 'b'];
  const inputValues = { z: -0, coldExposure: 12.5, deltaC: -4 };
  const s = subject({
    worldId: 'world_one',
    kind: 'actor',
    id: 'actor_01',
    tags: inputTags,
    values: inputValues,
  });

  assert.deepEqual(Object.keys(s), ['key', 'kind', 'tags', 'values']);
  assert.equal(s.key, '["world_one","actor","actor_01"]');
  assert.equal(s.kind, 'actor');
  assert.deepEqual(s.tags, ['A', 'b', 'm', 'z']);
  assert.deepEqual(Object.keys(s.values), ['coldExposure', 'deltaC', 'z']);
  assert.equal(Object.is(s.values.z, 0), true);
  assert.equal(Object.isFrozen(s), true);
  assert.equal(Object.isFrozen(s.tags), true);
  assert.equal(Object.isFrozen(s.values), true);

  inputTags.push('mutated');
  inputValues.coldExposure = 999;
  assert.deepEqual(s.tags, ['A', 'b', 'm', 'z']);
  assert.equal(s.values.coldExposure, 12.5);
  assert.throws(() => {
    s.tags[0] = 'x';
  }, TypeError);
  assert.throws(() => {
    s.values.coldExposure = 0;
  }, TypeError);

  // Omitted tags and values default to empty frozen structures
  const minimal = subject({ worldId: 'world_one', kind: 'site', id: 'site_1' });
  assert.deepEqual(minimal.tags, []);
  assert.deepEqual(minimal.values, {});
  assert.equal(Object.isFrozen(minimal.tags), true);
  assert.equal(Object.isFrozen(minimal.values), true);

  // Rejections
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', values: { x: Number.NaN } }),
    'invalid_values'
  );
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', values: { x: Number.POSITIVE_INFINITY } }),
    'invalid_values'
  );
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', values: { x: Number.NEGATIVE_INFINITY } }),
    'invalid_values'
  );
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', values: { x: '1' } }),
    'invalid_values'
  );
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', values: null }),
    'invalid_values'
  );
  assertRejected(
    subject({
      worldId: 'w',
      kind: 'actor',
      id: 'a',
      values: JSON.parse('{"__proto__":1}'),
    }),
    'dangerous_property'
  );
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', values: { toString: 1 } }),
    'dangerous_property'
  );
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', values: { ' spaced': 1 } }),
    'invalid_value_key'
  );
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', tags: ['ok', ' bad'] }),
    'invalid_tags'
  );
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', tags: null }),
    'invalid_tags'
  );

  // Sparse array and expando array
  const sparse = new Array(2);
  sparse[0] = 'ok';
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', tags: sparse }),
    'invalid_tags'
  );
  const expando = ['ok'];
  expando.extra = 'no';
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', tags: expando }),
    'invalid_tags'
  );

  // Getter inside values and tags is rejected without invoking
  let fired = false;
  const getterValues = {};
  Object.defineProperty(getterValues, 'hp', {
    enumerable: true,
    get() {
      fired = true;
      return 10;
    },
  });
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', values: getterValues }),
    'accessor_property'
  );
  const getterTags = new Array(1);
  Object.defineProperty(getterTags, 0, {
    enumerable: true,
    get() {
      fired = true;
      return 'ok';
    },
  });
  assertRejected(
    subject({ worldId: 'w', kind: 'actor', id: 'a', tags: getterTags }),
    'accessor_property'
  );
  assert.equal(fired, false);
});

test('readFrame reads WorldClock without mutating it, handles pause, long jumps, and year boundaries', () => {
  const worldId = createWorldId({ deterministicSeed: 'clock-world' });

  // Verify all 8 CalendarRules day phase boundaries
  for (const win of DAY_PHASE_WINDOWS) {
    const c = new WorldClock({ totalGameSeconds: win.startSec });
    const f = readFrame({
      worldId,
      authority: 'host',
      clock: c.asReadonly(),
      tick: 0,
      simMs: 0,
      round: null,
      paused: false,
    });
    assert.equal(f.phase, win.phase);
    assert.equal(f.hour, win.startHour);
    assert.equal(f.round, null);
    assert.equal(f.authority, 'host');
    assert.equal(Object.isFrozen(f), true);
  }

  // Sub-second fractionalSecond stays strictly below 24
  const endOfDayClock = new WorldClock({
    totalGameSeconds: SECONDS_PER_DAY - 1,
    fractionalSecond: 0.999999999,
  });
  const endOfDayFrame = readFrame({
    worldId,
    authority: 'guest',
    clock: createReadonlyWorldClockView(endOfDayClock),
    tick: 5,
    simMs: 42.5,
  });
  assert.equal(endOfDayFrame.gameSec, SECONDS_PER_DAY - 1);
  assert.ok(endOfDayFrame.hour > 23.99 && endOfDayFrame.hour < 24);
  assert.equal(endOfDayFrame.phase, 'night');
  assert.equal(endOfDayFrame.round, 0);
  assert.equal(endOfDayFrame.paused, false);
  assert.equal(endOfDayClock.getTotalGameSeconds(), SECONDS_PER_DAY - 1);

  // Pause halts clock progression; omitted paused follows clock.isPaused(); explicit paused is preserved
  const clock = new WorldClock({ totalGameSeconds: 8 * SECONDS_PER_HOUR });
  let subscriberCalls = 0;
  clock.subscribe({
    onTimeAdvanced() {
      subscriberCalls += 1;
    },
  });
  const pauseToken = clock.acquirePause('manual_pause', 'test_ui');
  assert.equal(clock.tick(600), null);
  const pausedInferred = readFrame({
    worldId,
    authority: 'solo',
    clock,
    tick: 10,
    simMs: 1000,
    round: 1,
  });
  assert.equal(pausedInferred.paused, true);
  assert.equal(pausedInferred.gameSec, 8 * SECONDS_PER_HOUR);
  assert.equal(pausedInferred.hour, 8);
  assert.equal(subscriberCalls, 0);

  const combatFreezeExplicit = readFrame({
    worldId,
    authority: 'solo',
    clock,
    tick: 11,
    simMs: 1016,
    round: 2,
    paused: false,
  });
  assert.equal(combatFreezeExplicit.paused, false);
  assert.equal(combatFreezeExplicit.gameSec, 8 * SECONDS_PER_HOUR);
  pauseToken.release();

  // Long jump parity with hour-by-hour stepping and enumerateCrossedPhaseBoundaries
  const startSec = 6 * SECONDS_PER_HOUR;
  const jumpSec = 3 * SECONDS_PER_DAY + 7 * SECONDS_PER_HOUR;
  const jumpClock = new WorldClock({ totalGameSeconds: startSec });
  const stepClock = new WorldClock({ totalGameSeconds: startSec });
  const jumpPhases = [];
  const stepPhases = [];
  jumpClock.subscribe({ onDayPhaseChange: (e) => jumpPhases.push(e.nextPhase) });
  stepClock.subscribe({ onDayPhaseChange: (e) => stepPhases.push(e.nextPhase) });
  jumpClock.advanceBy(jumpSec, 'travel');
  for (let h = 0; h < jumpSec / SECONDS_PER_HOUR; h += 1) {
    stepClock.advanceBy(SECONDS_PER_HOUR, 'travel');
  }
  const fJump = readFrame({ worldId, authority: 'solo', clock: jumpClock, tick: 1, simMs: 10, round: 0, paused: false });
  const fStep = readFrame({ worldId, authority: 'solo', clock: stepClock, tick: 1, simMs: 10, round: 0, paused: false });
  assert.deepEqual(fJump, fStep);
  const expectedCrossed = enumerateCrossedPhaseBoundaries(startSec, startSec + jumpSec).map((t) => t.nextPhase);
  assert.deepEqual(jumpPhases, expectedCrossed);
  assert.deepEqual(stepPhases, expectedCrossed);

  // Year boundary: cinder_imperial (28 days/year, fixed-length, no leap day)
  const imperialYearEnd = new WorldClock({
    totalGameSeconds: 27 * SECONDS_PER_DAY + SECONDS_PER_DAY - 1,
    calendarId: 'cinder_imperial',
  });
  assert.deepEqual(
    {
      year: imperialYearEnd.getCalendarDate().year,
      season: imperialYearEnd.getCalendarDate().season,
      dayOfSeason: imperialYearEnd.getCalendarDate().dayOfSeason,
    },
    { year: 1, season: 'winter', dayOfSeason: 7 }
  );
  imperialYearEnd.advanceBy(1, 'exploration');
  const imperialNewYearFrame = readFrame({
    worldId,
    authority: 'solo',
    clock: imperialYearEnd,
    tick: 1,
    simMs: 0,
    round: 0,
    paused: false,
  });
  assert.equal(imperialNewYearFrame.hour, 0);
  assert.equal(imperialNewYearFrame.phase, 'midnight');
  assert.equal(imperialYearEnd.getCalendarDate().year, 2);
  assert.equal(imperialYearEnd.getCalendarDate().season, 'spring');
  assert.equal(imperialYearEnd.getCalendarDate().dayOfSeason, 1);

  // Year boundary: cinder_standard_30d (120 days/year) and non-zero epochDay
  const standardYearEnd = new WorldClock({
    totalGameSeconds: 119 * SECONDS_PER_DAY + SECONDS_PER_DAY - 1,
    calendarId: 'cinder_standard_30d',
  });
  standardYearEnd.advanceBy(1, 'travel');
  const standardNewYearFrame = readFrame({
    worldId,
    authority: 'solo',
    clock: standardYearEnd,
    tick: 2,
    simMs: 0,
    round: 0,
    paused: false,
  });
  assert.equal(standardNewYearFrame.hour, 0);
  assert.equal(standardYearEnd.getCalendarDate().year, 2);
  assert.equal(standardYearEnd.getCalendarDate().season, 'spring');

  const epochYearEnd = new WorldClock({
    totalGameSeconds: SECONDS_PER_DAY - 1,
    epochDay: 27,
    calendarId: 'cinder_imperial',
  });
  epochYearEnd.advanceBy(1, 'exploration');
  const epochFrame = readFrame({
    worldId,
    authority: 'solo',
    clock: epochYearEnd,
    tick: 3,
    simMs: 0,
    round: 0,
    paused: false,
  });
  assert.equal(epochFrame.gameSec, SECONDS_PER_DAY);
  assert.equal(epochFrame.hour, 0);
  assert.equal(epochYearEnd.getCalendarDate().year, 2);
  assert.equal(epochYearEnd.getCalendarDate().season, 'spring');

  // Rejections
  assertRejected(
    readFrame({ worldId, authority: 'admin', clock, tick: 0, simMs: 0, round: 0, paused: false }),
    'invalid_authority'
  );
  assertRejected(
    readFrame({ worldId, authority: 'solo', clock, tick: -1, simMs: 0, round: 0, paused: false }),
    'invalid_tick'
  );
  assertRejected(
    readFrame({ worldId, authority: 'solo', clock, tick: 1.5, simMs: 0, round: 0, paused: false }),
    'invalid_tick'
  );
  assertRejected(
    readFrame({ worldId, authority: 'solo', clock, tick: 0, simMs: Number.NaN, round: 0, paused: false }),
    'invalid_sim_ms'
  );
  assertRejected(
    readFrame({ worldId, authority: 'solo', clock, tick: 0, simMs: -1, round: 0, paused: false }),
    'invalid_sim_ms'
  );
  assertRejected(
    readFrame({ worldId, authority: 'solo', clock, tick: 0, simMs: 0, round: -1, paused: false }),
    'invalid_round'
  );
  assertRejected(
    readFrame({ worldId, authority: 'solo', clock, tick: 0, simMs: 0, round: 0, paused: 'yes' }),
    'invalid_paused'
  );
  assertRejected(
    readFrame({ worldId, authority: 'solo', clock: {}, tick: 0, simMs: 0, round: 0, paused: false }),
    'invalid_clock'
  );
  const forgedPhaseClock = {
    getState: () => ({
      schemaVersion: 1,
      totalGameSeconds: 0,
      fractionalSecond: 0,
      epochDay: 0,
      calendarId: 'cinder_imperial',
      baseRate: 60,
      lastEventSequence: 0,
    }),
    getCalendarDate: () => ({ ...deriveCalendarDate(0), phase: 'noon' }),
    getTotalGameSeconds: () => 0,
  };
  assertRejected(
    readFrame({ worldId, authority: 'solo', clock: forgedPhaseClock, tick: 0, simMs: 0 }),
    'invalid_clock_state'
  );
  const mismatchedClock = {
    ...forgedPhaseClock,
    getCalendarDate: () => deriveCalendarDate(0),
    getTotalGameSeconds: () => 10,
  };
  assertRejected(
    readFrame({ worldId, authority: 'solo', clock: mismatchedClock, tick: 0, simMs: 0 }),
    'invalid_clock_state'
  );
});

test('entityRoll forks without advancing parent stream, handles huge ordinals, redaction, and invalid inputs', () => {
  const streams = createRegionRngStreams({
    worldSeed: 'TURN18-RNG-SEED',
    generatorVersion: 1,
    domainId: 0,
    floorId: 0,
    regionId: 'region_north',
  });
  const keyA = subjectKey({ worldId: 'world_a', kind: 'actor', id: 'actor_1' });
  const keyB = subjectKey({ worldId: 'world_b', kind: 'actor', id: 'actor_1' });

  const baseline = entityRoll(streams, 'ecology', keyA, 'forage', 0);
  assert.equal(typeof baseline, 'number');
  assert.ok(baseline >= 0 && baseline < 1);
  assert.equal(streams.ecology.drawCount, 0);

  // Advancing parent stream never alters entityRoll
  for (let i = 0; i < 1000; i += 1) {
    streams.ecology.nextFloat();
  }
  assert.equal(streams.ecology.drawCount, 1000);
  assert.equal(entityRoll(streams, 'ecology', keyA, 'forage', 0), baseline);
  assert.equal(streams.ecology.drawCount, 1000);

  // Distinct across worldId (same seed), stream, purpose, separator purpose, and ordinal
  const samples = new Set([
    baseline,
    entityRoll(streams, 'ecology', keyB, 'forage', 0),
    entityRoll(streams, 'population', keyA, 'forage', 0),
    entityRoll(streams, 'ecology', keyA, 'forage', 1),
    entityRoll(streams, 'ecology', keyA, 'forage:0', 1),
    entityRoll(streams, 'ecology', keyA, 'forage","0', 1),
    entityRoll(streams, 'ecology', keyA, 'forage', Number.MAX_SAFE_INTEGER),
  ]);
  assert.equal(samples.size, 7);
  for (const name of WORLD_RNG_STREAM_NAMES) {
    const r = entityRoll(streams, name, keyA, 'check', 0);
    assert.equal(typeof r, 'number');
    assert.ok(r >= 0 && r < 1);
  }

  // Host encounter secret isolates encounter stream only
  const secretStreams = createRegionRngStreams(
    { worldSeed: 'TURN18-RNG-SEED', regionId: 'region_north' },
    { hostEncounterSecret: 'secret-key-1' }
  );
  assert.equal(entityRoll(secretStreams, 'ecology', keyA, 'forage', 0), baseline);
  assert.notEqual(
    entityRoll(secretStreams, 'encounter', keyA, 'clue', 0),
    entityRoll(streams, 'encounter', keyA, 'clue', 0)
  );

  // Guest redacted encounter stream returns rejection without advancing drawCount
  const guestStreams = createRegionRngStreams(
    { worldSeed: 'TURN18-RNG-SEED', regionId: 'region_north' },
    { encounterVisibility: ENCOUNTER_VISIBILITY_MODES.GUEST_REDACTED }
  );
  assertRejected(entityRoll(guestStreams, 'encounter', keyA, 'clue', 0), 'redacted_stream');
  assert.equal(guestStreams.encounter.drawCount, 0);
  assert.equal(entityRoll(guestStreams, 'ecology', keyA, 'forage', 0), baseline);

  // Rejections
  assertRejected(entityRoll(null, 'ecology', keyA, 'p', 0), 'invalid_streams');
  assertRejected(entityRoll(streams, 'unknown_stream', keyA, 'p', 0), 'invalid_stream');
  assertRejected(entityRoll(streams, 'ecology', 'actor_1', 'p', 0), 'invalid_subject_key');
  assertRejected(entityRoll(streams, 'ecology', '["w", "actor", "a"]', 'p', 0), 'invalid_subject_key');
  assertRejected(entityRoll(streams, 'ecology', keyA, ' p', 0), 'invalid_purpose');
  assertRejected(entityRoll(streams, 'ecology', keyA, 'p', -1), 'invalid_ordinal');
  assertRejected(entityRoll(streams, 'ecology', keyA, 'p', 0.5), 'invalid_ordinal');
  assertRejected(entityRoll(streams, 'ecology', keyA, 'p', Number.NaN), 'invalid_ordinal');
  assertRejected(entityRoll(streams, 'ecology', keyA, 'p', Number.MAX_SAFE_INTEGER + 1), 'invalid_ordinal');
  assertRejected(entityRoll(streams, 'ecology', keyA, 'p', '0'), 'invalid_ordinal');

  const badStub = {
    forkEntityStream: () => ({ fork: () => ({ nextFloat: () => 1.0 }) }),
  };
  assertRejected(entityRoll(badStub, 'ecology', keyA, 'p', 0), 'invalid_roll_value');
});

test('worldFact deep-freezes pure payloads, integrates with QuestSignals, and rejects invalid or cross-world facts', () => {
  const worldA = createWorldId({ deterministicSeed: 'fact-world-a' });
  const worldB = createWorldId({ deterministicSeed: 'fact-world-b' });
  const actorId = createActorId({ deterministicSeed: 'fact-actor' });
  const passportId = createPassportId({ deterministicSeed: 'fact-passport' });
  const foodKey = subjectKey({ worldId: worldA, kind: 'item', id: 'inst_meal_1' });
  const actorKeyA = subjectKey({ worldId: worldA, kind: 'actor', id: actorId });
  const actorKeyB = subjectKey({ worldId: worldB, kind: 'actor', id: actorId });

  const sharedNested = { x: 1, tags: ['hot'] };
  const rawPayload = {
    temperature: 'warm',
    nested: { a: sharedNested, b: sharedNested },
    meta: { ok: false, reason: 'nested_user_flag' },
  };
  const fact = worldFact({
    eventId: 'meal/' + JSON.stringify([actorId, 'cmd_1', 0]),
    type: 'meal.consumed',
    actorId,
    sourceKey: foodKey,
    targetKey: actorKeyA,
    gameSec: 7200,
    payload: rawPayload,
  });

  assert.deepEqual(Object.keys(fact), [
    'eventId',
    'type',
    'actorId',
    'sourceKey',
    'targetKey',
    'gameSec',
    'payload',
  ]);
  assert.equal(Object.isFrozen(fact), true);
  assert.equal(Object.isFrozen(fact.payload), true);
  assert.equal(Object.isFrozen(fact.payload.nested.a), true);
  assert.equal(Object.isFrozen(fact.payload.nested.a.tags), true);
  assert.deepEqual(fact.payload.meta, { ok: false, reason: 'nested_user_flag' });

  sharedNested.x = 999;
  sharedNested.tags.push('mutated');
  assert.equal(fact.payload.nested.a.x, 1);
  assert.deepEqual(fact.payload.nested.a.tags, ['hot']);

  // Ownerless weather fact
  const weatherFact = worldFact({
    eventId: 'weather/1',
    type: 'weather.changed',
    actorId: null,
    sourceKey: null,
    targetKey: null,
    gameSec: 3600,
    payload: { weather: 'rain' },
  });
  assert.equal(weatherFact.actorId, null);
  assert.equal(weatherFact.sourceKey, null);
  assert.equal(weatherFact.targetKey, null);

  // QuestSignals integration (only matching actor converts with gameHour = gameSec / 3600)
  const compiled = compileQuestSignals(
    [
      {
        id: 'storm_catch',
        eventType: 'catch',
        hook: 'fished_during_storm',
        where: { weather: 'storm' },
        withinHours: 24,
      },
    ],
    ['fished_during_storm']
  );
  const catchFact = worldFact({
    eventId: 'catch/1',
    type: 'catch',
    actorId: passportId,
    sourceKey: subjectKey({ worldId: worldA, kind: 'site', id: 'dock_1' }),
    targetKey: subjectKey({ worldId: worldA, kind: 'actor', id: passportId }),
    gameSec: 9000,
    payload: { fishId: 'silver_carp' },
  });
  const signals = compiled.match(
    { ...catchFact, gameHour: catchFact.gameSec / 3600 },
    { actorId: passportId, weather: 'storm' }
  );
  assert.deepEqual(signals, [
    {
      eventId: 'catch/1',
      actorId: passportId,
      gameHour: 2.5,
      hook: 'fished_during_storm',
      withinHours: 24,
    },
  ]);
  assert.deepEqual(
    compiled.match(
      { ...catchFact, gameHour: catchFact.gameSec / 3600 },
      { actorId: 'other_actor', weather: 'storm' }
    ),
    []
  );
  assert.deepEqual(
    compiled.match(
      { ...weatherFact, gameHour: weatherFact.gameSec / 3600 },
      { actorId: passportId, weather: 'storm' }
    ),
    { ok: false, reason: 'invalid_event' }
  );

  // Rejections: cross-world, non-canonical keys, bad actorId/type/gameSec/payload
  const validBase = {
    eventId: 'evt_1',
    type: 'meal.consumed',
    actorId,
    sourceKey: foodKey,
    targetKey: actorKeyA,
    gameSec: 100,
    payload: { temperature: 'warm' },
  };
  assertRejected(worldFact({ ...validBase, targetKey: actorKeyB }), 'cross_world_identity');
  assertRejected(worldFact({ ...validBase, sourceKey: 'raw_food_id' }), 'invalid_source_key');
  assertRejected(
    worldFact({ ...validBase, targetKey: '["w", "actor", "a"]' }),
    'invalid_target_key'
  );
  assertRejected(worldFact({ ...validBase, actorId: actorKeyA }), 'invalid_actor_id');
  assertRejected(worldFact({ ...validBase, actorId: worldA }), 'invalid_actor_id');
  assertRejected(worldFact({ ...validBase, actorId: undefined }), 'invalid_actor_id');
  assertRejected(worldFact({ ...validBase, eventId: ' evt' }), 'invalid_event_id');
  assertRejected(worldFact({ ...validBase, type: 'bad type' }), 'invalid_fact_type');
  assertRejected(worldFact({ ...validBase, type: '.leading' }), 'invalid_fact_type');
  assertRejected(worldFact({ ...validBase, type: 'toString' }), 'invalid_fact_type');
  assertRejected(worldFact({ ...validBase, gameSec: -1 }), 'invalid_game_sec');
  assertRejected(worldFact({ ...validBase, gameSec: Number.POSITIVE_INFINITY }), 'invalid_game_sec');
  assertRejected(worldFact({ ...validBase, payload: undefined }), 'invalid_payload');
  assertRejected(worldFact({ ...validBase, payload: null }), 'invalid_payload');
  assertRejected(worldFact({ ...validBase, payload: [] }), 'invalid_payload');
  assertRejected(worldFact({ ...validBase, payload: { v: Number.NaN } }), 'non_finite_number');
  assertRejected(worldFact({ ...validBase, payload: { v: undefined } }), 'invalid_payload');
  assertRejected(worldFact({ ...validBase, payload: { v: () => 1 } }), 'invalid_payload');
  assertRejected(worldFact({ ...validBase, payload: { v: new Date() } }), 'invalid_payload');
  assertRejected(worldFact({ ...validBase, payload: { v: 1n } }), 'invalid_payload');
  assertRejected(
    worldFact({ ...validBase, payload: JSON.parse('{"__proto__":{"admin":true}}') }),
    'dangerous_property'
  );
  assertRejected(
    worldFact({ ...validBase, payload: { nested: { constructor: 1 } } }),
    'dangerous_property'
  );
  const sparsePayload = new Array(2);
  sparsePayload[0] = 1;
  assertRejected(worldFact({ ...validBase, payload: { list: sparsePayload } }), 'invalid_payload');

  const cyclic = {};
  cyclic.self = cyclic;
  assertRejected(worldFact({ ...validBase, payload: cyclic }), 'circular_payload');

  let deep = {};
  let cursor = deep;
  for (let i = 0; i < 40; i += 1) {
    cursor.next = {};
    cursor = cursor.next;
  }
  assertRejected(worldFact({ ...validBase, payload: deep }), 'payload_too_deep');

  let getterFired = false;
  const getterPayload = {};
  Object.defineProperty(getterPayload, 'temperature', {
    enumerable: true,
    get() {
      getterFired = true;
      return 'warm';
    },
  });
  assertRejected(worldFact({ ...validBase, payload: getterPayload }), 'accessor_property');
  assert.equal(getterFired, false);
});

test('ResidentScheduleAndLivelihoodService prioritizes canonical context, handles pause/midnight/year/legacy, and rejects cross-world', () => {
  const worldId = 'world_schedule_canon';
  const { millbrook, silverleaf } = makePopulationGraphs(worldId, 'TURN18-SCHED-SEED');
  const tailor = silverleaf.residents.find((r) => r.professionId === 'retired_tailor');
  assert.ok(tailor);

  // Legacy numeric hour boundaries including 21:30 and midnight wrap
  assert.equal(resolveTimeOfDayPhase(4.99), 'night_rest');
  assert.equal(resolveTimeOfDayPhase(5), 'dawn_prep');
  assert.equal(resolveTimeOfDayPhase(7.99), 'dawn_prep');
  assert.equal(resolveTimeOfDayPhase(8), 'day_labor');
  assert.equal(resolveTimeOfDayPhase(16.99), 'day_labor');
  assert.equal(resolveTimeOfDayPhase(17), 'dusk_tavern');
  assert.equal(resolveTimeOfDayPhase(21.49), 'dusk_tavern');
  assert.equal(resolveTimeOfDayPhase(21.5), 'night_rest');
  assert.equal(resolveTimeOfDayPhase(0), 'night_rest');
  assert.equal(resolveTimeOfDayPhase(24), 'night_rest');
  assert.equal(resolveTimeOfDayPhase(-1), 'night_rest');
  assert.equal(resolveTimeOfDayPhase(29), 'dawn_prep');

  // Canonical frame and clock accepted directly by resolveTimeOfDayPhase and computeResidentScheduleSlot
  const day1DuskClock = new WorldClock({ totalGameSeconds: 19 * SECONDS_PER_HOUR });
  const day2DuskClock = new WorldClock({ totalGameSeconds: SECONDS_PER_DAY + 19 * SECONDS_PER_HOUR });
  const day1Frame = readFrame({ worldId, authority: 'solo', clock: day1DuskClock, tick: 1, simMs: 0, round: 0, paused: false });
  const day2Frame = readFrame({ worldId, authority: 'solo', clock: day2DuskClock, tick: 2, simMs: 0, round: 0, paused: false });

  assert.equal(resolveTimeOfDayPhase(day1Frame), 'dusk_tavern');
  assert.equal(resolveTimeOfDayPhase(day1DuskClock), 'dusk_tavern');
  assert.equal(resolveTimeOfDayPhase(day1DuskClock.getCalendarDate()), 'dusk_tavern');

  // Retired tailor alternates late stitching on odd dayNumber (day 0 -> dayNumber 1, day 1 -> dayNumber 2)
  const slotDay1 = computeResidentScheduleSlot(tailor, day1Frame);
  const slotDay2 = computeResidentScheduleSlot(tailor, {
    frame: day2Frame,
    hourOfDay: 10,
    dayNumber: 1,
    seasonId: 'winter',
  });
  assert.equal(slotDay1.activityTag, 'lamplight_commission_stitching');
  assert.equal(slotDay2.activityTag, 'tavern_hearth_supper');
  assert.equal(slotDay2.seasonId, 'spring');

  // Companion clock supplies custom calendarId and epochDay for season derivation
  const customClock = new WorldClock({
    totalGameSeconds: 10 * SECONDS_PER_HOUR,
    epochDay: 20,
    calendarId: 'cinder_standard_30d',
  });
  const customFrame = readFrame({
    worldId,
    authority: 'solo',
    clock: customClock,
    tick: 1,
    simMs: 0,
    round: 0,
    paused: false,
  });
  const slotCustom = computeResidentScheduleSlot(tailor, {
    frame: customFrame,
    clock: customClock,
    seasonId: 'winter',
  });
  assert.equal(slotCustom.seasonId, 'spring');

  // Direct clock with winter season overrides stale legacy spring season in livelihood pressures
  const winterClock = new WorldClock({
    totalGameSeconds: 22 * SECONDS_PER_DAY + 10 * SECONDS_PER_HOUR,
    calendarId: 'cinder_imperial',
  });
  const livelihood = evaluateSettlementLivelihoodPressures(millbrook, {
    clock: winterClock,
    seasonId: 'spring',
  });
  assert.equal(livelihood.seasonId, 'winter');

  // Service pause no-op, cross-world rejection, and midnight + year boundary rollout
  const service = new ResidentScheduleAndLivelihoodService({ worldId });
  const preYearClock = new WorldClock({
    totalGameSeconds: 27 * SECONDS_PER_DAY + 23 * SECONDS_PER_HOUR + 59 * 60 + 59,
    calendarId: 'cinder_imperial',
  });
  const initialDelta = service.advanceClock({
    settlementGraphs: [millbrook],
    clock: preYearClock,
  });
  assert.equal(initialDelta.seasonId, 'winter');
  assert.equal(initialDelta.phaseId, 'night_rest');
  const revBeforePause = service.getRegionRevision(millbrook.regionId);
  assert.ok(revBeforePause > 0);

  // Paused frame produces zero changes even with shifted hour/season
  const pausedFrame = readFrame({
    worldId,
    authority: 'solo',
    clock: new WorldClock({ totalGameSeconds: 28 * SECONDS_PER_DAY + 10 * SECONDS_PER_HOUR }),
    tick: 9,
    simMs: 0,
    round: 0,
    paused: true,
  });
  const pausedDelta = service.advanceClock({
    settlementGraphs: [millbrook],
    frame: pausedFrame,
  });
  assert.equal(pausedDelta.changedCount, 0);
  assert.deepEqual(pausedDelta.regionDeltaPatches, []);
  assert.equal(service.getRegionRevision(millbrook.regionId), revBeforePause);

  // Paused computeResidentScheduleSlot still projects read-only state
  const pausedRead = computeResidentScheduleSlot(tailor, { frame: pausedFrame });
  assert.equal(pausedRead.phaseId, 'day_labor');

  // Cross-world frame rejected without mutating state
  const otherFrame = readFrame({
    worldId: 'world_other_realm',
    authority: 'solo',
    clock: preYearClock,
    tick: 10,
    simMs: 0,
    round: 0,
    paused: false,
  });
  assertRejected(
    service.advanceClock({ settlementGraphs: [millbrook], frame: otherFrame }),
    'cross_world_frame'
  );
  assert.equal(service.getRegionRevision(millbrook.regionId), revBeforePause);

  // Year boundary + midnight transition advances season from winter to spring
  preYearClock.advanceBy(1, 'exploration');
  const newYearDelta = service.advanceClock({
    settlementGraphs: [millbrook],
    clock: preYearClock,
  });
  assert.equal(newYearDelta.seasonId, 'spring');
  assert.equal(newYearDelta.phaseId, 'night_rest');
  assert.ok(newYearDelta.changedCount > 0);

  // Invalid canonical frames / getter inputs are rejected cleanly without invoking getters
  assertRejected(computeResidentScheduleSlot(tailor, { frame: null }), 'invalid_frame');
  assertRejected(
    computeResidentScheduleSlot(tailor, { frame: { ok: false, reason: 'invalid_clock' } }),
    'invalid_clock'
  );
  assertRejected(
    computeResidentScheduleSlot(tailor, { frame: { ...day1Frame, hour: 3 } }),
    'invalid_frame'
  );
  assertRejected(
    computeResidentScheduleSlot(tailor, { frame: { ...day1Frame, phase: 'noon' } }),
    'invalid_frame'
  );
  assertRejected(computeResidentScheduleSlot(tailor, { clock: {} }), 'invalid_clock');
  let frameGetterCalled = false;
  const getterParams = { settlementGraphs: [millbrook] };
  Object.defineProperty(getterParams, 'frame', {
    enumerable: true,
    get() {
      frameGetterCalled = true;
      return day1Frame;
    },
  });
  assertRejected(service.advanceClock(getterParams), 'invalid_frame');
  assert.equal(frameGetterCalled, false);

  // Legacy advanceClock preserves explicit dayNumber/seasonId even when gameSeconds is day 0
  const legacyService = new ResidentScheduleAndLivelihoodService({ worldId });
  const legacyDelta = legacyService.advanceClock({
    settlementGraphs: [millbrook],
    gameSeconds: 11 * SECONDS_PER_HOUR,
    hourOfDay: 11,
    dayNumber: 2,
    seasonId: 'summer',
    weatherByRegion: { [millbrook.regionId]: 'drought' },
  });
  assert.equal(legacyDelta.seasonId, 'summer');
  assert.equal(legacyDelta.phaseId, 'day_labor');
  const miller = millbrook.residents.find((r) => r.professionId === 'miller');
  assert.equal(legacyService.getResidentSchedule(miller.actorId).activityTag, 'drought_sluice_rationing');
});
