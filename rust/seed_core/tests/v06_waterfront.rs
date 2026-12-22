//! WP-060-M (`v0.6.0` Strike 2 Wave 2 — Climbing Streets, Bridges & Harbor `Waterfront` Spatial Solver)
//! verification suite covering:
//! - Strict parsing & cross-validation of `godot/data/capital_waterfront_v06.json` against
//!   `godot/data/capital_composition_v06.json`.
//! - Continuous navigable Harbor -> Bridge `L05` -> Market -> Hydro-Mill `L08` -> Guild `H3` ->
//!   Inner City `L15` -> Acropolis `L17`/`L18`/`L20` connectivity for both `Pedestrian` and `Cart`.
//! - `6..=10` switchback climbing streets, `5..=8 m` market lanes, preserved `14 m` ceremonial
//!   main axis, carriage grade strictly `<= 15%`, and contract-validated staircase landings on all
//!   steeper pedestrian climbs.
//! - Harbor waterfront quays, stone piers & mooring berths, Three-Arch Bridge `L05` (`>= 8.5 m`
//!   nav clearance + carriage approaches), and boat-launch steps (`0.1875 m` riser, `0.375 m`
//!   tread, `>= 2.0 m` landings).
//! - Non-constant 2D harbor bathymetry & directed flow velocity grid (shallow near quays/beaches,
//!   deeper in main central shipping channel).
//! - 100% hydraulic, mooring & fluid port preservation (`Hydro-Mill L08` flumes/sluices/rotors
//!   intact with zero street intrusion) + negative intrusion & determinism tests.

use serde_json::Value;

use seed_core::relief::streets::waterfront::{
    CapitalCorridorMacroField, CapitalWaterfrontPlanV06, MIN_HARBOR_BRIDGE_NAV_CLEAR_M,
    ShorelineSpec, V06_WATERFRONT_GENERATOR_VERSION, V06_WATERFRONT_SCHEMA_VERSION, WaterCellKind,
    solve_capital_waterfront, solve_waterfront,
};
use seed_core::relief::streets::{
    CART_MAX_GRADE, MAIN_AXIS_MIN_WIDTH_Q, MARKET_LANE_MAX_WIDTH_M, MARKET_LANE_MIN_WIDTH_M,
    TravelMode, V06_MAX_SWITCHBACK_CLIMBING_STREETS, V06_MIN_SWITCHBACK_CLIMBING_STREETS,
    bridge_nav_clearance_q, find_route, segment_intrudes_protected_volumes,
    solve_streets_from_composition, street_graph_digest, validate_street_graph,
};
use seed_core::relief::{
    CompositionSpec, HARBOR_BRIDGE_NAV_CLEAR_Q, PARCEL_QUANT_STEP_Q, Q, ReliefError,
    STAIR_LANDING_MIN_Q, STAIR_MAX_RISERS, STAIR_RISER_Q, STAIR_TREAD_Q, StreetEdge, StreetKind,
    meters_to_q,
};

const REAL_V06_COMPOSITION_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");
const REAL_V06_WATERFRONT_JSON: &str =
    include_str!("../../../godot/data/capital_waterfront_v06.json");

fn load_real_specs() -> (CompositionSpec, CapitalWaterfrontPlanV06) {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json valid");
    let wf_plan = CapitalWaterfrontPlanV06::from_json_str(REAL_V06_WATERFRONT_JSON)
        .expect("real capital_waterfront_v06.json valid");
    (comp, wf_plan)
}

#[test]
fn real_capital_waterfront_v06_parses_and_cross_validates_against_composition() {
    let (comp, plan) = load_real_specs();

    assert_eq!(plan.schema_version, V06_WATERFRONT_SCHEMA_VERSION);
    assert_eq!(plan.generator_version, V06_WATERFRONT_GENERATOR_VERSION);
    assert_eq!(plan.coordinate_space, "godot_world_m");
    assert_eq!(plan.waterfront_id, "wf_grand_harbor_bay");

    plan.validate_against_composition(&comp)
        .expect("capital_waterfront_v06.json must cross-validate cleanly against capital_composition_v06.json");

    // Roundtrip serialization preserves exact equality.
    let encoded = plan.to_json_string().expect("serialize waterfront plan");
    let decoded =
        CapitalWaterfrontPlanV06::from_json_str(&encoded).expect("roundtrip waterfront plan");
    assert_eq!(plan, decoded);

    // Standalone CompositionSpec street solver also works directly with zero errors.
    let field = CapitalCorridorMacroField;
    let comp_graph = solve_streets_from_composition(&comp, None, &field)
        .expect("solve_streets_from_composition must succeed");
    validate_street_graph(&comp_graph).expect("composition street graph valid");
    assert!(comp_graph.edges.len() >= comp.street_frontages.len());
}

