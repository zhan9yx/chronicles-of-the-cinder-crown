/**
 * @file src/time/WorldTimeAdapters.js
 * Read-only bridges, legacy calendar protection proxies, save/restore adapters, and
 * associative interval settlement calculators ensuring NPCs, HUD, weather, shops,
 * farmland, leases, caravans, and ore veins all read a single authoritative time source.
 */

import { validateWorldClockState, validateTextHygiene } from '../contracts/validators.js';
import {
  SECONDS_PER_HOUR,
  SECONDS_PER_DAY,
  DEFAULT_BASE_RATE,
  DEFAULT_CALENDAR_ID,
  CANONICAL_SEASONS,
  resolveCalendarProfile,
  deriveCalendarDate,
  deriveHourOfDayFloat,
  deriveSeasonalBlendWeights,
  countCrossedDailyThreshold,
  countCrossedPeriodicInterval,
} from './CalendarRules.js';

const BLOCKED_CALENDAR_MUTATION_METHODS = new Set([
  'advanceDays',
  'setSeason',
  'cycleSeason',
  'setHourOfDay',
  'advanceHours',
]);

const READONLY_CALENDAR_FIELDS = new Set([
  'day',
  'dayOfSeason',
  'dayOfYear',
  'year',
  'season',
  'currentSeason',
  'seasonIndex',
  'hour',
  'minute',
  'second',
  'secondOfDay',
  'hourOfDay',
  'timeOfDayHours',
  'phase',
  'totalDaysElapsed',
  'daysPerSeason',
  'daysPerYear',
]);

/**
 * Validates that an object conforms to the ReadonlyWorldClock surface.
 */
export function assertReadonlyWorldClock(clock, label = 'ReadonlyWorldClock') {
  if (
    !clock ||
    typeof clock !== 'object' ||
    typeof clock.getCalendarDate !== 'function' ||
    typeof clock.getTotalGameSeconds !== 'function' ||
    typeof clock.getState !== 'function'
  ) {
    throw new TypeError(
      `${label} must provide getState(), getCalendarDate(), and getTotalGameSeconds()`
    );
  }
}

/**
 * Creates a strict ReadonlyWorldClock view stripping all mutating WorldClock methods.
 */
export function createReadonlyWorldClockView(clock) {
  assertReadonlyWorldClock(clock);
  if (typeof clock.asReadonly === 'function') {
    return clock.asReadonly();
  }
  return Object.freeze({
    getState: () => clock.getState(),
    getCalendarDate: () => clock.getCalendarDate(),
    getTotalGameSeconds: () => clock.getTotalGameSeconds(),
    isPaused: () => (typeof clock.isPaused === 'function' ? clock.isPaused() : false),
    getActivePauseReasons: () =>
      typeof clock.getActivePauseReasons === 'function' ? clock.getActivePauseReasons() : Object.freeze([]),
    subscribe: (handlers) =>
      typeof clock.subscribe === 'function' ? clock.subscribe(handlers) : () => {},
  });
}

/**
 * Projects full calendar & hour fields from a ReadonlyWorldClock.
 */
export function projectCalendarViewFromClock(readonlyClock) {
  assertReadonlyWorldClock(readonlyClock);
  const state = readonlyClock.getState();
  const date = readonlyClock.getCalendarDate();
  const profile = resolveCalendarProfile(state.calendarId);
  const daysPerSeason = profile.daysPerSeason;
  const daysPerYear = daysPerSeason * CANONICAL_SEASONS.length;
  const seasonIndex = Math.max(0, CANONICAL_SEASONS.indexOf(date.season));
  const dayOfYear = seasonIndex * daysPerSeason + date.dayOfSeason;
  const hourFloat = deriveHourOfDayFloat(state.totalGameSeconds, state.fractionalSecond);
  const totalDaysElapsed = state.epochDay + (state.totalGameSeconds + state.fractionalSecond) / SECONDS_PER_DAY;
  const seasonWeights = deriveSeasonalBlendWeights(date, state.calendarId);

  return Object.freeze({
    day: date.day,
    dayOfSeason: date.dayOfSeason,
    dayOfYear,
    daysPerSeason,
    daysPerYear,
    year: date.year,
    season: date.season,
    currentSeason: date.season,
    seasonIndex,
    hour: date.hour,
    minute: date.minute,
    second: date.second,
    secondOfDay: date.secondOfDay,
    hourOfDay: Number(hourFloat.toFixed(3)),
    timeOfDayHours: Number(hourFloat.toFixed(3)),
    phase: date.phase,
    totalDaysElapsed: Number(totalDaysElapsed.toFixed(6)),
    seasonWeights,
  });
}

