//! Integration tests for Seat 206A (`water_graph` + `shallow_water`).

use seed_core::shallow_water::{
    flux, step_swe, Cell, FaceDir, SweDrain, SweError, SweGate, SweGrid, SweSource,
    DEFAULT_GRAVITY_M_S2,
};
use seed_core::water_budget::LiquidKind;
use seed_core::water_graph::{
    volume_m3_to_mg, Basin, BasinCurve, Edge, StageVolumePoint, WaterGraph, WaterGraphError,
};

/// Analytical Ritter 1D dam-break depth `h(x, t)` for initial left depth `h0`
/// and dry right bed (`h = 0` for `x > x_dam`).
fn ritter_depth(x: f64, x_dam: f64, h0: f64, g: f64, t: f64) -> f64 {
    let c0 = (g * h0).sqrt();
    let x_tail = x_dam - c0 * t;
    let x_front = x_dam + 2.0 * c0 * t;
    if x <= x_tail {
        h0
    } else if x >= x_front {
        0.0
    } else {
        let term = 2.0 * c0 - (x - x_dam) / t;
        (term * term) / (9.0 * g)
    }
}

#[test]
fn lake_at_rest_sloped_and_stepped_bed_60s_zero_self_excitation() {
    let width = 16;
    let height = 4;
    let water_level = 3.0_f64;
    let mut grid = SweGrid::new(width, height, 1.0, 0.0).expect("valid grid");

    for y in 0..height {
        for x in 0..width {
            // Combine sloped ramp, sharp step, and dry shoreline (bed > water_level).
            let bed = if x < 5 {
                0.25 * (x as f64)
            } else if x < 10 {
                1.75
            } else if x < 13 {
                1.0 + 0.4 * ((x - 10) as f64)
            } else {
                3.5 + 0.2 * ((x - 13) as f64)
            };
            let h = (water_level - bed).max(0.0);
            let cell = grid.cell_mut(x, y).expect("in bounds");
            *cell = Cell::still(h, bed);
        }
    }

    // Add a partially open gate on a wet interior face to verify gated well-balancing too.
    grid.gates.push(SweGate {
        x: 6,
        y: 1,
        dir: FaceDir::East,
        crest_m: 2.2,
        opening_01: 0.4,
    });

    let initial_mass = grid.total_mass_mg();
    let dt = 1.0 / 60.0;

    for _ in 0..3600 {
        let summary = step_swe(&mut grid, &[], &[], 0.0, dt).expect("lake-at-rest step");
        assert!(
            summary.max_speed_mps < 1e-12,
            "spurious velocity detected: {} m/s",
            summary.max_speed_mps
        );
        assert_eq!(summary.conservation_error_mg, 0);
    }

    assert_eq!(grid.total_mass_mg(), initial_mass);
    for y in 0..height {
        for x in 0..width {
            let c = grid.cell(x, y).expect("in bounds");
            assert!(c.h >= 0.0);
            assert!(c.speed() < 1e-12);
            if c.bed < water_level {
                assert!(
                    (c.surface_m() - water_level).abs() < 1e-12,
                    "surface drifted at ({x}, {y}): {} vs {water_level}",
                    c.surface_m()
                );
            } else {
                assert_eq!(c.h, 0.0, "dry shore should remain dry at ({x}, {y})");
            }
        }
    }
}

#[test]
fn dry_bed_non_negativity_and_wetting_drying_over_sloped_embankment() {
    let width = 20;
    let height = 1;
    let mut grid = SweGrid::new(width, height, 1.0, 0.0).expect("valid grid");
    grid.manning_n = 0.03;

    // Sloped embankment peaking at x = 8 (bed = 1.6 m), sloping down to dry basin at x = 19.
    for x in 0..width {
        let bed = if x <= 8 {
            0.2 * (x as f64)
        } else {
            (1.6 - 0.15 * ((x - 8) as f64)).max(0.0)
        };
        let cell = grid.cell_mut(x, 0).expect("in bounds");
        *cell = Cell::dry(bed);
    }

    let sources = [SweSource {
        x: 0,
        y: 0,
        rate_m3_s: 3.0,
    }];
    let drains = [SweDrain {
        x: 19,
        y: 0,
        max_rate_m3_s: 1.0,
    }];

    // Phase 1: Fill upstream, overtop crest, wet the dry downstream slope.
    for _ in 0..160 {
        let summary = step_swe(&mut grid, &sources, &drains, 0.0, 0.1).expect("wetting step");
        assert!(
            summary.conservation_error_mg.abs() <= 2,
            "conservation error too large: {} mg",
            summary.conservation_error_mg
        );
        for c in &grid.cells {
            assert!(c.h >= 0.0 && c.h.is_finite());
            assert!(c.hu.is_finite() && c.hv.is_finite());
        }
    }

    // Water must have overtopped the embankment and reached the downstream side.
    let downstream_depth: f64 = (10..width)
        .map(|x| grid.cell(x, 0).expect("in bounds").h)
        .sum();
    assert!(
        downstream_depth > 0.01,
        "expected water to overtop embankment, got downstream sum {downstream_depth}"
    );

    // Phase 2: Turn off source and drain down (drying phase), verifying non-negativity.
    for _ in 0..100 {
        let summary = step_swe(&mut grid, &[], &drains, 0.0, 0.1).expect("drying step");
        assert!(summary.conservation_error_mg.abs() <= 2);
        for c in &grid.cells {
            assert!(c.h >= 0.0 && c.h.is_finite());
        }
    }
}

