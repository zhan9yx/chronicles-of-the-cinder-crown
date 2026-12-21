//! Deterministic simulation clock with diurnal phase, seasonal progression,
//! smooth ambient temperature modeling, exact rational fixed-step accumulation,
//! calendar boundary rules, and hybrid combat clock control.

use serde::{Deserialize, Serialize};
use std::f32::consts::TAU;
use thiserror::Error;

/// Number of in-game days per season for the legacy `WorldClock` API.
pub const DAYS_PER_SEASON: u64 = 30;

/// Default base ambient temperature in degrees Celsius (temperate spring baseline).
pub const DEFAULT_BASE_AMBIENT_TEMP_C: f32 = 20.0;

/// Default fixed physics frequency (60 Hz -> 1/60 s per step).
pub const DEFAULT_FIXED_HZ: u64 = 60;

/// Exact integer sub-tick base resolution (`720,000,000` units per second).
///
/// Divisible evenly by 1, 10, 20, 24, 25, 30, 50, 60, 72, 90, 100, 120, 144,
/// 180, 240, 360, 1000, and 1,000,000 Hz so `step(1000)`, `20 x step(50)`,
/// `1000 x step(1)`, `60 x step(16/17)`, and `advance_fixed(60)` at 60 Hz all
/// produce exact bit-identical logical tick sequences with zero ceil-rounding drift.
pub const SUBTICK_UNITS_PER_SECOND: u64 = 720_000_000;

/// Exact sub-tick units per millisecond (`720,000` units = 1 ms).
pub const SUBTICK_UNITS_PER_MS: u64 = 720_000;

/// Exact sub-tick units per microsecond (`720` units = 1 us).
pub const SUBTICK_UNITS_PER_US: u64 = 720;

/// Seconds in one in-game minute.
pub const SECONDS_PER_MINUTE: u64 = 60;

/// Seconds in one in-game hour.
pub const SECONDS_PER_HOUR: u64 = 3_600;

/// Seconds in one in-game day.
pub const SECONDS_PER_DAY: u64 = 86_400;

/// Default world calendar acceleration rate (1 real second = 60 game seconds).
pub const DEFAULT_BASE_RATE: u64 = 60;

/// Duration of one combat round in simulation seconds.
pub const COMBAT_ROUND_SECONDS: u64 = 6;

/// Duration of one combat round in simulation milliseconds.
pub const COMBAT_ROUND_MS: u64 = 6_000;

/// Duration of a short rest in game seconds.
pub const SHORT_REST_SECONDS: u64 = SECONDS_PER_HOUR;

/// Duration of a long rest in game seconds.
pub const LONG_REST_SECONDS: u64 = 8 * SECONDS_PER_HOUR;

/// Canonical default calendar profile identifier (7 days per season).
pub const DEFAULT_CALENDAR_ID: &str = "cinder_imperial";

/// Days per season in `cinder_imperial`.
pub const IMPERIAL_DAYS_PER_SEASON: u64 = 7;

/// Days per season in `cinder_standard_30d`.
pub const STANDARD_DAYS_PER_SEASON: u64 = 30;

/// Errors returned by rational clock, calendar, and combat clock operations.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum ClockError {
    #[error("rational step denominator must be non-zero")]
    InvalidDenominator,
    #[error("invalid clock input: {0}")]
    InvalidInput(&'static str),
    #[error("changing combat clock mode requires host authorization")]
    UnauthorizedModeChange,
    #[error("clock counter overflow")]
    Overflow,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Season {
    Spring,
    Summer,
    Autumn,
    Winter,
}

impl Default for Season {
    fn default() -> Self {
        Self::Spring
    }
}

impl Season {
    /// Return the next season in the annual cycle.
    pub fn next(self) -> Self {
        match self {
            Self::Spring => Self::Summer,
            Self::Summer => Self::Autumn,
            Self::Autumn => Self::Winter,
            Self::Winter => Self::Spring,
        }
    }

    /// Advance this season by `count` seasonal steps cyclically.
    pub fn advance_by(self, count: u64) -> Self {
        let mut current = self;
        for _ in 0..(count % 4) {
            current = current.next();
        }
        current
    }

    /// Seasonal temperature offset in degrees Celsius relative to base ambient.
    pub fn temp_offset_c(self) -> f32 {
        match self {
            Self::Spring => 0.0,
            Self::Summer => 8.0,
            Self::Autumn => -2.0,
            Self::Winter => -14.0,
        }
    }

    /// Canonical lowercase season identifier matching `CalendarRules.js`.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Spring => "spring",
            Self::Summer => "summer",
            Self::Autumn => "autumn",
            Self::Winter => "winter",
        }
    }

    /// Resolve a season by cyclic index `0..4`.
    pub fn from_index(index: u64) -> Self {
        match index % 4 {
            0 => Self::Spring,
            1 => Self::Summer,
            2 => Self::Autumn,
            _ => Self::Winter,
        }
    }
}

