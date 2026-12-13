/**
 * @file src/time/index.js
 * Public barrel exports for the authoritative WorldClock & Four-Domain Clock system.
 */

export {
  SECONDS_PER_MINUTE,
  SECONDS_PER_HOUR,
  SECONDS_PER_DAY,
  DEFAULT_BASE_RATE,
  COMBAT_ROUND_SECONDS,
  SHORT_REST_SECONDS,
  LONG_REST_SECONDS,
  DEFAULT_CALENDAR_ID,
  DEFAULT_DAYS_PER_SEASON,
  CANONICAL_SEASONS,
  CANONICAL_DAY_PHASES,
  DAY_PHASE_WINDOWS,
  registerCalendarProfile,
  resolveCalendarProfile,
  normalizeSecondOfDay,
  resolveDayPhase,
  deriveCalendarDate,
  deriveHourOfDayFloat,
  deriveSeasonalBlendWeights,
  formatCalendarClockHHMM,
  formatCalendarClockHHMMSS,
  countCrossedMinutes,
  countCrossedHours,
  countCrossedDays,
  countCrossedDailyThreshold,
  countCrossedPeriodicInterval,
  enumerateCrossedPhaseBoundaries,
} from './CalendarRules.js';

export {
  VALID_PAUSE_REASONS,
  normalizePauseReasonAndOwner,
  PauseReasonStack,
} from './PauseReasonStack.js';

export {
  VALID_TIME_ADVANCE_REASONS,
  assertValidTimeAdvanceReason,
  TimeEventScheduler,
} from './TimeEventScheduler.js';

export { RestAndTravelResolver } from './RestAndTravelResolver.js';

export {
  RealClock,
  PresentationClock,
  SimulationClock,
  WorldClock,
  createClockDomains,
} from './WorldClock.js';

export {
  assertReadonlyWorldClock,
  createReadonlyWorldClockView,
  projectCalendarViewFromClock,
  createReadonlyCalendarProxy,
  resolveAuthoritativeHourOfDay,
  evaluateShopBusinessStatus,
  evaluateNpcScheduleSlot,
  createTimeDrivenWorldHarness,
  serializeWorldClockForSave,
  migrateOrExtractWorldClockState,
} from './WorldTimeAdapters.js';