#[test]
fn rejects_negative_depth_and_invalid_parameters() {
    let mut grid = SweGrid::new(4, 4, 1.0, 0.0).expect("valid grid");
    grid.cell_mut(2, 1).expect("in bounds").h = -0.05;

    let err = step_swe(&mut grid, &[], &[], 0.0, 0.05).unwrap_err();
    assert!(
        matches!(err, SweError::NegativeDepth { x: 2, y: 1, .. }),
        "expected NegativeDepth at (2, 1), got {err:?}"
    );

    // Fix depth and verify other invalid input guards.
    grid.cell_mut(2, 1).expect("in bounds").h = 0.0;
    assert!(matches!(
        step_swe(&mut grid, &[], &[], 0.0, 0.0),
        Err(SweError::InvalidTimestep(_))
    ));
    assert!(matches!(
        step_swe(&mut grid, &[], &[], 0.0, f64::NAN),
        Err(SweError::InvalidTimestep(_))
    ));

    grid.cfl = 0.6;
    assert!(matches!(
        step_swe(&mut grid, &[], &[], 0.0, 0.05),
        Err(SweError::InvalidCfl(_))
    ));
    grid.cfl = 0.45;

    grid.dx = -1.0;
    assert!(matches!(
        step_swe(&mut grid, &[], &[], 0.0, 0.05),
        Err(SweError::InvalidDx(_))
    ));
}

#[test]
fn dam_break_1d_matches_ritter_analytical_and_converges_with_resolution() {
    let domain_len = 100.0_f64;
    let x_dam = 50.0_f64;
    let h0 = 1.0_f64;
    let t_end = 2.0_f64;
    let g = DEFAULT_GRAVITY_M_S2;

    let run_dam_break = |nx: usize| -> (f64, f64, i64) {
        let dx = domain_len / (nx as f64);
        let mut grid = SweGrid::new(nx, 1, dx, 0.0).expect("valid 1D grid");
        grid.gravity = g;
        grid.cfl = 0.45;
        grid.manning_n = 0.0;

        for x in 0..nx {
            let x_center = (x as f64 + 0.5) * dx;
            let h = if x_center < x_dam { h0 } else { 0.0 };
            *grid.cell_mut(x, 0).expect("in bounds") = Cell::still(h, 0.0);
        }

        let mass_before = grid.total_mass_mg();
        let summary = step_swe(&mut grid, &[], &[], 0.0, t_end).expect("dam break step");
        let mass_after = grid.total_mass_mg();
        assert_eq!(summary.conservation_error_mg, 0);
        assert_eq!(mass_before, mass_after);

        // Compute L1 depth error vs Ritter analytical solution across the channel.
        let mut l1_error = 0.0_f64;
        let mut sim_front_x = x_dam;
        for x in 0..nx {
            let x_center = (x as f64 + 0.5) * dx;
            let h_sim = grid.cell(x, 0).expect("in bounds").h;
            let h_exact = ritter_depth(x_center, x_dam, h0, g, t_end);
            l1_error += (h_sim - h_exact).abs() * dx;
            if h_sim > 1e-3 && x_center > sim_front_x {
                sim_front_x = x_center;
            }
        }
        (l1_error / domain_len, sim_front_x, mass_after - mass_before)
    };

    let (coarse_l1, _coarse_front, coarse_err_mg) = run_dam_break(50);
    let (fine_l1, fine_front, fine_err_mg) = run_dam_break(200);

    assert_eq!(coarse_err_mg, 0);
    assert_eq!(fine_err_mg, 0);

    let analytical_front = x_dam + 2.0 * (g * h0).sqrt() * t_end;
    assert!(
        (fine_front - analytical_front).abs() < 2.5,
        "fine front {fine_front:.2} m diverged from analytical Ritter front {analytical_front:.2} m"
    );
    assert!(
        fine_l1 < coarse_l1,
        "expected fine grid L1 error ({fine_l1:.5}) < coarse grid L1 error ({coarse_l1:.5})"
    );
}

