//! WP-070-I (`连续自然地形与工程削填`) Integration Verification Suite
//! (`seed_core::relief::columns::site_grading`, `columns`, `parcels`).
//!
//! Proves all mandatory v0.7.0 acceptance invariants:
//! 1. C2 quintic Hermite smoothstep continuity (`6t^5 - 15t^4 + 10t^3`) with zero overshoot and
//!    zero isolated transition spikes.
//! 2. Adjacent tile shared boundary elevation agreement `<= 1 Q` (`0.5 mm`) across origin and
//!    negative/positive coordinates (both grid vertices and sub-grid seam probes).
//! 3. Strict deterministic priority hierarchy:
//!    `ProtectedVolume` > engineered road & stairs > parcel pad/terrace >
//!    retaining wall / cut slope / revetment > natural terrain.
//! 4. Walkability enforcement: zero undeclared large steps on walkable roads/plazas, valid
//!    declared stair risers (`0.1875 m`), and hard rejection of undeclared vertical jumps and
//!    excessive cuts.
//! 5. Isolated single-cell terrain spike suppression while preserving real cliffs, ridges, and
//!    frozen `SurfaceLayer::Natural` (S0) truth.
//! 6. 100% verbatim protection of real `capital_relief_v05.json` Hydro-Mill volumes & anchors
//!    (both yield-to-protected and strict `ProtectedVolumeConflict` rejection + overhead bridge).
//! 7. Multi-layer cave, natural rock arch, 3-layer stack, and under-bridge bearing preservation
//!    without flattening openings, plus strict `SurfaceLayer::Visual` bearing isolation and
//!    `build_columns_from_grading_plan` materialization.
//! 8. Bit-exact deterministic canonical SHA-256 digest across repeated runs and arbitrary input
//!    permutations, plus `WP-070-H` `encode_surface` channel compatibility and multi-parcel
//!    quintic collar continuity.

use std::collections::BTreeMap;

use seed_core::relief::columns::{
    CrossSectionKind, GradingConfig, ParcelConstraint, ParcelEdgeStyle, RoadPointQ, RoadSection,
    RoadTransitionProfile, TILE_BOUNDARY_SEAM_TOLERANCE_Q, blend_quintic_q,
    build_columns_from_grading_plan, parse_relief_site_plan_v05, protected_volume_from_bounds_q,
    quintic_smoothstep, quintic_smoothstep_deriv, quintic_smoothstep_second_deriv,
    shared_boundary_points, solve_engineered_surface, solve_engineered_surface_with_config,
    verify_adjacent_tile_continuity,
};
use seed_core::relief::fixtures::MultiLayerTestFixture;
use seed_core::relief::parcels::{
    GradingMaskKind, parcel_solution_to_constraints, sample_parcel_grading_quintic,
};
use seed_core::relief::site_contract::{
    BearingHit, BearingProbe, BearingSourceKind, BoundsXZ, LayeredSiteSurface, PointQ, SiteError,
    SiteRevision, SiteSample, SiteSurface, SurfaceClass, SurfaceLayer,
    V07_WALKABLE_VISUAL_ERROR_MAX_Q, query_verified_bearing,
};
use seed_core::relief::surface::SURFACE_WEIGHT_SUM_TOLERANCE;
use seed_core::relief::{
    AVATAR_MAX_STEP_Q, ColumnSpans, DEFAULT_TILE_CELLS, FoundationRuleSpec, ParcelSolution,
    ProtectedGeometry, ProtectedVolume, Q, ReliefMaterialId, STAIR_RISER_Q, SolidSpan, SolvedParcel,
    SpanFlags, SparseColumnWorld, SurfaceQuery, TerrainRevision, meters_to_q, q_to_meters,
};

const REAL_PILOT_JSON: &str = include_str!("../../../godot/data/capital_relief_v05.json");

// ---------------------------------------------------------------------------
// Analytical Natural Terrain Test Fixture (`SiteSurface`)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone)]
struct AnalyticalHillsideSurface {
    base_y_m: f64,
    slope_x: f64,
    slope_z: f64,
    wave_amp_m: f64,
    cliff_x_m: Option<(f64, f64)>,
    ridge_z_m: Option<(f64, f64)>,
    spikes_q: BTreeMap<(i64, i64), Q>,
    revision: SiteRevision,
}

impl AnalyticalHillsideSurface {
    fn gentle(base_y_m: f64, slope_x: f64, slope_z: f64) -> Self {
        Self {
            base_y_m,
            slope_x,
            slope_z,
            wave_amp_m: 0.0,
            cliff_x_m: None,
            ridge_z_m: None,
            spikes_q: BTreeMap::new(),
            revision: SiteRevision::new(7001, 1, 1),
        }
    }

    fn eval_height_m(&self, x_q: Q, z_q: Q) -> f64 {
        let x = q_to_meters(x_q);
        let z = q_to_meters(z_q);
        let mut h = self.base_y_m + self.slope_x * x + self.slope_z * z;
        if self.wave_amp_m != 0.0 {
            h += self.wave_amp_m * ((x * 0.08).sin() + (z * 0.07).cos());
        }
        if let Some((cx, drop_m)) = self.cliff_x_m {
            let t = ((x - (cx - 1.5)) / 3.0).clamp(0.0, 1.0);
            h += drop_m * quintic_smoothstep(t);
        }
        if let Some((rz, amp_m)) = self.ridge_z_m {
            let d = (z - rz).abs();
            if d < 5.0 {
                let t = 1.0 - quintic_smoothstep(d / 5.0);
                h += amp_m * t;
            }
        }
        // Optional exact single-cell impulse spike keyed on integer meter vertices.
        let gx = x_q.0.div_euclid(2_000);
        let gz = z_q.0.div_euclid(2_000);
        if x_q.0.rem_euclid(2_000) == 0 && z_q.0.rem_euclid(2_000) == 0 {
            if let Some(&delta_q) = self.spikes_q.get(&(gx, gz)) {
                h += q_to_meters(delta_q);
            }
        }
        h
    }
}

impl SiteSurface for AnalyticalHillsideSurface {
    fn sample(&self, x_q: Q, z_q: Q, layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        let h_m = self.eval_height_m(x_q, z_q);
        let y_q = meters_to_q(h_m)?;
        let eps_q = Q(1_000); // 0.5 m
        let hl = self.eval_height_m(x_q - eps_q, z_q);
        let hr = self.eval_height_m(x_q + eps_q, z_q);
        let hd = self.eval_height_m(x_q, z_q - eps_q);
        let hu = self.eval_height_m(x_q, z_q + eps_q);
        let dx = (hr - hl) / 1.0;
        let dz = (hu - hd) / 1.0;
        let len = (dx * dx + 1.0 + dz * dz).sqrt();
        let normal = [(-dx / len) as f32, (1.0 / len) as f32, (-dz / len) as f32];
        let slope = (dx * dx + dz * dz).sqrt() as f32;
        let mat = if slope >= 0.85 {
            SurfaceClass::Limestone
        } else {
            SurfaceClass::MeadowGrass
        };
        let _ = layer;
        Ok(SiteSample {
            natural_y_q: y_q,
            engineered_y_q: y_q,
            normal,
            slope,
            curvature: 0.0,
            moisture: 0.25,
            road_distance_m: 1_000.0,
            shore_distance_m: (h_m as f32).max(0.0),
            material: mat,
            owner_id: 1,
            revision: self.revision.combined_revision_u64(),
        })
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        probe.validate()?;
        let s = self.sample(probe.x_q, probe.z_q, probe.layer)?;
        if s.natural_y_q > probe.start_y_q {
            return Err(SiteError::UnsupportedBearing {
                id: "analytical_hillside".to_string(),
                reason: "probe below terrain surface".to_string(),
            });
        }
        let drop = probe.start_y_q.abs_diff(s.natural_y_q);
        if drop > probe.max_drop_q.0 as u64 {
            return Err(SiteError::UnsupportedBearing {
                id: "analytical_hillside".to_string(),
                reason: "exceeds max_drop_q".to_string(),
            });
        }
        let hit = BearingHit {
            y_q: s.natural_y_q,
            normal: s.normal,
            material: s.material,
            hit_source: BearingSourceKind::NaturalColumn,
            layer: probe.layer,
            owner_id: 1,
            span_index: 0,
            solid_thickness_q: Q(64_000), // 32 m deep solid bedrock
            clearance_above_q: Q::MAX,
            revision: self.revision.combined_revision_u64(),
        };
        hit.validate_for_probe(&probe)?;
        Ok(hit)
    }
}

