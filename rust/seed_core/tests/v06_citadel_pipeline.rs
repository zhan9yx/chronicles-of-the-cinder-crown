//! WP-060-O (`v0.6.0` Strike 2 Wave 3) integration & acceptance test suite for:
//! 1. Aldermere + Nest Capital Hybrid Citadel Crown (`citadel.rs` + `godot/data/capital_citadel_v06.json`):
//!    - Exact locked `L17`/`L18`/`L20` identity preservation, fail-closed catalog validation,
//!      zero `L19`/protected-volume intrusions, all 8 architectural families, `>= 3` ascending
//!      visible tiers (`4` tiers), `18%..=30%` H3 vertical frame coverage, `>= 75%` `L18`/`L20`
//!      crown visibility.
//! 2. Master Capital Composition Solver (`solve_capital_composition()` in `pipeline.rs`):
//!    - Determinism & input-order permutation invariance (bit/SHA-256 identical).
//!    - Full Wave 2 + Wave 3 wiring: `26` urban blocks, `220..=360` roof-sea buildings, climbing
//!      streets & non-constant waterfront, vaulted arcade runs (`<= 18 m` blank wall runs),
//!      geological rock formations, ecological habitat communities (`0` road-boulder intrusions),
//!      and dynamic legacy terrace reconciliation (`0` duplicate legacy terrace clashes).
//! 3. Horizon `depth == 3` P95 Error Tightening (`pipeline.rs`):
//!    - Key ridge & H3/V1/H2 skyline silhouette error P95 strictly `<= 2.0 px` while remaining
//!      safely inside the `<= 120,000` Horizon triangle budget.

use std::collections::BTreeSet;

use serde_json::Value;

use seed_core::relief::composition_spec::{
    CompositionSpec, V06_CROWN_HEIGHT_MAX_M, V06_CROWN_HEIGHT_MIN_M, V06_HYBRID_STYLE_ID,
    V06_MAX_FRONTAGE_COVERAGE, V06_MIN_FRONTAGE_COVERAGE,
};
use seed_core::relief::pipeline::{
    AUTHORITATIVE_LOCKED_LANDMARKS, CITADEL_MIN_CROWN_VISIBILITY_01, CITADEL_MIN_VISIBLE_TIERS,
    CITADEL_TARGET_FRAME_MAX_01, CITADEL_TARGET_FRAME_MIN_01, CapitalCitadelPlanV06,
    CitadelStructureRole, HorizonRingOptions, NeighborLods, ReliefWorldPipeline,
    V06_CITADEL_GENERATOR_VERSION, V06_CITADEL_SCHEMA_VERSION, solve_capital_composition,
    world_xz_to_tile,
};
use seed_core::relief::retaining::arcade::{
    ARCADE_MAX_ARCH_SPAN_M, ARCADE_MAX_BLANK_WALL_RUN_M, ARCADE_MAX_RECESS_DEPTH_M,
    ARCADE_MIN_ARCH_SPAN_M, ARCADE_MIN_RECESS_DEPTH_M,
};
use seed_core::relief::MeshPacket;

const REAL_V05_RELIEF_JSON: &str = include_str!("../../../godot/data/capital_relief_v05.json");
const REAL_V06_COMPOSITION_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");
const REAL_V06_CITADEL_JSON: &str = include_str!("../../../godot/data/capital_citadel_v06.json");

const PILOT_SEED: u64 = 20260601;

// ---------------------------------------------------------------------------
// 1. `capital_citadel_v06.json` Validation, Locked L17/L18/L20 & Fail-Closed
// ---------------------------------------------------------------------------