#[test]
fn continuous_harbor_to_acropolis_climbing_network_grades_widths_and_stairs() {
    let (comp, plan) = load_real_specs();
    let field = CapitalCorridorMacroField;
    let (streets, wf) = solve_capital_waterfront(&comp, &plan, &field)
        .expect("solve_capital_waterfront must succeed on real v0.6 plans");

    validate_street_graph(&streets).expect("solved v0.6 street graph valid");

    // 1. Full Harbor -> Bridge L05 -> Market -> Hydro-Mill L08 -> Guild H3 -> Inner City L15 ->
    //    Acropolis L17/L18 -> Keep L20 reachability for BOTH Pedestrian AND Cart!
    assert!(
        wf.harbor_to_acropolis_pedestrian_ok,
        "every Harbor-to-Acropolis leg must be pedestrian reachable: {:#?}",
        wf.corridor_checks
    );
    assert!(
        wf.harbor_to_acropolis_cart_ok,
        "every Harbor-to-Acropolis leg must be cart/carriage reachable at <= 15% grade: {:#?}",
        wf.corridor_checks
    );
    assert!(wf.corridor_checks.len() >= 12);

    // Explicitly trace continuous multi-hop routes from West Wharf (Brigantine) & East Customs Quay
    // all the way to Acropolis L17, Twin Spires L18, and Eastern Keep L20.
    for start in ["wf_west_wharf_brigantine", "wf_west_wharf_l04", "wf_east_quay_customs"] {
        for goal in ["rn_hydromill_l08_gate", "rn_h3_guild_corner", "rn_inner_rampart_l15", "rn_acropolis_l17", "rn_acropolis_l18", "rn_keep_l20"] {
            let ped = find_route(&streets, start, goal, TravelMode::Pedestrian)
                .unwrap_or_else(|e| panic!("pedestrian route {start} -> {goal} failed: {e}"));
            assert!(ped.total_horizontal_m > 50.0);

            let cart = find_route(&streets, start, goal, TravelMode::Cart)
                .unwrap_or_else(|e| panic!("cart route {start} -> {goal} failed: {e}"));
            assert!(
                !cart.uses_stairs,
                "cart route {start} -> {goal} must never traverse stairs"
            );
            assert!(
                cart.max_grade <= CART_MAX_GRADE + 1e-6,
                "cart route {start} -> {goal} exceeded 15% max grade: {:.4}",
                cart.max_grade
            );
        }
    }

    // 2. Audit switchback climbing streets (6..=10), market lanes (5..=8 m), preserved 14 m axis,
    //    carriage grades <= 15%, staircase landings, and zero protected-volume intrusion.
    let audit = wf
        .street_audit
        .as_ref()
        .expect("street_audit must be present");
    assert!(
        audit.all_checks_passed,
        "climbing street network audit failed: {audit:#?}"
    );
    assert!(
        (V06_MIN_SWITCHBACK_CLIMBING_STREETS..=V06_MAX_SWITCHBACK_CLIMBING_STREETS)
            .contains(&audit.switchback_climbing_streets.len()),
        "expected 6..=10 switchback climbing streets, got {}",
        audit.switchback_climbing_streets.len()
    );
    assert_eq!(audit.switchback_climbing_streets.len(), 8);
    for sw in &audit.switchback_climbing_streets {
        assert!(
            sw.turn_count >= 2,
            "switchback '{}' must have >= 2 distinct turns, got {}",
            sw.edge_id,
            sw.turn_count
        );
        assert!(sw.allows_cart, "switchback '{}' should support carriages", sw.edge_id);
        assert!(
            sw.grade <= CART_MAX_GRADE + 1e-6,
            "switchback '{}' carriage grade {:.4} exceeds 15%",
            sw.edge_id,
            sw.grade
        );
    }

    // Market lanes strictly in [5.0, 8.0] m.
    assert!(audit.market_lanes_within_5_to_8m);
    assert_eq!(audit.market_lane_widths_m.len(), 6);
    for (id, &w) in &audit.market_lane_widths_m {
        assert!(
            (MARKET_LANE_MIN_WIDTH_M..=MARKET_LANE_MAX_WIDTH_M).contains(&w),
            "market lane '{id}' width {w:.2} m outside 5..=8 m"
        );
    }

    // Preserved 14 m ceremonial main axis.
    assert!(audit.ceremonial_axis_preserved_14m);
    assert!(audit.ceremonial_axis_widths_m.len() >= 6);
    for (id, &w) in &audit.ceremonial_axis_widths_m {
        assert!(
            w + 1e-6 >= MAIN_AXIS_MIN_WIDTH_Q.to_meters(),
            "ceremonial axis '{id}' width {w:.2} m fell below 14.0 m"
        );
    }

    // Carriage grades strictly <= 15%.
    assert!(audit.carriage_grades_within_15pct);
    assert!(audit.max_cart_grade <= CART_MAX_GRADE + 1e-6);

    // Every steeper pedestrian climb (> 15%) has exact validated stair flights & >= 2.0 m landings
    // and strictly rejects carts.
    assert!(audit.all_steep_pedestrian_climbs_have_landings);
    assert!(
        audit.steep_pedestrian_stair_edges.len() >= 8,
        "expected >= 8 steeper pedestrian stair climbs, got {}",
        audit.steep_pedestrian_stair_edges.len()
    );
    assert!(
        audit.min_stair_landing_m.unwrap_or(0.0) >= STAIR_LANDING_MIN_Q.to_meters() - 1e-6
    );
    for eid in &audit.steep_pedestrian_stair_edges {
        let edge = streets.edges.iter().find(|e| e.id == *eid).unwrap();
        assert!(!edge.allows_cart, "stair edge '{eid}' must reject carts");
        assert!(!edge.stair_flights.is_empty());
        for f in &edge.stair_flights {
            f.validate().unwrap();
            assert_eq!(f.riser_q, STAIR_RISER_Q);
            assert_eq!(f.tread_q, STAIR_TREAD_Q);
            assert!((1..=STAIR_MAX_RISERS).contains(&f.riser_count));
            assert!(f.landing_depth_q >= STAIR_LANDING_MIN_Q);
            assert!(f.transition_curb_q <= PARCEL_QUANT_STEP_Q);
        }
    }

    // Boat-launch waterline stairs are pedestrian-only and reject carts.
    assert!(find_route(&streets, "wf_west_wharf_brigantine", "wf_west_launch_water", TravelMode::Pedestrian).is_ok());
    assert!(find_route(&streets, "wf_west_wharf_brigantine", "wf_west_launch_water", TravelMode::Cart).is_err());
    assert!(find_route(&streets, "wf_east_quay_customs", "wf_east_launch_water", TravelMode::Pedestrian).is_ok());
    assert!(find_route(&streets, "wf_east_quay_customs", "wf_east_launch_water", TravelMode::Cart).is_err());
}