/**
 * Wraps a SeasonAndWeatherCalendar (or plain calendar object) in a read-only calendar
 * proxy backed by ReadonlyWorldClock.
 *
 * Guarantees:
 * - All time/day/season properties are derived live from ReadonlyWorldClock.
 * - Direct assignments to calendar/time fields (e.g. `calendar.day += 8/24`) throw TypeError.
 * - Calendar-mutating methods (`advanceDays`, `setSeason`, `cycleSeason`) are intercepted
 *   and never touch the backing calendar's `totalDaysElapsed` or `day`.
 * - Pure weather/shader methods (`setWeather`, `update`, `getActiveGameplayModifiers`, etc.)
 *   continue delegating cleanly to the backing weather controller.
 */
export function createReadonlyCalendarProxy(readonlyClock, backingCalendar = null, options = {}) {
  assertReadonlyWorldClock(readonlyClock);
  const target = backingCalendar && typeof backingCalendar === 'object' ? backingCalendar : {};
  const throwOnBlockedMethod = Boolean(options.throwOnBlockedMethod);
  let blockedMutationCount = 0;

  const buildMergedCalendarState = () => {
    const projected = projectCalendarViewFromClock(readonlyClock);
    const baseState =
      backingCalendar && typeof backingCalendar.getCalendarState === 'function'
        ? backingCalendar.getCalendarState()
        : {};
    return {
      ...baseState,
      year: projected.year,
      day: projected.day,
      dayOfYear: projected.dayOfYear,
      dayOfSeason: projected.dayOfSeason,
      daysPerSeason: projected.daysPerSeason,
      daysPerYear: projected.daysPerYear,
      totalDaysElapsed: projected.totalDaysElapsed,
      season: projected.season,
      seasonIndex: projected.seasonIndex,
      hourOfDay: projected.hourOfDay,
      timeOfDayHours: projected.timeOfDayHours,
      phase: projected.phase,
      seasonWeights: projected.seasonWeights,
    };
  };

  return new Proxy(target, {
    get(obj, prop, receiver) {
      if (prop === '__isReadonlyWorldClockCalendarProxy') return true;
      if (prop === '__blockedMutationCount') return blockedMutationCount;
      if (prop === '__backingCalendar') return backingCalendar;

      if (typeof prop === 'string' && READONLY_CALENDAR_FIELDS.has(prop)) {
        const projected = projectCalendarViewFromClock(readonlyClock);
        return projected[prop];
      }

      if (prop === 'getCalendarState') {
        return buildMergedCalendarState;
      }

      if (typeof prop === 'string' && BLOCKED_CALENDAR_MUTATION_METHODS.has(prop)) {
        return () => {
          blockedMutationCount += 1;
          if (throwOnBlockedMethod) {
            throw new Error(
              `Calendar mutation "${prop}()" is forbidden while bound to authoritative WorldClock`
            );
          }
          return buildMergedCalendarState();
        };
      }

      const val = Reflect.get(obj, prop, obj);
      if (typeof val === 'function') {
        return val.bind(obj);
      }
      return val;
    },

    set(obj, prop, value) {
      if (typeof prop === 'string' && READONLY_CALENDAR_FIELDS.has(prop)) {
        blockedMutationCount += 1;
        return false;
      }
      return Reflect.set(obj, prop, value, obj);
    },
  });
}

/**
 * Resolves the single authoritative floating-point hourOfDay in [0, 24) without EVER
 * falling back to `elapsed * 0.08` (the 5-minute-day bug).
 */
export function resolveAuthoritativeHourOfDay({
  worldClock = null,
  weatherState = null,
  calendar = null,
  fallbackHour = 8.0,
} = {}) {
  if (worldClock && typeof worldClock.getState === 'function') {
    const st = worldClock.getState();
    return deriveHourOfDayFloat(st.totalGameSeconds, st.fractionalSecond);
  }
  if (weatherState && typeof weatherState === 'object') {
    if (Number.isFinite(Number(weatherState.timeOfDayHours))) {
      return ((Number(weatherState.timeOfDayHours) % 24) + 24) % 24;
    }
    if (Number.isFinite(Number(weatherState.hourOfDay))) {
      return ((Number(weatherState.hourOfDay) % 24) + 24) % 24;
    }
  }
  if (calendar && typeof calendar === 'object') {
    if (Number.isFinite(Number(calendar.hourOfDay))) {
      return ((Number(calendar.hourOfDay) % 24) + 24) % 24;
    }
  }
  const fb = Number(fallbackHour);
  return Number.isFinite(fb) ? ((fb % 24) + 24) % 24 : 8.0;
}