#[test]
fn capital_citadel_v06_loads_validates_and_preserves_l17_l18_l20_identities() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json must parse");
    let citadel = CapitalCitadelPlanV06::from_json_str(REAL_V06_CITADEL_JSON)
        .expect("real capital_citadel_v06.json must parse and validate");

    assert_eq!(&citadel, CapitalCitadelPlanV06::embedded_v06());
    assert_eq!(citadel.schema_version, V06_CITADEL_SCHEMA_VERSION);
    assert_eq!(citadel.generator_version, V06_CITADEL_GENERATOR_VERSION);
    assert_eq!(citadel.coordinate_space, "godot_world_m");
    assert_eq!(citadel.cluster.style, V06_HYBRID_STYLE_ID);
    assert!(
        (V06_CROWN_HEIGHT_MIN_M..=V06_CROWN_HEIGHT_MAX_M)
            .contains(&citadel.cluster.crown_height_target_m)
    );

    // Cross-validate EVERY asset reference, districtId, and locked landmark against CompositionSpec.
    citadel
        .validate_against_composition(&comp)
        .expect("capital_citadel_v06.json must cross-validate cleanly against capital_composition_v06.json");

    // Verify exact L17 / L18 / L20 real identities, entryIds, positions, and envelopes.
    for &(lm_id, entry_id, pos, env) in &AUTHORITATIVE_LOCKED_LANDMARKS {
        let lm = citadel
            .cluster
            .locked_landmarks
            .iter()
            .find(|l| l.landmark_id == lm_id)
            .unwrap_or_else(|| panic!("missing locked landmark {lm_id}"));
        assert!(lm.locked_identity, "{lm_id} must remain lockedIdentity=true");
        assert_eq!(lm.entry_id, entry_id, "{lm_id} entryId must match catalog");
        for axis in 0..3 {
            assert!(
                (lm.position_xyz[axis] - pos[axis]).abs() < 1e-6,
                "{lm_id} positionXYZ[{axis}] mismatch"
            );
            assert!(
                (lm.envelope_m[axis] - env[axis]).abs() < 1e-6,
                "{lm_id} envelopeM[{axis}] mismatch"
            );
        }
    }

    // All 8 monumental Citadel structural families must be richly populated.
    assert!(citadel.tiers.len() >= 4, "expected 4 ascending architectural tiers");
    assert!(citadel.cluster.wings.len() >= 4, "expected council/cloister/curtain wings");
    assert!(citadel.cluster.grand_stairs.len() >= 3, "expected ceremonial grand fore-stairs");
    assert!(citadel.cluster.secondary_towers.len() >= 5, "expected secondary bell/watch/crown towers");
    assert!(citadel.bastions_and_gatehouses.len() >= 4, "expected corner bastions and gatehouses");
    assert!(citadel.cluster.colonnades.len() >= 4, "expected multi-tier colonnades");
    assert!(citadel.pitched_roof_clusters.len() >= 4, "expected steep pitched roof clusters");
    assert!(citadel.vaulted_arcade_plinths.len() >= 5, "expected lower vaulted arcade plinths");
    assert!(citadel.urban_transition_belt.len() >= 10, "expected continuous urban transition belt");

    // JSON round-trip preserves exact equality.
    let encoded = citadel.to_json_string().expect("serialize citadel plan");
    let decoded = CapitalCitadelPlanV06::from_json_str(&encoded).expect("roundtrip citadel plan");
    assert_eq!(citadel, decoded);

    // Negative fail-closed tests:
    // (a) Unknown asset ID must be rejected during cross-validation.
    let mut bad_asset = citadel.clone();
    bad_asset.bastions_and_gatehouses[0].asset_id = "nonexistent_ghost_tower_v99".to_string();
    assert!(
        bad_asset.validate_against_composition(&comp).is_err(),
        "unknown catalog asset reference must fail closed"
    );

    // (b) Missing L18 locked identity must be rejected.
    let mut missing_l18 = citadel.clone();
    missing_l18
        .cluster
        .locked_landmarks
        .retain(|l| l.landmark_id != "L18");
    assert!(
        missing_l18.validate().is_err(),
        "missing locked landmark L18 must fail closed"
    );

    // (c) Drifted L20 coordinate must be rejected against CompositionSpec.
    let mut drifted_l20 = citadel.clone();
    drifted_l20
        .cluster
        .locked_landmarks
        .iter_mut()
        .find(|l| l.landmark_id == "L20")
        .unwrap()
        .position_xyz[0] += 12.0;
    assert!(
        drifted_l20.validate_against_composition(&comp).is_err(),
        "drifted L20 coordinate must fail closed"
    );

    // (d) Unknown JSON field must be rejected (`deny_unknown_fields`).
    let mut raw: Value = serde_json::from_str(REAL_V06_CITADEL_JSON).unwrap();
    raw["silentlyDroppedTypo"] = serde_json::json!(true);
    let mutated = serde_json::to_string(&raw).unwrap();
    assert!(
        CapitalCitadelPlanV06::from_json_str(&mutated).is_err(),
        "unknown JSON key must be rejected fail-closed"
    );
}

// ---------------------------------------------------------------------------
// 2. Master `solve_capital_composition()` End-to-End Integration & Determinism
// ---------------------------------------------------------------------------