#[test]
fn harbor_quays_piers_bridge_l05_launch_steps_and_non_constant_bathymetry() {
    let (comp, plan) = load_real_specs();
    let field = CapitalCorridorMacroField;
    let (streets, wf) = solve_capital_waterfront(&comp, &plan, &field)
        .expect("solve_capital_waterfront valid");

    // 1. Non-constant 2D harbor bathymetry grid (shallow near quays/beaches, deeper in main channel).
    let stats = &wf.bathymetry.stats;
    assert!(
        stats.is_non_constant,
        "harbor bathymetry must be strictly non-constant: {stats:#?}"
    );
    assert!(stats.wet_cell_count > 500);
    assert!(stats.quay_cell_count > 100);
    assert!(stats.min_depth_m < 1.2, "expected shallow shore/beach < 1.2 m, got {}", stats.min_depth_m);
    assert!(stats.max_depth_m >= 5.5, "expected deep main channel >= 5.5 m, got {}", stats.max_depth_m);
    assert!(stats.depth_stddev_m >= 0.75, "expected strong bathymetry depth variance, got {}", stats.depth_stddev_m);
    assert!(
        stats.shallow_near_shore_mean_depth_m + 1.5 < stats.main_channel_mean_depth_m,
        "main channel mean ({:.2} m) must be substantially deeper than shallow shore mean ({:.2} m)",
        stats.main_channel_mean_depth_m,
        stats.shallow_near_shore_mean_depth_m
    );
    assert!(stats.max_flow_speed_mps > 0.4, "expected non-zero harbor inflow/channel currents");

    // Spot-check world queries: north beach shoal is shallow, central Sea Gate channel is deep,
    // Brigantine berth has deep draft, quay deck is dry!
    let beach_sample = wf
        .bathymetry
        .sample_world(12.0, -284.0)
        .expect("north harbor beach sample");
    let channel_sample = wf
        .bathymetry
        .sample_world(0.0, -140.0)
        .expect("main harbor channel sample");
    let brigantine_sample = wf
        .bathymetry
        .sample_world(-133.5, -184.0)
        .expect("brigantine mooring sample");
    let quay_sample = wf
        .bathymetry
        .sample_world(-260.0, -180.0)
        .expect("west wharf deck sample");

    assert!(
        beach_sample.water_depth_m < 1.8,
        "beach cove should be shallow, got {:.2} m",
        beach_sample.water_depth_m
    );
    assert!(
        channel_sample.water_depth_m >= 4.8,
        "main shipping channel should be deep, got {:.2} m",
        channel_sample.water_depth_m
    );
    assert!(
        brigantine_sample.water_depth_m >= 4.2,
        "brigantine berth must float deep-draft vessel (>= 4.2 m), got {:.2} m",
        brigantine_sample.water_depth_m
    );
    assert_eq!(quay_sample.cell_kind, WaterCellKind::QuayDeck);
    assert_eq!(quay_sample.water_depth_m, 0.0);
    assert!(
        beach_sample.foam_01 > channel_sample.foam_01,
        "shoreline foam ({:.2}) must exceed open-channel foam ({:.2})",
        beach_sample.foam_01,
        channel_sample.foam_01
    );

    // 2. Quays solved with measured berth depths and street connections.
    assert_eq!(wf.quays.len(), 2);
    for quay in &wf.quays {
        assert!(quay.area_m2 > 10_000.0);
        assert!(quay.waterfront_edge_length_m > 150.0);
        assert!(
            quay.measured_berth_depth_m >= 4.0,
            "quay '{}' measured berth depth {:.2} m too shallow",
            quay.id,
            quay.measured_berth_depth_m
        );
        assert!(quay.connected_street_node_id.is_some());
        assert!(!quay.pier_ids.is_empty());
        assert!(!quay.launch_step_ids.is_empty());
    }

    // 3. Stone piers & mooring berths all operational and deep enough.
    assert_eq!(wf.stone_piers.len(), 4);
    for pier in &wf.stone_piers {
        assert!(pier.connected_street_node_id.is_some());
        assert!(pier.tip_water_depth_m >= 4.0);
        assert!(!pier.mooring_berths.is_empty());
        for berth in &pier.mooring_berths {
            assert!(
                berth.depth_ok,
                "mooring berth '{}' depth {:.2} m < required {:.2} m",
                berth.id,
                berth.water_depth_m,
                berth.required_depth_m
            );
        }
    }

    // 4. Bridges: L05 Three-Arch Bridge & Canal East Span clear >= 8.5 m nav clearance and
    //    have <= 15% carriage approaches.
    assert_eq!(wf.bridges.len(), 2);
    let l05 = wf
        .bridges
        .iter()
        .find(|b| b.id == "br_l05_grand_harbor_three_arch")
        .expect("L05 Three-Arch Bridge solved");
    assert_eq!(l05.landmark_id.as_deref(), Some("L05"));
    assert_eq!(l05.arch_count, 3);
    assert!(l05.nav_clearance_ok);
    assert!(l05.actual_nav_clearance_m >= MIN_HARBOR_BRIDGE_NAV_CLEAR_M);
    assert!(l05.under_bridge_water_depth_m >= 2.5);
    assert!(l05.carriage_approach_ok);
    assert!(l05.max_approach_grade <= CART_MAX_GRADE + 1e-6);

    // Cross-check L05 bridge street edge with v0.5 `bridge_nav_clearance_q`.
    let l05_edge = streets
        .edges
        .iter()
        .find(|e| e.id == "e_br_l05_three_arch")
        .expect("e_br_l05_three_arch edge");
    assert!(
        bridge_nav_clearance_q(l05_edge, &field) >= HARBOR_BRIDGE_NAV_CLEAR_Q,
        "L05 street bridge nav clearance must be >= 8.5 m"
    );

    // 5. Boat-launch steps carry validated stair flights descending to shallow launch water.
    assert_eq!(wf.boat_launch_steps.len(), 3);
    for st in &wf.boat_launch_steps {
        assert!(st.connected_street_node_id.is_some());
        assert!(!st.stair_flights.is_empty());
        assert!(
            st.launch_water_depth_m >= 0.3 && st.launch_water_depth_m <= 2.5,
            "boat-launch '{}' toe water depth {:.2} m should be shallow launchable water",
            st.id,
            st.launch_water_depth_m
        );
        for f in &st.stair_flights {
            f.validate().expect("boat-launch stair flight valid");
            assert_eq!(f.riser_q, STAIR_RISER_Q);
            assert_eq!(f.tread_q, STAIR_TREAD_Q);
            assert!(f.landing_depth_q >= STAIR_LANDING_MIN_Q);
        }
    }
}

