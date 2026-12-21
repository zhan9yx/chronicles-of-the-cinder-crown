//! WP-050-E verification suite for Priority-Flood watershed, D8 flow routing,
//! fluvial valley incision, waterfall drop detection, protected-volume separation,
//! and macro 1024 m cross-tile boundary continuity.

use seed_core::relief::fixtures::{HillsideMacroFieldFixture, sample_hydromill_pilot_site_plan};
use seed_core::relief::watershed::{
    D8_NO_FLOW, MACRO_WATERSHED_CELL_SIZE_M, MACRO_WATERSHED_CELLS_PER_SIDE, MAX_INCISION_M,
    MacroEdge, SEA_LEVEL_M, STREAM_INIT_ACCUM, WATERFALL_MIN_ACCUM, WATERFALL_MIN_DROP_M,
    channel_width_m, d8_downstream_cell, d8_offset, is_cell_protected, solve_basin,
    solve_basin_detailed, solve_basin_with_boundaries, solve_macro_watershed, stream_incision_m,
    trace_flow_path,
};
use seed_core::relief::{
    BasinBoundary, BoundaryMode, LithologyId, MacroField, MacroSample, ProtectedGeometry,
    ProtectedVolume, WatershedOutlet,
};

/// Synthetic terrain with deep closed pits/craters, flat benches, a steep cliff ledge,
/// and open sea at `z >= -310` to stress-test Barnes Priority-Flood and flat resolution.
struct PittedCoastalMacroField {
    base: HillsideMacroFieldFixture,
}

impl Default for PittedCoastalMacroField {
    fn default() -> Self {
        Self {
            base: HillsideMacroFieldFixture::default(),
        }
    }
}

impl MacroField for PittedCoastalMacroField {
    fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
        let mut s = self.base.sample_macro(x, z);

        // Drop smoothly to open sea south of z = -310.
        if z > -340.0 {
            let t = ((z + 340.0) / 36.0).clamp(0.0, 1.0);
            let smooth = t * t * (3.0 - 2.0 * t);
            s.elevation = s.elevation * (1.0 - smooth) + (-3.0) * smooth;
        }

        // Inject two deep non-design closed depressions (craters) in the mid-slope
        // away from protected volumes to prove Priority-Flood fills every internal sink.
        let pit1_d2 = (x + 410.0).powi(2) + (z + 485.0).powi(2);
        if pit1_d2 < 24.0 * 24.0 {
            let f = 1.0 - (pit1_d2.sqrt() / 24.0);
            s.elevation -= 12.0 * f * f;
        }

        let pit2_d2 = (x + 285.0).powi(2) + (z + 390.0).powi(2);
        if pit2_d2 < 20.0 * 20.0 {
            let f = 1.0 - (pit2_d2.sqrt() / 20.0);
            s.elevation -= 9.5 * f * f;
        }

        // Inject a completely flat plateau bench at x in [-430, -390], z in [-395, -365].
        if (-430.0..=-390.0).contains(&x) && (-395.0..=-365.0).contains(&z) {
            s.elevation = 20.0;
        }

        s
    }
}

fn default_pilot_outlet_boundary() -> BasinBoundary {
    // Explicit west_gorge_harbor_outlet anchor at (-327, -330) -> cell (-41, -42) at 8 m.
    BasinBoundary {
        id: "west_gorge_harbor_outlet".to_string(),
        cell_x: -41,
        cell_z: -42,
        elevation_m: 0.0,
        inflow_accum: 0.0,
        is_outlet: true,
    }
}

#[test]
fn section_33_empirical_channel_width_and_incision_formulas() {
    // W = clamp(2 + 1.8 * sqrt(A), 3, 38)
    assert!((channel_width_m(0.0) - 3.0).abs() < 1e-6);
    assert!((channel_width_m(1.0) - 3.8).abs() < 1e-5);
    assert!((channel_width_m(16.0) - 9.2).abs() < 1e-5);
    assert!((channel_width_m(100.0) - 20.0).abs() < 1e-5);
    assert!((channel_width_m(10_000.0) - 38.0).abs() < 1e-6);

    // E = clamp(K * A^0.45 * S^0.8, 0, 32)
    let e_limestone = stream_incision_m(LithologyId::Limestone.erodibility_k(), 100.0, 0.25);
    let expected = (0.70_f64 * 100.0_f64.powf(0.45) * 0.25_f64.powf(0.8)) as f32;
    assert!((e_limestone - expected).abs() < 1e-4);

    // Softer lithology erodes deeper than granite under identical flow and slope.
    let e_granite = stream_incision_m(LithologyId::Granite.erodibility_k(), 100.0, 0.25);
    let e_shale = stream_incision_m(LithologyId::Shale.erodibility_k(), 100.0, 0.25);
    assert!(e_granite < e_limestone && e_limestone < e_shale);

    // Hard upper cap at 32 m and safe non-finite guards.
    assert!((stream_incision_m(2.0, 1e9, 10.0) - MAX_INCISION_M).abs() < 1e-6);
    assert_eq!(stream_incision_m(f32::NAN, 100.0, 0.2), 0.0);
    assert_eq!(stream_incision_m(1.0, -5.0, 0.2), 0.0);
}

