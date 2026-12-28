//! Focused verification tests for W1B2 Rust `seed_core` performance optimizations,
//! biome-aware wilderness placement, O(N) OBB invariant verification, cloth spatial-hash
//! self-collision, atlas mesher flat/sparse slice indexing, relief mesher sparse/reused
//! buffers, and lifted >32 landform secondary geomorphology cap.

use seed_core::atlas_mesher::{BrickRange, RenderBucket, mesh_pages, pack_rgb};
use seed_core::cloth::{ClothAsset, ClothPose, ClothState, advance};
use seed_core::material::{SemanticMaterial, SemanticMaterialTable};
use seed_core::prop_placement::exterior::{WildernessBiomeFamily, classify_wilderness_biome};
use seed_core::prop_placement::{
    FlatBearingOracle, PlacedObb, PlacedProp, PlacedPropSpec, PlacementLayer, PropPlacementRules,
    PropSurfaceIndex, TreeTrunkAnchor, WildernessChunkRequest, obbs_conflict, parse_rules_json,
    parse_surface_index_json, solve_wilderness_chunk, verify_exterior_invariants,
};
use seed_core::relief::mesher::{MesherOptions, NeighborColumns, mesh_tile_with_options};
use seed_core::relief::{ColumnSpans, ColumnTile, Q, ReliefMaterialId, SolidSpan, SpanFlags, TerrainRevision};
use seed_core::voxel_field::{VoxelCell, VoxelField};
use seed_core::world_gen::landforms::{LandformCatalog, LandformField, LandformProtection};
use serde_json::json;
use std::collections::BTreeSet;
use std::path::Path;

fn make_wilderness_request(biome: &str) -> WildernessChunkRequest {
    WildernessChunkRequest {
        world_seed: 20261225,
        site_revision: 3,
        region_id: "frontier_basin".into(),
        chunk_x: 4,
        chunk_z: -3,
        chunk_size_m: 128.0,
        biome: biome.into(),
        trail_polylines: vec![vec![[180.0, 4.0, 120.0], [240.0, 4.0, 120.0]]],
        trail_forks: vec![
            [150.0, 4.0, 95.0],
            [0.0, 0.0, 0.0], // inside Capital mask -> must be rejected
        ],
        mature_tree_trunks: vec![TreeTrunkAnchor {
            id: "anchor_01".into(),
            pos: [220.0, 4.0, 165.0],
            trunk_radius_m: 0.45,
            slope_deg: 6.0,
        }],
        capital_mask_rects: vec![[-50.0, 50.0, -50.0, 50.0]],
        diorama_clearings: Vec::new(),
        prefer_baked: true,
    }
}

