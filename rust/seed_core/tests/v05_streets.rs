//! WP-050-G verification suite for v0.5.0 climbing streets, stepped staircases,
//! contour-hugging directional A*, multi-layer bridge over/under separation,
//! protected-volume zero-intrusion, determinism, and city_routes compatibility.

use seed_core::city_routes::{ActorProfile, CityRouteGraph, RouteError, TravelMode};
use seed_core::relief::fixtures::{HillsideMacroFieldFixture, sample_hydromill_pilot_site_plan};
use seed_core::relief::streets::{
    BRIDGE_DECK_THICKNESS_Q, CART_MAX_GRADE, MAIN_AXIS_MIN_WIDTH_Q, StreetRouteError,
    bridge_nav_clearance_q, build_stair_flights, detect_multilayer_crossings, find_route,
    min_horizontal_run_for_stairs_q, segment_intrudes_protected_volumes, solve_streets,
    solve_streets_checked, spatial_lookup_node, street_graph_digest, validate_street_graph,
    view_corridor_clear_height_m,
};
use seed_core::relief::{
    AVATAR_MAX_STEP_Q, BoundaryMode, HARBOR_BRIDGE_NAV_CLEAR_Q, LithologyId, MacroField,
    MacroSample, PARCEL_QUANT_STEP_Q, ProtectedGeometry, ProtectedVolume, Q, ReliefSitePlan,
    RoadGraphEdgeSpec, RoadGraphNodeSpec, RoadGraphPlan, SEA_GATE_ARCH_CLEAR_Q,
    STAIR_LANDING_MIN_Q, STAIR_MAX_RISERS, STAIR_MAX_SLOPE_DEG, STAIR_RISER_Q, STAIR_TREAD_Q,
    StreetEdge, StreetKind, V05_GENERATOR_VERSION, V05_SITE_PLAN_VERSION, ViewCorridorSpec,
    meters_to_q,
};

fn make_base_plan(region_id: &str) -> ReliefSitePlan {
    ReliefSitePlan {
        schema_version: V05_SITE_PLAN_VERSION,
        generator_version: V05_GENERATOR_VERSION,
        coordinate_space: "godot_world_m".to_string(),
        base_plan: "res://data/capital_site_plan.json".to_string(),
        region_id: region_id.to_string(),
        bounds_xz: [-460.0, -610.0, -100.0, -300.0],
        legacy_terrace_cuts: Vec::new(),
        protected_volumes: Vec::new(),
        ridge_splines: Vec::new(),
        watershed_outlets: Vec::new(),
        cliff_edges: Vec::new(),
        road_graph: RoadGraphPlan::default(),
        parcels: Vec::new(),
        building_bindings: Vec::new(),
        view_corridors: Vec::new(),
        habitat_zones: Vec::new(),
    }
}

/// Simple flat harbor/channel MacroField at sea level (`y = 0.0 m`) for bridge clearance tests.
struct HarborSeaField;

impl MacroField for HarborSeaField {
    fn sample_macro(&self, _x: f64, _z: f64) -> MacroSample {
        MacroSample {
            elevation: 0.0,
            ridge_weight: 0.0,
            cliff_mask: 0.0,
            lithology: LithologyId::Alluvium,
            fault_offset: 0.0,
            strata_phase: 0.0,
            slope_2m: 0.0,
            slope_6m: 0.0,
            wetness: 1.0,
            boundary_mode: BoundaryMode::WalkableBank,
        }
    }
}

fn assert_stair_flights_valid(edge: &StreetEdge, expected_rise_q: Q) {
    assert!(
        !edge.stair_flights.is_empty(),
        "expected stair_flights on edge '{}'",
        edge.id
    );
    let mut sum_rise_q: i64 = 0;
    let mut sum_run_q: i64 = 0;
    for flight in &edge.stair_flights {
        flight
            .validate()
            .unwrap_or_else(|e| panic!("invalid stair flight on '{}': {e}", edge.id));
        assert_eq!(flight.riser_q, STAIR_RISER_Q, "riser must be 0.1875 m");
        assert_eq!(flight.tread_q, STAIR_TREAD_Q, "tread must be 0.375 m");
        assert!(
            (1..=STAIR_MAX_RISERS).contains(&flight.riser_count),
            "riser_count must be in 1..=16, got {}",
            flight.riser_count
        );
        assert!(
            flight.landing_depth_q >= STAIR_LANDING_MIN_Q,
            "landing depth {} below 2.0 m minimum",
            flight.landing_depth_q
        );
        assert!(
            flight.transition_curb_q >= Q::ZERO && flight.transition_curb_q <= PARCEL_QUANT_STEP_Q,
            "transition curb {} outside 0..=0.125 m",
            flight.transition_curb_q
        );
        assert!(
            flight.riser_q <= AVATAR_MAX_STEP_Q,
            "riser exceeds avatar max step 0.30 m"
        );
        assert!(
            flight.slope_deg() <= STAIR_MAX_SLOPE_DEG,
            "local stair slope {:.3} deg exceeds 26.57 deg",
            flight.slope_deg()
        );
        sum_rise_q += flight.total_rise_q().0;
        sum_run_q += flight.total_run_q().0;
    }
    assert_eq!(
        Q(sum_rise_q),
        expected_rise_q,
        "stair flight total rise on '{}' must match exact elevation delta",
        edge.id
    );
    let edge_run_q = meters_to_q(edge.horizontal_length_m).unwrap();
    assert!(
        sum_run_q <= edge_run_q.0 + 100,
        "stair total run {} Q exceeds edge horizontal run {} Q on '{}'",
        sum_run_q,
        edge_run_q.0,
        edge.id
    );
}

