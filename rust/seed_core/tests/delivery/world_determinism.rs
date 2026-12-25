//! Pillar 1: World Determinism & 315 km^2 Partition Scan.
//!
//! Verifies:
//! - All 7 landform families instantiated across 32 distinct seeds each (224 instances):
//!   determinism, seed variation, world-scale diameter bounds, and non-trivial terrain relief.
//! - 5 fixed capitals + 9 anchored towns + procedural tiers across the 21 km x 15 km (315 km^2)
//!   atlas: single connected land-only transport graph, full mutual capital/town trade connectivity,
//!   quality-tier invariance, and exact 1 km x 1 km 315-tile partition ownership/corridor sum.
//! - Cross-border height, multi-noise terrain, and ecology-band chunk edge continuity across the
//!   315 km^2 world.
//! - Zero static macro diorama leaks in both landform routing and ecology catalog admission.

use std::collections::{BTreeMap, BTreeSet};

use seed_core::ecology_bands::{
    admit_catalog_row, catalog_class, plan_chunk, AtlasEcologySource, EcologyBandId,
    EcologyCatalogClass, EcologyCatalogRow, EcologyLayer, EcologyPlacementSlot, EcologyRejection,
    EcologySizeClass, GroundingMode, ECOLOGY_CHUNK_M,
};
use seed_core::settlements::{
    capital_blueprints, town_blueprints, QualityTier, RegionRect, SettlementTier, SettlementWorld,
};
use seed_core::world_gen::landforms::{LandformCatalog, LandformError, LandformGenerator};
use seed_core::world_gen::{atlas, MultiBiomeId, WorldGen};

const SEEDS_PER_FAMILY: usize = 32;

const REPRESENTATIVE_FAMILIES: &[(LandformGenerator, &str, [f64; 2])] = &[
    (
        LandformGenerator::Impact,
        "c1_biome_astral_meteor_fulgurite_crater",
        [2200.0, -3700.0],
    ),
    (
        LandformGenerator::Volcanic,
        "c2_sea_island_spice_caldera_lagoon",
        [-4100.0, -2800.0],
    ),
    (
        LandformGenerator::Erosion,
        "c10_dsv_redrock_slot_skyline",
        [4800.0, -1200.0],
    ),
    (
        LandformGenerator::Karst,
        "c1_sub_s1_sunlit_sinkhole_meadow",
        [-1900.0, 2600.0],
    ),
    (
        LandformGenerator::Glacial,
        "c1_biome_ironthorn_serrated_glacier_spire",
        [1500.0, -5200.0],
    ),
    (
        LandformGenerator::Coastal,
        "c2_sea_island_whitegull_freshwater_cove",
        [-6200.0, 3900.0],
    ),
    (
        LandformGenerator::Hydrothermal,
        "c1_biome_mistfen_peat_spring_terraces",
        [3400.0, 3100.0],
    ),
];

fn sample_landform_signature(instance: &seed_core::world_gen::landforms::LandformInstance) -> Vec<[i64; 3]> {
    let [cx, cz] = instance.center_xz_m();
    let half = instance.diameter_m() * 0.5;
    let quantize = |m: f64| (m * 10_000.0).round() as i64;
    let mut sig = Vec::with_capacity(121);
    for gz in -5..=5 {
        for gx in -5..=5 {
            let x = cx + half * (f64::from(gx) * 0.16);
            let z = cz + half * (f64::from(gz) * 0.16);
            let entry = instance.sample([x, z]).map_or([0; 3], |pt| {
                let cav = pt.cavity.map_or([0; 2], |c| {
                    [quantize(c.ceiling_depth_m), quantize(c.floor_depth_m)]
                });
                [quantize(pt.height_delta_m), cav[0], cav[1]]
            });
            sig.push(entry);
        }
    }
    sig
}

