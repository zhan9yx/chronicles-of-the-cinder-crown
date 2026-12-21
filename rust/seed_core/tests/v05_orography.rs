//! WP-050-D verification suite for v0.5.0 Macro Orography:
//! two-stage domain-warped 5-octave Ridged Multifractal, directional `RidgeSpline` modulation,
//! 3-mode `CliffEdgeSpec` transitions, south coastal headland cliffs, northern alpine peaks
//! with Citadel contrast saddle, strata terracing, cross-tile continuity, and v0.4 compatibility.

use std::time::Instant;

use seed_core::relief::fixtures::sample_hydromill_pilot_site_plan;
use seed_core::relief::orography::{
    OrographyField, domain_warp_2stage, ridged_multifractal_5oct, sample_macro, strata_terrace,
};
use seed_core::relief::{
    BoundaryMode, CliffEdgeSpec, CliffProfileSpec, LithologyId, MacroField, ReliefSitePlan,
    RidgeSpline, V05_GENERATOR_VERSION, V05_SITE_PLAN_VERSION,
};
use seed_core::world_gen::{
    BiomeKind, CapitalGradingField, WorldGen, evaluate_multi_noise_terrain,
};

fn minimal_clean_plan() -> ReliefSitePlan {
    let plan = ReliefSitePlan {
        schema_version: V05_SITE_PLAN_VERSION,
        generator_version: V05_GENERATOR_VERSION,
        coordinate_space: "godot_world_m".to_string(),
        base_plan: "res://data/capital_site_plan.json".to_string(),
        region_id: "orography_unit_test".to_string(),
        bounds_xz: [-1000.0, -1000.0, 1000.0, 1000.0],
        legacy_terrace_cuts: Vec::new(),
        protected_volumes: Vec::new(),
        ridge_splines: Vec::new(),
        watershed_outlets: Vec::new(),
        cliff_edges: Vec::new(),
        road_graph: Default::default(),
        parcels: Vec::new(),
        building_bindings: Vec::new(),
        view_corridors: Vec::new(),
        habitat_zones: Vec::new(),
    };
    plan.validate().expect("minimal plan valid");
    plan
}

#[test]
fn multi_seed_determinism_and_free_vs_struct_bit_exactness() {
    let plan = sample_hydromill_pilot_site_plan();
    let seeds = [202_604_u64, 777_888_u64, 42_u64, 0x5EED_C0DE_0001_u64];

    let probe_points: &[(f64, f64)] = &[
        (-430.0, -426.0),  // South coastal cliff west
        (-365.0, -420.0),  // Inner west headland
        (-327.0, -470.0),  // Hydro-Mill south plateau
        (-280.0, -415.0),  // East mill bluff
        (0.0, 0.0),        // Exact world origin
        (-0.5, -0.5),      // Negative quadrant near origin
        (192.0, -1144.0),  // Citadel L18 base
        (-340.0, -2960.0), // Northern alpine main peak
        (1320.0, -2420.0), // Citadel contrast saddle
        (-1200.0, -2860.0),// NW sovereign alpine spine
        (1400.0, 450.0),   // Southern bay/headland fringe
    ];

    for &seed in &seeds {
        let field = OrographyField::new(seed, plan.clone());
        let wg = WorldGen::new(seed, [0, 0], 48);

        for &(x, z) in probe_points {
            let a = sample_macro(seed, x, z, &plan);
            let b = field.sample_macro(x, z);
            let c = wg.sample_v05_macro(x, z, &plan);
            let elev_only = field.sample_elevation_only(x, z);

            assert_eq!(a.elevation.to_bits(), b.elevation.to_bits());
            assert_eq!(a.elevation.to_bits(), c.elevation.to_bits());
            assert_eq!(a.elevation.to_bits(), elev_only.to_bits());
            assert_eq!(a.ridge_weight.to_bits(), b.ridge_weight.to_bits());
            assert_eq!(a.cliff_mask.to_bits(), b.cliff_mask.to_bits());
            assert_eq!(a.lithology, b.lithology);
            assert_eq!(a.fault_offset.to_bits(), b.fault_offset.to_bits());
            assert_eq!(a.strata_phase.to_bits(), b.strata_phase.to_bits());
            assert_eq!(a.slope_2m.to_bits(), b.slope_2m.to_bits());
            assert_eq!(a.slope_6m.to_bits(), b.slope_6m.to_bits());
            assert_eq!(a.wetness.to_bits(), b.wetness.to_bits());
            assert_eq!(a.boundary_mode, b.boundary_mode);

            assert!(a.elevation.is_finite());
            assert!((0.0..=1.0).contains(&a.ridge_weight));
            assert!((0.0..=1.0).contains(&a.cliff_mask));
            assert!((0.0..=1.0).contains(&a.strata_phase));
            assert!((0.0..=1.0).contains(&a.wetness));
            assert!(a.slope_2m.is_finite() && a.slope_2m >= 0.0);
            assert!(a.slope_6m.is_finite() && a.slope_6m >= 0.0);
            assert!(a.fault_offset.is_finite());
        }
    }

    // Distinct seeds must produce genuinely distinct macro terrain elevations.
    let f_a = OrographyField::new(seeds[0], plan.clone());
    let f_b = OrographyField::new(seeds[1], plan);
    let mut diverged = 0_usize;
    let mut total = 0_usize;
    for gx in (-1600..=1600).step_by(200) {
        for gz in (-3200..=400).step_by(200) {
            let ha = f_a.sample_elevation_only(f64::from(gx), f64::from(gz));
            let hb = f_b.sample_elevation_only(f64::from(gx), f64::from(gz));
            if (ha - hb).abs() > 0.5 {
                diverged += 1;
            }
            total += 1;
        }
    }
    assert!(
        diverged * 100 >= total * 70,
        "different seeds must produce distinct macro relief ({diverged}/{total})"
    );
}