#[test]
fn hydraulic_mooring_and_hydromill_l08_ports_100_percent_preserved_and_intrusion_detected() {
    let (comp, plan) = load_real_specs();
    let field = CapitalCorridorMacroField;
    let (streets, wf) = solve_capital_waterfront(&comp, &plan, &field)
        .expect("solve_capital_waterfront valid");

    // 1. 100% of hydraulic, mooring, and fluid ports preserved; Hydro-Mill L08 flumes/sluices intact!
    let rep = &wf.hydraulic_report;
    assert!(
        rep.all_ports_preserved,
        "all hydraulic/mooring/fluid ports must be preserved: {rep:#?}\nports: {:#?}",
        wf.hydraulic_ports
    );
    assert_eq!(rep.operational_ports, rep.total_ports);
    assert!(rep.total_ports >= 18);
    assert_eq!(rep.hydromill_l08_port_count, 7);
    assert!(rep.hydromill_l08_intact);
    assert_eq!(rep.mooring_berths_operational, rep.mooring_berths_total);
    assert_eq!(rep.mooring_berths_total, 4);
    assert_eq!(rep.street_intrusions, 0);
    assert!(rep.broken_links.is_empty());

    // Zero street edge intrudes into any composition protected volume (L08 canal/wheels/spawn).
    for edge in &streets.edges {
        let half_w = edge.width_q.to_meters() * 0.5;
        for w in edge.waypoints_q.windows(2) {
            assert!(
                !segment_intrudes_protected_volumes(w[0], w[1], half_w, &comp.protected_volumes),
                "street '{}' intruded into L08 protected volume",
                edge.id
            );
        }
    }

    // 2. Negative test: inject an illegal road straight through Hydro-Mill L08's waterwheel sweep
    //    and main canal, confirming `solve_waterfront` detects the intrusion and flags L08 broken!
    let mut intruding_streets = streets.clone();
    intruding_streets.edges.push(StreetEdge {
        id: "illegal_l08_flume_cut".to_string(),
        from_node: "rn_hydromill_l08_gate".to_string(),
        to_node: "rn_hydromill_upper_lane".to_string(),
        kind: StreetKind::NormalStreet,
        width_q: meters_to_q(6.0).unwrap(),
        horizontal_length_m: 80.0,
        elevation_delta_m: 0.0,
        grade: 0.0,
        layer: 0,
        allows_pedestrian: true,
        allows_cart: true,
        clearance_above_q: Q::MAX,
        waypoints_q: vec![
            [
                meters_to_q(-332.0).unwrap(),
                meters_to_q(34.0).unwrap(),
                meters_to_q(-530.0).unwrap(),
            ],
            [
                meters_to_q(-320.0).unwrap(),
                meters_to_q(34.0).unwrap(),
                meters_to_q(-505.0).unwrap(),
            ],
        ],
        stair_flights: Vec::new(),
        owner_id: 99_100,
    });

    let wf_spec = &comp.waterfronts[0];
    let shoreline = plan.to_shoreline_spec();
    let damaged = solve_waterfront(wf_spec, &shoreline, &intruding_streets)
        .expect("solve_waterfront reports hydraulic diagnostics cleanly");
    assert!(
        !damaged.hydraulic_report.hydromill_l08_intact,
        "intruding street across L08 flume/waterwheels MUST trigger hydromill_l08_intact == false"
    );
    assert!(!damaged.hydraulic_report.all_ports_preserved);
    assert!(damaged.hydraulic_report.street_intrusions >= 3);
    assert!(
        damaged
            .street_audit
            .as_ref()
            .unwrap()
            .protected_volume_intrusions
            >= 1
    );
}