#[test]
fn monotone_non_ascending_drainage_zero_cycles_and_zero_internal_sinks() {
    let field = HillsideMacroFieldFixture::default();
    let plan = sample_hydromill_pilot_site_plan();
    let boundary = default_pilot_outlet_boundary();

    // Tile (-2, -2) @ 8 m, 32x32 covers x in [-512, -256), z in [-512, -256):
    // contains hydro_main_flume south section, player_spawn_corridor, coastal cliff (-440),
    // and west_gorge_harbor_outlet (-327, -330).
    let detailed = solve_basin_detailed(-2, -2, 8.0, 32, &[boundary.clone()], &field, &plan)
        .expect("solve_basin_detailed succeeds");
    let tile = solve_basin(-2, -2, 8.0, 32, &boundary, &field, &plan);
    assert_eq!(tile, detailed.tile);

    // 1. 100% monotone non-ascending drainage on BOTH filled and carved elevations, zero cycles.
    detailed
        .verify_monotone_acyclic()
        .expect("100% monotone non-ascending acyclic drainage");

    // 2. Every single cell reaches a valid outlet (`flow_dir == 255`), zero internal no-outlet sinks.
    let outlet_set: std::collections::BTreeSet<(i64, i64)> = tile
        .outlets
        .iter()
        .map(|o| (o.cell_x, o.cell_z))
        .collect();
    assert!(!outlet_set.is_empty(), "must have at least one valid outlet");

    let ox = tile.tile_x * i64::from(tile.width);
    let oz = tile.tile_z * i64::from(tile.height);
    for lz in 0..tile.height {
        for lx in 0..tile.width {
            let idx = tile.cell_index(lx, lz).unwrap();
            let trace = trace_flow_path(&tile, lx, lz);
            assert!(
                trace.reached_outlet && !trace.has_cycle && !trace.exited_bounds,
                "cell ({lx}, {lz}) failed drainage invariant: {trace:?}"
            );
            let term_global = (ox + i64::from(trace.terminal.0), oz + i64::from(trace.terminal.1));
            assert!(
                outlet_set.contains(&term_global),
                "cell ({lx}, {lz}) terminated at {term_global:?} which is NOT a registered outlet"
            );

            // Verify flow_accum strictly increases along every D8 edge.
            let dir = tile.flow_dir[idx];
            if dir != D8_NO_FLOW {
                let (dx, dz) = d8_offset(dir).unwrap();
                let n_idx = tile
                    .cell_index((lx as i32 + dx) as u32, (lz as i32 + dz) as u32)
                    .unwrap();
                assert!(
                    tile.flow_accum[n_idx] > tile.flow_accum[idx],
                    "flow_accum must strictly increase downstream"
                );
            }
        }
    }

    // 3. Stress-test on deeply pitted & flat-plateau terrain: Priority-Flood eliminates every pit!
    let pitted_field = PittedCoastalMacroField::default();
    let pitted_res =
        solve_basin_detailed(-2, -2, 8.0, 32, &[boundary], &pitted_field, &plan)
            .expect("pitted solve succeeds");
    pitted_res
        .verify_monotone_acyclic()
        .expect("pitted terrain must remain 100% monotone and cycle-free");

    // Verify depressions were genuinely filled (`filled_elevation_m > raw_elevation_m` inside pits).
    let filled_pit_cells = pitted_res
        .raw_elevation_m
        .iter()
        .zip(pitted_res.filled_elevation_m.iter())
        .filter(|(&raw, &filled)| filled > raw + 0.5)
        .count();
    assert!(
        filled_pit_cells >= 4,
        "expected Priority-Flood to fill injected crater cells, got {filled_pit_cells}"
    );
}

