//! WP-060-E (`共用数据契约`) verification suite for v0.6.0 `CompositionSpec` and the
//! `columns.rs` `speciesPool` / density preservation fix on real `capital_relief_v05.json`.

use serde_json::Value;

use seed_core::relief::columns::parse_relief_site_plan_v05;
use seed_core::relief::{
    AssetCategory, CompositionSpec, ReliefError, ReliefSitePlan, V06_BASE_GENERATOR_VERSION,
    V06_COMPOSITION_SCHEMA_VERSION, V06_CROWN_HEIGHT_MAX_M, V06_CROWN_HEIGHT_MIN_M,
    V06_GENERATOR_VERSION, V06_HYBRID_STYLE_ID, V06_MAX_BLANK_WALL_RUN_M,
};

const REAL_V05_RELIEF_JSON: &str = include_str!("../../../godot/data/capital_relief_v05.json");
const REAL_V06_COMPOSITION_JSON: &str =
    include_str!("../../../godot/data/capital_composition_v06.json");

// ---------------------------------------------------------------------------
// 1. Real `capital_relief_v05.json` Species-Pool & Density Preservation
// ---------------------------------------------------------------------------

#[test]
fn parse_relief_site_plan_v05_preserves_100_percent_of_species_pool_and_densities() {
    let raw: Value =
        serde_json::from_str(REAL_V05_RELIEF_JSON).expect("raw v0.5 relief JSON valid");
    let raw_zones = raw["habitatZones"]
        .as_array()
        .expect("capital_relief_v05.json must have habitatZones array");
    assert_eq!(raw_zones.len(), 6, "expected 6 authored pilot habitatZones");

    let plan = parse_relief_site_plan_v05(REAL_V05_RELIEF_JSON)
        .expect("parse_relief_site_plan_v05 must succeed on real capital_relief_v05.json");
    assert_eq!(plan.habitat_zones.len(), raw_zones.len());

    let mut total_canopy = 0_usize;
    let mut total_shrubs = 0_usize;
    let mut total_groundcover = 0_usize;

    for (raw_z, parsed_z) in raw_zones.iter().zip(plan.habitat_zones.iter()) {
        let zid = raw_z["id"].as_str().unwrap();
        assert_eq!(parsed_z.id, zid);
        assert_eq!(parsed_z.biome, raw_z["biome"].as_str().unwrap());

        let expected_canopy: Vec<String> = raw_z["speciesPool"]["canopyTrees"]
            .as_array()
            .unwrap()
            .iter()
            .map(|v| v.as_str().unwrap().to_string())
            .collect();
        let expected_shrubs: Vec<String> = raw_z["speciesPool"]["shrubs"]
            .as_array()
            .unwrap()
            .iter()
            .map(|v| v.as_str().unwrap().to_string())
            .collect();
        let expected_groundcover: Vec<String> = raw_z["speciesPool"]["groundcover"]
            .as_array()
            .unwrap()
            .iter()
            .map(|v| v.as_str().unwrap().to_string())
            .collect();

        assert_eq!(
            parsed_z.species_pool, expected_canopy,
            "habitatZone '{zid}' dropped canopyTrees from speciesPool"
        );
        assert_eq!(
            parsed_z.understory_pool, expected_shrubs,
            "habitatZone '{zid}' dropped shrubs from speciesPool"
        );
        assert_eq!(
            parsed_z.groundcover_pool, expected_groundcover,
            "habitatZone '{zid}' dropped groundcover from speciesPool"
        );
        assert!(
            parsed_z.effective_dominant_species() == expected_canopy.first().map(String::as_str),
            "habitatZone '{zid}' effective dominant species should resolve cleanly"
        );

        total_canopy += parsed_z.species_pool.len();
        total_shrubs += parsed_z.understory_pool.len();
        total_groundcover += parsed_z.groundcover_pool.len();

        // Layer densities preserved losslessly.
        assert_eq!(
            parsed_z.layer_densities.tree_density_per_ha,
            raw_z["treeDensityPerHa"].as_f64().map(|v| v as f32),
            "habitatZone '{zid}' treeDensityPerHa mismatch"
        );
        assert_eq!(
            parsed_z.layer_densities.sapling_density_per_ha,
            raw_z["saplingDensityPerHa"].as_f64().map(|v| v as f32),
            "habitatZone '{zid}' saplingDensityPerHa mismatch"
        );
        assert_eq!(
            parsed_z.layer_densities.shrub_density_per_m2,
            raw_z["shrubDensityPerM2"].as_f64().map(|v| v as f32),
            "habitatZone '{zid}' shrubDensityPerM2 mismatch"
        );
        assert_eq!(
            parsed_z.layer_densities.grass_density_per_m2,
            raw_z["grassDensityPerM2"].as_f64().map(|v| v as f32),
            "habitatZone '{zid}' grassDensityPerM2 mismatch"
        );

        // Exclusions and canopy height ceiling preserved losslessly.
        let expected_pv_excl: Vec<String> = raw_z["excludeProtectedVolumeIds"]
            .as_array()
            .unwrap()
            .iter()
            .map(|v| v.as_str().unwrap().to_string())
            .collect();
        let expected_corr_excl: Vec<String> = raw_z["excludeCorridorIds"]
            .as_array()
            .unwrap()
            .iter()
            .map(|v| v.as_str().unwrap().to_string())
            .collect();
        assert_eq!(parsed_z.exclude_protected_volume_ids, expected_pv_excl);
        assert_eq!(parsed_z.exclude_corridor_ids, expected_corr_excl);
        assert_eq!(
            parsed_z.max_canopy_elevation_y_m,
            raw_z["maxCanopyElevationYM"].as_f64()
        );
    }

    assert!(total_canopy >= 20, "expected >= 20 preserved canopy tree entries, got {total_canopy}");
    assert!(total_shrubs >= 12, "expected >= 12 preserved shrub entries, got {total_shrubs}");
    assert!(
        total_groundcover >= 12,
        "expected >= 12 preserved groundcover entries, got {total_groundcover}"
    );

    // Canonical ReliefSitePlan JSON round-trip preserves 100% of extended HabitatZoneSpec fields.
    let encoded = plan.to_json_string().expect("serialize extended v0.5 plan");
    let decoded = ReliefSitePlan::from_json_str(&encoded).expect("roundtrip extended v0.5 plan");
    assert_eq!(plan, decoded);
    assert_eq!(plan.canonical_digest(), decoded.canonical_digest());
}