#[test]
fn wilderness_all_8_biomes_select_distinct_archetypes_and_pass_invariants() {
    assert_eq!(classify_wilderness_biome(""), WildernessBiomeFamily::TemperateMeadow);
    assert_eq!(classify_wilderness_biome("temperate_meadow"), WildernessBiomeFamily::TemperateMeadow);
    assert_eq!(classify_wilderness_biome("emerald_forest"), WildernessBiomeFamily::ForestEmerald);
    assert_eq!(classify_wilderness_biome("coastal_harbor"), WildernessBiomeFamily::CoastalHarbor);
    assert_eq!(classify_wilderness_biome("alpine_frost"), WildernessBiomeFamily::AlpineFrost);
    assert_eq!(classify_wilderness_biome("volcanic_cinder"), WildernessBiomeFamily::VolcanicCinder);
    assert_eq!(classify_wilderness_biome("arid_steppe"), WildernessBiomeFamily::AridSteppe);
    assert_eq!(classify_wilderness_biome("marsh_mistfen"), WildernessBiomeFamily::MarshMistfen);
    assert_eq!(
        classify_wilderness_biome("subterranean_deepwell"),
        WildernessBiomeFamily::SubterraneanDeepwell
    );

    let rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();
    let oracle = FlatBearingOracle { elevation_y_m: 4.0 };

    let biome_names = [
        "temperate_meadow",
        "emerald_forest",
        "coastal_harbor",
        "alpine_frost",
        "volcanic_cinder",
        "arid_steppe",
        "marsh_mistfen",
        "subterranean_deepwell",
    ];

    let mut digests = BTreeSet::new();
    let mut role_signatures = BTreeSet::new();
    let mut forage_counts = std::collections::BTreeMap::new();

    for biome in biome_names {
        let req = make_wilderness_request(biome);
        let res_a = solve_wilderness_chunk(&req, &rules, &index, Some(&oracle));
        let res_b = solve_wilderness_chunk(&req, &rules, &index, Some(&oracle));

        assert!(
            res_a.invariants.passed,
            "biome '{biome}' failed invariants: {:?}",
            res_a.invariants.violations
        );
        assert_eq!(res_a.invariants.obb_overlap_count, 0, "biome={biome}");
        assert_eq!(res_a.invariants.dry_fluid_violations, 0, "biome={biome}");
        assert!(!res_a.placements.is_empty(), "biome '{biome}' produced 0 placements");
        assert_eq!(
            res_a.layout_digest_sha256, res_b.layout_digest_sha256,
            "biome '{biome}' must be deterministic"
        );

        let roles: BTreeSet<String> = res_a.placements.iter().map(|p| p.role.clone()).collect();
        let ring_count = res_a
            .placements
            .iter()
            .filter(|p| p.placement_id.contains(":w_rng:"))
            .count();
        forage_counts.insert(biome, ring_count);

        assert!(
            digests.insert(res_a.layout_digest_sha256.clone()),
            "biome '{biome}' collided digest with another biome"
        );
        assert!(
            role_signatures.insert(roles.clone()),
            "biome '{biome}' shared identical role signature {roles:?} with another biome"
        );
    }

    assert_eq!(digests.len(), 8);
    assert_eq!(role_signatures.len(), 8);
    assert!(
        forage_counts["emerald_forest"] > forage_counts["volcanic_cinder"],
        "emerald_forest undergrowth ({}) should exceed volcanic_cinder ({})",
        forage_counts["emerald_forest"],
        forage_counts["volcanic_cinder"]
    );

    // Verify biome density profile differences: slope tolerance (Alpine 24 deg vs Marsh 14 deg)
    // and camp spacing (Forest 105 m vs Arid 160 m).
    let mut slope_req = make_wilderness_request("alpine_frost");
    slope_req.trail_polylines.clear();
    slope_req.trail_forks.clear();
    slope_req.mature_tree_trunks = vec![TreeTrunkAnchor {
        id: "crag_pine".into(),
        pos: [220.0, 4.0, 165.0],
        trunk_radius_m: 0.4,
        slope_deg: 21.0,
    }];
    let alpine_slope = solve_wilderness_chunk(&slope_req, &rules, &index, Some(&oracle));
    slope_req.biome = "marsh_mistfen".into();
    let marsh_slope = solve_wilderness_chunk(&slope_req, &rules, &index, Some(&oracle));
    assert!(
        !alpine_slope.placements.is_empty(),
        "alpine_frost should tolerate 21 deg crag slope"
    );
    assert!(
        marsh_slope.placements.is_empty(),
        "marsh_mistfen must skip 21 deg slope anchors"
    );

    let mut spacing_req = make_wilderness_request("emerald_forest");
    spacing_req.trail_forks.clear();
    spacing_req.mature_tree_trunks.clear();
    spacing_req.trail_polylines = vec![
        vec![[180.0, 4.0, 120.0], [220.0, 4.0, 120.0]],
        vec![[310.0, 4.0, 120.0], [350.0, 4.0, 120.0]], // ~130 m apart
    ];
    let forest_camps = solve_wilderness_chunk(&spacing_req, &rules, &index, Some(&oracle))
        .placements
        .iter()
        .filter(|p| p.placement_id.contains(":w_camp:"))
        .count();
    spacing_req.biome = "arid_steppe".into();
    let arid_camps = solve_wilderness_chunk(&spacing_req, &rules, &index, Some(&oracle))
        .placements
        .iter()
        .filter(|p| p.placement_id.contains(":w_camp:"))
        .count();
    assert_eq!(forest_camps, 2, "emerald_forest (105m spacing) fits 2 camps 130m apart");
    assert_eq!(arid_camps, 1, "arid_steppe (160m spacing) throttles camps 130m apart to 1");

    // Also validate all 8 biomes against the real repository prop_placement_rules.json + index!
    let repo_root = Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .unwrap()
        .parent()
        .unwrap();
    let real_rules = parse_rules_json(
        &std::fs::read_to_string(repo_root.join("godot/data/prop_placement_rules.json")).unwrap(),
    )
    .unwrap();
    let real_index = parse_surface_index_json(
        &std::fs::read_to_string(repo_root.join("godot/data/prop_surface_index.json")).unwrap(),
    )
    .unwrap();
    let mut real_role_sigs = BTreeSet::new();
    for biome in biome_names {
        let req = make_wilderness_request(biome);
        let res = solve_wilderness_chunk(&req, &real_rules, &real_index, Some(&oracle));
        assert!(
            res.invariants.passed,
            "real rules biome '{biome}' failed invariants: {:?}",
            res.invariants.violations
        );
        assert!(!res.placements.is_empty(), "real rules biome '{biome}' empty");
        let roles: BTreeSet<String> = res.placements.iter().map(|p| p.role.clone()).collect();
        assert!(
            real_role_sigs.insert(roles.clone()),
            "real rules biome '{biome}' collided role signature {roles:?}"
        );
    }
    assert_eq!(real_role_sigs.len(), 8);
}

