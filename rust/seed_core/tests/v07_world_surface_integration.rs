//! WP-070-S Unified v0.7.0 World Pipeline & Surface Integration Tests.
//!
//! Verifies:
//! 1. Deterministic identical SHA-256 digest across repeated `solve_site_v7` runs and
//!    input-order permutation invariance under ONE immutable `SiteRevision`.
//! 2. Strict rejection of mixed-revision terrain + city assembly (`SiteError::RevisionMismatch`)
//!    across `solve_site_v7`, `assemble_verified_site_v7`, `install_site_v7`,
//!    `build_surface_tile_v7`, `query_bearing_v7`, and post-edit revision invalidation.
//! 3. Previous-version (`v0.5`/`v0.6`) save-load terrain preservation (default non-destructive
//!    policy) and explicit versioned terrain-revision migration emitting deltas and safe dry
//!    authoritative landing relocations for player and NPCs.
//! 4. End-to-end unified queries across ALL Wave 0..3 subsystems on the same `SiteRevision`:
//!    engineered quintic grading (`WP-070-I`), building bearing & stepped foundations + shared-wall
//!    terraces + bearing DAG (`WP-070-J`), H3 depth-buffer urban visibility (`WP-070-K`), Citadel
//!    7-tier crown & arcade vault support (`WP-070-L`), 5-band canopy patches & exclusion masks
//!    (`WP-070-N`), view-error-driven `0.0625 m` refinement & cross-LOD lock (`WP-070-O`),
//!    canonical `WP-070-H` visual material channels, geological ridge skeleton (`WP-070-Q`),
//!    connected water domain (`WP-070-R`), and truthful `MacroFallback` / `SurfaceLayer::Visual`
//!    bearing provenance.

use seed_core::relief::columns::{EditShape, TerrainEditKind, TerrainEditOp};
use seed_core::relief::composition_spec::CompositionSpec;
use seed_core::relief::pipeline::{
    NeighborLods, ReliefWorldPipeline, SavedEntityAnchor, SavedWorldTerrainState, SiteOptions,
    SurfaceTileOptionsV7, TerrainMigrationPolicy, V07_TERRAIN_DELTA_SCHEMA_VERSION,
    assemble_verified_site_v7, parse_relief_site_plan_json, site_error_code,
};
use seed_core::relief::site_contract::{
    BearingProbe, BearingSourceKind, SiteError, SiteRevision, SiteSurface, SurfaceLayer,
};
use seed_core::relief::surface::validate_packed_channels;
use seed_core::relief::types::{Q, ReliefMaterialId, SpanFlags, TerrainRevision, meters_to_q};
use std::sync::Arc;

const CAPITAL_RELIEF_V05_JSON: &str = include_str!("../../../godot/data/capital_relief_v05.json");
const CAPITAL_COMPOSITION_V06_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");

fn load_capital_pipeline(seed: u64) -> (ReliefWorldPipeline, CompositionSpec) {
    let relief_plan =
        parse_relief_site_plan_json(CAPITAL_RELIEF_V05_JSON).expect("valid capital_relief_v05.json");
    let comp_spec = CompositionSpec::from_json_str(CAPITAL_COMPOSITION_V06_JSON)
        .expect("valid capital_composition_v06.json");
    let pipeline =
        ReliefWorldPipeline::new(seed, relief_plan).expect("valid ReliefWorldPipeline");
    (pipeline, comp_spec)
}

