//! Wave 5 Package V5-07: Urban Streetwall & Continuous Building Frontage Generation
//! Acceptance & Regression Suite (`cargo test --manifest-path rust/seed_core/Cargo.toml --test v5_07`).
//!
//! Proves all V5-07 hard acceptance gates:
//! 1. Buildable street-edge extraction excluding intersections (4-way & T-junction),
//!    doorways/gates, civic axes, and waterfront openings.
//! 2. Deterministic parcel packing using mature catalog buildings + `pack_streetwall_connectors`
//!    (zero flat stretched box slabs, isotropic `uniform_scale == 1.0`).
//! 3. Pure-data building sidecar consumption (`frontageWidthM`, `depthM`, `storeyHeightsM`,
//!    `streetNormal`, `joinEdges`, `entranceSockets`, `foundationFootprint`,
//!    `wallSurfaceBindings`, `fixtureSockets`, `awningClearanceM`) with graceful fallback.
//! 4. Hard quantitative thresholds:
//!    - Commercial main street buildable frontage coverage >= 85%
//!    - General urban districts buildable frontage coverage >= 70%
//!    - Max unplanned frontage gap <= 5.0 m
//!    - Max consecutive identical facade archetypes <= 2
//!    - Doorway obstruction == 0
//!    - Road carriageway & sidewalk encroachment == 0
//!    - Corner-building turn articulation (dual frontage), roofline/eave variation,
//!      secondary alley depth & rear/side facade coverage
//!    - Deterministic bit-identical replay across repeated & permuted runs.

use seed_core::relief::composition_spec::CompositionSpec;
use seed_core::relief::parcels::urban_blocks::{
    BuildingFrontageSidecar, EntranceSocketSpec, FixtureSocketSpec, JoinEdgeSpec,
    StreetwallPlacementRole, StreetwallSolveInput, UrbanBlocksPlan, WallSurfaceBindingSpec,
    default_v5_streetwall_connector_envelopes, solve_streetwall_frontages,
    solve_urban_blocks_streetwalls,
};
use seed_core::urban_grammar::district_profile::{
    DistrictArchetype, FrontageCoverageTier, V5_COMMERCIAL_FRONTAGE_COVERAGE_MIN,
    V5_MAX_CONSECUTIVE_IDENTICAL_FACADES, V5_MAX_UNPLANNED_FRONTAGE_GAP_M,
    V5_URBAN_FRONTAGE_COVERAGE_MIN, streetwall_policy_for,
};
use seed_core::urban_grammar::street_grammar::{
    FrontageExclusionKind, FrontageExclusionZone, StreetFrontageEdgeInput,
    V5_DEFAULT_MIN_BUILDABLE_SPAN_M, extract_buildable_frontage_spans,
};

const REAL_V06_COMPOSITION_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");
const REAL_V06_BLOCKS_JSON: &str = include_str!("../../../godot/data/capital_blocks_v06.json");