/// Canonical 8-window diurnal phase aligned with `CalendarRules.js`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DayPhase {
    Midnight,
    Dawn,
    Morning,
    Noon,
    Afternoon,
    GoldenHour,
    Dusk,
    Night,
}

impl DayPhase {
    /// Canonical lowercase snake_case identifier matching `CalendarRules.js`.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Midnight => "midnight",
            Self::Dawn => "dawn",
            Self::Morning => "morning",
            Self::Noon => "noon",
            Self::Afternoon => "afternoon",
            Self::GoldenHour => "golden_hour",
            Self::Dusk => "dusk",
            Self::Night => "night",
        }
    }

    /// Resolve the diurnal phase for a second-of-day value (normalized modulo 86,400).
    pub fn resolve(second_of_day: u64) -> Self {
        let sec = second_of_day % SECONDS_PER_DAY;
        if sec < 5 * SECONDS_PER_HOUR {
            Self::Midnight
        } else if sec < 7 * SECONDS_PER_HOUR {
            Self::Dawn
        } else if sec < 11 * SECONDS_PER_HOUR {
            Self::Morning
        } else if sec < 13 * SECONDS_PER_HOUR {
            Self::Noon
        } else if sec < 16 * SECONDS_PER_HOUR {
            Self::Afternoon
        } else if sec < 18 * SECONDS_PER_HOUR {
            Self::GoldenHour
        } else if sec < 20 * SECONDS_PER_HOUR {
            Self::Dusk
        } else {
            Self::Night
        }
    }
}

/// Pure calendar projection derived from `(total_game_seconds, epoch_day, calendar_id)`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct CalendarDate {
    pub day: u64,
    pub day_of_season: u64,
    pub season: Season,
    pub year: u64,
    pub hour: u64,
    pub minute: u64,
    pub second: u64,
    pub second_of_day: u64,
    pub phase: DayPhase,
}

/// Resolve `daysPerSeason` for a calendar profile ID, defaulting to `cinder_imperial` (7).
pub fn days_per_season_for_calendar(calendar_id: &str) -> u64 {
    match calendar_id.trim() {
        "cinder_standard_30d" => STANDARD_DAYS_PER_SEASON,
        _ => IMPERIAL_DAYS_PER_SEASON,
    }
}

/// Pure deterministic projection matching `CalendarRules.js::deriveCalendarDate`.
pub fn derive_calendar_date(
    total_game_seconds: u64,
    epoch_day: u64,
    calendar_id: &str,
) -> CalendarDate {
    let days_per_season = days_per_season_for_calendar(calendar_id);
    let days_per_year = days_per_season.saturating_mul(4);

    let elapsed_days = total_game_seconds / SECONDS_PER_DAY;
    let absolute_day = epoch_day.saturating_add(elapsed_days);
    let second_of_day = total_game_seconds % SECONDS_PER_DAY;

    let hour = second_of_day / SECONDS_PER_HOUR;
    let minute = (second_of_day / SECONDS_PER_MINUTE) % 60;
    let second = second_of_day % 60;

    let year = (absolute_day / days_per_year).saturating_add(1);
    let day_in_year = absolute_day % days_per_year;
    let season_index = (day_in_year / days_per_season) % 4;
    let season = Season::from_index(season_index);
    let day_of_season = (day_in_year % days_per_season).saturating_add(1);
    let phase = DayPhase::resolve(second_of_day);

    CalendarDate {
        day: absolute_day,
        day_of_season,
        season,
        year,
        hour,
        minute,
        second,
        second_of_day,
        phase,
    }
}