#[test]
fn pillar1_seven_landform_families_across_32_seeds_are_deterministic_and_varied() {
    let catalog = LandformCatalog::repository().expect("repository landform catalog");
    let catalog_families: BTreeSet<LandformGenerator> =
        catalog.recipes().map(|r| r.generator()).collect();
    assert_eq!(
        catalog_families.len(),
        7,
        "repository catalog must cover all 7 landform families"
    );

    let mut total_instances = 0usize;
    for &(family, asset_id, center) in REPRESENTATIVE_FAMILIES {
        let recipe = catalog
            .recipe(asset_id)
            .unwrap_or_else(|e| panic!("missing recipe {asset_id}: {e:?}"));
        assert_eq!(recipe.generator(), family);
        let [min_m, max_m] = recipe.diameter_m();

        let mut distinct_signatures = BTreeSet::new();
        let mut distinct_yaws = BTreeSet::new();
        for idx in 0..SEEDS_PER_FAMILY {
            let seed = 0xD311_0000_0000_u64 + ((family as u64 + 1) << 16) + (idx as u64) * 977 + 13;
            let inst_a = recipe
                .instantiate(seed, center)
                .unwrap_or_else(|e| panic!("instantiate {asset_id} seed={seed}: {e:?}"));
            let inst_b = recipe
                .instantiate(seed, center)
                .unwrap_or_else(|e| panic!("re-instantiate {asset_id} seed={seed}: {e:?}"));

            assert_eq!(inst_a.diameter_m(), inst_b.diameter_m());
            assert_eq!(inst_a.yaw_rad(), inst_b.yaw_rad());
            assert_eq!(inst_a.center_xz_m(), inst_b.center_xz_m());
            assert!(
                (min_m..=max_m).contains(&inst_a.diameter_m()),
                "{asset_id} diameter {} outside [{min_m}, {max_m}]",
                inst_a.diameter_m()
            );
            assert!(inst_a.diameter_m() >= 30.0 && inst_a.diameter_m() <= 1500.0);
            assert!(inst_a.sample([f64::NAN, 0.0]).is_none());

            let sig_a = sample_landform_signature(&inst_a);
            let sig_b = sample_landform_signature(&inst_b);
            assert_eq!(sig_a, sig_b, "{asset_id} seed={seed} not deterministic");
            assert!(
                sig_a.iter().any(|&v| v != [0; 3]),
                "{asset_id} seed={seed} produced flat/empty relief"
            );

            distinct_signatures.insert(sig_a);
            distinct_yaws.insert((inst_a.yaw_rad() * 1_000_000.0).round() as i64);
            total_instances += 1;
        }

        assert!(
            distinct_signatures.len() >= SEEDS_PER_FAMILY - 2,
            "{family:?} produced insufficient relief variation across 32 seeds: {}",
            distinct_signatures.len()
        );
        assert!(
            distinct_yaws.len() >= SEEDS_PER_FAMILY - 1,
            "{family:?} yaw should vary across 32 seeds"
        );
    }

    assert_eq!(total_instances, 7 * 32);
}

#[test]
fn pillar1_315km2_settlement_partition_scan_and_capital_town_reachability() {
    let chart = atlas::atlas();
    let full = RegionRect::from_bounds(chart.bounds);
    let expected_capitals: Vec<&str> = capital_blueprints().iter().map(|b| b.site_id).collect();
    let expected_towns: Vec<&str> = town_blueprints().iter().map(|b| b.site_id).collect();
    assert_eq!(expected_capitals.len(), 5);
    assert_eq!(expected_towns.len(), 9);

    let test_seeds = [2026_1224_u64, 1337, 0xC1AD_E404];
    let mut digests = BTreeSet::new();

    for &seed in &test_seeds {
        let world = SettlementWorld::resolve(seed, QualityTier::Medium);
        assert!((world.area_km2 - 315.0).abs() < 1e-9);
        assert_eq!(world.settlements_of_tier(SettlementTier::Capital).count(), 5);
        assert_eq!(world.settlements_of_tier(SettlementTier::Town).count(), 9);
        assert!(world.settlements_of_tier(SettlementTier::Village).count() >= 5);
        assert!(world.settlements_of_tier(SettlementTier::PostStation).count() >= 1);
        assert!(world.settlements_of_tier(SettlementTier::Camp).count() >= 10);

        // Quality-tier invariance: authoritative geography and transport never drift by graphics tier.
        for tier in [QualityTier::Low, QualityTier::Ultra] {
            let other = SettlementWorld::resolve(seed, tier);
            assert_eq!(other.authoritative_digest(), world.authoritative_digest());
            assert_eq!(other.settlements, world.settlements);
            assert_eq!(other.network, world.network);
        }
        digests.insert(world.authoritative_digest());

        // Single connected land-only transport component across every capital, town, and procedural site.
        let reach = world.verify_reachability();
        assert!(reach.ok, "seed {seed} reachability failed: {reach:?}");
        assert_eq!(reach.components, 1);
        assert_eq!(reach.settlement_count, world.settlements.len());
        assert!(world.network.corridors.iter().all(|c| c.open_water_samples == 0));

        // Verify all 5 capitals + 9 towns are present and mutually trade-connected.
        let fixed_ids: Vec<&str> = expected_capitals
            .iter()
            .chain(expected_towns.iter())
            .copied()
            .collect();
        for &a in &fixed_ids {
            assert!(world.settlement(a).is_some(), "missing fixed settlement {a}");
            for &b in &fixed_ids {
                if a != b {
                    assert!(
                        world.trade_connected(a, b),
                        "seed {seed}: {a} must be trade-connected to {b}"
                    );
                }
            }
        }

        // Full 315 km^2 (21 x 15 tiles of 1 km x 1 km) partition scan.
        let mut tile_count = 0usize;
        let mut ownership = vec![0u32; world.settlements.len()];
        let mut clipped_corridor_m = 0.0f64;
        for tz in 0..15 {
            for tx in 0..21 {
                let min_x = full.min_x + f64::from(tx) * 1_000.0;
                let min_z = full.min_z + f64::from(tz) * 1_000.0;
                let tile = RegionRect::new(min_x, min_z, min_x + 1_000.0, min_z + 1_000.0);
                tile_count += 1;
                for s in world.settlements_in_region(&tile) {
                    let idx = world
                        .settlements
                        .iter()
                        .position(|o| o.id == s.id)
                        .expect("settlement in world");
                    ownership[idx] += 1;
                }
                clipped_corridor_m += world
                    .corridors_in_region(&tile)
                    .iter()
                    .map(|piece| piece.length_m)
                    .sum::<f64>();
            }
        }
        assert_eq!(tile_count, 315);
        assert!(
            ownership.iter().all(|&count| count == 1),
            "seed {seed}: every settlement must belong to exactly one 1 km^2 partition tile"
        );
        assert!(
            (clipped_corridor_m - reach.total_length_m).abs() < 1e-6 * reach.total_length_m.max(1.0),
            "seed {seed}: clipped corridor length {clipped_corridor_m} != {}",
            reach.total_length_m
        );
    }

    assert_eq!(digests.len(), test_seeds.len());
}