fn build_greyharbor_v5_street_network() -> (Vec<StreetFrontageEdgeInput>, Vec<FrontageExclusionZone>)
{
    // 1. Commercial High Street (E-W Market Avenue, 140 m long)
    let market_high = StreetFrontageEdgeInput::from_street_grammar(
        "st_greyharbor_market_high",
        "dist_greyharbor_market",
        DistrictArchetype::Market,
        true,
        vec![[-70.0, 0.0], [70.0, 0.0]],
        [12.0, 14.0],
    );

    // 2. Guild Cross Avenue intersecting Market High at x = 0 (4-way crossing)
    let guild_cross = StreetFrontageEdgeInput::from_street_grammar(
        "st_greyharbor_guild_cross",
        "dist_greyharbor_guild",
        DistrictArchetype::Guild,
        true,
        vec![[0.0, -64.0], [0.0, 64.0]],
        [12.0, 18.0],
    );

    // 3. Harbor Quay Boulevard (commercial main street, single-sided waterfront on -1 side!)
    let mut harbor_quay = StreetFrontageEdgeInput::from_street_grammar(
        "st_greyharbor_harbor_quay",
        "dist_greyharbor_harbor",
        DistrictArchetype::Harbor,
        true,
        vec![[-68.0, 64.0], [68.0, 64.0]],
        [4.0, 6.0],
    );
    // +1 side faces south into the harbor basin (waterfront); only -1 landward side is active!
    harbor_quay.active_sides = [true, false];

    // 4. Inner City Residential Promenade (general urban district, T-junctions Guild Cross at z=-64)
    let inner_promenade = StreetFrontageEdgeInput::from_street_grammar(
        "st_greyharbor_inner_promenade",
        "dist_greyharbor_inner_city",
        DistrictArchetype::InnerCity,
        false,
        vec![[-64.0, -64.0], [64.0, -64.0]],
        [18.0, 22.0],
    );

    // 5. Citadel Terrace Lane (general urban district, separated north avenue)
    let citadel_lane = StreetFrontageEdgeInput::from_street_grammar(
        "st_greyharbor_citadel_lane",
        "dist_greyharbor_citadel",
        DistrictArchetype::Citadel,
        false,
        vec![[-56.0, -120.0], [56.0, -120.0]],
        [28.0, 32.0],
    );

    let boff_market = market_high.build_line_offset_m();
    let boff_harbor = harbor_quay.build_line_offset_m();

    let exclusions = vec![
        // Surveyed gate/doorway along Market High south build line (+1 side)
        FrontageExclusionZone::point(
            "excl_market_guild_portal",
            FrontageExclusionKind::DoorwayOrGate,
            [-36.0, boff_market],
            2.2,
            3.0,
        )
        .with_side(1),
        // Civic plaza axis opening on Market High north side (-1 side)
        FrontageExclusionZone::segment(
            "excl_market_civic_axis",
            FrontageExclusionKind::CivicAxis,
            [32.0, -boff_market],
            [42.0, -boff_market],
            1.5,
            4.0,
        )
        .with_side(-1),
        // Waterfront slipway opening along Harbor Quay landward edge (-1 side)
        FrontageExclusionZone::segment(
            "excl_harbor_slipway_opening",
            FrontageExclusionKind::WaterfrontOpening,
            [28.0, 64.0 - boff_harbor],
            [40.0, 64.0 - boff_harbor],
            1.5,
            4.5,
        )
        .with_side(-1),
    ];

    (
        vec![
            market_high,
            guild_cross,
            harbor_quay,
            inner_promenade,
            citadel_lane,
        ],
        exclusions,
    )
}

