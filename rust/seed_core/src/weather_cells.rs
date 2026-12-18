//! Deterministic weather cell simulation for Chronicles of the Cinder Crown (Wave 212B).
//!
//! Provides pure, replay-stable regional climate evaluation (`climate`) and stateful
//! snowpack/meltwater stepping (`step_weather_cell`). Enforces the hard architectural
//! invariant that sheltered indoor locations (`roof_cover_01 >= 0.99`) accumulate
//! strictly `0.0` m snow, receive `0.0` mm/h rain and snow flux, and emit `0` mg/s
//! meltwater flux.

use crate::clock::Season;
use crate::rng::compute_deterministic_hash128;
use serde::{Deserialize, Serialize};
use std::f32::consts::{FRAC_PI_2, PI, TAU};

/// Roof cover threshold at or above which a cell is strictly sheltered indoors.
pub const INDOOR_ROOF_THRESHOLD: f32 = 0.99;

/// Freezing point in degrees Celsius for rain/snow phase partitioning.
pub const FREEZING_TEMP_C: f32 = 0.0;

/// Standard dry atmospheric lapse rate in degrees Celsius per meter of elevation.
const LAPSE_RATE_C_PER_M: f32 = 0.0065;

/// Snow-water-equivalent density ratio (snowpack water mass per meter depth over 1 m^2,
/// in milligrams: 1 m of 150 kg/m^3 snowpack = 150_000_000 mg water per m^2).
const SNOW_SWE_MG_PER_M3: f64 = 150_000_000.0;

/// Deterministic regional climate descriptor driving `climate(...)`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WeatherRegion {
    pub region_id: String,
    pub world_seed: String,
    pub latitude_deg: f32,
    pub elevation_m: f32,
    pub base_temp_c: f32,
    pub season: Season,
    pub ticks_per_day: u64,
    /// Prevailing wind direction vector (normalized internally; supports opposite directions).
    pub base_wind_dir: [f32; 3],
    pub base_wind_speed_mps: f32,
    /// Optional period (in ticks) after which prevailing wind reverses sign (`0` = no reversal).
    pub wind_reversal_period_ticks: u64,
    pub humidity_01: f32,
    pub precipitation_bias_01: f32,
    /// Snow depth (meters) accumulated per mm of liquid-equivalent snowfall.
    pub snow_accumulation_rate_m_per_mm: f32,
    /// Surface area (m^2) of the weather cell used to compute meltwater flux in mg/s.
    pub cell_area_m2: f32,
    /// Baseline snowpack depth (m) present before the queried tick (for meltwater evaluation).
    pub initial_snow_m: f32,
}

impl Default for WeatherRegion {
    fn default() -> Self {
        Self {
            region_id: "cinder_highlands".to_string(),
            world_seed: "cinder_crown_default".to_string(),
            latitude_deg: 45.0,
            elevation_m: 120.0,
            base_temp_c: 12.0,
            season: Season::Spring,
            ticks_per_day: 24_000,
            base_wind_dir: [1.0, 0.0, 0.25],
            base_wind_speed_mps: 5.5,
            wind_reversal_period_ticks: 0,
            humidity_01: 0.55,
            precipitation_bias_01: 0.45,
            snow_accumulation_rate_m_per_mm: 0.0012,
            cell_area_m2: 1.0,
            initial_snow_m: 0.0,
        }
    }
}

impl WeatherRegion {
    /// Construct a region with custom ID, seed, base temperature, and season.
    pub fn new(
        region_id: impl Into<String>,
        world_seed: impl Into<String>,
        base_temp_c: f32,
        season: Season,
    ) -> Self {
        Self {
            region_id: region_id.into(),
            world_seed: world_seed.into(),
            base_temp_c,
            season,
            ..Self::default()
        }
    }
}

