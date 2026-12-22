//! WP-060-N (`建筑化挡墙`) acceptance test suite for monumental vaulted arcade retaining walls,
//! passable road/bridge/stair arch clearance preservation, steep-slope stepped plinth grounding
//! (`0.00 mm` floating gaps), v0.5 compatibility, and SHA-256 determinism.

use std::collections::BTreeSet;

use seed_core::relief::fixtures::{HillsideMacroFieldFixture, sample_hydromill_pilot_site_plan};
use seed_core::relief::foundation::{
    MASONRY_COURSE_HEIGHT_Q, MacroFieldSurfaceQuery, solve_envelope_stepped_foundation,
    solve_stepped_plinth_on_slope,
};
use seed_core::relief::retaining::arcade::{
    ARCADE_MAX_ARCH_SPAN_M, ARCADE_MAX_BLANK_WALL_RUN_M, ARCADE_MAX_RECESS_DEPTH_M,
    ARCADE_MIN_ARCH_SPAN_M, ARCADE_MIN_RECESS_DEPTH_M, ArcadeBayKind, ArcadeClearancePolicy,
    ArcadeOpeningKind, ArcadeOpeningRequest, ArcadeSolidBackingSegment, arcade_runs_digest,
    solve_arcade_runs, solve_arcade_runs_on_field, solve_composition_arcades,
    verify_no_solid_backing_blocks_passable_arches,
};
use seed_core::relief::retaining::{
    RetainingRunCategory, arcade_runs_preserve_underbridge_clearances, build_retaining_runs,
    build_retaining_runs_with_details, retaining_runs_digest, solve_v06_arcade_retaining_walls,
};
use seed_core::relief::{
    ArcadeWallSpec, BoundaryMode, BuildingBindingSpec, BuildingEnvelopeSpec, CliffEdgeSpec,
    CliffProfileSpec, CompositionSpec, FoundationRuleSpec, LithologyId, MacroField, MacroSample,
    ParcelSolution, PlinthKind, ProtectedGeometry, ProtectedVolume, Q, ReliefMaterialId,
    SolvedParcel, StreetEdge, StreetGraph, StreetKind, StreetNode, meters_to_q,
};

const REAL_V06_COMPOSITION_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");

// ---------------------------------------------------------------------------
// Synthetic Terrain Fixtures for Steep Slopes & Sharp Cliff Steps
// ---------------------------------------------------------------------------

struct SteepCliffStepField {
    origin_xz: [f64; 2],
    origin_y_m: f64,
    slope_x: f64,
    slope_z: f64,
    cliff_z: f64,
    cliff_drop_m: f64,
}

impl MacroField for SteepCliffStepField {
    fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
        let base = self.origin_y_m
            + (x - self.origin_xz[0]) * self.slope_x
            + (z - self.origin_xz[1]) * self.slope_z;
        // Sharp cliff drop south of `cliff_z` (tests sub-span quarter-point grounding).
        let drop = if z > self.cliff_z {
            self.cliff_drop_m
        } else {
            0.0
        };
        let elev = base - drop;
        let grad = (self.slope_x * self.slope_x + self.slope_z * self.slope_z).sqrt() as f32;
        MacroSample {
            elevation: elev,
            ridge_weight: 0.4,
            cliff_mask: if z > self.cliff_z - 1.0 { 0.85 } else { 0.2 },
            lithology: LithologyId::Limestone,
            fault_offset: drop as f32,
            strata_phase: 0.3,
            slope_2m: grad,
            slope_6m: grad,
            wetness: 0.2,
            boundary_mode: BoundaryMode::NaturalCliff,
        }
    }
}

fn make_street_edge(
    id: &str,
    from: [f64; 3],
    to: [f64; 3],
    width_m: f64,
    kind: StreetKind,
    layer: i8,
) -> (StreetNode, StreetNode, StreetEdge) {
    let from_q = [
        meters_to_q(from[0]).unwrap(),
        meters_to_q(from[1]).unwrap(),
        meters_to_q(from[2]).unwrap(),
    ];
    let to_q = [
        meters_to_q(to[0]).unwrap(),
        meters_to_q(to[1]).unwrap(),
        meters_to_q(to[2]).unwrap(),
    ];
    let (horiz, dy, grade) = StreetEdge::compute_grade(from_q, to_q);
    let n_a = StreetNode {
        id: format!("{id}_a"),
        position_q: from_q,
        span_id: 1,
        layer,
        tier: 2,
        is_landing: true,
    };
    let n_b = StreetNode {
        id: format!("{id}_b"),
        position_q: to_q,
        span_id: 2,
        layer,
        tier: 2,
        is_landing: true,
    };
    let edge = StreetEdge {
        id: id.to_string(),
        from_node: n_a.id.clone(),
        to_node: n_b.id.clone(),
        kind,
        width_q: meters_to_q(width_m).unwrap(),
        horizontal_length_m: horiz,
        elevation_delta_m: dy,
        grade,
        layer,
        allows_pedestrian: true,
        allows_cart: kind.allows_cart(),
        clearance_above_q: Q::MAX,
        waypoints_q: vec![from_q, to_q],
        stair_flights: Vec::new(),
        owner_id: 0x5500_0001,
    };
    (n_a, n_b, edge)
}

