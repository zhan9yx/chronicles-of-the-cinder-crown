//! Independent WP-050-T End-to-End Rust Acceptance & Regression Suite (`v05_regression.rs`).
//!
//! Exercises the REAL `godot/data/capital_relief_v05.json` pilot plan through the live
//! `seed_core::relief::pipeline::ReliefWorldPipeline` and its integrated Wave 1-3 modules
//! (`orography`, `watershed`, `parcels`, `streets`, `habitat`, `density`, `columns`, `mesher`,
//! `stitch`, `foundation`, `retaining`, `surface`), verifying EVERY Astra Section 10 Rust gate:
//!   1. Cross-seed stability across 4 distinct world seeds (0 rejected parcels/plinths, locked hydro anchors).
//!   2. Full D..L determinism (bit-exact `city_solution` digest + `MeshPacket` digests across LODs & stitch).
//!   3. Strict `ProtectedVolume` edit refusal (6 distinct volumes) + valid unprotected hillside carve.
//!   4. Multi-span `arch_south_bluff_sea_gate`, `pass_east_arcade_undercroft`, and `pass_guild_bridge_vault`
//!      under/over clearances with 0 wrong snap-up and real `-Y` underside ceiling triangles.
//!   5. 0 plinth gaps > 25 mm (`PLINTH_MAX_GAP_Q`) across all 33 pilot plinths + retaining wall integrity.
//!   6. 0 watershed loops, 0 internal sinks, and 100% monotone non-ascending drainage over all 16,384 macro cells.
//!   7. 55%-80% habitat forest canopy coverage on real pipeline terrain with 0 cross-tile duplicates & 0 intrusions.
//!   8. Adaptive Horizon Rings 1-3: real northern peak elevation angles in 11-19 deg from H3/V1/V4,
//!      <= 120k total triangles, 0 Ring 1 city intrusion or L18/L20 occlusion, and 0 vertex fog baking.

use std::collections::{BTreeMap, BTreeSet, HashMap};

use seed_core::relief::columns::TerrainEditOp;
use seed_core::relief::habitat::{
    CANOPY_MAX_SLOPE_DEG, crown_radius_m, instance_height_m, sample_habitat, view_corridor_h_clear,
};
use seed_core::relief::pipeline::{
    HorizonRingOptions, NeighborLods, ReliefWorldPipeline, world_xz_to_tile,
};
use seed_core::relief::watershed::{D8_NO_FLOW, d8_offset, trace_flow_path};
use seed_core::relief::{
    BoundaryMode, HabitatInstance, HabitatLayer, LithologyId, MacroField, PLINTH_MAX_GAP_Q,
    PlinthKind, ReliefSitePlan, SurfaceQuery, point_in_polygon_xz, point_to_segment_distance_2d,
};

const CAPITAL_RELIEF_V05_JSON: &str = include_str!("../../../godot/data/capital_relief_v05.json");
const RELIEF_CAMERA_PROBES_JSON: &str = include_str!("../../../godot/data/relief_camera_probes.json");
const PRIMARY_SEED: u64 = 20_261_221;
const SECONDARY_SEEDS: [u64; 3] = [202_604, 42, 777_888];

// ---------------------------------------------------------------------------
// 1. Cross-Seed Stability on Real `capital_relief_v05.json`
// ---------------------------------------------------------------------------