#[test]
fn every_high_accum_river_trace_reaches_watershed_outlet_or_sea() {
    let field = HillsideMacroFieldFixture::default();
    let plan = sample_hydromill_pilot_site_plan();

    // Solve the full 1024 m macro watershed covering [-1024, 0) x [-1024, 0).
    let macro_ws = solve_macro_watershed(-1, -1, &[], &field, &plan);
    macro_ws
        .to_solve_result()
        .verify_monotone_acyclic()
        .expect("macro watershed must be 100% monotone and cycle-free");

    let tile = &macro_ws.tile;
    let ox = tile.tile_x * i64::from(tile.width);
    let oz = tile.tile_z * i64::from(tile.height);

    // Locate west_gorge_harbor_outlet in macro grid.
    let harbor_outlet = plan
        .watershed_outlets
        .iter()
        .find(|o| o.id == "west_gorge_harbor_outlet")
        .expect("pilot plan has west_gorge_harbor_outlet");
    let expected_cx = (harbor_outlet.position_xyz[0] / MACRO_WATERSHED_CELL_SIZE_M).floor() as i64;
    let expected_cz = (harbor_outlet.position_xyz[2] / MACRO_WATERSHED_CELL_SIZE_M).floor() as i64;
    assert!(
        tile.outlets
            .iter()
            .any(|o| o.id == "west_gorge_harbor_outlet" && o.cell_x == expected_cx && o.cell_z == expected_cz),
        "west_gorge_harbor_outlet must be registered in macro outlets"
    );

    // Every high-accumulation river cell (`flow_accum >= 20`) must trace to a valid
    // `watershed_outlet` or sea cell (`raw_elevation_m <= 0.0`).
    let mut high_accum_count = 0usize;
    for lz in 0..tile.height {
        for lx in 0..tile.width {
            let idx = tile.cell_index(lx, lz).unwrap();
            if tile.flow_accum[idx] < 20.0 {
                continue;
            }
            high_accum_count += 1;
            let trace = trace_flow_path(tile, lx, lz);
            assert!(trace.reached_outlet && !trace.has_cycle && !trace.exited_bounds);
            let term_idx = tile.cell_index(trace.terminal.0, trace.terminal.1).unwrap();
            let term_gx = ox + i64::from(trace.terminal.0);
            let term_gz = oz + i64::from(trace.terminal.1);

            let is_plan_outlet = term_gx == expected_cx && term_gz == expected_cz;
            let is_sea = macro_ws.raw_elevation_m[term_idx] <= SEA_LEVEL_M;
            assert!(
                is_plan_outlet || is_sea,
                "high-accum river cell ({lx},{lz}) terminated at ({term_gx},{term_gz}) which is neither a watershed_outlet nor sea"
            );
        }
    }
    assert!(
        high_accum_count >= 50,
        "expected rich high-accumulation river network, found only {high_accum_count} cells"
    );

    // Also verify on PittedCoastalMacroField which has BOTH west_gorge_harbor_outlet AND open sea!
    let coastal_field = PittedCoastalMacroField::default();
    let coastal_ws = solve_macro_watershed(-1, -1, &[], &coastal_field, &plan);
    coastal_ws
        .to_solve_result()
        .verify_monotone_acyclic()
        .expect("coastal macro watershed monotone and cycle-free");

    let mut reached_sea = 0usize;
    let mut reached_outlet = 0usize;
    for lz in 0..coastal_ws.tile.height {
        for lx in 0..coastal_ws.tile.width {
            let idx = coastal_ws.tile.cell_index(lx, lz).unwrap();
            if coastal_ws.tile.flow_accum[idx] < 25.0 {
                continue;
            }
            let trace = trace_flow_path(&coastal_ws.tile, lx, lz);
            assert!(trace.reached_outlet && !trace.has_cycle && !trace.exited_bounds);
            let t_idx = coastal_ws
                .tile
                .cell_index(trace.terminal.0, trace.terminal.1)
                .unwrap();
            let t_gx = ox + i64::from(trace.terminal.0);
            let t_gz = oz + i64::from(trace.terminal.1);
            if t_gx == expected_cx && t_gz == expected_cz {
                reached_outlet += 1;
            } else if coastal_ws.raw_elevation_m[t_idx] <= SEA_LEVEL_M {
                reached_sea += 1;
            } else {
                panic!(
                    "coastal river cell ({lx},{lz}) reached non-sea, non-outlet cell ({t_gx},{t_gz}) at elev={}",
                    coastal_ws.raw_elevation_m[t_idx]
                );
            }
        }
    }
    assert!(reached_outlet > 0, "expected rivers reaching west_gorge_harbor_outlet");
    assert!(reached_sea > 0, "expected coastal rivers reaching open sea boundary");
}