/// Exact integer minute boundaries crossed in `(from_sec, to_sec]`.
pub fn count_crossed_minutes(from_sec: u64, to_sec: u64) -> Result<u64, ClockError> {
    if to_sec < from_sec {
        return Err(ClockError::InvalidInput("to_sec must be >= from_sec"));
    }
    Ok((to_sec / SECONDS_PER_MINUTE).saturating_sub(from_sec / SECONDS_PER_MINUTE))
}

/// Exact integer hour boundaries crossed in `(from_sec, to_sec]`.
pub fn count_crossed_hours(from_sec: u64, to_sec: u64) -> Result<u64, ClockError> {
    if to_sec < from_sec {
        return Err(ClockError::InvalidInput("to_sec must be >= from_sec"));
    }
    Ok((to_sec / SECONDS_PER_HOUR).saturating_sub(from_sec / SECONDS_PER_HOUR))
}

/// Exact midnight (86,400 s) rollovers crossed in `(from_sec, to_sec]`.
pub fn count_crossed_days(from_sec: u64, to_sec: u64) -> Result<u64, ClockError> {
    if to_sec < from_sec {
        return Err(ClockError::InvalidInput("to_sec must be >= from_sec"));
    }
    Ok((to_sec / SECONDS_PER_DAY).saturating_sub(from_sec / SECONDS_PER_DAY))
}

/// Exact count of daily clock-time crossings in `(from_sec, to_sec]`.
pub fn count_crossed_daily_threshold(
    from_sec: u64,
    to_sec: u64,
    threshold_second_of_day: u64,
) -> Result<u64, ClockError> {
    if to_sec < from_sec {
        return Err(ClockError::InvalidInput("to_sec must be >= from_sec"));
    }
    if to_sec == from_sec {
        return Ok(0);
    }
    let offset = i128::from(threshold_second_of_day % SECONDS_PER_DAY);
    let day = i128::from(SECONDS_PER_DAY);
    let hi = (i128::from(to_sec) - offset).div_euclid(day);
    let lo = (i128::from(from_sec) - offset).div_euclid(day);
    Ok(hi.saturating_sub(lo).max(0) as u64)
}

/// Exact count of recurring period ticks `anchor_sec + k * period_seconds` crossed in `(from_sec, to_sec]`.
pub fn count_crossed_periodic_interval(
    from_sec: u64,
    to_sec: u64,
    period_seconds: u64,
    anchor_sec: u64,
) -> Result<u64, ClockError> {
    if to_sec < from_sec {
        return Err(ClockError::InvalidInput("to_sec must be >= from_sec"));
    }
    if period_seconds == 0 {
        return Err(ClockError::InvalidInput("period_seconds must be > 0"));
    }
    let clamped_from = from_sec.max(anchor_sec);
    if to_sec <= clamped_from {
        return Ok(0);
    }
    let hi = (to_sec - anchor_sec) / period_seconds;
    let lo = (clamped_from - anchor_sec) / period_seconds;
    Ok(hi.saturating_sub(lo))
}

/// Monotonic logical simulation tick counter.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
pub struct Tick(pub u64);

impl Tick {
    /// Return the next sequential tick.
    pub fn next(self) -> Self {
        Self(self.0.saturating_add(1))
    }

    /// Advance by `delta` ticks with saturation.
    pub fn saturating_add(self, delta: u64) -> Self {
        Self(self.0.saturating_add(delta))
    }

    /// Raw tick value.
    pub fn value(self) -> u64 {
        self.0
    }
}

/// Exact rational fixed simulation step (`dt = dt_num / dt_den` seconds).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct Step {
    pub tick: u64,
    pub dt_num: u64,
    pub dt_den: u64,
}