/// Deterministic weather state snapshot returned by `climate(...)`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WeatherFrame {
    pub region_id: String,
    pub tick: u64,
    pub wind_vector: [f32; 3],
    pub wind_speed_mps: f32,
    pub solar_elevation_rad: f32,
    pub solar_intensity_01: f32,
    pub cloud_cover_01: f32,
    pub rain_flux_mm_h: f32,
    pub snow_flux_mm_h: f32,
    pub temperature_c: f32,
    pub roof_shelter_01: f32,
    pub is_indoors: bool,
    pub snow_accumulation_m: f32,
    pub meltwater_flux_mg_s: u64,
}

/// Persistent snowpack accumulator for multi-tick weather cell simulation.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct WeatherCellState {
    pub snow_depth_m: f32,
    pub total_meltwater_mg: u64,
    pub last_tick: Option<u64>,
}

fn sanitize_unit(value: f32) -> f32 {
    if !value.is_finite() {
        return 0.0;
    }
    value.clamp(0.0, 1.0)
}

fn sanitize_non_negative(value: f32) -> f32 {
    if !value.is_finite() || value < 0.0 {
        return 0.0;
    }
    value
}

fn region_phase_offset_rad(region: &WeatherRegion) -> f32 {
    let key = format!(
        "cinder:weather_cell:v1|ws={}|reg={}",
        region.world_seed.trim(),
        region.region_id.trim()
    );
    let hex = compute_deterministic_hash128(&key);
    let word = u32::from_str_radix(&hex[0..8], 16).unwrap_or(0);
    let unit = (word as f64) / (u32::MAX as f64);
    (unit as f32) * TAU
}

fn normalize_vec3(v: [f32; 3]) -> [f32; 3] {
    let x = if v[0].is_finite() { v[0] } else { 1.0 };
    let y = if v[1].is_finite() { v[1] } else { 0.0 };
    let z = if v[2].is_finite() { v[2] } else { 0.0 };
    let mag_sq = x * x + y * y + z * z;
    if mag_sq <= 1e-10 {
        return [1.0, 0.0, 0.0];
    }
    let inv = mag_sq.sqrt().recip();
    [x * inv, y * inv, z * inv]
}

fn season_solar_declination_rad(season: Season) -> f32 {
    match season {
        Season::Spring => 0.0,
        Season::Summer => 23.44_f32.to_radians(),
        Season::Autumn => 0.0,
        Season::Winter => (-23.44_f32).to_radians(),
    }
}