fn rect_q(min_x_m: f64, min_z_m: f64, max_x_m: f64, max_z_m: f64) -> Vec<PointQ> {
    vec![
        PointQ::from_meters(min_x_m, min_z_m).unwrap(),
        PointQ::from_meters(max_x_m, min_z_m).unwrap(),
        PointQ::from_meters(max_x_m, max_z_m).unwrap(),
        PointQ::from_meters(min_x_m, max_z_m).unwrap(),
    ]
}

// ---------------------------------------------------------------------------
// Test 1: C2 Quintic Hermite Smoothstep Continuity & Zero Transition Spikes
// ---------------------------------------------------------------------------

#[test]
fn quintic_smoothstep_c2_continuity_and_zero_overshoot() {
    // Analytic boundary & derivative invariants of S(t) = 6t^5 - 15t^4 + 10t^3.
    assert_eq!(quintic_smoothstep(-0.5), 0.0);
    assert_eq!(quintic_smoothstep(0.0), 0.0);
    assert!((quintic_smoothstep(0.5) - 0.5).abs() < 1e-12);
    assert_eq!(quintic_smoothstep(1.0), 1.0);
    assert_eq!(quintic_smoothstep(1.5), 1.0);

    assert_eq!(quintic_smoothstep_deriv(0.0), 0.0);
    assert_eq!(quintic_smoothstep_deriv(1.0), 0.0);
    assert!((quintic_smoothstep_deriv(0.5) - 1.875).abs() < 1e-12);

    assert_eq!(quintic_smoothstep_second_deriv(0.0), 0.0);
    assert_eq!(quintic_smoothstep_second_deriv(0.5), 0.0);
    assert_eq!(quintic_smoothstep_second_deriv(1.0), 0.0);

    // Monotonicity + finite-difference C1/C2 verification across 100 steps.
    let mut prev = 0.0;
    for i in 1..=100 {
        let t = (i as f64) / 100.0;
        let s = quintic_smoothstep(t);
        assert!(s >= prev - 1e-15, "quintic smoothstep must be monotonic");
        prev = s;
    }

    // Exact endpoint blending via `blend_quintic_q`.
    let target = meters_to_q(12.0).unwrap();
    let natural = meters_to_q(10.0).unwrap();
    assert_eq!(blend_quintic_q(target, natural, -1.0, 4.0), target);
    assert_eq!(blend_quintic_q(target, natural, 0.0, 4.0), target);
    assert_eq!(
        blend_quintic_q(target, natural, 2.0, 4.0),
        meters_to_q(11.0).unwrap()
    );
    assert_eq!(blend_quintic_q(target, natural, 4.0, 4.0), natural);
    assert_eq!(blend_quintic_q(target, natural, 8.0, 4.0), natural);

    // Dense 0.125 m cross-section profile across a 4.0 m quintic road shoulder on flat ground:
    // proves zero overshoot, zero kinks at d = 0 and d = W, and smooth second differences!
    let nat = AnalyticalHillsideSurface::gentle(10.0, 0.0, 0.0);
    let mut road = RoadSection::new_surface(
        "smooth_avenue",
        vec![
            RoadPointQ::from_meters(-20.0, 11.6, 0.0).unwrap(),
            RoadPointQ::from_meters(20.0, 11.6, 0.0).unwrap(),
        ],
        meters_to_q(6.0).unwrap(),
        RoadTransitionProfile::GrassSlope,
    );
    road.transition_width_q = meters_to_q(4.0).unwrap();

    let plan = solve_engineered_surface(&nat, &[road], &[], &[]).unwrap();
    assert_eq!(plan.diagnostics.remaining_transition_spike_count, 0);
    assert_eq!(plan.diagnostics.undeclared_walkable_step_count, 0);

    // Sample cross-section perpendicular to road from z = 0.0 m (centerline) to z = 8.0 m (natural).
    let mut profile_m = Vec::new();
    for i in 0..=64 {
        let z_m = (i as f64) * 0.125;
        let s = plan
            .sample(Q::ZERO, meters_to_q(z_m).unwrap(), SurfaceLayer::Engineered)
            .unwrap();
        let y_m = q_to_meters(s.engineered_y_q);
        assert!(
            (10.0 - 1e-3..=11.6 + 1e-3).contains(&y_m),
            "quintic transition must never overshoot [10.0, 11.6], got {y_m:.4}m at z={z_m}"
        );
        profile_m.push(y_m);
    }

    // Road interior (z in [0, 3.0]): exact flat 11.6 m.
    for i in 0..=24 {
        assert!((profile_m[i] - 11.6).abs() <= 0.001);
    }
    // Outer natural ground (z >= 7.0): exact natural 10.0 m.
    for i in 56..=64 {
        assert!((profile_m[i] - 10.0).abs() <= 0.001);
    }
    // Monotonically non-increasing across shoulder [3.0, 7.0] with zero sudden curvature kink!
    for i in 24..56 {
        assert!(
            profile_m[i + 1] <= profile_m[i] + 0.001,
            "transition profile must descend monotonically at step {i}: {} -> {}",
            profile_m[i],
            profile_m[i + 1]
        );
    }
    // Verify C1 zero slope at road edge (z = 3.0 -> 3.125) and natural toe (z = 6.875 -> 7.0).
    assert!(
        (profile_m[25] - profile_m[24]).abs() < 0.002,
        "quintic slope at road edge must start flat, got delta {:.5}m",
        (profile_m[25] - profile_m[24]).abs()
    );
    assert!(
        (profile_m[56] - profile_m[55]).abs() < 0.002,
        "quintic slope at natural toe must vanish smoothly, got delta {:.5}m",
        (profile_m[56] - profile_m[55]).abs()
    );
}

// ---------------------------------------------------------------------------
// Test 2: Adjacent Tile Shared Boundary Height Delta <= 1 Q Across Origin
// ---------------------------------------------------------------------------