#[test]
fn v07_solve_site_deterministic_sha256_and_order_invariance() {
    let (pipe_a, spec_a) = load_capital_pipeline(42);
    let (pipe_b, spec_b) = load_capital_pipeline(42);

    let mut opts = SiteOptions::default();
    opts.expand_h3_neighborhood = false;

    let sol_a = pipe_a
        .solve_site_v7(&spec_a, &opts)
        .expect("first solve_site_v7 should succeed");
    let sol_b = pipe_b
        .solve_site_v7(&spec_b, &opts)
        .expect("second solve_site_v7 should succeed");

    assert_eq!(sol_a.digest_hex.len(), 64);
    assert_ne!(sol_a.digest, [0u8; 32]);
    assert_eq!(
        sol_a.digest, sol_b.digest,
        "identical seed and inputs must produce identical SHA-256 digest"
    );
    assert_eq!(sol_a.digest_hex, sol_b.digest_hex);
    assert_eq!(sol_a.revision, sol_b.revision);
    assert!(sol_a.revision.validate().is_ok());
    assert_eq!(
        sol_a.grading_plan.canonical_digest(),
        sol_b.grading_plan.canonical_digest()
    );
    assert_eq!(
        sol_a.water_domain.canonical_digest(),
        sol_b.water_domain.canonical_digest()
    );
    assert_eq!(
        sol_a.bearing_graph_report.digest,
        sol_b.bearing_graph_report.digest
    );

    // Input-order permutation invariance: reverse top-level collections and verify identical SHA-256.
    let mut permuted = spec_a.clone();
    permuted.districts.reverse();
    permuted.urban_blocks.reverse();
    permuted.street_frontages.reverse();
    permuted.arcade_walls.reverse();
    permuted.habitat_communities.reverse();
    permuted.rock_formations.reverse();

    let sol_perm = pipe_a
        .solve_site_v7(&permuted, &opts)
        .expect("permuted solve_site_v7 should succeed");
    assert_eq!(
        sol_a.revision, sol_perm.revision,
        "SiteRevision must be invariant to input list ordering"
    );
    assert_eq!(
        sol_a.digest, sol_perm.digest,
        "SiteSolutionV7 SHA-256 digest must be invariant to input list ordering"
    );

    // Different seed must produce a distinct SiteRevision and distinct SHA-256 digest.
    let (pipe_other, spec_other) = load_capital_pipeline(99);
    let sol_other = pipe_other
        .solve_site_v7(&spec_other, &opts)
        .expect("alternate seed solve_site_v7 should succeed");
    assert_ne!(sol_a.revision, sol_other.revision);
    assert_ne!(sol_a.digest, sol_other.digest);
}

