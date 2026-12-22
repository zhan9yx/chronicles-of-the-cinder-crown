//! WP-060-L (`v0.6.0` Strike 2 Wave 2) acceptance test suite for:
//! 1. Honest `parcels.rs` street-frontage coverage fix (all street sides including empty sides,
//!    actual matched building facade widths, zero raw parcel-edge fallback, exact catalog roof heights).
//! 2. `urban_blocks.rs` deterministic multi-objective `J` continuous terraced `UrbanBlock` &
//!    hillside roof-sea solver (`solve_urban_blocks(spec, streets, catalog)`).
//! 3. Real `godot/data/capital_blocks_v06.json` (22-28 blocks, 240-360 catalog-matched buildings,
//!    72%-88% honest all-sides core street coverage, 0.8-2.5 m detached gap median, 0.0 m rowhouse
//!    streetwall gap, 0 overlaps, 0 road/sightline encroachments, >= 4 stacked H3 roof depth tiers).

use std::collections::BTreeMap;

use serde_json::Value;

use seed_core::relief::composition_spec::{
    CompositionSpec, StreetFrontageSpec, UrbanBlockSpec, V06_GENERATOR_VERSION,
    V06_MAX_FRONTAGE_COVERAGE, V06_MIN_FRONTAGE_COVERAGE, VisualCorridorV06Spec,
};
use seed_core::relief::fixtures::{HillsideMacroFieldFixture, sample_hydromill_pilot_site_plan};
use seed_core::relief::parcels::urban_blocks::{
    BuildingTypology, ObjectiveScoreBreakdown, UrbanBlocksPlan, UrbanObjectiveWeights,
    V06_CANDIDATES_PER_BLOCK, V06_DETACHED_GAP_MAX_M, V06_DETACHED_GAP_MIN_M,
    V06_MIN_ROOF_DEPTH_TIERS, solve_composition_urban_blocks, solve_urban_blocks,
    solve_urban_blocks_with_field,
};
use seed_core::relief::parcels::{
    ParcelSolverConfig, compute_honest_frontage_coverage, compute_parcel_metrics,
    compute_parcel_metrics_with_catalog, solve_parcels, solve_parcels_with_catalog,
};
use seed_core::relief::{
    BoundaryMode, BuildingBindingSpec, FoundationRuleSpec, MacroField, MacroSample, ParcelSpec,
    ProtectedGeometry, ProtectedVolume, Q, StreetEdge, StreetGraph, StreetKind, StreetNode,
    ViewCorridorSpec, meters_to_q, q_to_meters,
};

const REAL_V06_COMPOSITION_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");
const REAL_V06_BLOCKS_JSON: &str = include_str!("../../../godot/data/capital_blocks_v06.json");