/**
 * Pure shop business-hours evaluator driven strictly by CalendarDate / ReadonlyWorldClock.
 */
export function evaluateShopBusinessStatus(
  clockOrDate,
  schedule = { openHour: 8, closeHour: 20 }
) {
  let secondOfDay = 0;
  let totalGameSeconds = 0;
  if (clockOrDate && typeof clockOrDate.getCalendarDate === 'function') {
    const d = clockOrDate.getCalendarDate();
    secondOfDay = d.secondOfDay;
    totalGameSeconds = clockOrDate.getTotalGameSeconds();
  } else if (clockOrDate && typeof clockOrDate === 'object') {
    secondOfDay = Number(clockOrDate.secondOfDay) || 0;
    totalGameSeconds = Number(clockOrDate.day || 0) * SECONDS_PER_DAY + secondOfDay;
  }

  const openSec = Math.round((Number(schedule.openHour) ?? 8) * SECONDS_PER_HOUR);
  const closeSec = Math.round((Number(schedule.closeHour) ?? 20) * SECONDS_PER_HOUR);

  let isOpen = false;
  if (openSec <= closeSec) {
    isOpen = secondOfDay >= openSec && secondOfDay < closeSec;
  } else {
    // Overnight tavern/night-market schedule (e.g. 18:00 -> 02:00)
    isOpen = secondOfDay >= openSec || secondOfDay < closeSec;
  }

  const dayStartSec = totalGameSeconds - secondOfDay;
  let nextTransitionAtSec = 0;
  if (isOpen) {
    nextTransitionAtSec =
      secondOfDay < closeSec ? dayStartSec + closeSec : dayStartSec + SECONDS_PER_DAY + closeSec;
  } else {
    nextTransitionAtSec =
      secondOfDay < openSec ? dayStartSec + openSec : dayStartSec + SECONDS_PER_DAY + openSec;
  }

  return Object.freeze({
    isOpen,
    openSec,
    closeSec,
    secondOfDay,
    nextTransitionAtSec,
  });
}

/**
 * Pure NPC shift resolver driven strictly by CalendarDate / ReadonlyWorldClock.
 */
export function evaluateNpcScheduleSlot(clockOrDate, shifts = []) {
  const date =
    clockOrDate && typeof clockOrDate.getCalendarDate === 'function'
      ? clockOrDate.getCalendarDate()
      : clockOrDate;
  const secondOfDay = Number(date?.secondOfDay) || 0;

  for (let i = 0; i < shifts.length; i += 1) {
    const shift = shifts[i];
    const startSec = Math.round(Number(shift.startHour) * SECONDS_PER_HOUR);
    const endSec = Math.round(Number(shift.endHour) * SECONDS_PER_HOUR);
    const active =
      startSec <= endSec
        ? secondOfDay >= startSec && secondOfDay < endSec
        : secondOfDay >= startSec || secondOfDay < endSec;
    if (active) {
      return Object.freeze({
        slotId: shift.slotId,
        activity: shift.activity,
        locationId: shift.locationId ?? null,
        secondOfDay,
      });
    }
  }

  return Object.freeze({
    slotId: 'default_idle',
    activity: 'rest',
    locationId: null,
    secondOfDay,
  });
}

/**
 * Deterministic WorldClock-subscribed domain state harness covering economy leases/wages,
 * farmland crop maturity, shop open/close state, NPC daily shifts, caravan routes, and
 * ore vein respawns.
 *
 * Because every transition uses associative TimeInterval mathematics, running a single
 * batch advance and running 1-minute incremental ticks yield 100% identical domain state
 * and survive save/restore round-trips losslessly.
 */