fn sample_building_sidecars() -> Vec<BuildingFrontageSidecar> {
    vec![
        BuildingFrontageSidecar {
            asset_id: "mc11_lower_town_arcaded_shophouse".to_string(),
            facade_archetype: Some("arch_arcaded_shophouse".to_string()),
            is_connector_kit: false,
            is_corner_building: true,
            frontage_width_m: Some(12.0),
            depth_m: Some(10.0),
            storey_heights_m: vec![3.6, 3.0, 2.8],
            street_normal: Some([0.0, 0.0, 1.0]),
            join_edges: vec![
                JoinEdgeSpec {
                    side: "left".to_string(),
                    offset_m: -6.0,
                    height_m: 9.4,
                    profile: "arcade_pier".to_string(),
                },
                JoinEdgeSpec {
                    side: "right".to_string(),
                    offset_m: 6.0,
                    height_m: 9.4,
                    profile: "arcade_pier".to_string(),
                },
            ],
            entrance_sockets: vec![EntranceSocketSpec {
                id: "arcade_shop_entry".to_string(),
                local_position_m: [0.0, 0.0, 5.0],
                local_normal_xz: [0.0, 1.0],
                width_m: 2.0,
                clearance_depth_m: 1.8,
            }],
            foundation_footprint: vec![[-6.0, 5.0], [6.0, 5.0], [6.0, -5.0], [-6.0, -5.0]],
            wall_surface_bindings: vec![
                WallSurfaceBindingSpec {
                    zone: "ground_shopfront".to_string(),
                    surface_kit_id: "wall_ashlar_limestone_coursed".to_string(),
                    uv_mode: "wall_uv".to_string(),
                },
                WallSurfaceBindingSpec {
                    zone: "upper_wall".to_string(),
                    surface_kit_id: "wall_stucco_timber_frame".to_string(),
                    uv_mode: "wall_uv".to_string(),
                },
            ],
            fixture_sockets: vec![
                FixtureSocketSpec {
                    id: "lantern_left".to_string(),
                    role: "wall_lantern".to_string(),
                    local_position_m: [-4.5, 3.2, 5.05],
                    local_normal_xz: [0.0, 1.0],
                },
                FixtureSocketSpec {
                    id: "shop_sign_center".to_string(),
                    role: "shop_sign".to_string(),
                    local_position_m: [0.0, 3.5, 5.1],
                    local_normal_xz: [0.0, 1.0],
                },
            ],
            awning_clearance_m: Some(2.85),
        },
        BuildingFrontageSidecar {
            asset_id: "mc12_corner_inn_and_guildhouse".to_string(),
            facade_archetype: Some("arch_corner_guildhouse".to_string()),
            is_connector_kit: false,
            is_corner_building: true,
            frontage_width_m: Some(16.0),
            depth_m: Some(16.0),
            storey_heights_m: vec![4.0, 3.4, 3.2, 3.0],
            street_normal: Some([0.0, 0.0, 1.0]),
            join_edges: vec![
                JoinEdgeSpec {
                    side: "left".to_string(),
                    offset_m: -8.0,
                    height_m: 13.6,
                    profile: "chamfer_corner".to_string(),
                },
                JoinEdgeSpec {
                    side: "right".to_string(),
                    offset_m: 8.0,
                    height_m: 13.6,
                    profile: "party_wall".to_string(),
                },
            ],
            entrance_sockets: vec![EntranceSocketSpec {
                id: "corner_inn_portal".to_string(),
                local_position_m: [0.0, 0.0, 8.0],
                local_normal_xz: [0.0, 1.0],
                width_m: 2.2,
                clearance_depth_m: 2.0,
            }],
            foundation_footprint: vec![[-8.0, 8.0], [8.0, 8.0], [8.0, -8.0], [-8.0, -8.0]],
            wall_surface_bindings: vec![WallSurfaceBindingSpec {
                zone: "plinth".to_string(),
                surface_kit_id: "wall_dressed_basalt_plinth".to_string(),
                uv_mode: "wall_triplanar".to_string(),
            }],
            fixture_sockets: vec![FixtureSocketSpec {
                id: "corner_beacon".to_string(),
                role: "wall_lantern".to_string(),
                local_position_m: [-7.2, 3.8, 8.05],
                local_normal_xz: [0.0, 1.0],
            }],
            awning_clearance_m: Some(3.1),
        },
        BuildingFrontageSidecar {
            asset_id: "c8_shop_redbrick_hearth_bakery".to_string(),
            facade_archetype: Some("arch_redbrick_bakery".to_string()),
            is_connector_kit: false,
            is_corner_building: false,
            frontage_width_m: Some(10.94),
            depth_m: Some(8.44),
            storey_heights_m: vec![3.3, 2.9, 2.6],
            street_normal: Some([1.0, 0.0, 0.0]), // Non-default +X front normal tests yaw compensation!
            join_edges: vec![JoinEdgeSpec {
                side: "left".to_string(),
                offset_m: -5.47,
                height_m: 8.8,
                profile: "stepped_gable".to_string(),
            }],
            entrance_sockets: vec![EntranceSocketSpec {
                id: "bakery_door".to_string(),
                local_position_m: [0.0, 0.0, 4.22],
                local_normal_xz: [0.0, 1.0],
                width_m: 1.6,
                clearance_depth_m: 1.7,
            }],
            foundation_footprint: vec![
                [-5.47, 4.22],
                [5.47, 4.22],
                [5.47, -4.22],
                [-5.47, -4.22],
            ],
            wall_surface_bindings: vec![WallSurfaceBindingSpec {
                zone: "upper_wall".to_string(),
                surface_kit_id: "wall_red_brick_coursed".to_string(),
                uv_mode: "wall_uv".to_string(),
            }],
            fixture_sockets: vec![FixtureSocketSpec {
                id: "bakery_sign".to_string(),
                role: "shop_sign".to_string(),
                local_position_m: [1.5, 3.1, 4.3],
                local_normal_xz: [0.0, 1.0],
            }],
            awning_clearance_m: Some(2.6),
        },
    ]
}