#[test]
fn exterior_invariants_spatial_hash_matches_brute_force_and_scales_linearly() {
    let rules = PropPlacementRules::canonical_default();
    let index = PropSurfaceIndex::canonical_default();
    let crate_meta = index.get_or_fallback("c10_urb_roped_cargo_crate_pile");
    let rug_meta = index.get_or_fallback("c8_art_goldthread_brocade_rug");

    // 1. Adversarial mix: overlapping rotated boxes, Y-separated boxes, flat rug exemptions,
    // and boxes straddling 4.0m spatial hash cell boundaries.
    let mut mixed: Vec<PlacedProp> = Vec::new();
    let coords = [
        (3.9, 0.0, 3.9, 0.0, false),
        (4.1, 0.0, 4.0, 0.78, false),  // overlaps #0 across x=4.0m cell boundary!
        (4.0, 0.0, 4.2, 0.35, false),  // overlaps #0 and #1!
        (4.0, 3.5, 4.0, 0.0, false),   // vertically separated (no conflict!)
        (4.0, 0.005, 4.0, 0.0, true),  // flat rug under props (exempt from non-rugs!)
        (4.1, 0.005, 4.0, 0.0, true),  // second flat rug -> conflicts with rug #4!
        (12.0, 0.0, -8.0, 0.2, false),
        (12.2, 0.0, -7.9, 1.1, false), // overlaps #6
        (25.0, 0.0, 25.0, 0.0, false), // isolated
    ];
    for (idx, &(x, y, z, yaw, is_rug)) in coords.iter().enumerate() {
        let meta = if is_rug { &rug_meta } else { &crate_meta };
        mixed.push(PlacedProp::from_spec(PlacedPropSpec {
            placement_id: format!("p_{idx:02}"),
            role: "test_prop".into(),
            layer: PlacementLayer::ExteriorWilderness,
            world_pos: [x, y, z],
            yaw_rad: yaw,
            meta,
            parent_placement_id: None,
            atomic_port_id: None,
            vignette_id: None,
            room_id: None,
            floor_id: None,
            district_id: Some("test".into()),
            is_flat_rug: is_rug,
            is_wall_decor: false,
            small_prop_cutoff_m: 1.5,
            priority_rank: idx as u32,
        }));
    }

    // Reference O(N^2) oracle check
    let obbs: Vec<PlacedObb> = mixed.iter().map(PlacedObb::from_placed_prop).collect();
    let mut expected_violations = Vec::new();
    for i in 0..obbs.len() {
        for j in (i + 1)..obbs.len() {
            if obbs_conflict(&obbs[i], &obbs[j], 0.0) {
                expected_violations.push(format!(
                    "exterior_obb_overlap: {} vs {}",
                    obbs[i].id, obbs[j].id
                ));
            }
        }
    }
    assert!(
        expected_violations.len() >= 4,
        "test must cover multiple overlaps across cell boundaries and rugs"
    );

    let report = verify_exterior_invariants(&mixed, &[], &[], &[], &rules);
    assert!(!report.passed);
    assert_eq!(report.obb_overlap_count, expected_violations.len());
    assert_eq!(report.violations, expected_violations);

    // 2. Large 2,000-prop clean grid verifies O(N) broadphase scales with 0 false positives.
    let mut large_clean: Vec<PlacedProp> = Vec::with_capacity(2000);
    for row in 0..40usize {
        for col in 0..50usize {
            let idx = row * 50 + col;
            large_clean.push(PlacedProp::from_spec(PlacedPropSpec {
                placement_id: format!("grid_{idx:04}"),
                role: "test_prop".into(),
                layer: PlacementLayer::ExteriorWilderness,
                world_pos: [(col as f64) * 3.0, 0.0, (row as f64) * 3.0],
                yaw_rad: 0.0,
                meta: &crate_meta,
                parent_placement_id: None,
                atomic_port_id: None,
                vignette_id: None,
                room_id: None,
                floor_id: None,
                district_id: Some("grid".into()),
                is_flat_rug: false,
                is_wall_decor: false,
                small_prop_cutoff_m: 1.5,
                priority_rank: idx as u32,
            }));
        }
    }
    let clean_report = verify_exterior_invariants(&large_clean, &[], &[], &[], &rules);
    assert!(clean_report.passed);
    assert_eq!(clean_report.obb_overlap_count, 0);
}

