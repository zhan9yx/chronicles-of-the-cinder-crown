/**
 * @file src/contracts/Time.d.ts
 * Single-source-of-truth WorldClock, pause token stack, and time event contracts.
 *
 * State ownership:
 * - WorldClock is the SOLE writer of game time and calendar progression.
 * - Weather, NPC schedules, shops, crops, leases, caravans, and veins MUST read
 *   WorldClock or subscribe to TimeInterval events; independent hourOfDay copies
 *   are forbidden.
 * - Time unit: second. Default launch cadence: 1 real second = 60 game seconds.
 */

export type ClockDomain = 'real' | 'presentation' | 'simulation' | 'world';

export type TimeAdvanceReason = 'exploration' | 'rest' | 'travel' | 'combat';

export type PauseReason =
  | 'modal'
  | 'dialogue'
  | 'manual_pause'
  | 'window_blur'
  | 'loading'
  | 'cutscene'
  | 'save_transaction'
  | 'combat_freeze'
  | 'system';

export type DayPhase = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'golden_hour' | 'dusk' | 'night' | 'midnight';

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

/**
 * Serializable authoritative world clock state persisted in SaveEnvelope.
 * Pause tokens are runtime-only and are NOT persisted into normal saves.
 */
export interface WorldClockState {
  schemaVersion: 1;
  totalGameSeconds: number;
  fractionalSecond: number;
  epochDay: number;
  calendarId: string;
  baseRate: number;
  lastEventSequence: number;
}

/**
 * Derived calendar projection computed strictly from WorldClockState.totalGameSeconds.
 */
export interface CalendarDate {
  day: number;
  dayOfSeason: number;
  season: SeasonId;
  year: number;
  hour: number;
  minute: number;
  second: number;
  secondOfDay: number;
  phase: DayPhase;
}

/**
 * Atomic interval emitted when WorldClock advances monotonically.
 * All boundary crossings (minutes, hours, phases, midnight rollovers) are derived
 * from [fromSec, toSec] without duplicate settlement.
 */
export interface TimeInterval {
  fromSec: number;
  toSec: number;
  elapsedSec: number;
  reason: TimeAdvanceReason;
  sequence: number;
}

export interface MinuteEvent {
  interval: TimeInterval;
  date: CalendarDate;
  crossedMinutes: number;
}

export interface HourEvent {
  interval: TimeInterval;
  date: CalendarDate;
  crossedHours: number;
}

export interface PhaseEvent {
  interval: TimeInterval;
  previousPhase: DayPhase;
  nextPhase: DayPhase;
  date: CalendarDate;
}

export interface DayEvent {
  interval: TimeInterval;
  previousDay: number;
  nextDay: number;
  crossedDays: number;
  date: CalendarDate;
}

export interface WorldTimeEvents {
  onMinuteTick?(event: MinuteEvent): void;
  onHourChange?(event: HourEvent): void;
  onDayPhaseChange?(event: PhaseEvent): void;
  onDayRollover?(event: DayEvent): void;
  onTimeAdvanced?(event: TimeInterval): void;
}

/**
 * Owned pause handle. Closing a modal or ending a dialogue releases ONLY its own
 * token so nested overlays cannot prematurely unpause the world.
 */
export interface PauseToken {
  readonly tokenId: string;
  readonly reason: PauseReason;
  readonly owner: string;
  readonly acquiredAtMs: number;
  readonly released: boolean;
  release(): void;
}

/**
 * Read-only view exposed to features and presentation layers.
 */
export interface ReadonlyWorldClock {
  getState(): Readonly<WorldClockState>;
  getCalendarDate(): CalendarDate;
  getTotalGameSeconds(): number;
  isPaused(): boolean;
  getActivePauseReasons(): readonly PauseReason[];
  subscribe(handlers: WorldTimeEvents): () => void;
}

/**
 * Authoritative WorldClock interface owned by WorldSession.
 */
export interface WorldClock extends ReadonlyWorldClock {
  tick(realDtSeconds: number): TimeInterval | null;
  advanceBy(seconds: number, reason: TimeAdvanceReason): TimeInterval;
  setBaseRate(gameSecondsPerRealSecond: number): void;
  acquirePause(reason: PauseReason, owner?: string): PauseToken;
  releasePause(tokenOrId: PauseToken | string): boolean;
  releaseAllPausesForOwner(owner: string): number;
  restoreState(state: WorldClockState): void;
  dispose(): void;
}