#[test]
fn buildable_edge_extraction_excludes_intersections_doors_axes_and_waterfronts() {
    let (streets, exclusions) = build_greyharbor_v5_street_network();
    let res = extract_buildable_frontage_spans(&streets, &exclusions, V5_DEFAULT_MIN_BUILDABLE_SPAN_M);

    assert!(
        res.detected_intersections >= 3,
        "must detect MarketxGuild 4-way, GuildxHarbor T, and GuildxInner T (got {})",
        res.detected_intersections
    );
    assert!(res.spans.len() >= 10, "expected >= 10 buildable spans, got {}", res.spans.len());
    assert!(res.excluded_length_m > 40.0, "must exclude intersections + doors + civic + waterfront");

    // Verify all 4 exclusion categories were honored and recorded.
    for kind in [
        FrontageExclusionKind::Intersection,
        FrontageExclusionKind::DoorwayOrGate,
        FrontageExclusionKind::CivicAxis,
        FrontageExclusionKind::WaterfrontOpening,
    ] {
        assert!(
            res.excluded_intervals.iter().any(|iv| iv.kind == kind),
            "missing recorded exclusion interval for {:?}",
            kind
        );
    }

    // Harbor Quay +1 side faces the harbor basin and must emit ZERO buildable spans.
    assert!(
        !res.spans
            .iter()
            .any(|s| s.street_id == "st_greyharbor_harbor_quay" && s.side == 1),
        "waterfront seaward side (+1) of Harbor Quay must remain open"
    );

    // Inner Promenade north (-1) side opposite the south-incoming Guild Cross T-junction remains unbroken!
    let inner_north_spans: Vec<_> = res
        .spans
        .iter()
        .filter(|s| s.street_id == "st_greyharbor_inner_promenade" && s.side == -1)
        .collect();
    assert_eq!(
        inner_north_spans.len(),
        1,
        "opposite side of a T-junction must stay continuous rather than falsely split"
    );

    // Every span must respect carriageway + sidewalk offset and emit corner turns at intersections.
    let mut corner_endpoints = 0usize;
    for sp in &res.spans {
        assert!(
            sp.build_line_offset_m >= sp.sidewalk_outer_offset_m - 1e-6
                && sp.sidewalk_outer_offset_m >= sp.carriageway_half_width_m - 1e-6,
            "span {} violated street cross-section offsets",
            sp.span_id
        );
        if sp.corner_start.is_some() {
            corner_endpoints += 1;
        }
        if sp.corner_end.is_some() {
            corner_endpoints += 1;
        }
    }
    assert!(
        corner_endpoints >= 8,
        "intersections must annotate corner turn specs on adjacent spans (got {})",
        corner_endpoints
    );
}

