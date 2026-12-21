//! WP-050-F (`地块与城市整地`) acceptance test suite for hillside micro-terraced
//! parcel optimization, split urban grading masks, protected volume guards, sightline
//! clearance (`H_clear(s)`), monolithic slab subdivision, determinism, and dual-version
//! `city_grading` compatibility.

use seed_core::city_grading::{
    GradingVersion, SpanKind, TerrainField, grade, grade_v05_parcels,
    grade_v05_parcels_with_metrics, pilot_city_grading_plan, sample_v05_graded_ground_q,
    select_grading_version,
};
use seed_core::relief::fixtures::{HillsideMacroFieldFixture, sample_hydromill_pilot_site_plan};
use seed_core::relief::parcels::{
    GradingMaskKind, MAX_CONTIGUOUS_FLAT_PAD_M2, MIN_DISTINCT_ELEVATION_TIERS,
    MIN_ELEVATION_P90_MINUS_P10_M, ParcelSolverConfig, TARGET_FRONTAGE_COVERAGE_MAX,
    TARGET_FRONTAGE_COVERAGE_MIN, TARGET_MEDIAN_SIDE_GAP_MAX_M, TARGET_MEDIAN_SIDE_GAP_MIN_M,
    compute_parcel_metrics, parcel_solution_digest, sample_parcel_grading,
    sample_split_grading_mask, solve_parcels, subdivide_block_into_parcels,
    tier_walkable_range_m, view_corridor_clearance_at_xz,
};
use seed_core::relief::{
    BoundaryMode, BuildingBindingSpec, CliffEdgeSpec, CliffProfileSpec, FoundationRuleSpec,
    MacroField, MacroSample, PARCEL_QUANT_STEP_Q, ParcelSpec, ProtectedGeometry, ProtectedVolume,
    Q, ReliefSitePlan, StreetEdge, StreetGraph, StreetKind, StreetNode, ViewCorridorSpec,
    digest_to_hex, meters_to_q, polygon_signed_area_xz, q_to_meters,
};

