/**
 * @file src/time/CalendarRules.js
 * Pure deterministic calendar derivation and boundary-crossing mathematics for WorldClock.
 *
 * Contract invariants (src/contracts/Time.d.ts):
 * - Time unit is strictly game seconds.
 * - CalendarDate is derived purely from (totalGameSeconds, epochDay, calendarId).
 * - All boundary counters (minutes, hours, days, daily thresholds, periodic intervals)
 *   are exact telescoping differences over (fromSec, toSec] so batch settlement and
 *   step-by-step minute simulation produce identical results.
 */

export const SECONDS_PER_MINUTE = 60;
export const SECONDS_PER_HOUR = 3600;
export const SECONDS_PER_DAY = 86400;

export const DEFAULT_BASE_RATE = 60;
export const COMBAT_ROUND_SECONDS = 6;
export const SHORT_REST_SECONDS = 1 * SECONDS_PER_HOUR;
export const LONG_REST_SECONDS = 8 * SECONDS_PER_HOUR;

export const DEFAULT_CALENDAR_ID = 'cinder_imperial';
export const DEFAULT_DAYS_PER_SEASON = 7;

export const CANONICAL_SEASONS = Object.freeze(['spring', 'summer', 'autumn', 'winter']);

export const CANONICAL_DAY_PHASES = Object.freeze([
  'midnight',
  'dawn',
  'morning',
  'noon',
  'afternoon',
  'golden_hour',
  'dusk',
  'night',
]);

/**
 * Exhaustive, non-overlapping 24-hour partition of [0, 86400) covering all 8 DayPhase values
 * declared in src/contracts/Time.d.ts and aligned with AtmosphereAndWeather3D solar keyframes.
 */
export const DAY_PHASE_WINDOWS = Object.freeze([
  Object.freeze({ phase: 'midnight', startSec: 0 * SECONDS_PER_HOUR, endSec: 5 * SECONDS_PER_HOUR, startHour: 0, endHour: 5 }),
  Object.freeze({ phase: 'dawn', startSec: 5 * SECONDS_PER_HOUR, endSec: 7 * SECONDS_PER_HOUR, startHour: 5, endHour: 7 }),
  Object.freeze({ phase: 'morning', startSec: 7 * SECONDS_PER_HOUR, endSec: 11 * SECONDS_PER_HOUR, startHour: 7, endHour: 11 }),
  Object.freeze({ phase: 'noon', startSec: 11 * SECONDS_PER_HOUR, endSec: 13 * SECONDS_PER_HOUR, startHour: 11, endHour: 13 }),
  Object.freeze({ phase: 'afternoon', startSec: 13 * SECONDS_PER_HOUR, endSec: 16 * SECONDS_PER_HOUR, startHour: 13, endHour: 16 }),
  Object.freeze({ phase: 'golden_hour', startSec: 16 * SECONDS_PER_HOUR, endSec: 18 * SECONDS_PER_HOUR, startHour: 16, endHour: 18 }),
  Object.freeze({ phase: 'dusk', startSec: 18 * SECONDS_PER_HOUR, endSec: 20 * SECONDS_PER_HOUR, startHour: 18, endHour: 20 }),
  Object.freeze({ phase: 'night', startSec: 20 * SECONDS_PER_HOUR, endSec: 24 * SECONDS_PER_HOUR, startHour: 20, endHour: 24 }),
]);

const BUILTIN_CALENDAR_PROFILES = new Map([
  [
    'cinder_imperial',
    Object.freeze({
      id: 'cinder_imperial',
      daysPerSeason: DEFAULT_DAYS_PER_SEASON,
      seasons: CANONICAL_SEASONS,
    }),
  ],
  [
    'cinder_standard_30d',
    Object.freeze({
      id: 'cinder_standard_30d',
      daysPerSeason: 30,
      seasons: CANONICAL_SEASONS,
    }),
  ],
]);

/**
 * Registers or overrides a named calendar profile (e.g. custom daysPerSeason).
 */