#[test]
fn commercial_main_street_and_urban_districts_meet_all_v5_07_hard_gates() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json must parse");
    let mut catalog = comp.asset_envelopes.clone();
    catalog.extend(default_v5_streetwall_connector_envelopes());

    let (streets, exclusions) = build_greyharbor_v5_street_network();
    let sidecars = sample_building_sidecars();

    let input = StreetwallSolveInput {
        world_seed: 20261225,
        region_id: "greyharbor_v5_07_commercial_and_urban".to_string(),
        streets,
        exclusions,
        catalog,
        sidecars,
        protected_volumes: Vec::new(),
        visual_corridors: Vec::new(),
        existing_building_obbs: Vec::new(),
        min_buildable_span_m: V5_DEFAULT_MIN_BUILDABLE_SPAN_M,
        enable_alley_depth: true,
    };

    let sol = solve_streetwall_frontages(&input).expect("V5-07 streetwall solver must succeed");
    let m = &sol.metrics;

    println!(
        "V5-07 RUST SUMMARY: spans={} placements={} (primary={} corner={} conn={} bridge={} alley_depth={} alleys={}) comm_cov={:.2}% urban_cov={:.2}% max_gap={:.2}m max_consec={} door_obs={} cw_enc={} sw_enc={} overlap={} scale_err={} flat_slab={} eaves={} range={:.2}m sidecar={} fallback={} digest={}",
        m.span_count,
        m.placement_count,
        m.primary_building_count,
        m.corner_building_count,
        m.connector_kit_count,
        m.alley_bridge_count,
        m.alley_depth_building_count,
        m.planned_alley_count,
        m.commercial_buildable_coverage_01 * 100.0,
        m.general_urban_buildable_coverage_01 * 100.0,
        m.max_unplanned_gap_m,
        m.max_consecutive_identical_archetypes,
        m.doorway_obstruction_count,
        m.carriageway_encroachment_count,
        m.sidewalk_encroachment_count,
        m.building_overlap_count,
        m.non_uniform_scale_violations,
        m.flat_slab_gap_plug_count,
        m.distinct_eave_heights_count,
        m.eave_height_range_m,
        m.sidecar_consumed_count,
        m.catalog_fallback_count,
        &sol.digest_hex[..16],
    );

    // Hard Acceptance Gates (Prompt Requirement #3)
    assert!(
        m.commercial_buildable_coverage_01 >= V5_COMMERCIAL_FRONTAGE_COVERAGE_MIN,
        "commercial main street coverage {:.4} < {:.2}",
        m.commercial_buildable_coverage_01,
        V5_COMMERCIAL_FRONTAGE_COVERAGE_MIN
    );
    assert!(
        m.general_urban_buildable_coverage_01 >= V5_URBAN_FRONTAGE_COVERAGE_MIN,
        "general urban district coverage {:.4} < {:.2}",
        m.general_urban_buildable_coverage_01,
        V5_URBAN_FRONTAGE_COVERAGE_MIN
    );
    assert!(
        m.max_unplanned_gap_m <= V5_MAX_UNPLANNED_FRONTAGE_GAP_M,
        "max unplanned frontage gap {:.3}m > {:.1}m",
        m.max_unplanned_gap_m,
        V5_MAX_UNPLANNED_FRONTAGE_GAP_M
    );
    assert!(
        m.max_consecutive_identical_archetypes <= V5_MAX_CONSECUTIVE_IDENTICAL_FACADES,
        "max consecutive identical archetypes {} > {}",
        m.max_consecutive_identical_archetypes,
        V5_MAX_CONSECUTIVE_IDENTICAL_FACADES
    );
    assert_eq!(m.doorway_obstruction_count, 0, "doorway obstruction must be 0");
    assert_eq!(
        m.carriageway_encroachment_count, 0,
        "road carriageway encroachment must be 0"
    );
    assert_eq!(
        m.sidewalk_encroachment_count, 0,
        "road sidewalk encroachment must be 0"
    );
    assert_eq!(m.building_overlap_count, 0, "building overlap must be 0");
    assert_eq!(
        m.non_uniform_scale_violations, 0,
        "all buildings must keep isotropic uniform_scale == 1.0"
    );
    assert_eq!(
        m.flat_slab_gap_plug_count, 0,
        "flat stretched box slabs are strictly forbidden"
    );
    assert!(m.all_hard_gates_passed, "all_hard_gates_passed must be true");

    // Architectural articulation gates: corners, varied eaves, alley depth, 4-sided coverage
    assert!(
        m.corner_building_count >= 4,
        "must articulate corner turn buildings at intersections (got {})",
        m.corner_building_count
    );
    assert!(
        sol.placements
            .iter()
            .any(|p| p.role == StreetwallPlacementRole::CornerTurnBuilding
                && p.facade_coverage.dual_frontage_corner
                && p.secondary_street_normal_xz.is_some()),
        "corner buildings must carry explicit dual-frontage secondary street normal"
    );
    assert!(
        m.distinct_eave_heights_count >= 4 && m.eave_height_range_m >= 2.0,
        "streetwall rooflines must have real eave variation (distinct={}, range={:.2}m)",
        m.distinct_eave_heights_count,
        m.eave_height_range_m
    );
    assert!(
        m.alley_depth_building_count >= 4,
        "must populate secondary alley depth & rear courtyard facades (got {})",
        m.alley_depth_building_count
    );
    for p in &sol.placements {
        assert!(
            p.facade_coverage.front_facade
                && p.facade_coverage.left_side_facade
                && p.facade_coverage.right_side_facade
                && p.facade_coverage.rear_facade
                && p.facade_coverage.roof_silhouette,
            "placement {} must provide full 3D facade & roof silhouette coverage",
            p.placement_id
        );
    }

    // Determinism across repeated runs AND permuted input order
    let sol_repeat = solve_streetwall_frontages(&input).expect("repeat solve must succeed");
    assert_eq!(
        sol.digest_hex, sol_repeat.digest_hex,
        "repeated seeded runs must produce bit-identical SHA-256 digest"
    );

    let mut permuted = input.clone();
    permuted.streets.reverse();
    permuted.exclusions.reverse();
    permuted.catalog.reverse();
    permuted.sidecars.reverse();
    let sol_perm = solve_streetwall_frontages(&permuted).expect("permuted solve must succeed");
    assert_eq!(
        sol.digest_hex, sol_perm.digest_hex,
        "streetwall solver must be order-invariant under input permutation"
    );
}