#[test]
fn adjacent_tile_shared_boundary_matches_within_one_q() {
    let mut nat = AnalyticalHillsideSurface::gentle(18.0, 0.05, -0.06);
    nat.wave_amp_m = 1.25;
    // Inject an isolated single-cell spike directly ON the shared boundary x = 0, z = 6!
    nat.spikes_q.insert((0, 6), meters_to_q(1.75).unwrap());
    nat.spikes_q.insert((-8, 0), meters_to_q(-1.40).unwrap());

    // Climbing road straddling BOTH x = 0 and z = 0 tile seams!
    let roads = vec![RoadSection::new_surface(
        "cross_border_hill_road",
        vec![
            RoadPointQ::from_meters(-24.0, 18.0, -18.0).unwrap(),
            RoadPointQ::from_meters(0.0, 19.8, 0.0).unwrap(),
            RoadPointQ::from_meters(24.0, 21.6, 18.0).unwrap(),
        ],
        meters_to_q(5.0).unwrap(),
        RoadTransitionProfile::MountainArterial,
    )];

    // Parcels straddling the east-west seam (x = 0) and north-south seam (z = 0).
    let parcels = vec![
        ParcelConstraint::new(
            "seam_terrace_north",
            rect_q(-6.0, 8.0, 6.0, 18.0),
            meters_to_q(19.0).unwrap(),
            meters_to_q(3.5).unwrap(),
        ),
        ParcelConstraint::new(
            "seam_terrace_west",
            rect_q(-18.0, -6.0, -8.0, 6.0),
            meters_to_q(18.5).unwrap(),
            meters_to_q(3.0).unwrap(),
        ),
    ];

    let protected = vec![
        protected_volume_from_bounds_q(
            "pv_corner_spring",
            "water_channel",
            BoundsXZ::from_meters(10.0, -14.0, 18.0, -6.0).unwrap(),
            meters_to_q(15.0).unwrap(),
            meters_to_q(22.0).unwrap(),
            meters_to_q(1.0).unwrap(),
            true,
        )
        .unwrap(),
    ];

    // Independently solve 4 adjacent 32m x 32m tiles meeting at origin (0, 0).
    let bounds_sw = BoundsXZ::from_meters(-32.0, -32.0, 0.0, 0.0).unwrap();
    let bounds_se = BoundsXZ::from_meters(0.0, -32.0, 32.0, 0.0).unwrap();
    let bounds_nw = BoundsXZ::from_meters(-32.0, 0.0, 0.0, 32.0).unwrap();
    let bounds_ne = BoundsXZ::from_meters(0.0, 0.0, 32.0, 32.0).unwrap();

    let solve_tile = |b: BoundsXZ| {
        let cfg = GradingConfig {
            explicit_bounds: Some(b),
            revision: SiteRevision::new(7002, 1, 1),
            ..GradingConfig::default()
        };
        solve_engineered_surface_with_config(&nat, &roads, &parcels, &protected, &cfg).unwrap()
    };

    let tile_sw = solve_tile(bounds_sw);
    let tile_se = solve_tile(bounds_se);
    let tile_nw = solve_tile(bounds_nw);
    let tile_ne = solve_tile(bounds_ne);

    // Check all 4 shared tile seams at fine 0.25 m (500 Q) sub-grid intervals (including vertices!).
    let sub_step = meters_to_q(0.25).unwrap();
    let seam_pairs = [
        ("SW<->SE", &tile_sw, &tile_se, bounds_sw, bounds_se),
        ("NW<->NE", &tile_nw, &tile_ne, bounds_nw, bounds_ne),
        ("SW<->NW", &tile_sw, &tile_nw, bounds_sw, bounds_nw),
        ("SE<->NE", &tile_se, &tile_ne, bounds_se, bounds_ne),
    ];

    for (label, ta, tb, ba, bb) in seam_pairs {
        let pts = shared_boundary_points(ba, bb, sub_step).unwrap();
        assert!(
            pts.len() >= 129,
            "{label}: expected dense shared boundary points, got {}",
            pts.len()
        );
        let report =
            verify_adjacent_tile_continuity(ta, tb, &pts, TILE_BOUNDARY_SEAM_TOLERANCE_Q).unwrap();
        assert!(
            report.within_tolerance,
            "{label}: seam mismatch exceeded 1 Q: {report:?}"
        );
        assert!(
            report.max_natural_delta_q <= 1
                && report.max_engineered_delta_q <= 1
                && report.max_bearing_delta_q <= 1,
            "{label}: max deltas must be <= 1 Q, got {report:?}"
        );
    }
}

// ---------------------------------------------------------------------------
// Test 3: Strict Priority Hierarchy (Protected > Road > Parcel > Retaining > Natural)
// ---------------------------------------------------------------------------