/// Evaluate the deterministic regional weather frame at `(region, tick, roof_cover_01)`.
///
/// Hard invariant:
/// - Whenever `roof_cover_01 >= 0.99` (indoors), `rain_flux_mm_h == 0.0`,
///   `snow_flux_mm_h == 0.0`, `snow_accumulation_m == 0.0`, and `meltwater_flux_mg_s == 0`.
pub fn climate(region: &WeatherRegion, tick: u64, roof_cover_01: f32) -> WeatherFrame {
    let shelter = sanitize_unit(roof_cover_01);
    let is_indoors = shelter >= INDOOR_ROOF_THRESHOLD;
    let exposure = if is_indoors { 0.0 } else { 1.0 - shelter };

    let tpd = region.ticks_per_day.max(1);
    let day_phase = ((tick % tpd) as f64 / (tpd as f64)) as f32;
    let phase_offset = region_phase_offset_rad(region);
    let macro_time = ((tick as f64) / (tpd as f64)) as f32;

    // 1. Solar elevation & intensity
    let lat_rad = region.latitude_deg.clamp(-85.0, 85.0).to_radians();
    let decl_rad = season_solar_declination_rad(region.season);
    let hour_angle = (day_phase - 0.5) * TAU;
    let sin_elev = (lat_rad.sin() * decl_rad.sin()
        + lat_rad.cos() * decl_rad.cos() * hour_angle.cos())
    .clamp(-1.0, 1.0);
    let solar_elevation_rad = sin_elev.asin().clamp(-FRAC_PI_2, FRAC_PI_2);
    let raw_solar = sin_elev.max(0.0);

    // 2. Deterministic cloud cover in [0, 1]
    let humidity = sanitize_unit(region.humidity_01);
    let precip_bias = sanitize_unit(region.precipitation_bias_01);
    let cloud_wave = 0.5
        + 0.30 * (macro_time * 1.15 + phase_offset).sin()
        + 0.20 * (macro_time * 2.73 + phase_offset * 1.7).cos();
    let cloud_cover_01 = (0.35 * humidity + 0.35 * precip_bias + 0.30 * cloud_wave).clamp(0.0, 1.0);

    let solar_intensity_01 = if is_indoors {
        0.0
    } else {
        (raw_solar * (1.0 - 0.72 * cloud_cover_01) * exposure).clamp(0.0, 1.0)
    };

    // 3. Temperature (Celsius)
    let base_temp = if region.base_temp_c.is_finite() {
        region.base_temp_c
    } else {
        12.0
    };
    let elev_m = if region.elevation_m.is_finite() {
        region.elevation_m.max(0.0)
    } else {
        0.0
    };
    let diurnal_swing = ((day_phase - 0.58) * TAU).cos() * 5.5 * (1.0 - 0.35 * cloud_cover_01);
    let synoptic_swing = (macro_time * 0.65 + phase_offset * 0.5).sin() * 2.0;
    let temperature_c =
        base_temp + region.season.temp_offset_c() - (elev_m * LAPSE_RATE_C_PER_M)
            + diurnal_swing
            + synoptic_swing;

    // 4. Deterministic wind vector (supports opposite & reversing wind directions)
    let mut wind_dir = normalize_vec3(region.base_wind_dir);
    if region.wind_reversal_period_ticks > 0 {
        let half_cycles = tick / region.wind_reversal_period_ticks;
        if half_cycles % 2 == 1 {
            wind_dir = [-wind_dir[0], -wind_dir[1], -wind_dir[2]];
        }
    }
    let gust_factor = 0.85
        + 0.20 * (macro_time * 3.1 + phase_offset).sin()
        + 0.10 * (macro_time * 7.3 + phase_offset * 2.1).cos();
    let base_speed = sanitize_non_negative(region.base_wind_speed_mps);
    let wind_speed_mps = if is_indoors {
        0.0
    } else {
        (base_speed * gust_factor.max(0.15) * (0.25 + 0.75 * exposure)).max(0.0)
    };
    let wind_vector = [
        wind_dir[0] * wind_speed_mps,
        wind_dir[1] * wind_speed_mps,
        wind_dir[2] * wind_speed_mps,
    ];

    // 5. Precipitation, snow accumulation, and meltwater flux
    let (rain_flux_mm_h, snow_flux_mm_h, snow_accumulation_m, meltwater_flux_mg_s) = if is_indoors
    {
        // HARD INVARIANT: strictly zero rain, snow, accumulation, and meltwater indoors.
        (0.0_f32, 0.0_f32, 0.0_f32, 0_u64)
    } else {
        let precip_potential = ((cloud_cover_01 - 0.35) / 0.65).clamp(0.0, 1.0);
        let intensity_mm_h =
            precip_potential * (2.0 + 18.0 * precip_bias) * (0.6 + 0.4 * humidity) * exposure;

        let (rain_mm_h, snow_mm_h) = if temperature_c <= FREEZING_TEMP_C {
            (0.0, intensity_mm_h)
        } else if temperature_c < 2.0 {
            let rain_frac = (temperature_c / 2.0).clamp(0.0, 1.0);
            (intensity_mm_h * rain_frac, intensity_mm_h * (1.0 - rain_frac))
        } else {
            (intensity_mm_h, 0.0)
        };

        let accum_rate = sanitize_non_negative(region.snow_accumulation_rate_m_per_mm);
        let base_snow = sanitize_non_negative(region.initial_snow_m) * exposure;
        let fresh_snow_m = snow_mm_h * accum_rate;

        // Melt occurs above freezing using degree-hour melt coefficient.
        let melt_m_per_s = if temperature_c > FREEZING_TEMP_C {
            let deg_above = temperature_c - FREEZING_TEMP_C;
            // ~0.0000012 m/s per degree C above freezing (approx 4.3 mm/h/C snowpack depth melt)
            (deg_above * 0.000_001_2 * (0.5 + 0.5 * solar_intensity_01)).max(0.0)
        } else {
            0.0
        };

        let available_snow_m = base_snow + fresh_snow_m;
        let melted_step_m = (melt_m_per_s * 60.0).min(available_snow_m);
        let net_snow_m = (available_snow_m - melted_step_m).max(0.0);

        let area_m2 = sanitize_non_negative(region.cell_area_m2).max(0.01) as f64;
        let effective_melt_rate_m_s = if available_snow_m > 0.0 {
            (melted_step_m / 60.0) as f64
        } else {
            0.0
        };
        let melt_mg_s = (effective_melt_rate_m_s * area_m2 * SNOW_SWE_MG_PER_M3)
            .round()
            .max(0.0) as u64;

        (rain_mm_h, snow_mm_h, net_snow_m, melt_mg_s)
    };

    // Ensure PI is referenced cleanly without dead-code warnings if needed
    let _ = PI;

    WeatherFrame {
        region_id: region.region_id.clone(),
        tick,
        wind_vector,
        wind_speed_mps,
        solar_elevation_rad,
        solar_intensity_01,
        cloud_cover_01,
        rain_flux_mm_h,
        snow_flux_mm_h,
        temperature_c,
        roof_shelter_01: shelter,
        is_indoors,
        snow_accumulation_m,
        meltwater_flux_mg_s,
    }
}