#[test]
fn cross_tile_and_negative_zero_boundary_continuity() {
    let plan = sample_hydromill_pilot_site_plan();
    let field = OrographyField::new(202_604, plan.clone());

    // Tile edge lines including x=0, z=0, +-32m, -320m, -416m.
    let boundaries_x = [-448.0, -320.0, -32.0, 0.0, 32.0, 320.0];
    let boundaries_z = [-448.0, -416.0, -320.0, -32.0, 0.0, 32.0];
    let eps = 0.01_f64;

    for &bx in &boundaries_x {
        for z_i in (-480..=96).step_by(16) {
            let z = f64::from(z_i);
            // Exact shared edge sampled twice (simulating tile N right edge vs tile N+1 left edge).
            let exact_l = sample_macro(202_604, bx, z, &plan);
            let exact_r = field.sample_macro(bx, z);
            assert_eq!(exact_l.elevation.to_bits(), exact_r.elevation.to_bits());
            assert_eq!(exact_l.slope_2m.to_bits(), exact_r.slope_2m.to_bits());
            assert_eq!(exact_l.slope_6m.to_bits(), exact_r.slope_6m.to_bits());

            // Continuous across +-1 cm with zero seam discontinuity.
            let left = field.sample_macro(bx - eps, z);
            let right = field.sample_macro(bx + eps, z);
            let dh = (right.elevation - left.elevation).abs();
            let max_expected = (f64::from(exact_l.slope_2m.max(exact_l.slope_6m)) + 2.0) * (2.0 * eps) + 0.25;
            assert!(
                dh <= max_expected,
                "X boundary seam at ({bx}, {z}): dh={dh:.4}m > max_expected={max_expected:.4}m"
            );
        }
    }

    for &bz in &boundaries_z {
        for x_i in (-480..=96).step_by(16) {
            let x = f64::from(x_i);
            let exact_n = sample_macro(202_604, x, bz, &plan);
            let exact_s = field.sample_macro(x, bz);
            assert_eq!(exact_n.elevation.to_bits(), exact_s.elevation.to_bits());

            let north = field.sample_macro(x, bz - eps);
            let south = field.sample_macro(x, bz + eps);
            let dh = (south.elevation - north.elevation).abs();
            let max_expected = (f64::from(exact_n.slope_2m.max(exact_n.slope_6m)) + 2.0) * (2.0 * eps) + 0.25;
            assert!(
                dh <= max_expected,
                "Z boundary seam at ({x}, {bz}): dh={dh:.4}m > max_expected={max_expected:.4}m"
            );
        }
    }

    // Non-finite input guard: never panics or emits NaN/Inf.
    let nan_s = field.sample_macro(f64::NAN, f64::INFINITY);
    assert!(nan_s.elevation.is_finite());
    assert!(nan_s.slope_2m.is_finite() && nan_s.slope_6m.is_finite());
}

