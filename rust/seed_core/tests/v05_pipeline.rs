//! End-to-end WP-050-M integration tests for `seed_core::relief::pipeline::ReliefWorldPipeline`
//! running against the REAL `godot/data/capital_relief_v05.json` pilot plan.
//!
//! Verifies:
//! 1. Full deterministic Wave 1-2 integration (`D..L`): 33 parcels, 33 solved plinths (`0` rejected),
//!    ~190 retaining runs with architectural details, 44 street edges, 3 explicit arches, 18
//!    protected volumes, legacy terrace cuts, and identical SHA-256 digests across runs.
//! 2. `arch_south_bluff_sea_gate` multi-span `sample_support` (~15.0 m below vs ~22.5 m on top,
//!    ZERO upward snap-through) AND real `build_tile_packet` `-Y` underside triangles, valid
//!    `custom0`/`custom1` weights, `collider_tris`, and cross-LOD border stitching.
//! 3. `apply_edit` revision bump, affected-tile cache invalidation, stale-revision detection,
//!    carved column mutation, and strict `ProtectedVolume` edit refusal (zero revision bump).
//! 4. Adaptive screen-error quadtree Horizon Rings 1..3: real northern peaks (`650-715 m`,
//!    `11-19 deg` elevation from H3), low Citadel contrast saddle behind `L18`/`L20`, ZERO
//!    distance-based vertex fog baking, and crisp Ring 1 city/sightline exclusion trimming.

use seed_core::relief::columns::{TerrainEditOp, parse_relief_site_plan_v05};
use seed_core::relief::pipeline::{
    HorizonRingOptions, NeighborLods, ReliefWorldPipeline, world_xz_to_tile,
};
use seed_core::relief::{PLINTH_MAX_GAP_Q, PlinthKind, SurfaceQuery};

const CAPITAL_RELIEF_V05_JSON: &str =
    include_str!("../../../godot/data/capital_relief_v05.json");

const PILOT_SEED: u64 = 202_604;

// ---------------------------------------------------------------------------
// 1. Full Pipeline Integration (`D..L`) & Determinism on Real Pilot Plan
// ---------------------------------------------------------------------------