#[test]
fn standalone_solve_waterfront_negative_validation_and_bit_for_bit_determinism() {
    let (comp, plan) = load_real_specs();
    let field = CapitalCorridorMacroField;
    let wf_spec = &comp.waterfronts[0];

    // 1. Standalone `solve_waterfront(spec, &ShorelineSpec::from_waterfront_domain(spec), &streets)` works cleanly.
    let minimal_shoreline = ShorelineSpec::from_waterfront_domain(wf_spec);
    let comp_streets = solve_streets_from_composition(&comp, None, &field).unwrap();
    let standalone_wf = solve_waterfront(wf_spec, &minimal_shoreline, &comp_streets)
        .expect("standalone solve_waterfront succeeds");
    assert!(standalone_wf.bathymetry.stats.is_non_constant);
    assert_eq!(standalone_wf.quays.len(), wf_spec.quays.len());
    assert_eq!(standalone_wf.bridges.len(), wf_spec.bridges.len());

    // 2. Reject unknown JSON field (deny_unknown_fields) and flat constant bathymetry.
    let mut bad_json: Value = serde_json::from_str(REAL_V06_WATERFRONT_JSON).unwrap();
    bad_json
        .as_object_mut()
        .unwrap()
        .insert("typoExtraField".to_string(), Value::Bool(true));
    assert!(matches!(
        CapitalWaterfrontPlanV06::from_json_str(&bad_json.to_string()),
        Err(ReliefError::JsonError { .. })
    ));

    let mut flat_wf = wf_spec.clone();
    for s in &mut flat_wf.depth_profile {
        s.seabed_y_m = -2.0;
    }
    assert!(
        solve_waterfront(&flat_wf, &minimal_shoreline, &comp_streets).is_err(),
        "flat constant seabed depthProfile must be rejected"
    );

    // 3. Low bridge (< 8.5 m clearance) is explicitly flagged `nav_clearance_ok == false`.
    let mut low_bridge_wf = wf_spec.clone();
    low_bridge_wf.bridges[0].from_xyz[1] = 6.0;
    low_bridge_wf.bridges[0].to_xyz[1] = 6.0;
    let low_res = solve_waterfront(&low_bridge_wf, &minimal_shoreline, &comp_streets).unwrap();
    let low_br = low_res
        .bridges
        .iter()
        .find(|b| b.id == low_bridge_wf.bridges[0].id)
        .unwrap();
    assert!(!low_br.nav_clearance_ok);

    // 4. Bit-for-bit order-invariant determinism across collection permutations.
    let (streets_a, wf_a) = solve_capital_waterfront(&comp, &plan, &field).unwrap();

    let mut comp_b = comp.clone();
    comp_b.waterfronts[0].quays.reverse();
    comp_b.waterfronts[0].bridges.reverse();
    comp_b.protected_volumes.reverse();

    let mut plan_b = plan.clone();
    plan_b.shoreline.stone_piers.reverse();
    plan_b.shoreline.boat_launch_steps.reverse();
    plan_b.shoreline.bridge_approaches.reverse();
    plan_b.shoreline.hydraulic_ports.reverse();
    plan_b.climbing_corridor.road_graph.nodes.reverse();
    plan_b.climbing_corridor.road_graph.edges.reverse();
    plan_b.climbing_corridor.switchback_street_ids.reverse();

    let (streets_b, wf_b) = solve_capital_waterfront(&comp_b, &plan_b, &field).unwrap();

    assert_eq!(
        street_graph_digest(&streets_a),
        street_graph_digest(&streets_b),
        "street graph SHA-256 digest must be bit-for-bit order-invariant"
    );
    assert_eq!(
        wf_a.canonical_digest(),
        wf_b.canonical_digest(),
        "waterfront SHA-256 digest must be bit-for-bit order-invariant"
    );
    assert_eq!(wf_a.canonical_digest_hex().len(), 64);
    assert_eq!(wf_a, wf_b);
}