#[test]
fn incised_channels_and_crisp_waterfalls_across_coastal_cliff_ledges() {
    let field = HillsideMacroFieldFixture::default();
    let plan = sample_hydromill_pilot_site_plan();
    let boundary = default_pilot_outlet_boundary();

    // Test BOTH the 32x32 @ 8 m pilot tile AND the full 1024 m macro watershed.
    let tile_32 = solve_basin(-2, -2, 8.0, 32, &boundary, &field, &plan);
    let macro_ws = solve_macro_watershed(-1, -1, &[], &field, &plan);

    for (label, tile) in [("pilot_32x32", &tile_32), ("macro_128x128", &macro_ws.tile)] {
        let max_incision = tile
            .channel_depth_m
            .iter()
            .copied()
            .fold(0.0_f32, f32::max);
        let incised_cells = tile
            .channel_depth_m
            .iter()
            .filter(|&&d| d >= 0.5)
            .count();

        assert!(
            max_incision >= 1.5 && max_incision <= MAX_INCISION_M,
            "[{label}] expected crisp fluvial incision in [1.5, 32.0] m, got {max_incision}"
        );
        assert!(
            incised_cells >= 10,
            "[{label}] expected >= 10 significantly incised valley cells, got {incised_cells}"
        );

        assert!(
            !tile.waterfalls.is_empty(),
            "[{label}] expected >= 1 crisp waterfall drop across coastal cliff ledge"
        );

        let ox = tile.tile_x * i64::from(tile.width);
        let oz = tile.tile_z * i64::from(tile.height);
        let cs = f64::from(tile.cell_size_m);
        let mut cliff_band_waterfall_found = false;

        for wf in &tile.waterfalls {
            assert!(
                wf.drop_m >= WATERFALL_MIN_DROP_M,
                "[{label}] waterfall drop {} < min {}",
                wf.drop_m,
                WATERFALL_MIN_DROP_M
            );
            assert!(wf.lip_y_q > wf.pool_y_q, "[{label}] lip_y_q must exceed pool_y_q");
            let q_drop = (wf.lip_y_q - wf.pool_y_q).to_meters() as f32;
            assert!(
                (q_drop - wf.drop_m).abs() < 1e-3,
                "[{label}] quantized drop {q_drop} != drop_m {}",
                wf.drop_m
            );
            assert!(
                wf.flow_accum >= WATERFALL_MIN_ACCUM,
                "[{label}] waterfall accum {} < min {}",
                wf.flow_accum,
                WATERFALL_MIN_ACCUM
            );
            assert!(
                !is_cell_protected(wf.cell_x, wf.cell_z, cs, &plan),
                "[{label}] waterfall lip ({},{}) must NEVER be inside a ProtectedVolume",
                wf.cell_x,
                wf.cell_z
            );

            let lx = (wf.cell_x - ox) as u32;
            let lz = (wf.cell_z - oz) as u32;
            let cell = tile.cell_at(lx, lz).expect("waterfall cell in tile");
            assert!(
                (cell.waterfall_drop_m - wf.drop_m).abs() < 1e-5,
                "[{label}] waterfall_drop_m grid mismatch at ({lx},{lz})"
            );

            let wz = (wf.cell_z as f64 + 0.5) * cs;
            // Coastal cliff ledge in HillsideMacroFieldFixture spans z in [-456, -432].
            if (-464.0..=-428.0).contains(&wz) {
                cliff_band_waterfall_found = true;
            }
        }
        assert!(
            cliff_band_waterfall_found,
            "[{label}] expected waterfall specifically across the z=-450..-440 coastal cliff ledge; got {:?}",
            tile.waterfalls
        );
    }

    // Dry hilltop/ridge cells below stream initiation remain un-incised unless carved by a
    // wide neighboring trunk channel, and every high-accum valley cell incises cleanly.
    let dry_headwater_zero = macro_ws
        .tile
        .flow_accum
        .iter()
        .zip(macro_ws.tile.channel_depth_m.iter())
        .filter(|&(&a, &d)| a < STREAM_INIT_ACCUM * 0.5 && d == 0.0)
        .count();
    assert!(
        dry_headwater_zero > 500,
        "expected upland divide cells below STREAM_INIT_ACCUM to remain un-incised, got {dry_headwater_zero}"
    );

    // Fine-resolution verification (cell_size_m = 2.0 m, 64x64 = 128m x 128m) straddling
    // the coastal cliff ledge at z = -512..-384, x = -384..-256 with macro continuity!
    let fine_tile = macro_ws
        .solve_subtile(-3, -4, 2.0, 64, &field, &plan)
        .expect("fine 2m cliff subtile solves cleanly");
    assert!(
        !fine_tile.waterfalls.is_empty(),
        "expected crisp waterfall detection at fine 2.0 m resolution across cliff ledge"
    );
}