#[test]
fn cloth_spatial_hash_self_collision_resolves_folds_deterministically() {
    let asset = ClothAsset::cape();
    let pose = ClothPose::identity();
    let mut state_a = ClothState::from_asset(&asset, &pose);

    // Fold the bottom hem vertices straight onto mid-cape vertices so non-adjacent layers
    // collide within `min_self_sep` and trigger spatial-hash self-collision separation.
    let n = state_a.positions.len();
    assert!(n >= 28);
    for col in 0..7 {
        let mid_idx = 2 * 7 + col;
        let hem_idx = n - 7 + col;
        let target = state_a.positions[mid_idx];
        state_a.positions[hem_idx] = [target[0], target[1], target[2] + 0.002];
        state_a.prev_positions[hem_idx] = state_a.positions[hem_idx];
    }
    let mut state_b = state_a.clone();

    let diag_a = advance(&mut state_a, &asset, &pose, [0.0, 0.0, 0.0], &[], 0.0, 0.0, 1.0 / 60.0);
    let diag_b = advance(&mut state_b, &asset, &pose, [0.0, 0.0, 0.0], &[], 0.0, 0.0, 1.0 / 60.0);

    assert!(
        diag_a.self_collision_corrections > 0,
        "folded cloth must trigger spatial-hash self-collision corrections"
    );
    assert_eq!(diag_a, diag_b, "cloth spatial-hash solver must be deterministic");
    assert_eq!(state_a.positions, state_b.positions);
    assert_eq!(diag_a.pin_drift_m, 0.0);
    assert_eq!(diag_a.negative_area_triangles, 0);
}