fn rect_poly(min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> Vec<[f64; 2]> {
    vec![
        [min_x, min_z],
        [max_x, min_z],
        [max_x, max_z],
        [min_x, max_z],
    ]
}

fn make_street_edge(
    id: &str,
    from: [f64; 3],
    to: [f64; 3],
    width_m: f64,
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
    let na = StreetNode {
        id: format!("{id}_a"),
        position_q: from_q,
        span_id: 1,
        layer: 0,
        tier: 2,
        is_landing: true,
    };
    let nb = StreetNode {
        id: format!("{id}_b"),
        position_q: to_q,
        span_id: 2,
        layer: 0,
        tier: 2,
        is_landing: true,
    };
    let edge = StreetEdge {
        id: id.to_string(),
        from_node: na.id.clone(),
        to_node: nb.id.clone(),
        kind: StreetKind::NormalStreet,
        width_q: meters_to_q(width_m).unwrap(),
        horizontal_length_m: horiz,
        elevation_delta_m: dy,
        grade,
        layer: 0,
        allows_pedestrian: true,
        allows_cart: true,
        clearance_above_q: Q::MAX,
        waypoints_q: vec![from_q, to_q],
        stair_flights: Vec::new(),
        owner_id: 901,
    };
    (na, nb, edge)
}

// ---------------------------------------------------------------------------
// 1. `parcels.rs:2003-2090` Honest Frontage-Coverage & Catalog Roof-Height Fix
// ---------------------------------------------------------------------------

#[test]
fn parcels_frontage_coverage_bug_fix_rejects_unbound_edges_and_counts_empty_sides() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real v0.6 composition spec must parse");

    struct FlatField(f64);
    impl MacroField for FlatField {
        fn sample_macro(&self, _x: f64, _z: f64) -> MacroSample {
            MacroSample {
                elevation: self.0,
                boundary_mode: BoundaryMode::WalkableBank,
                ..MacroSample::default()
            }
        }
    }

    // Build a 2-street network (4 total street sides, 30 m each -> 120 m total two-sided frontage).
    let mut plan = sample_hydromill_pilot_site_plan();
    plan.generator_version = V06_GENERATOR_VERSION;
    plan.parcels.clear();
    plan.building_bindings.clear();
    plan.view_corridors.clear();
    plan.protected_volumes.clear();

    let (n1a, n1b, e1) = make_street_edge(
        "street_alpha",
        [-270.0, 40.0, -520.0],
        [-240.0, 40.0, -520.0],
        6.0,
    );
    let (n2a, n2b, e2) = make_street_edge(
        "street_empty_beta",
        [-270.0, 40.0, -580.0],
        [-240.0, 40.0, -580.0],
        6.0,
    );
    let roads = StreetGraph {
        revision: plan.make_revision(0, 1),
        nodes: vec![n1a, n1b, n2a, n2b],
        edges: vec![e1, e2],
    };

    // Place 2 parcels ONLY on north side of street_alpha with NO building bindings.
    for slot in 0..2 {
        let x0 = -268.0 + (slot as f64) * 13.0;
        plan.parcels.push(ParcelSpec {
            id: format!("vacant_lot_{slot}"),
            polygon_xz: rect_poly(x0, -535.0, x0 + 12.0, -523.0),
            tier: 2,
            height_range_m: [38.0, 44.0],
            frontage_edge: 2,
            foundation_rule: FoundationRuleSpec::default(),
            locked_elevation_m: None,
            setback_m: 0.5,
            min_side_gap_m: 1.0,
            block_id: Some("vacant_blk".to_string()),
        });
    }

    // Case A: ZERO building bindings -> MUST report 0.0 coverage (NEVER raw parcel edge length!).
    let sol_unbound = solve_parcels(&plan, &FlatField(40.0), &roads);
    let metrics_unbound = compute_parcel_metrics(&plan, &FlatField(40.0), &roads, &sol_unbound);
    let report_unbound =
        compute_honest_frontage_coverage(&plan, &sol_unbound, &roads, &comp.asset_envelopes);

    assert_eq!(sol_unbound.frontage_coverage_01, 0.0);
    assert_eq!(metrics_unbound.frontage_coverage_01, 0.0);
    assert_eq!(metrics_unbound.frontage_coverage_all_sides_01, 0.0);
    assert_eq!(report_unbound.unbound_parcels_excluded, 2);
    assert_eq!(report_unbound.total_street_sides, 4);
    assert_eq!(report_unbound.empty_street_sides, 4);

    // Case B: Bind real catalog buildings (`c7_town_housing_cottage_t1`, real width = 9.56 m < 12 m parcel edge)
    // ONLY on north side of street_alpha while south side of street_alpha and BOTH sides of street_empty_beta
    // remain empty. Old buggy code returned 19.12/30 = 63.7% (or 24/30 = 80%!).
    // Honest all-sides coverage MUST equal (2 * 9.56) / (4 * 30.0) = 19.12 / 120.0 = 0.1593!
    for slot in 0..2 {
        plan.building_bindings.push(BuildingBindingSpec {
            placement_id: format!("bld_cottage_{slot}"),
            entry_id: "c7_town_housing_cottage_t1".to_string(),
            parcel_id: format!("vacant_lot_{slot}"),
            entrance_socket: "front_door".to_string(),
            rotation_deg: 180.0,
            locked: false,
            footprint_xz_m: None, // Catalog envelope supplies real 9.56 m width!
        });
    }

    let sol_bound = solve_parcels_with_catalog(
        &plan,
        &FlatField(40.0),
        &roads,
        &ParcelSolverConfig::default(),
        &comp.asset_envelopes,
    );
    let metrics_bound = compute_parcel_metrics_with_catalog(
        &plan,
        &FlatField(40.0),
        &roads,
        &sol_bound,
        &ParcelSolverConfig::default(),
        &comp.asset_envelopes,
    );
    let report_bound =
        compute_honest_frontage_coverage(&plan, &sol_bound, &roads, &comp.asset_envelopes);

    let expected_cov = (2.0 * 9.56 / 120.0) as f32;
    assert!(
        (report_bound.all_sides_coverage_01 - expected_cov).abs() < 1e-4,
        "expected honest all-sides coverage {:.4}, got {:.4}",
        expected_cov,
        report_bound.all_sides_coverage_01
    );
    assert_eq!(report_bound.total_street_sides, 4);
    assert_eq!(report_bound.empty_street_sides, 3);
    assert_eq!(report_bound.unbound_parcels_excluded, 0);
    assert!(
        (sol_bound.frontage_coverage_01 - expected_cov).abs() < 1e-4,
        "v0.6 ParcelSolution.frontage_coverage_01 must report strict all-sides coverage"
    );
    assert!(
        (metrics_bound.frontage_coverage_all_sides_01 - expected_cov).abs() < 1e-4,
        "ParcelMetrics.frontage_coverage_all_sides_01 must match honest all-sides report"
    );

    // Case C: Real catalog roof height (`mc12_corner_inn_and_guildhouse` = 16.0 m, NOT fake 6 m guess!)
    // Place parcel inside a view corridor with H_clear = 52.0 m and terrain = 44.0 m.
    // A fake 6 m roof would falsely think 44 + 6 = 50 <= 52 is fine; real 16 m height forces pad <= 36.0 m!
    let mut plan_roof = sample_hydromill_pilot_site_plan();
    plan_roof.parcels.clear();
    plan_roof.building_bindings.clear();
    plan_roof.protected_volumes.clear();
    plan_roof.view_corridors = vec![ViewCorridorSpec {
        id: "real_roof_sightline".to_string(),
        camera: [-280.0, 50.0, -500.0],
        target_id: "L18".to_string(),
        target_peak_xyz: Some([-280.0, 70.0, -700.0]),
        half_angle_deg: 15.0,
        clearance_m: 2.0,
    }];
    // At z = -540 (s = 40 m of 200 m -> frac = 0.2): H_clear = 50 + 0.2*20 - 2 = 52.0 m.
    plan_roof.parcels.push(ParcelSpec {
        id: "tall_inn_lot".to_string(),
        polygon_xz: rect_poly(-288.0, -548.0, -272.0, -532.0),
        tier: 2,
        height_range_m: [34.0, 48.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.5,
        block_id: None,
    });
    plan_roof.building_bindings.push(BuildingBindingSpec {
        placement_id: "bld_tall_inn".to_string(),
        entry_id: "mc12_corner_inn_and_guildhouse".to_string(), // real height = 16.0 m!
        parcel_id: "tall_inn_lot".to_string(),
        entrance_socket: "front_door".to_string(),
        rotation_deg: 180.0,
        locked: false,
        footprint_xz_m: Some([16.0, 16.0]),
    });

    let sol_roof = solve_parcels_with_catalog(
        &plan_roof,
        &FlatField(44.0),
        &StreetGraph::default(),
        &ParcelSolverConfig::default(),
        &comp.asset_envelopes,
    );
    let metrics_roof = compute_parcel_metrics_with_catalog(
        &plan_roof,
        &FlatField(44.0),
        &StreetGraph::default(),
        &sol_roof,
        &ParcelSolverConfig::default(),
        &comp.asset_envelopes,
    );
    let inn_pad_y = q_to_meters(sol_roof.parcels[0].elevation_q);
    assert_eq!(metrics_roof.view_corridor_roof_violations, 0);
    assert!(
        inn_pad_y + 16.0 <= 52.0 + 0.25,
        "real 16 m catalog height must push pad <= 36 m to clear H_clear=52 m (got pad={inn_pad_y:.2} m)"
    );
}

// ---------------------------------------------------------------------------
// 2. Real `godot/data/capital_blocks_v06.json` Hard Acceptance Gates
// ---------------------------------------------------------------------------

#[test]
fn real_capital_blocks_v06_solves_corridor_roof_sea_and_passes_all_hard_gates() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json must parse");
    let blocks_plan = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON)
        .expect("real capital_blocks_v06.json must parse strictly");

    let sol = solve_urban_blocks(
        &blocks_plan,
        &blocks_plan.street_frontages,
        &comp.asset_envelopes,
    )
    .expect("solve_urban_blocks must succeed on real capital_blocks_v06.json");
    let m = &sol.metrics;

    println!(
        "WP-060-L CORRIDOR SUMMARY: blocks={} buildings={} (anc={} corner={} row={} det={} court={} ribbon={}) cov={:.3} (empty_sides={}/{}) row_gap={:?} det_gap={:?} overlaps={} road_enc={} sight_enc={} pv_enc={} scale_err={} cat_err={} max_void={:.1}m2 roof_tiers={} align={:.3} digest={}",
        m.block_count,
        m.building_count,
        m.anchor_count,
        m.corner_shop_count,
        m.rowhouse_count,
        m.detached_house_count,
        m.courtyard_townhouse_count,
        m.terraced_roof_ribbon_count,
        m.core_street_frontage_coverage_01,
        m.empty_street_sides,
        m.total_street_sides,
        m.rowhouse_side_gap_median_m,
        m.detached_side_gap_median_m,
        m.building_overlap_count,
        m.road_encroachment_count,
        m.sightline_encroachment_count,
        m.protected_volume_encroachment_count,
        m.non_uniform_scale_violations,
        m.unmatched_catalog_violations,
        m.max_unassigned_void_m2,
        m.stacked_roof_depth_tiers,
        m.ridge_contour_alignment_mean_01,
        &sol.digest_hex[..16]
    );
    for st in &m.per_street_coverage {
        println!(
            "  STREET {:34} len={:5.1}m +side={:4.1}% -side={:4.1}% all={:4.1}% empty={}",
            st.street_id,
            st.length_m,
            st.pos_side_coverage_01 * 100.0,
            st.neg_side_coverage_01 * 100.0,
            st.all_sides_coverage_01 * 100.0,
            st.empty_side_count
        );
    }
    for tier in &m.roof_depth_tiers {
        println!(
            "  ROOF_TIER {} count={:3} depth=[{:5.1}..{:5.1}m, mean={:5.1}m] ridge=[{:5.1}..{:5.1}m, mean={:5.1}m]",
            tier.tier_index,
            tier.building_count,
            tier.min_depth_m,
            tier.max_depth_m,
            tier.mean_depth_m,
            tier.min_ridge_y_m,
            tier.max_ridge_y_m,
            tier.mean_ridge_y_m
        );
    }

    // 1. Corridor scale: 22-28 continuous terraced urban blocks producing 240-360 real buildings!
    assert!(
        (22..=28).contains(&m.block_count),
        "expected 22..=28 urban blocks, got {}",
        m.block_count
    );
    assert!(
        (240..=360).contains(&m.building_count),
        "expected 240..=360 real catalog-matched building envelopes, got {}",
        m.building_count
    );
    assert_eq!(sol.envelopes.len(), m.building_count);
    assert_eq!(sol.buildings.len(), m.building_count);

    // 2. Honest ALL-SIDES core street effective facade coverage strictly in 72%..=88%!
    assert!(
        (V06_MIN_FRONTAGE_COVERAGE..=V06_MAX_FRONTAGE_COVERAGE)
            .contains(&m.core_street_frontage_coverage_01),
        "honest all-sides core street coverage {:.3} outside [{:.2}, {:.2}]",
        m.core_street_frontage_coverage_01,
        V06_MIN_FRONTAGE_COVERAGE,
        V06_MAX_FRONTAGE_COVERAGE
    );
    assert_eq!(
        m.empty_street_sides, 0,
        "every core corridor street side must carry active streetwall facades"
    );

    // 3. Continuous rowhouses (`side_gap = 0.0 m`) AND detached hillside gap median `0.8..=2.5 m`!
    let row_gap = m
        .rowhouse_side_gap_median_m
        .expect("rowhouse side gap median must be present");
    assert!(
        row_gap <= 0.05,
        "rowhouse streetwall side gap median must be ~0.0 m, got {:.3} m",
        row_gap
    );
    let det_gap = m
        .detached_side_gap_median_m
        .expect("detached house side gap median must be present");
    assert!(
        (V06_DETACHED_GAP_MIN_M..=V06_DETACHED_GAP_MAX_M).contains(&det_gap),
        "detached house side gap median {:.3} m outside [{:.1}, {:.1}] m",
        det_gap,
        V06_DETACHED_GAP_MIN_M,
        V06_DETACHED_GAP_MAX_M
    );

    // 4. Zero geometry, road, sightline, protected-volume, catalog, and scaling violations!
    assert_eq!(m.building_overlap_count, 0, "0 building-to-building overlaps required");
    assert_eq!(m.road_encroachment_count, 0, "0 road carriageway encroachments required");
    assert_eq!(m.sightline_encroachment_count, 0, "0 visual corridor encroachments required");
    assert_eq!(
        m.protected_volume_encroachment_count, 0,
        "0 protected volume encroachments required"
    );
    assert_eq!(
        m.non_uniform_scale_violations, 0,
        "ZERO arbitrary non-uniform scaling allowed"
    );
    assert_eq!(
        m.unmatched_catalog_violations, 0,
        "100% of buildings must match real catalog assetEnvelopes"
    );

    // 5. >= 4 stacked ascending terraced roof depth tiers across the H3 -> Acropolis corridor!
    assert!(
        m.stacked_roof_depth_tiers >= V06_MIN_ROOF_DEPTH_TIERS,
        "expected >= {} stacked terraced roof depth tiers along H3 -> Acropolis, got {}",
        V06_MIN_ROOF_DEPTH_TIERS,
        m.stacked_roof_depth_tiers
    );
    for w in m.roof_depth_tiers.windows(2) {
        assert!(
            w[1].mean_depth_m > w[0].mean_depth_m + 40.0,
            "roof depth tiers must step cleanly backward in H3 depth"
        );
        assert!(
            w[1].mean_ridge_y_m > w[0].mean_ridge_y_m + 5.0,
            "roof depth tiers must rise visibly above foreground tier"
        );
    }

    // 6. Rich architectural typology mix & contour-aligned pitched roofs (`1-4` storeys, real heights).
    assert!(m.anchor_count >= 1, "expected preserved corner anchor");
    assert!(m.corner_shop_count >= 12, "expected corner shops at street junctions");
    assert!(m.rowhouse_count >= 120, "expected dense continuous streetwall rowhouses");
    assert!(m.detached_house_count >= 16, "expected detached hillside cottage/villa stock");
    assert!(m.courtyard_townhouse_count >= 4, "expected interior courtyard townhouses");
    assert!(m.terraced_roof_ribbon_count >= 40, "expected stepped terraced roof ribbons");
    assert!(
        m.ridge_contour_alignment_mean_01 >= 0.85,
        "pitched roof ridges must align strongly with slope/street contours (got {:.3})",
        m.ridge_contour_alignment_mean_01
    );

    let catalog_by_id: BTreeMap<&str, _> = comp
        .asset_envelopes
        .iter()
        .map(|a| (a.asset_id.as_str(), a))
        .collect();
    for b in &sol.buildings {
        assert!((1..=4).contains(&b.storeys), "building {} storeys {} outside 1..=4", b.envelope.placement_id, b.storeys);
        assert!((b.uniform_scale - 1.0).abs() < 1e-9);
        assert!(b.envelope.floor_y_m < b.envelope.eave_y_m);
        assert!(b.envelope.eave_y_m < b.envelope.ridge_y_m);
        let cat = catalog_by_id
            .get(b.envelope.entry_id.as_str())
            .expect("entry_id must exist in real catalog");
        assert!(
            ((b.envelope.ridge_y_m - b.envelope.floor_y_m) - cat.height_m()).abs() < 1e-3,
            "building {} must use exact catalog height {:.2} m (not fake 6 m guess)",
            b.envelope.placement_id,
            cat.height_m()
        );
    }

    // Every block evaluated all 6 deterministic candidates under Astra objective J.
    for blk in &sol.blocks {
        assert_eq!(blk.candidates_evaluated, V06_CANDIDATES_PER_BLOCK);
        let s = &blk.winning_score;
        let recomputed_j = ObjectiveScoreBreakdown::evaluate_j(
            &blocks_plan.objective_weights,
            s.c_f,
            s.c_r,
            s.v,
            s.a,
            s.o,
            s.g,
            s.e,
        );
        assert!(
            (s.total_j - recomputed_j).abs() < 1e-12,
            "block {} objective J mismatch",
            blk.block_id
        );
        assert_eq!(s.o, 0.0, "winning block candidate must have O == 0");
    }
}