#[test]
fn protected_volumes_zero_incision_and_strict_mill_canal_separation() {
    let field = HillsideMacroFieldFixture::default();
    let base_plan = sample_hydromill_pilot_site_plan();

    // Add an elevated artificial hydro mill canal branch (Section 3.3: 72 -> 60 -> 44 -> 34 -> 4 -> 0)
    // marked `is_artificial_hydro: true` right inside the Hydro-Mill zone.
    let mut plan_with_artificial = base_plan.clone();
    plan_with_artificial.watershed_outlets.push(WatershedOutlet {
        id: "elevated_mill_flume_branch".to_string(),
        position_xyz: [-327.0, 30.5, -496.0],
        headwater_xyz: Some([-327.0, 72.0, -544.0]),
        target_elevation_m: Some(30.5),
        channel_width_m: 18.0,
        max_incision_m: 12.0,
        is_artificial_hydro: true,
    });
    plan_with_artificial.validate().expect("augmented plan valid");

    let base_macro = solve_macro_watershed(-1, -1, &[], &field, &base_plan);
    let art_macro = solve_macro_watershed(-1, -1, &[], &field, &plan_with_artificial);

    // 1. Artificial hydro branch MUST NOT appear in natural watershed outlets or alter
    //    natural watershed drainage / incision!
    assert_eq!(
        base_macro.tile, art_macro.tile,
        "is_artificial_hydro outlets must never alter natural basin drainage or incision"
    );
    assert!(
        !art_macro
            .tile
            .outlets
            .iter()
            .any(|o| o.id == "elevated_mill_flume_branch"),
        "artificial hydro branch must not be registered as a natural watershed outlet"
    );

    // 2. Verify EVERY cell overlapping ANY ProtectedVolume (both `hydro_main_flume` and
    //    `player_spawn_corridor`) has ZERO incision, ZERO waterfall drop, and ZERO incoming
    //    natural runoff from any non-protected cell!
    let tile = &art_macro.tile;
    let w = tile.width;
    let h = tile.height;
    let ox = tile.tile_x * i64::from(w);
    let oz = tile.tile_z * i64::from(h);
    let cs = f64::from(tile.cell_size_m);

    let mut protected_count = 0usize;
    let mut max_protected_accum = 0.0_f32;
    for lz in 0..h {
        for lx in 0..w {
            let idx = tile.cell_index(lx, lz).unwrap();
            let gx = ox + i64::from(lx);
            let gz = oz + i64::from(lz);
            let is_prot = art_macro.protected_mask[idx];
            assert_eq!(is_prot, is_cell_protected(gx, gz, cs, &plan_with_artificial));

            if is_prot {
                protected_count += 1;
                assert_eq!(
                    tile.channel_depth_m[idx], 0.0,
                    "protected cell ({gx},{gz}) MUST have zero incision"
                );
                assert_eq!(
                    tile.waterfall_drop_m[idx], 0.0,
                    "protected cell ({gx},{gz}) MUST have zero waterfall drop"
                );
                if tile.flow_accum[idx] > max_protected_accum {
                    max_protected_accum = tile.flow_accum[idx];
                }
            } else {
                // Non-protected cell MUST NEVER route its D8 flow INTO a protected cell!
                let dir = tile.flow_dir[idx];
                if let Some((dgx, dgz)) = d8_downstream_cell(gx, gz, dir) {
                    let dlx = (dgx - ox) as u32;
                    let dlz = (dgz - oz) as u32;
                    let d_idx = tile.cell_index(dlx, dlz).unwrap();
                    assert!(
                        !art_macro.protected_mask[d_idx],
                        "natural non-protected cell ({gx},{gz}) routed into protected cell ({dgx},{dgz})!"
                    );
                }
            }
        }
    }

    assert!(
        protected_count >= 12,
        "expected hydro_main_flume + player_spawn_corridor to cover >= 12 macro cells, got {protected_count}"
    );
    // Because zero outside runoff enters protected volumes, max_protected_accum cannot
    // exceed the count of protected cells themselves (whereas the natural river outside
    // accumulates thousands of units!).
    assert!(
        max_protected_accum <= (protected_count as f32) + 1e-3,
        "protected volume accumulated {max_protected_accum} > {protected_count} local cells (natural runoff leaked in!)"
    );

    let max_natural_accum = tile
        .flow_accum
        .iter()
        .enumerate()
        .filter(|&(i, _)| !art_macro.protected_mask[i])
        .map(|(_, &a)| a)
        .fold(0.0_f32, f32::max);
    assert!(
        max_natural_accum > 1000.0,
        "expected strong natural canyon discharge outside protected zone, got {max_natural_accum}"
    );
}

#[test]
fn wetness_is_physically_grounded_and_bounded() {
    let field = PittedCoastalMacroField::default();
    let plan = sample_hydromill_pilot_site_plan();
    let ws = solve_macro_watershed(-1, -1, &[], &field, &plan);
    let tile = &ws.tile;

    let mut ridge_wet_sum = 0.0_f64;
    let mut ridge_cnt = 0usize;
    let mut channel_wet_sum = 0.0_f64;
    let mut channel_cnt = 0usize;
    let mut wf_wet_min = 1.0_f32;
    let mut sea_checked = 0usize;

    for idx in 0..tile.wetness.len() {
        let w = tile.wetness[idx];
        assert!(w.is_finite() && (0.0..=1.0).contains(&w), "wetness out of [0,1]: {w}");

        if ws.raw_elevation_m[idx] <= SEA_LEVEL_M && !ws.protected_mask[idx] {
            assert_eq!(w, 1.0, "open sea cell must have wetness == 1.0");
            sea_checked += 1;
        }
        if !ws.protected_mask[idx] && tile.flow_accum[idx] <= 1.05 && tile.channel_depth_m[idx] == 0.0 && ws.raw_elevation_m[idx] > 40.0 {
            ridge_wet_sum += f64::from(w);
            ridge_cnt += 1;
        }
        if !ws.protected_mask[idx] && tile.channel_depth_m[idx] >= 1.5 {
            channel_wet_sum += f64::from(w);
            channel_cnt += 1;
        }
        if tile.waterfall_drop_m[idx] >= WATERFALL_MIN_DROP_M {
            wf_wet_min = wf_wet_min.min(w);
        }
    }

    assert!(sea_checked > 0, "expected open sea cells in coastal test");
    assert!(ridge_cnt > 10 && channel_cnt > 5);
    let mean_ridge = ridge_wet_sum / (ridge_cnt as f64);
    let mean_channel = channel_wet_sum / (channel_cnt as f64);
    assert!(
        mean_channel > mean_ridge + 0.35,
        "incised channels ({mean_channel:.3}) must be much wetter than dry ridges ({mean_ridge:.3})"
    );
    assert!(
        wf_wet_min >= 0.80,
        "waterfall lip cells must be saturated with spray wetness >= 0.80, got {wf_wet_min}"
    );
}