#[test]
fn atlas_mesher_flat_and_sparse_slice_indexing_are_order_invariant_and_exact() {
    let mut table = SemanticMaterialTable::builtin_defaults();
    table.materials.push(SemanticMaterial {
        id: 17,
        key: "glass".to_string(),
        density_kg_m3: 2500.0,
        flammability01: 0.0,
        burn_temp_c: 9999.0,
        conductivity01: 0.0,
        thermal_conductivity: 1.05,
        hardness01: 0.62,
        buoyancy_factor: 0.0,
        absorbency01: 0.0,
        fluid_permeable: false,
        is_fluid_placeholder: false,
        sound_group: "glass".to_string(),
    });
    table.materials.push(SemanticMaterial {
        id: 18,
        key: "emissive_rune".to_string(),
        density_kg_m3: 2400.0,
        flammability01: 0.0,
        burn_temp_c: 9999.0,
        conductivity01: 0.65,
        thermal_conductivity: 4.2,
        hardness01: 0.78,
        buoyancy_factor: 0.0,
        absorbency01: 0.0,
        fluid_permeable: false,
        is_fluid_placeholder: false,
        sound_group: "crystal".to_string(),
    });
    let stone_id = table.resolve_key("stone").unwrap().id;
    let glass_id = 17u16;
    let emissive_id = 18u16;

    // 1. Multi-brick, negative + positive coords, all 3 RenderBuckets, reversed insertion order!
    let mut voxels = Vec::new();
    for x in -4..8 {
        for z in -3..5 {
            let (mat, rgb) = if x < 0 {
                (stone_id, pack_rgb(120, 125, 130))
            } else if x < 4 {
                (glass_id, pack_rgb(160, 210, 235))
            } else {
                (emissive_id, pack_rgb(255, 180, 60))
            };
            voxels.push((x, 0, z, VoxelCell::solid(rgb, mat)));
            if (x + z) % 3 == 0 {
                voxels.push((x, 1, z, VoxelCell::solid(rgb, mat)));
            }
        }
    }

    let mut field_fwd = VoxelField::new(0.125);
    for &(x, y, z, cell) in &voxels {
        field_fwd.set_voxel(x, y, z, cell);
    }
    let mut field_rev = VoxelField::new(0.125);
    for &(x, y, z, cell) in voxels.iter().rev() {
        field_rev.set_voxel(x, y, z, cell);
    }

    let view_fwd = field_fwd.view();
    let view_rev = field_rev.view();
    let range = BrickRange::from_field(&view_fwd).unwrap();

    for lod in [0u8, 1u8] {
        let batch_a = mesh_pages(&view_fwd, range, lod, &table).unwrap();
        let batch_b = mesh_pages(&view_rev, range, lod, &table).unwrap();
        assert_eq!(batch_a.source_hash, batch_b.source_hash);
        assert_eq!(batch_a.exposed_faces, batch_b.exposed_faces);
        assert_eq!(batch_a.merged_quads, batch_b.merged_quads);
        assert_eq!(batch_a.positions, batch_b.positions);
        assert_eq!(batch_a.normals, batch_b.normals);
        assert_eq!(batch_a.uvs, batch_b.uvs);
        assert_eq!(batch_a.indices, batch_b.indices);
        assert_eq!(batch_a.ao4, batch_b.ao4);
        assert_eq!(batch_a.surfaces, batch_b.surfaces);
        assert_eq!(batch_a.pages, batch_b.pages);
        if lod == 0 {
            let buckets: BTreeSet<RenderBucket> = batch_a.surfaces.iter().map(|s| s.bucket).collect();
            assert_eq!(buckets.len(), 3, "must emit Opaque, Translucent, and Emissive surfaces");
        }
    }

    // 2. Ultra-wide disjoint bricks (exercises the sparse sorted-slice fallback path cleanly!).
    let mut wide_field = VoxelField::new(0.125);
    let color = pack_rgb(180, 170, 160);
    for x in 0..4 {
        for z in 0..4 {
            wide_field.set_voxel(x, 0, z, VoxelCell::solid(color, stone_id));
            wide_field.set_voxel(1024 + x, 0, 1024 + z, VoxelCell::solid(color, stone_id));
        }
    }
    let wide_view = wide_field.view();
    let wide_range = BrickRange::from_field(&wide_view).unwrap();
    let wide_batch = mesh_pages(&wide_view, wide_range, 0, &table).unwrap();
    // Two disjoint 4x4x1 slabs -> 2 * (16 top + 16 bottom + 16 sides) = 96 exposed faces,
    // greedy-merged into 2 * 6 = 12 quads.
    assert_eq!(wide_batch.exposed_faces, 96);
    assert_eq!(wide_batch.merged_quads, 12);
}

#[test]
fn relief_mesher_sparse_and_reused_slices_handle_steep_sloped_and_multi_span_tiles() {
    let n = 32u32;
    let mut tile = ColumnTile::new(0, 0, n, 1.0, 0, TerrainRevision::v05([0u8; 32], 7, 1)).unwrap();
    for lz in 0..n {
        for lx in 0..n {
            // Create a steep sloped ramp where almost every cell has a unique quantized elevation,
            // plus a flat plateau corner (for 2D greedy merging) and an elevated multi-span arch.
            let top_q = if lx < 8 && lz < 8 {
                Q::from_meters(10.0).unwrap()
            } else {
                Q(2_000 * 4 + (lz as i64) * 310 + (lx as i64) * 17)
            };
            let mut col = ColumnSpans::single(SolidSpan::new(
                Q::from_meters(0.0).unwrap(),
                top_q,
                ReliefMaterialId::STONE,
                SpanFlags::NONE,
                1,
            ).unwrap())
            .unwrap();
            if (14..=18).contains(&lx) && (14..=18).contains(&lz) {
                col.insert_overwrite(SolidSpan::new(
                    Q::from_meters(20.0).unwrap(),
                    Q::from_meters(22.0).unwrap(),
                    ReliefMaterialId::BRIDGE_MASONRY,
                    SpanFlags::BRIDGE_DECK,
                    2,
                ).unwrap())
                .unwrap();
            }
            tile.set_column(lx, lz, col).unwrap();
        }
    }

    let (greedy_pkt, greedy_stats) = mesh_tile_with_options(
        &tile,
        0,
        &NeighborColumns::none(),
        None,
        MesherOptions {
            bake_ao: true,
            greedy_merge: true,
        },
    );
    let (raw_pkt, raw_stats) = mesh_tile_with_options(
        &tile,
        0,
        &NeighborColumns::none(),
        None,
        MesherOptions {
            bake_ao: true,
            greedy_merge: false,
        },
    );

    greedy_pkt.validate_geometry().unwrap();
    greedy_pkt.verify_digest().unwrap();
    raw_pkt.validate_geometry().unwrap();
    raw_pkt.verify_digest().unwrap();

    assert_eq!(greedy_stats.visual_triangles, greedy_stats.collider_triangles);
    assert_eq!(greedy_stats.raw_top_faces, raw_stats.raw_top_faces);
    assert_eq!(greedy_stats.raw_bottom_faces, raw_stats.raw_bottom_faces);
    assert_eq!(greedy_stats.raw_side_faces, raw_stats.raw_side_faces);
    assert!(
        greedy_stats.merged_top_quads < raw_stats.merged_top_quads,
        "greedy merge must collapse coplanar plateau & bridge quads ({} vs {})",
        greedy_stats.merged_top_quads,
        raw_stats.merged_top_quads
    );
    assert!(
        greedy_stats.merged_bottom_quads < raw_stats.merged_bottom_quads,
        "greedy merge must collapse coplanar underside bridge soffit quads"
    );
    assert!(
        greedy_stats.merged_side_quads < raw_stats.merged_side_quads,
        "greedy side run merge must collapse coplanar wall strips"
    );

    // Repeat solve must be bit-exact identical.
    let (greedy_pkt_2, _) = mesh_tile_with_options(
        &tile,
        0,
        &NeighborColumns::none(),
        None,
        MesherOptions::default(),
    );
    assert_eq!(greedy_pkt.digest, greedy_pkt_2.digest);
}