#[test]
fn pipeline_full_integration_real_capital_relief_v05_deterministic() {
    // Path A: Direct JSON loader (`parse_relief_site_plan_json`).
    let pipeline_a = ReliefWorldPipeline::from_json(PILOT_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("ReliefWorldPipeline::from_json must load real capital_relief_v05.json");
    let pipeline_b = ReliefWorldPipeline::from_json(PILOT_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("second ReliefWorldPipeline::from_json must succeed");

    // Path B: Direct `columns::parse_relief_site_plan_v05` + `ReliefWorldPipeline::new`.
    let raw_plan = parse_relief_site_plan_v05(CAPITAL_RELIEF_V05_JSON)
        .expect("columns::parse_relief_site_plan_v05 must parse real capital_relief_v05.json");
    let pipeline_c = ReliefWorldPipeline::new(PILOT_SEED, raw_plan)
        .expect("ReliefWorldPipeline::new must succeed with parse_relief_site_plan_v05 output");

    let city_a = pipeline_a.city_solution();
    let city_b = pipeline_b.city_solution();
    let summary = pipeline_a.city_solution_summary();

    println!(
        "WP-050-M PILOT SUMMARY: parcels={} (rej={}) streets={} plinths={} (low={} skirt={} semi={} vaulted={} rej={}) retaining={} arches={} protected={} cuts={} digest={}",
        summary.parcel_count,
        summary.rejected_parcel_count,
        summary.street_edge_count,
        summary.plinth_count,
        summary.plinth_low_count,
        summary.plinth_skirt_count,
        summary.plinth_semi_basement_count,
        summary.plinth_vaulted_piers_count,
        summary.rejected_plinth_count,
        summary.retaining_run_count,
        summary.arch_count,
        summary.protected_volume_count,
        summary.legacy_terrace_cut_count,
        summary.digest_hex
    );

    // Full D..L pilot counts.
    assert_eq!(summary.parcel_count, 33, "expected 33 solved pilot parcels");
    assert_eq!(summary.rejected_parcel_count, 0, "expected 0 rejected parcels");
    assert_eq!(summary.street_edge_count, 44, "expected 44 solved pilot street edges");
    assert_eq!(summary.plinth_count, 33, "expected 33 solved pilot plinths");
    assert_eq!(
        summary.rejected_plinth_count, 0,
        "expected 0 rejected pilot plinths"
    );
    assert_eq!(
        city_a.plinth_geometries.len(),
        33,
        "expected 33 companion PlinthGeometrySpecs"
    );
    assert!(
        summary.retaining_run_count >= 190,
        "expected >= 190 deterministic pilot retaining runs (got {})",
        summary.retaining_run_count
    );
    assert_eq!(
        city_a.retaining_details.len(),
        city_a.retaining_runs.len(),
        "retaining_details must pair 1:1 with retaining_runs"
    );
    assert!(
        summary.arch_count >= 3,
        "expected >= 3 explicit pilot arches/passageways, got {}",
        summary.arch_count
    );
    assert_eq!(
        summary.protected_volume_count, 18,
        "expected 18 Hydro-Mill protected volumes"
    );
    assert!(
        summary.legacy_terrace_cut_count >= 1,
        "expected >= 1 legacyTerraceCut"
    );

    // Every plinth respects <= 25 mm grounding gap invariant.
    for pl in &city_a.plinths {
        assert_ne!(pl.kind, PlinthKind::Rejected);
        assert!(
            pl.max_gap_q <= PLINTH_MAX_GAP_Q,
            "plinth '{}' grounding gap {} Q exceeds 25 mm ({} Q)",
            pl.placement_id,
            pl.max_gap_q.0,
            PLINTH_MAX_GAP_Q.0
        );
    }

    // Explicit `arch_south_bluff_sea_gate` must be decoded into DensityContext & CitySolution.
    assert!(
        city_a
            .arches
            .iter()
            .any(|a| a.id == "arch_south_bluff_sea_gate"),
        "arch_south_bluff_sea_gate missing from city solution arches"
    );

    // Direct `parse_relief_site_plan_v05` path also solves all 33 parcels & 33 plinths cleanly.
    let summary_c = pipeline_c.city_solution_summary();
    assert_eq!(summary_c.parcel_count, 33);
    assert_eq!(summary_c.plinth_count, 33);
    assert_eq!(summary_c.rejected_plinth_count, 0);
    assert_eq!(summary_c.street_edge_count, 44);

    // Strict bit-exact determinism across independent runs.
    assert_eq!(city_a.digest_hex, city_b.digest_hex);
    assert_eq!(pipeline_a.city_solution_json(), pipeline_b.city_solution_json());
    assert_eq!(pipeline_a.revision(), pipeline_b.revision());
}

// ---------------------------------------------------------------------------
// 2. `arch_south_bluff_sea_gate` Support Queries, `-Y` Undersides & Cross-LOD Stitch
// ---------------------------------------------------------------------------

#[test]
fn arch_south_bluff_sea_gate_multispan_support_underside_mesh_and_stitch() {
    let pipeline = ReliefWorldPipeline::from_json(PILOT_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline init");

    let arch_x = -324.0;
    let arch_z = -389.0;

    // 1. Multi-span occupancy at arch crown center: must contain >= 2 solid spans (floor + roof).
    let spans = pipeline.spans_at(arch_x, arch_z);
    assert!(
        spans.len() >= 2,
        "expected >= 2 stacked solid spans at arch_south_bluff_sea_gate ({arch_x}, {arch_z}), got {:?}",
        spans
    );

    // 2. Walking UNDER arch: must hit floor (~15.0 m) and NEVER snap up to upper deck (~22.5 m).
    let under_hit = pipeline
        .sample_support(arch_x, 16.8, arch_z, 4.0, 2.0)
        .expect("must find walkable floor beneath arch_south_bluff_sea_gate");
    assert!(
        (under_hit.y_m() - 15.0).abs() <= 0.55,
        "under-arch support must be ~15.0 m, got {:.3} m (span_index={}, clearance={:.2} m)",
        under_hit.y_m(),
        under_hit.span_index,
        under_hit.clearance_above_q.to_meters()
    );
    assert!(
        under_hit.clearance_above_q.to_meters() >= 3.0,
        "under-arch headroom must be >= 3.0 m, got {:.2} m",
        under_hit.clearance_above_q.to_meters()
    );

    // 3. Walking ON TOP of arch: must hit upper deck (~22.5 m).
    let over_hit = pipeline
        .sample_support(arch_x, 24.5, arch_z, 4.0, 2.0)
        .expect("must find walkable upper deck on top of arch_south_bluff_sea_gate");
    assert!(
        (over_hit.y_m() - 22.5).abs() <= 0.55,
        "over-arch support must be ~22.5 m, got {:.3} m",
        over_hit.y_m()
    );
    assert!(
        over_hit.y_m() - under_hit.y_m() >= 6.0,
        "upper deck ({:.2} m) must sit cleanly above lower floor ({:.2} m)",
        over_hit.y_m(),
        under_hit.y_m()
    );

    // 4. Real multi-span chunk mesh on arch tile: verify `-Y` underside faces, collider tris,
    //    normalized semantic `custom0`/`custom1`, and valid sealed SHA-256 digest.
    let (tx, tz) = world_xz_to_tile(arch_x, arch_z);
    let pkt = pipeline.build_tile_packet(tx, tz, 0, NeighborLods::same(0));
    pkt.validate_geometry()
        .expect("arch tile MeshPacket geometry must be valid");
    pkt.verify_digest()
        .expect("arch tile MeshPacket SHA-256 digest must verify");

    assert!(!pkt.positions.is_empty(), "arch tile must emit vertices");
    assert!(!pkt.indices.is_empty(), "arch tile must emit visual triangles");
    assert!(
        !pkt.collider_tris.is_empty(),
        "arch tile must emit single-source-of-truth collider_tris"
    );

    let mut underside_tris = 0usize;
    for tri in pkt.indices.chunks_exact(3) {
        let ny0 = pkt.normals[tri[0] as usize][1];
        let ny1 = pkt.normals[tri[1] as usize][1];
        let ny2 = pkt.normals[tri[2] as usize][1];
        if (ny0 + ny1 + ny2) / 3.0 < -0.5 {
            underside_tris += 1;
        }
    }
    assert!(
        underside_tris > 0,
        "arch tile ({tx}, {tz}) MUST contain real -Y underside ceiling triangles (got 0)"
    );

    for (vi, (c0, c1)) in pkt.custom0.iter().zip(pkt.custom1.iter()).enumerate() {
        assert!(
            c0.iter().all(|v| v.is_finite() && *v >= -1e-4 && *v <= 1.0 + 1e-4),
            "vertex {vi} custom0 out of [0,1]: {c0:?}"
        );
        let wsum: f32 = c1.iter().sum();
        assert!(
            c1.iter().all(|v| v.is_finite() && *v >= -1e-5) && (wsum - 1.0).abs() <= 1e-3,
            "vertex {vi} custom1 weights invalid (sum={wsum}): {c1:?}"
        );
    }

    // 5. Cross-LOD border stitching (`LOD 0 <-> LOD 1`) on the same real tile.
    let stitched = pipeline.build_tile_packet(
        tx,
        tz,
        0,
        NeighborLods {
            west: Some(1),
            east: Some(1),
            north: Some(0),
            south: Some(1),
        },
    );
    stitched
        .validate_geometry()
        .expect("stitched MeshPacket geometry must be valid");
    stitched
        .verify_digest()
        .expect("stitched MeshPacket SHA-256 digest must verify");
    assert_eq!(
        stitched.collider_tris.len(),
        pkt.collider_tris.len(),
        "cross-LOD visual stitching must NEVER mutate collider_tris"
    );

    println!(
        "WP-050-M ARCH TILE ({tx},{tz}) LOD0: verts={}, tris={}, underside_tris={}, collider_tris={}, under_y={:.2}m, over_y={:.2}m",
        pkt.positions.len(),
        pkt.indices.len() / 3,
        underside_tris,
        pkt.collider_tris.len() / 3,
        under_hit.y_m(),
        over_hit.y_m()
    );
}

// ---------------------------------------------------------------------------
// 3. Edit Revision Bump, Stale Detection, Cache Invalidation & Protected Refusal
// ---------------------------------------------------------------------------

#[test]
fn terrain_edit_revision_bump_invalidation_and_protected_refusal() {
    let pipeline = ReliefWorldPipeline::from_json(PILOT_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline init");

    let rev0 = pipeline.revision();
    assert_eq!(rev0.terrain_edit_revision, 0);

    // 1. Attempt to carve inside locked `hydro_main_flume` (`(-327, 32, -520)`) -> MUST REFUSE!
    let protected_op = TerrainEditOp::carve_sphere(1, [-327.0, 32.0, -520.0], 2.5);
    let err = pipeline
        .apply_edit(protected_op)
        .expect_err("edit overlapping hydro_main_flume ProtectedVolume MUST be rejected");
    assert!(
        err.to_string().contains("ProtectedVolume"),
        "expected ProtectedVolume refusal error, got: {err}"
    );
    assert_eq!(
        pipeline.revision(),
        rev0,
        "rejected protected edit must NOT bump terrain_edit_revision"
    );
    assert_eq!(pipeline.edit_count(), 0);

    // 2. Pick a guaranteed unprotected hillside point inside the pilot (`(-440, ?, -435)`).
    let ux = -440.0;
    let uz = -435.0;
    let base_hit = pipeline
        .sample_support(ux, 80.0, uz, 80.0, 2.0)
        .expect("expected solid ground at unprotected hillside test point");
    let uy = base_hit.y_m();
    assert!(
        !pipeline.is_protected(ux, uy, uz),
        "chosen edit coordinate ({ux}, {uy:.2}, {uz}) must be outside ProtectedVolumes"
    );

    let (tx, tz) = world_xz_to_tile(ux, uz);
    let pkt_before = pipeline.build_tile_packet(tx, tz, 1, NeighborLods::same(1));
    assert_eq!(pkt_before.revision, rev0);

    // 3. Apply valid unprotected carve sphere directly through the hillside surface.
    let carve_op = TerrainEditOp::carve_sphere(2, [ux, uy, uz], 3.5);
    let rev1 = pipeline
        .apply_edit(carve_op)
        .expect("valid unprotected carve edit must succeed");
    assert_eq!(rev1.terrain_edit_revision, rev0.terrain_edit_revision + 1);
    assert_eq!(pipeline.revision(), rev1);
    assert_eq!(pipeline.edit_count(), 1);

    // Stale-revision detection check: pre-edit packet is now strictly stale.
    assert_ne!(pkt_before.revision, pipeline.revision());

    // 4. Rebuild affected tile: cache must have been invalidated and mesh/support must change!
    let pkt_after = pipeline.build_tile_packet(tx, tz, 1, NeighborLods::same(1));
    assert_eq!(pkt_after.revision, rev1);
    assert_ne!(
        pkt_after.digest, pkt_before.digest,
        "carved tile MeshPacket digest must change after apply_edit"
    );
    let hit_after = pipeline
        .sample_support(ux, uy + 5.0, uz, 20.0, 2.0)
        .expect("carved crater floor must still have walkable support below");
    assert!(
        hit_after.y_m() < uy - 1.5,
        "carve sphere radius 3.5 m must lower support from {:.2} m, got {:.2} m",
        uy,
        hit_after.y_m()
    );
}

// ---------------------------------------------------------------------------
// 4. Adaptive Horizon Rings 1..3: Peaks (11-19 deg), Saddle, Zero Fog Bake, Ring 1 Trim
// ---------------------------------------------------------------------------

#[test]
fn horizon_rings_adaptive_peaks_saddle_zero_fog_and_ring1_city_trim() {
    let pipeline = ReliefWorldPipeline::from_json(PILOT_SEED, CAPITAL_RELIEF_V05_JSON)
        .expect("pipeline init");
    let plan = pipeline.plan();

    // H3 climbing view corner camera (Astra Section 5.2).
    let cam_h3 = [-285.0_f64, 41.62, -555.0];
    let l18 = [192.0_f64, 180.0, -1144.0];
    let l20 = [544.0_f64, 184.0, -1184.0];

    let r1 = pipeline.build_horizon_ring(1, cam_h3, Some(plan.bounds_xz));
    let r2 = pipeline.build_horizon_ring(2, cam_h3, Some(plan.bounds_xz));
    let r3 = pipeline.build_horizon_ring(3, cam_h3, Some(plan.bounds_xz));

    for (idx, pkt) in [(1, &r1), (2, &r2), (3, &r3)] {
        pkt.validate_geometry()
            .unwrap_or_else(|e| panic!("Horizon Ring {idx} geometry invalid: {e}"));
        pkt.verify_digest()
            .unwrap_or_else(|e| panic!("Horizon Ring {idx} digest invalid: {e}"));
        assert!(
            !pkt.positions.is_empty() && !pkt.indices.is_empty(),
            "Horizon Ring {idx} must be non-empty"
        );
        assert!(
            pkt.collider_tris.is_empty(),
            "Horizon Ring {idx} must emit zero collision triangles"
        );
    }

    let total_horizon_tris = (r1.indices.len() + r2.indices.len() + r3.indices.len()) / 3;
    println!(
        "WP-050-M HORIZON RINGS: R1={} tris ({} verts), R2={} tris ({} verts), R3={} tris ({} verts), TOTAL={} tris",
        r1.indices.len() / 3,
        r1.positions.len(),
        r2.indices.len() / 3,
        r2.positions.len(),
        r3.indices.len() / 3,
        r3.positions.len(),
        total_horizon_tris
    );
    assert!(
        total_horizon_tris <= 120_000,
        "total horizon triangle budget exceeded: {total_horizon_tris} > 120000"
    );

    // 1. Ring 1 city exclusion trimming: ZERO Ring 1 triangles may poke into plan.bounds_xz
    //    OR ANY outer built Capital stone terrace wall!
    let ex = plan.bounds_xz;
    let outer_capital_terraces: &[[f64; 4]] = &[
        [-220.0, -520.0, 780.0, -296.0],   // t1_port_market_terrace
        [-210.0, -800.0, 80.0, -520.0],    // t2_guild_terrace_west
        [80.0, -800.0, 480.0, -520.0],     // t2_spine_switchback_deck
        [480.0, -780.0, 780.0, -520.0],    // t2_east_cove_terrace
        [60.0, -1020.0, 720.0, -800.0],    // t3_inner_rampart_terrace
        [-220.0, -1060.0, 60.0, -820.0],   // t3_merchant_crescent_deck
        [120.0, -1220.0, 470.0, -1030.0],  // t4_acropolis_civic_plaza
        [260.0, -1360.0, 440.0, -1220.0],  // t5_high_reservoir_deck
        [470.0, -1280.0, 660.0, -1090.0],  // t5_eastern_keep_bailey
    ];
    let mut ring1_inside_city = 0usize;
    let mut ring1_outer_wall_pokes = 0usize;
    for tri in r1.indices.chunks_exact(3) {
        let a = r1.positions[tri[0] as usize];
        let b = r1.positions[tri[1] as usize];
        let c = r1.positions[tri[2] as usize];
        let cx = f64::from(a[0] + b[0] + c[0]) / 3.0;
        let cz = f64::from(a[2] + b[2] + c[2]) / 3.0;
        if cx > ex[0] + 0.05 && cx < ex[2] - 0.05 && cz > ex[1] + 0.05 && cz < ex[3] - 0.05 {
            ring1_inside_city += 1;
        }
        let pts = [
            [f64::from(a[0]), f64::from(a[2])],
            [f64::from(b[0]), f64::from(b[2])],
            [f64::from(c[0]), f64::from(c[2])],
            [cx, cz],
        ];
        if outer_capital_terraces.iter().any(|t| {
            pts.iter()
                .any(|p| p[0] > t[0] + 0.25 && p[0] < t[2] - 0.25 && p[1] > t[1] + 0.25 && p[1] < t[3] - 0.25)
        }) {
            ring1_outer_wall_pokes += 1;
        }
    }
    assert_eq!(
        ring1_inside_city, 0,
        "Horizon Ring 1 must trim every triangle inside city exclusion bounds (found {ring1_inside_city})"
    );
    assert_eq!(
        ring1_outer_wall_pokes, 0,
        "Horizon Ring 1 must have 0 triangles poking into outer Capital terrace walls (found {ring1_outer_wall_pokes})"
    );

    // 2. Ring 1 must NEVER occlude H3 -> L18 or H3 -> L20 sightlines!
    let check_ring1_does_not_occlude = |target: [f64; 3], label: &str| {
        let dx = target[0] - cam_h3[0];
        let dz = target[2] - cam_h3[2];
        let dist_t = (dx * dx + dz * dz).sqrt();
        let ux = dx / dist_t;
        let uz = dz / dist_t;
        let mut occluded = 0usize;
        for tri in r1.indices.chunks_exact(3) {
            let a = r1.positions[tri[0] as usize];
            let b = r1.positions[tri[1] as usize];
            let c = r1.positions[tri[2] as usize];
            let cx = f64::from(a[0] + b[0] + c[0]) / 3.0;
            let cy = f64::from(a[1] + b[1] + c[1]) / 3.0;
            let cz = f64::from(a[2] + b[2] + c[2]) / 3.0;
            let vx = cx - cam_h3[0];
            let vz = cz - cam_h3[2];
            let along = vx * ux + vz * uz;
            if along <= 30.0 || along >= dist_t {
                continue;
            }
            let perp = (vx * uz - vz * ux).abs();
            if perp <= 18.0 {
                let sight_y = cam_h3[1] + (along / dist_t) * (target[1] - cam_h3[1]) - 1.5;
                if cy > sight_y {
                    occluded += 1;
                }
            }
        }
        assert_eq!(
            occluded, 0,
            "Horizon Ring 1 must NOT occlude H3 -> {label} sightline (found {occluded} intruding tris)"
        );
    };
    check_ring1_does_not_occlude(l18, "L18");
    check_ring1_does_not_occlude(l20, "L20");

    // 3. Ring 3 northern alpine peaks: real 650-715 m crests yielding 11-19 deg elevation from H3!
    let mut max_north_peak_y = f64::NEG_INFINITY;
    let mut max_north_angle_deg = f64::NEG_INFINITY;
    for p in &r3.positions {
        let wx = f64::from(p[0]);
        let wy = f64::from(p[1]);
        let wz = f64::from(p[2]);
        let dx = wx - cam_h3[0];
        let dz = wz - cam_h3[2];
        // Northern sector (-Z) between azimuth -34 deg and +18 deg.
        if dz < -1600.0 {
            let dist = (dx * dx + dz * dz).sqrt();
            let az_deg = dx.atan2(-dz).to_degrees();
            if (-34.0..=18.0).contains(&az_deg) {
                let ang = (wy - cam_h3[1]).atan2(dist).to_degrees();
                if wy > max_north_peak_y {
                    max_north_peak_y = wy;
                }
                if ang > max_north_angle_deg {
                    max_north_angle_deg = ang;
                }
            }
        }
    }
    println!(
        "WP-050-M HORIZON RING 3 NORTHERN PEAK: max_y={max_north_peak_y:.1} m, max_angle={max_north_angle_deg:.2} deg"
    );
    assert!(
        max_north_peak_y >= 550.0,
        "Ring 3 northern peak must reach >= 550 m from real OrographyField (got {max_north_peak_y:.1} m)"
    );
    assert!(
        (11.0..=19.0).contains(&max_north_angle_deg),
        "Ring 3 northern peak elevation angle from H3 must be in 11..=19 deg (got {max_north_angle_deg:.2} deg)"
    );

    // 4. Low Citadel contrast saddle directly behind L18 in Ring 3 mesh.
    let l18_dx = l18[0] - cam_h3[0];
    let l18_dz = l18[2] - cam_h3[2];
    let l18_dist = (l18_dx * l18_dx + l18_dz * l18_dz).sqrt();
    let l18_ang = (l18[1] - cam_h3[1]).atan2(l18_dist).to_degrees();
    let l18_ux = l18_dx / l18_dist;
    let l18_uz = l18_dz / l18_dist;
    let mut max_l18_bg_ang = f64::NEG_INFINITY;
    for p in &r3.positions {
        let vx = f64::from(p[0]) - cam_h3[0];
        let vz = f64::from(p[2]) - cam_h3[2];
        let along = vx * l18_ux + vz * l18_uz;
        let perp = (vx * l18_uz - vz * l18_ux).abs();
        if (1700.0..=3400.0).contains(&along) && perp <= 80.0 {
            let d = (vx * vx + vz * vz).sqrt();
            let ang = (f64::from(p[1]) - cam_h3[1]).atan2(d).to_degrees();
            max_l18_bg_ang = max_l18_bg_ang.max(ang);
        }
    }
    assert!(
        max_l18_bg_ang < l18_ang - 1.0,
        "Ring 3 Citadel backdrop saddle behind L18 ({max_l18_bg_ang:.2} deg) must stay below L18 spire ({l18_ang:.2} deg)"
    );

    // 5. ZERO distance-based vertex fog baking: rebuild Ring 3 from a camera shifted 384 m south
    //    (exact multiple of Ring 3 root_step_m=192 so world grid vertices coincide) and prove
    //    shared mountain vertices have bit-identical RGB vertex colors!
    let cam_shifted = [cam_h3[0], cam_h3[1], cam_h3[2] + 384.0];
    let opts_no_skirt = HorizonRingOptions {
        city_exclusion_bounds: Some(plan.bounds_xz),
        include_skirts: false,
        ..HorizonRingOptions::default()
    };
    let r3_a = pipeline.build_horizon_ring_with_options(3, cam_h3, &opts_no_skirt);
    let r3_b = pipeline.build_horizon_ring_with_options(3, cam_shifted, &opts_no_skirt);

    let mut color_by_world_xz: std::collections::HashMap<(i64, i64), [f32; 4]> =
        std::collections::HashMap::new();
    for (p, c) in r3_a.positions.iter().zip(r3_a.colors.iter()) {
        if p[1] > 300.0 && p[2] < -2200.0 {
            color_by_world_xz.insert(((p[0] * 4.0).round() as i64, (p[2] * 4.0).round() as i64), *c);
        }
    }
    let mut matched_peak_verts = 0usize;
    for (p, c) in r3_b.positions.iter().zip(r3_b.colors.iter()) {
        if p[1] > 300.0 && p[2] < -2200.0 {
            let key = ((p[0] * 4.0).round() as i64, (p[2] * 4.0).round() as i64);
            if let Some(ca) = color_by_world_xz.get(&key) {
                matched_peak_verts += 1;
                for ch in 0..3 {
                    assert!(
                        (ca[ch] - c[ch]).abs() <= 1e-4,
                        "Horizon vertex color drifted with camera distance (ch={ch}: {} vs {}) -> distance fog baking detected!",
                        ca[ch],
                        c[ch]
                    );
                }
            }
        }
    }
    assert!(
        matched_peak_verts >= 10,
        "expected >= 10 overlapping alpine peak vertices for zero-fog-bake proof, got {matched_peak_verts}"
    );
}