#[test]
fn solve_capital_composition_full_v06_pipeline_deterministic_and_verified() {
    let comp = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real capital_composition_v06.json must parse");

    let sol_a = solve_capital_composition(&comp, PILOT_SEED)
        .expect("solve_capital_composition must succeed on real v0.6 spec");
    let sol_b = solve_capital_composition(&comp, PILOT_SEED)
        .expect("second solve_capital_composition run must succeed");

    // Bit-exact & hash-identical determinism on identical seed.
    assert_eq!(sol_a.digest, sol_b.digest);
    assert_eq!(sol_a.digest_hex, sol_b.digest_hex);
    assert_eq!(sol_a.digest_hex.len(), 64);
    assert_eq!(sol_a, sol_b);

    // Input-order permutation invariance: reverse top-level collections -> identical digest!
    let mut permuted = comp.clone();
    permuted.districts.reverse();
    permuted.street_frontages.reverse();
    permuted.urban_blocks.reverse();
    permuted.arcade_walls.reverse();
    permuted.rock_formations.reverse();
    permuted.habitat_communities.reverse();
    permuted.visual_corridors.reverse();
    permuted.protected_volumes.reverse();
    permuted.legacy_terrace_cuts.reverse();
    let sol_perm = solve_capital_composition(&permuted, PILOT_SEED)
        .expect("permuted CompositionSpec must solve cleanly");
    assert_eq!(
        sol_a.digest_hex, sol_perm.digest_hex,
        "solve_capital_composition must be 100% invariant to input slice ordering"
    );

    let s = &sol_a.summary;
    println!(
        "WP-060-O MASTER COMPOSITION SUMMARY: blocks={} buildings={} cov={:.1}% roof_tiers={} streets={} ped={} cart={} quays={} piers={} bridges={} arcades={} (corridor={} citadel_plinth={} max_blank={:.1}m) citadel_structs={} visible_tiers={} h3_frame={:.2}% crown={:.1}m L17={:.1}% L18={:.1}% L20={:.1}% habitats={} outcrops={} boulder_intrusions={} superseded_terraces={} legacy_clashes={} digest={}",
        s.urban_block_count,
        s.roof_sea_building_count,
        s.core_street_frontage_coverage_01 * 100.0,
        s.stacked_roof_depth_tiers,
        s.climbing_street_edge_count,
        s.harbor_to_acropolis_pedestrian_ok,
        s.harbor_to_acropolis_cart_ok,
        s.waterfront_quay_count,
        s.waterfront_pier_count,
        s.waterfront_bridge_count,
        s.total_arcade_run_count,
        s.corridor_arcade_run_count,
        s.citadel_arcade_plinth_count,
        s.max_arcade_blank_run_m,
        s.citadel_structure_count,
        s.citadel_visible_tier_count,
        s.citadel_h3_vertical_frame_fraction * 100.0,
        s.citadel_crown_peak_y_m,
        s.citadel_l17_visibility_01 * 100.0,
        s.citadel_l18_crown_visibility_01 * 100.0,
        s.citadel_l20_crown_visibility_01 * 100.0,
        s.habitat_instance_count,
        s.geological_outcrop_instance_count,
        s.road_boulder_intrusions,
        s.superseded_legacy_terrace_count,
        s.duplicate_legacy_terrace_clashes,
        s.digest_hex
    );

    // 1. 26 Urban Blocks & 220..=360 Roof-Sea Building Massings (`WP-060-L`).
    assert_eq!(s.urban_block_count, 26, "expected 26 solved urban blocks");
    assert!(
        (220..=360).contains(&s.roof_sea_building_count),
        "expected 220..=360 roof-sea building massings, got {}",
        s.roof_sea_building_count
    );
    assert!(
        (V06_MIN_FRONTAGE_COVERAGE..=V06_MAX_FRONTAGE_COVERAGE)
            .contains(&s.core_street_frontage_coverage_01),
        "honest core street coverage {:.3} outside [0.72, 0.88]",
        s.core_street_frontage_coverage_01
    );
    assert!(s.stacked_roof_depth_tiers >= 4);
    assert_eq!(sol_a.urban_blocks.metrics.building_overlap_count, 0);
    assert_eq!(sol_a.urban_blocks.metrics.road_encroachment_count, 0);
    assert_eq!(sol_a.urban_blocks.metrics.sightline_encroachment_count, 0);

    // 2. Climbing Streets & Non-Constant Harbor Waterfront (`WP-060-M`).
    assert!(s.climbing_street_edge_count >= 25);
    assert!(s.harbor_to_acropolis_pedestrian_ok);
    assert!(s.harbor_to_acropolis_cart_ok);
    assert!(s.hydraulic_ports_preserved);
    assert!(sol_a.waterfront.bathymetry.stats.is_non_constant);
    assert!(s.waterfront_quay_count >= 2);
    assert!(s.waterfront_pier_count >= 4);
    assert!(s.waterfront_bridge_count >= 2);

    // 3. Vaulted Arcade Runs (Corridor + Citadel Plinths: `<= 18 m` blank wall runs, `WP-060-N`).
    assert_eq!(s.corridor_arcade_run_count, 4);
    assert!(s.citadel_arcade_plinth_count >= 5);
    assert!(
        s.max_arcade_blank_run_m <= ARCADE_MAX_BLANK_WALL_RUN_M + 1e-6,
        "max blank wall run {:.2}m exceeded 18.0m",
        s.max_arcade_blank_run_m
    );
    for run in &sol_a.arcade_runs {
        run.validate()
            .unwrap_or_else(|e| panic!("arcade run '{}' invalid: {e}", run.id));
        assert!(run.metrics.min_arch_span_m >= ARCADE_MIN_ARCH_SPAN_M - 1e-6);
        assert!(run.metrics.max_arch_span_m <= ARCADE_MAX_ARCH_SPAN_M + 1e-6);
        assert!(run.metrics.min_recess_depth_m >= ARCADE_MIN_RECESS_DEPTH_M - 1e-6);
        assert!(run.metrics.max_recess_depth_m <= ARCADE_MAX_RECESS_DEPTH_M + 1e-6);
        assert_eq!(run.metrics.passable_backing_violations, 0);
    }

    // 4. Aldermere + Nest Hybrid Multi-Tier Citadel Crown (`WP-060-O`).
    let fa = &sol_a.citadel.frustum_audit;
    assert_eq!(sol_a.citadel.style, V06_HYBRID_STYLE_ID);
    assert_eq!(sol_a.citadel.protected_intrusion_count, 0);
    assert!(
        fa.is_multi_tier_silhouette,
        "Citadel must form a genuine multi-tier architectural cluster, never an isolated tower"
    );
    assert!(
        fa.visible_tier_count >= CITADEL_MIN_VISIBLE_TIERS,
        "expected >= {} visible Citadel tiers in H3 frustum, got {}",
        CITADEL_MIN_VISIBLE_TIERS,
        fa.visible_tier_count
    );
    assert!(
        (CITADEL_TARGET_FRAME_MIN_01..=CITADEL_TARGET_FRAME_MAX_01)
            .contains(&fa.vertical_frame_fraction),
        "Citadel H3 vertical frame fraction {:.3} outside target [0.18, 0.30]",
        fa.vertical_frame_fraction
    );
    assert!(
        (V06_CROWN_HEIGHT_MIN_M..=V06_CROWN_HEIGHT_MAX_M).contains(&fa.crown_peak_y_m),
        "Citadel crown peak {:.1}m outside [240, 260]m",
        fa.crown_peak_y_m
    );
    assert!(
        fa.l18_crown_visibility_01 >= CITADEL_MIN_CROWN_VISIBILITY_01,
        "L18 crown visibility {:.1}% fell below 75% (with {} urban building occluders)",
        fa.l18_crown_visibility_01 * 100.0,
        fa.external_occluder_count
    );
    assert!(
        fa.l20_crown_visibility_01 >= CITADEL_MIN_CROWN_VISIBILITY_01,
        "L20 crown visibility {:.1}% fell below 75% (with {} urban building occluders)",
        fa.l20_crown_visibility_01 * 100.0,
        fa.external_occluder_count
    );
    assert!(
        fa.l17_visibility_01 >= CITADEL_MIN_CROWN_VISIBILITY_01,
        "L17 visibility {:.1}% fell below 75%",
        fa.l17_visibility_01 * 100.0
    );

    // Verify all 8 structural role categories exist in solved structures.
    let roles: BTreeSet<CitadelStructureRole> =
        sol_a.citadel.structures.iter().map(|st| st.role).collect();
    for req_role in [
        CitadelStructureRole::LockedLandmark,
        CitadelStructureRole::CouncilWing,
        CitadelStructureRole::SecondaryTower,
        CitadelStructureRole::CornerBastion,
        CitadelStructureRole::Gatehouse,
        CitadelStructureRole::GrandStair,
        CitadelStructureRole::Colonnade,
        CitadelStructureRole::PitchedRoofCluster,
        CitadelStructureRole::ArcadePlinth,
        CitadelStructureRole::UrbanTransitionBuilding,
    ] {
        assert!(
            roles.contains(&req_role),
            "solved Citadel missing required architectural role {:?}",
            req_role
        );
    }

    // 5. Geological Rock Formations & Ecological Habitat Communities (`WP-060-I` & `WP-060-J`).
    assert!(s.rock_formation_count >= 3);
    assert!(s.outcrop_binding_count >= 1);
    assert_eq!(s.habitat_community_count, comp.habitat_communities.len());
    assert!(s.habitat_instance_count > 100, "expected real populated ecological communities");
    assert_eq!(
        s.road_boulder_intrusions, 0,
        "expected ZERO road-boulder intrusions across all streets and climbing roads"
    );

    // 6. Zero Duplicate Legacy Terrace Clashes.
    assert_eq!(
        s.duplicate_legacy_terrace_clashes, 0,
        "expected ZERO duplicate legacy flat-slab clashes against v0.6 blocks/arcades"
    );
    assert_eq!(
        s.superseded_legacy_terrace_count, 5,
        "expected all 5 corridor legacy slabs cleanly superseded by v0.6 composition"
    );
    let superseded_set: BTreeSet<&str> = sol_a
        .superseded_legacy_terraces
        .iter()
        .map(String::as_str)
        .collect();
    for expected_cut in [
        "t2_guild_terrace_west",
        "t2_spine_switchback_deck",
        "t3_inner_rampart_terrace",
        "t3_merchant_crescent_deck",
        "t4_acropolis_civic_plaza",
    ] {
        assert!(
            superseded_set.contains(expected_cut),
            "legacy terrace '{expected_cut}' must be recorded as superseded"
        );
    }
}