impl Step {
    /// Construct a default 60 Hz step (`1 / 60` seconds).
    pub fn fixed_60hz(tick: u64) -> Self {
        Self {
            tick,
            dt_num: 1,
            dt_den: DEFAULT_FIXED_HZ,
        }
    }

    /// Construct a validated rational step (`dt_den` must be non-zero).
    pub fn new(tick: u64, dt_num: u64, dt_den: u64) -> Result<Self, ClockError> {
        if dt_den == 0 {
            return Err(ClockError::InvalidDenominator);
        }
        Ok(Self {
            tick,
            dt_num,
            dt_den,
        })
    }

    /// Floating-point approximation of `dt_num / dt_den` for display/telemetry only.
    pub fn dt_seconds_f64(self) -> f64 {
        if self.dt_den == 0 {
            return 0.0;
        }
        (self.dt_num as f64) / (self.dt_den as f64)
    }
}

/// Drift-free rational fixed-step simulation and calendar clock.
///
/// 60 steps at 60 Hz (`dt_num = 1, dt_den = 60`) accumulate to exactly
/// `elapsed_sec = 1, elapsed_rem_num = 0` with zero floating-point drift.
/// Pausing freezes both simulation step progression and calendar time.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RationalClock {
    pub tick: Tick,
    pub dt_num: u64,
    pub dt_den: u64,
    pub elapsed_sec: u64,
    pub elapsed_rem_num: u64,
    pub base_rate: u64,
    pub calendar_sec: u64,
    pub calendar_rem_num: u64,
    pub epoch_day: u64,
    pub calendar_id: String,
    pub paused: bool,
    pub deficit_steps: u64,
}

impl Default for RationalClock {
    fn default() -> Self {
        Self::new_60hz()
    }
}

impl RationalClock {
    /// Create a default 60 Hz rational clock (`1/60` s per step, calendar rate 60x).
    pub fn new_60hz() -> Self {
        Self {
            tick: Tick(0),
            dt_num: 1,
            dt_den: DEFAULT_FIXED_HZ,
            elapsed_sec: 0,
            elapsed_rem_num: 0,
            base_rate: DEFAULT_BASE_RATE,
            calendar_sec: 0,
            calendar_rem_num: 0,
            epoch_day: 0,
            calendar_id: DEFAULT_CALENDAR_ID.to_string(),
            paused: false,
            deficit_steps: 0,
        }
    }

    /// Create a rational clock with custom step `dt_num / dt_den`.
    pub fn with_step(dt_num: u64, dt_den: u64) -> Result<Self, ClockError> {
        if dt_den == 0 {
            return Err(ClockError::InvalidDenominator);
        }
        let mut clock = Self::new_60hz();
        clock.dt_num = dt_num;
        clock.dt_den = dt_den;
        Ok(clock)
    }

    /// Pause or resume world time progression.
    pub fn set_paused(&mut self, paused: bool) {
        self.paused = paused;
    }

    /// Whether world progression is currently paused.
    pub fn is_paused(&self) -> bool {
        self.paused
    }

    /// Record overload deficit steps without silently warping simulation time.
    pub fn record_deficit(&mut self, dropped_steps: u64) {
        self.deficit_steps = self.deficit_steps.saturating_add(dropped_steps);
    }

    /// Advance by exactly one rational fixed step unless paused.
    pub fn step_once(&mut self) -> Option<Step> {
        if self.paused || self.dt_den == 0 {
            return None;
        }
        let den = u128::from(self.dt_den);

        let next_num = u128::from(self.elapsed_rem_num) + u128::from(self.dt_num);
        let add_sec = (next_num / den) as u64;
        let rem_num = (next_num % den) as u64;
        self.elapsed_sec = self.elapsed_sec.saturating_add(add_sec);
        self.elapsed_rem_num = rem_num;

        let cal_num = u128::from(self.calendar_rem_num)
            + u128::from(self.dt_num).saturating_mul(u128::from(self.base_rate));
        let add_cal_sec = (cal_num / den) as u64;
        let cal_rem = (cal_num % den) as u64;
        self.calendar_sec = self.calendar_sec.saturating_add(add_cal_sec);
        self.calendar_rem_num = cal_rem;

        self.tick = self.tick.next();
        Some(Step {
            tick: self.tick.0,
            dt_num: self.dt_num,
            dt_den: self.dt_den,
        })
    }