#[test]
fn ridged_multifractal_and_strata_terrace_math_properties() {
    let seed = 202_604_u64;
    let mut min_r = f64::INFINITY;
    let mut max_r = f64::NEG_INFINITY;
    let mut high_crests = 0_usize;
    let mut deep_valleys = 0_usize;

    for gx in (-1200..=1200).step_by(24) {
        for gz in (-1200..=1200).step_by(24) {
            let x = f64::from(gx);
            let z = f64::from(gz);
            let (wx, wz) = domain_warp_2stage(seed, x, z, 0);
            assert!((wx - x).abs() <= 79.0001);
            assert!((wz - z).abs() <= 79.0001);

            let r = ridged_multifractal_5oct(seed, x, z, 240.0, 0x1234);
            assert!((0.0..=1.0).contains(&r));
            min_r = min_r.min(r);
            max_r = max_r.max(r);
            if r > 0.72 {
                high_crests += 1;
            }
            if r < 0.25 {
                deep_valleys += 1;
            }
        }
    }
    assert!(
        max_r - min_r > 0.65,
        "5-octave ridged multifractal must span wide dynamic range (min={min_r:.3}, max={max_r:.3})"
    );
    assert!(high_crests > 100, "must produce sharp ridge crests (got {high_crests})");
    assert!(deep_valleys > 100, "must produce eroded deep valleys (got {deep_valleys})");

    // Verify Spec §3.2 strata terracing is continuous and monotonic across bed boundaries.
    for bed_t in [1.5_f64, 2.5, 3.0, 5.0] {
        let mut prev_h = f64::NEG_INFINITY;
        for step in -200..=400 {
            let h = f64::from(step) * 0.05;
            let (hp, phase) = strata_terrace(h, 0.35, bed_t, 0.85);
            assert!((0.0..1.0).contains(&phase));
            assert!(
                hp >= prev_h - 1e-12,
                "strata_terrace must be monotonically non-decreasing (t={bed_t}, h={h}, prev={prev_h}, cur={hp})"
            );
            prev_h = hp;
        }
    }
}