// ---------------------------------------------------------------------------
// 3. Bit-Exact Determinism & Input Permutation Invariance
// ---------------------------------------------------------------------------

#[test]
fn determinism_and_input_permutation_invariance_sha256() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();
    let plan = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON).unwrap();

    let sol_a = solve_urban_blocks(&plan, &plan.street_frontages, &comp.asset_envelopes).unwrap();
    let sol_b = solve_urban_blocks(&plan, &plan.street_frontages, &comp.asset_envelopes).unwrap();
    assert_eq!(sol_a, sol_b);
    assert_eq!(sol_a.digest, sol_b.digest);
    assert_eq!(sol_a.digest_hex.len(), 64);

    // Reverse every input collection -> MUST produce bit-identical solution & SHA-256 digest!
    let mut perm_plan = plan.clone();
    perm_plan.urban_blocks.reverse();
    perm_plan.street_frontages.reverse();
    perm_plan.visual_corridors.reverse();
    perm_plan.protected_volumes.reverse();
    let mut perm_streets = plan.street_frontages.clone();
    perm_streets.reverse();
    let mut perm_catalog = comp.asset_envelopes.clone();
    perm_catalog.reverse();

    let sol_perm = solve_urban_blocks(&perm_plan, &perm_streets, &perm_catalog).unwrap();
    assert_eq!(sol_a, sol_perm, "solver must be strictly order-invariant");
    assert_eq!(sol_a.digest, sol_perm.digest);

    // Distinct world seed produces a different deterministic layout while preserving every hard gate.
    let mut alt_seed_plan = plan.clone();
    alt_seed_plan.world_seed = 99_887_766;
    let sol_alt =
        solve_urban_blocks(&alt_seed_plan, &alt_seed_plan.street_frontages, &comp.asset_envelopes)
            .unwrap();
    assert_ne!(sol_a.digest, sol_alt.digest);
    assert_eq!(sol_alt.metrics.building_overlap_count, 0);
    assert_eq!(sol_alt.metrics.road_encroachment_count, 0);
    assert_eq!(sol_alt.metrics.sightline_encroachment_count, 0);
    assert_eq!(sol_alt.metrics.non_uniform_scale_violations, 0);
}