    /// Advance by `steps` fixed steps; returns an empty vector while paused.
    pub fn advance_steps(&mut self, steps: u64) -> Vec<Step> {
        if self.paused || steps == 0 {
            return Vec::new();
        }
        let cap = usize::try_from(steps).unwrap_or(0).min(4096);
        let mut out = Vec::with_capacity(cap);
        for _ in 0..steps {
            if let Some(step) = self.step_once() {
                out.push(step);
            } else {
                break;
            }
        }
        out
    }

    /// True if accumulated elapsed time is an exact integer number of seconds.
    pub fn is_exact_whole_second(&self) -> bool {
        self.elapsed_rem_num == 0
    }

    /// Exact reduced rational `(numerator, denominator)` of total elapsed real seconds.
    pub fn elapsed_rational(&self) -> (u128, u128) {
        let den = u128::from(self.dt_den.max(1));
        let num = u128::from(self.elapsed_sec)
            .saturating_mul(den)
            .saturating_add(u128::from(self.elapsed_rem_num));
        let g = gcd_u128(num, den);
        if g == 0 {
            (0, 1)
        } else {
            (num / g, den / g)
        }
    }

    /// Current derived calendar date.
    pub fn calendar_date(&self) -> CalendarDate {
        derive_calendar_date(self.calendar_sec, self.epoch_day, &self.calendar_id)
    }
}

fn gcd_u128(mut a: u128, mut b: u128) -> u128 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

/// Hybrid combat time-dilation mode matching `CombatClockController.js`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum CombatClockMode {
    Realtime,
    ActivePause,
    TurnBased,
}

impl Default for CombatClockMode {
    fn default() -> Self {
        Self::Realtime
    }
}

/// Outcome of one `CombatClock::advance` call.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct CombatClockStep {
    pub sim_ms: u64,
    pub dt_ms: u64,
    pub rounds_crossed: u64,
}

/// Hybrid combat clock controller aligned with `src/combat/hybrid/CombatClockController.js`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CombatClock {
    pub mode: CombatClockMode,
    pub sim_ms: u64,
    pub remainder: f64,
}

impl Default for CombatClock {
    fn default() -> Self {
        Self::new(CombatClockMode::Realtime)
    }
}

impl CombatClock {
    /// Create a new combat clock at `sim_ms = 0`.
    pub fn new(mode: CombatClockMode) -> Self {
        Self {
            mode,
            sim_ms: 0,
            remainder: 0.0,
        }
    }

    /// Switch combat time mode. Non-realtime modes require host authorization.
    pub fn set_mode(
        &mut self,
        mode: CombatClockMode,
        authorized: bool,
    ) -> Result<CombatClockMode, ClockError> {
        if !authorized && mode != CombatClockMode::Realtime {
            return Err(ClockError::UnauthorizedModeChange);
        }
        self.mode = mode;
        Ok(mode)
    }

    /// Advance combat simulation time by `real_dt_ms`, honoring active-pause dilation (`0.05x`),
    /// planning freeze (`0x`), remainder accumulation, and 6-second round boundaries.
    pub fn advance(
        &mut self,
        real_dt_ms: f64,
        planning: bool,
        speed: f64,
    ) -> Result<CombatClockStep, ClockError> {
        if !real_dt_ms.is_finite() || real_dt_ms < 0.0 || !speed.is_finite() {
            return Err(ClockError::InvalidInput("real_dt_ms and speed must be finite and non-negative"));
        }
        let rate = match self.mode {
            CombatClockMode::Realtime => 1.0,
            CombatClockMode::ActivePause => {
                if planning {
                    0.0
                } else {
                    0.05
                }
            }
            CombatClockMode::TurnBased => {
                if planning {
                    0.0
                } else {
                    speed.clamp(1.0, 2.5)
                }
            }
        };

        let scaled = real_dt_ms * rate + self.remainder;
        let dt_ms_f = (scaled + 1e-10).floor();
        if !dt_ms_f.is_finite() || dt_ms_f < 0.0 || dt_ms_f > (u64::MAX as f64) {
            return Err(ClockError::Overflow);
        }
        let dt_ms = dt_ms_f as u64;
        let next_sim_ms = self.sim_ms.checked_add(dt_ms).ok_or(ClockError::Overflow)?;
        let rounds_crossed = (next_sim_ms / COMBAT_ROUND_MS)
            .saturating_sub(self.sim_ms / COMBAT_ROUND_MS);
        self.remainder = (scaled - (dt_ms as f64)).max(0.0);
        self.sim_ms = next_sim_ms;

        Ok(CombatClockStep {
            sim_ms: next_sim_ms,
            dt_ms,
            rounds_crossed,
        })
    }