#[test]
fn south_coastal_headland_steep_cliffs_and_three_drops() {
    let plan = sample_hydromill_pilot_site_plan();
    let seeds = [202_604_u64, 777_888_u64, 42_u64];

    for &seed in &seeds {
        let field = OrographyField::new(seed, plan.clone());

        // 1. Measure steep cliff area fraction (>= 45 deg, i.e. slope >= 1.0) in the south coastal
        //    cliff belt across the three headlands (excluding the open harbor ship sightline cove
        //    x in [-342, -310] and walkable east Market shoulder x > -248).
        let headland_x_bands: &[(i32, i32, &str)] = &[
            (-452, -400, "outer_west_promontory"),
            (-386, -348, "inner_west_headland"),
            (-304, -252, "east_mill_headland"),
        ];

        let mut total_belt_cells = 0_usize;
        let mut steep_45_cells_2m = 0_usize;
        let mut steep_45_cells_6m = 0_usize;
        let mut max_slope_deg = 0.0_f64;
        let mut qualifying_bluffs = 0_usize;
        let mut bluff_drop_summary: Vec<String> = Vec::new();

        for &(x0, x1, label) in headland_x_bands {
            let mut best_bluff_drop_m = 0.0_f64;
            let mut best_bluff_run_m = 0.0_f64;
            let mut best_bluff_angle_deg = 0.0_f64;

            for xi in (x0..=x1).step_by(2) {
                let x = f64::from(xi);

                // Measure cliff belt steep fraction along the primary & lower coastal bluff zone (z in -436..-382).
                for zi in (-436..=-382).step_by(2) {
                    let z = f64::from(zi);
                    let s = field.sample_macro(x, z);
                    total_belt_cells += 1;
                    let deg_2m = f64::from(s.slope_2m).atan().to_degrees();
                    let deg_6m = f64::from(s.slope_6m).atan().to_degrees();
                    if deg_2m >= 45.0 {
                        steep_45_cells_2m += 1;
                    }
                    if deg_6m >= 45.0 {
                        steep_45_cells_6m += 1;
                    }
                    max_slope_deg = max_slope_deg.max(deg_2m);
                }

                // Walk north-to-south at 1 m steps across z in -446..-360 to find the steepest
                // continuous cliff drop (consecutive 1 m steps with local slope >= 45 deg or drop >= 0.85 m/m).
                let mut cur_drop = 0.0_f64;
                let mut cur_run = 0.0_f64;
                let mut prev_h = field.sample_elevation_only(x, -446.0);
                for zi in -445..=-360 {
                    let z = f64::from(zi);
                    let h = field.sample_elevation_only(x, z);
                    let step_drop = prev_h - h;
                    if step_drop >= 0.80 {
                        cur_drop += step_drop;
                        cur_run += 1.0;
                        if cur_drop > best_bluff_drop_m {
                            best_bluff_drop_m = cur_drop;
                            best_bluff_run_m = cur_run;
                            best_bluff_angle_deg = (cur_drop / cur_run.max(1.0)).atan().to_degrees();
                        }
                    } else {
                        cur_drop = 0.0;
                        cur_run = 0.0;
                    }
                    prev_h = h;
                }
            }

            if best_bluff_drop_m >= 12.0 && best_bluff_run_m <= 15.0 && best_bluff_angle_deg >= 55.0
            {
                qualifying_bluffs += 1;
            }
            bluff_drop_summary.push(format!(
                "{label}: drop={best_bluff_drop_m:.2}m over {best_bluff_run_m:.0}m ({best_bluff_angle_deg:.1} deg)"
            ));
        }

        let frac_2m = (steep_45_cells_2m as f64) / (total_belt_cells as f64);
        let frac_6m = (steep_45_cells_6m as f64) / (total_belt_cells as f64);

        // Verify central harbor ship sightline cove stays open (lower than flanking headlands).
        let cove_h = field.sample_elevation_only(-327.0, -408.0);
        let west_rim_h = field.sample_elevation_only(-365.0, -430.0);
        let east_rim_h = field.sample_elevation_only(-278.0, -424.0);

        println!(
            "seed={seed} south headland: >=45deg frac_2m={:.1}%, frac_6m={:.1}%, max_slope={:.1} deg, bluffs=[{}], cove_h={:.1}m vs rims=({:.1}m,{:.1}m)",
            frac_2m * 100.0,
            frac_6m * 100.0,
            max_slope_deg,
            bluff_drop_summary.join("; "),
            cove_h,
            west_rim_h,
            east_rim_h,
        );

        assert!(
            frac_2m >= 0.30,
            "seed={seed}: south cliff belt >=45 deg fraction (2m) must be >= 30%, got {:.1}%",
            frac_2m * 100.0
        );
        assert!(
            frac_6m >= 0.30,
            "seed={seed}: south cliff belt >=45 deg fraction (6m) must be >= 30%, got {:.1}%",
            frac_6m * 100.0
        );
        assert!(
            (55.0..=86.5).contains(&max_slope_deg),
            "seed={seed}: coastal headland max slope must be crisp 55-85 deg rock cliff, got {max_slope_deg:.1} deg"
        );
        assert!(
            qualifying_bluffs >= 3,
            "seed={seed}: must have >= 3 distinct south-bluff drops >= 12 m (got {qualifying_bluffs}): {:?}",
            bluff_drop_summary
        );
        assert!(
            cove_h + 12.0 < west_rim_h.min(east_rim_h),
            "seed={seed}: central harbor sightline cove ({cove_h:.1}m) must stay open below flanking headland rims ({west_rim_h:.1}m, {east_rim_h:.1}m)"
        );
    }
}