#[test]
fn pure_data_building_sidecar_consumption_and_graceful_catalog_fallback() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json must parse");
    let (streets, exclusions) = build_greyharbor_v5_street_network();
    let sidecars = sample_building_sidecars();

    let input = StreetwallSolveInput {
        world_seed: 777123,
        region_id: "v5_07_sidecar_test".to_string(),
        streets,
        exclusions,
        catalog: comp.asset_envelopes.clone(),
        sidecars,
        protected_volumes: Vec::new(),
        visual_corridors: Vec::new(),
        existing_building_obbs: Vec::new(),
        min_buildable_span_m: V5_DEFAULT_MIN_BUILDABLE_SPAN_M,
        enable_alley_depth: true,
    };

    let sol = solve_streetwall_frontages(&input).expect("sidecar solve must succeed");
    assert!(sol.metrics.all_hard_gates_passed);
    assert!(
        sol.metrics.sidecar_consumed_count > 0,
        "must consume provided pure-data building sidecars"
    );
    assert!(
        sol.metrics.catalog_fallback_count > 0,
        "must gracefully fall back to measured catalog bounds when sidecar is absent"
    );

    // Verify all 10 pure-data sidecar fields were consumed on sidecar-backed placements.
    let sc_placement = sol
        .placements
        .iter()
        .find(|p| p.asset_id == "mc11_lower_town_arcaded_shophouse")
        .expect("mc11 sidecar building must be placed");
    assert!(sc_placement.used_sidecar);
    for expected_field in [
        "frontageWidthM",
        "depthM",
        "storeyHeightsM",
        "streetNormal",
        "joinEdges",
        "entranceSockets",
        "foundationFootprint",
        "wallSurfaceBindings",
        "fixtureSockets",
        "awningClearanceM",
    ] {
        assert!(
            sc_placement
                .sidecar_fields_consumed
                .iter()
                .any(|f| f == expected_field),
            "expected sidecar field '{}' consumed on mc11, got {:?}",
            expected_field,
            sc_placement.sidecar_fields_consumed
        );
    }
    assert_eq!(sc_placement.storey_heights_m, vec![3.6, 3.0, 2.8]);
    assert!((sc_placement.awning_clearance_m - 2.85).abs() < 1e-6);
    assert_eq!(sc_placement.wall_surface_bindings.len(), 2);
    assert_eq!(sc_placement.fixture_sockets_world.len(), 2);
    assert_eq!(sc_placement.entrance_world_xyz.len(), 1);
    assert_eq!(sc_placement.foundation_footprint_xz.len(), 4);

    // Verify fallback placement without sidecar still produces valid foundation, entrance, and bounds.
    let fb_placement = sol
        .placements
        .iter()
        .find(|p| !p.used_sidecar && p.role == StreetwallPlacementRole::PrimaryStreetwallBuilding)
        .expect("catalog fallback building must be placed");
    assert!(fb_placement.sidecar_fields_consumed.is_empty());
    assert_eq!(fb_placement.foundation_footprint_xz.len(), 4);
    assert!(!fb_placement.entrance_world_xyz.is_empty());
    assert!((fb_placement.uniform_scale - 1.0).abs() < 1e-6);
}