#[test]
fn v07_forbids_mixed_revision_terrain_and_city_assembly() {
    let (pipe, spec) = load_capital_pipeline(42);
    let mut opts = SiteOptions::default();
    opts.expand_h3_neighborhood = false;

    let sol = pipe
        .solve_site_v7(&spec, &opts)
        .expect("baseline solve_site_v7 should succeed");
    let sol_arc = Arc::new(sol.clone());
    pipe.install_site_v7(Arc::clone(&sol_arc))
        .expect("installing consistent SiteSolutionV7 should succeed");

    // 1. Mismatched expected_terrain_revision is rejected with SiteError::RevisionMismatch.
    let mut bad_terrain_opts = opts.clone();
    bad_terrain_opts.expected_terrain_revision = Some(sol.revision.terrain_revision ^ 0x55AA);
    let err = pipe
        .solve_site_v7(&spec, &bad_terrain_opts)
        .expect_err("mixed terrain revision must be rejected");
    assert!(matches!(err, SiteError::RevisionMismatch { .. }));
    assert_eq!(site_error_code(&err), "revision_mismatch");

    // 2. Mismatched expected_composition_revision is rejected.
    let mut bad_comp_opts = opts.clone();
    bad_comp_opts.expected_composition_revision = Some(sol.revision.composition_revision ^ 0xAA55);
    let err = pipe
        .solve_site_v7(&spec, &bad_comp_opts)
        .expect_err("mixed composition revision must be rejected");
    assert!(matches!(err, SiteError::RevisionMismatch { .. }));

    // 3. Mismatched full expected_site_revision is rejected.
    let mut bad_site_opts = opts.clone();
    bad_site_opts.expected_site_revision = Some(SiteRevision::new(
        sol.revision.seed,
        sol.revision.terrain_revision.wrapping_add(1),
        sol.revision.composition_revision,
    ));
    let err = pipe
        .solve_site_v7(&spec, &bad_site_opts)
        .expect_err("mismatched expected_site_revision must be rejected");
    assert!(matches!(err, SiteError::RevisionMismatch { .. }));

    // 4. assemble_verified_site_v7 strictly rejects mismatched terrain vs city revisions.
    let mismatched_city_rev = SiteRevision::new(
        sol.revision.seed,
        sol.revision.terrain_revision,
        sol.revision.composition_revision.wrapping_add(7),
    );
    let err = assemble_verified_site_v7(sol.revision, mismatched_city_rev, &sol)
        .expect_err("mixed terrain and city SiteRevisions must be forbidden");
    assert!(matches!(err, SiteError::RevisionMismatch { .. }));
    let verified_digest = assemble_verified_site_v7(sol.revision, sol.revision, &sol)
        .expect("matching revisions must pass assemble_verified_site_v7");
    assert_eq!(verified_digest, sol.digest);

    // 5. build_surface_tile_v7 rejects mismatched expected_site_revision.
    let tile_bad_opts = SurfaceTileOptionsV7 {
        expected_site_revision: Some(mismatched_city_rev),
        ..SurfaceTileOptionsV7::default()
    };
    let err = pipe
        .build_surface_tile_v7(0, -14, &tile_bad_opts)
        .expect_err("tile request with mismatched SiteRevision must fail");
    assert!(matches!(err, SiteError::RevisionMismatch { .. }));

    // 6. query_bearing_v7 probe with mismatched expected_revision fails cleanly.
    let bad_probe = BearingProbe {
        x_q: meters_to_q(20.0).unwrap(),
        z_q: meters_to_q(-420.0).unwrap(),
        start_y_q: meters_to_q(80.0).unwrap(),
        max_drop_q: meters_to_q(120.0).unwrap(),
        min_clearance_q: Q(0),
        layer: SurfaceLayer::Bearing,
        exclude_owner_id: 0,
        expected_revision: sol.combined_revision_u64() ^ 0x1234,
    };
    let res = pipe
        .query_bearing_v7(&[bad_probe], true)
        .expect("batch query returns per-probe result");
    assert_eq!(res.len(), 1);
    assert!(!res[0].authoritative_verified);
    assert!(matches!(res[0].error, Some(SiteError::RevisionMismatch { .. })));

    // 7. Applying a live terrain edit bumps terrain_edit_revision -> stale installed SiteSolutionV7
    //    is immediately rejected across verify_site_revision, install_site_v7, tile builds, and bearing queries!
    let edit = TerrainEditOp {
        op_id: 7001,
        kind: TerrainEditKind::Fill,
        shape: EditShape::Sphere {
            center_xyz: [-240.0, 20.0, -520.0],
            radius_m: 3.0,
        },
        material: ReliefMaterialId::LIMESTONE,
        flags: SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING,
        owner_id: 97_001,
    };
    pipe.apply_edit(edit)
        .expect("edit outside protected volumes should succeed");

    assert!(matches!(
        pipe.verify_site_revision(&sol),
        Err(SiteError::RevisionMismatch { .. })
    ));
    assert!(matches!(
        pipe.install_site_v7(Arc::clone(&sol_arc)),
        Err(SiteError::RevisionMismatch { .. })
    ));
    assert!(matches!(
        pipe.build_surface_tile_v7(0, -14, &SurfaceTileOptionsV7::default()),
        Err(SiteError::RevisionMismatch { .. })
    ));
    assert!(matches!(
        pipe.query_bearing_v7(&[bad_probe], true),
        Err(SiteError::RevisionMismatch { .. })
    ));

    // Re-solving on the post-edit revision yields a fresh terrain_revision and restores queries.
    let sol_after = pipe
        .solve_site_v7(&spec, &opts)
        .expect("post-edit solve_site_v7 should succeed");
    assert_ne!(
        sol_after.revision.terrain_revision,
        sol.revision.terrain_revision,
        "terrain edit must produce a new v0.7 terrain_revision"
    );
    pipe.install_site_v7(Arc::new(sol_after))
        .expect("fresh post-edit solution should install cleanly");
    let ok_tile = pipe
        .build_surface_tile_v7(0, -14, &SurfaceTileOptionsV7::default())
        .expect("tile build should succeed after reinstalling fresh revision");
    assert_eq!(ok_tile.site_revision, pipe.site_revision_v7());
}