// ---------------------------------------------------------------------------
// 3. `ReliefWorldPipeline::from_json_with_composition` Wiring & Dynamic Exclusions
// ---------------------------------------------------------------------------

#[test]
fn relief_world_pipeline_with_composition_uses_dynamic_exclusions_and_rock_formations() {
    let pipeline = ReliefWorldPipeline::from_json_with_composition(
        PILOT_SEED,
        REAL_V05_RELIEF_JSON,
        REAL_V06_COMPOSITION_JSON,
    )
    .expect("ReliefWorldPipeline::from_json_with_composition must initialize cleanly");

    let comp_sol = pipeline
        .composition_solution()
        .expect("composition_solution must be attached");
    assert_eq!(comp_sol.summary.urban_block_count, 26);
    assert_eq!(comp_sol.summary.duplicate_legacy_terrace_clashes, 0);
    assert!(
        pipeline.rock_formations().is_some_and(|rf| rf.len() >= 3),
        "RockFormationField must be wired into OrographyField, DensityContext, and mesher"
    );

    // Build a real chunk tile overlapping the south bluff coastal limestone formation and verify valid mesh.
    let (tx, tz) = world_xz_to_tile(-324.0, -389.0);
    let tile_pkt = pipeline.build_tile_packet(tx, tz, 1, NeighborLods::same(1));
    tile_pkt
        .validate_geometry()
        .expect("v0.6 composition-attached tile geometry must be valid");
    tile_pkt
        .verify_digest()
        .expect("v0.6 composition-attached tile digest must verify");
    assert!(!tile_pkt.indices.is_empty());

    // Build Horizon Rings 1..3 using the attached dynamic v0.6 composition exclusions.
    let cam_h3 = [-184.0_f64, 60.12, -584.0];
    let opts = HorizonRingOptions {
        city_exclusion_bounds: Some(pipeline.plan().bounds_xz),
        fov_y_deg: 72.0,
        screen_height_px: 1080.0,
        error_threshold_px: 1.85,
        ..HorizonRingOptions::default()
    };
    let r1 = pipeline.build_horizon_ring_with_options(1, cam_h3, &opts);
    let r2 = pipeline.build_horizon_ring_with_options(2, cam_h3, &opts);
    let r3 = pipeline.build_horizon_ring_with_options(3, cam_h3, &opts);
    let total_tris = (r1.indices.len() + r2.indices.len() + r3.indices.len()) / 3;
    assert!(
        total_tris <= 120_000,
        "v0.6 composition Horizon rings exceeded 120k budget: {total_tris}"
    );

    // Verify zero Ring 1 triangles poke into any solved v0.6 urban block or Citadel footprint.
    let v06_check_boxes: Vec<[f64; 4]> = comp_sol
        .horizon_exclusions
        .iter()
        .filter(|e| e.owner == "v06_urban_block" || e.owner == "v06_citadel_crown")
        .map(|e| e.bounds_xz)
        .collect();
    let mut pokes = 0usize;
    for tri in r1.indices.chunks_exact(3) {
        let a = r1.positions[tri[0] as usize];
        let b = r1.positions[tri[1] as usize];
        let c = r1.positions[tri[2] as usize];
        let cx = f64::from(a[0] + b[0] + c[0]) / 3.0;
        let cz = f64::from(a[2] + b[2] + c[2]) / 3.0;
        if v06_check_boxes
            .iter()
            .any(|bx| cx > bx[0] + 0.5 && cx < bx[2] - 0.5 && cz > bx[1] + 0.5 && cz < bx[3] - 0.5)
        {
            pokes += 1;
        }
    }
    assert_eq!(
        pokes, 0,
        "Horizon Ring 1 must have 0 triangles poking into solved v0.6 urban blocks or Citadel (got {pokes})"
    );
}