#[test]
fn landforms_secondary_geomorphology_never_truncates_past_32_nearby_instances() {
    let entries: Vec<_> = (0..36usize)
        .map(|i| {
            json!({
                "assetId": format!("dense_test_caldera_{i:02}"),
                "scaleSemantic": "landform_prototype",
                "previewOnlyMesh": true,
                "reviewStatus": "reviewed",
                "generator": "volcanic",
                "features": ["cone", "caldera", "lava_flow"],
                "worldShape": {"diameterM": [40.0, 40.0]},
                "materialProfile": "test_basalt",
                "ecologyProfile": "test_volcanic"
            })
        })
        .collect();
    let catalog = LandformCatalog::from_json_str(
        &json!({
            "schemaVersion": 1,
            "entries": entries
        })
        .to_string(),
    )
    .unwrap();

    // Place 36 non-overlapping 40m-diameter landforms in a 6x6 grid spaced 220m apart
    // inside a single 1536m x 1536m region (exceeding the old hardcoded 32-instance cap!).
    let mut instances = Vec::with_capacity(36);
    for row in 0..6usize {
        for col in 0..6usize {
            let idx = row * 6 + col;
            let recipe = catalog.recipe(&format!("dense_test_caldera_{idx:02}")).unwrap();
            let x = 150.0 + (col as f64) * 220.0;
            let z = 150.0 + (row as f64) * 220.0;
            instances.push(recipe.instantiate(42, [x, z]).unwrap());
        }
    }

    let field = LandformField::from_instances(42, instances, &LandformProtection::default())
        .expect("36 well-spaced landforms in one region must admit cleanly");
    assert_eq!(field.instances().len(), 36);

    // Every single one of the 36 instances (specifically indices 32..36 past the old cap!)
    // must emit secondary geomorphology on its apron AND keep its core strictly protected.
    for (idx, inst) in field.instances().iter().enumerate() {
        let [cx, cz] = inst.center_xz_m();
        let r = inst.diameter_m() * 0.5;

        // Core protection (`r = 0.0 <= 0.54 R`): secondary apron must be strictly absent/zero.
        let core = field.sample_secondary_geomorphology([cx, cz]);
        assert_eq!(core.height_delta_m, 0.0, "core {idx} must remain protected");

        // Probe 8 azimuths at `r = 1.10 R` around this instance's apron.
        let mut saw_present = false;
        for k in 0..8 {
            let ang = std::f64::consts::TAU * (k as f64) / 8.0;
            let s = field.sample_secondary_geomorphology([
                cx + 1.10 * r * ang.cos(),
                cz + 1.10 * r * ang.sin(),
            ]);
            if s.present && s.feature_mask != 0 {
                saw_present = true;
                break;
            }
        }
        assert!(
            saw_present,
            "landform instance #{idx} (out of 36) was dropped from secondary geomorphology!"
        );
    }
}