export function registerCalendarProfile(profile) {
  if (!profile || typeof profile !== 'object') {
    throw new TypeError('Calendar profile must be an object');
  }
  const id = typeof profile.id === 'string' ? profile.id.trim() : '';
  if (!id) {
    throw new TypeError('Calendar profile requires a non-empty string id');
  }
  const daysPerSeason = Number(profile.daysPerSeason);
  if (!Number.isInteger(daysPerSeason) || daysPerSeason < 1) {
    throw new RangeError('Calendar profile daysPerSeason must be a positive integer');
  }
  const frozen = Object.freeze({
    id,
    daysPerSeason,
    seasons: CANONICAL_SEASONS,
  });
  BUILTIN_CALENDAR_PROFILES.set(id, frozen);
  return frozen;
}

/**
 * Resolves a calendar profile by ID, defaulting safely to cinder_imperial (7 days/season).
 */
export function resolveCalendarProfile(calendarId = DEFAULT_CALENDAR_ID) {
  const key = typeof calendarId === 'string' && calendarId.trim() ? calendarId.trim() : DEFAULT_CALENDAR_ID;
  return BUILTIN_CALENDAR_PROFILES.get(key) || BUILTIN_CALENDAR_PROFILES.get(DEFAULT_CALENDAR_ID);
}

/**
 * Normalizes a raw second-of-day value into [0, 86400).
 */