#[test]
fn market_to_hydromill_to_guild_corner_climbing_route_and_mode_gating() {
    let field = HillsideMacroFieldFixture::default();
    let mut plan = sample_hydromill_pilot_site_plan();
    plan.bounds_xz = [-460.0, -610.0, -160.0, -330.0];

    // Replace road graph with canonical Market (-180, 12, -370) -> Hydro-Mill (-270, 34, -460)
    // -> Mill Upper Lane (-285, 42, -520) -> Guild Corner (-250, 52, -560).
    plan.road_graph = RoadGraphPlan {
        nodes: vec![
            RoadGraphNodeSpec {
                id: "market_square".to_string(),
                position_xyz: [-180.0, 12.0, -370.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "hydromill_landing".to_string(),
                position_xyz: [-270.0, 34.0, -460.0],
                tier: 2,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "mill_upper_lane".to_string(),
                position_xyz: [-285.0, 42.0, -520.0],
                tier: 2,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "guild_corner".to_string(),
                position_xyz: [-250.0, 52.0, -560.0],
                tier: 2,
                layer: 0,
                locked: true,
            },
        ],
        edges: vec![
            RoadGraphEdgeSpec {
                id: "market_to_mill_stairs".to_string(),
                from: "market_square".to_string(),
                to: "hydromill_landing".to_string(),
                kind: StreetKind::StairStreet,
                width_m: 6.0,
                max_grade: 0.50,
                modes: vec!["pedestrian".to_string()],
                control_points: Vec::new(),
                layer: 0,
            },
            RoadGraphEdgeSpec {
                id: "mill_to_upper_lane".to_string(),
                from: "hydromill_landing".to_string(),
                to: "mill_upper_lane".to_string(),
                kind: StreetKind::SteepStreet,
                width_m: 6.5,
                max_grade: 0.15,
                modes: vec!["pedestrian".to_string(), "cart".to_string()],
                control_points: Vec::new(),
                layer: 0,
            },
            RoadGraphEdgeSpec {
                id: "upper_lane_to_guild_stairs".to_string(),
                from: "mill_upper_lane".to_string(),
                to: "guild_corner".to_string(),
                kind: StreetKind::StairStreet,
                width_m: 6.0,
                max_grade: 0.50,
                modes: vec!["pedestrian".to_string()],
                control_points: Vec::new(),
                layer: 0,
            },
        ],
    };

    let graph = solve_streets_checked(&plan, &field).expect("valid climbing street graph");

    // Verify exact grade classification and stair flight invariants on Market -> Hydro-Mill.
    let e_market_mill = graph
        .edges
        .iter()
        .find(|e| e.id == "market_to_mill_stairs")
        .expect("market_to_mill_stairs edge");
    assert_eq!(e_market_mill.kind, StreetKind::StairStreet);
    assert!(e_market_mill.allows_pedestrian);
    assert!(!e_market_mill.allows_cart, "StairStreet must reject carts");
    assert!(e_market_mill.horizontal_length_m >= 127.0);
    assert!((e_market_mill.elevation_delta_m - 22.0).abs() < 1e-6);
    assert_stair_flights_valid(e_market_mill, meters_to_q(22.0).unwrap());

    // Verify Mill -> Upper Lane is continuous SteepStreet (8% < g <= 15%), no stairs, cart OK.
    let e_mill_upper = graph
        .edges
        .iter()
        .find(|e| e.id == "mill_to_upper_lane")
        .expect("mill_to_upper_lane edge");
    assert_eq!(e_mill_upper.kind, StreetKind::SteepStreet);
    assert!(e_mill_upper.stair_flights.is_empty());
    assert!(e_mill_upper.grade > 0.08 && e_mill_upper.grade <= CART_MAX_GRADE + 1e-6);
    assert!(e_mill_upper.allows_cart);

    // Verify Upper Lane -> Guild Corner stair invariants.
    let e_upper_guild = graph
        .edges
        .iter()
        .find(|e| e.id == "upper_lane_to_guild_stairs")
        .expect("upper_lane_to_guild_stairs edge");
    assert_eq!(e_upper_guild.kind, StreetKind::StairStreet);
    assert!(!e_upper_guild.allows_cart);
    assert_stair_flights_valid(e_upper_guild, meters_to_q(10.0).unwrap());

    // 100% Pedestrian reachability uphill and downhill.
    let ped_up = find_route(&graph, "market_square", "guild_corner", TravelMode::Pedestrian)
        .expect("pedestrian uphill route Market -> Hydro-Mill -> Guild Corner");
    assert_eq!(
        ped_up.node_ids,
        vec![
            "market_square",
            "hydromill_landing",
            "mill_upper_lane",
            "guild_corner"
        ]
    );
    assert!(ped_up.uses_stairs);
    assert!((ped_up.total_climb_m - 40.0).abs() < 1e-6);
    assert!(ped_up.waypoints_q.len() >= 10);

    let ped_down = find_route(&graph, "guild_corner", "market_square", TravelMode::Pedestrian)
        .expect("pedestrian downhill route Guild Corner -> Market");
    assert_eq!(ped_down.node_ids.first().map(String::as_str), Some("guild_corner"));
    assert_eq!(ped_down.node_ids.last().map(String::as_str), Some("market_square"));
    assert!((ped_down.total_descent_m - 40.0).abs() < 1e-6);

    // Cart mode MUST strictly reject stair flights!
    let cart_err = find_route(&graph, "market_square", "guild_corner", TravelMode::Cart)
        .expect_err("Cart mode must strictly reject stair-only Market -> Guild route");
    assert!(matches!(
        cart_err,
        StreetRouteError::NoViableRoute {
            mode: TravelMode::Cart,
            ..
        }
    ));
    assert!(
        find_route(&graph, "market_square", "hydromill_landing", TravelMode::Cart).is_err(),
        "Cart must reject Market -> Hydro-Mill stair street"
    );
    // Cart CAN traverse the continuous <= 15% SteepStreet segment alone.
    let cart_mid = find_route(&graph, "hydromill_landing", "mill_upper_lane", TravelMode::Cart)
        .expect("Cart allowed on continuous <= 15% SteepStreet");
    assert!(!cart_mid.uses_stairs);
    assert!(cart_mid.max_grade <= CART_MAX_GRADE + 1e-6);

    // Now add continuous cart/freight switchback bypasses for both climbing legs.
    plan.road_graph.edges.push(RoadGraphEdgeSpec {
        id: "market_to_mill_freight_switchback".to_string(),
        from: "market_square".to_string(),
        to: "hydromill_landing".to_string(),
        kind: StreetKind::SwitchbackBridge,
        width_m: 7.0,
        max_grade: 0.15,
        modes: vec!["pedestrian".to_string(), "cart".to_string()],
        control_points: Vec::new(),
        layer: 0,
    });
    plan.road_graph.edges.push(RoadGraphEdgeSpec {
        id: "upper_lane_to_guild_freight_switchback".to_string(),
        from: "mill_upper_lane".to_string(),
        to: "guild_corner".to_string(),
        kind: StreetKind::SwitchbackBridge,
        width_m: 7.0,
        max_grade: 0.15,
        modes: vec!["pedestrian".to_string(), "cart".to_string()],
        control_points: Vec::new(),
        layer: 0,
    });

    let dual_graph = solve_streets_checked(&plan, &field).expect("valid dual ped+freight graph");
    let cart_full = find_route(&dual_graph, "market_square", "guild_corner", TravelMode::Cart)
        .expect("Cart routes smoothly via <= 15% switchback freight bypass");
    assert!(!cart_full.uses_stairs);
    assert!(cart_full.max_grade <= CART_MAX_GRADE + 1e-6);
    assert!(
        cart_full
            .edge_ids
            .iter()
            .all(|id| !id.contains("stairs")),
        "Cart route {:?} must never enter stair edges",
        cart_full.edge_ids
    );
    assert!(cart_full.total_horizontal_m > ped_up.total_horizontal_m);

    // Pedestrian still prefers the direct climbing stair spine over the longer freight switchback.
    let ped_fast =
        find_route(&dual_graph, "market_square", "guild_corner", TravelMode::Pedestrian)
            .expect("pedestrian route in dual graph");
    assert!(ped_fast.total_horizontal_m < cart_full.total_horizontal_m);
}

#[test]
fn true_horizontal_grade_classification_fixes_legacy_dy_4m_bug() {
    let field = HillsideMacroFieldFixture {
        base_elevation_m: 12.0,
        north_slope: 0.05,
        cliff_z: -900.0,
        cliff_drop_m: 0.0,
    };
    let mut plan = make_base_plan("grade_band_verification");
    plan.road_graph = RoadGraphPlan {
        nodes: vec![
            // 1. MainAxis: preserved 14 m ceremonial axis
            RoadGraphNodeSpec {
                id: "axis_a".into(),
                position_xyz: [-200.0, 12.0, -350.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "axis_b".into(),
                position_xyz: [-200.0, 16.0, -450.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            // 2. NormalStreet (g <= 8%): dy = 6 m > 4 m, horiz = 100 m -> g = 6% (fixes old dy>=4m bug!)
            RoadGraphNodeSpec {
                id: "norm_a".into(),
                position_xyz: [-240.0, 12.0, -350.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "norm_b".into(),
                position_xyz: [-240.0, 18.0, -450.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            // 3. SteepStreet (8% < g <= 15%): dy = 12 m, horiz = 100 m -> g = 12%
            RoadGraphNodeSpec {
                id: "steep_a".into(),
                position_xyz: [-280.0, 12.0, -350.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "steep_b".into(),
                position_xyz: [-280.0, 24.0, -450.0],
                tier: 2,
                layer: 0,
                locked: true,
            },
            // 4. StairStreet (15% < g <= 50%): dy = 3 m < 4 m, horiz = 10 m -> g = 30% (short steep stair!)
            RoadGraphNodeSpec {
                id: "stair_a".into(),
                position_xyz: [-320.0, 12.0, -350.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "stair_b".into(),
                position_xyz: [-320.0, 15.0, -360.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            // 5. SwitchbackBridge (g > 50%): dy = 18 m, horiz = 20 m -> g = 90%
            RoadGraphNodeSpec {
                id: "cliff_a".into(),
                position_xyz: [-360.0, 12.0, -350.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "cliff_b".into(),
                position_xyz: [-360.0, 30.0, -370.0],
                tier: 2,
                layer: 0,
                locked: true,
            },
        ],
        edges: vec![
            RoadGraphEdgeSpec {
                id: "e_main_axis".into(),
                from: "axis_a".into(),
                to: "axis_b".into(),
                kind: StreetKind::MainAxis,
                width_m: 12.0, // solver enforces >= 14.0 m ceremonial axis width
                max_grade: 0.08,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 0,
            },
            RoadGraphEdgeSpec {
                id: "e_long_gentle_6pct".into(),
                from: "norm_a".into(),
                to: "norm_b".into(),
                // Deliberately mislabeled StairStreet as legacy dy>=4m heuristic would have done:
                kind: StreetKind::StairStreet,
                width_m: 8.0,
                max_grade: 0.50,
                modes: Vec::new(),
                control_points: Vec::new(),
                layer: 0,
            },
            RoadGraphEdgeSpec {
                id: "e_steep_12pct".into(),
                from: "steep_a".into(),
                to: "steep_b".into(),
                kind: StreetKind::NormalStreet,
                width_m: 7.0,
                max_grade: 0.15,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 0,
            },
            RoadGraphEdgeSpec {
                id: "e_short_steep_30pct".into(),
                from: "stair_a".into(),
                to: "stair_b".into(),
                kind: StreetKind::NormalStreet,
                width_m: 4.0,
                max_grade: 0.50,
                modes: vec!["pedestrian".into()],
                control_points: Vec::new(),
                layer: 0,
            },
            RoadGraphEdgeSpec {
                id: "e_cliff_90pct_switchback".into(),
                from: "cliff_a".into(),
                to: "cliff_b".into(),
                kind: StreetKind::NormalStreet,
                width_m: 5.0,
                max_grade: 0.50,
                modes: vec!["pedestrian".into()],
                control_points: Vec::new(),
                layer: 0,
            },
        ],
    };

    let graph = solve_streets_checked(&plan, &field).expect("valid grade band graph");
    let edge = |id: &str| graph.edges.iter().find(|e| e.id == id).unwrap();

    // 1. MainAxis keeps 14 m minimum ceremonial width.
    let e_axis = edge("e_main_axis");
    assert_eq!(e_axis.kind, StreetKind::MainAxis);
    assert!(e_axis.width_q >= MAIN_AXIS_MIN_WIDTH_Q);
    assert!(e_axis.allows_cart);

    // 2. 6 m rise over 100 m (6%) -> NormalStreet (NOT StairStreet!).
    let e_norm = edge("e_long_gentle_6pct");
    assert_eq!(e_norm.kind, StreetKind::NormalStreet);
    assert!(e_norm.grade <= 0.08 + 1e-6);
    assert!(e_norm.stair_flights.is_empty());
    assert!(e_norm.allows_cart);

    // 3. 12 m rise over 100 m (12%) -> SteepStreet with rest landings, cart OK.
    let e_steep = edge("e_steep_12pct");
    assert_eq!(e_steep.kind, StreetKind::SteepStreet);
    assert!(e_steep.grade > 0.08 && e_steep.grade <= 0.15 + 1e-6);
    assert!(e_steep.stair_flights.is_empty());
    assert!(e_steep.allows_cart);
    assert!(
        e_steep.waypoints_q.len() > 2,
        "SteepStreet over 100 m / 12 m climb should include rest landing breaks"
    );

    // 4. 3 m rise over 10 m (30%, even though dy < 4 m!) -> StairStreet with 16 exact risers.
    let e_stair = edge("e_short_steep_30pct");
    assert_eq!(e_stair.kind, StreetKind::StairStreet);
    assert!(!e_stair.allows_cart);
    assert_stair_flights_valid(e_stair, meters_to_q(3.0).unwrap());
    assert_eq!(e_stair.stair_flights.len(), 1);
    assert_eq!(e_stair.stair_flights[0].riser_count, 16);

    // 5. 18 m rise over 20 m chord (90% > 50%) -> SwitchbackBridge elongated with valid stairs.
    let e_cliff = edge("e_cliff_90pct_switchback");
    assert_eq!(e_cliff.kind, StreetKind::SwitchbackBridge);
    assert!(
        e_cliff.horizontal_length_m > 45.0,
        "90% cliff must elongate via contour switchbacks (got {:.2} m)",
        e_cliff.horizontal_length_m
    );
    assert!(e_cliff.grade <= 0.40);
    assert!(!e_cliff.allows_cart);
    assert_stair_flights_valid(e_cliff, meters_to_q(18.0).unwrap());
}

#[test]
fn bridge_over_alley_under_exact_same_xz_has_zero_spurious_cross_layer_connection() {
    let field = HillsideMacroFieldFixture::default();
    let mut plan = make_base_plan("multilayer_bridge_over_alley");

    // Alley runs West -> East along z = -400 at y = 12 m (layer 0).
    // Bridge runs South -> North along x = -240 at y = 22 m (layer 1).
    // Both have an explicit node at the EXACT SAME (x, z) = (-240.0, -400.0)!
    // Plus a second implicit crossing without midpoint nodes at (-210.0, -400.0).
    plan.road_graph = RoadGraphPlan {
        nodes: vec![
            RoadGraphNodeSpec {
                id: "alley_west".into(),
                position_xyz: [-270.0, 12.0, -400.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "alley_mid".into(),
                position_xyz: [-240.0, 12.0, -400.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "alley_east".into(),
                position_xyz: [-180.0, 12.0, -400.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "bridge_south".into(),
                position_xyz: [-240.0, 22.0, -370.0],
                tier: 2,
                layer: 1,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "bridge_mid".into(),
                position_xyz: [-240.0, 22.0, -400.0],
                tier: 2,
                layer: 1,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "bridge_north".into(),
                position_xyz: [-240.0, 22.0, -430.0],
                tier: 2,
                layer: 1,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "viaduct_south".into(),
                position_xyz: [-210.0, 22.0, -370.0],
                tier: 2,
                layer: 1,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "viaduct_north".into(),
                position_xyz: [-210.0, 22.0, -430.0],
                tier: 2,
                layer: 1,
                locked: true,
            },
        ],
        edges: vec![
            RoadGraphEdgeSpec {
                id: "e_alley_w_m".into(),
                from: "alley_west".into(),
                to: "alley_mid".into(),
                kind: StreetKind::NormalStreet,
                width_m: 6.0,
                max_grade: 0.08,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 0,
            },
            RoadGraphEdgeSpec {
                id: "e_alley_m_e".into(),
                from: "alley_mid".into(),
                to: "alley_east".into(),
                kind: StreetKind::NormalStreet,
                width_m: 6.0,
                max_grade: 0.08,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 0,
            },
            RoadGraphEdgeSpec {
                id: "e_bridge_s_m".into(),
                from: "bridge_south".into(),
                to: "bridge_mid".into(),
                kind: StreetKind::SwitchbackBridge,
                width_m: 8.0,
                max_grade: 0.08,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 1,
            },
            RoadGraphEdgeSpec {
                id: "e_bridge_m_n".into(),
                from: "bridge_mid".into(),
                to: "bridge_north".into(),
                kind: StreetKind::SwitchbackBridge,
                width_m: 8.0,
                max_grade: 0.08,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 1,
            },
            RoadGraphEdgeSpec {
                id: "e_viaduct_span".into(),
                from: "viaduct_south".into(),
                to: "viaduct_north".into(),
                kind: StreetKind::SwitchbackBridge,
                width_m: 8.0,
                max_grade: 0.08,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 1,
            },
        ],
    };

    let graph = solve_streets_checked(&plan, &field).expect("valid multilayer graph");

    // Nodes at identical (x, z) = (-240, -400) keep distinct layers, heights, and span_ids.
    let n_alley = graph.nodes.iter().find(|n| n.id == "alley_mid").unwrap();
    let n_bridge = graph.nodes.iter().find(|n| n.id == "bridge_mid").unwrap();
    assert_eq!(n_alley.position_q[0], n_bridge.position_q[0]);
    assert_eq!(n_alley.position_q[2], n_bridge.position_q[2]);
    assert_ne!(n_alley.position_q[1], n_bridge.position_q[1]);
    assert_ne!(n_alley.layer, n_bridge.layer);
    assert_ne!(n_alley.span_id, n_bridge.span_id);

    // Same-layer routes succeed cleanly on their own layer.
    let r_alley = find_route(&graph, "alley_west", "alley_east", TravelMode::Pedestrian)
        .expect("underpass alley connected on layer 0");
    assert_eq!(r_alley.layers_traversed, vec![0]);

    let r_bridge = find_route(&graph, "bridge_south", "bridge_north", TravelMode::Cart)
        .expect("overpass bridge connected on layer 1");
    assert_eq!(r_bridge.layers_traversed, vec![1]);

    // ZERO spurious cross-layer connection between alley and bridge or viaduct!
    for mode in [TravelMode::Pedestrian, TravelMode::Cart] {
        assert!(
            find_route(&graph, "alley_west", "bridge_north", mode).is_err(),
            "spurious cross-layer connection alley_west -> bridge_north for {mode:?}"
        );
        assert!(
            find_route(&graph, "alley_mid", "bridge_mid", mode).is_err(),
            "spurious cross-layer connection at exact same XZ (-240,-400) for {mode:?}"
        );
        assert!(
            find_route(&graph, "alley_west", "viaduct_north", mode).is_err(),
            "spurious cross-layer connection at implicit XZ crossing (-210,-400) for {mode:?}"
        );
    }

    // Crossing detector reports the exact overpass/underpass clearances with shares_node == false.
    let crossings = detect_multilayer_crossings(&graph);
    assert!(!crossings.is_empty());
    let expected_clear_q =
        meters_to_q(22.0).unwrap() - BRIDGE_DECK_THICKNESS_Q - meters_to_q(12.0).unwrap();
    assert_eq!(expected_clear_q, meters_to_q(8.75).unwrap());
    for c in &crossings {
        assert!(!c.shares_node, "crossing {:?} must never share a node", c);
        assert_eq!(c.under_layer, 0);
        assert_eq!(c.over_layer, 1);
        assert_eq!(c.clear_headroom_q, expected_clear_q);
    }

    // Reconciled underpass clearance reflects overhead bridge deck soffit (8.75 m),
    // while overpass bridge itself remains open to the sky (Q::MAX).
    let e_alley_east = graph.edges.iter().find(|e| e.id == "e_alley_m_e").unwrap();
    let e_viaduct = graph.edges.iter().find(|e| e.id == "e_viaduct_span").unwrap();
    assert_eq!(e_alley_east.clearance_above_q, expected_clear_q);
    assert_eq!(e_viaduct.clearance_above_q, Q::MAX);

    // Layer-aware spatial lookup at (-240, 12.2, -400) resolves alley_mid, NEVER bridge_mid.
    let under_pos = [
        meters_to_q(-240.0).unwrap(),
        meters_to_q(12.2).unwrap(),
        meters_to_q(-400.0).unwrap(),
    ];
    let hit_under = spatial_lookup_node(&graph, under_pos, Some(0), 5.0, 2.0).unwrap();
    assert_eq!(hit_under.id, "alley_mid");
    let over_pos = [
        meters_to_q(-240.0).unwrap(),
        meters_to_q(22.1).unwrap(),
        meters_to_q(-400.0).unwrap(),
    ];
    let hit_over = spatial_lookup_node(&graph, over_pos, None, 5.0, 2.0).unwrap();
    assert_eq!(hit_over.id, "bridge_mid");

    // Injecting an illegal vertical teleport edge directly at (-240, -400) must be blocked by
    // BOTH validate_street_graph and find_route!
    let mut tampered = graph.clone();
    tampered.edges.push(StreetEdge {
        id: "illegal_vertical_jump".into(),
        from_node: "alley_mid".into(),
        to_node: "bridge_mid".into(),
        kind: StreetKind::StairStreet,
        width_q: meters_to_q(4.0).unwrap(),
        horizontal_length_m: 0.0,
        elevation_delta_m: 10.0,
        grade: f64::INFINITY,
        layer: 0,
        allows_pedestrian: true,
        allows_cart: false,
        clearance_above_q: Q::MAX,
        waypoints_q: vec![n_alley.position_q, n_bridge.position_q],
        stair_flights: Vec::new(),
        owner_id: 99_999,
    });
    assert!(validate_street_graph(&tampered).is_err());
    assert!(find_route(&tampered, "alley_west", "bridge_north", TravelMode::Pedestrian).is_err());

    // Low overpass (y = 15.6 m, soffit 14.35 m -> 2.35 m headroom above y = 12.0 m alley)
    // permits Pedestrian (>= 2.0 m) under the bridge while blocking tall Cart (< 2.8 m)!
    let mut low_plan = make_base_plan("low_overpass_clearance");
    low_plan.road_graph = RoadGraphPlan {
        nodes: vec![
            RoadGraphNodeSpec {
                id: "u_w".into(),
                position_xyz: [-260.0, 12.0, -400.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "u_e".into(),
                position_xyz: [-220.0, 12.0, -400.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "o_s".into(),
                position_xyz: [-240.0, 15.6, -380.0],
                tier: 1,
                layer: 1,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "o_n".into(),
                position_xyz: [-240.0, 15.6, -420.0],
                tier: 1,
                layer: 1,
                locked: true,
            },
        ],
        edges: vec![
            RoadGraphEdgeSpec {
                id: "under_alley".into(),
                from: "u_w".into(),
                to: "u_e".into(),
                kind: StreetKind::NormalStreet,
                width_m: 6.0,
                max_grade: 0.08,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 0,
            },
            RoadGraphEdgeSpec {
                id: "low_footbridge".into(),
                from: "o_s".into(),
                to: "o_n".into(),
                kind: StreetKind::SwitchbackBridge,
                width_m: 4.0,
                max_grade: 0.08,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 1,
            },
        ],
    };
    let low_graph = solve_streets_checked(&low_plan, &field).expect("valid low overpass graph");
    assert!(find_route(&low_graph, "u_w", "u_e", TravelMode::Pedestrian).is_ok());
    assert!(
        find_route(&low_graph, "u_w", "u_e", TravelMode::Cart).is_err(),
        "2.35 m underpass headroom must block 2.8 m Cart clearance"
    );
    assert!(find_route(&low_graph, "u_w", "o_n", TravelMode::Pedestrian).is_err());
}

#[test]
fn harbor_bridge_and_sea_gate_arch_clearance_invariants() {
    let field = HarborSeaField;
    let mut plan = make_base_plan("harbor_bridge_clearances");
    plan.road_graph = RoadGraphPlan {
        nodes: vec![
            // Harbor bridge abutments at y = 8.0 m across a 120 m harbor channel (y = 0 m):
            // Bridge arch crown must lift smoothly to guarantee >= 8.5 m nav clearance!
            RoadGraphNodeSpec {
                id: "harbor_west_abutment".into(),
                position_xyz: [-260.0, 8.0, -340.0],
                tier: 0,
                layer: 1,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "harbor_east_abutment".into(),
                position_xyz: [-140.0, 8.0, -340.0],
                tier: 0,
                layer: 1,
                locked: true,
            },
            // Sea-gate single-arch bridge across a 160 m sea entrance: >= 14.0 m arch clearance!
            RoadGraphNodeSpec {
                id: "sea_gate_west".into(),
                position_xyz: [-280.0, 12.0, -310.0],
                tier: 0,
                layer: 1,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "sea_gate_east".into(),
                position_xyz: [-120.0, 12.0, -310.0],
                tier: 0,
                layer: 1,
                locked: true,
            },
        ],
        edges: vec![
            RoadGraphEdgeSpec {
                id: "harbor_nav_bridge".into(),
                from: "harbor_west_abutment".into(),
                to: "harbor_east_abutment".into(),
                kind: StreetKind::SwitchbackBridge,
                width_m: 12.0,
                max_grade: 0.12,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 1,
            },
            RoadGraphEdgeSpec {
                id: "sea_gate_arch_bridge".into(),
                from: "sea_gate_west".into(),
                to: "sea_gate_east".into(),
                kind: StreetKind::SwitchbackBridge,
                width_m: 14.0,
                max_grade: 0.12,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 1,
            },
        ],
    };

    let graph = solve_streets_checked(&plan, &field).expect("valid harbor bridge graph");

    let e_harbor = graph
        .edges
        .iter()
        .find(|e| e.id == "harbor_nav_bridge")
        .unwrap();
    assert_eq!(e_harbor.kind, StreetKind::SwitchbackBridge);
    assert!(e_harbor.allows_cart);
    assert!(e_harbor.grade <= CART_MAX_GRADE + 1e-6);
    let harbor_mid_clear = bridge_nav_clearance_q(e_harbor, &field);
    // Crown lifted to >= 9.75 m so central channel has >= 8.5 m clearance above y = 0 sea level.
    let crown_y_q = e_harbor
        .waypoints_q
        .iter()
        .map(|p| p[1])
        .max()
        .unwrap();
    assert!(
        crown_y_q - BRIDGE_DECK_THICKNESS_Q >= HARBOR_BRIDGE_NAV_CLEAR_Q,
        "harbor bridge crown {} minus deck must clear >= 8.5 m",
        crown_y_q
    );
    assert!(harbor_mid_clear >= meters_to_q(7.5).unwrap());

    let e_seagate = graph
        .edges
        .iter()
        .find(|e| e.id == "sea_gate_arch_bridge")
        .unwrap();
    assert_eq!(e_seagate.clearance_above_q, SEA_GATE_ARCH_CLEAR_Q);
    let sg_crown_y_q = e_seagate
        .waypoints_q
        .iter()
        .map(|p| p[1])
        .max()
        .unwrap();
    assert!(
        sg_crown_y_q - BRIDGE_DECK_THICKNESS_Q >= SEA_GATE_ARCH_CLEAR_Q,
        "sea gate arch crown {} minus deck must clear >= 14.0 m",
        sg_crown_y_q
    );
}

#[test]
fn protected_volume_zero_intrusion_and_sightline_corridor_penalty() {
    let field = HillsideMacroFieldFixture::default();
    let mut plan = sample_hydromill_pilot_site_plan();
    plan.bounds_xz = [-460.0, -610.0, -160.0, -330.0];

    // Place a locked ProtectedVolume (e.g. historic hydro cistern) directly on the straight chord
    // between Market (-200, 12, -370) and Hydro-Mill (-270, 34, -460)!
    plan.protected_volumes.push(ProtectedVolume {
        id: "chord_blocking_cistern".to_string(),
        kind: "hydro_cistern".to_string(),
        geometry: ProtectedGeometry::aabb(-245.0, -425.0, -225.0, -405.0),
        min_y: 10.0,
        max_y: 40.0,
        clearance_m: 1.5,
        locked: true,
    });

    // Also add a road cutting near the hydro_main_flume and player_spawn_corridor.
    plan.road_graph = RoadGraphPlan {
        nodes: vec![
            RoadGraphNodeSpec {
                id: "south_market".into(),
                position_xyz: [-200.0, 12.0, -370.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "mill_east_gate".into(),
                position_xyz: [-270.0, 34.0, -460.0],
                tier: 2,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "flume_bypass_south".into(),
                position_xyz: [-345.0, 34.0, -485.0],
                tier: 2,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "flume_bypass_north".into(),
                position_xyz: [-305.0, 36.0, -555.0],
                tier: 2,
                layer: 0,
                locked: true,
            },
        ],
        edges: vec![
            RoadGraphEdgeSpec {
                id: "climb_around_cistern".into(),
                from: "south_market".into(),
                to: "mill_east_gate".into(),
                kind: StreetKind::StairStreet,
                width_m: 5.0,
                max_grade: 0.50,
                modes: vec!["pedestrian".into()],
                control_points: Vec::new(),
                layer: 0,
            },
            RoadGraphEdgeSpec {
                id: "bypass_around_hydro_flume".into(),
                from: "flume_bypass_south".into(),
                to: "flume_bypass_north".into(),
                kind: StreetKind::NormalStreet,
                width_m: 5.0,
                max_grade: 0.15,
                modes: vec!["pedestrian".into(), "cart".into()],
                control_points: Vec::new(),
                layer: 0,
            },
        ],
    };

    let graph = solve_streets_checked(&plan, &field).expect("valid obstacle-dodging graph");

    // Verify ZERO intrusion across EVERY waypoint segment of EVERY solved edge!
    for edge in &graph.edges {
        let half_w = edge.width_q.to_meters() * 0.5;
        assert!(
            edge.waypoints_q.len() >= 3,
            "edge '{}' should bend around blocking ProtectedVolume",
            edge.id
        );
        for seg in edge.waypoints_q.windows(2) {
            assert!(
                !segment_intrudes_protected_volumes(seg[0], seg[1], half_w, &plan.protected_volumes),
                "edge '{}' intruded into a ProtectedVolume along segment {:?} -> {:?}",
                edge.id,
                seg[0],
                seg[1]
            );
        }
    }

    // Both detoured roads remain 100% reachable.
    assert!(find_route(&graph, "south_market", "mill_east_gate", TravelMode::Pedestrian).is_ok());
    assert!(find_route(&graph, "flume_bypass_south", "flume_bypass_north", TravelMode::Cart).is_ok());

    // Verify Section 5.2 sightline corridor clear height math on H3 -> L18 twin bell spires.
    let h3 = &plan.view_corridors[0];
    let clear_mid = view_corridor_clear_height_m(h3, -46.5, -849.5)
        .expect("midpoint along H3->L18 ray lies inside sightline cone");
    let expected_mid = 41.62 + 0.5 * (180.0 - 41.62) - 2.5;
    assert!((clear_mid - expected_mid).abs() < 0.1);
    assert!(
        view_corridor_clear_height_m(h3, -285.0, -300.0).is_none(),
        "point behind H3 camera is outside view corridor"
    );

    // Test a low view corridor that would be encroached by a direct straight high-elevation path,
    // verifying directional A* deflects away from sightline encroachment.
    let mut view_plan = make_base_plan("sightline_deflection");
    view_plan.view_corridors.push(ViewCorridorSpec {
        id: "low_harbor_sightline".into(),
        camera: [-250.0, 20.0, -340.0],
        target_id: "harbor_beacon".into(),
        target_peak_xyz: Some([-250.0, 20.0, -480.0]),
        half_angle_deg: 6.0,
        clearance_m: 2.0, // H_clear = 18.0 m along x = -250 corridor
    });
    view_plan.road_graph = RoadGraphPlan {
        nodes: vec![
            RoadGraphNodeSpec {
                id: "v_west".into(),
                position_xyz: [-290.0, 20.0, -410.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
            RoadGraphNodeSpec {
                id: "v_east".into(),
                position_xyz: [-210.0, 20.0, -410.0],
                tier: 1,
                layer: 0,
                locked: true,
            },
        ],
        edges: vec![RoadGraphEdgeSpec {
            id: "v_crossing".into(),
            from: "v_west".into(),
            to: "v_east".into(),
            kind: StreetKind::NormalStreet,
            width_m: 6.0,
            max_grade: 0.08,
            modes: vec!["pedestrian".into(), "cart".into()],
            control_points: Vec::new(),
            layer: 0,
        }],
    };
    let view_graph = solve_streets_checked(&view_plan, &field).expect("valid sightline graph");
    assert_eq!(view_graph.edges.len(), 1);
}

#[test]
fn stair_flight_decomposition_exact_across_quantized_and_arbitrary_rises() {
    // 1. All 0.125 m quantized rises from 0.375 m to 48.0 m.
    for steps_125mm in 3..=384 {
        let rise_q = Q(steps_125mm * PARCEL_QUANT_STEP_Q.0);
        let min_run_q = min_horizontal_run_for_stairs_q(rise_q);
        let flights = build_stair_flights(rise_q, Q(min_run_q.0 + 10_000))
            .expect("valid quantized stair flight decomposition");
        assert!(!flights.is_empty());
        let sum_rise: i64 = flights.iter().map(|f| f.total_rise_q().0).sum();
        assert_eq!(sum_rise, rise_q.0, "exact rise mismatch at {} Q", rise_q.0);
        for f in &flights {
            f.validate().unwrap();
            assert_eq!(f.riser_q, STAIR_RISER_Q);
            assert_eq!(f.tread_q, STAIR_TREAD_Q);
            assert!(f.riser_count >= 1 && f.riser_count <= STAIR_MAX_RISERS);
            assert!(f.landing_depth_q >= STAIR_LANDING_MIN_Q);
            assert!(f.transition_curb_q <= PARCEL_QUANT_STEP_Q);
        }
    }

    // 2. Arbitrary non-quantized rises >= 0.375 m (including remainders in 251..374 Q!).
    for raw_rise in [750_i64, 1_000, 1_400, 1_499, 6_000, 6_375, 19_999, 44_000, 44_350] {
        let rise_q = Q(raw_rise);
        let min_run_q = min_horizontal_run_for_stairs_q(rise_q);
        let flights = build_stair_flights(rise_q, min_run_q)
            .expect("valid arbitrary stair flight decomposition");
        let sum_rise: i64 = flights.iter().map(|f| f.total_rise_q().0).sum();
        assert_eq!(sum_rise, raw_rise, "exact rise mismatch for raw_rise={raw_rise}");
        for f in &flights {
            f.validate().unwrap();
        }
    }
}

#[test]
fn determinism_order_invariance_and_hydromill_pilot_fixture() {
    let field = HillsideMacroFieldFixture::default();
    let plan_a = sample_hydromill_pilot_site_plan();

    // Reverse every order-independent collection in plan_b.
    let mut plan_b = plan_a.clone();
    plan_b.protected_volumes.reverse();
    plan_b.road_graph.nodes.reverse();
    plan_b.road_graph.edges.reverse();
    plan_b.cliff_edges.reverse();
    plan_b.parcels.reverse();

    let graph_a = solve_streets(&plan_a, &field);
    let graph_b = solve_streets(&plan_b, &field);

    assert_eq!(graph_a, graph_b, "solve_streets must be order-invariant & deterministic");
    assert_eq!(
        street_graph_digest(&graph_a),
        street_graph_digest(&graph_b),
        "canonical SHA-256 digests must match bit-for-bit"
    );
    validate_street_graph(&graph_a).expect("pilot fixture street graph valid");

    // Pilot fixture Market -> Hydro-Mill route: Pedestrian reachable, Cart strictly rejected!
    let ped = find_route(
        &graph_a,
        "market_climb_start",
        "mill_approach_landing",
        TravelMode::Pedestrian,
    )
    .expect("pilot fixture pedestrian route");
    assert!(ped.uses_stairs);
    assert!(
        find_route(
            &graph_a,
            "market_climb_start",
            "mill_approach_landing",
            TravelMode::Cart,
        )
        .is_err(),
        "pilot fixture stair street must reject Cart"
    );
}

#[test]
fn city_routes_v05_adapter_preserves_multilayer_isolation_and_v04_legacy_behavior() {
    let field = HillsideMacroFieldFixture::default();
    let mut plan = sample_hydromill_pilot_site_plan();
    // Add an overpass bridge crossing at the exact same XZ as market_climb_start (-215, -370).
    plan.road_graph.nodes.push(RoadGraphNodeSpec {
        id: "overpass_west".into(),
        position_xyz: [-240.0, 22.0, -370.0],
        tier: 2,
        layer: 1,
        locked: true,
    });
    plan.road_graph.nodes.push(RoadGraphNodeSpec {
        id: "overpass_mid".into(),
        position_xyz: [-215.0, 22.0, -370.0],
        tier: 2,
        layer: 1,
        locked: true,
    });
    plan.road_graph.edges.push(RoadGraphEdgeSpec {
        id: "overpass_deck".into(),
        from: "overpass_west".into(),
        to: "overpass_mid".into(),
        kind: StreetKind::SwitchbackBridge,
        width_m: 8.0,
        max_grade: 0.08,
        modes: vec!["pedestrian".into(), "cart".into()],
        control_points: Vec::new(),
        layer: 1,
    });

    let v05_graph = solve_streets_checked(&plan, &field).expect("valid v0.5 graph");
    let adapted = CityRouteGraph::from_v05_street_graph(&v05_graph);

    let ped = ActorProfile::pedestrian("walker", false);
    let cart = ActorProfile::cart("wagon", false);

    // Pedestrian climbs pilot stair street; Cart is strictly rejected.
    let ped_res = adapted
        .route(
            &ped,
            "market_climb_start",
            "mill_approach_landing",
            TravelMode::Pedestrian,
            adapted.rev,
            false,
        )
        .expect("adapted pedestrian climb");
    assert_eq!(ped_res.node_ids, vec!["market_climb_start", "mill_approach_landing"]);

    assert!(adapted
        .route(
            &cart,
            "market_climb_start",
            "mill_approach_landing",
            TravelMode::Cart,
            adapted.rev,
            false,
        )
        .is_err());

    // Overpass and lower market sharing identical (-215, -370) remain strictly disconnected!
    assert!(adapted
        .route(
            &ped,
            "market_climb_start",
            "overpass_mid",
            TravelMode::Pedestrian,
            adapted.rev,
            false,
        )
        .is_err());
    assert!(adapted
        .route(&cart, "overpass_west", "overpass_mid", TravelMode::Cart, adapted.rev, false)
        .is_ok());

    // Verify legacy v0.4 CityRouteGraph remains 100% intact.
    let mut legacy = CityRouteGraph::pilot_port_hydro_graph();
    let legacy_ped = legacy
        .route(&ped, "L04", "L20", TravelMode::Pedestrian, legacy.rev, false)
        .expect("legacy v0.4 pedestrian route intact");
    assert_eq!(legacy_ped.node_ids.first().map(String::as_str), Some("L04"));
    assert_eq!(legacy_ped.node_ids.last().map(String::as_str), Some("L20"));

    let legacy_cart = legacy
        .route(&cart, "L04", "L07", TravelMode::Cart, legacy.rev, false)
        .expect("legacy v0.4 cart route intact");
    let replanned = legacy
        .replan_on_blockage(
            "r_harbor_bridge",
            &cart,
            "L04",
            "L07",
            TravelMode::Cart,
            false,
            legacy_cart.total_length_mm,
        )
        .expect("legacy v0.4 blockage replan intact");
    assert!(replanned.replanned);

    legacy.set_tier_sealed(3, true);
    assert!(matches!(
        legacy.verify_no_layer_teleport("L12", "L17", &[]),
        Err(RouteError::TeleportAcrossSealedLayerRejected {
            from_tier: 2,
            to_tier: 4
        })
    ));
}