#[test]
fn habitat_zone_extended_fields_and_legacy_v05_backward_compatibility() {
    // 1. Minimal legacy v0.5 JSON with zero new habitat fields remains 100% backward-compatible.
    let legacy_json = r#"{
      "schemaVersion": 2,
      "generatorVersion": 5,
      "coordinateSpace": "godot_world_m",
      "basePlan": "res://data/capital_site_plan.json",
      "regionId": "legacy_v05_compat",
      "boundsXZ": [-100, -100, 100, 100],
      "habitatZones": [
        {
          "id": "old_zone",
          "polygonXZ": [[-50, -50], [50, -50], [50, 50], [-50, 50]],
          "biome": "pine_highland",
          "canopyTarget01": 0.70,
          "densityScale": 1.0,
          "excludeTrees": false
        }
      ]
    }"#;
    let legacy_plan = parse_relief_site_plan_v05(legacy_json)
        .expect("minimal legacy v0.5 JSON must remain readable");
    let old_z = &legacy_plan.habitat_zones[0];
    assert!(old_z.species_pool.is_empty());
    assert!(old_z.understory_pool.is_empty());
    assert!(old_z.groundcover_pool.is_empty());
    assert!(old_z.boulder_pool.is_empty());
    assert_eq!(old_z.dominant_species, None);
    assert!((old_z.dominant_share_01 - 0.75).abs() < 1e-6);
    assert!((old_z.flower_cap_pct - 3.0).abs() < 1e-6);
    assert_eq!(old_z.season_id, None);

    // 2. Full extended habitat zone with flat pools, dominantRatio, flowerCapPct, seasonId, layerDensities.
    let extended_json = r#"{
      "schemaVersion": 2,
      "generatorVersion": 5,
      "coordinateSpace": "godot_world_m",
      "basePlan": "res://data/capital_site_plan.json",
      "regionId": "extended_v05_habitat",
      "boundsXZ": [-200, -200, 200, 200],
      "habitatZones": [
        {
          "id": "rich_bluff_zone",
          "polygonXZ": [[-80, -80], [80, -80], [80, 80], [-80, 80]],
          "biome": "coastal_bluff_pine",
          "canopyCoverageTarget": 0.74,
          "densityScale": 1.1,
          "excludeTrees": false,
          "speciesPool": ["c10_alp_cliff_welcome_pine", "c10_alp_twin_trunk_black_pine"],
          "understoryPool": ["c10_bir_hazelnut_broadleaf_shrub"],
          "groundcoverPool": ["c10_bir_broadleaf_wood_fern_clump"],
          "boulderPool": ["c10_alp_red_moss_boulder_pile"],
          "dominantSpecies": "c10_alp_cliff_welcome_pine",
          "dominantRatio": 0.80,
          "flowerCapPct": 2.25,
          "seasonId": "evergreen_montane",
          "layerDensities": {
            "treeDensityPerHa": 320.0,
            "saplingDensityPerHa": 130.0,
            "shrubDensityPerM2": 0.15,
            "grassDensityPerM2": 2.4,
            "boulderDensityPerHa": 45.0,
            "wildflowerDensityPerM2": 0.05
          }
        }
      ]
    }"#;
    let ext_plan = parse_relief_site_plan_v05(extended_json)
        .expect("extended v0.5 habitat JSON must parse losslessly");
    let z = &ext_plan.habitat_zones[0];
    assert_eq!(z.species_pool.len(), 2);
    assert_eq!(z.understory_pool, vec!["c10_bir_hazelnut_broadleaf_shrub"]);
    assert_eq!(z.groundcover_pool, vec!["c10_bir_broadleaf_wood_fern_clump"]);
    assert_eq!(z.boulder_pool, vec!["c10_alp_red_moss_boulder_pile"]);
    assert_eq!(
        z.dominant_species.as_deref(),
        Some("c10_alp_cliff_welcome_pine")
    );
    assert!((z.dominant_share_01 - 0.80).abs() < 1e-6);
    assert!((z.flower_cap_pct - 2.25).abs() < 1e-6);
    assert_eq!(z.season_id.as_deref(), Some("evergreen_montane"));
    assert_eq!(z.layer_densities.tree_density_per_ha, Some(320.0));
    assert_eq!(z.layer_densities.sapling_density_per_ha, Some(130.0));
    assert_eq!(z.layer_densities.shrub_density_per_m2, Some(0.15));
    assert_eq!(z.layer_densities.grass_density_per_m2, Some(2.4));
    assert_eq!(z.layer_densities.boulder_density_per_ha, Some(45.0));
    assert_eq!(z.layer_densities.wildflower_density_per_m2, Some(0.05));
    assert_eq!(z.total_authored_species(), 5);
}