#[test]
fn pillar1_cross_border_height_relief_continuity_and_zero_static_diorama_leaks() {
    let seed = 2026_1224_u64;
    let gen_a = WorldGen::new(seed, [0, 0], 64);
    let gen_b = WorldGen::new(seed, [0, 0], 64);
    let eps = 0.25_f64;

    // Sample continuous terrain elevation across major region/chunk borders spanning 315 km^2.
    let border_coords = [-8192.0, -4096.0, -1024.0, 0.0, 1024.0, 4096.0, 8192.0];
    let probe_offsets = [-5000.0, -1500.0, 0.0, 1500.0, 5000.0];
    for &bx in &border_coords {
        for &z in &probe_offsets {
            let h_left = gen_a.sample_continuous_height_m(bx - eps, z);
            let h_mid = gen_a.sample_continuous_height_m(bx, z);
            let h_right = gen_a.sample_continuous_height_m(bx + eps, z);
            assert!(h_left.is_finite() && h_mid.is_finite() && h_right.is_finite());
            assert_eq!(h_mid, gen_b.sample_continuous_height_m(bx, z));
            // Half-meter stride across a region seam cannot exhibit a cliff teleport discontinuity.
            assert!(
                (h_right - h_left).abs() < 3.5,
                "height discontinuity across x={bx}, z={z}: left={h_left}, right={h_right}"
            );
        }
    }
    for &bz in &[-6144.0, -2048.0, 0.0, 2048.0, 6144.0] {
        for &x in &probe_offsets {
            let h_north = gen_a.sample_continuous_height_m(x, bz - eps);
            let h_south = gen_a.sample_continuous_height_m(x, bz + eps);
            assert!(h_north.is_finite() && h_south.is_finite());
            assert!(
                (h_south - h_north).abs() < 3.5,
                "height discontinuity across z={bz}, x={x}: north={h_north}, south={h_south}"
            );
        }
    }

    // Verify ecology-band chunk edges match identically across shared borders over the 315 km^2 atlas.
    let eco_source = AtlasEcologySource::new(None);
    let chart = atlas::atlas();
    let sample_chunks: Vec<(i64, i64)> = chart
        .sites
        .iter()
        .take(8)
        .map(|s| {
            (
                (s.x / ECOLOGY_CHUNK_M).floor() as i64 + 2,
                (s.z / ECOLOGY_CHUNK_M).floor() as i64 + 2,
            )
        })
        .collect();
    for &(cx, cz) in &sample_chunks {
        let center = plan_chunk(&eco_source, seed, cx, cz);
        let east = plan_chunk(&eco_source, seed, cx + 1, cz);
        let south = plan_chunk(&eco_source, seed, cx, cz + 1);
        assert_eq!(
            center.edge_signature(1),
            east.edge_signature(0),
            "ecology east-west seam mismatch at ({cx},{cz})"
        );
        assert_eq!(
            center.edge_signature(3),
            south.edge_signature(2),
            "ecology north-south seam mismatch at ({cx},{cz})"
        );
    }

    // Zero static macro diorama leaks:
    // (a) LandformCatalog rejects non-macro/local-detail assets cleanly.
    let lf_catalog = LandformCatalog::repository().expect("landform catalog");
    assert!(matches!(
        lf_catalog.recipe("c10_alp_hotspring_steam_pool"),
        Err(LandformError::NonMacro(_))
    ));
    assert!(matches!(
        lf_catalog.recipe("lf_det_volcanic_basalt_column_cluster"),
        Err(LandformError::NonMacro(_) | LandformError::UnknownAsset(_))
    ));

    // (b) Every landform_prototype / macro_diorama row in world_asset_pool_v1.json is
    // unconditionally rejected by ecology admission across every layer and family.
    let pool_path = concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../../godot/data/world_asset_pool_v1.json"
    );
    let doc: serde_json::Value =
        serde_json::from_str(&std::fs::read_to_string(pool_path).expect("read world_asset_pool_v1"))
            .expect("parse world_asset_pool_v1");
    let strings = |val: &serde_json::Value| -> Vec<String> {
        val.as_array()
            .map(|a| a.iter().filter_map(|v| v.as_str().map(str::to_owned)).collect())
            .unwrap_or_default()
    };

    let probe_slot = |layer: EcologyLayer, role: &'static str, family: &'static str| EcologyPlacementSlot {
        layer,
        cell: [0, 0],
        role,
        habitat_role: "delivery_probe",
        band: EcologyBandId::OpenMeadow,
        biome: MultiBiomeId::WildflowerMeadow,
        catalog_biome: "volcanic_ash",
        detail_family: family,
        size_class: EcologySizeClass::Large,
        slope_range_deg: [0.0, 30.0],
        grounding_mode: GroundingMode::RootedUpright,
        scale_jitter: 1.0,
        yaw_seed: 0,
        yaw_quadrant: -1,
        clearance_radius_m: 1.0,
        x_m: 0.0,
        z_m: 0.0,
        ground_m: 0.0,
        y_m: -0.1,
        support_min_m: 0.0,
        embed_m: 0.1,
        slope_deg: 2.0,
        gradient: [0.0, 0.0],
        habitat_tags: 0,
        blend_alpha: 0.0,
        rank: 0,
    };

    let probes = [
        probe_slot(EcologyLayer::Canopy, "tree", ""),
        probe_slot(EcologyLayer::Lithic, "natural_landmark", "volcanic"),
        probe_slot(EcologyLayer::LocalDetail, "natural_landmark", "impact"),
        probe_slot(EcologyLayer::Understory, "vegetation_cluster", ""),
    ];

    let mut macro_diorama_rows = 0usize;
    let mut local_detail_admitted = BTreeMap::<String, usize>::new();
    for entry in doc["entries"].as_array().expect("entries array") {
        let world = &entry["world"];
        let bounds = entry["boundsM"].as_array().cloned().unwrap_or_default();
        let at = |k: usize| bounds.get(k).and_then(serde_json::Value::as_f64).unwrap_or(0.0);
        let row = EcologyCatalogRow {
            asset_id: entry["assetId"].as_str().unwrap_or_default().to_owned(),
            category: entry["category"].as_str().unwrap_or_default().to_owned(),
            scale_semantic: entry["scaleSemantic"].as_str().unwrap_or_default().to_owned(),
            world_bake_route: entry["worldBakeRoute"]
                .as_str()
                .unwrap_or("world_glb")
                .to_owned(),
            integration_mode: world["integration"]["mode"]
                .as_str()
                .unwrap_or_default()
                .to_owned(),
            role: world["role"].as_str().unwrap_or_default().to_owned(),
            biomes: strings(&world["biomes"]),
            zones: strings(&world["zones"]),
            tags: strings(&entry["tags"]),
            bounds_m: [at(0), at(1), at(2)],
            slope_max_deg: world["placement"]["slopeMaxDeg"].as_f64(),
        };

        let cls = catalog_class(&row);
        if cls == EcologyCatalogClass::MacroDiorama {
            macro_diorama_rows += 1;
            for p in &probes {
                assert_eq!(
                    admit_catalog_row(p, &row),
                    Err(EcologyRejection::MacroDioramaForbidden),
                    "macro diorama {} must never leak into ecology admission",
                    row.asset_id
                );
            }
        } else if cls == EcologyCatalogClass::LocalDetail {
            *local_detail_admitted.entry(row.category.clone()).or_default() += 1;
        }
    }

    assert_eq!(
        macro_diorama_rows, 90,
        "all 90 landform prototypes must be fenced as MacroDiorama"
    );
    assert!(
        local_detail_admitted.values().sum::<usize>() >= 41,
        "local landform detail kit must stay consumable"
    );
}