#[test]
fn macro_1024m_tile_slicing_and_cross_tile_boundary_continuity() {
    let field = HillsideMacroFieldFixture::default();
    let plan = sample_hydromill_pilot_site_plan();

    // Solve canonical 1024 m x 1024 m macro tile (-1, -1): x in [-1024, 0), z in [-1024, 0).
    let macro_ws = solve_macro_watershed(-1, -1, &[], &field, &plan);
    assert_eq!(macro_ws.tile.width, MACRO_WATERSHED_CELLS_PER_SIDE);
    assert_eq!(macro_ws.tile.height, MACRO_WATERSHED_CELLS_PER_SIDE);
    assert_eq!(macro_ws.tile.cell_size_m, MACRO_WATERSHED_CELL_SIZE_M as f32);
    assert_eq!(macro_ws.world_bounds_xz(), [-1024.0, -1024.0, 0.0, 0.0]);

    // World sampling works cleanly across negative coordinates.
    let flume_sample = macro_ws
        .sample_world(-327.0, -520.0)
        .expect("flume coordinate inside macro tile (-1, -1)");
    assert!(flume_sample.is_protected);
    assert_eq!(flume_sample.cell.channel_depth_m, 0.0);

    // Slice two adjacent 32x32 @ 8 m (256 m x 256 m) sub-tiles sharing the z = -512 seam:
    //   North sub-tile (-2, -3): x in [-512, -256), z in [-768, -512)
    //   South sub-tile (-2, -2): x in [-512, -256), z in [-512, -256)
    let slice_north = macro_ws.slice_tile(-2, -3, 32).expect("slice north sub-tile");
    let slice_south = macro_ws.slice_tile(-2, -2, 32).expect("slice south sub-tile");

    // Both sliced tiles are self-contained (zero dangling out-of-bounds arrows, zero cycles).
    for (name, slice) in [("slice_north", &slice_north), ("slice_south", &slice_south)] {
        for lz in 0..slice.height {
            for lx in 0..slice.width {
                let tr = trace_flow_path(slice, lx, lz);
                assert!(
                    tr.reached_outlet && !tr.has_cycle && !tr.exited_bounds,
                    "[{name}] cell ({lx},{lz}) invalid trace: {tr:?}"
                );
            }
        }
    }

    // Verify cross-tile boundary extraction + independent re-solve continuity across z = -512!
    let north_bnds = macro_ws
        .extract_subtile_boundaries(-2, -3, 8.0, 32)
        .expect("north boundaries");
    let south_bnds = macro_ws
        .extract_subtile_boundaries(-2, -2, 8.0, 32)
        .expect("south boundaries");

    let north_exits: Vec<&BasinBoundary> = north_bnds
        .iter()
        .filter(|b| b.is_outlet && b.cell_z == -65)
        .collect();
    let south_inflows: Vec<&BasinBoundary> = south_bnds
        .iter()
        .filter(|b| !b.is_outlet && b.cell_z == -64 && b.inflow_accum > 0.0)
        .collect();
    assert!(
        !north_exits.is_empty() && !south_inflows.is_empty(),
        "expected cross-seam river exits on z=-65 and matching inflows on z=-64"
    );

    let solved_north = solve_basin_detailed(-2, -3, 8.0, 32, &north_bnds, &field, &plan)
        .expect("solve north with macro boundaries");
    let solved_south = solve_basin_detailed(-2, -2, 8.0, 32, &south_bnds, &field, &plan)
        .expect("solve south with macro boundaries");
    solved_north
        .verify_monotone_acyclic()
        .expect("north sub-tile monotone acyclic");
    solved_south
        .verify_monotone_acyclic()
        .expect("south sub-tile monotone acyclic");

    // Verify discharge continuity: total inflow injected on south's north edge matches
    // the macro discharge crossing the seam, and south's peak discharge reflects upstream area!
    let total_south_inflow: f32 = south_inflows.iter().map(|b| b.inflow_accum).sum();
    assert!(
        total_south_inflow > 500.0,
        "expected substantial northern mountain catchment entering south tile across seam, got {total_south_inflow}"
    );
    let south_max_accum = solved_south
        .tile
        .flow_accum
        .iter()
        .copied()
        .fold(0.0_f32, f32::max);
    let standalone_south =
        solve_basin_with_boundaries(-2, -2, 8.0, 32, &[], &field, &plan);
    let standalone_max_accum = standalone_south
        .flow_accum
        .iter()
        .copied()
        .fold(0.0_f32, f32::max);
    assert!(
        south_max_accum > standalone_max_accum + 400.0,
        "macro-stitched south tile ({south_max_accum}) must carry upstream mountain discharge beyond standalone tile ({standalone_max_accum})"
    );

    // Verify elevation continuity across every seam pair (north exit -> south inflow).
    for inflow in &south_inflows {
        let s_lx = (inflow.cell_x - (-2 * 32)) as u32;
        let s_idx = solved_south.tile.cell_index(s_lx, 0).unwrap();
        // Find adjacent northern exit cell within +-1 in X on row z = -65.
        let mut matched_monotone = false;
        for dx in -1..=1_i64 {
            let nx = inflow.cell_x + dx;
            if let Some(exit) = north_exits.iter().find(|e| e.cell_x == nx) {
                let n_lx = (exit.cell_x - (-2 * 32)) as u32;
                let n_idx = solved_north.tile.cell_index(n_lx, 31).unwrap();
                if solved_north.carved_elevation_m[n_idx] + 1e-6
                    >= solved_south.carved_elevation_m[s_idx]
                {
                    matched_monotone = true;
                    break;
                }
            }
        }
        assert!(
            matched_monotone,
            "seam inflow at ({},{}) must receive monotone elevation from adjacent north exit",
            inflow.cell_x, inflow.cell_z
        );
    }

    // Verify adjacent 1024 m macro-to-macro handoff: macro (-1, -2) north of macro (-1, -1).
    let macro_north = solve_macro_watershed(-1, -2, &[], &field, &plan);
    let handoff = macro_north.extract_edge_boundaries(MacroEdge::South);
    assert!(
        !handoff.is_empty(),
        "expected southern handoff boundaries from northern 1024 m macro tile"
    );
    assert!(handoff.iter().all(|b| b.cell_z == -128 && !b.is_outlet && b.inflow_accum > 0.0));
    let stitched_south_macro = solve_macro_watershed(-1, -1, &handoff, &field, &plan);
    stitched_south_macro
        .to_solve_result()
        .verify_monotone_acyclic()
        .expect("macro-to-macro stitched watershed must stay 100% monotone and cycle-free");
    let stitched_max = stitched_south_macro
        .tile
        .flow_accum
        .iter()
        .copied()
        .fold(0.0_f32, f32::max);
    let unstitched_max = macro_ws
        .tile
        .flow_accum
        .iter()
        .copied()
        .fold(0.0_f32, f32::max);
    assert!(
        stitched_max > unstitched_max,
        "macro-to-macro handoff must increase downstream trunk discharge ({stitched_max} > {unstitched_max})"
    );
}

