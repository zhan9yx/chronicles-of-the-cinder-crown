/**
 * @file tests/wp/WP-02-03/world-clock-and-weather.test.js
 * Comprehensive unit & integration verification for WP-02-03 (WorldClock, PauseReasonStack,
 * CalendarRules, TimeEventScheduler, RestAndTravelResolver, WorldTimeAdapters, and
 * AtmosphereAndWeather3D read-only WorldClock binding).
 *
 * Covers all 8 acceptance criteria in Blueprint Section 3.2.6 plus contract & hygiene gates.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  validateWorldClockState,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { CLOCK_FIXTURES } from '../../fixtures/world-fixtures.js';

import {
  SECONDS_PER_MINUTE,
  SECONDS_PER_HOUR,
  SECONDS_PER_DAY,
  DEFAULT_BASE_RATE,
  COMBAT_ROUND_SECONDS,
  SHORT_REST_SECONDS,
  LONG_REST_SECONDS,
  CANONICAL_SEASONS,
  CANONICAL_DAY_PHASES,
  deriveCalendarDate,
  deriveHourOfDayFloat,
  countCrossedMinutes,
  countCrossedHours,
  countCrossedDays,
  countCrossedDailyThreshold,
  enumerateCrossedPhaseBoundaries,
  PauseReasonStack,
  RestAndTravelResolver,
  RealClock,
  PresentationClock,
  SimulationClock,
  WorldClock,
  createClockDomains,
  createReadonlyWorldClockView,
  createReadonlyCalendarProxy,
  resolveAuthoritativeHourOfDay,
  evaluateShopBusinessStatus,
  evaluateNpcScheduleSlot,
  createTimeDrivenWorldHarness,
  serializeWorldClockForSave,
  migrateOrExtractWorldClockState,
} from '../../../src/time/index.js';

import * as AtmoModule from '../../../src/engine/AtmosphereAndWeather3D.js';
import { AtmosphereAndWeather3D } from '../../../src/engine/AtmosphereAndWeather3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('1. Criterion 1 & Contract Conformance: 60s real exploration advances 3,600 game seconds and passes validateWorldClockState', () => {
  const clock = new WorldClock(CLOCK_FIXTURES.launchDawn);
  assert.equal(clock.getState().baseRate, DEFAULT_BASE_RATE);
  assert.equal(DEFAULT_BASE_RATE, 60);

  const initialValidation = validateWorldClockState(clock.getState());
  assert.equal(initialValidation.ok, true, JSON.stringify(initialValidation.errors));

  const startSec = clock.getTotalGameSeconds();
  assert.equal(startSec, 8 * SECONDS_PER_HOUR);

  // 60 real seconds of exploration -> strictly +3,600 game seconds (08:00 -> 09:00)
  for (let i = 0; i < 60; i += 1) {
    clock.tick(1.0);
  }
  assert.equal(clock.getTotalGameSeconds() - startSec, 3600);
  assert.equal(clock.getState().fractionalSecond, 0);

  const dateAfter1Hour = clock.getCalendarDate();
  assert.equal(dateAfter1Hour.hour, 9);
  assert.equal(dateAfter1Hour.minute, 0);
  assert.equal(dateAfter1Hour.second, 0);
  assert.equal(dateAfter1Hour.phase, 'morning');

  // Remaining 23 real minutes (1,380 real seconds) completes a 24-real-minute game day (86,400s)
  clock.tick(23 * 60);
  assert.equal(clock.getTotalGameSeconds() - startSec, SECONDS_PER_DAY);
  assert.equal(clock.getCalendarDate().day, 1);
  assert.equal(clock.getCalendarDate().hour, 8);

  const finalState = clock.getState();
  assert.equal(validateWorldClockState(finalState).ok, true);
  assert.equal(validateTextHygiene(finalState).ok, true);
});

test('2. CalendarRules: covers all 8 DayPhases, 4 Seasons, and exact boundary counters', () => {
  const observedPhases = new Set();
  const sampleHours = [0, 2, 5, 6, 8, 12, 14, 16.5, 19, 22];
  for (const h of sampleHours) {
    const d = deriveCalendarDate(Math.floor(h * SECONDS_PER_HOUR), 0);
    observedPhases.add(d.phase);
  }
  for (const expectedPhase of CANONICAL_DAY_PHASES) {
    assert.equal(
      observedPhases.has(expectedPhase),
      true,
      `Expected DayPhase "${expectedPhase}" to be reachable`
    );
  }

  // 7 days per season in default cinder_imperial calendar -> 28 days per year across 4 seasons
  const observedSeasons = [];
  for (let s = 0; s < 4; s += 1) {
    const d = deriveCalendarDate(s * 7 * SECONDS_PER_DAY, 0);
    observedSeasons.push(d.season);
    assert.equal(d.dayOfSeason, 1);
    assert.equal(d.year, 1);
  }
  assert.deepEqual(observedSeasons, [...CANONICAL_SEASONS]);
  assert.equal(deriveCalendarDate(28 * SECONDS_PER_DAY, 0).year, 2);

  assert.equal(countCrossedMinutes(0, 59), 0);
  assert.equal(countCrossedMinutes(59, 60), 1);
  assert.equal(countCrossedHours(3599, 3600), 1);
  assert.equal(countCrossedDays(10 * 3600, 18 * 3600), 0);
  assert.equal(countCrossedDays(22 * 3600, 30 * 3600), 1);
  assert.equal(countCrossedDays(10 * 3600, 82 * 3600), 3);
});

test('3. Criterion 2: 30 / 60 / 90 / 120 / 144 / 240 FPS replay produces identical world time', () => {
  const fpsRates = [30, 60, 90, 120, 144, 240];
  const realDurationSec = 60;

  for (const fps of fpsRates) {
    const clock = new WorldClock({ totalGameSeconds: 28800, baseRate: 60 });
    const totalFrames = realDurationSec * fps;
    const dt = 1 / fps;

    for (let f = 0; f < totalFrames; f += 1) {
      clock.tick(dt);
    }

    assert.equal(
      clock.getTotalGameSeconds(),
      28800 + 3600,
      `FPS=${fps} must advance strictly 3,600 game seconds over 60 real seconds`
    );
    assert.equal(clock.getState().fractionalSecond, 0);
    assert.equal(validateWorldClockState(clock.getState()).ok, true);
  }
});

test('4. Criterion 3 & Four-Domain Clocks: 30-minute title/creator dwell does not pollute WorldClock', () => {
  // Title / Character Creation stage: RealClock & PresentationClock run for 30 minutes (1,800s)
  // before campaign WorldSession instantiates WorldClock (or while loading pause is held).
  const realClock = new RealClock();
  const titlePresentationClock = new PresentationClock();

  for (let i = 0; i < 1800 * 60; i += 1) {
    realClock.tick(1 / 60);
    titlePresentationClock.tick(1 / 60, false);
  }
  assert.ok(Math.abs(realClock.elapsedSeconds - 1800) < 1e-6);
  assert.ok(Math.abs(titlePresentationClock.elapsedSeconds - 1800) < 1e-6);

  // Entering campaign creates authoritative WorldClock at preset launchDawn (08:00 = 28,800s)
  const domains = createClockDomains(CLOCK_FIXTURES.launchDawn);
  assert.equal(domains.world.getTotalGameSeconds(), 28800);
  assert.equal(domains.world.getCalendarDate().hour, 8);

  // Acquiring modal pause stops SimulationClock and WorldClock while RealClock and PresentationClock run
  const modalTok = domains.world.acquirePause('modal', 'character_sheet');
  const stepWhilePaused = domains.tickAll(1.0);
  assert.equal(stepWhilePaused.paused, true);
  assert.equal(stepWhilePaused.realDt, 1.0);
  assert.equal(stepWhilePaused.presentationDt, 1.0);
  assert.equal(stepWhilePaused.simulationDt, 0);
  assert.equal(stepWhilePaused.worldInterval, null);
  assert.equal(domains.world.getTotalGameSeconds(), 28800);

  modalTok.release();
  const stepUnpaused = domains.tickAll(1.0);
  assert.equal(stepUnpaused.paused, false);
  assert.equal(stepUnpaused.simulationDt, 1.0);
  assert.equal(stepUnpaused.worldInterval?.elapsedSec, 60);
  assert.equal(domains.world.getTotalGameSeconds(), 28860);
  domains.dispose();
});

test('5. Criterion 4: Nested 3-layer modal PauseReasonStack (dialogue -> inventory -> settings) under all 6 close permutations & idempotent release', () => {
  const permutations = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];

  for (const order of permutations) {
    const clock = new WorldClock({ totalGameSeconds: 36000, fractionalSecond: 0.25 });
    const tokens = [
      clock.acquirePause('dialogue', 'npc_warden_helen'),
      clock.acquirePause('modal', 'inventory'),
      clock.acquirePause('modal', 'settings'),
    ];

    assert.equal(clock.isPaused(), true);
    assert.equal(clock.getActivePauseReasons().length, 3);

    // Close first layer in permutation + spam duplicate release() calls
    tokens[order[0]].release();
    tokens[order[0]].release();
    assert.equal(tokens[order[0]].released, true);
    assert.equal(clock.releasePause(tokens[order[0]]), false);
    assert.equal(clock.isPaused(), true);
    assert.equal(clock.tick(5.0), null);
    assert.equal(clock.getTotalGameSeconds(), 36000);
    assert.equal(clock.getState().fractionalSecond, 0.25);

    // Close second layer in permutation + spam duplicate release() calls
    tokens[order[1]].release();
    tokens[order[1]].release();
    assert.equal(clock.isPaused(), true);
    assert.equal(clock.tick(10.0), null);
    assert.equal(clock.getTotalGameSeconds(), 36000);
    assert.equal(clock.getState().fractionalSecond, 0.25);

    // Close final remaining token -> world resumes
    tokens[order[2]].release();
    assert.equal(clock.isPaused(), false);
    assert.equal(clock.getActivePauseReasons().length, 0);

    const resumed = clock.tick(1.0);
    assert.notEqual(resumed, null);
    assert.equal(clock.getTotalGameSeconds(), 36060);
  }

  // Owner bulk release must never release independent manual_pause or window_blur tokens
  const stack = new PauseReasonStack();
  const manual = stack.acquire('manual_pause', 'player_hotkey');
  stack.acquire('modal', 'hud_session');
  stack.acquire('dialogue', 'hud_session');
  assert.equal(stack.releaseAllForOwner('hud_session'), 2);
  assert.equal(stack.isPaused(), true);
  assert.deepEqual(stack.getActivePauseReasons(), ['manual_pause']);
  manual.release();
  assert.equal(stack.isPaused(), false);
});

test('6. Criterion 5 & Transactional Rollback: 100 Long Rests advance strictly 28,800s each with zero 1.3333-day drift, mid-rest 3h ambush truncates cleanly, and subscriber errors roll back atomically', () => {
  // 6A. 10:00 -> 18:00 crosses 0 days; 22:00 -> 06:00 crosses 1 day (Day 14 -> Day 15, NOT 15.333333!)
  const dayRestClock = new WorldClock({ epochDay: 14, totalGameSeconds: 10 * SECONDS_PER_HOUR });
  const dayResolver = new RestAndTravelResolver(dayRestClock);
  const resDaytime = dayResolver.longRest({ actorIds: ['hero_01'] });
  assert.equal(resDaytime.completed, true);
  assert.equal(resDaytime.committedElapsedSec, LONG_REST_SECONDS);
  assert.equal(resDaytime.crossedDays, 0);
  assert.equal(dayRestClock.getCalendarDate().day, 14);
  assert.equal(dayRestClock.getCalendarDate().hour, 18);

  const nightRestClock = new WorldClock({ epochDay: 14, totalGameSeconds: 22 * SECONDS_PER_HOUR });
  const nightResolver = new RestAndTravelResolver(nightRestClock);
  const resOvernight = nightResolver.longRest({ actorIds: ['hero_01'] });
  assert.equal(resOvernight.completed, true);
  assert.equal(resOvernight.committedElapsedSec, 28800);
  assert.equal(resOvernight.crossedDays, 1);
  assert.equal(nightRestClock.getCalendarDate().day, 15);
  assert.equal(nightRestClock.getCalendarDate().hour, 6);

  // 6B. 100 consecutive Long Rests: strictly 100 * 28,800 = 2,880,000 game seconds (33d 8h, NOT 133.33d)
  const hundredClock = new WorldClock({ epochDay: 14, totalGameSeconds: 0 });
  const hundredResolver = new RestAndTravelResolver(hundredClock);
  let totalDayRolloverCount = 0;
  hundredClock.subscribe({
    onDayRollover(evt) {
      totalDayRolloverCount += evt.crossedDays;
    },
  });

  for (let i = 0; i < 100; i += 1) {
    const r = hundredResolver.longRest();
    assert.equal(r.committedElapsedSec, 28800);
  }
  assert.equal(hundredClock.getTotalGameSeconds(), 100 * 28800);
  assert.equal(totalDayRolloverCount, Math.floor((100 * 28800) / SECONDS_PER_DAY)); // 33 days
  assert.equal(hundredClock.getCalendarDate().day, 14 + 33);
  assert.equal(hundredClock.getCalendarDate().hour, 8);

  // 6C. Short rest (+3,600s) and Turn-based combat round (+6s per full round while frozen)
  const shortRes = hundredResolver.shortRest();
  assert.equal(shortRes.committedElapsedSec, SHORT_REST_SECONDS);
  const combatFreeze = hundredClock.acquirePause('combat_freeze', 'combat_encounter');
  assert.equal(hundredClock.tick(10.0), null);
  const combatInterval = hundredResolver.advanceCombatRound(1);
  assert.equal(combatInterval.elapsedSec, COMBAT_ROUND_SECONDS);
  assert.equal(combatInterval.reason, 'combat');
  combatFreeze.release();

  // 6D. Mid-rest scheduled ambush at hour 3 (10,800s) commits ONLY 10,800s
  const ambushClock = new WorldClock({ epochDay: 0, totalGameSeconds: 20 * SECONDS_PER_HOUR });
  const ambushResolver = new RestAndTravelResolver(ambushClock);
  ambushResolver.scheduleInterrupt({
    id: 'night_goblin_raid',
    kind: 'ambush',
    offsetSec: 3 * SECONDS_PER_HOUR,
    payload: { encounterId: 'enc_tier0_gorge_goblin_scouts' },
  });

  const interruptedRest = ambushResolver.longRest({ actorIds: ['hero_01'] });
  assert.equal(interruptedRest.completed, false);
  assert.equal(interruptedRest.interrupted, true);
  assert.equal(interruptedRest.committedElapsedSec, 3 * SECONDS_PER_HOUR);
  assert.equal(interruptedRest.remainingSec, 5 * SECONDS_PER_HOUR);
  assert.equal(interruptedRest.longRestBenefitsGranted, false);
  assert.equal(interruptedRest.interrupt?.id, 'night_goblin_raid');
  assert.equal(ambushClock.getTotalGameSeconds(), 23 * SECONDS_PER_HOUR);
  assert.equal(ambushClock.getCalendarDate().hour, 23);

  // 6E. Transactional rollback when a subscriber throws mid-settlement
  const txClock = new WorldClock({
    totalGameSeconds: 36000,
    fractionalSecond: 0.5,
    lastEventSequence: 7,
  });
  let shouldThrow = true;
  txClock.subscribe({
    onHourChange() {
      if (shouldThrow) {
        throw new Error('SIMULATED_SUBSCRIBER_FAILURE');
      }
    },
  });

  assert.throws(() => txClock.advanceBy(3600, 'exploration'), /SIMULATED_SUBSCRIBER_FAILURE/);
  assert.equal(txClock.getTotalGameSeconds(), 36000);
  assert.equal(txClock.getState().fractionalSecond, 0.5);
  assert.equal(txClock.getState().lastEventSequence, 7);

  assert.throws(() => txClock.tick(60), /SIMULATED_SUBSCRIBER_FAILURE/);
  assert.equal(txClock.getTotalGameSeconds(), 36000);
  assert.equal(txClock.getState().fractionalSecond, 0.5);
  assert.equal(txClock.getState().lastEventSequence, 7);

  shouldThrow = false;
  const okInterval = txClock.advanceBy(3600, 'exploration');
  assert.equal(okInterval.sequence, 8);
  assert.equal(txClock.getTotalGameSeconds(), 39600);
});

test('7. Criterion 6: AtmosphereAndWeather3D read-only WorldClock binding, zero calendar mutation on advanceHours, and read-only hourOfDay alignment', () => {
  // Verify critical public exports remain intact
  assert.equal(typeof AtmosphereAndWeather3D, 'function');
  assert.ok(Array.isArray(AtmoModule.WEATHER_KINDS));
  assert.ok(Array.isArray(AtmoModule.TIME_OF_DAY_PRESETS));
  assert.equal(typeof AtmoModule.SeasonAndWeatherCalendar, 'function');

  // Unbound mode still exposes strictly read-only hourOfDay matching timeOfDayHours
  const unboundWeather = new AtmosphereAndWeather3D(null, { isSoftwareRenderer: true });
  unboundWeather.setTimeOfDay(14.25, true);
  const unboundState = unboundWeather.getState();
  assert.equal(unboundState.timeOfDayHours, 14.25);
  assert.equal(unboundState.hourOfDay, 14.25);
  assert.throws(() => {
    unboundState.hourOfDay = 3.0;
  }, TypeError);

  // Bound mode: AtmosphereAndWeather3D consumes ReadonlyWorldClock strictly read-only
  const clock = new WorldClock({
    epochDay: 14, // Autumn Day 1 in 7-day-per-season cinder_imperial calendar
    totalGameSeconds: 10 * SECONDS_PER_HOUR + 30 * SECONDS_PER_MINUTE,
    calendarId: 'cinder_imperial',
  });
  const weather = new AtmosphereAndWeather3D(null, { isSoftwareRenderer: true });
  const internalCalDaysBefore = weather._internalCalendar.totalDaysElapsed;

  weather.bindWorldClock(createReadonlyWorldClockView(clock));
  assert.equal(weather.isWorldClockBound(), true);

  // Verify NPC, HUD, Shop, and Weather all read identical authoritative time & season
  const wState1 = weather.getState();
  const hudHour = resolveAuthoritativeHourOfDay({ worldClock: clock, weatherState: wState1 });
  const shopStatus = evaluateShopBusinessStatus(clock, { openHour: 8, closeHour: 20 });
  const npcSlot = evaluateNpcScheduleSlot(clock, [
    { slotId: 'morning_shift', startHour: 8, endHour: 12, activity: 'forge' },
  ]);

  assert.equal(wState1.timeOfDayHours, 10.5);
  assert.equal(wState1.hourOfDay, 10.5);
  assert.equal(hudHour, 10.5);
  assert.equal(wState1.day, 14);
  assert.equal(wState1.season, 'autumn');
  assert.equal(weather.getSeason(), 'autumn');
  assert.equal(shopStatus.isOpen, true);
  assert.equal(npcSlot.slotId, 'morning_shift');

  // Calling legacy mutators on weather or weather.calendar MUST NOT advance time or mutate calendar days!
  weather.advanceHours(8);
  weather.advanceDays(1);
  weather.setTimeOfDay('starlit_night', true);
  weather.setSeason('winter');
  weather.calendar.advanceDays(5);

  assert.equal(weather._internalCalendar.totalDaysElapsed, internalCalDaysBefore);
  assert.equal(weather.getState().day, 14);
  assert.equal(weather.getState().hourOfDay, 10.5);
  assert.equal(weather.getSeason(), 'autumn');
  assert.throws(() => {
    weather.calendar.day = 99;
  }, TypeError);

  // Advancing WorldClock via RestAndTravelResolver updates weather hour & season automatically
  const resolver = new RestAndTravelResolver(clock);
  resolver.longRest(); // 10:30 -> 18:30 (same day 14, 0 day rollover!)
  weather.update(1 / 60);
  const wStateAfterRest = weather.getState();
  assert.equal(wStateAfterRest.day, 14);
  assert.equal(wStateAfterRest.hourOfDay, 18.5);
  assert.equal(wStateAfterRest.phase, 'dusk');
  assert.equal(weather._internalCalendar.totalDaysElapsed, internalCalDaysBefore);

  // Advancing WorldClock 7 days transitions season from autumn -> winter
  resolver.travel(7 * SECONDS_PER_DAY);
  weather.update(1 / 60);
  assert.equal(clock.getCalendarDate().season, 'winter');
  assert.equal(weather.getSeason(), 'winter');
  assert.equal(weather.getState().season, 'winter');
  assert.equal(weather.calendar.currentSeason, 'winter');
  assert.equal(weather._internalCalendar.totalDaysElapsed, internalCalDaysBefore);

  weather.dispose();
  unboundWeather.dispose();
});

test('8. Criterion 7: Batch rest/travel settlement vs minute-by-minute simulation yields 100% identical economy, farmland, NPC, shop, and phase results', () => {
  const initialConfig = {
    epochDay: 6, // Last day of Spring -> crosses into Summer during 56h simulation!
    totalGameSeconds: 6 * SECONDS_PER_HOUR,
    calendarId: 'cinder_imperial',
  };
  const totalSimSeconds = 56 * SECONDS_PER_HOUR; // 2 days + 8 hours = 201,600s (3,360 minutes)

  // Path A: Minute-by-minute incremental simulation (3,360 steps of 60s)
  const minuteClock = new WorldClock(initialConfig);
  const minuteHarness = createTimeDrivenWorldHarness(minuteClock);
  const minutePhases = [];
  minuteClock.subscribe({
    onDayPhaseChange(evt) {
      minutePhases.push(`${evt.previousPhase}->${evt.nextPhase}@${evt.date.day}:${evt.date.hour}`);
    },
  });

  for (let m = 0; m < totalSimSeconds / 60; m += 1) {
    minuteClock.advanceBy(60, 'exploration');
  }

  // Path B: Mixed coarse batch RestAndTravelResolver intervals summing to the exact same 56 hours
  const batchClock = new WorldClock(initialConfig);
  const batchHarness = createTimeDrivenWorldHarness(batchClock);
  const batchResolver = new RestAndTravelResolver(batchClock);
  const batchPhases = [];
  batchClock.subscribe({
    onDayPhaseChange(evt) {
      batchPhases.push(`${evt.previousPhase}->${evt.nextPhase}@${evt.date.day}:${evt.date.hour}`);
    },
  });

  batchResolver.travel(14 * SECONDS_PER_HOUR);
  batchResolver.longRest(); // +8h
  batchResolver.shortRest(); // +1h
  batchResolver.travel(25 * SECONDS_PER_HOUR);
  batchResolver.longRest(); // +8h (14 + 8 + 1 + 25 + 8 = 56h)

  assert.deepEqual(batchHarness.getSnapshot(), minuteHarness.getSnapshot());
  assert.deepEqual(batchPhases, minutePhases);

  minuteHarness.dispose();
  batchHarness.dispose();
});

test('9. Criterion 8 & Source Hygiene: Save/Restore round-trip preserves date, season, shop status, and settlement schedule while stripping stale pause tokens, and all files pass validateTextHygiene', () => {
  const sourceClock = new WorldClock({
    epochDay: 13,
    totalGameSeconds: 19 * SECONDS_PER_HOUR + 45 * SECONDS_PER_MINUTE + 12,
    fractionalSecond: 0.375,
    calendarId: 'cinder_imperial',
    baseRate: 60,
    lastEventSequence: 42,
  });
  const sourceHarness = createTimeDrivenWorldHarness(sourceClock);
  sourceClock.advanceBy(6 * SECONDS_PER_HOUR, 'travel'); // Crosses midnight into Day 14 (Autumn Day 1) 01:45:12

  // Acquire active modal & manual pauses before saving; they must NEVER leak into serialized save state
  sourceClock.acquirePause('modal', 'save_menu');
  sourceClock.acquirePause('manual_pause', 'hotkey');
  assert.equal(sourceClock.isPaused(), true);

  const savedClockJson = JSON.stringify(serializeWorldClockForSave(sourceClock));
  assert.equal(savedClockJson.includes('save_menu'), false);
  assert.equal(savedClockJson.includes('manual_pause'), false);
  const savedDomainState = sourceHarness.serialize();
  const expectedSnapshot = sourceHarness.getSnapshot();

  // Restore into a fresh session clock that currently has a stale dialogue pause token
  const restoredClock = new WorldClock();
  restoredClock.acquirePause('dialogue', 'stale_previous_session');
  const restoredWeather = new AtmosphereAndWeather3D(null, { isSoftwareRenderer: true });
  restoredWeather.bindWorldClock(restoredClock);
  const restoredHarness = createTimeDrivenWorldHarness(restoredClock);

  const parsedClockState = migrateOrExtractWorldClockState(JSON.parse(savedClockJson));
  restoredClock.restoreState(parsedClockState);
  restoredHarness.restore(savedDomainState);

  // Stale pause tokens cleared upon restoreState
  assert.equal(restoredClock.isPaused(), false);
  assert.deepEqual(restoredClock.getActivePauseReasons(), []);

  // Date, season, shop open state, next settlement time, and bound weather state match 100%
  assert.deepEqual(restoredClock.getState(), sourceClock.getState());
  assert.deepEqual(restoredClock.getCalendarDate(), sourceClock.getCalendarDate());
  assert.deepEqual(restoredHarness.getSnapshot(), expectedSnapshot);
  assert.equal(restoredWeather.getSeason(), sourceClock.getCalendarDate().season);
  assert.equal(restoredWeather.getState().day, sourceClock.getCalendarDate().day);
  assert.equal(
    restoredWeather.getState().hourOfDay,
    Number(sourceClock.getHourOfDayFloat().toFixed(3))
  );

  // Source text hygiene scan across every WP-02-03 file
  const ownedFiles = [
    'src/time/CalendarRules.js',
    'src/time/PauseReasonStack.js',
    'src/time/TimeEventScheduler.js',
    'src/time/RestAndTravelResolver.js',
    'src/time/WorldClock.js',
    'src/time/WorldTimeAdapters.js',
    'src/time/index.js',
    'src/engine/AtmosphereAndWeather3D.js',
    'tests/wp/WP-02-03/world-clock-and-weather.test.js',
  ];
  for (const rel of ownedFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `Hygiene failure in ${rel}: ${JSON.stringify(hygiene.errors)}`);
  }

  sourceHarness.dispose();
  restoredHarness.dispose();
  restoredWeather.dispose();
});

test('10. Pre-captured shared calendar reference lock, full Time.d.ts surface parity, export preservation, and handoff hygiene', () => {
  // Simulate main.js:770 pattern where seasonWeather3d.calendar aliases weather3d.calendar BEFORE bindWorldClock()
  const weather = new AtmosphereAndWeather3D(null, { isSoftwareRenderer: true });
  const preCapturedSharedCalendar = weather.calendar;
  const initialTotalDays = preCapturedSharedCalendar.totalDaysElapsed;

  const clock = new WorldClock({
    epochDay: 14,
    totalGameSeconds: 22 * SECONDS_PER_HOUR,
    calendarId: 'cinder_imperial',
  });
  weather.bindWorldClock(clock.asReadonly());

  // Even calling advanceDays / setSeason on the pre-captured calendar reference must NOT mutate totalDaysElapsed!
  preCapturedSharedCalendar.advanceDays(1);
  preCapturedSharedCalendar.setSeason('spring');
  preCapturedSharedCalendar.cycleSeason();
  assert.equal(preCapturedSharedCalendar.totalDaysElapsed, initialTotalDays);
  assert.equal(preCapturedSharedCalendar.day, 14);
  assert.equal(preCapturedSharedCalendar.hourOfDay, 22);

  // Verify full WorldClock & ReadonlyWorldClock method surface from src/contracts/Time.d.ts
  const readonlyMethods = [
    'getState',
    'getCalendarDate',
    'getTotalGameSeconds',
    'isPaused',
    'getActivePauseReasons',
    'subscribe',
  ];
  const mutableMethods = [
    ...readonlyMethods,
    'tick',
    'advanceBy',
    'setBaseRate',
    'acquirePause',
    'releasePause',
    'releaseAllPausesForOwner',
    'restoreState',
    'dispose',
  ];
  for (const fnName of mutableMethods) {
    assert.equal(typeof clock[fnName], 'function', `WorldClock.${fnName} must be a function`);
  }
  const roView = clock.asReadonly();
  for (const fnName of readonlyMethods) {
    assert.equal(typeof roView[fnName], 'function', `ReadonlyWorldClock.${fnName} must be a function`);
  }
  assert.equal('tick' in roView, false);
  assert.equal('advanceBy' in roView, false);

  // Verify handoff doc passes validateTextHygiene (0 emojis, 0 spaced middle-dots)
  const handoffText = fs.readFileSync(
    path.join(REPO_ROOT, 'docs/engineering/handoffs/WP-02-03.md'),
    'utf8'
  );
  const handoffHygiene = validateTextHygiene(handoffText, 'docs/engineering/handoffs/WP-02-03.md');
  assert.equal(handoffHygiene.ok, true, JSON.stringify(handoffHygiene.errors));

  weather.dispose();
  clock.dispose();
});