#[test]
fn three_explicit_boundary_modes_natural_retaining_walkable() {
    let mut plan = minimal_clean_plan();

    // Place three isolated 24 m drop edges along the coastal bench (z = -390, where natural
    // ground naturally descends toward the southern bay) so each BoundaryMode is verified cleanly
    // on its own contract (top = 34 m North, toe = 10 m South).
    plan.cliff_edges = vec![
        CliffEdgeSpec {
            id: "test_natural_cliff".to_string(),
            polyline_xz: vec![[300.0, -390.0], [380.0, -390.0]],
            mode: BoundaryMode::NaturalCliff,
            top_profile: CliffProfileSpec {
                elevation_m: Some(34.0),
                influence_width_m: 7.0,
                slope_deg: 75.0,
                overhang_depth_m: 2.0,
                strata_strength: 0.85,
                preset: Some("sharp_rim".to_string()),
            },
            toe_profile: CliffProfileSpec {
                elevation_m: Some(10.0),
                influence_width_m: 8.0,
                slope_deg: 36.0,
                overhang_depth_m: 0.0,
                strata_strength: 0.45,
                preset: Some("talus_toe".to_string()),
            },
            material: "coastal_limestone".to_string(),
        },
        CliffEdgeSpec {
            id: "test_retaining_wall".to_string(),
            polyline_xz: vec![[500.0, -390.0], [580.0, -390.0]],
            mode: BoundaryMode::RetainingWall,
            top_profile: CliffProfileSpec {
                elevation_m: Some(34.0),
                influence_width_m: 1.8,
                slope_deg: 86.0,
                overhang_depth_m: 0.0,
                strata_strength: 0.15,
                preset: Some("masonry_coping".to_string()),
            },
            toe_profile: CliffProfileSpec {
                elevation_m: Some(10.0),
                influence_width_m: 3.0,
                slope_deg: 0.0,
                overhang_depth_m: 0.0,
                strata_strength: 0.0,
                preset: None,
            },
            material: "retaining_masonry".to_string(),
        },
        CliffEdgeSpec {
            id: "test_walkable_bank".to_string(),
            polyline_xz: vec![[700.0, -390.0], [780.0, -390.0]],
            mode: BoundaryMode::WalkableBank,
            top_profile: CliffProfileSpec {
                elevation_m: Some(34.0),
                influence_width_m: 20.0,
                slope_deg: 14.0,
                overhang_depth_m: 0.0,
                strata_strength: 0.0,
                preset: Some("walkable_shoulder".to_string()),
            },
            toe_profile: CliffProfileSpec {
                elevation_m: Some(10.0),
                influence_width_m: 20.0,
                slope_deg: 14.0,
                overhang_depth_m: 0.0,
                strata_strength: 0.0,
                preset: None,
            },
            material: "alluvial_silt".to_string(),
        },
    ];
    plan.validate().expect("3-mode test plan valid");

    let field = OrographyField::new(202_604, plan);

    // 1. NaturalCliff: crisp 3-12 m face, 55-85 deg peak slope, CoastalCliff, high cliff_mask.
    let mut nat_max_deg = 0.0_f64;
    let mut nat_steep_width = 0_usize;
    let mut nat_mode_seen = false;
    let mut nat_lith_seen = false;
    for dz in -4..=16 {
        let s = field.sample_macro(340.0, -390.0 + f64::from(dz));
        let deg = f64::from(s.slope_2m).atan().to_degrees();
        nat_max_deg = nat_max_deg.max(deg);
        if deg >= 45.0 {
            nat_steep_width += 1;
        }
        if s.boundary_mode == BoundaryMode::NaturalCliff && s.cliff_mask >= 0.70 {
            nat_mode_seen = true;
        }
        if s.lithology == LithologyId::CoastalCliff {
            nat_lith_seen = true;
        }
    }
    assert!(
        (55.0..=85.5).contains(&nat_max_deg),
        "NaturalCliff peak slope must be 55-85 deg, got {nat_max_deg:.1} deg"
    );
    assert!(
        (3..=12).contains(&nat_steep_width),
        "NaturalCliff crisp face band must be 3-12 m wide, got {nat_steep_width} m"
    );
    assert!(nat_mode_seen, "NaturalCliff must set BoundaryMode::NaturalCliff and high cliff_mask");
    assert!(nat_lith_seen, "NaturalCliff with coastal_limestone must set LithologyId::CoastalCliff");

    // 2. RetainingWall: ultra-tight 0.5-3 m architectural cut, very high slope, RetainingWall mode.
    let wall_top = field.sample_macro(540.0, -391.0);
    let wall_mid = field.sample_macro(540.0, -389.1);
    let wall_toe = field.sample_macro(540.0, -387.5);
    let wall_drop = wall_top.elevation - wall_toe.elevation;
    let wall_mid_deg = f64::from(wall_mid.slope_2m).atan().to_degrees();
    assert!(
        wall_drop >= 20.0,
        "RetainingWall must complete ~24 m drop across tight <=3.5 m margin (got {wall_drop:.2} m)"
    );
    assert!(
        wall_mid_deg >= 72.0,
        "RetainingWall face must be near-vertical (got {wall_mid_deg:.1} deg)"
    );
    assert_eq!(wall_mid.boundary_mode, BoundaryMode::RetainingWall);
    assert!(wall_mid.cliff_mask >= 0.75);

    // 3. WalkableBank: gentle graded ramp (<= 24 deg), low cliff_mask, WalkableBank mode.
    let mut bank_max_deg = 0.0_f64;
    for dz in 0..=110 {
        let s = field.sample_macro(740.0, -390.0 + f64::from(dz));
        let deg_2m = f64::from(s.slope_2m).atan().to_degrees();
        let deg_6m = f64::from(s.slope_6m).atan().to_degrees();
        bank_max_deg = bank_max_deg.max(deg_2m).max(deg_6m);
        if (5..=105).contains(&dz) {
            assert_eq!(s.boundary_mode, BoundaryMode::WalkableBank);
            assert!(
                s.cliff_mask <= 0.18,
                "WalkableBank must keep cliff_mask low at dz={dz}, got {:.3}",
                s.cliff_mask
            );
        }
    }
    assert!(
        bank_max_deg <= 24.5,
        "WalkableBank must stay gently walkable (<= 24.5 deg), got {bank_max_deg:.1} deg"
    );
}