// ---------------------------------------------------------------------------
// 2. Real `godot/data/capital_composition_v06.json` Validation & Determinism
// ---------------------------------------------------------------------------

#[test]
fn real_capital_composition_v06_parses_validates_and_has_deterministic_digest() {
    let spec = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON)
        .expect("real godot/data/capital_composition_v06.json must parse and validate cleanly");

    assert_eq!(spec.schema_version, V06_COMPOSITION_SCHEMA_VERSION);
    assert_eq!(spec.generator_version, V06_GENERATOR_VERSION);
    assert_eq!(spec.base_generator_version, V06_BASE_GENERATOR_VERSION);
    assert_eq!(spec.coordinate_space, "godot_world_m");

    // Cross-plan validation against real v0.5 relief plan succeeds.
    let v05_plan = parse_relief_site_plan_v05(REAL_V05_RELIEF_JSON).unwrap();
    spec.validate_against_v05_plan(&v05_plan)
        .expect("v0.6 composition spec must match v0.5 relief plan coordinate space and base version");

    // Structural pilot coverage requirements:
    // 20+ urban blocks, 4 monumental arcades, hybrid Citadel preserving L17/L18/L20, real rock/habitat/waterfront.
    assert!(
        spec.urban_blocks.len() >= 20,
        "expected >= 20 urban blocks in H3->Acropolis corridor, got {}",
        spec.urban_blocks.len()
    );
    assert_eq!(
        spec.arcade_walls.len(),
        4,
        "expected 4 monumental arcade walls in starter spec"
    );
    assert!(
        spec.rock_formations.len() >= 3,
        "expected >= 3 geological rock formations"
    );
    assert!(
        spec.habitat_communities.len() >= 6,
        "expected >= 6 ecological habitat communities"
    );
    assert!(
        !spec.waterfronts.is_empty(),
        "expected waterfront domain spec"
    );

    // Every monumental arcade obeys maxBlankRunM <= 18.0 m.
    for wall in &spec.arcade_walls {
        assert!(wall.max_blank_run_m <= V06_MAX_BLANK_WALL_RUN_M);
        assert!((6.0..=12.0).contains(&wall.arch_span_m));
        assert!((0.8..=1.2).contains(&wall.recess_depth_m));
    }

    // Citadel cluster enforces aldermere_nest_hybrid + 240..260 m crown + locked L17/L18/L20.
    let citadel = &spec.citadel_clusters[0];
    assert_eq!(citadel.style, V06_HYBRID_STYLE_ID);
    assert!(
        (V06_CROWN_HEIGHT_MIN_M..=V06_CROWN_HEIGHT_MAX_M).contains(&citadel.crown_height_target_m)
    );
    for lm_id in ["L17", "L18", "L20"] {
        let lm = citadel
            .locked_landmarks
            .iter()
            .find(|l| l.landmark_id == lm_id)
            .unwrap_or_else(|| panic!("missing locked landmark {lm_id}"));
        assert!(lm.locked_identity);
    }

    // Real catalog boulder bounds fix the 9m boulder / 0.90m hardcoded radius bug.
    let basalt = spec
        .envelope_for("c8_lnd_basalt_pillar_cluster")
        .expect("basalt cluster envelope present");
    assert_eq!(basalt.category, AssetCategory::LandmarkRock);
    assert!(basalt.real_bounds_m[0] > 6.0);
    assert!(basalt.footprint_radius_m > 4.0);
    assert!(!basalt.allow_street_scatter);

    let hollow = spec
        .envelope_for("c8_lnd_boulder_windbreak_hollow")
        .expect("windbreak hollow envelope present");
    assert_eq!(hollow.category, AssetCategory::Outcrop);
    assert!(hollow.real_bounds_m[0] > 5.0);
    assert!(!hollow.allow_street_scatter);

    let small_moss = spec
        .envelope_for("c10_alp_red_moss_boulder_pile")
        .expect("small red moss boulder envelope present");
    assert_eq!(small_moss.category, AssetCategory::Boulder);
    assert!(small_moss.real_bounds_m[0] < 1.0);
    assert!(basalt.min_center_distance_m(1.0, small_moss, 1.0, 0.5) > 6.0);

    // Rock formation bedding normal is unit length.
    for rf in &spec.rock_formations {
        let n = rf.bedding_normal();
        let len = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
        assert!((len - 1.0).abs() < 1e-9, "bedding_normal must be unit vector");
    }

    // Deterministic SHA-256 digest & order-invariance across collection permutations.
    let digest_a = spec.canonical_digest();
    let digest_hex_a = spec.canonical_digest_hex();
    assert_eq!(digest_hex_a.len(), 64);

    let encoded = spec.to_json_string().expect("serialize CompositionSpec");
    let decoded = CompositionSpec::from_json_str(&encoded).expect("roundtrip CompositionSpec");
    assert_eq!(spec, decoded);
    assert_eq!(digest_a, decoded.canonical_digest());

    let mut permuted = spec.clone();
    permuted.urban_blocks.reverse();
    permuted.arcade_walls.reverse();
    permuted.asset_envelopes.reverse();
    permuted.habitat_communities.reverse();
    permuted.districts.reverse();
    assert_eq!(
        digest_a,
        permuted.canonical_digest(),
        "canonical_digest must be invariant to collection ordering"
    );

    let mut mutated = spec.clone();
    mutated.citadel_clusters[0].crown_height_target_m = 250.0;
    assert_ne!(
        digest_a,
        mutated.canonical_digest(),
        "mutating composition spec must change SHA-256 digest"
    );
}