#[test]
fn exact_determinism_and_edge_case_safety() {
    let field = HillsideMacroFieldFixture::default();
    let plan = sample_hydromill_pilot_site_plan();
    let boundary = default_pilot_outlet_boundary();

    // Repeated runs produce bit-for-bit identical BasinTile and MacroWatershed outputs.
    let run_a = solve_basin(-2, -2, 8.0, 32, &boundary, &field, &plan);
    let run_b = solve_basin(-2, -2, 8.0, 32, &boundary, &field, &plan);
    assert_eq!(run_a, run_b, "solve_basin must be bit-for-bit deterministic");

    let macro_a = solve_macro_watershed(-1, -1, &[], &field, &plan);
    let macro_b = solve_macro_watershed(-1, -1, &[], &field, &plan);
    assert_eq!(macro_a, macro_b, "solve_macro_watershed must be bit-for-bit deterministic");

    // Out-of-tile BasinBoundary never panics and falls back safely.
    let far_boundary = BasinBoundary {
        id: "far_away".to_string(),
        cell_x: 99_999,
        cell_z: 99_999,
        elevation_m: 0.0,
        inflow_accum: 50.0,
        is_outlet: true,
    };
    let safe_tile = solve_basin(0, 0, 8.0, 16, &far_boundary, &field, &plan);
    assert_eq!(safe_tile.width, 16);
    assert_eq!(safe_tile.height, 16);
    for lz in 0..16 {
        for lx in 0..16 {
            let tr = trace_flow_path(&safe_tile, lx, lz);
            assert!(tr.reached_outlet && !tr.has_cycle && !tr.exited_bounds);
        }
    }

    // Degenerate 100%-protected tile still produces zero incision, zero cycles, zero panics.
    let mut full_prot_plan = plan.clone();
    full_prot_plan.protected_volumes.push(ProtectedVolume {
        id: "entire_test_tile".to_string(),
        kind: "test_lock".to_string(),
        geometry: ProtectedGeometry::aabb(-100.0, -100.0, 200.0, 200.0),
        min_y: -50.0,
        max_y: 250.0,
        clearance_m: 10.0,
        locked: true,
    });
    let prot_res = solve_basin_detailed(0, 0, 8.0, 8, &[], &field, &full_prot_plan)
        .expect("100% protected tile solves safely");
    prot_res
        .verify_monotone_acyclic()
        .expect("100% protected tile remains monotone and cycle-free");
    assert!(prot_res.tile.channel_depth_m.iter().all(|&d| d == 0.0));
    assert!(prot_res.tile.waterfall_drop_m.iter().all(|&d| d == 0.0));
    assert!(prot_res.tile.waterfalls.is_empty());

    // Zero-size input returns empty tile gracefully rather than panicking.
    let empty_tile = solve_basin(0, 0, 8.0, 0, &boundary, &field, &plan);
    assert_eq!(empty_tile.width, 0);
    assert_eq!(empty_tile.height, 0);

    // Cliff-only custom field check: steep fault step guarantees waterfall.
    struct CrispCliffField;
    impl MacroField for CrispCliffField {
        fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
            let trough = (x - 64.0).abs() * 0.08;
            let drop = if z < 64.0 { 10.0 } else { 0.0 };
            let slope_north = (128.0 - z).max(0.0) * 0.12;
            let on_scarp = (z - 64.0).abs() <= 10.0;
            MacroSample {
                elevation: 2.0 + slope_north + drop + trough,
                ridge_weight: 0.2,
                cliff_mask: if on_scarp { 0.9 } else { 0.05 },
                lithology: if on_scarp {
                    LithologyId::Basalt
                } else {
                    LithologyId::Limestone
                },
                fault_offset: if on_scarp { 10.0 } else { 0.0 },
                strata_phase: 0.5,
                slope_2m: if on_scarp { 1.4 } else { 0.12 },
                slope_6m: if on_scarp { 1.2 } else { 0.12 },
                wetness: 0.2,
                boundary_mode: if on_scarp {
                    BoundaryMode::NaturalCliff
                } else {
                    BoundaryMode::WalkableBank
                },
            }
        }
    }
    let scarp_outlet = BasinBoundary {
        id: "scarp_outlet".to_string(),
        cell_x: 8,
        cell_z: 15,
        elevation_m: 0.0,
        inflow_accum: 0.0,
        is_outlet: true,
    };
    let scarp_tile = solve_basin(0, 0, 8.0, 16, &scarp_outlet, &CrispCliffField, &plan);
    assert!(
        !scarp_tile.waterfalls.is_empty(),
        "expected waterfall across 10 m basalt fault scarp"
    );
    assert!(
        scarp_tile.waterfalls.iter().any(|w| (3.0..=18.0).contains(&w.drop_m)),
        "expected basalt scarp waterfall in 3..=18 m window: {:?}",
        scarp_tile.waterfalls
    );
}