// ---------------------------------------------------------------------------
// 4. Horizon `depth == 3` P95 Error Tightening (`<= 2.0 px` within `<= 120k` tris)
// ---------------------------------------------------------------------------

fn wrap_angle_rad(a: f64) -> f64 {
    let mut x = (a + std::f64::consts::PI).rem_euclid(std::f64::consts::TAU) - std::f64::consts::PI;
    if x < -std::f64::consts::PI {
        x += std::f64::consts::TAU;
    }
    x
}

/// Exact vertical-half-plane azimuth silhouette profiler matching Godot `SeedReliefSkyline._analyze`
/// (`godot/scripts/seed_relief_skyline.gd`): casts `bin_count` vertical half-planes across the
/// camera horizontal FOV and intersects real Horizon triangles analytically (zero vertex-bin aliasing).
fn compute_skyline_azimuth_bins(
    rings: &[&MeshPacket],
    cam: [f64; 3],
    look_at: [f64; 3],
    fov_y_deg: f64,
    bin_count: usize,
) -> Vec<f64> {
    let aspect = 16.0 / 9.0;
    let tan_half_v = (0.5 * fov_y_deg.to_radians()).tan();
    let half_hfov_rad = (tan_half_v * aspect).atan();

    let fx = look_at[0] - cam[0];
    let fz = look_at[2] - cam[2];
    let center_az = fx.atan2(-fz);

    let mut rays: Vec<(f64, f64, f64, f64)> = Vec::with_capacity(bin_count);
    for b in 0..bin_count {
        let frac = (b as f64 + 0.5) / (bin_count as f64);
        let az_off = -half_hfov_rad + frac * (2.0 * half_hfov_rad);
        let world_az = center_az + az_off;
        let ux = world_az.sin();
        let uz = -world_az.cos();
        // Perpendicular horizontal normal to the vertical azimuth plane.
        let nx = -uz;
        let nz = ux;
        rays.push((ux, uz, nx, nz));
    }

    let mut bins = vec![f64::NEG_INFINITY; bin_count];
    let bin_step = (2.0 * half_hfov_rad) / (bin_count as f64);

    for pkt in rings {
        for tri in pkt.indices.chunks_exact(3) {
            let p0 = pkt.positions[tri[0] as usize];
            let p1 = pkt.positions[tri[1] as usize];
            let p2 = pkt.positions[tri[2] as usize];
            let v = [
                [f64::from(p0[0]), f64::from(p0[1]), f64::from(p0[2])],
                [f64::from(p1[0]), f64::from(p1[1]), f64::from(p1[2])],
                [f64::from(p2[0]), f64::from(p2[1]), f64::from(p2[2])],
            ];

            // Compute angular span relative to center_az so we only intersect rays covering this triangle.
            let mut rel_az = [0.0_f64; 3];
            let mut min_dist_sq = f64::INFINITY;
            for i in 0..3 {
                let dx = v[i][0] - cam[0];
                let dz = v[i][2] - cam[2];
                min_dist_sq = min_dist_sq.min(dx * dx + dz * dz);
                rel_az[i] = wrap_angle_rad(dx.atan2(-dz) - center_az);
            }
            if min_dist_sq < 16.0 {
                continue;
            }
            let min_az = rel_az[0].min(rel_az[1]).min(rel_az[2]);
            let max_az = rel_az[0].max(rel_az[1]).max(rel_az[2]);
            // Skip triangles straddling the anti-meridian behind the camera.
            if max_az - min_az > std::f64::consts::FRAC_PI_2 {
                continue;
            }
            if max_az < -half_hfov_rad || min_az > half_hfov_rad {
                continue;
            }

            let b0 = (((min_az + half_hfov_rad) / bin_step).floor() as isize).clamp(0, bin_count as isize - 1) as usize;
            let b1 = (((max_az + half_hfov_rad) / bin_step).ceil() as isize).clamp(0, bin_count as isize - 1) as usize;

            for bi in b0..=b1 {
                let (ux, uz, nx, nz) = rays[bi];
                let s = [
                    (v[0][0] - cam[0]) * nx + (v[0][2] - cam[2]) * nz,
                    (v[1][0] - cam[0]) * nx + (v[1][2] - cam[2]) * nz,
                    (v[2][0] - cam[0]) * nx + (v[2][2] - cam[2]) * nz,
                ];
                if (s[0] > 0.0 && s[1] > 0.0 && s[2] > 0.0) || (s[0] < 0.0 && s[1] < 0.0 && s[2] < 0.0) {
                    continue;
                }
                for &(ia, ib) in &[(0, 1), (1, 2), (2, 0)] {
                    let sa = s[ia];
                    let sb = s[ib];
                    if (sa > 0.0 && sb > 0.0) || (sa < 0.0 && sb < 0.0) {
                        continue;
                    }
                    let denom = sa - sb;
                    let t = if denom.abs() > 1e-12 {
                        (sa / denom).clamp(0.0, 1.0)
                    } else {
                        0.5
                    };
                    let ix = v[ia][0] + (v[ib][0] - v[ia][0]) * t;
                    let iy = v[ia][1] + (v[ib][1] - v[ia][1]) * t;
                    let iz = v[ia][2] + (v[ib][2] - v[ia][2]) * t;
                    let along = (ix - cam[0]) * ux + (iz - cam[2]) * uz;
                    if (240.0..=4600.0).contains(&along) {
                        let elev_deg = (iy - cam[1]).atan2(along).to_degrees();
                        if elev_deg > bins[bi] {
                            bins[bi] = elev_deg;
                        }
                    }
                }
            }
        }
    }
    bins
}