// ---------------------------------------------------------------------------
// 3. Strict Negative Tests: Zero Silent Drops & Reject Invalid Specs
// ---------------------------------------------------------------------------

#[test]
fn rejects_unknown_and_missing_v06_fields_with_zero_silent_drops() {
    // 1. Unknown/misspelled top-level field MUST be rejected (deny_unknown_fields).
    let mut obj: Value = serde_json::from_str(REAL_V06_COMPOSITION_JSON).unwrap();
    obj.as_object_mut()
        .unwrap()
        .insert("misspelledV6Field".to_string(), Value::Bool(true));
    let err = CompositionSpec::from_json_str(&obj.to_string())
        .expect_err("unknown top-level v0.6 field must be strictly rejected");
    assert!(matches!(err, ReliefError::JsonError { .. }));

    // 2. Unknown/misspelled nested field inside habitatCommunities MUST be rejected.
    let mut obj_nested: Value = serde_json::from_str(REAL_V06_COMPOSITION_JSON).unwrap();
    obj_nested["habitatCommunities"][0]
        .as_object_mut()
        .unwrap()
        .insert("dominantSpecie".to_string(), Value::String("typo".to_string()));
    let err_nested = CompositionSpec::from_json_str(&obj_nested.to_string())
        .expect_err("unknown nested v0.6 field must be strictly rejected");
    assert!(matches!(err_nested, ReliefError::JsonError { .. }));

    // 3. Missing required v0.6 top-level section MUST be rejected (no silent default empty vec).
    for required_key in [
        "assetEnvelopes",
        "urbanBlocks",
        "arcadeWalls",
        "citadelClusters",
        "rockFormations",
        "habitatCommunities",
        "waterfronts",
    ] {
        let mut missing: Value = serde_json::from_str(REAL_V06_COMPOSITION_JSON).unwrap();
        missing.as_object_mut().unwrap().remove(required_key);
        let err_missing = CompositionSpec::from_json_str(&missing.to_string())
            .expect_err("removing required v0.6 field must fail deserialization");
        assert!(
            matches!(err_missing, ReliefError::JsonError { .. }),
            "removing required v0.6 field '{required_key}' must fail deserialization"
        );
    }
}

