//! Seat 407A Rust acceptance tests (`C`):
//! Verifies order-invariant city grading, multi-level independent spans,
//! bridge navigation clearance, doorstep cliff prevention, heavy-rain gravity
//! drainage, bandwidth material blending, and outer wild reserve/grounding rules.

use seed_core::city_grading::{
    grade, pilot_city_grading_plan, GradingError, SpanKind, TerrainField,
    AVATAR_MAX_STEP_UP_MM, HARBOR_BRIDGE_NAV_CLEAR_MM, PILOT_TIER_DATUMS_MM,
};
use seed_core::drainage::{
    pilot_drainage_branches, solve_drainage, DrainageError, HEAVY_STORM_INTENSITY_MM_HR,
};
use seed_core::terrain_blend::{blend_surface_weights, smootherstep, smoothstep, BlendBandwidth};

#[test]
fn wp_407a_order_invariant_grading_and_multi_level_spans() {
    let terrain = TerrainField::default();
    let plan_a = pilot_city_grading_plan();

    let mut plan_b = pilot_city_grading_plan();
    plan_b.terraces.reverse();
    plan_b.ramps.reverse();
    plan_b.retaining_walls.reverse();
    plan_b.bridges.reverse();
    plan_b.foundations.reverse();
    plan_b.multi_level_spans.reverse();
    plan_b.reserves.reverse();
    plan_b.drainage_branches.reverse();

    let bands_a = grade(&plan_a, &terrain).expect("canonical pilot plan must grade cleanly");
    let bands_b = grade(&plan_b, &terrain).expect("reversed pilot plan must grade cleanly");

    assert_eq!(bands_a, bands_b, "grading must be strictly order-invariant");
    assert_eq!(bands_a.terraces.len(), PILOT_TIER_DATUMS_MM.len());

    // Multi-level independent span check: upper overpass does NOT flatten down to lower tier
    let spans = bands_a.sample_spans(&terrain, 220_000, 750_000);
    assert_eq!(spans.len(), 2);
    assert_eq!(spans[0].kind, SpanKind::Terrace);
    assert_eq!(spans[0].floor_y_mm, 38_000);
    assert_eq!(spans[1].kind, SpanKind::UpperPass);
    assert_eq!(spans[1].floor_y_mm, 78_000);

    // Harbor bridge clearance check (ships pass freely beneath deck)
    assert_eq!(bands_a.bridge_clearances.len(), 1);
    assert!(bands_a.bridge_clearances[0].nav_clearance_mm >= HARBOR_BRIDGE_NAV_CLEAR_MM);
}

#[test]
fn wp_407a_counterexamples_doorstep_bridge_upper_flatten_and_slope() {
    let terrain = TerrainField::default();

    // 1. Doorstep cliff counterexample
    let mut bad_door = pilot_city_grading_plan();
    bad_door.foundations[0].floor_y_mm = 13_500; // 1.5m cliff above 12m Tier 1
    let err = grade(&bad_door, &terrain).expect_err("doorstep cliff must be rejected");
    assert!(matches!(
        err,
        GradingError::DoorstepCliff {
            max_step_mm: AVATAR_MAX_STEP_UP_MM,
            ..
        }
    ));

    // 2. Low bridge blocking ship navigation counterexample
    let mut bad_bridge = pilot_city_grading_plan();
    bad_bridge.bridges[0].deck_y_mm = 9_500; // soffit 7.5m < 8.5m required
    let err = grade(&bad_bridge, &terrain).expect_err("low bridge must be rejected");
    assert!(matches!(err, GradingError::BridgeClearanceBlocked { .. }));

    // 3. Upper city flattened into lower ground counterexample
    let mut bad_upper = pilot_city_grading_plan();
    bad_upper.multi_level_spans[0].floor_y_mm = 40_000; // soffit 38m == lower 38m (< 6m clearance)
    let err = grade(&bad_upper, &terrain).expect_err("flattened upper span must be rejected");
    assert!(matches!(err, GradingError::UpperCityFlattened { .. }));

    // 4. Steep ramp exceeding 26.57 deg counterexample
    let mut bad_ramp = pilot_city_grading_plan();
    bad_ramp.ramps[0].end_xyz_mm = [104_000, 62_000, 516_000]; // 50m rise over 20m run
    let err = grade(&bad_ramp, &terrain).expect_err("steep ramp must be rejected");
    assert!(matches!(err, GradingError::SlopeExceeded { .. }));
}

#[test]
fn wp_407a_heavy_rain_drainage_and_counterexamples() {
    let branches = pilot_drainage_branches();
    let report =
        solve_drainage(&branches, HEAVY_STORM_INTENSITY_MM_HR).expect("pilot drainage must pass");
    assert!(report.zero_baked_static_water);
    assert!(report.all_containers_start_dry);
    assert_eq!(report.branches.len(), 2);
    assert_eq!(report.branches[0].terminal_outlet, "harbor_bay_open_sea_boundary");
    assert_eq!(report.branches[1].terminal_outlet, "harbor_bay_open_sea_boundary");

    // Uphill flow counterexample
    let mut uphill = pilot_drainage_branches();
    uphill[0].nodes[2].head_y_mm = 140_000; // higher than previous 136m
    assert!(matches!(
        solve_drainage(&uphill, HEAVY_STORM_INTENSITY_MM_HR),
        Err(DrainageError::UphillFlow { .. })
    ));

    // Trapped basin without sea outlet counterexample
    let mut trapped = pilot_drainage_branches();
    trapped[0].nodes.pop(); // remove harbor sea boundary
    assert!(matches!(
        solve_drainage(&trapped, HEAVY_STORM_INTENSITY_MM_HR),
        Err(DrainageError::MissingSeaOutlet { .. })
    ));

    // Undersized storm culvert overflow counterexample
    let mut undersized = pilot_drainage_branches();
    undersized[0].nodes[1].capacity_lps = 100.0;
    assert!(matches!(
        solve_drainage(&undersized, HEAVY_STORM_INTENSITY_MM_HR),
        Err(DrainageError::StormOverflow { .. })
    ));
}

#[test]
fn wp_407a_terrain_blend_and_outer_wild_grounding() {
    let terrain = TerrainField::default();
    let bands = grade(&pilot_city_grading_plan(), &terrain).expect("pilot plan grades");

    // Smoothstep and bandwidth blend normalization
    assert!((smoothstep(0.0, 1.0, 0.5) - 0.5).abs() < 1e-9);
    assert!((smootherstep(0.0, 1.0, 0.5) - 0.5).abs() < 1e-9);
    let blend = blend_surface_weights(38_000, 4.0, 500, 400, 0, &BlendBandwidth::default());
    let sum: f64 = blend.weights.values().sum();
    assert!((sum - 1.0).abs() < 1e-6);

    // Wild spawn inside reserve is rejected
    let inside = bands.check_wild_spawn_allowed("wild_boar_01", 0, 500_000);
    assert!(matches!(inside, Err(GradingError::WildSpawnInsideReserve { .. })));

    // Wild grass block outside reserve: flush passes, floating fails
    let (ground_y, _, _) = bands.sample_base_ground_mm(&terrain, 1_050_000, 700_000);
    let ok_grass = bands.validate_wild_prop_grounding(
        &terrain,
        "wild_grass_01",
        1_050_000,
        700_000,
        ground_y,
    );
    assert!(ok_grass.is_ok());

    let floating = bands.validate_wild_prop_grounding(
        &terrain,
        "wild_grass_float",
        1_050_000,
        700_000,
        ground_y + 250,
    );
    assert!(matches!(floating, Err(GradingError::FloatingWildProp { .. })));
}