// ---------------------------------------------------------------------------
// Test 1: Real `capital_composition_v06.json` — All 4 Monumental Arcade Runs
// ---------------------------------------------------------------------------

#[test]
fn real_capital_composition_v06_four_monumental_arcade_runs_destroy_prison_wall() {
    let spec = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json must parse and validate");
    assert_eq!(spec.arcade_walls.len(), 4);

    let field = HillsideMacroFieldFixture {
        base_elevation_m: 12.0,
        north_slope: 0.14,
        cliff_z: -524.0,
        cliff_drop_m: 18.0,
    };

    let runs = solve_v06_arcade_retaining_walls(&spec, None, Some(&field));
    assert_eq!(
        runs.len(),
        4,
        "expected 4 continuous monumental arcade runs along H3 -> Inner City -> Acropolis"
    );

    let expected_ids: BTreeSet<&str> = [
        "arc_acropolis_crown_podium",
        "arc_guild_south_retaining",
        "arc_inner_rampart_lower",
        "arc_merchant_crescent_upper",
    ]
    .into_iter()
    .collect();
    let actual_ids: BTreeSet<&str> = runs.iter().map(|r| r.id.as_str()).collect();
    assert_eq!(actual_ids, expected_ids);

    // Every single run must pass strict architectural self-audit and carry rich multi-tier masonry!
    let mut total_monumental_arches = 0usize;
    let mut total_passable_arches = 0usize;
    for run in &runs {
        run.validate()
            .unwrap_or_else(|e| panic!("arcade run '{}' failed validation: {e}", run.id));

        let wall_spec = spec
            .arcade_walls
            .iter()
            .find(|w| w.id == run.source_wall_id)
            .expect("source ArcadeWallSpec exists");

        // Hard acceptance metrics: blank wall run <= 18.0 m, arch spans 6..=12 m, recess 0.8..=1.2 m!
        assert!(
            run.metrics.max_contiguous_blank_run_m <= ARCADE_MAX_BLANK_WALL_RUN_M,
            "run '{}' blank run {:.2} m exceeds 18.0 m",
            run.id,
            run.metrics.max_contiguous_blank_run_m
        );
        assert!(
            run.metrics.max_contiguous_blank_run_m <= wall_spec.max_blank_run_m,
            "run '{}' blank run {:.2} m exceeds wall spec {:.2} m",
            run.id,
            run.metrics.max_contiguous_blank_run_m,
            wall_spec.max_blank_run_m
        );
        assert!(
            run.metrics.min_arch_span_m >= ARCADE_MIN_ARCH_SPAN_M - 1e-6
                && run.metrics.max_arch_span_m <= ARCADE_MAX_ARCH_SPAN_M + 1e-6,
            "run '{}' arch spans [{:.2}, {:.2}] m outside [6.0, 12.0] m",
            run.id,
            run.metrics.min_arch_span_m,
            run.metrics.max_arch_span_m
        );
        assert!(
            run.metrics.min_recess_depth_m >= ARCADE_MIN_RECESS_DEPTH_M - 1e-6
                && run.metrics.max_recess_depth_m <= ARCADE_MAX_RECESS_DEPTH_M + 1e-6,
            "run '{}' recess depth [{:.3}, {:.3}] m outside [0.8, 1.2] m (no flat +0.045m stickers!)",
            run.id,
            run.metrics.min_recess_depth_m,
            run.metrics.max_recess_depth_m
        );
        assert_eq!(run.metrics.passable_backing_violations, 0);
        assert_eq!(
            run.metrics.max_footing_gap_q,
            Q::ZERO,
            "run '{}' must have 0.00 mm footing gap",
            run.id
        );
        assert_eq!(run.tiers.len(), usize::from(wall_spec.tier_count));

        // Verify full suite of real architectural elements (pilasters, buttresses, balustrades, balconies, scuppers, stringcourses).
        assert!(run.pilasters.len() >= 20, "run '{}' needs rhythmic pilasters", run.id);
        assert!(run.buttresses.len() >= 20, "run '{}' needs stepped counterfort buttresses", run.id);
        assert!(
            run.balustrades.iter().any(|b| b.is_crest_parapet),
            "run '{}' needs continuous stone crest balustrade",
            run.id
        );
        assert!(
            !run.balconies.is_empty(),
            "multi-tier run '{}' must emit corbelled terrace balconies",
            run.id
        );
        assert!(
            !run.scuppers.is_empty() && run.scuppers.iter().all(|s| s.dry_by_default),
            "run '{}' must emit dry stone drainage scuppers",
            run.id
        );
        assert!(
            run.stringcourses.iter().any(|sc| sc.is_top_cornice),
            "run '{}' must emit dressed stringcourses and top cornice",
            run.id
        );

        // Verify EVERY authored passableArchId in `wall_spec` is realized with ZERO solid backing!
        for expected_pid in &wall_spec.passable_arch_ids {
            let matching: Vec<_> = run
                .bays
                .iter()
                .filter(|b| {
                    b.kind == ArcadeBayKind::PassableArch
                        && b.opening_id
                            .as_deref()
                            .map(|oid| oid == expected_pid || oid.starts_with(&format!("{expected_pid}_bay_")))
                            .unwrap_or(false)
                })
                .collect();
            assert!(
                !matching.is_empty(),
                "run '{}' missing authored passable arch '{}'",
                run.id,
                expected_pid
            );
            for bay in matching {
                assert!(!bay.has_solid_backing);
                assert_eq!(bay.solid_backing_thickness_m, 0.0);
                let clear = bay
                    .passable_clearance
                    .as_ref()
                    .expect("passable arch must carry PassableClearanceVolume");
                assert_eq!(clear.blocking_solid_count, 0);
                assert!(clear.clear_through_depth_q.to_meters() >= 5.0);
            }
        }

        // JSON round-trip must preserve 100% of fields bit-for-bit.
        let encoded = serde_json::to_string(run).expect("serialize SolvedArcadeRun");
        let decoded: seed_core::relief::retaining::SolvedArcadeRun =
            serde_json::from_str(&encoded).expect("deserialize SolvedArcadeRun");
        assert_eq!(*run, decoded);

        total_monumental_arches += run.metrics.monumental_arch_count;
        total_passable_arches += run.metrics.passable_arch_count;
    }

    // Specifically verify the notorious 658m x 32m Inner Rampart wall is thoroughly articulated!
    let rampart = runs
        .iter()
        .find(|r| r.id == "arc_inner_rampart_lower")
        .expect("arc_inner_rampart_lower present");
    assert_eq!(rampart.metrics.tier_count, 3);
    assert!(
        rampart.metrics.monumental_arch_count >= 150,
        "658m 3-tier Inner Rampart must contain >= 150 vaulted monumental arches, got {}",
        rampart.metrics.monumental_arch_count
    );
    assert!(
        rampart.metrics.max_contiguous_blank_run_m <= 8.0,
        "Inner Rampart max blank run should be tiny (<= 8m, far below 18m), got {:.2}m",
        rampart.metrics.max_contiguous_blank_run_m
    );
    assert!(
        total_monumental_arches >= 450,
        "4 monumental capital arcade runs should deliver >= 450 vaulted arches total, got {total_monumental_arches}"
    );
    assert!(
        total_passable_arches >= 10,
        "expected >= 10 passable arch portals across the 4 capital walls, got {total_passable_arches}"
    );
}