#[test]
fn cross_seed_stability_on_real_capital_relief_v05() {
    let all_seeds = [PRIMARY_SEED, SECONDARY_SEEDS[0], SECONDARY_SEEDS[1], SECONDARY_SEEDS[2]];
    let mut wild_elev_profiles: Vec<Vec<f64>> = Vec::with_capacity(all_seeds.len());

    for &seed in &all_seeds {
        let pipeline = ReliefWorldPipeline::from_json(seed, CAPITAL_RELIEF_V05_JSON)
            .unwrap_or_else(|e| panic!("seed {seed} failed to load capital_relief_v05.json: {e}"));
        let summary = pipeline.city_solution_summary();
        let city = pipeline.city_solution();

        assert_eq!(summary.parcel_count, 33, "seed {seed}: expected 33 pilot parcels");
        assert_eq!(summary.rejected_parcel_count, 0, "seed {seed}: expected 0 rejected parcels");
        assert_eq!(summary.street_edge_count, 44, "seed {seed}: expected 44 street edges");
        assert_eq!(summary.plinth_count, 33, "seed {seed}: expected 33 solved plinths");
        assert_eq!(summary.rejected_plinth_count, 0, "seed {seed}: expected 0 rejected plinths");
        assert!(
            summary.retaining_run_count >= 150,
            "seed {seed}: expected >= 150 retaining runs, got {}",
            summary.retaining_run_count
        );
        assert_eq!(
            city.retaining_runs.len(),
            city.retaining_details.len(),
            "seed {seed}: retaining_runs and retaining_details must pair 1:1"
        );
        assert!(
            summary.arch_count >= 3,
            "seed {seed}: expected >= 3 explicit arches/passageways, got {}",
            summary.arch_count
        );
        assert_eq!(summary.protected_volume_count, 18, "seed {seed}: expected 18 protected volumes");
        assert_eq!(summary.legacy_terrace_cut_count, 8, "seed {seed}: expected 8 legacy terrace cuts");

        for pl in &city.plinths {
            assert_ne!(pl.kind, PlinthKind::Rejected, "seed {seed}: plinth {} rejected", pl.placement_id);
            assert!(
                pl.max_gap_q <= PLINTH_MAX_GAP_Q,
                "seed {seed}: plinth {} gap {} Q > 25 mm ({} Q)",
                pl.placement_id,
                pl.max_gap_q.0,
                PLINTH_MAX_GAP_Q.0
            );
        }

        // Verify locked Hydro-Mill spawn & anchor supports remain pinned across every seed.
        let spawn_hit = pipeline
            .sample_support(-324.0, 38.0, -468.0, 12.0, 2.0)
            .unwrap_or_else(|| panic!("seed {seed}: missing support at Hydro-Mill spawn (-324,-468)"));
        assert!(
            (spawn_hit.y_m() - 34.0).abs() <= 0.6,
            "seed {seed}: spawn support drifted to {:.3} m (expected ~34.0 m)",
            spawn_hit.y_m()
        );
        let anchor_hit = pipeline
            .sample_support(-318.0, 38.0, -482.0, 12.0, 2.0)
            .unwrap_or_else(|| panic!("seed {seed}: missing support at HydroMillAnchor (-318,-482)"));
        assert!(
            (anchor_hit.y_m() - 34.0).abs() <= 0.6,
            "seed {seed}: anchor support drifted to {:.3} m (expected ~34.0 m)",
            anchor_hit.y_m()
        );

        // Sample wilderness profile far outside locked city to verify genuine seed diversity.
        let mut profile = Vec::new();
        for gx in (-1200..=1200).step_by(300) {
            for gz in (-2800..=-1400).step_by(350) {
                let s = pipeline.field().sample_macro(f64::from(gx), f64::from(gz));
                assert!(s.elevation.is_finite(), "seed {seed}: non-finite elevation at ({gx},{gz})");
                profile.push(s.elevation);
            }
        }
        wild_elev_profiles.push(profile);
    }

    // Confirm distinct seeds genuinely vary wilderness terrain relief.
    let mut diverged_pts = 0usize;
    for (a, b) in wild_elev_profiles[0].iter().zip(wild_elev_profiles[1].iter()) {
        if (a - b).abs() > 0.5 {
            diverged_pts += 1;
        }
    }
    assert!(
        diverged_pts * 2 >= wild_elev_profiles[0].len(),
        "expected distinct seeds to diverge on >= 50% of wilderness probes (got {diverged_pts}/{})",
        wild_elev_profiles[0].len()
    );
}

// ---------------------------------------------------------------------------
// 2. Full `D..L` Determinism (`city_solution` Digest + `MeshPacket` Digests)
// ---------------------------------------------------------------------------