// ---------------------------------------------------------------------------
// 4. Multi-Objective J with Real MacroField, Sightline Clamping & ProtectedVolumes
// ---------------------------------------------------------------------------

#[test]
fn multi_objective_j_with_macro_field_sightline_clamping_and_protected_volumes() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();
    let field = HillsideMacroFieldFixture {
        base_elevation_m: 16.0,
        north_slope: 0.14,
        cliff_z: -440.0,
        cliff_drop_m: 14.0,
    };

    let street = StreetFrontageSpec {
        id: "st_hillside_test".to_string(),
        district_id: "dist_guild_lower_quarter".to_string(),
        polyline_xz: vec![[-260.0, -560.0], [-160.0, -560.0]],
        elevation_band_m: [61.0, 63.0],
        width_m: 7.0,
        kind: StreetKind::NormalStreet,
        max_grade: 0.08,
        is_ceremonial_axis: false,
        frontage_coverage_target: 0.82,
    };

    let blk_south = UrbanBlockSpec {
        id: "blk_test_south_row".to_string(),
        district_id: "dist_guild_lower_quarter".to_string(),
        polygon_xz: rect_poly(-260.0, -555.5, -160.0, -520.0),
        street_edge_ids: vec!["st_hillside_test".to_string()],
        elevation_band_m: [54.0, 64.0],
        side_gap_m: 0.0,
        is_rowhouse_block: true,
        frontage_coverage_target: 0.82,
        frontage_range_m: [9.0, 14.0],
        roof_palette: "terracotta_warm_sea".to_string(),
        wall_palette: "aldermere_warm_limestone".to_string(),
        story_range: [2, 4],
        courtyard_inset_m: 4.0,
        courtyard_ratio: 0.22,
        allowed_asset_ids: vec![
            "c7_town_housing_rowhouse_t2".to_string(),
            "c7_town_housing_cottage_t1".to_string(),
            "c9_blp_glasshouse_tea_parlor".to_string(),
            "mc11_lower_town_arcaded_shophouse".to_string(),
        ],
        anchor_envelopes: Vec::new(),
    };
    let blk_north = UrbanBlockSpec {
        id: "blk_test_north_det".to_string(),
        district_id: "dist_guild_lower_quarter".to_string(),
        polygon_xz: rect_poly(-260.0, -600.0, -160.0, -564.5),
        street_edge_ids: vec!["st_hillside_test".to_string()],
        elevation_band_m: [60.0, 72.0],
        side_gap_m: 1.5,
        is_rowhouse_block: false,
        frontage_coverage_target: 0.78,
        frontage_range_m: [8.5, 13.5],
        roof_palette: "terracotta_warm_sea".to_string(),
        wall_palette: "aldermere_warm_limestone".to_string(),
        story_range: [2, 3],
        courtyard_inset_m: 4.0,
        courtyard_ratio: 0.24,
        allowed_asset_ids: vec![
            "c7_town_housing_cottage_t1".to_string(),
            "c9_blp_glasshouse_tea_parlor".to_string(),
            "c6_homeland_human_postroad_stable".to_string(),
        ],
        anchor_envelopes: Vec::new(),
    };

    // Place a tight protected fountain volume right in the middle of blk_test_north_det
    // AND a tight visual corridor cutting diagonally across both blocks!
    let pv = ProtectedVolume {
        id: "pv_test_courtyard_spring".to_string(),
        kind: "spring_shrine".to_string(),
        geometry: ProtectedGeometry::aabb(-216.0, -578.0, -204.0, -566.0),
        min_y: 58.0,
        max_y: 78.0,
        clearance_m: 1.0,
        locked: true,
    };
    let corr = VisualCorridorV06Spec {
        id: "vc_test_tight_sightline".to_string(),
        camera_xyz: [-270.0, 66.0, -500.0],
        look_at_xyz: [-150.0, 88.0, -660.0],
        fov_deg: 65.0,
        target_landmark_ids: vec!["L18".to_string()],
        half_angle_deg: 10.0,
        clearance_m: 2.0,
        min_visible_city_layers: 2,
        max_roof_elevation_y_m: Some(82.0),
    };

    let plan = UrbanBlocksPlan {
        schema_version: 1,
        generator_version: V06_GENERATOR_VERSION,
        coordinate_space: "godot_world_m".to_string(),
        region_id: "synthetic_macro_test".to_string(),
        world_seed: 4242,
        base_composition_plan: "res://data/capital_composition_v06.json".to_string(),
        corridor_bounds_xz: [-270.0, -610.0, -150.0, -510.0],
        objective_weights: UrbanObjectiveWeights::default(),
        street_frontages: vec![street.clone()],
        urban_blocks: vec![blk_south, blk_north],
        visual_corridors: vec![corr],
        protected_volumes: vec![pv],
    };

    let sol =
        solve_urban_blocks_with_field(&plan, &[street], &comp.asset_envelopes, Some(&field))
            .expect("macro-field solve must succeed");

    assert!(sol.metrics.building_count >= 12);
    assert_eq!(sol.metrics.building_overlap_count, 0);
    assert_eq!(sol.metrics.road_encroachment_count, 0);
    assert_eq!(sol.metrics.sightline_encroachment_count, 0);
    assert_eq!(sol.metrics.protected_volume_encroachment_count, 0);
    assert_eq!(sol.metrics.non_uniform_scale_violations, 0);
    assert!(
        sol.buildings
            .iter()
            .any(|b| b.typology == BuildingTypology::Rowhouse)
    );
    assert!(
        sol.buildings
            .iter()
            .any(|b| b.typology == BuildingTypology::DetachedHouse)
    );
}