// ---------------------------------------------------------------------------
// Test 2: Passable Bridge, Road, Stair & Mid-Tier Openings — Zero Solid Backing
// ---------------------------------------------------------------------------

#[test]
fn passable_bridge_road_and_stair_openings_have_zero_solid_backing_and_preserve_clearances() {
    let wall = ArcadeWallSpec {
        id: "arc_test_multi_portal".to_string(),
        district_id: "dist_test".to_string(),
        polyline_xz: vec![[0.0, -100.0], [160.0, -100.0]],
        base_elevation_m: 20.0,
        top_elevation_m: 48.0,
        max_blank_run_m: 18.0,
        arch_span_m: 9.0,
        recess_depth_m: 1.05,
        tier_count: 3,
        buttress_spacing_m: 9.0,
        passable_arch_ids: vec![
            "portal_ceremonial_road".to_string(),
            "portal_bridge_arch".to_string(),
            "portal_stair_cut".to_string(),
            "portal_dry_culvert".to_string(),
        ],
        material_palette: "aldermere_warm_limestone".to_string(),
        module_asset_ids: vec!["mc13_colossal_blind_arcade_retaining_wall".to_string()],
    };

    let openings = vec![
        // 14 m wide ceremonial spine -> automatically expands into twin 7.0 m monumental arches!
        ArcadeOpeningRequest {
            id: "portal_ceremonial_road".to_string(),
            kind: ArcadeOpeningKind::RoadGate,
            anchor_xz: Some([42.0, -100.0]),
            station_frac: None,
            clear_width_m: 14.0,
            clear_height_m: 7.5,
            floor_y_m: Some(20.0),
            passage_dir_xz: Some([0.0, -1.0]),
            ceremonial_portal: true,
        },
        ArcadeOpeningRequest::at_anchor(
            "portal_bridge_arch",
            ArcadeOpeningKind::BridgeArch,
            [86.0, -100.0],
            10.5,
            6.8,
            Some(20.0),
        ),
        ArcadeOpeningRequest::at_anchor(
            "portal_stair_cut",
            ArcadeOpeningKind::StairPortal,
            [122.0, -100.0],
            8.0,
            6.0,
            Some(20.0),
        ),
        ArcadeOpeningRequest::at_anchor(
            "portal_dry_culvert",
            ArcadeOpeningKind::DrainageCulvert,
            [144.0, -100.0],
            6.5,
            4.8,
            Some(20.0),
        ),
        // Elevated mid-tier vaulted gallery pass-through on Tier 1!
        ArcadeOpeningRequest::at_anchor(
            "portal_midtier_gallery",
            ArcadeOpeningKind::VaultedPassage,
            [20.0, -100.0],
            7.5,
            5.5,
            Some(31.0),
        ),
    ];

    let clearance = ArcadeClearancePolicy::default();
    let runs = solve_arcade_runs(&wall, &openings, &clearance);
    assert_eq!(runs.len(), 1);
    let run = &runs[0];
    run.validate()
        .expect("multi-portal arcade run must pass full validation");

    // 14 m ceremonial road produces 2 adjacent 7.0 m passable arches + 3 ground portals + 1 Tier-1 gallery = 6 passable bays!
    let passable_bays: Vec<_> = run
        .bays
        .iter()
        .filter(|b| b.kind == ArcadeBayKind::PassableArch)
        .collect();
    assert_eq!(
        passable_bays.len(),
        6,
        "expected 6 passable arch bays (2 twin road bays + bridge + stair + culvert + mid-tier gallery)"
    );

    let twin_road_bays: Vec<_> = passable_bays
        .iter()
        .filter(|b| {
            b.opening_id
                .as_deref()
                .unwrap_or("")
                .starts_with("portal_ceremonial_road_bay_")
        })
        .collect();
    assert_eq!(twin_road_bays.len(), 2);
    for b in twin_road_bays {
        assert!((b.span_width_m - 7.0).abs() < 1e-6);
        assert!(!b.has_solid_backing);
        assert_eq!(b.solid_backing_thickness_m, 0.0);
    }

    // Verify crossing StreetGraph underpass preservation (road passing right through `portal_bridge_arch` at x = 86).
    let (n0, n1, e_under) = make_street_edge(
        "vaulted_under_bridge_road",
        [86.0, 20.0, -90.0],
        [86.0, 20.0, -112.0],
        6.0,
        StreetKind::NormalStreet,
        0,
    );
    let street_graph = StreetGraph {
        revision: sample_hydromill_pilot_site_plan().make_revision(0, 1),
        nodes: vec![n0, n1],
        edges: vec![e_under],
    };
    let flat_field = SteepCliffStepField {
        origin_xz: [0.0, -100.0],
        origin_y_m: 20.0,
        slope_x: 0.0,
        slope_z: 0.0,
        cliff_z: 500.0,
        cliff_drop_m: 0.0,
    };
    assert!(
        arcade_runs_preserve_underbridge_clearances(&runs, &street_graph, &flat_field),
        "crossing vaulted road through passable arch must have zero solid backing blockage"
    );

    // Negative check: injecting a solid backing wall behind a passable arch MUST be caught and rejected!
    let mut sabotaged = run.clone();
    let victim = passable_bays[0];
    let victim_clear = victim.passable_clearance.as_ref().unwrap();
    sabotaged
        .solid_backing_segments
        .push(ArcadeSolidBackingSegment {
            id: "illegal_blocking_backing".to_string(),
            tier_index: victim.tier_index,
            station_range_m: victim_clear.station_range_m,
            start_xz_q: victim.span_start_xz_q,
            end_xz_q: victim.span_end_xz_q,
            outward_normal_xz: victim.outward_normal_xz,
            lo_y_q: victim_clear.floor_y_q,
            hi_y_q: victim_clear.crown_y_q,
            front_inset_m: 0.0,
            thickness_m: 2.0,
            material: ReliefMaterialId::RETAINING_MASONRY,
        });
    assert!(
        verify_no_solid_backing_blocks_passable_arches(&sabotaged).is_err(),
        "verifier must reject solid backing overlapping a passable arch"
    );
    assert!(
        sabotaged.validate().is_err(),
        "SolvedArcadeRun::validate() must reject solid backing overlapping a passable arch"
    );
}