#[test]
fn real_capital_blocks_v06_streetwalls_solve_cleanly_via_urban_blocks_bridge() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json must parse");
    let blocks_plan = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON)
        .expect("real capital_blocks_v06.json must parse");

    let sol = solve_urban_blocks_streetwalls(
        &blocks_plan,
        &blocks_plan.street_frontages,
        &comp.asset_envelopes,
        &sample_building_sidecars(),
        &[],
    )
    .expect("solve_urban_blocks_streetwalls must succeed on real capital_blocks_v06.json");

    let m = &sol.metrics;
    println!(
        "V5-07 CAPITAL BRIDGE: spans={} placements={} comm_cov={:.2}% urban_cov={:.2}% max_gap={:.2}m max_consec={} door_obs={} cw_enc={} sw_enc={} overlap={} alleys={} alley_bldgs={}",
        m.span_count,
        m.placement_count,
        m.commercial_buildable_coverage_01 * 100.0,
        m.general_urban_buildable_coverage_01 * 100.0,
        m.max_unplanned_gap_m,
        m.max_consecutive_identical_archetypes,
        m.doorway_obstruction_count,
        m.carriageway_encroachment_count,
        m.sidewalk_encroachment_count,
        m.building_overlap_count,
        m.planned_alley_count,
        m.alley_depth_building_count,
    );

    assert!(m.all_hard_gates_passed, "real capital corridor V5-07 gates must pass");
    assert!(m.commercial_buildable_coverage_01 >= V5_COMMERCIAL_FRONTAGE_COVERAGE_MIN);
    assert!(m.general_urban_buildable_coverage_01 >= V5_URBAN_FRONTAGE_COVERAGE_MIN);
    assert!(m.max_unplanned_gap_m <= V5_MAX_UNPLANNED_FRONTAGE_GAP_M);
    assert!(m.max_consecutive_identical_archetypes <= V5_MAX_CONSECUTIVE_IDENTICAL_FACADES);
    assert_eq!(m.doorway_obstruction_count, 0);
    assert_eq!(m.carriageway_encroachment_count, 0);
    assert_eq!(m.sidewalk_encroachment_count, 0);
    assert_eq!(m.building_overlap_count, 0);
}

#[test]
fn district_streetwall_policies_cover_all_archetypes_with_verified_kits() {
    for arch in DistrictArchetype::ALL {
        let pol = streetwall_policy_for(arch);
        assert_eq!(pol.archetype, arch);
        assert_eq!(pol.max_consecutive_identical, V5_MAX_CONSECUTIVE_IDENTICAL_FACADES);
        assert!(!pol.preferred_main_buildings.is_empty());
        assert!(!pol.preferred_corner_buildings.is_empty());
        assert!(!pol.preferred_connector_kits.is_empty());
        assert!(!pol.preferred_section_kits.is_empty());
        assert!(!pol.preferred_alley_bridges.is_empty());
        assert!(pol.eave_height_range_m[0] < pol.eave_height_range_m[1]);
        assert!(pol.preferred_connector_kits.iter().all(|id| id.starts_with("sw_conn_")));
        assert!(pol.preferred_section_kits.iter().all(|id| id.starts_with("u_sec_")));
        if pol.default_tier == FrontageCoverageTier::CommercialMainStreet {
            assert!(pol.min_frontage_coverage_01 >= V5_COMMERCIAL_FRONTAGE_COVERAGE_MIN);
            assert!(pol.max_unplanned_gap_m <= V5_MAX_UNPLANNED_FRONTAGE_GAP_M);
        } else if pol.default_tier == FrontageCoverageTier::GeneralUrban {
            assert!(pol.min_frontage_coverage_01 >= V5_URBAN_FRONTAGE_COVERAGE_MIN);
            assert!(pol.max_unplanned_gap_m <= V5_MAX_UNPLANNED_FRONTAGE_GAP_M);
        }
    }
}