    /// Restore a saved state after validating invariants (`0.0 <= remainder < 1.0`).
    pub fn restore(&mut self, mode: CombatClockMode, sim_ms: u64, remainder: f64) -> Result<(), ClockError> {
        if !remainder.is_finite() || remainder < 0.0 || remainder >= 1.0 {
            return Err(ClockError::InvalidInput("remainder must be in [0.0, 1.0)"));
        }
        self.mode = mode;
        self.sim_ms = sim_ms;
        self.remainder = remainder;
        Ok(())
    }
}

/// Authoritative fixed-tick world clock with exact integer sub-tick accumulation.
///
/// Retains 100% backwards compatibility with all M1 `WorldClock` fields and methods
/// while ensuring any time-slicing of elapsed time produces the exact same sequence
/// of discrete logical ticks and remainder carry across save/restore.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WorldClock {
    pub tick: u64,
    pub dt_ms: u32,
    pub ticks_per_day: u64,
    pub day: u64,
    pub season: Season,
    pub base_ambient_temp_c: f32,
    /// Exact sub-tick remainder in `1 / SUBTICK_UNITS_PER_SECOND` second units
    /// (`0 <= subtick_accum_units < dt_ms * SUBTICK_UNITS_PER_MS`).
    #[serde(default)]
    pub subtick_accum_units: u64,
}

impl Default for WorldClock {
    fn default() -> Self {
        Self::new(50, 24_000)
    }
}

impl WorldClock {
    /// Create a new world clock starting at tick 0, day 0, Spring.
    pub fn new(dt_ms: u32, ticks_per_day: u64) -> Self {
        Self {
            tick: 0,
            dt_ms: dt_ms.max(1),
            ticks_per_day: ticks_per_day.max(1),
            day: 0,
            season: Season::Spring,
            base_ambient_temp_c: DEFAULT_BASE_AMBIENT_TEMP_C,
            subtick_accum_units: 0,
        }
    }

    /// Exact sub-tick units corresponding to one logical tick (`dt_ms` milliseconds).
    pub fn units_per_tick(&self) -> u64 {
        u64::from(self.dt_ms.max(1)).saturating_mul(SUBTICK_UNITS_PER_MS)
    }

    /// Fixed duration of one discrete logical tick in seconds.
    pub fn tick_dt_seconds(&self) -> f64 {
        f64::from(self.dt_ms.max(1)) / 1000.0
    }

    /// Accumulate exact sub-tick units (`1 / SUBTICK_UNITS_PER_SECOND` s) and return
    /// how many whole logical ticks have matured, keeping the exact remainder.
    ///
    /// Does NOT advance `self.tick` directly so callers (e.g. `SeedSession`) can
    /// step each matured logical tick one-by-one in order.
    pub fn accumulate_units(&mut self, delta_units: u128) -> u64 {
        if delta_units == 0 {
            return 0;
        }
        let per_tick = u128::from(self.units_per_tick().max(1));
        let total = u128::from(self.subtick_accum_units).saturating_add(delta_units);
        let whole_ticks = (total / per_tick).min(u128::from(u64::MAX)) as u64;
        self.subtick_accum_units = (total % per_tick) as u64;
        whole_ticks
    }