// ---------------------------------------------------------------------------
// Test 3: Exhaustive Wall Length Sweep — Mathematically Guaranteed `<= 18 m` Blank Run
// ---------------------------------------------------------------------------

#[test]
fn exhaustive_wall_length_sweep_guarantees_sub_18m_blank_runs_and_6_to_12m_spans() {
    let clearance = ArcadeClearancePolicy::default();

    for &(arch_span, recess) in &[(6.0_f64, 0.80_f64), (8.5, 0.95), (10.0, 1.10), (12.0, 1.20)] {
        let mut len = 8.0_f64;
        while len <= 120.0 {
            let wall = ArcadeWallSpec {
                id: format!("sweep_{arch_span:.1}_{len:.1}"),
                district_id: "dist_sweep".to_string(),
                polyline_xz: vec![[0.0, 0.0], [len, 0.0]],
                base_elevation_m: 10.0,
                top_elevation_m: 34.0,
                max_blank_run_m: 18.0,
                arch_span_m: arch_span,
                recess_depth_m: recess,
                tier_count: 2,
                buttress_spacing_m: arch_span,
                passable_arch_ids: Vec::new(),
                material_palette: "aldermere_warm_limestone".to_string(),
                module_asset_ids: vec!["mc13_colossal_blind_arcade_retaining_wall".to_string()],
            };

            let runs = solve_arcade_runs(&wall, &[], &clearance);
            assert_eq!(runs.len(), 1);
            let run = &runs[0];
            run.validate().unwrap_or_else(|e| {
                panic!("sweep len={len:.1} span={arch_span:.1} recess={recess:.2} failed: {e}")
            });
            assert!(
                run.metrics.max_contiguous_blank_run_m <= ARCADE_MAX_BLANK_WALL_RUN_M,
                "len={len:.1}: max blank {:.2}m > 18m",
                run.metrics.max_contiguous_blank_run_m
            );
            assert!(
                run.metrics.monumental_arch_count >= 2,
                "2-tier wall len={len:.1}m must emit >= 2 vaulted arches"
            );
            assert!(
                run.metrics.min_arch_span_m >= ARCADE_MIN_ARCH_SPAN_M - 1e-6
                    && run.metrics.max_arch_span_m <= ARCADE_MAX_ARCH_SPAN_M + 1e-6
            );
            assert!(
                run.metrics.min_recess_depth_m >= ARCADE_MIN_RECESS_DEPTH_M - 1e-6
                    && run.metrics.max_recess_depth_m <= ARCADE_MAX_RECESS_DEPTH_M + 1e-6
            );

            len += 0.7;
        }
    }
}