// ---------------------------------------------------------------------------
// 5. Direct Compatibility with `godot/data/capital_composition_v06.json`
// ---------------------------------------------------------------------------

#[test]
fn solve_composition_urban_blocks_works_on_real_capital_composition_v06() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();
    let sol = solve_composition_urban_blocks(&comp, 20260601)
        .expect("solve_composition_urban_blocks must succeed on capital_composition_v06.json");

    assert_eq!(sol.metrics.block_count, comp.urban_blocks.len());
    assert!(sol.metrics.building_count >= 180);
    assert_eq!(sol.metrics.building_overlap_count, 0);
    assert_eq!(sol.metrics.road_encroachment_count, 0);
    assert_eq!(sol.metrics.sightline_encroachment_count, 0);
    assert_eq!(sol.metrics.protected_volume_encroachment_count, 0);
    assert_eq!(sol.metrics.non_uniform_scale_violations, 0);
    assert_eq!(sol.metrics.unmatched_catalog_violations, 0);
}

// ---------------------------------------------------------------------------
// 6. Strict Schema Validation Negative Tests
// ---------------------------------------------------------------------------

#[test]
fn strict_schema_rejects_unknown_fields_invalid_rowhouse_gap_and_unknown_assets() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();

    // 1. Unknown top-level field MUST be rejected.
    let mut obj: Value = serde_json::from_str(REAL_V06_BLOCKS_JSON).unwrap();
    obj.as_object_mut()
        .unwrap()
        .insert("typoField".to_string(), Value::Bool(true));
    assert!(UrbanBlocksPlan::from_json_str(&obj.to_string()).is_err());

    // 2. Rowhouse block with non-zero sideGapM MUST be rejected.
    let mut bad_gap = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON).unwrap();
    let row_blk = bad_gap
        .urban_blocks
        .iter_mut()
        .find(|b| b.is_rowhouse_block)
        .unwrap();
    row_blk.side_gap_m = 1.25;
    assert!(bad_gap.validate_structure().is_err());

    // 3. Unknown catalog asset ID MUST be rejected by `solve_urban_blocks`.
    let mut bad_asset = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON).unwrap();
    bad_asset.urban_blocks[0]
        .allowed_asset_ids
        .push("nonexistent_asset_xyz".to_string());
    assert!(
        solve_urban_blocks(
            &bad_asset,
            &bad_asset.street_frontages,
            &comp.asset_envelopes
        )
        .is_err()
    );

    // 4. Unknown streetEdgeId MUST be rejected by `solve_urban_blocks`.
    let mut bad_st = UrbanBlocksPlan::from_json_str(REAL_V06_BLOCKS_JSON).unwrap();
    bad_st.urban_blocks[0]
        .street_edge_ids
        .push("st_missing_road".to_string());
    assert!(
        solve_urban_blocks(&bad_st, &bad_st.street_frontages, &comp.asset_envelopes).is_err()
    );
}