/// Advance a persistent `WeatherCellState` across `dt_sec` seconds at `tick`,
/// accumulating snowpack outdoors and releasing conserved meltwater above freezing.
/// Enforces the hard invariant that indoors (`roof_cover_01 >= 0.99`) snow depth is `0.0` m.
pub fn step_weather_cell(
    state: &mut WeatherCellState,
    region: &WeatherRegion,
    tick: u64,
    dt_sec: f32,
    roof_cover_01: f32,
) -> WeatherFrame {
    let safe_dt = sanitize_non_negative(dt_sec);
    let shelter = sanitize_unit(roof_cover_01);
    let mut region_with_snow = region.clone();
    region_with_snow.initial_snow_m = if shelter >= INDOOR_ROOF_THRESHOLD {
        0.0
    } else {
        sanitize_non_negative(state.snow_depth_m)
    };

    let mut frame = climate(&region_with_snow, tick, shelter);
    if frame.is_indoors {
        state.snow_depth_m = 0.0;
        state.last_tick = Some(tick);
        frame.snow_accumulation_m = 0.0;
        frame.rain_flux_mm_h = 0.0;
        frame.snow_flux_mm_h = 0.0;
        frame.meltwater_flux_mg_s = 0;
        return frame;
    }

    let dt_hours = safe_dt / 3_600.0;
    let accum_rate = sanitize_non_negative(region.snow_accumulation_rate_m_per_mm);
    let added_snow_m = frame.snow_flux_mm_h * dt_hours * accum_rate;
    let total_before_melt = sanitize_non_negative(state.snow_depth_m) + added_snow_m;

    let area_m2 = sanitize_non_negative(region.cell_area_m2).max(0.01) as f64;
    let melt_depth_m = if frame.temperature_c > FREEZING_TEMP_C && safe_dt > 0.0 {
        let rate_m_s = (frame.temperature_c - FREEZING_TEMP_C)
            * 0.000_001_2
            * (0.5 + 0.5 * frame.solar_intensity_01);
        (rate_m_s * safe_dt).min(total_before_melt)
    } else {
        0.0
    };

    state.snow_depth_m = (total_before_melt - melt_depth_m).max(0.0);
    let melted_mg = ((melt_depth_m as f64) * area_m2 * SNOW_SWE_MG_PER_M3)
        .round()
        .max(0.0) as u64;
    state.total_meltwater_mg = state.total_meltwater_mg.saturating_add(melted_mg);
    state.last_tick = Some(tick);

    frame.snow_accumulation_m = state.snow_depth_m;
    frame.meltwater_flux_mg_s = if safe_dt > 0.0 {
        ((melted_mg as f64) / (safe_dt as f64)).round().max(0.0) as u64
    } else {
        0
    };
    frame
}