// ---------------------------------------------------------------------------
// Test 4: Protected Volumes Split Arcade Runs Cleanly with Zero Intrusion
// ---------------------------------------------------------------------------

#[test]
fn protected_volumes_split_arcade_runs_cleanly_with_zero_intrusion() {
    let pv_split = ProtectedVolume {
        id: "pv_mid_wall_canal".to_string(),
        kind: "hydro_flume".to_string(),
        geometry: ProtectedGeometry::aabb(46.0, -56.0, 54.0, -44.0),
        min_y: 10.0,
        max_y: 42.0,
        clearance_m: 0.5,
        locked: true,
    };
    let pv_front = ProtectedVolume {
        id: "pv_front_shrine".to_string(),
        kind: "spawn_corridor".to_string(),
        geometry: ProtectedGeometry::aabb(18.0, -49.2, 26.0, -45.0),
        min_y: 10.0,
        max_y: 42.0,
        clearance_m: 0.25,
        locked: true,
    };

    let wall = ArcadeWallSpec {
        id: "arc_pv_split_test".to_string(),
        district_id: "dist_pv".to_string(),
        polyline_xz: vec![[0.0, -50.0], [100.0, -50.0]],
        base_elevation_m: 14.0,
        top_elevation_m: 38.0,
        max_blank_run_m: 18.0,
        arch_span_m: 8.5,
        recess_depth_m: 1.0,
        tier_count: 2,
        buttress_spacing_m: 8.5,
        passable_arch_ids: vec!["pv_pass_west".to_string()],
        material_palette: "aldermere_warm_limestone".to_string(),
        module_asset_ids: vec!["mc13_colossal_blind_arcade_retaining_wall".to_string()],
    };

    let clearance = ArcadeClearancePolicy::with_protected_volumes(vec![
        pv_split.clone(),
        pv_front.clone(),
    ]);
    let runs = solve_arcade_runs(&wall, &[], &clearance);
    assert_eq!(runs.len(), 2, "mid-wall ProtectedVolume must split arcade into 2 runs");

    for run in &runs {
        run.validate().expect("split arcade run must validate cleanly");
        for pt in &run.polyline_xz_q {
            let x = pt[0].to_meters();
            let z = pt[1].to_meters();
            assert!(!pv_split.contains_point(x, 24.0, z));
        }
        for bt in &run.buttresses {
            let bx = bt.base_xz_q[0].to_meters()
                + bt.outward_normal_xz[0] * bt.base_projection_q.to_meters();
            let bz = bt.base_xz_q[1].to_meters()
                + bt.outward_normal_xz[1] * bt.base_projection_q.to_meters();
            assert!(
                !pv_front.contains_point(bx, 24.0, bz),
                "buttress '{}' intruded into front ProtectedVolume",
                bt.id
            );
        }
        for bal in &run.balconies {
            let bx = bal.center_xz_q[0].to_meters()
                + bal.outward_normal_xz[0] * bal.projection_q.to_meters();
            let bz = bal.center_xz_q[1].to_meters()
                + bal.outward_normal_xz[1] * bal.projection_q.to_meters();
            assert!(
                !pv_front.contains_point(bx, bal.deck_y_q.to_meters(), bz),
                "balcony '{}' intruded into front ProtectedVolume",
                bal.id
            );
        }
    }
}