#[test]
fn directional_ridge_spline_asymmetric_flanks_and_fault_step() {
    let base_plan = minimal_clean_plan();
    let mut ridge_plan = minimal_clean_plan();
    ridge_plan.ridge_splines.push(RidgeSpline {
        id: "asymmetric_basalt_ridge".to_string(),
        points_xyz: vec![
            [600.0, 60.0, -850.0],
            [760.0, 82.0, -850.0],
            [920.0, 56.0, -850.0],
        ],
        flank_widths_m: [36.0, 120.0], // Steep +Z seaward flank (36m), broad -Z backslope (120m)
        amplitude_m: 65.0,
        lithology: LithologyId::Basalt,
        wavelength_m: Some(150.0),
        fault_step_m: Some(9.0),
    });
    ridge_plan.validate().expect("ridge plan valid");

    let base_field = OrographyField::new(202_604, base_plan);
    let ridge_field = OrographyField::new(202_604, ridge_plan);

    let crest_base = base_field.sample_macro(760.0, -850.0);
    let crest_ridge = ridge_field.sample_macro(760.0, -850.0);
    let crest_delta = crest_ridge.elevation - crest_base.elevation;
    assert!(
        crest_delta >= 20.0,
        "RidgeSpline must visibly uplift crest (delta={crest_delta:.2} m)"
    );
    assert_eq!(crest_ridge.lithology, LithologyId::Basalt);
    assert!(crest_ridge.ridge_weight >= 0.55);

    // Measure asymmetry at equal 50 m offset on steep (+Z) vs broad (-Z) flanks.
    let steep_delta = ridge_field.sample_elevation_only(760.0, -800.0)
        - base_field.sample_elevation_only(760.0, -800.0);
    let broad_delta = ridge_field.sample_elevation_only(760.0, -900.0)
        - base_field.sample_elevation_only(760.0, -900.0);
    assert!(
        broad_delta > steep_delta + 8.0,
        "Asymmetric RidgeSpline must decay faster on narrow flank (+50m delta={steep_delta:.2}m) than broad backslope (-50m delta={broad_delta:.2}m)"
    );

    // Fault step on steep flank must produce distinct fault_offset relative to base.
    let scarp_base = base_field.sample_macro(760.0, -834.0);
    let scarp_ridge = ridge_field.sample_macro(760.0, -834.0);
    assert!(
        (scarp_ridge.fault_offset - scarp_base.fault_offset).abs() >= 2.0,
        "RidgeSpline fault_step_m must shift fault_offset across scarp"
    );
}

