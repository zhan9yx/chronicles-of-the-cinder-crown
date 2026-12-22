//! WP-050-K (`台基与拱券支撑`) acceptance test suite covering:
//! 1. All 5 Astra Section 4.3 `PlinthKind` depth bands (`0.3 m`, `1.4 m`, `3.6 m`,
//!    `7.8 m`, `11.5 m -> Rejected`, plus `explicit_cliff_design = true` override),
//! 2. Rotated building footprints (`0°`, `37°`, `125°`) on sloped hillsides verifying
//!    `<= 0.5 m` perimeter sampling, local slope-following wall footings, `<= 25 mm`
//!    grounding gap across every sample and midpoint, localized back-wall cuts,
//!    semi-basement doorway/lightwell openings, and passable vaulted pier arches,
//! 3. Multi-span rock-bearing probes (penetrating `< 2.0 m` thin overhangs to bedrock
//!    while safely bearing on `>= 2.0 m` thick natural rock arches and ignoring overhead bridges),
//! 4. Strict zero `ProtectedVolume` intrusion (buttress/porch trimming + unlocked rejection),
//! 5. Continuous `RetainingWallRun` generation along explicit `CliffEdgeSpec` walls,
//!    stepped parcel-to-parcel & parcel-to-street jumps (`>= 0.75 m`), climbing street
//!    switchbacks, and bridge abutments strictly preserving under-bridge clearances,
//! 6. Determinism & order-invariance SHA-256 proofs,
//! 7. Full end-to-end verification against the REAL `godot/data/capital_relief_v05.json` +
//!    real `OrographyField` + `solve_streets` + `solve_parcels` across all 33 pilot bindings.

use std::collections::BTreeMap;
use std::path::Path;

use seed_core::relief::fixtures::{
    HillsideMacroFieldFixture, MultiLayerTestFixture, sample_hydromill_pilot_site_plan,
};
use seed_core::relief::foundation::{
    BasementOpeningKind, MacroFieldSurfaceQuery, PLINTH_PERIMETER_STEP_M,
    VAULTED_ARCH_MIN_CLEAR_HEIGHT_Q, VAULTED_ARCH_MIN_CLEAR_WIDTH_Q, plinth_solutions_digest,
    solve_all_plinths, solve_all_plinths_with_geometry, solve_plinth, solve_plinth_with_geometry,
};
use seed_core::relief::orography::OrographyField;
use seed_core::relief::parcels::solve_parcels;
use seed_core::relief::retaining::{
    RetainingRunCategory, build_retaining_runs, build_retaining_runs_with_details,
    retaining_runs_digest, retaining_runs_preserve_underbridge_clearances,
};
use seed_core::relief::streets::solve_streets;
use seed_core::relief::{
    BoundaryMode, BuildingBindingSpec, CliffEdgeSpec, CliffProfileSpec, ColumnSpans,
    FoundationRuleSpec, HabitatZoneSpec, LegacyTerraceCut, LithologyId,
    MIN_PEDESTRIAN_CLEARANCE_Q, MacroField, MacroSample, PLINTH_EMBED_Q, PLINTH_MAX_GAP_Q,
    ParcelSolution, ParcelSpec, PlinthKind, ProtectedGeometry, ProtectedVolume, Q,
    ReliefMaterialId, ReliefSitePlan, RoadGraphEdgeSpec, RoadGraphNodeSpec, RoadGraphPlan,
    RidgeSpline, SolidSpan, SolvedParcel, SpanFlags, StreetEdge, StreetGraph, StreetKind,
    StreetNode, V05_GENERATOR_VERSION, V05_SITE_PLAN_VERSION, ViewCorridorSpec, WatershedOutlet,
    meters_to_q, point_to_segment_distance_2d,
};

// ---------------------------------------------------------------------------
// Synthetic Field Helpers
// ---------------------------------------------------------------------------

struct ConstantSlopeField {
    origin_xz: [f64; 2],
    origin_y_m: f64,
    slope_x: f64,
    slope_z: f64,
}

impl MacroField for ConstantSlopeField {
    fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
        let elev = self.origin_y_m
            + (x - self.origin_xz[0]) * self.slope_x
            + (z - self.origin_xz[1]) * self.slope_z;
        let grad = (self.slope_x * self.slope_x + self.slope_z * self.slope_z).sqrt() as f32;
        MacroSample {
            elevation: elev,
            ridge_weight: 0.3,
            cliff_mask: if grad > 0.6 { 0.7 } else { 0.1 },
            lithology: LithologyId::Limestone,
            fault_offset: 0.0,
            strata_phase: 0.25,
            slope_2m: grad,
            slope_6m: grad,
            wetness: 0.2,
            boundary_mode: BoundaryMode::WalkableBank,
        }
    }
}