// ---------------------------------------------------------------------------
// Test 5: Steep-Slope Stepped Plinths & v0.6 BuildingEnvelopes — 0.00 mm Gap
// ---------------------------------------------------------------------------

#[test]
fn steep_slope_stepped_plinth_and_envelope_foundation_zero_mm_floating_gaps() {
    let mut plan = sample_hydromill_pilot_site_plan();
    plan.protected_volumes.clear();

    // Steep hillside with a 2.5 m sharp cliff step running right through the building footprint!
    let field = SteepCliffStepField {
        origin_xz: [-200.0, -500.0],
        origin_y_m: 36.5,
        slope_x: 0.42,
        slope_z: -0.58,
        cliff_z: -498.8,
        cliff_drop_m: 2.5,
    };
    let query = MacroFieldSurfaceQuery::new(&field);
    let floor_y = 42.0;

    for &rot_deg in &[0.0_f64, 37.0, 125.0] {
        let parcel = SolvedParcel {
            parcel_id: format!("steep_cliff_lot_{rot_deg}"),
            polygon_xz: vec![
                [-210.0, -508.0],
                [-190.0, -508.0],
                [-190.0, -492.0],
                [-210.0, -492.0],
            ],
            elevation_q: meters_to_q(floor_y).unwrap(),
            terrace_tier: 3,
            frontage_edge: 0,
            foundation_rule: FoundationRuleSpec {
                explicit_cliff_design: true,
                ..FoundationRuleSpec::default()
            },
            cut_fill_m3: 0.0,
            cut_m3: 0.0,
            fill_m3: 0.0,
            entrance_xyz_q: [
                meters_to_q(-200.0).unwrap(),
                meters_to_q(floor_y).unwrap(),
                meters_to_q(-508.0).unwrap(),
            ],
            locked: false,
            owner_id: 0x5100_0001,
        };
        let binding = BuildingBindingSpec {
            placement_id: format!("steep_manor_{rot_deg}"),
            entry_id: "mc12_corner_inn_and_guildhouse".to_string(),
            parcel_id: parcel.parcel_id.clone(),
            entrance_socket: "back_door".to_string(),
            rotation_deg: rot_deg,
            locked: false,
            footprint_xz_m: Some([14.0, 10.0]),
        };

        let (sol, geom, stepped) = solve_stepped_plinth_on_slope(
            &binding,
            &parcel,
            [14.0, 10.0],
            &query,
            &field,
            &plan,
            None,
        );

        assert_eq!(sol.kind, PlinthKind::VaultedPiers);
        assert_eq!(sol.max_gap_q, Q::ZERO, "rot={rot_deg}: PlinthSolution max_gap_q must be 0.00 mm");
        assert_eq!(stepped.max_gap_q, Q::ZERO, "rot={rot_deg}: SteppedFoundationSolution max_gap_q must be 0.00 mm");
        assert_eq!(stepped.pier_max_gap_q, Q::ZERO, "rot={rot_deg}: ALL 4 corners of every pier must have 0.00 mm gap");
        assert_eq!(stepped.buttress_max_gap_q, Q::ZERO, "rot={rot_deg}: ALL 4 corners of every buttress must have 0.00 mm gap");
        assert!(!geom.stepped_footings.is_empty());

        // Verify clean ashlar course stepping AND dense 0.1 m independent terrain check along every step!
        let mut distinct_bases = BTreeSet::new();
        for st in &stepped.steps {
            assert_eq!(st.exposed_gap_q, Q::ZERO);
            assert!(st.course_count >= 1);
            let drop_from_floor = (st.top_y_q.0 - st.footing_base_y_q.0).max(0);
            assert!(
                drop_from_floor >= MASONRY_COURSE_HEIGHT_Q.0,
                "stepped footing must descend at least 1 ashlar course"
            );
            distinct_bases.insert(st.footing_base_y_q.0);

            let a = [st.start_xz_q[0].to_meters(), st.start_xz_q[1].to_meters()];
            let b = [st.end_xz_q[0].to_meters(), st.end_xz_q[1].to_meters()];
            let seg_len = ((b[0] - a[0]).powi(2) + (b[1] - a[1]).powi(2)).sqrt();
            let probes = (seg_len / 0.10).ceil().max(4.0) as usize;
            for k in 0..=probes {
                let t = (k as f64) / (probes as f64);
                let px = a[0] + (b[0] - a[0]) * t;
                let pz = a[1] + (b[1] - a[1]) * t;
                let g = field.sample_macro(px, pz).elevation;
                let gap_m = (st.footing_base_y_q.to_meters() - g).max(0.0);
                assert!(
                    gap_m <= 1e-6,
                    "rot={rot_deg}: independent 0.1m probe found floating gap {:.3} mm at ({px:.2}, {pz:.2})",
                    gap_m * 1000.0
                );
            }
        }
        assert!(
            distinct_bases.len() >= 4,
            "steep sloped building must step cleanly across >= 4 ashlar footing elevations (got {})",
            distinct_bases.len()
        );

        // Deep cliffside building automatically receives a valid vaulted arcade understructure!
        let under_arcade = stepped
            .deep_arcade_understructure
            .as_ref()
            .expect("deep 14m cliffside building must emit vaulted arcade understructure");
        under_arcade
            .validate()
            .expect("cliffside building arcade understructure must pass full arcade validation");
        assert!(under_arcade.metrics.monumental_arch_count >= 1);
        assert!(under_arcade.metrics.min_recess_depth_m >= ARCADE_MIN_RECESS_DEPTH_M);
    }

    // Directly test v0.6 BuildingEnvelopeSpec stepped foundation solver (using real v0.6 anchor + cliffside envelope).
    let spec = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();
    let real_anchor = &spec
        .urban_blocks
        .iter()
        .find(|b| !b.anchor_envelopes.is_empty())
        .unwrap()
        .anchor_envelopes[0];
    let anchor_field = SteepCliffStepField {
        origin_xz: [-188.0, -560.0],
        origin_y_m: 38.0,
        slope_x: 0.25,
        slope_z: -0.45,
        cliff_z: -556.0,
        cliff_drop_m: 4.5,
    };
    let anchor_query = MacroFieldSurfaceQuery::new(&anchor_field);
    let env_sol = solve_envelope_stepped_foundation(
        real_anchor,
        &anchor_query,
        &anchor_field,
        &spec.protected_volumes,
    );
    assert_eq!(env_sol.max_gap_q, Q::ZERO, "v0.6 BuildingEnvelope stepped foundation must have 0.00 mm gap");
    assert!(!env_sol.steps.is_empty());
    let env_arcade = env_sol
        .deep_arcade_understructure
        .as_ref()
        .expect("16m anchor envelope over steep cliff drop must emit vaulted arcade understructure");
    env_arcade.validate().unwrap();

    // Synthetic shallow BuildingEnvelopeSpec still steps cleanly with 0.00 mm gap and no deep arcade.
    let flat_env = BuildingEnvelopeSpec {
        placement_id: "shallow_cottage_v06".to_string(),
        block_id: "blk_test".to_string(),
        footprint_xz: vec![[0.0, 0.0], [10.0, 0.0], [10.0, 8.0], [0.0, 8.0]],
        floor_y_m: 40.0,
        eave_y_m: 47.0,
        ridge_y_m: 50.0,
        entrance_xyz: [5.0, 40.0, 8.0],
        street_edge_id: "st_test".to_string(),
        entry_id: "c7_town_housing_cottage_t1".to_string(),
        lod_group: 1,
    };
    let gentle_field = SteepCliffStepField {
        origin_xz: [5.0, 4.0],
        origin_y_m: 39.2,
        slope_x: 0.12,
        slope_z: 0.10,
        cliff_z: 500.0,
        cliff_drop_m: 0.0,
    };
    let gentle_q = MacroFieldSurfaceQuery::new(&gentle_field);
    let shallow_sol = solve_envelope_stepped_foundation(&flat_env, &gentle_q, &gentle_field, &[]);
    assert_eq!(shallow_sol.max_gap_q, Q::ZERO);
    assert!(shallow_sol.deep_arcade_understructure.is_none());
}