export function createTimeDrivenWorldHarness(readonlyClock, config = {}) {
  assertReadonlyWorldClock(readonlyClock);

  const shopSchedule = config.shopSchedule || { openHour: 8, closeHour: 20 };
  const npcShifts = config.npcShifts || [
    { slotId: 'dawn_prep', startHour: 5, endHour: 8, activity: 'prepare_stall', locationId: 'hearth' },
    { slotId: 'day_market', startHour: 8, endHour: 18, activity: 'tend_shop', locationId: 'market_square' },
    { slotId: 'evening_tavern', startHour: 18, endHour: 22, activity: 'supper', locationId: 'tavern_hall' },
    { slotId: 'night_sleep', startHour: 22, endHour: 5, activity: 'sleep', locationId: 'quarters' },
  ];

  const state = {
    cropPlantedAtSec: Number(config.cropPlantedAtSec ?? readonlyClock.getTotalGameSeconds()),
    cropMatureDurationSec: Number(config.cropMatureDurationSec ?? 16 * SECONDS_PER_HOUR),
    cropElapsedGrowthSec: 0,
    cropMature: false,

    rentDueSecondOfDay: Number(config.rentDueSecondOfDay ?? 0),
    rentPerDayGp: Number(config.rentPerDayGp ?? 15),
    staffWagePerDayGp: Number(config.staffWagePerDayGp ?? 8),
    settledLeaseCount: 0,
    totalLeaseAndWagePaidGp: 0,

    caravanDepartAtSec: Number(config.caravanDepartAtSec ?? readonlyClock.getTotalGameSeconds()),
    caravanDurationSec: Number(config.caravanDurationSec ?? 12 * SECONDS_PER_HOUR),
    caravanProgress01: 0,
    caravanArrived: false,

    veinDepletedAtSec: Number(config.veinDepletedAtSec ?? readonlyClock.getTotalGameSeconds()),
    veinRespawnDurationSec: Number(config.veinRespawnDurationSec ?? 24 * SECONDS_PER_HOUR),
    veinRespawned: false,

    shopTransitionCount: 0,
    hourlyBellCount: 0,
  };

  const syncDerivedInstantState = (currentSec) => {
    const growthElapsed = Math.max(0, currentSec - state.cropPlantedAtSec);
    state.cropElapsedGrowthSec = Math.min(state.cropMatureDurationSec, growthElapsed);
    state.cropMature = growthElapsed >= state.cropMatureDurationSec;

    const caravanElapsed = Math.max(0, currentSec - state.caravanDepartAtSec);
    state.caravanProgress01 = Number(
      Math.min(1, caravanElapsed / Math.max(1, state.caravanDurationSec)).toFixed(6)
    );
    state.caravanArrived = caravanElapsed >= state.caravanDurationSec;

    state.veinRespawned = currentSec >= state.veinDepletedAtSec + state.veinRespawnDurationSec;
  };

  syncDerivedInstantState(readonlyClock.getTotalGameSeconds());

  const unsubscribe = readonlyClock.subscribe({
    onHourChange(event) {
      state.hourlyBellCount += event.crossedHours;
    },
    onTimeAdvanced(interval) {
      const { fromSec, toSec } = interval;

      const leaseDueHits = countCrossedDailyThreshold(fromSec, toSec, state.rentDueSecondOfDay);
      if (leaseDueHits > 0) {
        state.settledLeaseCount += leaseDueHits;
        state.totalLeaseAndWagePaidGp +=
          leaseDueHits * (state.rentPerDayGp + state.staffWagePerDayGp);
      }

      const openSec = Math.round(shopSchedule.openHour * SECONDS_PER_HOUR);
      const closeSec = Math.round(shopSchedule.closeHour * SECONDS_PER_HOUR);
      state.shopTransitionCount +=
        countCrossedDailyThreshold(fromSec, toSec, openSec) +
        countCrossedDailyThreshold(fromSec, toSec, closeSec);

      syncDerivedInstantState(toSec);
    },
  });

  const getNextLeaseSettlementAtSec = () => {
    const nowSec = readonlyClock.getTotalGameSeconds();
    const dueOffset = ((state.rentDueSecondOfDay % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
    const nextIdx = Math.floor((nowSec - dueOffset) / SECONDS_PER_DAY) + 1;
    return nextIdx * SECONDS_PER_DAY + dueOffset;
  };

  return Object.freeze({
    getSnapshot() {
      const date = readonlyClock.getCalendarDate();
      const shop = evaluateShopBusinessStatus(readonlyClock, shopSchedule);
      const npc = evaluateNpcScheduleSlot(date, npcShifts);
      const periodicCropStages = countCrossedPeriodicInterval(
        state.cropPlantedAtSec,
        readonlyClock.getTotalGameSeconds(),
        4 * SECONDS_PER_HOUR,
        state.cropPlantedAtSec
      );
      return Object.freeze({
        totalGameSeconds: readonlyClock.getTotalGameSeconds(),
        date,
        hourOfDay: resolveAuthoritativeHourOfDay({ worldClock: readonlyClock }),
        shopOpen: shop.isOpen,
        nextShopTransitionAtSec: shop.nextTransitionAtSec,
        shopTransitionCount: state.shopTransitionCount,
        npcShift: npc,
        cropElapsedGrowthSec: state.cropElapsedGrowthSec,
        cropGrowthStagesCompleted: Math.min(4, periodicCropStages),
        cropMature: state.cropMature,
        settledLeaseCount: state.settledLeaseCount,
        totalLeaseAndWagePaidGp: state.totalLeaseAndWagePaidGp,
        nextLeaseSettlementAtSec: getNextLeaseSettlementAtSec(),
        caravanProgress01: state.caravanProgress01,
        caravanArrived: state.caravanArrived,
        veinRespawned: state.veinRespawned,
        veinRespawnAtSec: state.veinDepletedAtSec + state.veinRespawnDurationSec,
        hourlyBellCount: state.hourlyBellCount,
      });
    },
    serialize() {
      return structuredClone(state);
    },
    restore(savedDomainState) {
      if (!savedDomainState || typeof savedDomainState !== 'object') {
        throw new TypeError('Expected saved domain state object');
      }
      Object.assign(state, structuredClone(savedDomainState));
      syncDerivedInstantState(readonlyClock.getTotalGameSeconds());
    },
    dispose() {
      unsubscribe();
    },
  });
}

/**
 * Serializes WorldClock into a validated, pause-free WorldClockState for SaveEnvelope.clock.
 */
export function serializeWorldClockForSave(worldClock) {
  assertReadonlyWorldClock(worldClock, 'worldClock');
  const state = worldClock.getState();
  const check = validateWorldClockState(state, 'clock');
  if (!check.ok) {
    const msg = check.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
    throw new Error(`WorldClock serialization failed contract check: ${msg}`);
  }
  const hygiene = validateTextHygiene(state, 'clock');
  if (!hygiene.ok) {
    const msg = hygiene.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
    throw new Error(`WorldClock serialization failed text hygiene: ${msg}`);
  }
  return structuredClone(state);
}

/**
 * Restores or migrates a WorldClockState from either canonical SaveEnvelope.clock or
 * V1-V19 legacy `{ dayCount, hourOfDay, calendarId }` fields.
 */
export function migrateOrExtractWorldClockState(saveOrClockPayload = {}, options = {}) {
  const candidate =
    saveOrClockPayload &&
    typeof saveOrClockPayload === 'object' &&
    saveOrClockPayload.clock &&
    typeof saveOrClockPayload.clock === 'object'
      ? saveOrClockPayload.clock
      : saveOrClockPayload;

  if (candidate && candidate.schemaVersion === 1) {
    const valid = validateWorldClockState(candidate, 'clock');
    if (!valid.ok) {
      const msg = valid.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
      throw new Error(`Invalid persisted WorldClockState: ${msg}`);
    }
    return {
      schemaVersion: 1,
      totalGameSeconds: candidate.totalGameSeconds,
      fractionalSecond: candidate.fractionalSecond,
      epochDay: candidate.epochDay,
      calendarId: candidate.calendarId,
      baseRate: candidate.baseRate,
      lastEventSequence: candidate.lastEventSequence,
    };
  }

  // Legacy V1-V19 fallback migration (1-indexed dayCount + hourOfDay)
  const rawDayCount = Number(saveOrClockPayload?.dayCount ?? options.defaultDayCount ?? 1);
  const elapsedDays = Number.isFinite(rawDayCount) && rawDayCount >= 1 ? Math.floor(rawDayCount) - 1 : 0;
  const rawHour = Number(
    saveOrClockPayload?.hourOfDay ??
      saveOrClockPayload?.timeOfDayHours ??
      options.defaultHourOfDay ??
      8.0
  );
  const clampedHour = Number.isFinite(rawHour) ? ((rawHour % 24) + 24) % 24 : 8.0;
  const secondOfDay = Math.floor(clampedHour * SECONDS_PER_HOUR);
  const epochDay = Number.isInteger(options.epochDay) && options.epochDay >= 0 ? options.epochDay : 0;

  const migrated = {
    schemaVersion: 1,
    totalGameSeconds: elapsedDays * SECONDS_PER_DAY + secondOfDay,
    fractionalSecond: 0,
    epochDay,
    calendarId: options.calendarId || DEFAULT_CALENDAR_ID,
    baseRate: options.baseRate || DEFAULT_BASE_RATE,
    lastEventSequence: 0,
  };

  const check = validateWorldClockState(migrated, 'migratedClock');
  if (!check.ok) {
    const msg = check.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
    throw new Error(`Legacy clock migration failed validation: ${msg}`);
  }
  deriveCalendarDate(migrated.totalGameSeconds, migrated.epochDay, migrated.calendarId);
  return migrated;
}