fn percentile_f64(vals: &[f64], p: f64) -> f64 {
    if vals.is_empty() {
        return 0.0;
    }
    let mut sorted = vals.to_vec();
    sorted.sort_by(f64::total_cmp);
    let idx = (((sorted.len() as f64) * p).ceil() as usize)
        .saturating_sub(1)
        .min(sorted.len() - 1);
    sorted[idx]
}

#[test]
fn horizon_depth3_tightening_achieves_p95_under_2px_within_120k_budget() {
    let pipeline = ReliefWorldPipeline::from_json(202_604, REAL_V05_RELIEF_JSON)
        .expect("v0.5 relief pipeline init");
    let ex = Some(pipeline.plan().bounds_xz);

    // Exact canonical camera probes from `godot/data/relief_camera_probes.json`
    // (same 3 cameras verified by `godot/tests/headless_v06_horizon.gd`).
    let cameras: [(&str, [f64; 3], [f64; 3], f64); 3] = [
        ("H3", [-184.0, 60.12, -584.0], [250.0, 155.0, -1150.0], 72.0),
        ("V1", [-420.0, 85.0, 480.0], [344.0, 154.0, -1120.0], 65.0),
        ("H2", [-321.0, 35.74, -452.0], [-92.0, 6.0, -168.0], 72.0),
    ];

    let mut pooled_errs_px: Vec<f64> = Vec::new();
    let mut h3_p95_185 = 999.0_f64;
    let mut h3_p95_420 = 999.0_f64;
    let mut h3_tris_185 = 0usize;
    let mut h3_tris_420 = 0usize;

    for (cid, cam, look_at, fov_y) in cameras {
        let proj_factor = 1080.0 / (2.0 * (0.5 * fov_y.to_radians()).tan());

        let build_3 = |err_px: f64| -> (MeshPacket, MeshPacket, MeshPacket, usize) {
            let opts_r1 = HorizonRingOptions {
                city_exclusion_bounds: ex,
                fov_y_deg: fov_y,
                screen_height_px: 1080.0,
                error_threshold_px: err_px,
                trim_city_sightline: true,
                ..HorizonRingOptions::default()
            };
            let opts_r23 = HorizonRingOptions {
                trim_city_sightline: false,
                ..opts_r1.clone()
            };
            let r1 = pipeline.build_horizon_ring_with_options(1, cam, &opts_r1);
            let r2 = pipeline.build_horizon_ring_with_options(2, cam, &opts_r23);
            let r3 = pipeline.build_horizon_ring_with_options(3, cam, &opts_r23);
            let tris = (r1.indices.len() + r2.indices.len() + r3.indices.len()) / 3;
            (r1, r2, r3, tris)
        };

        let (r1, r2, r3, tris_185) = build_3(1.85);
        let (ref1, ref2, ref3, _tris_ref) = build_3(0.65);

        let live_bins = compute_skyline_azimuth_bins(&[&r1, &r2, &r3], cam, look_at, fov_y, 144);
        let ref_bins = compute_skyline_azimuth_bins(&[&ref1, &ref2, &ref3], cam, look_at, fov_y, 144);

        let mut cam_errs = Vec::new();
        for (er, et) in ref_bins.iter().zip(live_bins.iter()) {
            if *er > -45.0 && *et > -45.0 {
                let err_px = (er - et).abs().to_radians() * proj_factor;
                cam_errs.push(err_px);
                pooled_errs_px.push(err_px);
            }
        }
        let p50 = percentile_f64(&cam_errs, 0.50);
        let p95 = percentile_f64(&cam_errs, 0.95);

        println!(
            "WP-060-O HORIZON[{cid}] err=1.85px: R1={} R2={} R3={} TOTAL={} tris | p50={:.3}px p95={:.3}px",
            r1.indices.len() / 3,
            r2.indices.len() / 3,
            r3.indices.len() / 3,
            tris_185,
            p50,
            p95
        );

        assert!(
            tris_185 > 40_000 && tris_185 <= 120_000,
            "{cid} Horizon total triangles ({tris_185}) must stay inside (40000, 120000]"
        );
        assert!(
            p95 <= 2.0,
            "{cid} key ridge/skyline silhouette error P95 ({p95:.3} px) must stay <= 2.0 px"
        );

        if cid == "H3" {
            h3_p95_185 = p95;
            h3_tris_185 = tris_185;
            let (o1, o2, o3, tris_420) = build_3(4.20);
            h3_tris_420 = tris_420;
            let old_bins = compute_skyline_azimuth_bins(&[&o1, &o2, &o3], cam, look_at, fov_y, 144);
            let mut old_errs = Vec::new();
            for (er, et) in ref_bins.iter().zip(old_bins.iter()) {
                if *er > -45.0 && *et > -45.0 {
                    old_errs.push((er - et).abs().to_radians() * proj_factor);
                }
            }
            h3_p95_420 = percentile_f64(&old_errs, 0.95);
            println!(
                "WP-060-O HORIZON[H3] compare 4.20px (tris={h3_tris_420}, p95={h3_p95_420:.3}px) -> 1.85px (tris={h3_tris_185}, p95={h3_p95_185:.3}px)"
            );
        }
    }

    let pooled_p95 = percentile_f64(&pooled_errs_px, 0.95);
    println!("WP-060-O HORIZON POOLED P95 = {pooled_p95:.3} px");
    assert!(
        pooled_p95 <= 2.0,
        "pooled H3/V1/H2 skyline silhouette error P95 ({pooled_p95:.3} px) must stay <= 2.0 px"
    );
    assert!(
        h3_p95_185 <= h3_p95_420,
        "1.85px H3 silhouette P95 ({h3_p95_185:.3}px) must not regress vs 4.20px ({h3_p95_420:.3}px)"
    );
    assert!(
        h3_tris_185 > h3_tris_420,
        "1.85px H3 mesh ({h3_tris_185} tris) must provide finer silhouette detail than 4.20px ({h3_tris_420} tris)"
    );
}

// ---------------------------------------------------------------------------
// 5. Custom / Synthetic `CompositionSpec` Fallback Purity
// ---------------------------------------------------------------------------

#[test]
fn solve_capital_composition_handles_custom_region_spec_cleanly() {
    let mut custom = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("base composition valid");
    custom.region_id = "custom_acropolis_variant_v06".to_string();

    let res_a = solve_capital_composition(&custom, 999_001)
        .expect("custom CompositionSpec must solve cleanly");
    let res_b = solve_capital_composition(&custom, 999_001)
        .expect("second custom run must succeed");
    assert_eq!(res_a.digest_hex, res_b.digest_hex);
    assert_eq!(
        res_a.summary.urban_block_count,
        custom.urban_blocks.len(),
        "custom region spec should solve its own authored urban blocks cleanly"
    );
    assert!(res_a.citadel.frustum_audit.visible_tier_count >= CITADEL_MIN_VISIBLE_TIERS);
    assert_eq!(res_a.summary.road_boulder_intrusions, 0);
}
