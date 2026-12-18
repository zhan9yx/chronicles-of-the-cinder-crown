//! Integration tests for M2 Wave 212 Seat 212B:
//! Weather Cells, Plant Cycle & Atomic Harvest Lease Guard.
//!
//! Covers:
//! 1. Indoors (`roof_cover_01 >= 0.99`) accumulates strictly 0.0 m snow and 0.0 rain/snow flux.
//! 2. Opposite and reversing deterministic wind vectors.
//! 3. Drought growth stall (0 stage advance when `moisture_01 < min_moisture_01`).
//! 4. Reload / replay day-boundary idempotency (identical stage, zero double-advance).
//! 5. Atomic harvest lease rejection (`RejectCode::PayloadConflict`, 0 yield on duplicate/second actor).
//! 6. Outdoor snow accumulation, warm meltwater flux, and native fixture schema alignment.

use seed_core::clock::Season;
use seed_core::kernel::RejectCode;
use seed_core::plant_cycle::{
    GrowthStage, PlantPlot, StageThresholds, grow, harvest_plot, reset_for_next_cycle,
};
use seed_core::weather_cells::{
    INDOOR_ROOF_THRESHOLD, WeatherCellState, WeatherRegion, climate, step_weather_cell,
};

fn winter_storm_region() -> WeatherRegion {
    let mut region = WeatherRegion::new("frost_ridge", "seed_212b", -6.0, Season::Winter);
    region.elevation_m = 650.0;
    region.humidity_01 = 0.95;
    region.precipitation_bias_01 = 0.90;
    region.base_wind_dir = [1.0, 0.0, 0.0];
    region.base_wind_speed_mps = 12.0;
    region.initial_snow_m = 0.35;
    region
}

/// 1. Hard invariant: Indoors (`roof_cover_01 >= 0.99`) accumulates 0.0 m snow and 0.0 rain/snow flux.
#[test]
fn wp212b_indoors_zero_snow_and_zero_rain() {
    let blizzard = winter_storm_region();

    // Outdoors receives heavy snow flux and accumulates snow.
    let outdoor_snow = climate(&blizzard, 12_000, 0.0);
    assert!(!outdoor_snow.is_indoors);
    assert!(outdoor_snow.temperature_c <= 0.0);
    assert!(outdoor_snow.snow_flux_mm_h > 0.0);
    assert!(outdoor_snow.snow_accumulation_m > 0.0);

    // Indoors at exact threshold (0.99) and full roof (1.0) strictly gets 0.0 snow and 0.0 rain.
    for roof_cover in [INDOOR_ROOF_THRESHOLD, 1.0_f32] {
        let indoor = climate(&blizzard, 12_000, roof_cover);
        assert!(indoor.is_indoors);
        assert_eq!(indoor.rain_flux_mm_h, 0.0);
        assert_eq!(indoor.snow_flux_mm_h, 0.0);
        assert_eq!(indoor.snow_accumulation_m, 0.0);
        assert_eq!(indoor.meltwater_flux_mg_s, 0);
    }

    // Stateful stepping indoors never accumulates snow even over repeated blizzard ticks.
    let mut cell_state = WeatherCellState {
        snow_depth_m: 0.4,
        total_meltwater_mg: 0,
        last_tick: None,
    };
    let stepped = step_weather_cell(&mut cell_state, &blizzard, 12_060, 3_600.0, 1.0);
    assert!(stepped.is_indoors);
    assert_eq!(stepped.snow_accumulation_m, 0.0);
    assert_eq!(stepped.rain_flux_mm_h, 0.0);
    assert_eq!(cell_state.snow_depth_m, 0.0);

    // Warm rainstorm outdoors vs indoors.
    let mut rainstorm = WeatherRegion::new("cinder_valley", "seed_212b", 18.0, Season::Summer);
    rainstorm.humidity_01 = 0.95;
    rainstorm.precipitation_bias_01 = 0.90;
    let outdoor_rain = climate(&rainstorm, 12_000, 0.0);
    let indoor_rain = climate(&rainstorm, 12_000, 0.99);
    assert!(outdoor_rain.rain_flux_mm_h > 0.0);
    assert_eq!(indoor_rain.rain_flux_mm_h, 0.0);
    assert_eq!(indoor_rain.snow_accumulation_m, 0.0);
}