#[test]
fn v07_save_compatibility_preservation_and_explicit_migration() {
    let (pipe, spec) = load_capital_pipeline(42);
    let legacy_v6_rev = TerrainRevision {
        generator_version: 6,
        site_plan_version: 1,
        terrain_plan_digest: pipe.revision().terrain_plan_digest,
        terrain_edit_revision: 3,
        city_layout_revision: 1,
    };

    let saved_world = SavedWorldTerrainState {
        saved_generator_version: 6,
        saved_terrain_revision: legacy_v6_rev,
        saved_site_revision: None,
        preserved_edits: Vec::new(),
        entity_anchors: vec![
            // Player standing in open harbor basin -> must be relocated horizontally onto dry land on migration!
            SavedEntityAnchor {
                entity_id: "player_main".to_string(),
                role: "player".to_string(),
                position_xyz: [0.0, 0.2, -140.0],
                required_clearance_m: 2.2,
                max_relocation_radius_m: 180.0,
            },
            // Hillside market NPC -> must be vertically re-grounded on authoritative bearing on migration.
            SavedEntityAnchor {
                entity_id: "npc_market_keeper".to_string(),
                role: "npc".to_string(),
                position_xyz: [24.0, 20.0, -440.0],
                required_clearance_m: 2.2,
                max_relocation_radius_m: 48.0,
            },
            // Upper acropolis guard NPC.
            SavedEntityAnchor {
                entity_id: "npc_citadel_guard".to_string(),
                role: "npc".to_string(),
                position_xyz: [220.0, 120.0, -1040.0],
                required_clearance_m: 2.2,
                max_relocation_radius_m: 48.0,
            },
        ],
    };

    // Phase A: Default policy preserves legacy terrain revision without overwriting user worlds.
    let mut preserve_opts = SiteOptions::default();
    preserve_opts.expand_h3_neighborhood = false;
    preserve_opts.saved_world = Some(saved_world.clone());
    assert_eq!(
        preserve_opts.migration_policy,
        TerrainMigrationPolicy::PreserveLegacyRevision
    );

    let sol_preserved = pipe
        .solve_site_v7(&spec, &preserve_opts)
        .expect("loading v0.6 save under default PreserveLegacyRevision must succeed");
    let preserved_legacy_rev = sol_preserved.migration_report.source_terrain_revision;
    assert_ne!(
        preserved_legacy_rev,
        pipe.live_terrain_revision_v7(),
        "legacy v0.6 terrain revision must differ from v0.7 target terrain revision"
    );
    assert!(sol_preserved.migration_report.preserved_legacy_terrain);
    assert!(!sol_preserved.migration_report.migrated);
    assert!(sol_preserved.migration_report.migration_available);
    assert_eq!(sol_preserved.revision.terrain_revision, preserved_legacy_rev);
    assert_eq!(
        sol_preserved.migration_report.active_terrain_revision,
        preserved_legacy_rev
    );
    assert!(
        sol_preserved.migration_report.deltas.is_empty(),
        "non-migrated legacy load must emit 0 terrain deltas"
    );
    assert_eq!(sol_preserved.migration_report.relocations.len(), 3);
    for rel in &sol_preserved.migration_report.relocations {
        assert!(
            !rel.relocated,
            "non-migrated legacy load must not relocate entity {}",
            rel.entity_id
        );
        assert_eq!(rel.safe_landing_xyz, rel.original_xyz);
        assert_eq!(rel.vertical_shift_m, 0.0);
        assert_eq!(rel.horizontal_shift_m, 0.0);
    }

    // Verify preserved save serves legacy natural surface rather than silently applying v0.7 grading.
    let x_q = meters_to_q(24.0).unwrap();
    let z_q = meters_to_q(-440.0).unwrap();
    let preserved_sample = sol_preserved
        .sample(x_q, z_q, SurfaceLayer::Engineered)
        .expect("sample on preserved legacy site");
    assert_eq!(
        preserved_sample.engineered_y_q, preserved_sample.natural_y_q,
        "preserved legacy save must not silently overwrite natural terrain elevations"
    );

    // Phase B: RequireExactRevision strictly rejects mismatched legacy save revisions.
    let mut exact_opts = preserve_opts.clone();
    exact_opts.migration_policy = TerrainMigrationPolicy::RequireExactRevision;
    let err = pipe
        .solve_site_v7(&spec, &exact_opts)
        .expect_err("RequireExactRevision must reject legacy save revision");
    assert!(matches!(err, SiteError::RevisionMismatch { .. }));

    // Phase C: Explicit migration updates terrain revision, emits versioned deltas, and computes
    // safe dry authoritative landing relocations for player and NPCs!
    let mut migrate_opts = preserve_opts;
    migrate_opts.migration_policy = TerrainMigrationPolicy::ExplicitMigrateToV7;
    let sol_migrated = pipe
        .solve_site_v7(&spec, &migrate_opts)
        .expect("explicit terrain migration to v0.7 must succeed");

    let report = &sol_migrated.migration_report;
    assert!(report.migrated);
    assert!(!report.preserved_legacy_terrain);
    assert!(!report.migration_available);
    assert_eq!(report.source_terrain_revision, preserved_legacy_rev);
    assert_eq!(report.active_terrain_revision, pipe.live_terrain_revision_v7());
    assert_eq!(
        sol_migrated.revision.terrain_revision,
        pipe.live_terrain_revision_v7()
    );
    assert_ne!(report.active_terrain_revision, preserved_legacy_rev);
    assert_eq!(report.delta_version, V07_TERRAIN_DELTA_SCHEMA_VERSION);
    assert!(
        !report.deltas.is_empty(),
        "explicit migration must emit versioned terrain revision deltas"
    );
    for delta in &report.deltas {
        assert!(!delta.delta_id.is_empty());
        assert_eq!(delta.delta_y_q.0, delta.to_y_q.0 - delta.from_y_q.0);
        assert!(!delta.reason.is_empty());
    }

    assert_eq!(report.relocations.len(), 3);
    for rel in &report.relocations {
        assert_ne!(
            rel.bearing_source,
            BearingSourceKind::MacroFallback,
            "relocation for {} must never accept MacroFallback",
            rel.entity_id
        );
        assert!(rel.clearance_above_m >= 2.0);
        assert!(rel.safe_landing_xyz.iter().all(|c| c.is_finite()));
        assert!(rel.vertical_shift_m.is_finite());
        assert!(rel.horizontal_shift_m.is_finite());
    }

    let player_rel = report
        .relocations
        .iter()
        .find(|r| r.entity_id == "player_main")
        .expect("player_main relocation present");
    assert!(
        player_rel.relocated,
        "harbor-submerged player must be marked relocated"
    );
    assert!(
        player_rel.horizontal_shift_m > 0.5,
        "harbor-submerged player must be horizontally relocated onto dry land (shift={})",
        player_rel.horizontal_shift_m
    );
    if let Some(ws) = sol_migrated.sample_water(
        player_rel.safe_landing_xyz[0],
        player_rel.safe_landing_xyz[2],
    ) {
        assert!(
            !ws.connected_wet,
            "relocated player position must not be submerged in connected harbor water"
        );
    }
}