// ---------------------------------------------------------------------------
// Test 6: v0.5 Retaining Compatibility + Order-Invariant SHA-256 Determinism
// ---------------------------------------------------------------------------

#[test]
fn v05_retaining_upgrade_preserves_compat_and_determinism_digest() {
    let field = HillsideMacroFieldFixture::default();
    let mut plan = sample_hydromill_pilot_site_plan();
    plan.protected_volumes.clear();
    plan.cliff_edges.clear();
    plan.cliff_edges.push(CliffEdgeSpec {
        id: "tall_mc13_retaining_wall".to_string(),
        polyline_xz: vec![[-300.0, -560.0], [-240.0, -560.0]],
        mode: BoundaryMode::RetainingWall,
        top_profile: CliffProfileSpec {
            elevation_m: Some(56.0),
            influence_width_m: 2.2,
            slope_deg: 86.0,
            overhang_depth_m: 0.0,
            strata_strength: 0.2,
            preset: Some("masonry_coping".to_string()),
        },
        toe_profile: CliffProfileSpec {
            elevation_m: Some(40.0),
            influence_width_m: 2.2,
            slope_deg: 86.0,
            overhang_depth_m: 0.0,
            strata_strength: 0.2,
            preset: None,
        },
        material: "blind_arcade_mc13".to_string(),
    });

    let empty_parcels = ParcelSolution {
        revision: plan.make_revision(0, 1),
        parcels: Vec::new(),
        rejected_parcel_ids: Vec::new(),
        total_cut_m3: 0.0,
        total_fill_m3: 0.0,
        frontage_coverage_01: 0.0,
    };
    let empty_streets = StreetGraph {
        revision: plan.make_revision(0, 1),
        nodes: Vec::new(),
        edges: Vec::new(),
    };

    let detailed = build_retaining_runs_with_details(&plan, &empty_parcels, &empty_streets, &field);
    let plain = build_retaining_runs(&plan, &empty_parcels, &empty_streets, &field);
    let runs_only: Vec<_> = detailed.iter().map(|(r, _)| r.clone()).collect();
    assert_eq!(runs_only, plain);
    assert_eq!(retaining_runs_digest(&runs_only), retaining_runs_digest(&plain));

    let cliff_detail = detailed
        .iter()
        .find(|(_, d)| d.category == RetainingRunCategory::ExplicitCliffWall)
        .expect("explicit cliff retaining wall emitted");
    let facade = cliff_detail
        .1
        .arcade_facade
        .as_ref()
        .expect("tall 16m x 60m explicit cliff retaining wall must attach vaulted arcade_facade");
    facade.validate().expect("attached arcade_facade must validate cleanly");
    assert!(facade.metrics.monumental_arch_count >= 10);
    assert!(facade.metrics.max_contiguous_blank_run_m <= ARCADE_MAX_BLANK_WALL_RUN_M);

    // Determinism & order-invariance on full v0.6 CompositionSpec.
    let spec_a = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();
    let mut spec_b = spec_a.clone();
    spec_b.arcade_walls.reverse();
    spec_b.street_frontages.reverse();
    spec_b.protected_volumes.reverse();
    for w in &mut spec_b.arcade_walls {
        w.passable_arch_ids.reverse();
    }

    let runs_a = solve_composition_arcades(&spec_a, None, Some(&field));
    let runs_b = solve_composition_arcades(&spec_b, None, Some(&field));
    assert_eq!(
        arcade_runs_digest(&runs_a),
        arcade_runs_digest(&runs_b),
        "arcade_runs_digest must be bit-exact invariant to input collection ordering"
    );

    // Mutating wall recess depth must deterministically change the SHA-256 digest!
    let mut wall_mut = spec_a.arcade_walls[0].clone();
    wall_mut.recess_depth_m = 1.15;
    let mut runs_mut = runs_a.clone();
    runs_mut[0] = solve_arcade_runs_on_field(
        &wall_mut,
        &[],
        &ArcadeClearancePolicy::default(),
        Some(&field),
    )
    .into_iter()
    .next()
    .unwrap();
    assert_ne!(
        arcade_runs_digest(&runs_a),
        arcade_runs_digest(&runs_mut),
        "mutating arcade geometry must change SHA-256 digest"
    );
}