#[test]
fn cofferdam_impoundment_and_bidirectional_gate_flow_in_water_graph_and_swe() {
    // --- Part A: WaterGraph cofferdam + forward/reverse gate flow ---
    let curve_up = BasinCurve::prismatic(0.0, 10.0, 100.0).expect("valid upstream curve");
    let curve_dn = BasinCurve::prismatic(0.0, 10.0, 100.0).expect("valid downstream curve");

    let init_up_mg = volume_m3_to_mg(200.0, LiquidKind::Water); // stage = 2.0 m
    let init_dn_mg = volume_m3_to_mg(50.0, LiquidKind::Water); // stage = 0.5 m

    let mut graph = WaterGraph::new();
    graph
        .add_basin(Basin::from_curve("up", curve_up, 0, init_up_mg, LiquidKind::Water).expect("up"))
        .expect("add up");
    graph
        .add_basin(Basin::from_curve("dn", curve_dn, 0, init_dn_mg, LiquidKind::Water).expect("dn"))
        .expect("add dn");

    graph
        .add_edge(Edge {
            id: "sluice".to_string(),
            from_basin: "up".to_string(),
            to_basin: "dn".to_string(),
            crest_m: 1.0,
            width_m: 2.0,
            gate_opening_01: 0.0, // cofferdam closed
            discharge_coeff: 0.62,
            allow_reverse: true,
        })
        .expect("add sluice");

    // Inflow into upstream while cofferdam is closed: upstream rises, downstream untouched.
    let inflow_mg = volume_m3_to_mg(100.0, LiquidKind::Water);
    graph.queue_external_flow("up", inflow_mg).expect("queue inflow");
    let s1 = graph.step(1.0).expect("step closed");
    assert_eq!(s1.net_external_mg, inflow_mg);
    assert_eq!(s1.total_mass_after_mg, s1.total_mass_before_mg + inflow_mg);
    assert_eq!(s1.edge_fluxes[0].transferred_mg, 0);
    assert_eq!(graph.get_basin("up").expect("up").storage_mg, init_up_mg + inflow_mg);
    assert_eq!(graph.get_basin("dn").expect("dn").storage_mg, init_dn_mg);

    // Open gate: forward flow from up -> dn with exact 0 mg conservation drift.
    graph.set_gate_opening("sluice", 1.0).expect("open gate");
    let s2 = graph.step(2.0).expect("step open forward");
    assert_eq!(s2.net_external_mg, 0);
    assert_eq!(s2.total_mass_before_mg, s2.total_mass_after_mg);
    assert!(
        s2.edge_fluxes[0].transferred_mg > 0,
        "expected positive forward transfer"
    );

    // Raise downstream well above upstream: reverse flow dn -> up (transferred_mg < 0).
    let surge_dn_mg = volume_m3_to_mg(400.0, LiquidKind::Water);
    graph.queue_external_flow("dn", surge_dn_mg).expect("queue surge");
    let s3 = graph.step(1.0).expect("step reverse");
    assert_eq!(s3.total_mass_after_mg, s3.total_mass_before_mg + s3.net_external_mg);
    assert!(
        s3.edge_fluxes[0].transferred_mg < 0,
        "expected negative (reverse) transfer, got {}",
        s3.edge_fluxes[0].transferred_mg
    );

    // --- Part B: SweGrid cofferdam impoundment and gate release ---
    let mut swe = SweGrid::new(12, 1, 1.0, 0.0).expect("valid swe");
    swe.gates.push(SweGate {
        x: 5,
        y: 0,
        dir: FaceDir::East,
        crest_m: 0.0,
        opening_01: 0.0,
    });
    let src = [SweSource {
        x: 0,
        y: 0,
        rate_m3_s: 2.0,
    }];

    for _ in 0..30 {
        let sum = step_swe(&mut swe, &src, &[], 0.0, 0.1).expect("impound step");
        assert!(sum.conservation_error_mg.abs() <= 1);
    }

    let up_vol_closed: f64 = (0..=5).map(|x| swe.cell(x, 0).expect("in bounds").h).sum();
    let dn_vol_closed: f64 = (6..12).map(|x| swe.cell(x, 0).expect("in bounds").h).sum();
    assert!(up_vol_closed > 5.0, "upstream should impound water");
    assert_eq!(dn_vol_closed, 0.0, "closed cofferdam must block downstream");

    // Open gate and step without sources: water surges downstream with exact mass conservation.
    swe.gates[0].opening_01 = 1.0;
    let mass_before_open = swe.total_mass_mg();
    let open_sum = step_swe(&mut swe, &[], &[], 0.0, 2.0).expect("gate release step");
    assert_eq!(open_sum.conservation_error_mg, 0);
    assert_eq!(swe.total_mass_mg(), mass_before_open);
    let dn_vol_open: f64 = (6..12).map(|x| swe.cell(x, 0).expect("in bounds").h).sum();
    assert!(
        dn_vol_open > 0.5,
        "opening cofferdam gate must release water downstream"
    );
}