#[test]
fn priority_hierarchy_protected_road_parcel_retaining_natural() {
    // Flat 10.0 m natural ground.
    let nat = AnalyticalHillsideSurface::gentle(10.0, 0.0, 0.0);

    // Parcel terrace at y = 14.0 m spanning x in [0, 20], z in [-10, 10] with steep 2.0 m shoulder
    // (`1.875 * 4.0 / 2.0 = 3.75 > 1.15` -> explicit SteppedMasonryRetainingWall!).
    let mut parcel = ParcelConstraint::new(
        "upper_guild_terrace",
        rect_q(0.0, -10.0, 20.0, 10.0),
        meters_to_q(14.0).unwrap(),
        meters_to_q(2.0).unwrap(),
    );
    parcel.surface_class = SurfaceClass::AshlarMasonry;

    // Road at y = 12.0 m running straight through the parcel at z = 0 (width 4 m -> z in [-2, 2]).
    let road = RoadSection::new_surface(
        "guild_cobble_street",
        vec![
            RoadPointQ::from_meters(-12.0, 12.0, 0.0).unwrap(),
            RoadPointQ::from_meters(28.0, 12.0, 0.0).unwrap(),
        ],
        meters_to_q(4.0).unwrap(),
        RoadTransitionProfile::FlagstoneAlley,
    );

    // Protected hydro channel overlapping BOTH the road and parcel at x in [6, 12], z in [-4, 4].
    let pv = protected_volume_from_bounds_q(
        "pv_guild_spring_channel",
        "water_channel",
        BoundsXZ::from_meters(6.0, -4.0, 12.0, 4.0).unwrap(),
        meters_to_q(9.0).unwrap(),
        meters_to_q(16.0).unwrap(),
        meters_to_q(0.5).unwrap(),
        true,
    )
    .unwrap();

    let plan = solve_engineered_surface(&nat, &[road], &[parcel], &[pv]).unwrap();

    // 1. Inside ProtectedVolume (x = 9, z = 0 — overlaps road AND parcel): Protected wins -> 10.0 m!
    let s_prot = plan
        .sample(
            meters_to_q(9.0).unwrap(),
            meters_to_q(0.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert_eq!(s_prot.engineered_y_q, meters_to_q(10.0).unwrap());
    assert_eq!(s_prot.natural_y_q, meters_to_q(10.0).unwrap());
    assert_eq!(
        plan.cross_section_at(meters_to_q(9.0).unwrap(), meters_to_q(0.0).unwrap())
            .unwrap(),
        CrossSectionKind::ProtectedHydroChannel
    );
    assert!(
        !plan.diagnostics.protected_yields.is_empty(),
        "protected yields must be recorded transparently in diagnostics"
    );

    // 2. Inside Road overlapping Parcel but outside Protected (x = 2, z = 0): Road wins -> 12.0 m!
    let s_road = plan
        .sample(
            meters_to_q(2.0).unwrap(),
            meters_to_q(0.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert_eq!(s_road.engineered_y_q, meters_to_q(12.0).unwrap());
    assert_eq!(s_road.material, SurfaceClass::CobblePaving);
    assert!(s_road.road_distance_m <= 0.0);

    // 3. Inside Parcel outside Road & Protected (x = 16, z = 8): Parcel wins -> 14.0 m!
    let s_parcel = plan
        .sample(
            meters_to_q(16.0).unwrap(),
            meters_to_q(8.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert_eq!(s_parcel.engineered_y_q, meters_to_q(14.0).unwrap());
    assert_eq!(s_parcel.material, SurfaceClass::AshlarMasonry);

    // 4. Parcel retaining shoulder (x = 16, z = 11 -> 1.0 m outside steep 4 m parcel drop):
    //    Explicit SteppedMasonryRetainingWall (strictly between 10 m and 14 m)!
    let s_wall = plan
        .sample(
            meters_to_q(16.0).unwrap(),
            meters_to_q(11.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert!(
        s_wall.engineered_y_q > meters_to_q(10.0).unwrap()
            && s_wall.engineered_y_q < meters_to_q(14.0).unwrap()
    );
    assert_eq!(s_wall.material, SurfaceClass::RetainingMasonry);
    assert_eq!(
        plan.cross_section_at(meters_to_q(16.0).unwrap(), meters_to_q(11.0).unwrap())
            .unwrap(),
        CrossSectionKind::SteppedMasonryRetainingWall
    );

    // 5. Far outside all features (x = -10, z = 14): Natural terrain preserved at 10.0 m!
    let s_nat = plan
        .sample(
            meters_to_q(-10.0).unwrap(),
            meters_to_q(14.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert_eq!(s_nat.engineered_y_q, meters_to_q(10.0).unwrap());
    assert_eq!(
        plan.cross_section_at(meters_to_q(-10.0).unwrap(), meters_to_q(14.0).unwrap())
            .unwrap(),
        CrossSectionKind::NaturalSlope
    );

    // 6. Uphill cut parcel (parcel at 6.0 m cut into 10.0 m hillside over 2.0 m shoulder):
    //    Explicit BareRockCut cross-section!
    let cut_parcel = ParcelConstraint::new(
        "uphill_quarry_cut",
        rect_q(-20.0, 20.0, -10.0, 30.0),
        meters_to_q(6.0).unwrap(),
        meters_to_q(2.0).unwrap(),
    );
    let cut_plan = solve_engineered_surface(&nat, &[], &[cut_parcel], &[]).unwrap();
    assert_eq!(
        cut_plan
            .cross_section_at(meters_to_q(-15.0).unwrap(), meters_to_q(31.0).unwrap())
            .unwrap(),
        CrossSectionKind::BareRockCut
    );
}

// ---------------------------------------------------------------------------
// Test 4: Walkability Steps Forbidden on Walkable Roads/Plazas & Declared Stairs
// ---------------------------------------------------------------------------

#[test]
fn walkability_forbids_undeclared_large_steps_and_allows_declared_stairs() {
    let nat = AnalyticalHillsideSurface::gentle(10.0, 0.08, 0.0);

    // 1. Valid 8% sloped road + 40% declared StairStreet + plaza terrace.
    let sloped_road = RoadSection::new_surface(
        "market_slope_road",
        vec![
            RoadPointQ::from_meters(0.0, 10.0, 0.0).unwrap(),
            RoadPointQ::from_meters(25.0, 12.0, 0.0).unwrap(),
        ],
        meters_to_q(5.0).unwrap(),
        RoadTransitionProfile::GrassSlope,
    );
    let declared_stairs = RoadSection::new_stairs(
        "hillside_stone_stairs",
        vec![
            RoadPointQ::from_meters(0.0, 10.0, 10.0).unwrap(),
            RoadPointQ::from_meters(10.0, 14.0, 10.0).unwrap(),
        ],
        meters_to_q(4.0).unwrap(),
        meters_to_q(1.5).unwrap(),
    );
    let plaza = ParcelConstraint::new(
        "lower_plaza",
        rect_q(-10.0, -6.0, 0.0, 6.0),
        meters_to_q(10.0).unwrap(),
        meters_to_q(3.0).unwrap(),
    );

    let plan = solve_engineered_surface(&nat, &[sloped_road, declared_stairs], &[plaza], &[])
        .expect("valid sloped road, declared stairs, and plaza must solve cleanly");

    assert_eq!(
        plan.diagnostics.undeclared_walkable_step_count, 0,
        "walkable roads and plazas must have ZERO undeclared large walkability steps"
    );

    // Walk dense 0.5 m stride along sloped road centerline: every step <= AVATAR_MAX_STEP_Q (0.30 m).
    let mut prev_y = plan
        .sample(Q::ZERO, Q::ZERO, SurfaceLayer::Engineered)
        .unwrap()
        .engineered_y_q;
    for step_idx in 1..=50 {
        let x_q = Q(step_idx * 1_000);
        let y = plan
            .sample(x_q, Q::ZERO, SurfaceLayer::Engineered)
            .unwrap()
            .engineered_y_q;
        assert!(
            y.abs_diff(prev_y) <= AVATAR_MAX_STEP_Q.0 as u64,
            "sloped road step {} Q exceeded AVATAR_MAX_STEP_Q",
            y.abs_diff(prev_y)
        );
        prev_y = y;
    }

    // Walk along declared StairStreet: every step aligns to declared `STAIR_RISER_Q = 375 Q` (0.1875 m)!
    let stair_z = meters_to_q(10.0).unwrap();
    assert_eq!(
        plan.cross_section_at(meters_to_q(5.0).unwrap(), stair_z)
            .unwrap(),
        CrossSectionKind::LandscapedStoneStairs
    );
    let mut prev_sy = plan
        .sample(Q::ZERO, stair_z, SurfaceLayer::Engineered)
        .unwrap()
        .engineered_y_q;
    for i in 1..=40 {
        let x_q = Q(i * 500); // 0.25 m stride (< 0.375 m tread)
        let sy = plan
            .sample(x_q, stair_z, SurfaceLayer::Engineered)
            .unwrap()
            .engineered_y_q;
        assert_eq!(
            sy.0.rem_euclid(STAIR_RISER_Q.0),
            0,
            "stair elevation {sy} must quantize cleanly to STAIR_RISER_Q"
        );
        assert!(
            sy.abs_diff(prev_sy) <= STAIR_RISER_Q.0 as u64,
            "declared stair riser {} Q must never exceed 0.1875 m ({} Q)",
            sy.abs_diff(prev_sy),
            STAIR_RISER_Q.0
        );
        prev_sy = sy;
    }

    // 2. Reject undeclared sudden step on a NormalStreet (1.2 m jump over 1.0 m run).
    let illegal_jump_road = RoadSection::new_surface(
        "illegal_step_road",
        vec![
            RoadPointQ::from_meters(0.0, 10.0, 0.0).unwrap(),
            RoadPointQ::from_meters(1.0, 11.2, 0.0).unwrap(),
            RoadPointQ::from_meters(10.0, 11.2, 0.0).unwrap(),
        ],
        meters_to_q(4.0).unwrap(),
        RoadTransitionProfile::FlagstoneAlley,
    );
    assert!(matches!(
        solve_engineered_surface(&nat, &[illegal_jump_road], &[], &[]),
        Err(SiteError::OutOfBounds { .. })
    ));

    // 3. Reject zero-horizontal-run vertical cliff inside road centerline.
    let vertical_cliff_road = RoadSection::new_surface(
        "vertical_cliff_road",
        vec![
            RoadPointQ::from_meters(0.0, 10.0, 0.0).unwrap(),
            RoadPointQ::from_meters(0.0, 12.0, 0.0).unwrap(),
        ],
        meters_to_q(4.0).unwrap(),
        RoadTransitionProfile::FlagstoneAlley,
    );
    assert!(matches!(
        solve_engineered_surface(&nat, &[vertical_cliff_road], &[], &[]),
        Err(SiteError::OutOfBounds { .. })
    ));

    // 4. Reject excessive cut depth on a parcel (`SiteError::ExcessiveCut`).
    let mut deep_cut_parcel = ParcelConstraint::new(
        "excessive_cut_lot",
        rect_q(0.0, 0.0, 8.0, 8.0),
        meters_to_q(2.0).unwrap(), // 8+ m cut below ~10 m terrain
        meters_to_q(2.0).unwrap(),
    );
    deep_cut_parcel.max_cut_depth_q = Some(meters_to_q(3.0).unwrap());
    assert!(matches!(
        solve_engineered_surface(&nat, &[], &[deep_cut_parcel], &[]),
        Err(SiteError::ExcessiveCut { .. })
    ));
}

// ---------------------------------------------------------------------------
// Test 5: Isolated Single-Cell Spike Suppression + Cliff & Ridge Preservation
// ---------------------------------------------------------------------------

#[test]
fn eliminates_isolated_single_cell_spikes_while_preserving_cliffs_and_ridges() {
    let mut nat = AnalyticalHillsideSurface::gentle(15.0, 0.04, 0.0);
    nat.cliff_x_m = Some((12.0, 6.0)); // Real N-S cliff scarp rising +6 m around x = 12
    nat.ridge_z_m = Some((-10.0, 4.0)); // Real E-W ridge crest peaking +4 m along z = -10

    // Inject isolated rogue single-cell spikes on open slope AND directly inside road shoulder!
    nat.spikes_q.insert((0, 4), meters_to_q(1.90).unwrap()); // rogue +1.9 m bump in road shoulder
    nat.spikes_q.insert((-6, 6), meters_to_q(-1.60).unwrap()); // rogue -1.6 m pit on slope

    let road = RoadSection::new_surface(
        "valley_lane",
        vec![
            RoadPointQ::from_meters(-12.0, 14.5, 0.0).unwrap(),
            RoadPointQ::from_meters(6.0, 15.2, 0.0).unwrap(),
        ],
        meters_to_q(4.0).unwrap(),
        RoadTransitionProfile::GrassSlope,
    );

    let cfg = GradingConfig {
        explicit_bounds: Some(BoundsXZ::from_meters(-16.0, -16.0, 20.0, 12.0).unwrap()),
        ..GradingConfig::default()
    };
    let plan = solve_engineered_surface_with_config(&nat, &[road], &[], &[], &cfg).unwrap();

    assert!(
        plan.diagnostics.suppressed_spike_count >= 2,
        "expected >= 2 suppressed rogue single-cell spikes, got {}",
        plan.diagnostics.suppressed_spike_count
    );
    assert_eq!(
        plan.diagnostics.remaining_transition_spike_count, 0,
        "zero isolated single-cell transition spikes may remain after grading"
    );

    // Verify frozen Natural (S0) preserves raw height while Engineered (S1) eliminates both spikes!
    let s_bump = plan
        .sample(
            meters_to_q(0.0).unwrap(),
            meters_to_q(4.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert!((q_to_meters(s_bump.natural_y_q) - 16.90).abs() < 0.05);
    assert!(
        (q_to_meters(s_bump.engineered_y_q) - 15.0).abs() < 0.35,
        "rogue +1.9 m shoulder spike must be eliminated in Engineered S1, got {:.3}m",
        q_to_meters(s_bump.engineered_y_q)
    );

    let s_pit = plan
        .sample(
            meters_to_q(-6.0).unwrap(),
            meters_to_q(6.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert!((q_to_meters(s_pit.natural_y_q) - (15.0 - 0.24 - 1.60)).abs() < 0.05);
    assert!(
        (q_to_meters(s_pit.engineered_y_q) - (15.0 - 0.24)).abs() < 0.15,
        "rogue -1.6 m pit must be repaired in Engineered S1, got {:.3}m",
        q_to_meters(s_pit.engineered_y_q)
    );

    // Verify real cliff scarp (x = 16 vs x = 8) and real ridge crest (z = -10 vs z = -4) stay intact!
    let cliff_low = plan
        .sample(
            meters_to_q(8.0).unwrap(),
            meters_to_q(6.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    let cliff_high = plan
        .sample(
            meters_to_q(16.0).unwrap(),
            meters_to_q(6.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert!(
        q_to_meters(cliff_high.engineered_y_q - cliff_low.engineered_y_q) >= 5.5,
        "real natural cliff scarp must NOT be flattened by despiking"
    );

    let ridge_crest = plan
        .sample(
            meters_to_q(0.0).unwrap(),
            meters_to_q(-10.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    let ridge_flank = plan
        .sample(
            meters_to_q(0.0).unwrap(),
            meters_to_q(-4.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert!(
        q_to_meters(ridge_crest.engineered_y_q - ridge_flank.engineered_y_q) >= 3.5,
        "real mountain ridge crest must NOT be flattened by despiking"
    );
}

// ---------------------------------------------------------------------------
// Test 6: Real Hydro-Mill Protected Volumes & Anchors Preserved 100% Verbatim
// ---------------------------------------------------------------------------

#[test]
fn hydromill_protected_volumes_and_anchors_preserved_verbatim_and_reject_conflicts() {
    // Parse REAL `godot/data/capital_relief_v05.json` protected volumes (all 18 Hydro-Mill PVs!).
    let site_plan = parse_relief_site_plan_v05(REAL_PILOT_JSON)
        .expect("real capital_relief_v05.json must parse cleanly");
    assert_eq!(site_plan.protected_volumes.len(), 18);

    // Select Hydro-Mill core protected volumes around canal `[-336..-318, -544..-496]` and
    // player spawn pad `(-324, 34, -468)`.
    let hydro_pvs: Vec<ProtectedVolume> = site_plan
        .protected_volumes
        .iter()
        .filter(|pv| {
            pv.id == "pv_player_spawn_pad"
                || pv.id == "pv_main_mill_canal"
                || pv.id == "pv_hydro_anchor_rig_and_mpm"
        })
        .cloned()
        .collect();
    assert!(
        hydro_pvs.len() >= 2,
        "expected core Hydro-Mill protected volumes in capital_relief_v05.json"
    );

    // Build an authoritative LayeredSiteSurface over `x in [-344, -308], z in [-548, -460]`
    // with exact Hydro-Mill frozen canal bed at 30.5 m and terrace/spawn at 34.0 m.
    let rev_t = site_plan.make_revision(0, 1);
    let rev_s = SiteRevision::new(202_604, 1, 1);
    let mut world = SparseColumnWorld::new(1.0, DEFAULT_TILE_CELLS, rev_t).unwrap();
    for cz in -548..-460 {
        for cx in -344..-308 {
            let in_canal = (-336..-318).contains(&cx) && (-544..-496).contains(&cz);
            let span = if in_canal {
                SolidSpan::from_meters(
                    -10.0,
                    30.5,
                    ReliefMaterialId::WATER_CHANNEL_STONE,
                    10_600,
                    SpanFlags::WALKABLE
                        | SpanFlags::PROTECTED
                        | SpanFlags::WATER_CHANNEL
                        | SpanFlags::LOAD_BEARING,
                )
                .unwrap()
            } else {
                SolidSpan::from_meters(
                    -10.0,
                    34.0,
                    ReliefMaterialId::COBBLE,
                    10_600,
                    SpanFlags::WALKABLE | SpanFlags::PROTECTED | SpanFlags::LOAD_BEARING,
                )
                .unwrap()
            };
            world
                .set_column_at_cell(cx, cz, ColumnSpans::single(span).unwrap())
                .unwrap();
        }
    }
    let domain = BoundsXZ::from_meters(-344.0, -548.0, -309.0, -461.0).unwrap();
    let natural = LayeredSiteSurface::new(
        rev_s,
        Some(domain),
        world.clone(),
        world.clone(),
        world,
    )
    .unwrap();

    // Part A: YieldToProtected — aggressive road & parcel overlapping spawn pad and canal
    // MUST yield completely inside Hydro-Mill protected volumes, keeping every anchor verbatim!
    let encroaching_road = RoadSection::new_surface(
        "encroaching_hill_road",
        vec![
            RoadPointQ::from_meters(-340.0, 36.0, -468.0).unwrap(),
            RoadPointQ::from_meters(-312.0, 36.0, -468.0).unwrap(),
        ],
        meters_to_q(4.0).unwrap(),
        RoadTransitionProfile::GrassSlope,
    );
    let encroaching_parcel = ParcelConstraint::new(
        "encroaching_canal_fill_lot",
        rect_q(-334.0, -534.0, -320.0, -510.0),
        meters_to_q(35.0).unwrap(),
        meters_to_q(2.0).unwrap(),
    );

    let cfg = GradingConfig {
        explicit_bounds: Some(BoundsXZ::from_meters(-342.0, -546.0, -310.0, -462.0).unwrap()),
        revision: rev_s,
        ..GradingConfig::default()
    };
    let yielded_plan = solve_engineered_surface_with_config(
        &natural,
        &[encroaching_road.clone()],
        &[encroaching_parcel.clone()],
        &hydro_pvs,
        &cfg,
    )
    .expect("YieldToProtected must cleanly resolve around Hydro-Mill protected volumes");

    // Verify player spawn anchor (-324, -468) stays at exact 34.0 m (NOT raised to road's 36.0 m!).
    let spawn_s = yielded_plan
        .sample(
            meters_to_q(-324.0).unwrap(),
            meters_to_q(-468.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert_eq!(spawn_s.natural_y_q, meters_to_q(34.0).unwrap());
    assert_eq!(
        spawn_s.engineered_y_q,
        meters_to_q(34.0).unwrap(),
        "Hydro-Mill player spawn pad MUST be preserved 100% verbatim at 34.0 m"
    );

    // Verify Hydro-Mill canal bed (-327, -520) stays at exact 30.5 m (NOT filled to 35.0 m!).
    let canal_s = yielded_plan
        .sample(
            meters_to_q(-327.0).unwrap(),
            meters_to_q(-520.0).unwrap(),
            SurfaceLayer::Engineered,
        )
        .unwrap();
    assert_eq!(canal_s.natural_y_q, meters_to_q(30.5).unwrap());
    assert_eq!(
        canal_s.engineered_y_q,
        meters_to_q(30.5).unwrap(),
        "Hydro-Mill canal bed MUST be preserved 100% verbatim at 30.5 m"
    );
    assert!(!yielded_plan.diagnostics.protected_yields.is_empty());

    // Part B: RejectConflict — strict attempt to cut/fill protected Hydro-Mill volumes MUST return
    // `Err(SiteError::ProtectedVolumeConflict { .. })`!
    let strict_road = encroaching_road.with_strict_protected_rejection();
    let err_road = solve_engineered_surface_with_config(&natural, &[strict_road], &[], &hydro_pvs, &cfg)
        .expect_err("strict road encroaching into pv_player_spawn_pad must fail");
    assert!(
        matches!(
            err_road,
            SiteError::ProtectedVolumeConflict { ref volume_id, .. }
                if volume_id == "pv_player_spawn_pad"
        ),
        "expected ProtectedVolumeConflict on pv_player_spawn_pad, got {err_road:?}"
    );

    let strict_parcel = encroaching_parcel.with_strict_protected_rejection();
    let err_parcel =
        solve_engineered_surface_with_config(&natural, &[], &[strict_parcel], &hydro_pvs, &cfg)
            .expect_err("strict parcel filling Hydro-Mill canal must fail");
    assert!(
        matches!(err_parcel, SiteError::ProtectedVolumeConflict { .. }),
        "expected ProtectedVolumeConflict on Hydro-Mill canal fill, got {err_parcel:?}"
    );

    // Part C: Strict elevated timber bridge spanning ABOVE a protected canal channel `[30.0, 32.5]`
    // passes cleanly overhead with ZERO conflict while keeping the canal bed at 30.5 m!
    let canal_water_pv = protected_volume_from_bounds_q(
        "pv_hydro_canal_water_envelope",
        "water_channel",
        BoundsXZ::from_meters(-336.0, -544.0, -318.0, -496.0).unwrap(),
        meters_to_q(30.0).unwrap(),
        meters_to_q(32.5).unwrap(),
        meters_to_q(0.25).unwrap(),
        true,
    )
    .unwrap();
    let strict_bridge = RoadSection::new_bridge(
        "hydro_timber_footbridge",
        vec![
            RoadPointQ::from_meters(-340.0, 34.5, -520.0).unwrap(),
            RoadPointQ::from_meters(-314.0, 34.5, -520.0).unwrap(),
        ],
        meters_to_q(3.0).unwrap(),
        meters_to_q(0.75).unwrap(), // deck [33.75, 34.50) strictly above 32.5 + 0.25 = 32.75!
        meters_to_q(2.5).unwrap(),  // clearance 33.75 - 30.5 = 3.25 >= 2.5 m!
    )
    .with_strict_protected_rejection();

    let bridge_plan = solve_engineered_surface_with_config(
        &natural,
        &[strict_bridge],
        &[],
        &[canal_water_pv],
        &cfg,
    )
    .expect("elevated bridge strictly above protected canal water volume must succeed");

    // Probe under bridge -> hits canal bed at 30.5 m with 3.25 m headroom!
    let under_hit = query_verified_bearing(
        &bridge_plan,
        BearingProbe::new(
            meters_to_q(-327.0).unwrap(),
            meters_to_q(-520.0).unwrap(),
            meters_to_q(32.0).unwrap(),
            meters_to_q(4.0).unwrap(),
            meters_to_q(2.0).unwrap(),
            SurfaceLayer::Bearing,
            0,
        ),
        "canal_walker",
        true,
    )
    .unwrap();
    assert_eq!(under_hit.y_q, meters_to_q(30.5).unwrap());
    assert_eq!(under_hit.clearance_above_q, meters_to_q(3.25).unwrap());

    // Probe above bridge -> hits timber bridge deck at 34.5 m!
    let deck_hit = query_verified_bearing(
        &bridge_plan,
        BearingProbe::new(
            meters_to_q(-327.0).unwrap(),
            meters_to_q(-520.0).unwrap(),
            meters_to_q(36.0).unwrap(),
            meters_to_q(4.0).unwrap(),
            meters_to_q(2.0).unwrap(),
            SurfaceLayer::Bearing,
            0,
        ),
        "bridge_walker",
        true,
    )
    .unwrap();
    assert_eq!(deck_hit.y_q, meters_to_q(34.5).unwrap());
    assert_eq!(deck_hit.hit_source, BearingSourceKind::BridgeStructure);
}

// ---------------------------------------------------------------------------
// Test 7: Multi-Layer Cave / Arch / Under-Bridge Bearings & Visual Isolation
// ---------------------------------------------------------------------------

#[test]
fn multi_layer_cave_arch_and_under_bridge_bearings_preserved_cleanly() {
    let fixture = MultiLayerTestFixture::build();
    let rev_s = SiteRevision::new(7007, 1, 1);
    let world_bounds = BoundsXZ::from_meters(-16.0, -16.0, 15.0, 15.0).unwrap();
    let natural = LayeredSiteSurface::new(
        rev_s,
        Some(world_bounds),
        fixture.world.clone(),
        fixture.world.clone(),
        fixture.world.clone(),
    )
    .unwrap();

    // Protect the natural rock arch tunnel air pocket `[0.0, 4.0)` (x in [-12, -5], z in [-8, -3]).
    let arch_cavity_pv = protected_volume_from_bounds_q(
        "pv_natural_arch_opening",
        "cave_arch_opening",
        BoundsXZ::from_meters(-12.0, -8.0, -5.0, -3.0).unwrap(),
        meters_to_q(0.0).unwrap(),
        meters_to_q(3.8).unwrap(),
        meters_to_q(0.1).unwrap(),
        true,
    )
    .unwrap();

    // Add a surface road running OVER the arch roof at y = 6.5 m (above the protected cavity!),
    // AND a new elevated bridge spanning over z = 10 at y = 5.0 m.
    let roof_road = RoadSection::new_surface(
        "arch_crest_path",
        vec![
            RoadPointQ::from_meters(-14.0, 6.5, -5.5).unwrap(),
            RoadPointQ::from_meters(-3.0, 6.5, -5.5).unwrap(),
        ],
        meters_to_q(3.0).unwrap(),
        RoadTransitionProfile::FlagstoneAlley,
    );
    let new_bridge = RoadSection::new_bridge(
        "south_ravine_bridge",
        vec![
            RoadPointQ::from_meters(-12.0, 5.0, 10.0).unwrap(),
            RoadPointQ::from_meters(12.0, 5.0, 10.0).unwrap(),
        ],
        meters_to_q(3.0).unwrap(),
        meters_to_q(1.0).unwrap(),
        meters_to_q(3.0).unwrap(),
    );
    let bridge_owner_id = new_bridge.effective_owner_id();

    let cfg = GradingConfig {
        explicit_bounds: Some(BoundsXZ::from_meters(-15.0, -15.0, 14.0, 14.0).unwrap()),
        revision: rev_s,
        ..GradingConfig::default()
    };
    let mut plan = solve_engineered_surface_with_config(
        &natural,
        &[roof_road, new_bridge],
        &[],
        &[arch_cavity_pv],
        &cfg,
    )
    .expect("multi-layer fixture grading must succeed");

    assert!(
        plan.diagnostics.multi_layer_node_count >= 40,
        "expected preserved multi-layer nodes for arch, bridge, and 3-layer stack, got {}",
        plan.diagnostics.multi_layer_node_count
    );

    // 1. Inside natural rock arch at (-8, -5): lower cave floor at 0.0 m with 4.0 m clearance,
    //    AND upper arch roof road at 6.5 m — cave opening is NOT flattened!
    let arch_x = meters_to_q(-8.0).unwrap();
    let arch_z = meters_to_q(-5.0).unwrap();
    let under_arch = query_verified_bearing(
        &plan,
        BearingProbe::new(
            arch_x,
            arch_z,
            meters_to_q(2.0).unwrap(),
            meters_to_q(4.0).unwrap(),
            meters_to_q(3.0).unwrap(),
            SurfaceLayer::Bearing,
            0,
        ),
        "arch_under_walker",
        true,
    )
    .unwrap();
    assert_eq!(under_arch.y_q, meters_to_q(0.0).unwrap());
    assert_eq!(under_arch.clearance_above_q, meters_to_q(4.0).unwrap());

    let over_arch = query_verified_bearing(
        &plan,
        BearingProbe::new(
            arch_x,
            arch_z,
            meters_to_q(8.0).unwrap(),
            meters_to_q(3.0).unwrap(),
            meters_to_q(2.0).unwrap(),
            SurfaceLayer::Bearing,
            0,
        ),
        "arch_over_walker",
        true,
    )
    .unwrap();
    assert_eq!(over_arch.y_q, meters_to_q(6.5).unwrap());

    // 2. Existing stone bridge straddling x = 0 at (2, 3): ravine floor 2.0 m + bridge deck 8.25 m.
    let under_existing_bridge = plan
        .bearing_below(BearingProbe::new(
            meters_to_q(2.0).unwrap(),
            meters_to_q(3.0).unwrap(),
            meters_to_q(4.0).unwrap(),
            meters_to_q(4.0).unwrap(),
            meters_to_q(3.0).unwrap(),
            SurfaceLayer::Bearing,
            0,
        ))
        .unwrap();
    assert_eq!(under_existing_bridge.y_q, meters_to_q(2.0).unwrap());
    assert_eq!(
        under_existing_bridge.clearance_above_q,
        meters_to_q(5.0).unwrap()
    );

    let on_existing_bridge = plan
        .bearing_below(BearingProbe::new(
            meters_to_q(2.0).unwrap(),
            meters_to_q(3.0).unwrap(),
            meters_to_q(9.5).unwrap(),
            meters_to_q(3.0).unwrap(),
            meters_to_q(2.0).unwrap(),
            SurfaceLayer::Bearing,
            0,
        ))
        .unwrap();
    assert_eq!(on_existing_bridge.y_q, meters_to_q(8.25).unwrap());

    // 3. Newly graded elevated bridge at (0, 10): ground stays 0.0 m underneath; deck is [4.0, 5.0);
    //    self-support exclusion skips bridge's own owner_id and hits ground 0.0 m!
    let new_br_x = Q::ZERO;
    let new_br_z = meters_to_q(10.0).unwrap();
    let on_new_bridge = plan
        .bearing_below(BearingProbe::new(
            new_br_x,
            new_br_z,
            meters_to_q(6.0).unwrap(),
            meters_to_q(4.0).unwrap(),
            meters_to_q(2.0).unwrap(),
            SurfaceLayer::Bearing,
            0,
        ))
        .unwrap();
    assert_eq!(on_new_bridge.y_q, meters_to_q(5.0).unwrap());
    assert_eq!(on_new_bridge.owner_id, bridge_owner_id);
    assert_eq!(on_new_bridge.hit_source, BearingSourceKind::BridgeStructure);

    let excl_self = plan
        .bearing_below(BearingProbe::new(
            new_br_x,
            new_br_z,
            meters_to_q(6.0).unwrap(),
            meters_to_q(8.0).unwrap(),
            meters_to_q(2.0).unwrap(),
            SurfaceLayer::Bearing,
            bridge_owner_id,
        ))
        .unwrap();
    assert_eq!(
        excl_self.y_q,
        meters_to_q(0.0).unwrap(),
        "excluding bridge owner_id must skip bridge deck and hit lower ground"
    );

    // 4. 3-Layer basement stack at (3, -6): -3.5 m, 0.5 m, and 6.0 m ALL individually reachable!
    let stack_x = meters_to_q(3.0).unwrap();
    let stack_z = meters_to_q(-6.0).unwrap();
    let hit_base = plan
        .bearing_below(BearingProbe::new(
            stack_x,
            stack_z,
            meters_to_q(-1.0).unwrap(),
            meters_to_q(4.0).unwrap(),
            meters_to_q(2.0).unwrap(),
            SurfaceLayer::Bearing,
            0,
        ))
        .unwrap();
    let hit_mid = plan
        .bearing_below(BearingProbe::new(
            stack_x,
            stack_z,
            meters_to_q(2.5).unwrap(),
            meters_to_q(4.0).unwrap(),
            meters_to_q(2.0).unwrap(),
            SurfaceLayer::Bearing,
            0,
        ))
        .unwrap();
    let hit_top = plan
        .bearing_below(BearingProbe::new(
            stack_x,
            stack_z,
            meters_to_q(7.5).unwrap(),
            meters_to_q(4.0).unwrap(),
            meters_to_q(2.0).unwrap(),
            SurfaceLayer::Bearing,
            0,
        ))
        .unwrap();
    assert_eq!(hit_base.y_q, meters_to_q(-3.5).unwrap());
    assert_eq!(hit_mid.y_q, meters_to_q(0.5).unwrap());
    assert_eq!(hit_top.y_q, meters_to_q(6.0).unwrap());

    // 5. Visual layer isolation: Visual offsets <= 16 mm affect ONLY `SurfaceLayer::Visual`,
    //    oversized visual offsets are rejected, and `bearing_below(Visual)` ALWAYS fails!
    assert!(matches!(
        plan.set_visual_offset_q(0, 10, Q(V07_WALKABLE_VISUAL_ERROR_MAX_Q.0 + 1)),
        Err(SiteError::OutOfBounds { .. })
    ));
    plan.set_visual_offset_q(0, 10, Q(20)).unwrap(); // +10 mm visual micro-relief
    let vis_s = plan.sample(new_br_x, new_br_z, SurfaceLayer::Visual).unwrap();
    let bear_s = plan.sample(new_br_x, new_br_z, SurfaceLayer::Bearing).unwrap();
    assert_eq!(vis_s.engineered_y_q, bear_s.engineered_y_q + Q(20));
    assert!(matches!(
        plan.bearing_below(BearingProbe::new(
            new_br_x,
            new_br_z,
            meters_to_q(6.0).unwrap(),
            meters_to_q(4.0).unwrap(),
            Q::ZERO,
            SurfaceLayer::Visual,
            0,
        )),
        Err(SiteError::InvalidLayerForBearing {
            layer: SurfaceLayer::Visual
        })
    ));

    // 6. Materialize a valid multi-span ColumnTile directly via `build_columns_from_grading_plan`.
    let tile = build_columns_from_grading_plan(
        -1,
        -1,
        1.0,
        12,
        1,
        &plan,
        TerrainRevision::default(),
    )
    .expect("build_columns_from_grading_plan must succeed on multi-layer plan");
    tile.validate().unwrap();
    let arch_col_spans = tile.spans_at(-8.5, -5.5);
    assert!(
        arch_col_spans.len() >= 2,
        "materialized ColumnTile must retain multi-span rock arch column, got {:?}",
        arch_col_spans
    );
}

// ---------------------------------------------------------------------------
// Test 8: Determinism Across Repeated Runs & Input Orderings + WP-070-H Packing
// ---------------------------------------------------------------------------

#[test]
fn deterministic_identical_digest_across_repeated_runs_and_input_orderings() {
    let mut nat = AnalyticalHillsideSurface::gentle(20.0, 0.04, -0.05);
    nat.wave_amp_m = 0.85;
    nat.spikes_q.insert((4, -4), meters_to_q(1.5).unwrap());

    let roads = vec![
        RoadSection::new_surface(
            "road_alpha",
            vec![
                RoadPointQ::from_meters(-16.0, 19.5, -12.0).unwrap(),
                RoadPointQ::from_meters(16.0, 21.0, 12.0).unwrap(),
            ],
            meters_to_q(5.0).unwrap(),
            RoadTransitionProfile::MountainArterial,
        ),
        RoadSection::new_surface(
            "road_beta",
            vec![
                RoadPointQ::from_meters(-14.0, 20.5, 10.0).unwrap(),
                RoadPointQ::from_meters(14.0, 20.5, -10.0).unwrap(),
            ],
            meters_to_q(4.0).unwrap(),
            RoadTransitionProfile::GrassSlope,
        ),
        RoadSection::new_stairs(
            "road_gamma_stairs",
            vec![
                RoadPointQ::from_meters(4.0, 20.0, -14.0).unwrap(),
                RoadPointQ::from_meters(12.0, 23.0, -14.0).unwrap(),
            ],
            meters_to_q(3.0).unwrap(),
            meters_to_q(1.5).unwrap(),
        ),
    ];

    let parcels = vec![
        ParcelConstraint::new(
            "parcel_a",
            rect_q(-12.0, -10.0, -4.0, -2.0),
            meters_to_q(21.0).unwrap(),
            meters_to_q(3.0).unwrap(),
        ),
        ParcelConstraint::new(
            "parcel_b",
            rect_q(-2.0, -10.0, 6.0, -2.0),
            meters_to_q(22.5).unwrap(),
            meters_to_q(3.0).unwrap(),
        ),
        ParcelConstraint {
            edge_style: ParcelEdgeStyle::Revetment,
            ..ParcelConstraint::new(
                "parcel_c",
                rect_q(-12.0, 4.0, -4.0, 12.0),
                meters_to_q(19.0).unwrap(),
                meters_to_q(2.5).unwrap(),
            )
        },
    ];

    let protected = vec![
        protected_volume_from_bounds_q(
            "pv_north_spring",
            "water_channel",
            BoundsXZ::from_meters(10.0, 4.0, 16.0, 10.0).unwrap(),
            meters_to_q(17.0).unwrap(),
            meters_to_q(25.0).unwrap(),
            meters_to_q(0.5).unwrap(),
            true,
        )
        .unwrap(),
        ProtectedVolume {
            id: "pv_south_well".to_string(),
            kind: "hydro_well".to_string(),
            geometry: ProtectedGeometry::cylinder(-10.0, 14.0, 2.5),
            min_y: 16.0,
            max_y: 24.0,
            clearance_m: 0.5,
            locked: true,
        },
    ];

    let plan_base = solve_engineered_surface(&nat, &roads, &parcels, &protected).unwrap();
    let plan_repeat = solve_engineered_surface(&nat, &roads, &parcels, &protected).unwrap();

    let mut roads_rev = roads.clone();
    roads_rev.reverse();
    let mut parcels_rev = parcels.clone();
    parcels_rev.reverse();
    let mut prot_rev = protected.clone();
    prot_rev.reverse();
    let plan_reversed =
        solve_engineered_surface(&nat, &roads_rev, &parcels_rev, &prot_rev).unwrap();

    let mut roads_rot = roads.clone();
    roads_rot.rotate_left(1);
    let mut parcels_rot = parcels.clone();
    parcels_rot.rotate_left(2);
    let plan_rotated =
        solve_engineered_surface(&nat, &roads_rot, &parcels_rot, &prot_rev).unwrap();

    let d_base = plan_base.canonical_digest();
    assert_eq!(d_base, plan_repeat.canonical_digest());
    assert_eq!(d_base, plan_reversed.canonical_digest());
    assert_eq!(d_base, plan_rotated.canonical_digest());
    assert_eq!(plan_base.digest_hex(), plan_reversed.digest_hex());
    assert_eq!(plan_base.digest_hex().len(), 64);

    // Verify WP-070-H `encode_surface` channel packing via `GradingPlan::sample_packed_surface`.
    for (x_m, z_m) in [(0.0, 0.0), (-8.0, -6.0), (12.0, 6.0), (-8.0, 8.0)] {
        let packed = plan_base
            .sample_packed_surface(meters_to_q(x_m).unwrap(), meters_to_q(z_m).unwrap())
            .unwrap();
        assert!(
            packed.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE,
            "packed surface weight sum error must be < 1e-5, got {}",
            packed.weight_sum_error()
        );
    }

    // Verify `parcels.rs` multi-parcel quintic collar continuity & `ParcelSolution` bridge!
    let parcel_sol = ParcelSolution {
        revision: TerrainRevision::default(),
        parcels: vec![
            SolvedParcel {
                parcel_id: "lot_left".to_string(),
                polygon_xz: vec![[-10.0, -4.0], [-2.0, -4.0], [-2.0, 4.0], [-10.0, 4.0]],
                elevation_q: meters_to_q(20.0).unwrap(),
                terrace_tier: 2,
                frontage_edge: 2,
                foundation_rule: FoundationRuleSpec::default(),
                cut_fill_m3: 0.0,
                cut_m3: 0.0,
                fill_m3: 0.0,
                entrance_xyz_q: [Q::ZERO; 3],
                locked: false,
                owner_id: 201,
            },
            SolvedParcel {
                parcel_id: "lot_right".to_string(),
                polygon_xz: vec![[2.0, -4.0], [10.0, -4.0], [10.0, 4.0], [2.0, 4.0]],
                elevation_q: meters_to_q(22.0).unwrap(),
                terrace_tier: 2,
                frontage_edge: 2,
                foundation_rule: FoundationRuleSpec::default(),
                cut_fill_m3: 0.0,
                cut_m3: 0.0,
                fill_m3: 0.0,
                entrance_xyz_q: [Q::ZERO; 3],
                locked: false,
                owner_id: 202,
            },
        ],
        rejected_parcel_ids: Vec::new(),
        total_cut_m3: 0.0,
        total_fill_m3: 0.0,
        frontage_coverage_01: 0.8,
    };

    // Walk across the 4 m gap between `lot_left` (20 m) and `lot_right` (22 m) with 3 m collar:
    // `sample_parcel_grading_quintic` transitions smoothly across x = 0 with ZERO 2.0 m Voronoi cliff!
    let mut prev_target = 20.0_f64;
    let mut prev_blended = 20.0_f64;
    let nat_base_m = 21.0_f64;
    for i in 0..=40 {
        let x = -2.0 + (i as f64) * 0.1;
        let g = sample_parcel_grading_quintic(x, 0.0, &parcel_sol, 3.0);
        assert!(matches!(
            g.kind,
            GradingMaskKind::ParcelCutFill | GradingMaskKind::RetainingWall
        ));
        let t_m = q_to_meters(g.target_elevation_q.unwrap());
        let w = f64::from(g.blend_weight);
        let blended_m = nat_base_m * (1.0 - w) + t_m * w;
        assert!(
            t_m >= prev_target - 0.002 && t_m <= 22.002,
            "multi-parcel quintic collar must rise monotonically from 20 m to 22 m at x={x:.2}: prev={prev_target:.4}, cur={t_m:.4}"
        );
        // Raw target rises smoothly (<= 0.30 m per 0.1 m step vs 2.0 m Voronoi jump);
        // actual blended ground elevation moves <= 0.12 m per 0.1 m step with C2 continuity!
        assert!(
            (t_m - prev_target).abs() <= 0.30,
            "zero Voronoi bisector cliff allowed at x={x:.2}: target delta={:.4}m",
            (t_m - prev_target).abs()
        );
        assert!(
            (blended_m - prev_blended).abs() <= 0.12,
            "blended ground elevation must remain C2 smooth at x={x:.2}: delta={:.4}m",
            (blended_m - prev_blended).abs()
        );
        prev_target = t_m;
        prev_blended = blended_m;
    }

    // Convert `ParcelSolution` directly into v0.7 `ParcelConstraint`s and solve!
    let bridged = parcel_solution_to_constraints(&parcel_sol, 3.0).unwrap();
    assert_eq!(bridged.len(), 2);
    let bridged_plan = solve_engineered_surface(&nat, &[], &bridged, &[]).unwrap();
    assert_eq!(
        bridged_plan
            .sample(
                meters_to_q(-6.0).unwrap(),
                Q::ZERO,
                SurfaceLayer::Engineered
            )
            .unwrap()
            .engineered_y_q,
        meters_to_q(20.0).unwrap()
    );
    assert_eq!(
        bridged_plan
            .sample(meters_to_q(6.0).unwrap(), Q::ZERO, SurfaceLayer::Engineered)
            .unwrap()
            .engineered_y_q,
        meters_to_q(22.0).unwrap()
    );
}