    /// Accumulate an integer millisecond slice and return the number of matured whole ticks.
    pub fn accumulate_ms(&mut self, dt_ms: u32) -> u64 {
        if dt_ms == 0 {
            return 0;
        }
        let units = u128::from(dt_ms).saturating_mul(u128::from(SUBTICK_UNITS_PER_MS));
        self.accumulate_units(units)
    }

    /// Accumulate an exact rational duration `dt_num_s / dt_den_s` seconds (for example,
    /// `steps / 60` for fixed 60 Hz steps) and return the number of matured whole ticks.
    pub fn accumulate_rational_seconds(
        &mut self,
        dt_num_s: u64,
        dt_den_s: u64,
    ) -> Result<u64, ClockError> {
        if dt_den_s == 0 {
            return Err(ClockError::InvalidDenominator);
        }
        if dt_num_s == 0 {
            return Ok(0);
        }
        let scaled = u128::from(dt_num_s).saturating_mul(u128::from(SUBTICK_UNITS_PER_SECOND));
        let units = scaled / u128::from(dt_den_s);
        Ok(self.accumulate_units(units))
    }

    /// Accumulate a floating-point millisecond slice safely into exact sub-tick units.
    /// Non-finite or non-positive inputs are ignored cleanly (`0` ticks).
    pub fn accumulate_ms_f64(&mut self, delta_ms: f64) -> u64 {
        if !delta_ms.is_finite() || delta_ms <= 0.0 {
            return 0;
        }
        let raw_units = (delta_ms * (SUBTICK_UNITS_PER_MS as f64)).round();
        if !raw_units.is_finite() || raw_units <= 0.0 {
            return 0;
        }
        let clamped = raw_units.min(u128::MAX as f64) as u128;
        self.accumulate_units(clamped)
    }

    /// Exact total simulated time in seconds including any sub-tick remainder.
    pub fn total_sim_seconds(&self) -> f64 {
        let whole_s = (self.tick as f64) * self.tick_dt_seconds();
        let rem_s = (self.subtick_accum_units as f64) / (SUBTICK_UNITS_PER_SECOND as f64);
        whole_s + rem_s
    }

    /// Time of day in hours `[0.0, 24.0)`.
    pub fn time_of_day_hours(&self) -> f64 {
        f64::from(self.day_phase01()) * 24.0
    }

    /// Advance the clock by `steps` fixed ticks, updating day and season counters.
    pub fn advance(&mut self, steps: u64) {
        if steps == 0 {
            return;
        }
        let tpd = self.ticks_per_day.max(1);
        let prev_tick_day = self.tick / tpd;
        self.tick = self.tick.saturating_add(steps);
        let new_tick_day = self.tick / tpd;
        let delta_days = new_tick_day.saturating_sub(prev_tick_day);

        if delta_days > 0 {
            let prev_season_slot = self.day / DAYS_PER_SEASON;
            self.day = self.day.saturating_add(delta_days);
            let new_season_slot = self.day / DAYS_PER_SEASON;
            let season_steps = new_season_slot.saturating_sub(prev_season_slot);
            if season_steps > 0 {
                self.season = self.season.advance_by(season_steps);
            }
        }
    }

    /// Normalized time-of-day phase in `[0.0, 1.0)` where `0.0` is midnight and `0.5` is noon.
    pub fn day_phase01(&self) -> f32 {
        let tpd = self.ticks_per_day.max(1);
        let tick_in_day = self.tick % tpd;
        (tick_in_day as f64 / tpd as f64) as f32
    }

    /// Smooth ambient temperature in degrees Celsius varying by diurnal phase and season.
    pub fn ambient_temp_c(&self) -> f32 {
        let phase = self.day_phase01();
        // Peak warmth occurs in early afternoon (~0.58); coolest just before dawn (~0.08).
        let diurnal_angle = (phase - 0.58) * TAU;
        let diurnal_delta_c = diurnal_angle.cos() * 6.0;
        self.base_ambient_temp_c + self.season.temp_offset_c() + diurnal_delta_c
    }

    /// Total simulated elapsed time in milliseconds.
    pub fn elapsed_ms(&self) -> u64 {
        self.tick.saturating_mul(u64::from(self.dt_ms))
    }
}