#[test]
fn v07_end_to_end_unified_wave0_to_wave3_queries_same_revision() {
    let (pipe, spec) = load_capital_pipeline(42);
    let mut opts = SiteOptions::default();
    opts.expand_h3_neighborhood = false;

    let sol = Arc::new(
        pipe.solve_site_v7(&spec, &opts)
            .expect("unified v0.7 solve_site_v7 should succeed"),
    );
    pipe.install_site_v7(Arc::clone(&sol))
        .expect("install_site_v7 should succeed");

    let expected_rev = sol.combined_revision_u64();
    assert!(sol.validate_revision_consistency().is_ok());

    // 1. Engineered quintic grading (`WP-070-I`) on exact same SiteRevision.
    assert_eq!(sol.grading_plan.revision, sol.revision);
    assert!(sol.grading_plan.nodes.len() > 100);
    assert!(!sol.grading_plan.roads.is_empty());
    assert!(!sol.grading_plan.parcels.is_empty());

    let hill_x = meters_to_q(24.0).unwrap();
    let hill_z = meters_to_q(-460.0).unwrap();
    let hill_sample = sol
        .sample(hill_x, hill_z, SurfaceLayer::Engineered)
        .expect("engineered sample inside corridor");
    assert_eq!(hill_sample.revision, expected_rev);
    assert!(hill_sample.normal.iter().all(|c| c.is_finite()));

    // 2. Building seats, stepped foundations, shared-wall terraces, & bearing DAG (`WP-070-J`).
    assert!(!sol.building_seats.is_empty());
    assert!(!sol.foundation_plans.is_empty());
    assert!(
        sol.bearing_graph_report.all_sources_authoritative,
        "bearing DAG must contain only authoritative non-MacroFallback sources"
    );
    assert!(sol.bearing_graph.links.len() >= sol.foundation_plans.len());
    assert!(
        sol.summary.max_foundation_air_gap_m <= 0.02 + 1e-6,
        "solved foundations must have <= 0.02 m air gap (got {})",
        sol.summary.max_foundation_air_gap_m
    );

    // 3. H3 true depth-buffer urban visibility (`WP-070-K`).
    assert!(!sol.urban_blocks.blocks.is_empty());
    assert!(!sol.urban_blocks.buildings.is_empty());
    assert!(!sol.visibility_report.camera_reports.is_empty());
    for cr in &sol.visibility_report.camera_reports {
        assert!(cr.primary_metrics_verify.roof_area_pct.is_finite());
        assert!(cr.primary_metrics_verify.building_and_citadel_pct.is_finite());
        assert!(cr.primary_metrics_verify.citadel_screen_height_pct.is_finite());
    }

    // 4. Citadel 7-tier crown & arcade vault support (`WP-070-L`).
    assert!(sol.citadel_structures.len() >= 10);
    assert!(!sol.citadel_support_links.is_empty());
    assert_eq!(
        sol.citadel_support_report.missing_arcade_plinth_count, 0,
        "all Citadel terrace plinths must resolve to real vaulted arcade bays"
    );
    assert!(!sol.arcade_runs.is_empty());

    // 5. 5-band canopy patches & real spatial exclusion masks (`WP-070-N`).
    assert!(!sol.canopy_patches.is_empty());
    assert!(!sol.habitat_communities_v07.is_empty());
    assert!(!sol.habitat_exclusion_mask.retaining_walls.is_empty());
    for patch in &sol.canopy_patches {
        assert!(patch.bounds.validate().is_ok());
        assert!(patch.density.is_finite());
        assert!(patch.canopy_height_m.is_finite());
    }

    // 6. Unified WP-070-H visual material channels.
    assert!(!sol.surface_channel_probes.is_empty());
    assert!(sol.summary.max_surface_weight_sum_error < 1e-3);
    let (cover, packed) = sol
        .sample_ground_cover_and_channels(hill_x, hill_z)
        .expect("sample_ground_cover_and_channels should succeed");
    assert!(cover.validate().is_ok());
    assert!(validate_packed_channels(packed.custom0, packed.custom1).is_ok());

    // 7. View-error-driven 0.0625 m hero focus refinement & cross-LOD stitch lock (`WP-070-O`).
    assert!(!sol.refinement_profile.probes.is_empty());
    let hero_tile_opts = SurfaceTileOptionsV7 {
        lod: Some(1),
        neighbor_lods: NeighborLods {
            west: Some(2),
            east: Some(1),
            north: Some(1),
            south: Some(2),
        },
        expected_site_revision: Some(sol.revision),
        refine: true,
        budget_tris: 48_000,
        quality_tier: "High".to_string(),
        focus_pos: Some([16.0, 26.0, -432.0]),
        camera_forward: Some([0.0, -0.2, -0.98]),
        fov_y_deg: 60.0,
        viewport_height_px: 1080.0,
        target_voxel_size_m: Some(0.0625),
        in_focus_band: true,
        projected_total_tris: 40_000,
        old_tile_tris: 2_000,
    };
    let tile_pkt = pipe
        .build_surface_tile_v7(0, -14, &hero_tile_opts)
        .expect("v0.7 hero focus tile build should succeed");
    assert_eq!(tile_pkt.site_revision, sol.revision);
    assert!(tile_pkt.collider_parity_ok);
    assert!(!tile_pkt.packet.positions.is_empty());
    assert!(!tile_pkt.packet.collider_tris.is_empty());
    assert_eq!(tile_pkt.packet.custom0.len(), tile_pkt.packet.positions.len());
    assert_eq!(tile_pkt.packet.custom1.len(), tile_pkt.packet.positions.len());
    for (&c0, &c1) in tile_pkt
        .packet
        .custom0
        .iter()
        .zip(tile_pkt.packet.custom1.iter())
    {
        assert!(
            validate_packed_channels(c0, c1).is_ok(),
            "every vertex in v0.7 surface tile must carry canonical WP-070-H channels"
        );
    }
    assert!(tile_pkt.center_ground_cover.validate().is_ok());

    // 8. Geological ridge skeleton & strata (`WP-070-Q`).
    assert!(sol.ridge_anchors.len() >= 4);
    assert!(
        sol.summary.ridge_distinct_depth_bands >= 2,
        "ridge anchors must span multiple depth bands"
    );
    let named_anchor = sol
        .ridge_anchors
        .iter()
        .find(|ra| ra.sample.peak_silhouette_id > 0)
        .expect("at least one ridge anchor must sit on a named geological spine");
    let ridge_check = sol.sample_ridge(named_anchor.x_m, named_anchor.z_m);
    assert!(ridge_check.elevation_m.is_finite());
    assert_eq!(
        ridge_check.peak_silhouette_id,
        named_anchor.sample.peak_silhouette_id
    );

    // 9. Connected water domain & signed shoreline (`WP-070-R`).
    assert_eq!(sol.water_domain.site_revision, expected_rev);
    assert!(sol.water_domain.stats.wet_cell_count > 0);
    assert_eq!(
        sol.water_domain.stats.dry_leak_cell_count, 0,
        "connected water domain must have zero dry-basin water leaks"
    );
    assert!(
        sol.water_domain.all_structures_grounded,
        "all coastal quays/piers/bridges must be grounded into seabed"
    );
    assert!(!sol.water_domain.contour_segments.is_empty());

    // 10. Truthful bearing provenance (`query_bearing_v7`):
    //     (a) in-domain engineered bearing -> authoritative verified
    //     (b) SurfaceLayer::Visual -> strictly rejected
    //     (c) out-of-domain MacroFallback -> NEVER spoofed as authoritative verified
    let probes = vec![
        BearingProbe {
            x_q: hill_x,
            z_q: hill_z,
            start_y_q: meters_to_q(120.0).unwrap(),
            max_drop_q: meters_to_q(160.0).unwrap(),
            min_clearance_q: meters_to_q(2.0).unwrap(),
            layer: SurfaceLayer::Bearing,
            exclude_owner_id: 0,
            expected_revision: expected_rev,
        },
        BearingProbe {
            x_q: hill_x,
            z_q: hill_z,
            start_y_q: meters_to_q(120.0).unwrap(),
            max_drop_q: meters_to_q(160.0).unwrap(),
            min_clearance_q: Q(0),
            layer: SurfaceLayer::Visual,
            exclude_owner_id: 0,
            expected_revision: expected_rev,
        },
        BearingProbe {
            x_q: meters_to_q(5200.0).unwrap(),
            z_q: meters_to_q(5200.0).unwrap(),
            start_y_q: meters_to_q(500.0).unwrap(),
            max_drop_q: meters_to_q(800.0).unwrap(),
            min_clearance_q: Q(0),
            layer: SurfaceLayer::Bearing,
            exclude_owner_id: 0,
            expected_revision: expected_rev,
        },
    ];
    let q_res = pipe
        .query_bearing_v7(&probes, true)
        .expect("query_bearing_v7 batch should succeed");
    assert_eq!(q_res.len(), 3);

    // (a) Authoritative engineered/natural hit on same SiteRevision
    assert!(q_res[0].found);
    assert!(q_res[0].authoritative_verified);
    assert!(q_res[0].error.is_none());
    let hit0 = q_res[0].hit.expect("authoritative bearing hit");
    assert_eq!(hit0.revision, expected_rev);
    assert_ne!(hit0.hit_source, BearingSourceKind::MacroFallback);

    // (b) Visual layer forbidden for structural bearing
    assert!(!q_res[1].found);
    assert!(!q_res[1].authoritative_verified);
    assert!(matches!(
        q_res[1].error,
        Some(SiteError::InvalidLayerForBearing { .. })
    ));

    // (c) MacroFallback honestly reported & NEVER spoofed as verified
    assert!(q_res[2].found);
    assert!(!q_res[2].authoritative_verified);
    let hit2 = q_res[2].hit.expect("macro fallback hit");
    assert_eq!(hit2.hit_source, BearingSourceKind::MacroFallback);
    assert!(matches!(
        q_res[2].error,
        Some(SiteError::UnsupportedBearing { .. })
    ));
}