#[test]
fn zero_source_still_water_and_water_graph_validation_invariants() {
    // BasinCurve validation checks.
    assert!(matches!(BasinCurve::new(vec![]), Err(WaterGraphError::EmptyCurve)));
    assert!(matches!(
        BasinCurve::new(vec![StageVolumePoint::new(0.0, -1.0)]),
        Err(WaterGraphError::NegativeVolume(_))
    ));
    assert!(matches!(
        BasinCurve::new(vec![
            StageVolumePoint::new(0.0, 0.0),
            StageVolumePoint::new(2.0, 10.0),
            StageVolumePoint::new(1.5, 12.0),
        ]),
        Err(WaterGraphError::NonMonotonicCurve { .. })
    ));
    assert!(matches!(
        BasinCurve::new(vec![StageVolumePoint::new(f64::NAN, 0.0)]),
        Err(WaterGraphError::NonFiniteValue { .. })
    ));

    // Basin validation checks: negative storage & mismatched capacity.
    let curve = BasinCurve::prismatic(0.0, 5.0, 10.0).expect("curve");
    let cap_mg = volume_m3_to_mg(50.0, LiquidKind::Water);
    assert!(matches!(
        Basin::new("b", curve.clone(), 0, -1, cap_mg, LiquidKind::Water, 0.0),
        Err(WaterGraphError::NegativeStorage(-1))
    ));
    assert!(matches!(
        Basin::new("b", curve.clone(), 0, 0, cap_mg / 2, LiquidKind::Water, 0.0),
        Err(WaterGraphError::CapacityCurveMismatch { .. })
    ));

    // Zero self-excitation in WaterGraph when stages are equal.
    let eq_mass = volume_m3_to_mg(25.0, LiquidKind::Water);
    let mut graph = WaterGraph::new();
    graph
        .add_basin(Basin::from_curve("a", curve.clone(), 0, eq_mass, LiquidKind::Water).expect("a"))
        .expect("add a");
    graph
        .add_basin(Basin::from_curve("b", curve, 0, eq_mass, LiquidKind::Water).expect("b"))
        .expect("add b");
    graph
        .add_edge(Edge {
            id: "e1".to_string(),
            from_basin: "a".to_string(),
            to_basin: "b".to_string(),
            crest_m: 1.0,
            width_m: 3.0,
            gate_opening_01: 1.0,
            discharge_coeff: 0.65,
            allow_reverse: true,
        })
        .expect("add e1");

    for _ in 0..100 {
        let sum = graph.step(0.5).expect("eq step");
        assert_eq!(sum.total_mass_before_mg, sum.total_mass_after_mg);
        assert_eq!(sum.edge_fluxes[0].transferred_mg, 0);
    }

    // Zero-source still water in SweGrid produces zero waves and zero face flux.
    let left = Cell::still(2.0, 0.5);
    let right = Cell::still(1.5, 1.0);
    let f = flux(&left, &right, 1.0, 0.0, DEFAULT_GRAVITY_M_S2, None, 1.0);
    assert_eq!(f.mass_flux, 0.0);

    let mut still_grid = SweGrid::new(8, 8, 1.0, 0.0).expect("still grid");
    for c in &mut still_grid.cells {
        *c = Cell::still(1.5, 0.0);
    }
    let still_summary = step_swe(&mut still_grid, &[], &[], 0.0, 1.0).expect("still step");
    assert_eq!(still_summary.max_speed_mps, 0.0);
    assert_eq!(still_summary.conservation_error_mg, 0);
}