export function normalizeSecondOfDay(secondOfDay) {
  const n = Math.floor(Number(secondOfDay) || 0);
  return ((n % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
}

/**
 * Resolves the canonical DayPhase for a given secondOfDay in [0, 86400).
 */
export function resolveDayPhase(secondOfDay) {
  const sec = normalizeSecondOfDay(secondOfDay);
  for (let i = 0; i < DAY_PHASE_WINDOWS.length; i += 1) {
    const win = DAY_PHASE_WINDOWS[i];
    if (sec >= win.startSec && sec < win.endSec) {
      return win.phase;
    }
  }
  return 'night';
}

/**
 * Pure projection from authoritative WorldClock counters to CalendarDate.
 */
export function deriveCalendarDate(
  totalGameSeconds,
  epochDay = 0,
  calendarId = DEFAULT_CALENDAR_ID
) {
  const rawSeconds = Number(totalGameSeconds);
  if (!Number.isFinite(rawSeconds) || rawSeconds < 0) {
    throw new RangeError(`totalGameSeconds must be a finite number >= 0, received ${String(totalGameSeconds)}`);
  }
  const rawEpochDay = Number(epochDay);
  if (!Number.isInteger(rawEpochDay) || rawEpochDay < 0) {
    throw new RangeError(`epochDay must be a non-negative integer, received ${String(epochDay)}`);
  }

  const profile = resolveCalendarProfile(calendarId);
  const daysPerSeason = profile.daysPerSeason;
  const daysPerYear = daysPerSeason * CANONICAL_SEASONS.length;

  const wholeSeconds = Math.floor(rawSeconds);
  const elapsedDays = Math.floor(wholeSeconds / SECONDS_PER_DAY);
  const absoluteDay = rawEpochDay + elapsedDays;
  const secondOfDay = wholeSeconds - elapsedDays * SECONDS_PER_DAY;

  const hour = Math.floor(secondOfDay / SECONDS_PER_HOUR);
  const minute = Math.floor(secondOfDay / SECONDS_PER_MINUTE) % 60;
  const second = secondOfDay % 60;

  const year = Math.floor(absoluteDay / daysPerYear) + 1;
  const dayInYear = ((absoluteDay % daysPerYear) + daysPerYear) % daysPerYear;
  const seasonIndex = Math.floor(dayInYear / daysPerSeason) % CANONICAL_SEASONS.length;
  const season = CANONICAL_SEASONS[seasonIndex];
  const dayOfSeason = (dayInYear % daysPerSeason) + 1;
  const phase = resolveDayPhase(secondOfDay);

  return Object.freeze({
    day: absoluteDay,
    dayOfSeason,
    season,
    year,
    hour,
    minute,
    second,
    secondOfDay,
    phase,
  });
}

/**
 * Computes exact continuous hour-of-day in [0, 24) from totalGameSeconds + fractionalSecond.
 */
export function deriveHourOfDayFloat(totalGameSeconds, fractionalSecond = 0) {
  const whole = Math.max(0, Math.floor(Number(totalGameSeconds) || 0));
  const fracRaw = Number(fractionalSecond);
  const frac = Number.isFinite(fracRaw) ? Math.max(0, Math.min(0.999999999, fracRaw)) : 0;
  const secondOfDay = (whole % SECONDS_PER_DAY) + frac;
  return secondOfDay / SECONDS_PER_HOUR;
}

/**
 * Computes blended 4-season weights { spring, summer, autumn, winter } purely from CalendarDate
 * so visual lighting systems never need to mutate an internal calendar counter.
 */
export function deriveSeasonalBlendWeights(calendarDate, calendarId = DEFAULT_CALENDAR_ID) {
  const profile = resolveCalendarProfile(calendarId);
  const daysPerSeason = profile.daysPerSeason;
  const seasonIndex = Math.max(0, CANONICAL_SEASONS.indexOf(calendarDate.season));
  const nextSeasonIndex = (seasonIndex + 1) % CANONICAL_SEASONS.length;

  const dayProgress =
    ((Math.max(1, calendarDate.dayOfSeason) - 1) * SECONDS_PER_DAY + calendarDate.secondOfDay) /
    (daysPerSeason * SECONDS_PER_DAY);

  const cuspStart = 0.82;
  let nextWeight = 0.0;
  if (dayProgress > cuspStart) {
    const t = Math.min(1.0, (dayProgress - cuspStart) / (1.0 - cuspStart));
    nextWeight = t * t * (3.0 - 2.0 * t) * 0.5;
  }

  const weights = [0, 0, 0, 0];
  weights[seasonIndex] = 1.0 - nextWeight;
  weights[nextSeasonIndex] = nextWeight;

  return Object.freeze({
    spring: weights[0],
    summer: weights[1],
    autumn: weights[2],
    winter: weights[3],
  });
}

/**
 * Formats a CalendarDate or totalGameSeconds as HH:MM.
 */
export function formatCalendarClockHHMM(dateOrSeconds) {
  const date =
    typeof dateOrSeconds === 'number' ? deriveCalendarDate(dateOrSeconds, 0) : dateOrSeconds;
  const hh = String(date?.hour ?? 0).padStart(2, '0');
  const mm = String(date?.minute ?? 0).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Formats a CalendarDate or totalGameSeconds as HH:MM:SS.
 */
export function formatCalendarClockHHMMSS(dateOrSeconds) {
  const date =
    typeof dateOrSeconds === 'number' ? deriveCalendarDate(dateOrSeconds, 0) : dateOrSeconds;
  const hh = String(date?.hour ?? 0).padStart(2, '0');
  const mm = String(date?.minute ?? 0).padStart(2, '0');
  const ss = String(date?.second ?? 0).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function assertValidIntervalBounds(fromSec, toSec) {
  if (!Number.isFinite(fromSec) || !Number.isFinite(toSec) || fromSec < 0 || toSec < fromSec) {
    throw new RangeError(
      `Invalid monotonic interval [${String(fromSec)}, ${String(toSec)}]: expected 0 <= fromSec <= toSec`
    );
  }
}

/**
 * Exact integer minute boundaries crossed in (fromSec, toSec].
 */
export function countCrossedMinutes(fromSec, toSec) {
  assertValidIntervalBounds(fromSec, toSec);
  if (toSec === fromSec) return 0;
  return Math.floor(toSec / SECONDS_PER_MINUTE) - Math.floor(fromSec / SECONDS_PER_MINUTE);
}

/**
 * Exact integer hour boundaries crossed in (fromSec, toSec].
 */
export function countCrossedHours(fromSec, toSec) {
  assertValidIntervalBounds(fromSec, toSec);
  if (toSec === fromSec) return 0;
  return Math.floor(toSec / SECONDS_PER_HOUR) - Math.floor(fromSec / SECONDS_PER_HOUR);
}

/**
 * Exact midnight (86,400s) rollovers crossed in (fromSec, toSec].
 * Example:
 * - 10:00 (36,000) -> 18:00 (64,800): 0 crossed days
 * - 22:00 (79,200) -> next 06:00 (108,000): 1 crossed day
 */
export function countCrossedDays(fromSec, toSec) {
  assertValidIntervalBounds(fromSec, toSec);
  if (toSec === fromSec) return 0;
  return Math.floor(toSec / SECONDS_PER_DAY) - Math.floor(fromSec / SECONDS_PER_DAY);
}

/**
 * Exact count of daily clock-time crossings (e.g. 08:00 shop open = 28800, 00:00 rent due = 0)
 * occurring in (fromSec, toSec]. Strictly associative across arbitrary sub-intervals.
 */
export function countCrossedDailyThreshold(fromSec, toSec, thresholdSecondOfDay = 0) {
  assertValidIntervalBounds(fromSec, toSec);
  if (toSec === fromSec) return 0;
  const offset = normalizeSecondOfDay(thresholdSecondOfDay);
  return (
    Math.floor((Math.floor(toSec) - offset) / SECONDS_PER_DAY) -
    Math.floor((Math.floor(fromSec) - offset) / SECONDS_PER_DAY)
  );
}

/**
 * Exact count of recurring period ticks (anchorSec + k * periodSeconds, k >= 1) crossed
 * in (fromSec, toSec]. Strictly associative across arbitrary sub-intervals.
 */
export function countCrossedPeriodicInterval(fromSec, toSec, periodSeconds, anchorSec = 0) {
  assertValidIntervalBounds(fromSec, toSec);
  const period = Number(periodSeconds);
  if (!Number.isFinite(period) || period <= 0) {
    throw new RangeError(`periodSeconds must be a positive finite number, received ${String(periodSeconds)}`);
  }
  const anchor = Number(anchorSec) || 0;
  const clampedFrom = Math.max(anchor, Math.floor(fromSec));
  const clampedTo = Math.floor(toSec);
  if (clampedTo <= clampedFrom) return 0;
  return (
    Math.floor((clampedTo - anchor) / period) -
    Math.floor((clampedFrom - anchor) / period)
  );
}

/**
 * Enumerates every DayPhase boundary crossed in (fromSec, toSec] in chronological order.
 * Guarantees 1-to-1 phase transition parity between single-batch advancement and
 * minute-by-minute simulation.
 */
export function enumerateCrossedPhaseBoundaries(
  fromSec,
  toSec,
  epochDay = 0,
  calendarId = DEFAULT_CALENDAR_ID
) {
  assertValidIntervalBounds(fromSec, toSec);
  const startWhole = Math.floor(fromSec);
  const endWhole = Math.floor(toSec);
  if (endWhole <= startWhole) return [];

  const transitions = [];
  const startDayOffset = Math.floor(startWhole / SECONDS_PER_DAY);
  const endDayOffset = Math.floor(endWhole / SECONDS_PER_DAY);

  for (let dayOffset = startDayOffset; dayOffset <= endDayOffset; dayOffset += 1) {
    const dayBaseSec = dayOffset * SECONDS_PER_DAY;
    for (let w = 0; w < DAY_PHASE_WINDOWS.length; w += 1) {
      const win = DAY_PHASE_WINDOWS[w];
      const boundarySec = dayBaseSec + win.startSec;
      if (boundarySec > startWhole && boundarySec <= endWhole) {
        const prevPhase =
          w === 0
            ? DAY_PHASE_WINDOWS[DAY_PHASE_WINDOWS.length - 1].phase
            : DAY_PHASE_WINDOWS[w - 1].phase;
        transitions.push(
          Object.freeze({
            boundarySec,
            previousPhase: prevPhase,
            nextPhase: win.phase,
            date: deriveCalendarDate(boundarySec, epochDay, calendarId),
          })
        );
      }
    }
  }

  return transitions;
}