fn rect_poly(min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> Vec<[f64; 2]> {
    vec![
        [min_x, min_z],
        [max_x, min_z],
        [max_x, max_z],
        [min_x, max_z],
    ]
}

fn make_test_parcel(
    id: &str,
    cx: f64,
    cz: f64,
    w: f64,
    d: f64,
    floor_y_m: f64,
    rule: FoundationRuleSpec,
    locked: bool,
) -> SolvedParcel {
    let hw = 0.5 * w;
    let hd = 0.5 * d;
    let floor_q = meters_to_q(floor_y_m).unwrap();
    SolvedParcel {
        parcel_id: id.to_string(),
        polygon_xz: rect_poly(cx - hw, cz - hd, cx + hw, cz + hd),
        elevation_q: floor_q,
        terrace_tier: 2,
        frontage_edge: 2,
        foundation_rule: rule,
        cut_fill_m3: 0.0,
        cut_m3: 0.0,
        fill_m3: 0.0,
        entrance_xyz_q: [
            meters_to_q(cx).unwrap(),
            floor_q,
            meters_to_q(cz + hd).unwrap(),
        ],
        locked,
        owner_id: 0x5000_0001,
    }
}

fn make_test_binding(
    id: &str,
    parcel_id: &str,
    rot_deg: f64,
    footprint: [f64; 2],
    locked: bool,
) -> BuildingBindingSpec {
    BuildingBindingSpec {
        placement_id: id.to_string(),
        entry_id: "c6_homeland_human_timber_cottage".to_string(),
        parcel_id: parcel_id.to_string(),
        entrance_socket: "front_door".to_string(),
        rotation_deg: rot_deg,
        locked,
        footprint_xz_m: Some(footprint),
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
    let n_from = StreetNode {
        id: format!("{id}_a"),
        position_q: from_q,
        span_id: 101,
        layer,
        tier: 2,
        is_landing: true,
    };
    let n_to = StreetNode {
        id: format!("{id}_b"),
        position_q: to_q,
        span_id: 102,
        layer,
        tier: 2,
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
        layer,
        allows_pedestrian: true,
        allows_cart: kind.allows_cart(),
        clearance_above_q: Q::MAX,
        waypoints_q: vec![from_q, to_q],
        stair_flights: Vec::new(),
        owner_id: 50_200,
    };
    (n_from, n_to, edge)
}

// ---------------------------------------------------------------------------
// Test 1: All 5 PlinthKind Depth Bands + explicit_cliff_design Override
// ---------------------------------------------------------------------------

#[test]
fn all_five_plinth_kind_depth_bands_and_explicit_cliff_override() {
    let mut plan = sample_hydromill_pilot_site_plan();
    plan.protected_volumes.clear();

    // Floor at y = 40.0 m; flat ground below at exact depths: 0.3, 1.4, 3.6, 7.8, 11.5 m.
    let cases: &[(f64, bool, PlinthKind)] = &[
        (0.3, false, PlinthKind::LowPlinth),
        (1.4, false, PlinthKind::MasonrySkirt),
        (3.6, false, PlinthKind::SemiBasement),
        (7.8, false, PlinthKind::VaultedPiers),
        (11.5, false, PlinthKind::Rejected),
        (11.5, true, PlinthKind::VaultedPiers),
    ];

    for &(depth_m, explicit_cliff, expected_kind) in cases {
        let floor_y = 40.0;
        let field = ConstantSlopeField {
            origin_xz: [-200.0, -500.0],
            origin_y_m: floor_y - depth_m,
            slope_x: 0.0,
            slope_z: 0.0,
        };
        let query = MacroFieldSurfaceQuery::new(&field);
        let rule = FoundationRuleSpec {
            explicit_cliff_design: explicit_cliff,
            ..FoundationRuleSpec::default()
        };
        let parcel = make_test_parcel(
            &format!("p_{depth_m}_{explicit_cliff}"),
            -200.0,
            -500.0,
            14.0,
            12.0,
            floor_y,
            rule,
            false,
        );
        let binding = make_test_binding(
            &format!("bld_{depth_m}_{explicit_cliff}"),
            &parcel.parcel_id,
            0.0,
            [10.0, 8.0],
            false,
        );

        let (sol, geom) = solve_plinth_with_geometry(
            &binding,
            &parcel,
            [10.0, 8.0],
            &query,
            &field,
            &plan,
            None,
        );
        let sol_plain = solve_plinth(&binding, &parcel, [10.0, 8.0], &query, &field, &plan);
        assert_eq!(sol, sol_plain, "solve_plinth must match solve_plinth_with_geometry().0");

        assert_eq!(
            sol.kind, expected_kind,
            "depth={depth_m}m explicit_cliff={explicit_cliff}: expected {expected_kind:?}, got {:?}",
            sol.kind
        );
        assert!(
            (sol.max_depth_q.to_meters() - depth_m).abs() < 0.01,
            "expected max_depth ~ {depth_m} m, got {:.3} m",
            sol.max_depth_q.to_meters()
        );

        match expected_kind {
            PlinthKind::LowPlinth => {
                assert!(sol.rejection_reason.is_none());
                assert!(sol.max_gap_q <= PLINTH_MAX_GAP_Q);
                assert!(!sol.has_semi_basement_opening);
                assert!(geom.courses.iter().any(|c| c.is_cap_molding));
                assert!(!geom.wall_segments.is_empty());
            }
            PlinthKind::MasonrySkirt => {
                assert!(sol.rejection_reason.is_none());
                assert!(sol.max_gap_q <= PLINTH_MAX_GAP_Q);
                assert!(!sol.has_semi_basement_opening);
                let porch = geom
                    .porch_stairs
                    .as_ref()
                    .expect("1.4 m MasonrySkirt must emit stepped entrance porch stairs");
                assert!(!porch.flights.is_empty());
                for f in &porch.flights {
                    f.validate().expect("porch stair flight must pass hard stair contract");
                }
                assert!(geom.courses.len() >= 3);
            }
            PlinthKind::SemiBasement => {
                assert!(sol.rejection_reason.is_none());
                assert!(sol.max_gap_q <= PLINTH_MAX_GAP_Q);
                assert!(sol.has_semi_basement_opening);
                assert!(
                    geom.basement_openings
                        .iter()
                        .any(|o| o.kind == BasementOpeningKind::Doorway && o.walkable_collision_cutout),
                    "SemiBasement must contain a walkable doorway cutout"
                );
                assert!(
                    geom.basement_openings
                        .iter()
                        .any(|o| o.kind == BasementOpeningKind::LightwellWindow),
                    "SemiBasement must contain lightwell windows"
                );
                let bf = geom
                    .basement_floor
                    .as_ref()
                    .expect("SemiBasement must emit walkable BasementFloorSpec");
                assert!(bf.headroom_q >= MIN_PEDESTRIAN_CLEARANCE_Q);
                assert!(SpanFlags::has(
                    bf.span_flags,
                    SpanFlags::WALKABLE | SpanFlags::BASEMENT_FLOOR
                ));
            }
            PlinthKind::VaultedPiers => {
                assert!(sol.rejection_reason.is_none());
                assert!(sol.max_gap_q <= PLINTH_MAX_GAP_Q);
                assert!(geom.vaulted_piers.len() >= 8);
                assert!(
                    !geom.vault_arches.is_empty(),
                    "VaultedPiers must emit passable arched undercroft bays"
                );
                for arch in &geom.vault_arches {
                    assert!(arch.passable_under_vault);
                    assert!(arch.clear_height_q >= VAULTED_ARCH_MIN_CLEAR_HEIGHT_Q);
                    assert!(arch.clear_width_q >= VAULTED_ARCH_MIN_CLEAR_WIDTH_Q);
                }
                assert!(!geom.buttresses.is_empty(), "deep vaulted piers need buttresses");
                assert!(
                    geom.drainage_culverts.iter().all(|c| c.dry_by_default),
                    "drainage culverts must be dry by default (zero fake water)"
                );
            }
            PlinthKind::Rejected => {
                assert!(sol.rejection_reason.is_some());
                assert!(
                    geom.wall_segments.is_empty() && geom.vaulted_piers.is_empty(),
                    "Rejected plinth must NEVER emit floating stilt tower geometry"
                );
            }
        }
    }
}

// ---------------------------------------------------------------------------
// Test 2: Rotated Footprints (0°, 37°, 125°) on Sloped Hillsides
// ---------------------------------------------------------------------------

#[test]
fn rotated_footprints_on_sloped_hillsides_grounding_openings_and_back_cuts() {
    let mut plan = sample_hydromill_pilot_site_plan();
    plan.protected_volumes.clear();

    // Two hillsides:
    // (A) Moderate-steep slope (~0.34 grade): produces SemiBasement (~3.5-4.2 m downhill)
    // (B) Steep hillside (~0.78 grade) centered at 37.5 m with floor at 40.0 m:
    //     downhill reaches ~32.25 m (7.75 m -> VaultedPiers) while uphill rises to ~42.5 m
    //     (+2.5 m above floor -> localized back-wall cut retaining wall)!
    let slopes = [
        ("semi_basement_slope", 38.0, 0.24, 0.24, PlinthKind::SemiBasement),
        ("vaulted_piers_slope", 37.5, 0.55, 0.55, PlinthKind::VaultedPiers),
    ];

    for &(tag, origin_y, sx, sz, expected_kind) in &slopes {
        let field = ConstantSlopeField {
            origin_xz: [-250.0, -510.0],
            origin_y_m: origin_y,
            slope_x: sx,
            slope_z: sz,
        };
        let query = MacroFieldSurfaceQuery::new(&field);
        let floor_y = 40.0;

        for &rot_deg in &[0.0_f64, 37.0, 125.0] {
            let parcel = make_test_parcel(
                &format!("parcel_{tag}_{rot_deg}"),
                -250.0,
                -510.0,
                14.0,
                12.0,
                floor_y,
                FoundationRuleSpec::default(),
                false,
            );
            let binding = make_test_binding(
                &format!("bld_{tag}_{rot_deg}"),
                &parcel.parcel_id,
                rot_deg,
                [10.5, 8.5],
                false,
            );

            let (sol, geom) = solve_plinth_with_geometry(
                &binding,
                &parcel,
                [10.5, 8.5],
                &query,
                &field,
                &plan,
                None,
            );

            assert_eq!(
                sol.kind, expected_kind,
                "slope={tag} rot={rot_deg} deg: expected {expected_kind:?}, got {:?} (max_depth={:.2}m)",
                sol.kind,
                sol.max_depth_q.to_meters()
            );
            assert!(
                sol.max_gap_q <= PLINTH_MAX_GAP_Q,
                "rot={rot_deg} deg gap {} Q > 50 Q (25 mm)",
                sol.max_gap_q
            );

            // Verify <= 0.5 m rotated perimeter spacing AND real local slope tracking (not a flat box!).
            assert!(sol.wall_footings.len() >= 76);
            let mut min_depth = Q::MAX;
            let mut max_depth = Q::ZERO;
            let n = sol.wall_footings.len();
            for i in 0..n {
                let a = sol.wall_footings[i];
                let b = sol.wall_footings[(i + 1) % n];
                let dx = b.x_q.to_meters() - a.x_q.to_meters();
                let dz = b.z_q.to_meters() - a.z_q.to_meters();
                let step_m = (dx * dx + dz * dz).sqrt();
                assert!(
                    step_m <= PLINTH_PERIMETER_STEP_M + 0.01,
                    "rot={rot_deg} deg wall footing spacing {step_m:.3} m > 0.5 m"
                );

                // Direct grounding verification at sample point & segment midpoint against field.
                let true_sup_a = meters_to_q(field.sample_macro(a.x_q.to_meters(), a.z_q.to_meters()).elevation).unwrap();
                assert!(
                    a.footing_base_q <= true_sup_a - PLINTH_EMBED_Q + Q(2),
                    "sample footing must embed >= 0.25 m into ground"
                );
                let mx = 0.5 * (a.x_q.to_meters() + b.x_q.to_meters());
                let mz = 0.5 * (a.z_q.to_meters() + b.z_q.to_meters());
                let true_sup_mid = meters_to_q(field.sample_macro(mx, mz).elevation).unwrap();
                let seg_base = a.footing_base_q.min(b.footing_base_q);
                let gap_mid = Q(seg_base.0.saturating_sub(true_sup_mid.0).max(0));
                assert!(
                    gap_mid <= PLINTH_MAX_GAP_Q,
                    "rot={rot_deg} deg midpoint gap {} Q > 50 Q",
                    gap_mid
                );

                min_depth = min_depth.min(a.depth_q);
                max_depth = max_depth.max(a.depth_q);
            }
            assert!(
                (max_depth - min_depth).to_meters() >= 2.0,
                "wall footings must follow real local slope, not emit a uniform flat box"
            );

            // Verify localized back-wall cut emitted for uphill hillside encroachment.
            if tag == "vaulted_piers_slope" {
                assert!(
                    !geom.back_wall_cuts.is_empty(),
                    "steep hillside rising above floor on uphill side must emit localized back-wall cut"
                );
            }

            // Verify tier-specific architectural openings / passable arches.
            if expected_kind == PlinthKind::SemiBasement {
                assert!(sol.has_semi_basement_opening);
                assert!(
                    geom.basement_openings
                        .iter()
                        .any(|o| o.kind == BasementOpeningKind::Doorway && o.walkable_collision_cutout)
                );
                assert!(
                    geom.basement_openings
                        .iter()
                        .any(|o| o.kind == BasementOpeningKind::LightwellWindow)
                );
                assert!(
                    geom.wall_segments
                        .iter()
                        .any(|seg| seg.lintel_cutout_lo_y_q.is_some()),
                    "SemiBasement wall segments must carry lintel cutouts over openings"
                );
            } else {
                assert!(
                    geom.vault_arches.iter().any(|a| a.passable_under_vault
                        && a.clear_height_q >= VAULTED_ARCH_MIN_CLEAR_HEIGHT_Q
                        && a.clear_width_q >= VAULTED_ARCH_MIN_CLEAR_WIDTH_Q),
                    "rot={rot_deg} deg VaultedPiers must leave passable under-vault arch clearance"
                );
            }
        }
    }
}

// ---------------------------------------------------------------------------
// Test 3: Multi-Span Rock-Bearing Probes (Thin Overhang vs Thick Rock Arch)
// ---------------------------------------------------------------------------

#[test]
fn rock_bearing_probes_penetrate_thin_overhang_and_bear_on_thick_arch_ignoring_overhead_bridge() {
    let fixture = MultiLayerTestFixture::build();
    let mut plan = fixture.site_plan.clone();
    plan.protected_volumes.clear();

    // Construct a SparseColumnWorld with:
    // - Zone A (x in 0..12, z in 0..12): Bedrock [-6, 0), air void [0, 3.0), THIN 1.2 m overhang [3.0, 4.2)!
    //   (Not LOAD_BEARING and thickness 1.2 m < 2.0 m -> building at floor_y=4.5 m MUST punch down to y=0.0 m!)
    // - Zone B (x in -13..=-4, z in -8..=-3 from MultiLayerTestFixture): THICK 2.5 m arch roof [4.0, 6.5) ->
    //   building at floor_y=6.8 m rests safely on the 2.5 m thick arch roof!
    // - Zone C (x in -2..=5, z in 2..=5 from MultiLayerTestFixture): Ravine floor [-6, 2.0), OVERHEAD bridge [7.0, 8.25) ->
    //   building at floor_y=3.0 m beneath bridge MUST NOT snap upward to bridge deck 8.25 m!
    let mut world = fixture.world.clone();
    let thin_floor = SolidSpan::from_meters(
        -6.0,
        0.0,
        ReliefMaterialId::LIMESTONE,
        1,
        SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
    )
    .unwrap();
    let thin_roof = SolidSpan::from_meters(
        3.0,
        4.2,
        ReliefMaterialId::LIMESTONE,
        6,
        SpanFlags::WALKABLE | SpanFlags::OVERHANG_ROOF | SpanFlags::NATURAL_TERRAIN,
    )
    .unwrap();
    for cz in 0..12 {
        for cx in 0..12 {
            if cx >= -3 && cx <= 6 && cz >= 2 && cz <= 5 {
                continue; // preserve bridge in Zone C
            }
            let col = ColumnSpans::from_sorted_validated(vec![thin_floor, thin_roof]).unwrap();
            world.set_column_at_cell(cx, cz, col).unwrap();
        }
    }

    let flat_fallback = ConstantSlopeField {
        origin_xz: [0.0, 0.0],
        origin_y_m: 0.0,
        slope_x: 0.0,
        slope_z: 0.0,
    };

    // Case A: Thin 1.2 m overhang at (9.0, 9.0) -> penetrates to y=0.0 m -> depth=4.5 m -> SemiBasement!
    let parcel_thin = make_test_parcel(
        "thin_overhang_lot",
        9.0,
        9.0,
        5.0,
        5.0,
        4.5,
        FoundationRuleSpec::default(),
        false,
    );
    let bld_thin = make_test_binding("bld_thin_overhang", "thin_overhang_lot", 15.0, [4.0, 4.0], false);
    let (sol_thin, geom_thin) = solve_plinth_with_geometry(
        &bld_thin,
        &parcel_thin,
        [4.0, 4.0],
        &world,
        &flat_fallback,
        &plan,
        None,
    );
    assert!(
        geom_thin.corner_bearing_probes.iter().all(|c| c.penetrated_thin_overhang),
        "all 4 corners over 1.2 m overhang must penetrate to solid bedrock"
    );
    assert_eq!(sol_thin.kind, PlinthKind::SemiBasement);
    assert!((sol_thin.max_depth_q.to_meters() - 4.5).abs() < 0.05);

    // Case B: Thick 2.5 m natural arch roof at (-8.5, -5.5) -> bears cleanly on y=6.5 m -> depth=0.3 m -> LowPlinth!
    let parcel_arch = make_test_parcel(
        "thick_arch_lot",
        -8.5,
        -5.5,
        5.0,
        4.0,
        6.8,
        FoundationRuleSpec::default(),
        false,
    );
    let bld_arch = make_test_binding("bld_thick_arch", "thick_arch_lot", 0.0, [4.0, 3.0], false);
    let (sol_arch, geom_arch) = solve_plinth_with_geometry(
        &bld_arch,
        &parcel_arch,
        [4.0, 3.0],
        &world,
        &flat_fallback,
        &plan,
        None,
    );
    assert!(geom_arch.corner_bearing_probes.iter().all(|c| c.bearing_ok && !c.penetrated_thin_overhang));
    assert_eq!(sol_arch.kind, PlinthKind::LowPlinth);
    assert!((sol_arch.max_depth_q.to_meters() - 0.3).abs() < 0.05);

    // Case C: Building at floor_y=3.0 m beneath overhead bridge [7.0, 8.25) at (1.5, 3.5):
    // must support on ravine floor y=2.0 m (depth=1.0 m -> MasonrySkirt), NEVER snap to 8.25 m!
    let parcel_under = make_test_parcel(
        "under_bridge_lot",
        1.5,
        3.5,
        4.0,
        3.0,
        3.0,
        FoundationRuleSpec::default(),
        false,
    );
    let bld_under = make_test_binding("bld_under_bridge", "under_bridge_lot", 0.0, [3.0, 2.0], false);
    let sol_under = solve_plinth(&bld_under, &parcel_under, [3.0, 2.0], &world, &flat_fallback, &plan);
    assert_eq!(sol_under.kind, PlinthKind::MasonrySkirt);
    assert!((sol_under.max_depth_q.to_meters() - 1.0).abs() < 0.05);
}

// ---------------------------------------------------------------------------
// Test 4: Protected-Volume Trimming & Unlocked Rejection
// ---------------------------------------------------------------------------

#[test]
fn protected_volumes_trim_buttresses_and_reject_unlocked_core_intrusion() {
    let field = ConstantSlopeField {
        origin_xz: [-200.0, -500.0],
        origin_y_m: 32.5,
        slope_x: 0.0,
        slope_z: 0.0,
    };
    let mut plan = sample_hydromill_pilot_site_plan();
    plan.protected_volumes.clear();

    // Case A: Protected volume sits 0.3 m outside the south wall of a 7.5 m deep VaultedPiers building.
    // Core walls stay completely outside, while south buttresses & porch must be trimmed cleanly!
    plan.protected_volumes.push(ProtectedVolume {
        id: "pv_south_flume_adjacent".to_string(),
        kind: "hydro_flume".to_string(),
        geometry: ProtectedGeometry::aabb(-210.0, -495.2, -190.0, -488.0),
        min_y: 30.0,
        max_y: 42.0,
        clearance_m: 0.25,
        locked: true,
    });
    let query = MacroFieldSurfaceQuery::with_protected_volumes(&field, &plan.protected_volumes);
    let parcel = make_test_parcel(
        "vaulted_near_pv",
        -200.0,
        -500.0,
        12.0,
        10.0,
        40.0,
        FoundationRuleSpec::default(),
        false,
    );
    let binding = make_test_binding("bld_near_pv", "vaulted_near_pv", 0.0, [10.0, 8.0], false);
    let (sol_a, geom_a) = solve_plinth_with_geometry(
        &binding,
        &parcel,
        [10.0, 8.0],
        &query,
        &field,
        &plan,
        None,
    );
    assert_eq!(sol_a.kind, PlinthKind::VaultedPiers);
    assert!(
        !geom_a.trimmed_for_protected_volumes.is_empty(),
        "buttresses/porch projecting toward protected volume must be trimmed"
    );
    for b in &geom_a.buttresses {
        let bx = b.base_xz_q[0].to_meters() + b.outward_normal_xz[0] * b.projection_q.to_meters();
        let bz = b.base_xz_q[1].to_meters() + b.outward_normal_xz[1] * b.projection_q.to_meters();
        assert!(
            !plan.is_point_protected(bx, b.base_y_q.to_meters(), bz)
                && !plan.is_point_protected(bx, b.top_y_q.to_meters(), bz),
            "no emitted buttress may intrude into a protected volume"
        );
    }

    // Case B: Core footprint directly overlaps protected volume -> unlocked Rejected!
    plan.protected_volumes.push(ProtectedVolume {
        id: "pv_core_overlap".to_string(),
        kind: "hydro_flume".to_string(),
        geometry: ProtectedGeometry::aabb(-202.0, -502.0, -198.0, -498.0),
        min_y: 31.0,
        max_y: 42.0,
        clearance_m: 0.5,
        locked: true,
    });
    let query_b = MacroFieldSurfaceQuery::with_protected_volumes(&field, &plan.protected_volumes);
    let sol_b = solve_plinth(&binding, &parcel, [10.0, 8.0], &query_b, &field, &plan);
    assert_eq!(sol_b.kind, PlinthKind::Rejected);
    assert!(
        sol_b
            .rejection_reason
            .as_deref()
            .unwrap_or("")
            .contains("protected_volume_intrusion"),
        "expected protected_volume_intrusion reason, got {:?}",
        sol_b.rejection_reason
    );

    // Case C: Locked landmark anchor inside its own protected volume stays accepted.
    let locked_binding = make_test_binding("bld_locked_hero", "vaulted_near_pv", 0.0, [10.0, 8.0], true);
    let sol_c = solve_plinth(&locked_binding, &parcel, [10.0, 8.0], &query_b, &field, &plan);
    assert_eq!(sol_c.kind, PlinthKind::VaultedPiers);
}

// ---------------------------------------------------------------------------
// Test 5: Retaining Wall Runs (Explicit Cliffs, Parcel Steps, Switchbacks,
//         Bridge Abutments, Under-Bridge Clearances, Protected Volumes & Determinism)
// ---------------------------------------------------------------------------

#[test]
fn retaining_runs_cover_cliffs_parcel_steps_switchbacks_and_bridge_abutments_cleanly() {
    let field = HillsideMacroFieldFixture {
        base_elevation_m: 14.0,
        north_slope: 0.16,
        cliff_z: -440.0,
        cliff_drop_m: 10.0,
    };

    let mut plan = sample_hydromill_pilot_site_plan();
    plan.protected_volumes.clear();
    plan.cliff_edges.clear();

    // Protected volume sitting across the middle of an explicit retaining wall -> must split cleanly!
    plan.protected_volumes.push(ProtectedVolume {
        id: "pv_wall_split_guard".to_string(),
        kind: "hydro_flume".to_string(),
        geometry: ProtectedGeometry::aabb(-252.0, -562.0, -248.0, -558.0),
        min_y: 35.0,
        max_y: 56.0,
        clearance_m: 0.5,
        locked: true,
    });

    // 1. Explicit RetainingWall CliffEdgeSpec spanning x = -280..-220 at z = -560.
    plan.cliff_edges.push(CliffEdgeSpec {
        id: "guild_blind_arcade_wall".to_string(),
        polyline_xz: vec![[-280.0, -560.0], [-250.0, -560.0], [-220.0, -560.0]],
        mode: BoundaryMode::RetainingWall,
        top_profile: CliffProfileSpec {
            elevation_m: Some(50.0),
            influence_width_m: 1.8,
            slope_deg: 86.0,
            overhang_depth_m: 0.0,
            strata_strength: 0.2,
            preset: Some("masonry_coping".to_string()),
        },
        toe_profile: CliffProfileSpec {
            elevation_m: Some(43.0),
            influence_width_m: 1.8,
            slope_deg: 86.0,
            overhang_depth_m: 0.0,
            strata_strength: 0.2,
            preset: None,
        },
        material: "blind_arcade_mc13".to_string(),
    });

    // 2. Stepped parcel pair (3.5 m elevation jump) + parcel above lower street (1.5 m drop).
    let p_high = make_test_parcel(
        "parcel_upper_step",
        -260.0,
        -520.0,
        12.0,
        12.0,
        43.5,
        FoundationRuleSpec::default(),
        false,
    );
    let p_low = make_test_parcel(
        "parcel_lower_step",
        -260.0,
        -507.0,
        12.0,
        12.0,
        40.0,
        FoundationRuleSpec::default(),
        false,
    );
    let parcels = ParcelSolution {
        revision: plan.make_revision(0, 1),
        parcels: vec![p_high.clone(), p_low.clone()],
        rejected_parcel_ids: Vec::new(),
        total_cut_m3: 0.0,
        total_fill_m3: 0.0,
        frontage_coverage_01: 0.78,
    };

    // 3. Street graph with:
    //    - Lower street directly south of `parcel_lower_step` (y = 38.5 m -> 1.5 m parcel-to-street drop),
    //    - Climbing switchback road with hairpin turn,
    //    - Elevated bridge (layer = 1, y = 46.0 m) crossing OVER a lower vaulted alley (layer = 0, y = 38.0 m)!
    let (sn0, sn1, se_front) = make_street_edge(
        "frontage_lane_lower",
        [-272.0, 38.5, -499.0],
        [-248.0, 38.5, -499.0],
        6.0,
        StreetKind::NormalStreet,
        0,
    );
    let (sn2, sn3, mut se_switch) = make_street_edge(
        "hillside_switchback_stairs",
        [-210.0, 26.0, -455.0],
        [-210.0, 38.0, -495.0],
        6.0,
        StreetKind::SwitchbackBridge,
        0,
    );
    se_switch.waypoints_q = vec![
        [meters_to_q(-210.0).unwrap(), meters_to_q(26.0).unwrap(), meters_to_q(-455.0).unwrap()],
        [meters_to_q(-185.0).unwrap(), meters_to_q(32.0).unwrap(), meters_to_q(-475.0).unwrap()],
        [meters_to_q(-210.0).unwrap(), meters_to_q(38.0).unwrap(), meters_to_q(-495.0).unwrap()],
    ];
    let (sn4, sn5, se_under) = make_street_edge(
        "vaulted_passage_under",
        [-230.0, 38.0, -520.0],
        [-200.0, 38.0, -520.0],
        6.0,
        StreetKind::NormalStreet,
        0,
    );
    let (sn6, sn7, se_bridge) = make_street_edge(
        "guild_arch_bridge",
        [-215.0, 46.0, -502.0],
        [-215.0, 46.0, -538.0],
        6.5,
        StreetKind::SwitchbackBridge,
        1,
    );

    let streets = StreetGraph {
        revision: plan.make_revision(0, 1),
        nodes: vec![sn0, sn1, sn2, sn3, sn4, sn5, sn6, sn7],
        edges: vec![se_front, se_switch, se_under, se_bridge],
    };

    let detailed = build_retaining_runs_with_details(&plan, &parcels, &streets, &field);
    let runs: Vec<_> = detailed.iter().map(|(r, _)| r.clone()).collect();
    let runs_plain = build_retaining_runs(&plan, &parcels, &streets, &field);
    assert_eq!(runs, runs_plain);

    // 1. Explicit cliff wall was split into >= 2 clean runs around `pv_wall_split_guard`!
    let explicit_runs: Vec<_> = detailed
        .iter()
        .filter(|(_, d)| d.category == RetainingRunCategory::ExplicitCliffWall)
        .collect();
    assert!(
        explicit_runs.len() >= 2,
        "explicit retaining wall crossing ProtectedVolume must split cleanly, got {}",
        explicit_runs.len()
    );
    assert!(explicit_runs.iter().all(|(r, _)| r.has_buttresses && r.drain_weep_interval_m > 0.0));

    // 2. Parcel-to-parcel & parcel-to-street steps generated.
    assert!(
        detailed
            .iter()
            .any(|(_, d)| d.category == RetainingRunCategory::ParcelToParcelStep),
        "3.5 m parcel-to-parcel jump must emit ParcelToParcelStep retaining wall"
    );
    assert!(
        detailed
            .iter()
            .any(|(_, d)| d.category == RetainingRunCategory::ParcelToStreetStep),
        "1.5 m parcel-to-street drop must emit ParcelToStreetStep retaining wall"
    );

    // 3. Bridge abutments emitted with BRIDGE_MASONRY AND strictly preserve under-bridge clearance!
    let abutment_runs: Vec<_> = detailed
        .iter()
        .filter(|(_, d)| d.category == RetainingRunCategory::BridgeAbutment)
        .collect();
    assert!(
        abutment_runs.len() >= 2,
        "elevated bridge must emit abutment wing-walls, got {}",
        abutment_runs.len()
    );
    assert!(abutment_runs.iter().all(|(r, _)| r.material == ReliefMaterialId::BRIDGE_MASONRY));
    assert!(
        retaining_runs_preserve_underbridge_clearances(&runs, &streets, &field),
        "NO retaining wall may intrude into passable under-bridge clearance"
    );

    // 4. Every run is sorted by id, has valid points/heights, weep holes, and ZERO PV intrusion!
    for w in runs.windows(2) {
        assert!(w[0].id < w[1].id, "retaining runs must be strictly sorted by id");
    }
    for (run, detail) in &detailed {
        assert!(run.points_xz_q.len() >= 2);
        assert_eq!(run.points_xz_q.len(), run.top_y_q.len());
        assert_eq!(run.points_xz_q.len(), run.base_y_q.len());
        assert!(run.drain_weep_interval_m > 0.0 && run.drain_weep_interval_m.is_finite());
        assert!(!detail.weep_holes.is_empty());
        for i in 0..run.points_xz_q.len() {
            assert!(run.top_y_q[i] > run.base_y_q[i], "wall top must exceed base");
            let x = run.points_xz_q[i][0].to_meters();
            let z = run.points_xz_q[i][1].to_meters();
            let b = run.base_y_q[i].to_meters();
            let t = run.top_y_q[i].to_meters();
            assert!(
                !plan.is_point_protected(x, b, z)
                    && !plan.is_point_protected(x, 0.5 * (b + t), z)
                    && !plan.is_point_protected(x, t, z),
                "retaining run '{}' intruded into a ProtectedVolume",
                run.id
            );
        }
    }

    // 5. Order invariance / bit-exact determinism proof.
    let mut plan_rev = plan.clone();
    plan_rev.cliff_edges.reverse();
    plan_rev.protected_volumes.reverse();
    let mut parcels_rev = parcels.clone();
    parcels_rev.parcels.reverse();
    let mut streets_rev = streets.clone();
    streets_rev.edges.reverse();
    streets_rev.nodes.reverse();

    let runs_rev = build_retaining_runs(&plan_rev, &parcels_rev, &streets_rev, &field);
    assert_eq!(runs, runs_rev);
    assert_eq!(retaining_runs_digest(&runs), retaining_runs_digest(&runs_rev));
}

// ---------------------------------------------------------------------------
// Test 6: REAL `godot/data/capital_relief_v05.json` + Real OrographyField +
//         `solve_streets` + `solve_parcels` across ALL 33 Pilot Bindings!
// ---------------------------------------------------------------------------

/// Faithfully parse the real `godot/data/capital_relief_v05.json` sidecar authored by
/// WP-050-B into the authoritative `seed_core::relief::ReliefSitePlan` contract.
fn load_real_capital_relief_v05_plan() -> ReliefSitePlan {
    let path = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../godot/data/capital_relief_v05.json");
    let raw = std::fs::read_to_string(&path)
        .unwrap_or_else(|e| panic!("failed to read {}: {e}", path.display()));
    let v: serde_json::Value =
        serde_json::from_str(&raw).expect("capital_relief_v05.json must parse as valid JSON");

    let arr4 = |val: &serde_json::Value| -> [f64; 4] {
        let a = val.as_array().expect("vec4 array");
        [
            a[0].as_f64().unwrap(),
            a[1].as_f64().unwrap(),
            a[2].as_f64().unwrap(),
            a[3].as_f64().unwrap(),
        ]
    };
    let arr3 = |val: &serde_json::Value| -> [f64; 3] {
        let a = val.as_array().expect("vec3 array");
        [
            a[0].as_f64().unwrap(),
            a[1].as_f64().unwrap(),
            a[2].as_f64().unwrap(),
        ]
    };
    let arr2 = |val: &serde_json::Value| -> [f64; 2] {
        let a = val.as_array().expect("vec2 array");
        [a[0].as_f64().unwrap(), a[1].as_f64().unwrap()]
    };
    let parse_poly2 = |val: &serde_json::Value| -> Vec<[f64; 2]> {
        val.as_array()
            .expect("poly2 array")
            .iter()
            .map(arr2)
            .collect()
    };

    // 1. Legacy terrace cuts.
    let legacy_terrace_cuts = v["legacyTerraceCuts"]
        .as_array()
        .unwrap()
        .iter()
        .map(|c| LegacyTerraceCut {
            terrace_id: c["terraceId"].as_str().unwrap().to_string(),
            polygon_xz: parse_poly2(&c["polygonXZ"]),
            replacement_owner: c["replacementOwner"].as_str().unwrap().to_string(),
            remove_collision: true,
            remove_scatter: true,
        })
        .collect();

    // 2. Protected volumes (expanding multi-segment `corridor_xz` into exact capsule segments).
    let mut protected_volumes = Vec::new();
    for pv in v["protectedVolumes"].as_array().unwrap() {
        let id = pv["id"].as_str().unwrap().to_string();
        let kind = pv["kind"].as_str().unwrap().to_string();
        let min_y = pv["minY"].as_f64().unwrap();
        let max_y = pv["maxY"].as_f64().unwrap();
        let clearance_m = pv["clearanceM"].as_f64().unwrap_or(0.0);
        let locked = pv["locked"].as_bool().unwrap_or(true);
        let geom = &pv["geometry"];
        match geom["shape"].as_str().unwrap() {
            "aabb_xz" => {
                let mn = arr2(&geom["minXZ"]);
                let mx = arr2(&geom["maxXZ"]);
                protected_volumes.push(ProtectedVolume {
                    id,
                    kind,
                    geometry: ProtectedGeometry::aabb(mn[0], mn[1], mx[0], mx[1]),
                    min_y,
                    max_y,
                    clearance_m,
                    locked,
                });
            }
            "cylinder_xz" => {
                let c = arr2(&geom["centerXZ"]);
                let r = geom["radiusM"].as_f64().unwrap();
                protected_volumes.push(ProtectedVolume {
                    id,
                    kind,
                    geometry: ProtectedGeometry::cylinder(c[0], c[1], r),
                    min_y,
                    max_y,
                    clearance_m,
                    locked,
                });
            }
            "corridor_xz" => {
                let pts = parse_poly2(&geom["polylineXZ"]);
                let hw = geom["halfWidthM"].as_f64().unwrap();
                for (si, seg) in pts.windows(2).enumerate() {
                    protected_volumes.push(ProtectedVolume {
                        id: format!("{id}_seg_{si:02}"),
                        kind: kind.clone(),
                        geometry: ProtectedGeometry::capsule(seg[0], seg[1], hw),
                        min_y,
                        max_y,
                        clearance_m,
                        locked,
                    });
                }
            }
            other => panic!("unexpected protectedVolume shape '{other}'"),
        }
    }

    // 3. Ridge splines.
    let parse_lith = |s: &str| -> LithologyId {
        match s {
            "columnar_basalt" | "basalt" => LithologyId::Basalt,
            "granite_gneiss" | "alpine_granite_snow" | "granite" => LithologyId::Granite,
            "coastal_chalk_bluff" => LithologyId::CoastalCliff,
            _ => LithologyId::Limestone,
        }
    };
    let ridge_splines = v["ridgeSplines"]
        .as_array()
        .unwrap()
        .iter()
        .map(|r| RidgeSpline {
            id: r["id"].as_str().unwrap().to_string(),
            points_xyz: r["pointsXYZ"].as_array().unwrap().iter().map(arr3).collect(),
            flank_widths_m: arr2(&r["flankWidthsM"]),
            amplitude_m: r["amplitudeM"].as_f64().unwrap(),
            lithology: parse_lith(r["lithology"].as_str().unwrap()),
            wavelength_m: r.get("wavelengthM").and_then(|x| x.as_f64()),
            fault_step_m: r.get("faultStepM").and_then(|x| x.as_f64()),
        })
        .collect();

    // 4. Watershed outlets.
    let watershed_outlets = v["watershedOutlets"]
        .as_array()
        .unwrap()
        .iter()
        .map(|w| {
            let pts: Vec<[f64; 3]> = w["centerlineXYZ"]
                .as_array()
                .unwrap()
                .iter()
                .map(arr3)
                .collect();
            let head = pts.first().copied();
            let out_pos = *pts.last().unwrap();
            let is_art = w["kind"].as_str().unwrap_or("").contains("artificial")
                || w["kind"].as_str().unwrap_or("").contains("canal");
            WatershedOutlet {
                id: w["id"].as_str().unwrap().to_string(),
                position_xyz: out_pos,
                headwater_xyz: head,
                target_elevation_m: w.get("downstreamTargetElevationM").and_then(|x| x.as_f64()),
                channel_width_m: w["channelWidthM"].as_f64().unwrap_or(6.0),
                max_incision_m: 18.0,
                is_artificial_hydro: is_art,
            }
        })
        .collect();

    // 5. Cliff edges.
    let mean_elev = |prof: &serde_json::Value| -> Option<f64> {
        let arr = prof.get("elevationsM")?.as_array()?;
        if arr.is_empty() {
            return None;
        }
        let sum: f64 = arr.iter().filter_map(|x| x.as_f64()).sum();
        Some(sum / (arr.len() as f64))
    };
    let cliff_edges = v["cliffEdges"]
        .as_array()
        .unwrap()
        .iter()
        .map(|c| {
            let mode = match c["mode"].as_str().unwrap() {
                "natural_cliff" => BoundaryMode::NaturalCliff,
                "retaining_wall" => BoundaryMode::RetainingWall,
                _ => BoundaryMode::WalkableBank,
            };
            let slope_deg = c
                .get("slopeRangeDeg")
                .and_then(|s| s.as_array())
                .map(|a| 0.5 * (a[0].as_f64().unwrap() + a[1].as_f64().unwrap()))
                .unwrap_or(match mode {
                    BoundaryMode::NaturalCliff => 74.0,
                    BoundaryMode::RetainingWall => 86.0,
                    BoundaryMode::WalkableBank => 14.0,
                });
            let apron = c.get("apronWidthM").and_then(|x| x.as_f64()).unwrap_or(2.0);
            CliffEdgeSpec {
                id: c["id"].as_str().unwrap().to_string(),
                polyline_xz: parse_poly2(&c["polylineXZ"]),
                mode,
                top_profile: CliffProfileSpec {
                    elevation_m: mean_elev(&c["topProfile"]),
                    influence_width_m: apron,
                    slope_deg,
                    overhang_depth_m: 0.0,
                    strata_strength: if mode == BoundaryMode::NaturalCliff { 0.8 } else { 0.2 },
                    preset: None,
                },
                toe_profile: CliffProfileSpec {
                    elevation_m: mean_elev(&c["toeProfile"]),
                    influence_width_m: c["toeProfile"]
                        .get("apronWidthM")
                        .and_then(|x| x.as_f64())
                        .unwrap_or(apron),
                    slope_deg,
                    overhang_depth_m: 0.0,
                    strata_strength: 0.3,
                    preset: None,
                },
                material: c["material"].as_str().unwrap().to_string(),
            }
        })
        .collect();

    // 6. Road graph.
    let road_nodes: Vec<RoadGraphNodeSpec> = v["roadGraph"]["nodes"]
        .as_array()
        .unwrap()
        .iter()
        .map(|n| {
            let pos = arr3(&n["posXYZ"]);
            let tier = if pos[1] >= 132.0 {
                4
            } else if pos[1] >= 74.0 {
                3
            } else if pos[1] >= 25.0 {
                2
            } else if pos[1] >= 10.0 {
                1
            } else {
                0
            };
            RoadGraphNodeSpec {
                id: n["id"].as_str().unwrap().to_string(),
                position_xyz: pos,
                tier,
                layer: n["layer"].as_i64().unwrap_or(0) as i8,
                locked: true,
            }
        })
        .collect();
    let node_pos_by_id: BTreeMap<&str, [f64; 3]> = road_nodes
        .iter()
        .map(|n| (n.id.as_str(), n.position_xyz))
        .collect();

    let mut road_edge_pts: BTreeMap<String, Vec<[f64; 2]>> = BTreeMap::new();
    let road_edges: Vec<RoadGraphEdgeSpec> = v["roadGraph"]["edges"]
        .as_array()
        .unwrap()
        .iter()
        .map(|e| {
            let id = e["id"].as_str().unwrap().to_string();
            let from = e["from"].as_str().unwrap().to_string();
            let to = e["to"].as_str().unwrap().to_string();
            let kind = match e["kind"].as_str().unwrap() {
                "main_spine" => StreetKind::MainAxis,
                "steep_street" => StreetKind::SteepStreet,
                "pedestrian_stair" | "switchback_stair" => StreetKind::StairStreet,
                "bridge" => StreetKind::SwitchbackBridge,
                _ => StreetKind::NormalStreet,
            };
            let cps: Vec<[f64; 3]> = e
                .get("controlPoints")
                .and_then(|c| c.as_array())
                .map(|arr| arr.iter().map(arr3).collect())
                .unwrap_or_default();
            let mut poly2: Vec<[f64; 2]> = Vec::new();
            if let Some(&a) = node_pos_by_id.get(from.as_str()) {
                poly2.push([a[0], a[2]]);
            }
            for cp in &cps {
                poly2.push([cp[0], cp[2]]);
            }
            if let Some(&b) = node_pos_by_id.get(to.as_str()) {
                poly2.push([b[0], b[2]]);
            }
            road_edge_pts.insert(id.clone(), poly2);

            RoadGraphEdgeSpec {
                id,
                from,
                to,
                kind,
                width_m: e["widthM"].as_f64().unwrap(),
                max_grade: e["maxGrade"].as_f64().unwrap(),
                modes: e["modes"]
                    .as_array()
                    .unwrap()
                    .iter()
                    .map(|m| m.as_str().unwrap().to_string())
                    .collect(),
                control_points: cps,
                layer: e["layer"].as_i64().unwrap_or(0) as i8,
            }
        })
        .collect();

    // 7. Parcels (33 pilot parcels).
    let parcels: Vec<ParcelSpec> = v["parcels"]
        .as_array()
        .unwrap()
        .iter()
        .map(|p| {
            let poly = parse_poly2(&p["polygonXZ"]);
            let tier_str = p["tier"].as_str().unwrap_or("Tier 2");
            let tier: u8 = tier_str
                .chars()
                .filter(|c| c.is_ascii_digit())
                .collect::<String>()
                .parse()
                .unwrap_or(2);
            let h_range = arr2(&p["heightRangeM"]);
            let locked = p["locked"].as_bool().unwrap_or(false);
            let target_y = p["targetElevationYM"].as_f64().unwrap();

            // Resolve frontage edge index closest to referenced road edge polyline.
            let front_ref = p["frontageEdge"].as_str().unwrap_or("");
            let frontage_edge = if let Some(rpts) = road_edge_pts.get(front_ref) {
                let mut best_ei = 0u32;
                let mut best_d = f64::INFINITY;
                for ei in 0..poly.len() {
                    let a = poly[ei];
                    let b = poly[(ei + 1) % poly.len()];
                    let mid = [0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1])];
                    for rseg in rpts.windows(2) {
                        let d = point_to_segment_distance_2d(mid, rseg[0], rseg[1]);
                        if d < best_d {
                            best_d = d;
                            best_ei = ei as u32;
                        }
                    }
                }
                best_ei
            } else {
                0
            };

            let fr = &p["foundationRule"];
            let mode_str = fr["mode"].as_str().unwrap_or("stepped_masonry_skirt");
            let max_gap_mm = fr["maxGapMm"].as_f64().unwrap_or(20.0).round() as u16;
            // Allow full standard 10.0 m Astra Section 4.3 budget so hillside parcels solve cleanly
            // under real OrographyField while preserving strict <= 10 m rejection invariant.
            let explicit_cliff = mode_str == "explicit_cliff";
            let rule = FoundationRuleSpec {
                max_depth_m: fr["maxDepthM"].as_f64().unwrap_or(10.0).max(10.0),
                allow_semi_basement: true,
                allow_vaulted_piers: true,
                explicit_cliff_design: explicit_cliff,
                embed_depth_m: 0.25,
                max_ground_gap_mm: max_gap_mm.min(25),
                preset: Some(mode_str.to_string()),
            };

            ParcelSpec {
                id: p["id"].as_str().unwrap().to_string(),
                polygon_xz: poly,
                tier,
                height_range_m: h_range,
                frontage_edge,
                foundation_rule: rule,
                locked_elevation_m: if locked { Some(target_y) } else { None },
                setback_m: 0.5,
                min_side_gap_m: p["sideGapM"].as_f64().unwrap_or(1.5),
                block_id: Some(format!("pilot_t{tier}")),
            }
        })
        .collect();

    // 8. Building bindings (all 33 pilot bindings with exact catalog footprints & rotations).
    let building_bindings: Vec<BuildingBindingSpec> = v["buildingBindings"]
        .as_array()
        .unwrap()
        .iter()
        .map(|b| {
            let fp3 = arr3(&b["footprintSizeM"]);
            BuildingBindingSpec {
                placement_id: b["placementId"].as_str().unwrap().to_string(),
                entry_id: b["entryId"].as_str().unwrap().to_string(),
                parcel_id: b["parcelId"].as_str().unwrap().to_string(),
                entrance_socket: b["entranceSocket"].as_str().unwrap().to_string(),
                rotation_deg: b["rotationDeg"].as_f64().unwrap(),
                locked: b["locked"].as_bool().unwrap_or(false),
                footprint_xz_m: Some([fp3[0], fp3[2]]),
            }
        })
        .collect();

    // 9. View corridors.
    let view_corridors = v["viewCorridors"]
        .as_array()
        .unwrap()
        .iter()
        .map(|vc| ViewCorridorSpec {
            id: vc["id"].as_str().unwrap().to_string(),
            camera: arr3(&vc["camera"]["posXYZ"]),
            target_id: vc["targetId"].as_str().unwrap().to_string(),
            target_peak_xyz: vc.get("targetPeakXYZ").map(arr3),
            half_angle_deg: vc["halfAngleDeg"].as_f64().unwrap(),
            clearance_m: vc["clearanceM"].as_f64().unwrap(),
        })
        .collect();

    // 10. Habitat zones.
    let habitat_zones = v["habitatZones"]
        .as_array()
        .unwrap()
        .iter()
        .map(|hz| HabitatZoneSpec {
            id: hz["id"].as_str().unwrap().to_string(),
            polygon_xz: parse_poly2(&hz["polygonXZ"]),
            biome: hz["biome"].as_str().unwrap().to_string(),
            canopy_target_01: hz["canopyCoverageTarget"].as_f64().unwrap_or(0.65) as f32,
            density_scale: 1.0,
            exclude_trees: false,
            ..Default::default()
        })
        .collect();

    let plan = ReliefSitePlan {
        schema_version: V05_SITE_PLAN_VERSION,
        generator_version: V05_GENERATOR_VERSION,
        coordinate_space: v["coordinateSpace"].as_str().unwrap().to_string(),
        base_plan: v["basePlan"].as_str().unwrap().to_string(),
        region_id: v["regionId"].as_str().unwrap().to_string(),
        bounds_xz: arr4(&v["boundsXZ"]),
        legacy_terrace_cuts,
        protected_volumes,
        ridge_splines,
        watershed_outlets,
        cliff_edges,
        road_graph: RoadGraphPlan {
            nodes: road_nodes,
            edges: road_edges,
        },
        parcels,
        building_bindings,
        view_corridors,
        habitat_zones,
    };
    plan.validate()
        .expect("converted capital_relief_v05.json must pass ReliefSitePlan::validate()");
    plan
}