#[test]
fn northern_alpine_peaks_elevation_angle_prominence_and_citadel_saddle() {
    let plan = sample_hydromill_pilot_site_plan();
    let seeds = [202_604_u64, 777_888_u64, 42_u64];

    // Reference vantage points from Spec Section 5 & 6:
    // H1 spawn: (-324, 34, -468), eye height +1.62 m -> 35.62 m
    // H3 climbing turn: (-285, 41.62, -555)
    let vantages: &[([f64; 3], &str)] = &[
        ([-324.0, 35.62, -468.0], "H1_spawn"),
        ([-285.0, 41.62, -555.0], "H3_citadel_turn"),
    ];

    // Citadel landmarks (Spec Section 5.1):
    // L18 Twin Bell Spires: (192, 180, -1144)
    // L20 East Cliff Keep: (544, 184, -1184)
    let l18 = [192.0_f64, 180.0, -1144.0];
    let l20 = [544.0_f64, 184.0, -1184.0];

    for &seed in &seeds {
        let field = OrographyField::new(seed, plan.clone());

        for &(eye, v_label) in vantages {
            // Scan azimuths from -34 deg (NNW) to +18 deg (NNE, left of L18) across 1.8..3.3 km
            // to compute the true northern alpine horizon silhouette curve.
            let mut max_peak_angle_deg = f64::NEG_INFINITY;
            let mut max_peak_height_m = f64::NEG_INFINITY;
            let mut max_peak_dist_m = 0.0_f64;
            let mut max_peak_lith = LithologyId::Limestone;
            let mut az_angles: Vec<(i32, f64, f64)> = Vec::new();

            for az_i in (-34..=18).step_by(2) {
                let az_rad = f64::from(az_i).to_radians();
                let dir_x = az_rad.sin();
                let dir_z = -az_rad.cos(); // -Z is North
                let mut best_ang = f64::NEG_INFINITY;
                let mut best_h = f64::NEG_INFINITY;

                for dist_i in (1800..=3200).step_by(40) {
                    let d = f64::from(dist_i);
                    let px = eye[0] + dir_x * d;
                    let pz = eye[2] + dir_z * d;
                    let h = field.sample_elevation_only(px, pz);
                    let ang = (h - eye[1]).atan2(d).to_degrees();
                    if ang > best_ang {
                        best_ang = ang;
                        best_h = h;
                    }
                    if d >= 2100.0 && d <= 2900.0 && h > max_peak_height_m {
                        max_peak_height_m = h;
                        max_peak_dist_m = d;
                        max_peak_lith = field.sample_macro(px, pz).lithology;
                    }
                }
                max_peak_angle_deg = max_peak_angle_deg.max(best_ang);
                az_angles.push((az_i, best_ang, best_h));
            }

            // Find deepest col/valley between the two highest peaks (NW massif vs North Crown massif)
            // to prove real >= 4 deg peak-to-valley prominence within the same mountain range.
            let min_col_angle_deg = az_angles
                .iter()
                .filter(|&&(az, _, _)| (-22..=14).contains(&az))
                .map(|&(_, ang, _)| ang)
                .fold(f64::INFINITY, f64::min);
            let prominence_deg = max_peak_angle_deg - min_col_angle_deg;

            // Measure the deliberate Citadel backdrop saddle directly behind L18 and L20 (1.8..3.4 km).
            let measure_backdrop = |target: [f64; 3]| -> (f64, f64) {
                let dx = target[0] - eye[0];
                let dz = target[2] - eye[2];
                let d_target = (dx * dx + dz * dz).sqrt();
                let target_angle_deg = (target[1] - eye[1]).atan2(d_target).to_degrees();
                let ux = dx / d_target;
                let uz = dz / d_target;
                let mut max_bg_angle = f64::NEG_INFINITY;
                for dist_i in (1600..=3400).step_by(50) {
                    let d = f64::from(dist_i);
                    let px = eye[0] + ux * d;
                    let pz = eye[2] + uz * d;
                    let h = field.sample_elevation_only(px, pz);
                    let ang = (h - eye[1]).atan2(d).to_degrees();
                    max_bg_angle = max_bg_angle.max(ang);
                }
                (target_angle_deg, max_bg_angle)
            };

            let (l18_ang, l18_bg_ang) = measure_backdrop(l18);
            let (l20_ang, l20_bg_ang) = measure_backdrop(l20);

            println!(
                "seed={seed} {v_label}: peak={max_peak_height_m:.1}m @ {max_peak_dist_m:.0}m ({max_peak_angle_deg:.2} deg, lith={max_peak_lith:?}), col={min_col_angle_deg:.2} deg, prom={prominence_deg:.2} deg, L18={l18_ang:.2} vs bg={l18_bg_ang:.2} deg, L20={l20_ang:.2} vs bg={l20_bg_ang:.2} deg"
            );

            assert!(
                max_peak_height_m >= 550.0,
                "seed={seed} {v_label}: northern peak at ~2.5 km must be >= 550 m (got {max_peak_height_m:.1} m)"
            );
            assert!(
                (11.0..=19.0).contains(&max_peak_angle_deg),
                "seed={seed} {v_label}: northern peak elevation angle must be in 11-19 deg (got {max_peak_angle_deg:.2} deg)"
            );
            assert!(
                prominence_deg >= 4.0,
                "seed={seed} {v_label}: alpine peak-to-valley prominence must be >= 4 deg (got {prominence_deg:.2} deg)"
            );
            assert_eq!(
                max_peak_lith,
                LithologyId::Granite,
                "soaring alpine peaks must classify as Granite"
            );
            assert!(
                l18_bg_ang < l18_ang - 1.5,
                "seed={seed} {v_label}: Citadel contrast saddle behind L18 ({l18_bg_ang:.2} deg) must stay strictly below L18 spire ({l18_ang:.2} deg)"
            );
            assert!(
                l20_bg_ang < l20_ang - 1.0,
                "seed={seed} {v_label}: Citadel contrast saddle behind L20 ({l20_bg_ang:.2} deg) must stay strictly below L20 keep ({l20_ang:.2} deg)"
            );
        }
    }
}