#[test]
fn full_d_through_l_determinism_city_solution_and_mesh_packets() {
    let pipe_a = ReliefWorldPipeline::from_json(PRIMARY_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline A init");
    let pipe_b = ReliefWorldPipeline::from_json(PRIMARY_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline B init");

    assert_eq!(pipe_a.revision(), pipe_b.revision());
    assert_eq!(pipe_a.city_solution().digest_hex, pipe_b.city_solution().digest_hex);
    assert_eq!(pipe_a.city_solution().digest_hex.len(), 64);
    assert_eq!(pipe_a.city_solution_json(), pipe_b.city_solution_json());

    let hero_tiles = [
        world_xz_to_tile(-324.0, -468.0), // Hydro-Mill spawn
        world_xz_to_tile(-324.0, -389.0), // South Bluff Arch
        world_xz_to_tile(-228.0, -492.0), // East Arcade Undercroft
        world_xz_to_tile(-210.0, -562.0), // Guild Bridge Vault
    ];

    for &(tx, tz) in &hero_tiles {
        for lod in 0u8..=3u8 {
            let nlods = if lod == 0 {
                NeighborLods {
                    west: Some(1),
                    east: Some(1),
                    north: Some(0),
                    south: Some(1),
                }
            } else {
                NeighborLods::same(lod)
            };
            let pkt_a = pipe_a.build_tile_packet(tx, tz, lod, nlods);
            let pkt_b = pipe_b.build_tile_packet(tx, tz, lod, nlods);

            pkt_a
                .validate_geometry()
                .unwrap_or_else(|e| panic!("tile ({tx},{tz}) lod={lod} invalid geometry: {e}"));
            pkt_a
                .verify_digest()
                .unwrap_or_else(|e| panic!("tile ({tx},{tz}) lod={lod} invalid digest: {e}"));
            assert_eq!(
                pkt_a.digest, pkt_b.digest,
                "tile ({tx},{tz}) lod={lod} MeshPacket digest diverged across identical runs"
            );
            assert_eq!(pkt_a.positions.len(), pkt_b.positions.len());
            assert_eq!(pkt_a.indices.len(), pkt_b.indices.len());
            assert_eq!(pkt_a.collider_tris.len(), pkt_b.collider_tris.len());
            assert!(!pkt_a.positions.is_empty(), "tile ({tx},{tz}) lod={lod} emitted 0 verts");
            assert!(!pkt_a.collider_tris.is_empty(), "tile ({tx},{tz}) lod={lod} emitted 0 collider tris");

            // Validate semantic CUSTOM0/CUSTOM1 material weights on every vertex.
            for (vi, (c0, c1)) in pkt_a.custom0.iter().zip(pkt_a.custom1.iter()).enumerate() {
                assert!(
                    c0.iter().all(|v| v.is_finite() && *v >= -1e-4 && *v <= 1.0 + 1e-4),
                    "tile ({tx},{tz}) lod={lod} v={vi} custom0 out of [0,1]: {c0:?}"
                );
                let wsum: f32 = c1.iter().sum();
                assert!(
                    c1.iter().all(|v| v.is_finite() && *v >= -1e-5) && (wsum - 1.0).abs() <= 1e-3,
                    "tile ({tx},{tz}) lod={lod} v={vi} custom1 weights unnormalized (sum={wsum}): {c1:?}"
                );
            }
        }
    }
}

// ---------------------------------------------------------------------------
// 3. Strict ProtectedVolume Edit Refusal & Valid Hillside Edit Invalidation
// ---------------------------------------------------------------------------

#[test]
fn protected_volume_six_locks_refused_and_valid_carve_succeeds() {
    let pipeline = ReliefWorldPipeline::from_json(PRIMARY_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline init");
    let rev0 = pipeline.revision();
    assert_eq!(rev0.terrain_edit_revision, 0);

    let spawn_before = pipeline
        .sample_support(-324.0, 38.0, -468.0, 12.0, 2.0)
        .expect("spawn support before edits");

    let protected_probes: &[(&str, [f64; 3], f64)] = &[
        ("pv_main_mill_canal", [-327.0, 32.0, -520.0], 2.5),
        ("pv_player_spawn_pad", [-324.0, 35.0, -468.0], 2.0),
        ("pv_hydro_anchor_rig_and_mpm", [-318.0, 36.0, -482.0], 2.0),
        ("pv_npc_tomas_station", [-312.0, 35.0, -479.0], 1.5),
        ("pv_waterwheel_1_sweep", [-326.0, 34.5, -520.0], 2.0),
        ("pv_landmark_l08_core", [-312.0, 38.0, -520.0], 2.0),
    ];

    for (idx, (label, center, radius)) in protected_probes.iter().enumerate() {
        let op = TerrainEditOp::carve_sphere((idx + 1) as u64, *center, *radius);
        let err = pipeline
            .apply_edit(op)
            .expect_err(&format!("edit overlapping {label} MUST be refused"));
        assert!(
            err.to_string().contains("ProtectedVolume"),
            "{label} refusal must cite ProtectedVolume, got: {err}"
        );
        assert_eq!(pipeline.revision(), rev0, "{label} refusal must NOT bump revision");
        assert_eq!(pipeline.edit_count(), 0, "{label} refusal must NOT increment edit_count");
    }

    // Valid unprotected hillside carve on west bluff (-440, uy, -435).
    let ux = -440.0;
    let uz = -435.0;
    let base_hit = pipeline
        .sample_support(ux, 90.0, uz, 90.0, 2.0)
        .expect("unprotected hillside must have walkable support");
    let uy = base_hit.y_m();
    assert!(!pipeline.is_protected(ux, uy, uz), "edit target must be unprotected");

    let (tx, tz) = world_xz_to_tile(ux, uz);
    let pkt_before = pipeline.build_tile_packet(tx, tz, 1, NeighborLods::same(1));
    let rev1 = pipeline
        .apply_edit(TerrainEditOp::carve_sphere(99, [ux, uy, uz], 3.5))
        .expect("valid unprotected hillside edit must succeed");
    assert_eq!(rev1.terrain_edit_revision, 1);
    assert_eq!(pipeline.revision(), rev1);
    assert_eq!(pipeline.edit_count(), 1);

    let pkt_after = pipeline.build_tile_packet(tx, tz, 1, NeighborLods::same(1));
    assert_eq!(pkt_after.revision, rev1);
    assert_ne!(pkt_after.digest, pkt_before.digest, "carved tile MeshPacket digest must change");

    let hit_after = pipeline
        .sample_support(ux, uy + 5.0, uz, 20.0, 2.0)
        .expect("carved crater floor must remain supported");
    assert!(
        hit_after.y_m() <= uy - 1.5,
        "3.5 m carve sphere must lower ground from {:.2} m, got {:.2} m",
        uy,
        hit_after.y_m()
    );

    // Spawn support untouched by west hillside carve.
    let spawn_after = pipeline
        .sample_support(-324.0, 38.0, -468.0, 12.0, 2.0)
        .expect("spawn support after valid edit");
    assert_eq!(spawn_after.y_q, spawn_before.y_q);
}

// ---------------------------------------------------------------------------
// 4. Multi-Span `arch_south_bluff_sea_gate` & Vaulted Passageway Clearances
// ---------------------------------------------------------------------------

#[test]
fn multispan_arch_and_vault_passageways_under_over_clearances() {
    let pipeline = ReliefWorldPipeline::from_json(PRIMARY_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline init");

    // 4a. Natural Rock Arch: `arch_south_bluff_sea_gate` at (-324, 15.0..22.5, -389)
    let arch_x = -324.0;
    let arch_z = -389.0;
    let spans = pipeline.spans_at(arch_x, arch_z);
    assert!(
        spans.len() >= 2,
        "arch_south_bluff_sea_gate must have >= 2 stacked solid spans, got {:?}",
        spans
    );

    let under = pipeline
        .sample_support(arch_x, 16.8, arch_z, 4.0, 2.0)
        .expect("walkable lower floor beneath arch_south_bluff_sea_gate");
    assert!(
        (under.y_m() - 15.0).abs() <= 0.55,
        "under-arch support must be ~15.0 m (0 wrong snap-up), got {:.3} m",
        under.y_m()
    );
    assert!(
        under.clearance_above_q.to_meters() >= 3.0,
        "under-arch clearance must be >= 3.0 m, got {:.2} m",
        under.clearance_above_q.to_meters()
    );

    let over = pipeline
        .sample_support(arch_x, 24.5, arch_z, 4.0, 2.0)
        .expect("walkable upper deck on top of arch_south_bluff_sea_gate");
    assert!(
        (over.y_m() - 22.5).abs() <= 0.55,
        "over-arch support must be ~22.5 m, got {:.3} m",
        over.y_m()
    );
    assert!(
        over.y_m() - under.y_m() >= 6.0,
        "upper deck ({:.2} m) must clear lower floor ({:.2} m) by >= 6.0 m",
        over.y_m(),
        under.y_m()
    );

    // Confirm real `-Y` underside ceiling triangles exist in LOD 0 MeshPacket for the arch tile.
    let (atx, atz) = world_xz_to_tile(arch_x, arch_z);
    let arch_pkt = pipeline.build_tile_packet(atx, atz, 0, NeighborLods::same(0));
    let mut underside_tris = 0usize;
    for tri in arch_pkt.indices.chunks_exact(3) {
        let ny = (arch_pkt.normals[tri[0] as usize][1]
            + arch_pkt.normals[tri[1] as usize][1]
            + arch_pkt.normals[tri[2] as usize][1])
            / 3.0;
        if ny < -0.5 {
            underside_tris += 1;
        }
    }
    assert!(
        underside_tris > 0,
        "arch tile ({atx},{atz}) must emit real -Y underside ceiling triangles"
    );

    // 4b. Vaulted Passageways: `pass_east_arcade_undercroft` & `pass_guild_bridge_vault`
    let vaults: &[(&str, f64, f64, f64, f64)] = &[
        ("pass_east_arcade_undercroft", -228.0, -492.0, 34.0, 42.0),
        ("pass_guild_bridge_vault", -210.0, -562.0, 42.0, 50.0),
    ];
    for &(vid, vx, vz, expected_floor, expected_deck) in vaults {
        assert!(
            pipeline.city_solution().arches.iter().any(|a| a.id == vid),
            "vault {vid} missing from CitySolution::arches"
        );
        let v_spans = pipeline.spans_at(vx, vz);
        assert!(
            v_spans.len() >= 2,
            "vault {vid} at ({vx},{vz}) expected >= 2 stacked spans, got {:?}",
            v_spans
        );
        let v_under = pipeline
            .sample_support(vx, expected_floor + 1.8, vz, 4.0, 2.0)
            .unwrap_or_else(|| panic!("missing lower floor under vault {vid}"));
        let v_over = pipeline
            .sample_support(vx, expected_deck + 2.0, vz, 4.0, 2.0)
            .unwrap_or_else(|| panic!("missing upper deck over vault {vid}"));
        assert!(
            (v_under.y_m() - expected_floor).abs() <= 0.75,
            "vault {vid} lower floor expected ~{expected_floor:.1} m (no snap-up), got {:.3} m",
            v_under.y_m()
        );
        assert!(
            v_under.clearance_above_q.to_meters() >= 3.0,
            "vault {vid} headroom expected >= 3.0 m, got {:.2} m",
            v_under.clearance_above_q.to_meters()
        );
        assert!(
            (v_over.y_m() - expected_deck).abs() <= 0.75,
            "vault {vid} upper deck expected ~{expected_deck:.1} m, got {:.3} m",
            v_over.y_m()
        );
    }
}

// ---------------------------------------------------------------------------
// 5. Zero Plinth Gaps > 25 mm & Retaining Wall Integrity
// ---------------------------------------------------------------------------

#[test]
fn zero_plinth_gaps_gt_25mm_and_retaining_wall_integrity() {
    let pipeline = ReliefWorldPipeline::from_json(PRIMARY_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline init");
    let city = pipeline.city_solution();

    assert_eq!(city.plinths.len(), 33);
    assert_eq!(city.plinth_geometries.len(), 33);
    assert_eq!(city.retaining_runs.len(), city.retaining_details.len());
    assert!(city.retaining_runs.len() >= 190);

    let mut max_gap_mm = 0.0_f64;
    let mut violations = 0usize;
    let mut distinct_floor_bins: BTreeSet<i64> = BTreeSet::new();

    for pl in &city.plinths {
        let gap_mm = pl.max_gap_q.to_meters() * 1000.0;
        max_gap_mm = max_gap_mm.max(gap_mm);
        if pl.max_gap_q > PLINTH_MAX_GAP_Q || pl.kind == PlinthKind::Rejected {
            violations += 1;
        }
        distinct_floor_bins.insert((pl.floor_y_q.to_meters() / 2.0).round() as i64);
    }

    println!(
        "V05_REG_PLINTHS count={} max_gap_mm={:.2} violations={} distinct_2m_tiers={} retaining_runs={}",
        city.plinths.len(),
        max_gap_mm,
        violations,
        distinct_floor_bins.len(),
        city.retaining_runs.len()
    );
    assert_eq!(violations, 0, "expected 0 plinth gaps > 25 mm (max={max_gap_mm:.2} mm)");
    assert!(
        distinct_floor_bins.len() >= 7,
        "expected >= 7 distinct pilot building elevation tiers, got {}",
        distinct_floor_bins.len()
    );
}

// ---------------------------------------------------------------------------
// 6. Zero Watershed Loops & Monotone Acyclic Drainage on Real Pilot Macro Tile
// ---------------------------------------------------------------------------

#[test]
fn zero_watershed_loops_and_monotone_drainage_on_real_plan() {
    let pipeline = ReliefWorldPipeline::from_json(PRIMARY_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline init");
    let mw = pipeline.macro_watershed_for_world(-324.0, -468.0);
    let solve_res = mw.to_solve_result();

    solve_res
        .verify_monotone_acyclic()
        .expect("macro watershed must be 100% monotone non-ascending and cycle-free");

    let tile = &mw.tile;
    let mut cycles = 0usize;
    let mut non_outlet_terminations = 0usize;
    let mut accum_violations = 0usize;

    for lz in 0..tile.height {
        for lx in 0..tile.width {
            let trace = trace_flow_path(tile, lx, lz);
            if trace.has_cycle {
                cycles += 1;
            }
            if !trace.reached_outlet || trace.exited_bounds {
                non_outlet_terminations += 1;
            }
            let idx = tile.cell_index(lx, lz).unwrap();
            let dir = tile.flow_dir[idx];
            if dir != D8_NO_FLOW {
                let (dx, dz) = d8_offset(dir).unwrap();
                let n_idx = tile
                    .cell_index((lx as i32 + dx) as u32, (lz as i32 + dz) as u32)
                    .unwrap();
                if tile.flow_accum[n_idx] <= tile.flow_accum[idx] {
                    accum_violations += 1;
                }
            }
        }
    }

    let protected_cells = mw.protected_mask.iter().filter(|&&b| b).count();
    println!(
        "V05_REG_WATERSHED cells={}x{} outlets={} cycles={} non_outlet={} accum_err={} protected_cells={}",
        tile.width,
        tile.height,
        tile.outlets.len(),
        cycles,
        non_outlet_terminations,
        accum_violations,
        protected_cells
    );

    assert_eq!(cycles, 0, "expected 0 watershed flow loops");
    assert_eq!(non_outlet_terminations, 0, "expected 0 internal no-outlet sinks");
    assert_eq!(accum_violations, 0, "expected strictly increasing downstream flow accumulation");
    assert!(protected_cells > 0, "expected protected hydro cells masked in macro watershed");
}

// ---------------------------------------------------------------------------
// 7. 55%-80% Habitat Forest Canopy Coverage & Zero Intrusion on Real Pipeline
// ---------------------------------------------------------------------------

fn habitat_point_violates_corridor(
    x: f64,
    z: f64,
    top_y: f64,
    pad_m: f64,
    plan: &ReliefSitePlan,
) -> bool {
    for vc in &plan.view_corridors {
        if let Some(h_clear) = view_corridor_h_clear(vc, x, z, pad_m) {
            if top_y > h_clear + 1e-3 {
                return true;
            }
        }
    }
    false
}

fn measure_forestable_canopy_pct(
    poly: &[[f64; 2]],
    instances: &[HabitatInstance],
    pipeline: &ReliefWorldPipeline,
) -> (f64, usize, usize) {
    let plan = pipeline.plan();
    let field = pipeline.field();
    let mut min_x = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for &[px, pz] in poly {
        min_x = min_x.min(px);
        max_x = max_x.max(px);
        min_z = min_z.min(pz);
        max_z = max_z.max(pz);
    }

    let canopies: Vec<(f64, f64, f64)> = instances
        .iter()
        .filter(|i| i.layer == HabitatLayer::CanopyTree)
        .map(|i| {
            let r = crown_radius_m(&i.entry_id, i.scale);
            (i.position_q[0].to_meters(), i.position_q[2].to_meters(), r * r)
        })
        .collect();

    let step = 1.0_f64;
    let nx = ((max_x - min_x) / step).ceil().max(1.0) as usize;
    let nz = ((max_z - min_z) / step).ceil().max(1.0) as usize;
    let mut forestable = 0usize;
    let mut covered = 0usize;

    for iz in 0..nz {
        let z = min_z + (iz as f64 + 0.5) * step;
        for ix in 0..nx {
            let x = min_x + (ix as f64 + 0.5) * step;
            if !point_in_polygon_xz(x, z, poly) {
                continue;
            }
            let Some(hit) = pipeline.highest_walkable(x, z) else {
                continue;
            };
            let sy = hit.y_m();
            if sy <= 0.5 {
                continue;
            }
            let ms = field.sample_macro(x, z);
            let slope_deg = f64::from(ms.slope_2m.max(ms.slope_6m)).atan().to_degrees();
            if slope_deg > f64::from(CANOPY_MAX_SLOPE_DEG)
                || ms.lithology == LithologyId::Scree
                || ms.cliff_mask >= 0.65
                || ms.boundary_mode == BoundaryMode::NaturalCliff
            {
                continue;
            }
            if pipeline.is_protected(x, sy + 1.0, z) {
                continue;
            }
            if plan.parcels.iter().any(|p| point_in_polygon_xz(x, z, &p.polygon_xz)) {
                continue;
            }
            if habitat_point_violates_corridor(x, z, sy + 10.0, 3.25, plan) {
                continue;
            }
            forestable += 1;
            if canopies
                .iter()
                .any(|&(cx, cz, r2)| (x - cx).powi(2) + (z - cz).powi(2) <= r2)
            {
                covered += 1;
            }
        }
    }

    let pct = if forestable > 0 {
        (covered as f64 / forestable as f64) * 100.0
    } else {
        0.0
    };
    (pct, covered, forestable)
}

#[test]
fn habitat_canopy_coverage_55_to_80_pct_and_zero_intrusions() {
    let pipeline = ReliefWorldPipeline::from_json(PRIMARY_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline init");
    let plan = pipeline.plan();

    // Sample all 45 32m tiles covering South Bluff x=[-480,-192), z=[-480,-320).
    let mut all_instances: Vec<HabitatInstance> = Vec::new();
    let mut seen_ids: BTreeSet<u64> = BTreeSet::new();
    let mut dup_ids = 0usize;
    let mut protected_intrusions = 0usize;
    let mut corridor_violations = 0usize;
    let mut layer_counts: BTreeMap<u8, usize> = BTreeMap::new();

    for tz in -15..=-11 {
        for tx in -15..=-7 {
            let tile = sample_habitat(tx, tz, 32.0, &pipeline, pipeline.field(), plan, PRIMARY_SEED);
            for inst in tile.instances {
                if !seen_ids.insert(inst.instance_id) {
                    dup_ids += 1;
                }
                let x = inst.position_q[0].to_meters();
                let y = inst.position_q[1].to_meters();
                let z = inst.position_q[2].to_meters();
                let h = instance_height_m(inst.layer, &inst.entry_id, inst.scale);
                let cr = crown_radius_m(&inst.entry_id, inst.scale);
                if pipeline.is_protected(x, y + 0.5, z) || pipeline.is_protected(x, y + h, z) {
                    protected_intrusions += 1;
                }
                let pad_m = match inst.layer {
                    HabitatLayer::CanopyTree => cr,
                    HabitatLayer::Sapling => cr * 0.65,
                    _ => 0.15,
                };
                if habitat_point_violates_corridor(x, z, y + h, pad_m, plan) {
                    corridor_violations += 1;
                }
                *layer_counts.entry(inst.layer as u8).or_insert(0) += 1;
                all_instances.push(inst);
            }
        }
    }

    assert_eq!(dup_ids, 0, "expected 0 duplicate habitat instance_ids across tile borders");
    assert_eq!(protected_intrusions, 0, "expected 0 habitat protected-volume intrusions");
    assert_eq!(corridor_violations, 0, "expected 0 habitat sightline corridor violations");
    assert!(
        layer_counts.len() >= 5,
        "expected multi-tier habitat strata populated, got {:?}",
        layer_counts
    );

    let primary_zone = plan
        .habitat_zones
        .iter()
        .find(|z| z.id == "hab_south_west_bluff_pines")
        .expect("hab_south_west_bluff_pines zone must exist in capital_relief_v05.json");
    let (primary_pct, primary_cov, primary_tot) =
        measure_forestable_canopy_pct(&primary_zone.polygon_xz, &all_instances, &pipeline);

    println!(
        "V05_REG_HABITAT total_instances={} layers={:?} hab_south_west_bluff_pines={:.2}% ({}/{})",
        all_instances.len(),
        layer_counts,
        primary_pct,
        primary_cov,
        primary_tot
    );
    assert!(
        (55.0..=80.0).contains(&primary_pct),
        "primary south bluff forest canopy coverage {:.2}% must lie within 55%-80%",
        primary_pct
    );
}

// ---------------------------------------------------------------------------
// 8. Adaptive Horizon Rings 1-3 Peaks (11-19 deg), Saddle & <= 120k Tris
// ---------------------------------------------------------------------------

#[test]
fn horizon_rings_1_to_3_peaks_11_to_19_deg_and_120k_budget() {
    let pipeline = ReliefWorldPipeline::from_json(PRIMARY_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline init");
    let plan = pipeline.plan();
    let l18 = [192.0_f64, 180.0, -1144.0];
    let l20 = [544.0_f64, 184.0, -1184.0];

    #[derive(serde::Deserialize)]
    struct CameraRegistry {
        cameras: Vec<CameraProbe>,
    }

    #[derive(serde::Deserialize)]
    struct CameraProbe {
        id: String,
        pos: [f64; 3],
    }

    let registry: CameraRegistry =
        serde_json::from_str(RELIEF_CAMERA_PROBES_JSON).expect("parse relief_camera_probes.json");
    let camera_position = |id: &str| {
        registry
            .cameras
            .iter()
            .find(|camera| camera.id == id)
            .unwrap_or_else(|| panic!("missing {id} in relief_camera_probes.json"))
            .pos
    };
    let h3 = camera_position("H3");
    let cameras = [
        ("H3", h3, [-45.0, 25.0]),
        ("V1", camera_position("V1"), [-35.0, 35.0]),
        ("V4", camera_position("V4"), [-95.0, 15.0]),
    ];

    for (cid, cam_pos, az_band) in cameras {
        let r1 = pipeline.build_horizon_ring(1, cam_pos, Some(plan.bounds_xz));
        let r2 = pipeline.build_horizon_ring(2, cam_pos, Some(plan.bounds_xz));
        let r3 = pipeline.build_horizon_ring(3, cam_pos, Some(plan.bounds_xz));

        for (ring_i, pkt) in [(1, &r1), (2, &r2), (3, &r3)] {
            pkt.validate_geometry()
                .unwrap_or_else(|e| panic!("{cid} Ring {ring_i} invalid geometry: {e}"));
            pkt.verify_digest()
                .unwrap_or_else(|e| panic!("{cid} Ring {ring_i} invalid digest: {e}"));
            assert!(!pkt.positions.is_empty() && !pkt.indices.is_empty());
            assert!(pkt.collider_tris.is_empty(), "{cid} Ring {ring_i} must emit 0 collider tris");
        }

        let total_tris = (r1.indices.len() + r2.indices.len() + r3.indices.len()) / 3;
        assert!(
            total_tris <= 120_000,
            "{cid}: Horizon total tris {total_tris} exceeded 120,000 budget"
        );

        // Ring 1 city cutout check
        let ex = plan.bounds_xz;
        let mut r1_inside = 0usize;
        for tri in r1.indices.chunks_exact(3) {
            let a = r1.positions[tri[0] as usize];
            let b = r1.positions[tri[1] as usize];
            let c = r1.positions[tri[2] as usize];
            let cx = f64::from(a[0] + b[0] + c[0]) / 3.0;
            let cz = f64::from(a[2] + b[2] + c[2]) / 3.0;
            if cx > ex[0] + 0.05 && cx < ex[2] - 0.05 && cz > ex[1] + 0.05 && cz < ex[3] - 0.05 {
                r1_inside += 1;
            }
        }
        assert_eq!(r1_inside, 0, "{cid}: Ring 1 intruded into city exclusion bounds ({r1_inside} tris)");

        // Measure peak elevation angle & prominence in Ring 1..3 northern sector
        let mut max_ang = f64::NEG_INFINITY;
        let mut min_ang = f64::INFINITY;
        let mut max_y = f64::NEG_INFINITY;
        for p in r3.positions.iter().chain(r2.positions.iter()) {
            let dx = f64::from(p[0]) - cam_pos[0];
            let dz = f64::from(p[2]) - cam_pos[2];
            if dz >= -900.0 {
                continue;
            }
            let dist = (dx * dx + dz * dz).sqrt();
            let az = dx.atan2(-dz).to_degrees();
            if az >= az_band[0] && az <= az_band[1] {
                let wy = f64::from(p[1]);
                let ang = (wy - cam_pos[1]).atan2(dist).to_degrees();
                max_ang = max_ang.max(ang);
                min_ang = min_ang.min(ang);
                max_y = max_y.max(wy);
            }
        }
        let prom = (max_ang - min_ang).max(0.0);
        println!(
            "V05_REG_HORIZON[{cid}] tris={total_tris} (R1={} R2={} R3={}) peak_y={max_y:.1}m peak_ang={max_ang:.2}deg prom={prom:.2}deg",
            r1.indices.len() / 3,
            r2.indices.len() / 3,
            r3.indices.len() / 3
        );
        assert!(
            (11.0..=19.0).contains(&max_ang),
            "{cid}: Horizon peak elevation angle {max_ang:.2} deg out of 11..=19 deg"
        );
        assert!(
            prom >= 4.0,
            "{cid}: Horizon peak-to-valley prominence {prom:.2} deg < 4.0 deg"
        );

        // H3 sightline non-occlusion check for L18 and L20 on Ring 1
        if cid == "H3" {
            for (label, target) in [("L18", l18), ("L20", l20)] {
                let dx = target[0] - cam_pos[0];
                let dz = target[2] - cam_pos[2];
                let d_t = (dx * dx + dz * dz).sqrt();
                let mut occ_tris = 0usize;
                for tri in r1.indices.chunks_exact(3) {
                    let a = r1.positions[tri[0] as usize];
                    let b = r1.positions[tri[1] as usize];
                    let c = r1.positions[tri[2] as usize];
                    let cx = f64::from(a[0] + b[0] + c[0]) / 3.0;
                    let cy = f64::from(a[1] + b[1] + c[1]) / 3.0;
                    let cz = f64::from(a[2] + b[2] + c[2]) / 3.0;
                    let perp = point_to_segment_distance_2d(
                        [cx, cz],
                        [cam_pos[0], cam_pos[2]],
                        [target[0], target[2]],
                    );
                    if perp <= 16.0 {
                        let along = ((cx - cam_pos[0]) * dx + (cz - cam_pos[2]) * dz) / d_t;
                        if along > 30.0 && along < d_t - 30.0 {
                            let sight_y = cam_pos[1] + (along / d_t) * (target[1] - cam_pos[1]) - 1.5;
                            if cy > sight_y {
                                occ_tris += 1;
                            }
                        }
                    }
                }
                assert_eq!(occ_tris, 0, "H3 Ring 1 must not occlude {label} (found {occ_tris} tris)");
            }
        }
    }

    // Zero distance-based vertex fog baking invariance check on Ring 3
    let mut cam_b = h3;
    cam_b[2] += 384.0;
    let opts = HorizonRingOptions {
        city_exclusion_bounds: Some(plan.bounds_xz),
        include_skirts: false,
        ..HorizonRingOptions::default()
    };
    let r3_a = pipeline.build_horizon_ring_with_options(3, h3, &opts);
    let r3_b = pipeline.build_horizon_ring_with_options(3, cam_b, &opts);
    let mut cols_a: HashMap<(i64, i64), [f32; 4]> = HashMap::new();
    for (p, c) in r3_a.positions.iter().zip(r3_a.colors.iter()) {
        if p[1] > 300.0 && p[2] < -2200.0 {
            cols_a.insert(((p[0] * 4.0).round() as i64, (p[2] * 4.0).round() as i64), *c);
        }
    }
    let mut matched = 0usize;
    for (p, c) in r3_b.positions.iter().zip(r3_b.colors.iter()) {
        if p[1] > 300.0 && p[2] < -2200.0 {
            let k = ((p[0] * 4.0).round() as i64, (p[2] * 4.0).round() as i64);
            if let Some(ca) = cols_a.get(&k) {
                matched += 1;
                for ch in 0..3 {
                    assert!(
                        (ca[ch] - c[ch]).abs() <= 1e-4,
                        "Horizon Ring 3 vertex RGB drifted with camera distance (fog baking detected!)"
                    );
                }
            }
        }
    }
    assert!(matched >= 10, "expected >= 10 shared Ring 3 peak verts for fog-bake check");
}