#[test]
fn rejects_bad_asset_refs_oversized_blank_walls_bad_dominant_share_and_geometry_violations() {
    let base = CompositionSpec::from_json_str(REAL_V06_COMPOSITION_JSON).unwrap();

    // 1. Unknown asset reference in urbanBlocks.allowedAssetIds -> REJECTED.
    let mut bad_asset = base.clone();
    bad_asset.urban_blocks[0]
        .allowed_asset_ids
        .push("nonexistent_catalog_house_xyz".to_string());
    assert!(bad_asset.validate().is_err());

    // 2. Empty asset reference in habitatCommunities.dominantSpecies -> REJECTED.
    let mut empty_asset = base.clone();
    empty_asset.habitat_communities[0].dominant_species = "   ".to_string();
    assert!(empty_asset.validate().is_err());

    // 3. Oversized blank wall run (> 18.0 m) -> REJECTED.
    let mut bad_wall = base.clone();
    bad_wall.arcade_walls[0].max_blank_run_m = 22.0;
    assert!(bad_wall.validate().is_err());

    // 4. Out-of-range arch span (< 6.0 m) and shallow recess (< 0.8 m) -> REJECTED.
    let mut bad_arch_span = base.clone();
    bad_arch_span.arcade_walls[0].arch_span_m = 4.5;
    assert!(bad_arch_span.validate().is_err());

    let mut bad_recess = base.clone();
    bad_recess.arcade_walls[0].recess_depth_m = 0.35;
    assert!(bad_recess.validate().is_err());

    // 5. Dominant species share outside 70%-85% -> REJECTED.
    let mut low_dom = base.clone();
    low_dom.habitat_communities[0].dominant_share_01 = 0.50;
    assert!(low_dom.validate().is_err());

    let mut high_dom = base.clone();
    high_dom.habitat_communities[0].dominant_share_01 = 0.94;
    assert!(high_dom.validate().is_err());

    // 6. Wildflower cover > 3% outside garden (isGarden = false) -> REJECTED.
    let mut too_many_flowers = base.clone();
    too_many_flowers.habitat_communities[0].is_garden = false;
    too_many_flowers.habitat_communities[0].flower_cap_pct = 8.5;
    assert!(too_many_flowers.validate().is_err());

    // 7. Under-reported boulder radius (0.90 m on a 6.27 m basalt pillar) -> REJECTED.
    let mut lied_radius = base.clone();
    let basalt = lied_radius
        .asset_envelopes
        .iter_mut()
        .find(|e| e.asset_id == "c8_lnd_basalt_pillar_cluster")
        .unwrap();
    basalt.footprint_radius_m = 0.90;
    assert!(lied_radius.validate().is_err());

    // 8. Allowing > 3m outcrop into ordinary street-edge scatter -> REJECTED.
    let mut outcrop_on_street = base.clone();
    let hollow = outcrop_on_street
        .asset_envelopes
        .iter_mut()
        .find(|e| e.asset_id == "c8_lnd_boulder_windbreak_hollow")
        .unwrap();
    hollow.allow_street_scatter = true;
    assert!(outcrop_on_street.validate().is_err());

    // 9. Self-intersecting bowtie polygon on an urban block -> REJECTED.
    let mut bowtie = base.clone();
    bowtie.urban_blocks[0].polygon_xz = vec![
        [0.0, 0.0],
        [40.0, 40.0],
        [40.0, 0.0],
        [0.0, 40.0],
    ];
    assert!(matches!(
        bowtie.validate(),
        Err(ReliefError::InvalidPolygon { .. })
    ));

    // 10. Rowhouse block with non-zero sideGapM or frontageCoverageTarget < 0.72 -> REJECTED.
    let mut bad_rowhouse = base.clone();
    let row_blk = bad_rowhouse
        .urban_blocks
        .iter_mut()
        .find(|b| b.is_rowhouse_block)
        .unwrap();
    row_blk.side_gap_m = 1.5;
    assert!(bad_rowhouse.validate().is_err());

    let mut sparse_frontage = base.clone();
    sparse_frontage.urban_blocks[0].frontage_coverage_target = 0.45;
    assert!(sparse_frontage.validate().is_err());

    // 11. Citadel missing locked L18 landmark OR crown height below 240 m -> REJECTED.
    let mut missing_l18 = base.clone();
    missing_l18.citadel_clusters[0]
        .locked_landmarks
        .retain(|l| l.landmark_id != "L18");
    assert!(missing_l18.validate().is_err());

    let mut low_crown = base.clone();
    low_crown.citadel_clusters[0].crown_height_target_m = 180.0;
    assert!(low_crown.validate().is_err());

    // 12. Flat constant-depth waterfront plane -> REJECTED.
    let mut flat_water = base.clone();
    for sample in &mut flat_water.waterfronts[0].depth_profile {
        sample.seabed_y_m = -2.0;
    }
    assert!(flat_water.validate().is_err());

    // 13. Rock formation cliff massing scale outside 3..=12 m -> REJECTED.
    let mut bad_rock = base.clone();
    bad_rock.rock_formations[0].cliff_massing_scale_m = [1.0, 2.0];
    assert!(bad_rock.validate().is_err());
}