#[test]
fn v04_world_gen_legacy_queries_bit_exact_unchanged() {
    let wg = WorldGen::new(202_604, [0, 0], 48);

    // 1. Legacy M1 stepped megacity terrace reserve invariants (canal, bridge, rings).
    assert_eq!(wg.sample_height(0, 0), 16); // Center bridge across canal
    assert_eq!(wg.sample_height(0, 10), 2); // North-south canal channel
    assert_eq!(wg.sample_height(10, 0), 16); // Inner terrace ring
    assert_eq!(wg.sample_height(20, 0), 12); // Second terrace ring
    assert_eq!(wg.sample_height(30, 0), 8); // Third terrace ring
    assert_eq!(wg.sample_height(44, 0), 5); // Outer terrace ring
    assert_eq!(wg.sample_biome(0, 0), BiomeKind::MegacityTerrace);

    // 2. Legacy v0.4 continuous multi-noise terrain remains deterministic and identical across calls,
    //    and preserves v0.4's expected alpine range (+190..+280m, NOT altered by v0.5 650m peaks!).
    let s_mill_1 = evaluate_multi_noise_terrain(202_604, -324.0, -468.0);
    let s_mill_2 = wg.sample_multi_noise(-324.0, -468.0);
    assert_eq!(s_mill_1.height_m.to_bits(), s_mill_2.height_m.to_bits());
    assert_eq!(s_mill_1.primary_biome, s_mill_2.primary_biome);

    let s_north_v04 = evaluate_multi_noise_terrain(202_604, -330.0, -2960.0);
    assert!(
        s_north_v04.height_m < 320.0,
        "legacy v0.4 terrain at (-330, -2960) must stay untouched by v0.5 orography (got {:.1} m)",
        s_north_v04.height_m
    );

    // 3. Legacy CapitalGradingField continues to grade masks cleanly.
    let grading = CapitalGradingField::from_pilot_defaults();
    let (_, graded) = wg.sample_graded_point(-324.0, -468.0, &grading);
    assert!(graded.in_capital_bounds);
    assert!((f64::from(graded.height_m) - 33.5).abs() < 0.01);
}

#[test]
fn orography_tile_sampling_performance_budget() {
    let plan = sample_hydromill_pilot_site_plan();
    let field = OrographyField::new(202_604, plan);

    // Warm up
    let _ = field.sample_macro(-360.0, -420.0);

    let t0 = Instant::now();
    let mut checksum = 0.0_f64;
    for lz in 0..32 {
        let z = -448.0 + f64::from(lz) + 0.5;
        for lx in 0..32 {
            let x = -448.0 + f64::from(lx) + 0.5;
            let s = field.sample_macro(x, z);
            checksum += s.elevation + f64::from(s.slope_6m);
        }
    }
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    assert!(checksum.is_finite());
    println!("v05_orography 32x32 full MacroSample tile: {elapsed_ms:.3} ms");

    let budget_ms = if cfg!(debug_assertions) { 120.0 } else { 8.0 };
    assert!(
        elapsed_ms < budget_ms,
        "32x32 orography tile took {elapsed_ms:.3} ms (budget < {budget_ms:.1} ms)"
    );
}