#[test]
fn enclosed_protected_ring_and_polygon_volume_preserve_monotonicity() {
    let field = HillsideMacroFieldFixture::default();
    let mut plan = sample_hydromill_pilot_site_plan();

    // Add a closed rectangular ring of 4 protected walls around an interior pocket
    // at x in [-420, -380], z in [-520, -480] plus a polygonal courtyard volume.
    plan.protected_volumes.push(ProtectedVolume {
        id: "ring_north".to_string(),
        kind: "retaining_wall".to_string(),
        geometry: ProtectedGeometry::aabb(-424.0, -528.0, -376.0, -518.0),
        min_y: 20.0,
        max_y: 90.0,
        clearance_m: 0.5,
        locked: true,
    });
    plan.protected_volumes.push(ProtectedVolume {
        id: "ring_south".to_string(),
        kind: "retaining_wall".to_string(),
        geometry: ProtectedGeometry::aabb(-424.0, -482.0, -376.0, -472.0),
        min_y: 20.0,
        max_y: 90.0,
        clearance_m: 0.5,
        locked: true,
    });
    plan.protected_volumes.push(ProtectedVolume {
        id: "ring_west".to_string(),
        kind: "retaining_wall".to_string(),
        geometry: ProtectedGeometry::aabb(-424.0, -528.0, -414.0, -472.0),
        min_y: 20.0,
        max_y: 90.0,
        clearance_m: 0.5,
        locked: true,
    });
    plan.protected_volumes.push(ProtectedVolume {
        id: "ring_east".to_string(),
        kind: "retaining_wall".to_string(),
        geometry: ProtectedGeometry::aabb(-386.0, -528.0, -376.0, -472.0),
        min_y: 20.0,
        max_y: 90.0,
        clearance_m: 0.5,
        locked: true,
    });
    plan.protected_volumes.push(ProtectedVolume {
        id: "courtyard_poly".to_string(),
        kind: "landmark_pad".to_string(),
        geometry: ProtectedGeometry::polygon(vec![
            [-300.0, -410.0],
            [-275.0, -410.0],
            [-270.0, -385.0],
            [-295.0, -380.0],
        ]),
        min_y: 10.0,
        max_y: 60.0,
        clearance_m: 1.0,
        locked: true,
    });
    plan.validate().expect("ring+polygon plan valid");

    let detailed = solve_basin_detailed(
        -2,
        -2,
        8.0,
        32,
        &[default_pilot_outlet_boundary()],
        &field,
        &plan,
    )
    .expect("ring+polygon basin solves cleanly");

    detailed
        .verify_monotone_acyclic()
        .expect("enclosed ring and polygon protected volumes remain 100% monotone and cycle-free");

    for idx in 0..detailed.protected_mask.len() {
        if detailed.protected_mask[idx] {
            assert_eq!(detailed.tile.channel_depth_m[idx], 0.0);
            assert_eq!(detailed.tile.waterfall_drop_m[idx], 0.0);
        }
    }
}