/// 2. Opposite and reversing deterministic wind vectors.
#[test]
fn wp212b_opposite_wind_vectors_and_reversals() {
    let mut east_region = WeatherRegion::new("ridge_wind", "seed_wind_212b", 10.0, Season::Spring);
    east_region.base_wind_dir = [1.0, 0.0, 0.0];
    east_region.base_wind_speed_mps = 8.0;

    let mut west_region = east_region.clone();
    west_region.base_wind_dir = [-1.0, 0.0, 0.0];

    let f_east = climate(&east_region, 4_200, 0.0);
    let f_west = climate(&west_region, 4_200, 0.0);
    let dot_ew = f_east.wind_vector[0] * f_west.wind_vector[0]
        + f_east.wind_vector[1] * f_west.wind_vector[1]
        + f_east.wind_vector[2] * f_west.wind_vector[2];
    assert!(f_east.wind_vector[0] > 0.0);
    assert!(f_west.wind_vector[0] < 0.0);
    assert!(dot_ew < 0.0);
    assert!((f_east.wind_vector[0] + f_west.wind_vector[0]).abs() < 1e-4);

    // Time-based wind reversal across `wind_reversal_period_ticks`.
    let mut reversing = east_region.clone();
    reversing.wind_reversal_period_ticks = 1_000;
    let before_flip = climate(&reversing, 500, 0.0);
    let after_flip = climate(&reversing, 1_500, 0.0);
    assert!(before_flip.wind_vector[0] > 0.0);
    assert!(after_flip.wind_vector[0] < 0.0);

    // Replay determinism check.
    let replay_after = climate(&reversing, 1_500, 0.0);
    assert_eq!(after_flip, replay_after);
}

/// 3. Drought stall halts growth with 0 stage advance, then resumes cleanly when watered.
#[test]
fn wp212b_drought_growth_stall() {
    let mut plot = PlantPlot::new("plot_wheat_01", "ember_wheat", "seed_212b", "cinder_valley");
    plot.min_moisture_01 = 0.30;
    plot.thresholds = StageThresholds {
        sprout_dd: 10.0,
        growing_dd: 30.0,
        mature_dd: 60.0,
        harvestable_dd: 90.0,
    };

    // Drought day 1: moisture below threshold -> 0 advance.
    let drought_step = grow(&mut plot, 25.0, 0.12, 1);
    assert!(drought_step.stalled_by_drought);
    assert!(!drought_step.stage_advanced);
    assert_eq!(drought_step.stage_delta, 0);
    assert_eq!(drought_step.applied_degree_days, 0.0);
    assert_eq!(plot.stage, GrowthStage::Seed);
    assert_eq!(plot.accumulated_degree_days, 0.0);
    assert_eq!(plot.drought_days, 1);

    // Watered days 2..=6: progresses deterministically to Harvestable.
    let s2 = grow(&mut plot, 20.0, 0.80, 2);
    assert!(!s2.stalled_by_drought);
    assert_eq!(plot.stage, GrowthStage::Sprout);

    let _ = grow(&mut plot, 25.0, 0.80, 3);
    assert_eq!(plot.stage, GrowthStage::Growing);

    let _ = grow(&mut plot, 35.0, 0.80, 4);
    assert_eq!(plot.stage, GrowthStage::Mature);

    let s5 = grow(&mut plot, 40.0, 0.85, 5);
    assert!(s5.stage_advanced);
    assert_eq!(plot.stage, GrowthStage::Harvestable);
}

/// 4. Reload / replay idempotency on the same `day_boundary` produces identical stage & zero double-advance.
#[test]
fn wp212b_reload_day_boundary_idempotency() {
    let mut plot = PlantPlot::new("plot_herb_02", "ash_sage", "seed_212b", "cinder_valley");
    let first = grow(&mut plot, 22.0, 0.75, 10);
    assert!(!first.idempotent_replay);
    assert_eq!(plot.stage, GrowthStage::Sprout);
    let saved_dd = plot.accumulated_degree_days;
    let saved_rev = plot.revision;

    // Simulate save + JSON reload.
    let encoded = match serde_json::to_string(&plot) {
        Ok(s) => s,
        Err(err) => panic!("failed to serialize PlantPlot: {err}"),
    };
    let mut reloaded: PlantPlot = match serde_json::from_str(&encoded) {
        Ok(p) => p,
        Err(err) => panic!("failed to deserialize PlantPlot: {err}"),
    };

    // Replay the exact same day_boundary 10 after reload -> zero double-advance.
    let replay = grow(&mut reloaded, 22.0, 0.75, 10);
    assert!(replay.idempotent_replay);
    assert!(!replay.stage_advanced);
    assert_eq!(replay.stage_delta, 0);
    assert_eq!(replay.applied_degree_days, 0.0);
    assert_eq!(reloaded.stage, GrowthStage::Sprout);
    assert_eq!(reloaded.accumulated_degree_days, saved_dd);
    assert_eq!(reloaded.revision, saved_rev);

    // Replaying an even older day_boundary (9) is also a no-op.
    let older = grow(&mut reloaded, 50.0, 0.90, 9);
    assert!(older.idempotent_replay);
    assert_eq!(reloaded.stage, GrowthStage::Sprout);
    assert_eq!(reloaded.accumulated_degree_days, saved_dd);
}