fn rect_poly(min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> Vec<[f64; 2]> {
    // Edge 2 is the south edge `[max_x, max_z] -> [min_x, max_z]` facing +Z (south/harbor).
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
    kind: StreetKind,
    tier: u8,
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
    let n_from = StreetNode {
        id: format!("{id}_a"),
        position_q: from_q,
        span_id: 1,
        layer: 0,
        tier,
        is_landing: true,
    };
    let n_to = StreetNode {
        id: format!("{id}_b"),
        position_q: to_q,
        span_id: 2,
        layer: 0,
        tier,
        is_landing: true,
    };
    let edge = StreetEdge {
        id: id.to_string(),
        from_node: n_from.id.clone(),
        to_node: n_to.id.clone(),
        kind,
        width_q: meters_to_q(width_m).unwrap(),
        horizontal_length_m: horiz,
        elevation_delta_m: dy,
        grade,
        layer: 0,
        allows_pedestrian: true,
        allows_cart: kind.allows_cart(),
        clearance_above_q: Q::MAX,
        waypoints_q: vec![from_q, to_q],
        stair_flights: Vec::new(),
        owner_id: 900,
    };
    (n_from, n_to, edge)
}

/// Build a realistic multi-tier Hydro-Mill hillside pilot plan with:
/// - 16 unlocked micro-terraced `10-12 m` frontage hillside parcels spanning `18-54 m`
///   across 8 elevation rows (`~18, 22, 26, 36, 39, 43, 48, 53 m`),
/// - Locked authoritative anchors (`L08_hydromill_anchor` at `34.0 m`, `L18_spire_anchor`),
/// - Protected hydro flume + wheel sweep + player spawn corridor volumes,
/// - Central H3 -> L18 skyline view corridor,
/// - South coastal `NaturalCliff` and mid-slope `RetainingWall` cliff edges,
/// - Climbing street lanes matching each terraced block.
fn build_multi_tier_hydromill_pilot() -> (ReliefSitePlan, HillsideMacroFieldFixture, StreetGraph) {
    let field = HillsideMacroFieldFixture {
        base_elevation_m: 14.0,
        north_slope: 0.12,
        cliff_z: -440.0,
        cliff_drop_m: 8.0,
    };

    let mut plan = sample_hydromill_pilot_site_plan();
    plan.parcels.clear();
    plan.building_bindings.clear();

    // Add explicit wheel sweep protected volume in addition to flume & spawn corridor.
    plan.protected_volumes.push(ProtectedVolume {
        id: "hydro_wheel_sweep".to_string(),
        kind: "wheel_sweep".to_string(),
        geometry: ProtectedGeometry::aabb(-330.0, -526.0, -322.0, -502.0),
        min_y: 29.5,
        max_y: 39.5,
        clearance_m: 1.0,
        locked: true,
    });

    // Add an explicit masonry retaining wall separating the upper guild step at z = -565.
    plan.cliff_edges.push(CliffEdgeSpec {
        id: "guild_upper_retaining_wall".to_string(),
        polyline_xz: vec![[-290.0, -564.0], [-200.0, -564.0]],
        mode: BoundaryMode::RetainingWall,
        top_profile: CliffProfileSpec {
            elevation_m: Some(50.0),
            influence_width_m: 2.0,
            slope_deg: 86.0,
            overhang_depth_m: 0.0,
            strata_strength: 0.2,
            preset: Some("masonry_coping".to_string()),
        },
        toe_profile: CliffProfileSpec {
            elevation_m: Some(44.0),
            influence_width_m: 1.5,
            slope_deg: 86.0,
            overhang_depth_m: 0.0,
            strata_strength: 0.2,
            preset: None,
        },
        material: "retaining_masonry".to_string(),
    });

    // 1. Locked Hydro-Mill anchor (pinned at exact authoritative 34.0 m, east of the main flume).
    plan.parcels.push(ParcelSpec {
        id: "L08_hydromill_anchor".to_string(),
        polygon_xz: rect_poly(-314.0, -536.0, -296.0, -504.0),
        tier: 2,
        height_range_m: [34.0, 34.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: Some(34.0),
        setback_m: 0.0,
        min_side_gap_m: 1.5,
        block_id: Some("hydro_core".to_string()),
    });
    plan.building_bindings.push(BuildingBindingSpec {
        placement_id: "L08_mill_house".to_string(),
        entry_id: "c6_homeland_human_hydromill_main".to_string(),
        parcel_id: "L08_hydromill_anchor".to_string(),
        entrance_socket: "front_door".to_string(),
        rotation_deg: 180.0,
        locked: true,
        footprint_xz_m: Some([18.0, 32.0]),
    });

    // 2. Eight stepped hillside street rows (2 lots per row = 16 unlocked parcels)
    //    spanning lower coastal/market tiers (~18-26 m) through mill & guild tiers (~36-54 m).
    //    Each lane is 30 m long with two 11.5 m lots separated by a 1.5 m side gap ->
    //    coverage = 23.0 / 30.0 = 76.7% (strictly inside 70%-85%) and median side gap = 1.5 m!
    struct RowSpec {
        id: &'static str,
        z_south: f64,
        depth: f64,
        tier: u8,
        street_y: f64,
        h_range: [f64; 2],
        x_start: f64,
    }
    let rows = [
        RowSpec {
            id: "coast_r01",
            z_south: -362.0,
            depth: 14.0,
            tier: 1,
            street_y: 18.0,
            h_range: [14.0, 22.0],
            x_start: -268.0,
        },
        RowSpec {
            id: "coast_r02",
            z_south: -392.0,
            depth: 14.0,
            tier: 1,
            street_y: 22.0,
            h_range: [18.0, 26.0],
            x_start: -268.0,
        },
        RowSpec {
            id: "coast_r03",
            z_south: -422.0,
            depth: 14.0,
            tier: 1,
            street_y: 26.0,
            h_range: [22.0, 30.0],
            x_start: -268.0,
        },
        RowSpec {
            id: "mill_r04",
            z_south: -468.0,
            depth: 14.0,
            tier: 2,
            street_y: 36.0,
            h_range: [33.0, 42.0],
            x_start: -268.0,
        },
        RowSpec {
            id: "mill_r05",
            z_south: -496.0,
            depth: 14.0,
            tier: 2,
            street_y: 39.5,
            h_range: [36.0, 45.0],
            x_start: -268.0,
        },
        RowSpec {
            id: "guild_r06",
            z_south: -524.0,
            depth: 14.0,
            tier: 2,
            street_y: 43.0,
            h_range: [39.0, 49.0],
            x_start: -268.0,
        },
        RowSpec {
            id: "guild_r07",
            z_south: -552.0,
            depth: 14.0,
            tier: 2,
            street_y: 47.0,
            h_range: [42.0, 53.0],
            x_start: -268.0,
        },
        RowSpec {
            id: "guild_r08",
            z_south: -584.0,
            depth: 14.0,
            tier: 2,
            street_y: 53.0,
            h_range: [48.0, 58.0],
            x_start: -308.0,
        },
    ];

    let mut roads = StreetGraph {
        revision: plan.make_revision(0, 1),
        nodes: Vec::new(),
        edges: Vec::new(),
    };

    let lot_w = 11.5;
    let gap = 1.5;
    let lane_len = 30.0;

    for row in &rows {
        // Street runs directly south of the row's frontage edge (`z = z_south + 3.0`).
        let st_z = row.z_south + 3.0;
        let (na, nb, edge) = make_street_edge(
            &format!("lane_{}", row.id),
            [row.x_start - 2.5, row.street_y, st_z],
            [row.x_start - 2.5 + lane_len, row.street_y, st_z],
            6.0,
            StreetKind::NormalStreet,
            row.tier,
        );
        roads.nodes.push(na);
        roads.nodes.push(nb);
        roads.edges.push(edge);

        for slot in 0..2 {
            let x0 = row.x_start + (slot as f64) * (lot_w + gap);
            let x1 = x0 + lot_w;
            let pid = format!("{}_lot_{:02}", row.id, slot);
            plan.parcels.push(ParcelSpec {
                id: pid.clone(),
                polygon_xz: rect_poly(x0, row.z_south - row.depth, x1, row.z_south),
                tier: row.tier,
                height_range_m: row.h_range,
                frontage_edge: 2,
                foundation_rule: FoundationRuleSpec::default(),
                locked_elevation_m: None,
                setback_m: 0.75,
                min_side_gap_m: gap,
                block_id: Some(row.id.to_string()),
            });
            plan.building_bindings.push(BuildingBindingSpec {
                placement_id: format!("bld_{pid}"),
                entry_id: "c6_homeland_human_timber_cottage".to_string(),
                parcel_id: pid,
                entrance_socket: "front_door".to_string(),
                rotation_deg: 180.0,
                locked: false,
                footprint_xz_m: Some([lot_w, 12.0]),
            });
        }
    }

    // 3. Add a parcel directly inside the central H3 -> L18 sightline corridor
    //    (camera [-285, 41.62, -555] -> L18 [192, 180, -1144], unit dir ≈ (+0.629, -0.777)).
    //    At s ≈ 50 m along corridor: center ≈ (-253.5, -593.9), H_clear ≈ 48.25 m.
    //    Natural terrain there is ~55.5 m, so without sightline enforcement it would block L18!
    let corr_pid = "corridor_sightline_lot".to_string();
    plan.parcels.push(ParcelSpec {
        id: corr_pid.clone(),
        polygon_xz: rect_poly(-259.0, -600.0, -248.0, -588.0),
        tier: 2,
        height_range_m: [38.0, 58.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.5,
        block_id: Some("sightline_terrace".to_string()),
    });
    plan.building_bindings.push(BuildingBindingSpec {
        placement_id: "bld_corridor_low_roof".to_string(),
        entry_id: "c6_homeland_human_low_workshop".to_string(),
        parcel_id: corr_pid,
        entrance_socket: "front_door".to_string(),
        rotation_deg: 180.0,
        locked: false,
        footprint_xz_m: Some([10.0, 10.0]),
    });

    plan.validate().expect("pilot multi-tier plan must validate");
    (plan, field, roads)
}

#[test]
fn pilot_hillside_multi_tier_parcels_metrics_and_determinism() {
    let (plan, field, roads) = build_multi_tier_hydromill_pilot();
    let sol = solve_parcels(&plan, &field, &roads);
    let metrics = compute_parcel_metrics(&plan, &field, &roads, &sol);

    // 1. All 18 parcels solved (1 locked + 16 stepped hillside + 1 sightline-clamped lot).
    assert_eq!(sol.rejected_parcel_ids.len(), 0, "unexpected rejections: {:?}", sol.rejected_parcel_ids);
    assert_eq!(metrics.solved_count, 18);
    assert_eq!(metrics.locked_count, 1);
    assert_eq!(metrics.unlocked_count, 17);

    // 2. Every unlocked parcel elevation is quantized strictly to 0.125 m (250 Q).
    for p in &sol.parcels {
        if !p.locked {
            assert_eq!(
                p.elevation_q.0.rem_euclid(PARCEL_QUANT_STEP_Q.0),
                0,
                "parcel {} elevation {} not quantized to 0.125 m",
                p.parcel_id,
                p.elevation_q
            );
        }
    }

    // 3. Quantitative Section 4.2 & 10.1 hillside acceptance gates.
    assert!(
        metrics.distinct_elevation_tiers >= MIN_DISTINCT_ELEVATION_TIERS,
        "expected >= {} distinct tiers, got {}",
        MIN_DISTINCT_ELEVATION_TIERS,
        metrics.distinct_elevation_tiers
    );
    assert!(
        metrics.elevation_p90_minus_p10_m >= MIN_ELEVATION_P90_MINUS_P10_M,
        "expected P90 - P10 >= 12 m, got {:.2} m (P10={:.2}, P90={:.2})",
        metrics.elevation_p90_minus_p10_m,
        metrics.elevation_p10_m,
        metrics.elevation_p90_m
    );
    assert!(
        metrics.max_contiguous_non_protected_flat_pad_m2 <= MAX_CONTIGUOUS_FLAT_PAD_M2,
        "contiguous flat pad {:.1} m^2 exceeds 800 m^2",
        metrics.max_contiguous_non_protected_flat_pad_m2
    );
    assert!(
        metrics.frontage_coverage_01 >= TARGET_FRONTAGE_COVERAGE_MIN
            && metrics.frontage_coverage_01 <= TARGET_FRONTAGE_COVERAGE_MAX,
        "frontage coverage {:.3} outside 0.70..=0.85",
        metrics.frontage_coverage_01
    );
    assert!(
        (sol.frontage_coverage_01 - metrics.frontage_coverage_01).abs() < 1e-6,
        "ParcelSolution.frontage_coverage_01 must match ParcelMetrics"
    );
    let median_gap = metrics.median_side_gap_m.expect("median side gap must be present");
    assert!(
        (TARGET_MEDIAN_SIDE_GAP_MIN_M..=TARGET_MEDIAN_SIDE_GAP_MAX_M).contains(&median_gap),
        "median side gap {:.2} m outside 0.75..=2.5 m",
        median_gap
    );

    // 4. Zero integrity violations: protected volumes, locked anchors, sightlines, cliffs, doorsteps.
    assert_eq!(metrics.protected_volume_intrusions, 0);
    assert_eq!(metrics.locked_anchor_drift_max_q, 0);
    assert_eq!(metrics.view_corridor_pad_violations, 0);
    assert_eq!(metrics.view_corridor_roof_violations, 0);
    assert_eq!(metrics.excessive_neighbor_cliff_count, 0);
    assert!(
        metrics.max_doorstep_mismatch_m <= 0.65,
        "doorstep mismatch {:.3} m exceeded preferred tolerance",
        metrics.max_doorstep_mismatch_m
    );

    // 5. Verify locked L08 anchor stayed pinned at exact authoritative 34.0 m.
    let l08 = sol
        .parcels
        .iter()
        .find(|p| p.parcel_id == "L08_hydromill_anchor")
        .expect("L08 anchor solved");
    assert!(l08.locked);
    assert_eq!(l08.elevation_q, meters_to_q(34.0).unwrap());
    assert_eq!(l08.entrance_xyz_q[0], meters_to_q(-305.0).unwrap());
    assert_eq!(l08.entrance_xyz_q[1], meters_to_q(34.0).unwrap());
    assert_eq!(l08.entrance_xyz_q[2], meters_to_q(-504.0).unwrap());

    // 6. Verify sightline-clamped parcel was actually pushed below H_clear(s) - 6.0 m roof!
    let corr_lot = sol
        .parcels
        .iter()
        .find(|p| p.parcel_id == "corridor_sightline_lot")
        .expect("corridor lot solved");
    let h_clear = view_corridor_clearance_at_xz(-253.5, -594.0, &plan.view_corridors[0])
        .expect("corridor lot center inside H3 sightline cone");
    assert!(
        q_to_meters(corr_lot.elevation_q) + 6.0 <= h_clear + 0.25,
        "corridor lot roof {:.2} m exceeds H_clear {:.2} m",
        q_to_meters(corr_lot.elevation_q) + 6.0,
        h_clear
    );

    // 7. Deterministic bit-exact repeatability & input permutation invariance via SHA-256.
    let sol_repeat = solve_parcels(&plan, &field, &roads);
    let digest_a = parcel_solution_digest(&sol);
    let digest_b = parcel_solution_digest(&sol_repeat);
    assert_eq!(sol, sol_repeat);
    assert_eq!(digest_a, digest_b);
    assert_eq!(digest_to_hex(&digest_a).len(), 64);

    let mut permuted_plan = plan.clone();
    permuted_plan.parcels.reverse();
    permuted_plan.protected_volumes.reverse();
    permuted_plan.building_bindings.reverse();
    permuted_plan.cliff_edges.reverse();
    let mut permuted_roads = roads.clone();
    permuted_roads.edges.reverse();
    permuted_roads.nodes.reverse();

    let sol_perm = solve_parcels(&permuted_plan, &field, &permuted_roads);
    assert_eq!(sol, sol_perm, "solve_parcels must be strictly order-invariant");
    assert_eq!(digest_a, parcel_solution_digest(&sol_perm));

    // Verify canonical Section 4.1 tier bounds helper.
    assert_eq!(tier_walkable_range_m(0), [0.0, 6.0]);
    assert_eq!(tier_walkable_range_m(1), [10.0, 24.0]);
    assert_eq!(tier_walkable_range_m(2), [32.0, 58.0]);
    assert_eq!(tier_walkable_range_m(5), [148.0, 160.0]);
}

#[test]
fn default_hillside_macro_field_fixture_multi_tier_step_test() {
    // Uses `HillsideMacroFieldFixture::default()` verbatim (cliff_drop_m = 22.0 m at z = -440).
    let field = HillsideMacroFieldFixture::default();
    let mut plan = sample_hydromill_pilot_site_plan();
    plan.parcels.clear();
    plan.building_bindings.clear();

    // 14 hillside parcels on the western hillside ridge (clear of hydro flume & NE H3 sightline)
    // stepping from z = -350 (south coastal ~14 m) up to z = -664 (~76 m).
    let z_rows = [
        -350.0, -372.0, -394.0, -416.0, -464.0, -488.0, -512.0, -536.0, -560.0, -584.0, -604.0,
        -624.0, -644.0, -664.0,
    ];
    for (idx, &z_south) in z_rows.iter().enumerate() {
        let x0 = -384.0 + ((idx % 2) as f64) * 14.0;
        let nat = field.sample_macro(x0 + 6.0, z_south - 6.0).elevation;
        plan.parcels.push(ParcelSpec {
            id: format!("default_step_{idx:02}"),
            polygon_xz: rect_poly(x0, z_south - 12.0, x0 + 12.0, z_south),
            tier: if z_south > -440.0 { 1 } else { 2 },
            height_range_m: [(nat - 10.0).max(8.0), nat + 10.0],
            frontage_edge: 2,
            foundation_rule: FoundationRuleSpec::default(),
            locked_elevation_m: None,
            setback_m: 0.5,
            min_side_gap_m: 1.5,
            block_id: Some(format!("row_{idx:02}")),
        });
    }

    let roads = StreetGraph::default();
    let sol = solve_parcels(&plan, &field, &roads);
    let metrics = compute_parcel_metrics(&plan, &field, &roads, &sol);

    assert_eq!(sol.parcels.len(), 14);
    assert!(metrics.distinct_elevation_tiers >= 7);
    assert!(metrics.elevation_p90_minus_p10_m >= 12.0);
    assert!(metrics.max_contiguous_non_protected_flat_pad_m2 <= 800.0);
    assert_eq!(metrics.protected_volume_intrusions, 0);
    assert_eq!(metrics.view_corridor_pad_violations, 0);
}

#[test]
fn protected_volume_zero_intrusion_and_rejection_guard() {
    let field = HillsideMacroFieldFixture {
        base_elevation_m: 14.0,
        north_slope: 0.10,
        cliff_z: -440.0,
        cliff_drop_m: 8.0,
    };
    let mut plan = sample_hydromill_pilot_site_plan();
    plan.parcels.clear();
    plan.building_bindings.clear();

    // Add cylinder and polygon protected volumes alongside existing AABB flume & Capsule spawn.
    plan.protected_volumes.push(ProtectedVolume {
        id: "tomas_npc_zone".to_string(),
        kind: "quest_npc".to_string(),
        geometry: ProtectedGeometry::cylinder(-312.0, -479.0, 2.5),
        min_y: 32.0,
        max_y: 38.0,
        clearance_m: 1.0,
        locked: true,
    });
    plan.protected_volumes.push(ProtectedVolume {
        id: "sluice_gate_polygon".to_string(),
        kind: "sluice_gate".to_string(),
        geometry: ProtectedGeometry::polygon(rect_poly(-332.0, -552.0, -322.0, -544.0)),
        min_y: 31.0,
        max_y: 39.0,
        clearance_m: 0.75,
        locked: true,
    });

    // 1. Unlocked parcel intruding directly into AABB `hydro_main_flume` (-336..-318, -544..-496).
    plan.parcels.push(ParcelSpec {
        id: "bad_flume_overlap".to_string(),
        polygon_xz: rect_poly(-334.0, -522.0, -322.0, -510.0),
        tier: 2,
        height_range_m: [32.0, 40.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.0,
        block_id: None,
    });

    // 2. Unlocked parcel intruding into Capsule `player_spawn_corridor` ([-324,-468]->[-311,-484], r=2.5+0.75).
    plan.parcels.push(ParcelSpec {
        id: "bad_spawn_capsule_overlap".to_string(),
        polygon_xz: rect_poly(-323.0, -482.0, -313.0, -470.0),
        tier: 2,
        height_range_m: [33.0, 39.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.0,
        block_id: None,
    });

    // 3. Unlocked parcel grazing cylinder clearance halo (`tomas_npc_zone` r=2.5 + clearance=1.0 = 3.5 m).
    plan.parcels.push(ParcelSpec {
        id: "bad_npc_halo_overlap".to_string(),
        polygon_xz: rect_poly(-309.0, -484.0, -299.0, -474.0),
        tier: 2,
        height_range_m: [33.0, 39.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.0,
        block_id: None,
    });

    // 4. Unlocked parcel safe outside every protected volume.
    plan.parcels.push(ParcelSpec {
        id: "safe_east_mill_cottage".to_string(),
        polygon_xz: rect_poly(-285.0, -515.0, -273.0, -503.0),
        tier: 2,
        height_range_m: [34.0, 44.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.5,
        block_id: None,
    });

    // 5. Locked authoritative fixture right at sluice gate — stays pinned and NEVER rejected!
    plan.parcels.push(ParcelSpec {
        id: "locked_sluice_anchor".to_string(),
        polygon_xz: rect_poly(-330.0, -550.0, -324.0, -545.0),
        tier: 2,
        height_range_m: [34.0, 34.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: Some(34.0),
        setback_m: 0.0,
        min_side_gap_m: 1.0,
        block_id: None,
    });

    let roads = StreetGraph::default();
    let sol = solve_parcels(&plan, &field, &roads);
    let metrics = compute_parcel_metrics(&plan, &field, &roads, &sol);

    assert_eq!(metrics.protected_volume_intrusions, 0);
    assert_eq!(metrics.locked_anchor_drift_max_q, 0);
    assert!(sol.rejected_parcel_ids.contains(&"bad_flume_overlap".to_string()));
    assert!(sol.rejected_parcel_ids.contains(&"bad_spawn_capsule_overlap".to_string()));
    assert!(sol.rejected_parcel_ids.contains(&"bad_npc_halo_overlap".to_string()));
    assert!(sol.parcels.iter().any(|p| p.parcel_id == "safe_east_mill_cottage"));
    assert!(sol.parcels.iter().any(|p| p.parcel_id == "locked_sluice_anchor" && p.locked));

    // Verify split grading mask inside protected flume NEVER yields unlocked cut/fill.
    let mask_flume = sample_split_grading_mask(-327.0, Some(34.0), -520.0, &plan, &field, &sol);
    assert_eq!(mask_flume.kind, GradingMaskKind::ProtectedVolume);
    assert_eq!(mask_flume.blend_weight, 0.0);
    assert_eq!(mask_flume.protected_volume_id.as_deref(), Some("hydro_main_flume"));
}

#[test]
fn sightline_corridor_lowers_unlocked_parcels_and_rejects_impossible_blockers() {
    // High constant-slope field where natural terrain at s = 50 m is 56 m, above H_clear ~ 48.2 m.
    struct HighRidgeField;
    impl MacroField for HighRidgeField {
        fn sample_macro(&self, _x: f64, _z: f64) -> MacroSample {
            MacroSample {
                elevation: 54.0,
                boundary_mode: BoundaryMode::WalkableBank,
                ..MacroSample::default()
            }
        }
    }

    let mut plan = sample_hydromill_pilot_site_plan();
    plan.parcels.clear();
    plan.building_bindings.clear();
    plan.view_corridors = vec![ViewCorridorSpec {
        id: "H3_to_L18".to_string(),
        camera: [-285.0, 41.62, -555.0],
        target_id: "L18_twin_bell_spires".to_string(),
        target_peak_xyz: Some([192.0, 180.0, -1144.0]),
        half_angle_deg: 12.0,
        clearance_m: 2.5,
    }];

    // 1. Unlocked bound parcel inside central cone with room to step down below H_clear - 6.0 m.
    plan.parcels.push(ParcelSpec {
        id: "in_corridor_adjustable".to_string(),
        polygon_xz: rect_poly(-258.0, -600.0, -248.0, -590.0),
        tier: 2,
        height_range_m: [38.0, 58.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.5,
        block_id: None,
    });
    plan.building_bindings.push(BuildingBindingSpec {
        placement_id: "bld_adjustable".to_string(),
        entry_id: "c6_house".to_string(),
        parcel_id: "in_corridor_adjustable".to_string(),
        entrance_socket: "front_door".to_string(),
        rotation_deg: 180.0,
        locked: false,
        footprint_xz_m: Some([10.0, 10.0]),
    });

    // 2. Unlocked parcel outside the central cone -> stays near natural terrain (~54 m) as flank framing.
    plan.parcels.push(ParcelSpec {
        id: "flank_outside_cone".to_string(),
        polygon_xz: rect_poly(-380.0, -600.0, -370.0, -590.0),
        tier: 2,
        height_range_m: [38.0, 58.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.5,
        block_id: None,
    });

    // 3. Impossible unlocked parcel whose minimum pad height (55 m) pierces H_clear (~48 m) -> rejected!
    plan.parcels.push(ParcelSpec {
        id: "impossible_corridor_blocker".to_string(),
        polygon_xz: rect_poly(-245.0, -600.0, -235.0, -590.0),
        tier: 2,
        height_range_m: [55.0, 62.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.5,
        block_id: None,
    });

    // 4. Locked landmark inside corridor -> preserved at exact coordinates (Section 5.2).
    plan.parcels.push(ParcelSpec {
        id: "locked_citadel_gate".to_string(),
        polygon_xz: rect_poly(-272.0, -578.0, -264.0, -570.0),
        tier: 2,
        height_range_m: [52.0, 52.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: Some(52.0),
        setback_m: 0.0,
        min_side_gap_m: 1.0,
        block_id: None,
    });

    let roads = StreetGraph::default();
    let sol = solve_parcels(&plan, &HighRidgeField, &roads);
    let metrics = compute_parcel_metrics(&plan, &HighRidgeField, &roads, &sol);

    assert_eq!(metrics.view_corridor_pad_violations, 0);
    assert_eq!(metrics.view_corridor_roof_violations, 0);
    assert!(sol.rejected_parcel_ids.contains(&"impossible_corridor_blocker".to_string()));

    let adj = sol
        .parcels
        .iter()
        .find(|p| p.parcel_id == "in_corridor_adjustable")
        .expect("adjustable corridor lot solved");
    let flank = sol
        .parcels
        .iter()
        .find(|p| p.parcel_id == "flank_outside_cone")
        .expect("flank lot solved");
    let locked = sol
        .parcels
        .iter()
        .find(|p| p.parcel_id == "locked_citadel_gate")
        .expect("locked landmark kept");

    assert!(
        q_to_meters(adj.elevation_q) <= 43.0,
        "adjustable lot should drop to clear sightline + 6m roof, got {:.2} m",
        q_to_meters(adj.elevation_q)
    );
    assert!(
        (q_to_meters(flank.elevation_q) - 54.0).abs() <= 0.5,
        "flank lot outside cone should track natural 54m terrain, got {:.2} m",
        q_to_meters(flank.elevation_q)
    );
    assert_eq!(locked.elevation_q, meters_to_q(52.0).unwrap());
}

#[test]
fn doorstep_street_preference_and_neighbor_cliff_behavior() {
    // Field with an abrupt 8 m step across x = -250.
    struct StepField;
    impl MacroField for StepField {
        fn sample_macro(&self, x: f64, _z: f64) -> MacroSample {
            let elevation = if x < -250.0 { 36.0 } else { 44.0 };
            MacroSample {
                elevation,
                boundary_mode: BoundaryMode::WalkableBank,
                ..MacroSample::default()
            }
        }
    }

    let mut plan = sample_hydromill_pilot_site_plan();
    plan.parcels.clear();
    plan.building_bindings.clear();
    plan.view_corridors.clear();
    plan.cliff_edges.clear();

    // Doorstep preference test: natural terrain is 36.0 m, frontage street is at 38.0 m.
    plan.parcels.push(ParcelSpec {
        id: "street_doorstep_lot".to_string(),
        polygon_xz: rect_poly(-290.0, -520.0, -278.0, -506.0),
        tier: 2,
        height_range_m: [34.0, 42.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.5,
        block_id: Some("doorstep_block".to_string()),
    });

    let (na, nb, edge) = make_street_edge(
        "doorstep_lane",
        [-295.0, 38.0, -503.0],
        [-273.0, 38.0, -503.0],
        6.0,
        StreetKind::NormalStreet,
        2,
    );
    let roads = StreetGraph {
        revision: plan.make_revision(0, 1),
        nodes: vec![na, nb],
        edges: vec![edge],
    };

    // Two neighboring parcels straddling the 8 m step (gap = 2.0 m) WITHOUT retaining wall.
    plan.parcels.push(ParcelSpec {
        id: "step_west".to_string(),
        polygon_xz: rect_poly(-263.0, -560.0, -251.0, -546.0),
        tier: 2,
        height_range_m: [34.0, 46.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 2.0,
        block_id: Some("step_pair".to_string()),
    });
    plan.parcels.push(ParcelSpec {
        id: "step_east".to_string(),
        polygon_xz: rect_poly(-249.0, -560.0, -237.0, -546.0),
        tier: 2,
        height_range_m: [34.0, 46.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 2.0,
        block_id: Some("step_pair".to_string()),
    });

    let sol_unwalled = solve_parcels(&plan, &StepField, &roads);
    let doorstep_lot = sol_unwalled
        .parcels
        .iter()
        .find(|p| p.parcel_id == "street_doorstep_lot")
        .unwrap();
    let delta_above_street = q_to_meters(doorstep_lot.elevation_q) - 38.0;
    assert!(
        (0.0..=0.625).contains(&delta_above_street),
        "doorstep should prefer 0.0-0.6 m above adjacent 38.0 m street, got {:.3} m",
        delta_above_street
    );

    let west_u = sol_unwalled.parcels.iter().find(|p| p.parcel_id == "step_west").unwrap();
    let east_u = sol_unwalled.parcels.iter().find(|p| p.parcel_id == "step_east").unwrap();
    let unwalled_step = (q_to_meters(east_u.elevation_q) - q_to_meters(west_u.elevation_q)).abs();
    assert!(
        unwalled_step <= 4.0 + 1e-6,
        "without explicit retaining wall, neighbor step should stay <= 4.0 m, got {:.2} m",
        unwalled_step
    );

    // Now place an explicit RetainingWall cliff edge between step_west and step_east at x = -250.
    let mut plan_walled = plan.clone();
    plan_walled.cliff_edges.push(CliffEdgeSpec {
        id: "explicit_mid_wall".to_string(),
        polyline_xz: vec![[-250.0, -565.0], [-250.0, -540.0]],
        mode: BoundaryMode::RetainingWall,
        top_profile: CliffProfileSpec::default(),
        toe_profile: CliffProfileSpec::default(),
        material: "retaining_masonry".to_string(),
    });
    let sol_walled = solve_parcels(&plan_walled, &StepField, &roads);
    let west_w = sol_walled.parcels.iter().find(|p| p.parcel_id == "step_west").unwrap();
    let east_w = sol_walled.parcels.iter().find(|p| p.parcel_id == "step_east").unwrap();
    let walled_step = (q_to_meters(east_w.elevation_q) - q_to_meters(west_w.elevation_q)).abs();
    assert!(
        walled_step >= 7.0,
        "with explicit RetainingWall, intentional ~8 m step should be preserved, got {:.2} m",
        walled_step
    );
}

#[test]
fn breaks_monolithic_parking_lot_slab_into_micro_terraces() {
    let field = HillsideMacroFieldFixture {
        base_elevation_m: 12.0,
        north_slope: 0.22,
        cliff_z: -440.0,
        cliff_drop_m: 0.0,
    };

    let mut plan = sample_hydromill_pilot_site_plan();
    plan.parcels.clear();
    plan.building_bindings.clear();
    plan.view_corridors.clear();

    // Giant 84 m x 64 m = 5,376 m^2 monolithic parking-lot slab on a rising hillside!
    let giant_slab = ParcelSpec {
        id: "legacy_flat_parking_slab".to_string(),
        polygon_xz: rect_poly(-290.0, -604.0, -206.0, -540.0),
        tier: 2,
        height_range_m: [32.0, 80.0],
        frontage_edge: 2,
        foundation_rule: FoundationRuleSpec::default(),
        locked_elevation_m: None,
        setback_m: 0.5,
        min_side_gap_m: 1.5,
        block_id: Some("mega_slab_block".to_string()),
    };
    assert!(polygon_signed_area_xz(&giant_slab.polygon_xz).abs() > 5_000.0);

    // Direct helper check on rotated quad as well.
    let sub_direct = subdivide_block_into_parcels(&giant_slab, 12.0, 1.5);
    assert!(sub_direct.len() >= 18);
    for lot in &sub_direct {
        let area = polygon_signed_area_xz(&lot.polygon_xz).abs();
        assert!(area <= MAX_CONTIGUOUS_FLAT_PAD_M2, "subdivided lot area {area:.1} > 800 m^2");
    }

    plan.parcels.push(giant_slab);
    let roads = StreetGraph::default();
    let sol = solve_parcels(&plan, &field, &roads);
    let metrics = compute_parcel_metrics(&plan, &field, &roads, &sol);

    assert!(sol.parcels.len() >= 18, "giant slab must be broken into micro-terraced lots");
    assert!(
        metrics.max_contiguous_non_protected_flat_pad_m2 <= MAX_CONTIGUOUS_FLAT_PAD_M2,
        "post-subdivision max flat pad {:.1} m^2 exceeds 800 m^2",
        metrics.max_contiguous_non_protected_flat_pad_m2
    );
    assert!(
        metrics.distinct_elevation_tiers >= 4,
        "micro-terraced slab must step across multiple hillside elevation tiers, got {}",
        metrics.distinct_elevation_tiers
    );
    let med_gap = metrics.median_side_gap_m.expect("side gap across subdivided lots");
    assert!(
        (TARGET_MEDIAN_SIDE_GAP_MIN_M..=TARGET_MEDIAN_SIDE_GAP_MAX_M).contains(&med_gap),
        "subdivided median side gap {:.2} m outside 0.75..=2.5 m",
        med_gap
    );
}

#[test]
fn split_grading_masks_preserve_hillside_and_cliffs() {
    let (plan, field, roads) = build_multi_tier_hydromill_pilot();
    let sol = solve_parcels(&plan, &field, &roads);

    // 1. Inside a solved parcel -> localized ParcelCutFill, blend_weight = 1.0.
    let target_parcel = sol
        .parcels
        .iter()
        .find(|p| p.parcel_id == "mill_r04_lot_00")
        .unwrap();
    let inside_sample = sample_parcel_grading(-262.0, -475.0, &sol);
    assert_eq!(inside_sample.kind, GradingMaskKind::ParcelCutFill);
    assert_eq!(inside_sample.blend_weight, 1.0);
    assert_eq!(inside_sample.target_elevation_q, Some(target_parcel.elevation_q));
    assert_eq!(inside_sample.parcel_id.as_deref(), Some("mill_r04_lot_00"));

    // 2. Narrow retaining-wall collar (`0.8 m` outside east edge of parcel) -> RetainingWall.
    let collar_sample = sample_parcel_grading(-255.7, -475.0, &sol);
    assert_eq!(collar_sample.kind, GradingMaskKind::RetainingWall);
    assert_eq!(collar_sample.boundary_mode, BoundaryMode::RetainingWall);
    assert!(collar_sample.blend_weight > 0.0 && collar_sample.blend_weight < 1.0);

    // 3. Open hillside `10 m` and `80 m` outside all parcels -> UnmodifiedTerrain, weight = 0.0!
    for &(hx, hz) in &[(-220.0, -475.0), (-410.0, -520.0)] {
        let p_mask = sample_parcel_grading(hx, hz, &sol);
        assert_eq!(p_mask.kind, GradingMaskKind::UnmodifiedTerrain);
        assert_eq!(p_mask.blend_weight, 0.0);
        assert_eq!(p_mask.target_elevation_q, None);

        let split = sample_split_grading_mask(hx, None, hz, &plan, &field, &sol);
        assert_eq!(split.kind, GradingMaskKind::UnmodifiedTerrain);
        assert_eq!(split.blend_weight, 0.0);
        assert_eq!(split.graded_elevation_q, split.natural_elevation_q);
    }

    // 4. South coastal cliff (`CliffEdgeSpec` NaturalCliff at z = -425, x = -390) -> NaturalCliff!
    let cliff_split = sample_split_grading_mask(-390.0, None, -426.0, &plan, &field, &sol);
    assert_eq!(cliff_split.kind, GradingMaskKind::NaturalCliff);
    assert_eq!(cliff_split.boundary_mode, BoundaryMode::NaturalCliff);
    assert_eq!(cliff_split.blend_weight, 0.0);
    assert_eq!(cliff_split.graded_elevation_q, cliff_split.natural_elevation_q);
    assert_eq!(cliff_split.cliff_edge_id.as_deref(), Some("south_coast_cliff_west"));

    // 5. Protected volume (`hydro_main_flume`) -> ProtectedVolume, weight = 0.0!
    let pv_split = sample_split_grading_mask(-327.0, Some(34.0), -520.0, &plan, &field, &sol);
    assert_eq!(pv_split.kind, GradingMaskKind::ProtectedVolume);
    assert_eq!(pv_split.blend_weight, 0.0);
    assert_eq!(pv_split.protected_volume_id.as_deref(), Some("hydro_main_flume"));
}

#[test]
fn city_grading_v04_legacy_preserved_and_v05_adapter_works() {
    // Dual-version routing contract (Section 7.2).
    assert_eq!(select_grading_version(0), GradingVersion::V04Legacy);
    assert_eq!(select_grading_version(4), GradingVersion::V04Legacy);
    assert_eq!(select_grading_version(5), GradingVersion::V05Relief);

    // 100% v0.4 legacy grading path preserved.
    let v04_terrain = TerrainField::default();
    let v04_bands = grade(&pilot_city_grading_plan(), &v04_terrain)
        .expect("legacy v0.4 pilot grading must stay 100% green");
    assert_eq!(v04_bands.terraces.len(), 6);
    let spans = v04_bands.sample_spans(&v04_terrain, 220_000, 750_000);
    assert_eq!(spans.len(), 2);
    assert_eq!(spans[0].kind, SpanKind::Terrace);
    assert_eq!(spans[1].kind, SpanKind::UpperPass);

    // v0.5 adapter entry points.
    let (plan, field, roads) = build_multi_tier_hydromill_pilot();
    let sol = grade_v05_parcels(&plan, &field, &roads).expect("v0.5 validated grading passes");
    let (sol2, metrics) =
        grade_v05_parcels_with_metrics(&plan, &field, &roads, &ParcelSolverConfig::default())
            .expect("v0.5 grading with metrics passes");
    assert_eq!(sol, sol2);
    assert!(metrics.distinct_elevation_tiers >= 7);
    assert_eq!(metrics.protected_volume_intrusions, 0);

    let (pad_y_q, pad_kind) =
        sample_v05_graded_ground_q(-262.0, None, -475.0, &plan, &field, &sol).unwrap();
    assert_eq!(pad_kind, GradingMaskKind::ParcelCutFill);
    assert_eq!(pad_y_q.0.rem_euclid(PARCEL_QUANT_STEP_Q.0), 0);

    let (_, cliff_kind) =
        sample_v05_graded_ground_q(-390.0, None, -426.0, &plan, &field, &sol).unwrap();
    assert_eq!(cliff_kind, GradingMaskKind::NaturalCliff);

    // Rejects non-finite coordinates cleanly.
    assert!(sample_v05_graded_ground_q(f64::NAN, None, -426.0, &plan, &field, &sol).is_err());
}