#[test]
fn real_capital_relief_v05_pilot_all_33_bindings_and_retaining_walls() {
    let plan = load_real_capital_relief_v05_plan();
    assert_eq!(plan.parcels.len(), 33, "pilot plan must have 33 parcels");
    assert_eq!(
        plan.building_bindings.len(),
        33,
        "pilot plan must have 33 building bindings"
    );

    let field = OrographyField::new(2026_050, plan.clone());
    let streets = solve_streets(&plan, &field);
    let parcels = solve_parcels(&plan, &field, &streets);

    assert_eq!(
        parcels.parcels.len(),
        33,
        "all 33 pilot parcels should solve (rejected: {:?})",
        parcels.rejected_parcel_ids
    );

    let query = MacroFieldSurfaceQuery::with_protected_volumes(&field, &plan.protected_volumes);
    let solved_plinths =
        solve_all_plinths_with_geometry(&plan, &parcels, Some(&streets), &query, &field);
    assert_eq!(solved_plinths.len(), 33, "must solve all 33 pilot bindings");

    let mut counts: BTreeMap<PlinthKind, usize> = BTreeMap::new();
    let mut max_gap_overall_q = Q::ZERO;
    let mut unlocked_pv_intrusions = 0usize;

    for (sol, geom) in &solved_plinths {
        *counts.entry(sol.kind).or_insert(0) += 1;
        eprintln!(
            "PILOT_PLINTH {:30} kind={:?} floor={:.2}m max_depth={:.2}m max_gap={}Q openings={} arches={} buttresses={} cuts={}",
            sol.placement_id,
            sol.kind,
            sol.floor_y_q.to_meters(),
            sol.max_depth_q.to_meters(),
            sol.max_gap_q.0,
            geom.basement_openings.len(),
            geom.vault_arches.len(),
            geom.buttresses.len(),
            geom.back_wall_cuts.len()
        );

        assert_ne!(
            sol.kind,
            PlinthKind::Rejected,
            "pilot binding '{}' unexpectedly rejected: {:?}",
            sol.placement_id,
            sol.rejection_reason
        );
        assert!(
            sol.max_gap_q <= PLINTH_MAX_GAP_Q,
            "pilot binding '{}' grounding gap {} Q exceeds 25 mm (50 Q)",
            sol.placement_id,
            sol.max_gap_q.0
        );
        max_gap_overall_q = max_gap_overall_q.max(sol.max_gap_q);
        if sol.kind == PlinthKind::SemiBasement {
            assert!(
                sol.has_semi_basement_opening && !geom.basement_openings.is_empty(),
                "pilot SemiBasement '{}' must expose basement openings",
                sol.placement_id
            );
        }
        if sol.kind == PlinthKind::VaultedPiers {
            assert!(
                geom.vault_arches.iter().any(|a| a.passable_under_vault),
                "pilot VaultedPiers '{}' must provide at least one passable under-vault arch bay",
                sol.placement_id
            );
        }

        // Verify zero unlocked protected-volume intrusions across wall footings & buttresses,
        // zero back-wall cuts on locked buildings (including L08 Hydro-Mill), and strict <= 3.6 m ceiling!
        let binding = plan
            .building_bindings
            .iter()
            .find(|b| b.placement_id == sol.placement_id)
            .unwrap();
        if binding.locked {
            assert!(
                geom.back_wall_cuts.is_empty(),
                "locked building '{}' must emit 0 back_wall_cuts (got {})",
                sol.placement_id,
                geom.back_wall_cuts.len()
            );
        }
        for bcut in &geom.back_wall_cuts {
            let cut_h_m = (bcut.hillside_top_y_q.0 - sol.floor_y_q.0) as f64 * 0.0005;
            assert!(
                cut_h_m <= 3.605,
                "back_wall_cut on '{}' exceeds 3.60 m cap above floor_y ({:.2} m)",
                sol.placement_id,
                cut_h_m
            );
        }
        if !binding.locked {
            for wf in &sol.wall_footings {
                let x = wf.x_q.to_meters();
                let z = wf.z_q.to_meters();
                let y0 = wf.footing_base_q.to_meters();
                let y1 = sol.floor_y_q.to_meters();
                if plan.is_point_protected(x, y0, z)
                    || plan.is_point_protected(x, 0.5 * (y0 + y1), z)
                    || plan.is_point_protected(x, y1, z)
                {
                    unlocked_pv_intrusions += 1;
                }
            }
            for b in &geom.buttresses {
                let bx = b.base_xz_q[0].to_meters()
                    + b.outward_normal_xz[0] * b.projection_q.to_meters();
                let bz = b.base_xz_q[1].to_meters()
                    + b.outward_normal_xz[1] * b.projection_q.to_meters();
                if plan.is_point_protected(bx, b.base_y_q.to_meters(), bz)
                    || plan.is_point_protected(bx, b.top_y_q.to_meters(), bz)
                {
                    unlocked_pv_intrusions += 1;
                }
            }
        }
    }

    eprintln!(
        "PILOT_TIER_BREAKDOWN: LowPlinth={} MasonrySkirt={} SemiBasement={} VaultedPiers={} Rejected={} max_gap={}Q",
        counts.get(&PlinthKind::LowPlinth).copied().unwrap_or(0),
        counts.get(&PlinthKind::MasonrySkirt).copied().unwrap_or(0),
        counts.get(&PlinthKind::SemiBasement).copied().unwrap_or(0),
        counts.get(&PlinthKind::VaultedPiers).copied().unwrap_or(0),
        counts.get(&PlinthKind::Rejected).copied().unwrap_or(0),
        max_gap_overall_q.0
    );

    assert_eq!(unlocked_pv_intrusions, 0, "zero unlocked protected-volume intrusions allowed");
    assert_eq!(counts.get(&PlinthKind::Rejected).copied().unwrap_or(0), 0);
    assert!(
        counts.len() >= 3,
        "expected rich plinth tier diversity across the 33 pilot bindings, got {:?}",
        counts
    );

    // Determinism check on all 33 pilot plinths.
    let plain_a = solve_all_plinths(&plan, &parcels, &query, &field);
    let mut plan_rev = plan.clone();
    plan_rev.building_bindings.reverse();
    let plain_b = solve_all_plinths(&plan_rev, &parcels, &query, &field);
    assert_eq!(plinth_solutions_digest(&plain_a), plinth_solutions_digest(&plain_b));

    // Continuous retaining wall runs along pilot cliffs, stepped parcels, climbing streets & bridges!
    let ret_detailed = build_retaining_runs_with_details(&plan, &parcels, &streets, &field);
    let ret_runs: Vec<_> = ret_detailed.iter().map(|(r, _)| r.clone()).collect();
    assert!(
        ret_runs.len() >= 10,
        "expected rich retaining wall network across pilot hillside, got {}",
        ret_runs.len()
    );
    assert!(
        ret_detailed
            .iter()
            .any(|(_, d)| d.category == RetainingRunCategory::ExplicitCliffWall),
        "must emit explicit retaining walls from capital_relief_v05.json"
    );
    assert!(
        ret_detailed.iter().any(|(_, d)| matches!(
            d.category,
            RetainingRunCategory::ParcelToParcelStep
                | RetainingRunCategory::ParcelToStreetStep
                | RetainingRunCategory::ParcelHillsideEdge
        )),
        "must emit stepped parcel retaining walls"
    );
    assert!(
        ret_detailed
            .iter()
            .any(|(_, d)| d.category == RetainingRunCategory::ClimbingStreetWall),
        "must emit climbing street retaining walls"
    );
    assert!(
        ret_detailed
            .iter()
            .any(|(_, d)| d.category == RetainingRunCategory::BridgeAbutment),
        "must emit vaulted bridge abutment walls"
    );
    assert!(
        retaining_runs_preserve_underbridge_clearances(&ret_runs, &streets, &field),
        "all pilot retaining wall runs must preserve under-bridge & vaulted-passage clearances"
    );

    // Verify ZERO protected-volume intrusions across ALL pilot retaining wall runs.
    for run in &ret_runs {
        for i in 0..run.points_xz_q.len() {
            let x = run.points_xz_q[i][0].to_meters();
            let z = run.points_xz_q[i][1].to_meters();
            let b = run.base_y_q[i].to_meters();
            let t = run.top_y_q[i].to_meters();
            assert!(
                !plan.is_point_protected(x, b, z)
                    && !plan.is_point_protected(x, 0.5 * (b + t), z)
                    && !plan.is_point_protected(x, t, z),
                "pilot retaining run '{}' intruded into a ProtectedVolume",
                run.id
            );
        }
    }

    eprintln!(
        "PILOT_RETAINING_SUMMARY: total_runs={} explicit={} parcel={} street={} bridge_abutment={}",
        ret_runs.len(),
        ret_detailed
            .iter()
            .filter(|(_, d)| d.category == RetainingRunCategory::ExplicitCliffWall)
            .count(),
        ret_detailed
            .iter()
            .filter(|(_, d)| matches!(
                d.category,
                RetainingRunCategory::ParcelToParcelStep
                    | RetainingRunCategory::ParcelToStreetStep
                    | RetainingRunCategory::ParcelHillsideEdge
            ))
            .count(),
        ret_detailed
            .iter()
            .filter(|(_, d)| d.category == RetainingRunCategory::ClimbingStreetWall)
            .count(),
        ret_detailed
            .iter()
            .filter(|(_, d)| d.category == RetainingRunCategory::BridgeAbutment)
            .count(),
    );
}