/// 5. Atomic harvest lease: first actor succeeds, duplicate / second actor strictly rejected with PayloadConflict.
#[test]
fn wp212b_atomic_harvest_lease_duplicate_rejection() {
    let mut plot = PlantPlot::new("plot_berry_07", "cinder_berry", "seed_212b", "cinder_valley");
    plot.base_yield_units = 4;

    // Attempting to harvest while still Seed is rejected as Unavailable.
    let early = harvest_plot(&mut plot, "lease_early", "actor_a");
    match early {
        Err(reject) => assert_eq!(reject.code, RejectCode::Unavailable),
        Ok(_) => panic!("expected early harvest on Seed stage to fail"),
    }

    // Grow to Harvestable.
    let _ = grow(&mut plot, 200.0, 0.85, 1);
    assert_eq!(plot.stage, GrowthStage::Harvestable);

    // First actor claims the atomic harvest lease.
    let receipt = match harvest_plot(&mut plot, "lease_001", "actor_a") {
        Ok(r) => r,
        Err(err) => panic!("expected first harvest to succeed: {err}"),
    };
    assert_eq!(receipt.actor_id, "actor_a");
    assert_eq!(receipt.lease_id, "lease_001");
    assert!(receipt.yield_units >= 4);
    assert_eq!(receipt.next_stage, GrowthStage::Dormant);
    assert_eq!(plot.stage, GrowthStage::Dormant);

    // Second actor attempting to harvest the same cycle is strictly rejected with PayloadConflict (0 yield).
    let competing = harvest_plot(&mut plot, "lease_002", "actor_b");
    match competing {
        Err(reject) => assert_eq!(reject.code, RejectCode::PayloadConflict),
        Ok(_) => panic!("expected competing harvest on same cycle to be rejected"),
    }

    // Duplicate retry by actor_a on the same cycle is also rejected with PayloadConflict.
    let duplicate = harvest_plot(&mut plot, "lease_001", "actor_a");
    match duplicate {
        Err(reject) => assert_eq!(reject.code, RejectCode::PayloadConflict),
        Ok(_) => panic!("expected duplicate harvest retry to be rejected"),
    }

    // Next cycle reset clears the lease and allows a fresh growth + harvest cycle.
    assert!(reset_for_next_cycle(&mut plot, 2));
    assert_eq!(plot.harvest_cycle, 2);
    assert_eq!(plot.stage, GrowthStage::Seed);
    let _ = grow(&mut plot, 200.0, 0.85, 3);
    assert_eq!(plot.stage, GrowthStage::Harvestable);
    let second_cycle_receipt = match harvest_plot(&mut plot, "lease_003", "actor_b") {
        Ok(r) => r,
        Err(err) => panic!("expected cycle-2 harvest to succeed: {err}"),
    };
    assert_eq!(second_cycle_receipt.harvest_cycle, 2);
    assert!(second_cycle_receipt.yield_units >= 4);
}

/// 6. Outdoor snow meltwater flux above freezing vs zero indoors.
#[test]
fn wp212b_meltwater_flux_outdoors_vs_indoors() {
    let mut spring_thaw = WeatherRegion::new("thaw_meadow", "seed_212b", 12.0, Season::Spring);
    spring_thaw.initial_snow_m = 0.25;
    spring_thaw.cell_area_m2 = 4.0;

    let outdoor = climate(&spring_thaw, 12_000, 0.0);
    assert!(outdoor.temperature_c > 0.0);
    assert!(outdoor.meltwater_flux_mg_s > 0);

    let indoor = climate(&spring_thaw, 12_000, 0.995);
    assert!(indoor.is_indoors);
    assert_eq!(indoor.meltwater_flux_mg_s, 0);
    assert_eq!(indoor.snow_accumulation_m, 0.0);
}
