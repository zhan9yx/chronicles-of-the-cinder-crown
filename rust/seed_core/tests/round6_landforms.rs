use std::collections::BTreeSet;
use std::path::Path;

use seed_core::relief::{fixtures::sample_hydromill_pilot_site_plan, ProtectedGeometry};
use seed_core::world_gen::landforms::{
    region_at, LandformCatalog, LandformError, LandformField, LandformGenerator, LandformHost,
    LandformInstance, LandformPlanner, LandformProtection, LandformSite, MIN_SPACING_M,
    REGION_PITCH_M,
};
use seed_core::world_gen::{atlas, RegionCoord};
use serde_json::{json, Value};

const CAPTURED_IMPACT: &str = "c1_biome_astral_meteor_fulgurite_crater";
const LOCAL_DRIFT: &str = "c10_alp_blue_ice_crevasse_drift";
const REAL_PROTOTYPES: &[(LandformGenerator, &str, LandformHost)] = &[
    (
        LandformGenerator::Impact,
        CAPTURED_IMPACT,
        LandformHost::Inland,
    ),
    (
        LandformGenerator::Volcanic,
        "c2_sea_island_spice_caldera_lagoon",
        LandformHost::Volcanic,
    ),
    (
        LandformGenerator::Erosion,
        "c10_dsv_redrock_slot_skyline",
        LandformHost::Inland,
    ),
    (
        LandformGenerator::Karst,
        "c1_sub_s1_sunlit_sinkhole_meadow",
        LandformHost::SolubleBedrock,
    ),
    (
        LandformGenerator::Glacial,
        "c1_biome_ironthorn_serrated_glacier_spire",
        LandformHost::Alpine,
    ),
    (
        LandformGenerator::Coastal,
        "c2_sea_island_whitegull_freshwater_cove",
        LandformHost::Coast,
    ),
    (
        LandformGenerator::Hydrothermal,
        "c1_biome_mistfen_peat_spring_terraces",
        LandformHost::Geothermal,
    ),
];
const FAMILIES: &[(&str, &[&str])] = &[
    ("impact", &["crater_floor", "raised_rim", "ejecta"]),
    ("volcanic", &["cone", "caldera", "lava_flow"]),
    ("erosion", &["canyon", "tributaries", "strata", "mesa"]),
    ("karst", &["sinkholes", "towers", "caves"]),
    ("glacial", &["trough", "cirque", "moraines"]),
    (
        "coastal",
        &["sea_cliffs", "headlands", "wave_cut_platform", "reef"],
    ),
    ("hydrothermal", &["terraces", "pools", "vents"]),
];

fn prototype(id: &str, generator: &str, features: &[&str], diameter: [f64; 2]) -> Value {
    json!({
        "assetId": id,
        "scaleSemantic": "landform_prototype",
        "previewOnlyMesh": true,
        "reviewStatus": "reviewed",
        "generator": generator,
        "features": features,
        "worldShape": {"diameterM": diameter},
        "materialProfile": "test_rock",
        "ecologyProfile": "test_habitat"
    })
}

fn catalog(entries: Vec<Value>) -> Result<LandformCatalog, LandformError> {
    LandformCatalog::from_json_str(&json!({ "schemaVersion": 1, "entries": entries }).to_string())
}

fn family_catalog(generator: &str, features: &[&str], diameter: f64) -> LandformCatalog {
    catalog(vec![prototype(
        "prototype",
        generator,
        features,
        [diameter; 2],
    )])
    .unwrap()
}

fn repository_catalog_path() -> std::path::PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../data/worldgen/landforms/catalog.v1.json")
}

fn local_point(instance: &LandformInstance, x: f64, z: f64) -> [f64; 2] {
    let [center_x, center_z] = instance.center_xz_m();
    let radius_m = instance.diameter_m() * 0.5;
    let (sin, cos) = instance.yaw_rad().sin_cos();
    [
        center_x + radius_m * (cos * x - sin * z),
        center_z + radius_m * (sin * x + cos * z),
    ]
}

/// Capture only the geometry, after removing world position, orientation, and nominal scale.
fn shape_signature(instance: &LandformInstance) -> Vec<[i64; 3]> {
    let radius_m = instance.diameter_m() * 0.5;
    let quantize = |meters: f64| (1.0e6 * meters / radius_m).round() as i64;
    let mut samples = Vec::new();
    for z in -21..=21 {
        for x in -21..=21 {
            let at = local_point(instance, f64::from(x) * 0.05, f64::from(z) * 0.05);
            let geometry = instance.sample(at).map_or([0; 3], |point| {
                let cave = point.cavity.map_or([0; 2], |cavity| {
                    [
                        quantize(cavity.ceiling_depth_m),
                        quantize(cavity.floor_depth_m),
                    ]
                });
                [quantize(point.height_delta_m), cave[0], cave[1]]
            });
            samples.push(geometry);
        }
    }
    samples
}

#[test]
fn repository_catalog_routes_real_asset_ids_at_world_scale() {
    let path = repository_catalog_path();
    let document: Value = serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
    let disk = LandformCatalog::load(path).unwrap();
    let embedded = LandformCatalog::repository().unwrap();
    let mut families = BTreeSet::new();
    let mut macro_count = 0;
    for entry in document["entries"].as_array().unwrap() {
        let asset_id = entry["assetId"].as_str().unwrap();
        if entry["scaleSemantic"] == "landform_prototype" {
            let recipe = disk.recipe(asset_id).unwrap();
            assert_eq!(recipe, embedded.recipe(asset_id).unwrap());
            let instance = recipe.instantiate(11, [2210.0, -3710.0]).unwrap();
            let [min_m, max_m] = recipe.diameter_m();
            assert!((min_m..=max_m).contains(&instance.diameter_m()));
            assert!(instance.diameter_m() >= 30.0 && instance.diameter_m() <= 1500.0);
            assert!(instance.sample([f64::NAN, 0.0]).is_none());
            assert!(
                shape_signature(&instance).iter().any(|&p| p != [0; 3]),
                "{asset_id}"
            );
            families.insert(recipe.generator());
            macro_count += 1;
        } else {
            assert!(matches!(
                disk.recipe(asset_id),
                Err(LandformError::NonMacro(_))
            ));
        }
    }
    assert_eq!(families.len(), 7);
    assert_eq!(macro_count, disk.recipes().count());
    let crater = disk.recipe(CAPTURED_IMPACT).unwrap();
    assert_eq!(crater.generator(), LandformGenerator::Impact);
    assert_eq!(crater.diameter_m(), [360.0, 920.0]);
    assert!(matches!(
        disk.recipe(LOCAL_DRIFT),
        Err(LandformError::NonMacro(_))
    ));
}

#[test]
fn every_generator_has_32_reproducible_and_distinct_seeded_geometries() {
    let document: Value =
        serde_json::from_str(&std::fs::read_to_string(repository_catalog_path()).unwrap()).unwrap();
    let rows = document["entries"].as_array().unwrap();
    let protection = LandformProtection::default();
    let region = RegionCoord::new(-1, -1);
    let mut shapes = BTreeSet::new();
    for &(generator, asset_id, host) in REAL_PROTOTYPES {
        let row = rows
            .iter()
            .find(|row| row["assetId"] == asset_id)
            .unwrap()
            .clone();
        let pending = row["reviewStatus"] == "pending_cloud_review";
        let catalogue = catalog(vec![row]).unwrap();
        let survey = |point| (region_at(point) == Some(region)).then_some(LandformSite::new(host));
        let mut ids = BTreeSet::new();
        for seed in 0..32 {
            let planner = LandformPlanner::new(seed, &catalogue, &protection);
            if pending {
                assert!(planner.plan_region(region, &survey).is_empty());
            }
            let preview = planner.with_pending_recipes_for_preview();
            let first = preview.plan_region(region, &survey);
            let second = preview.plan_region(region, &survey);
            let one = &first[0];
            let two = &second[0];
            let signature = shape_signature(one);
            assert_eq!(one.asset_id(), asset_id);
            assert_eq!(one.generator(), generator);
            assert_eq!(one.id(), two.id());
            assert_eq!(signature, shape_signature(two));
            assert!(
                signature.iter().any(|&p| p != [0; 3]),
                "{generator:?} {seed}"
            );
            assert!(
                shapes.insert(signature),
                "duplicate geometry for {generator:?} seed {seed}"
            );
            assert!(ids.insert(one.id().to_owned()));
        }
        assert_eq!(ids.len(), 32);
    }
    assert_eq!(shapes.len(), 7 * 32);
}

#[test]
fn feature_keys_switch_real_geometry_and_caves_have_a_solid_roof() {
    let mut single_feature_shapes = BTreeSet::new();
    for &(generator, features) in FAMILIES {
        for feature in features {
            let catalogue = family_catalog(generator, &[*feature], 420.0);
            let inst = catalogue
                .recipe("prototype")
                .unwrap()
                .instantiate(7, [0.0, 0.0])
                .unwrap();
            let shape = shape_signature(&inst);
            assert!(shape.iter().any(|&p| p != [0; 3]), "{generator}/{feature}");
            assert!(
                single_feature_shapes.insert(shape),
                "duplicate feature shape {feature}"
            );
        }
    }

    let catalogue = family_catalog("karst", &["caves"], 420.0);
    let inst = catalogue
        .recipe("prototype")
        .unwrap()
        .instantiate(7, [0.0, 0.0])
        .unwrap();
    let candidate = (-4..=4)
        .find_map(|z| {
            let at = local_point(&inst, 0.0, f64::from(z) * 0.05);
            let section = inst.sample(at)?;
            section.cavity.map(|cavity| (section, cavity))
        })
        .unwrap();
    let (section, cavity) = candidate;
    assert_eq!(section.height_delta_m, 0.0);
    assert!(0.0 < cavity.ceiling_depth_m && cavity.ceiling_depth_m < cavity.floor_depth_m);
    let base_m = 113.0;
    let inside = base_m - 0.5 * (cavity.ceiling_depth_m + cavity.floor_depth_m);
    assert!(section.density_m(base_m, base_m - 0.1) > 0.0);
    assert!(section.density_m(base_m, inside) < 0.0);
    assert!(section.density_m(base_m, base_m - cavity.floor_depth_m - 0.1) > 0.0);
}

#[test]
fn tile_edges_and_regional_boundary_samples_are_identical() {
    let catalogue = family_catalog("impact", FAMILIES[0].1, 430.0);
    let instance = catalogue
        .recipe("prototype")
        .unwrap()
        .instantiate(3, [-REGION_PITCH_M, 0.0])
        .unwrap();
    let center = instance.center_xz_m();
    let field =
        LandformField::from_instances(3, vec![instance], &LandformProtection::default()).unwrap();
    let west = field.tile([-17, -1], 32, 3.0).unwrap();
    let east = field.tile([-16, -1], 32, 3.0).unwrap();
    let north = field.tile([-16, 0], 32, 3.0).unwrap();
    // The next coarser lattice has the same shared samples at every other fine vertex.
    let coarse = field.tile([-8, -1], 32, 6.0).unwrap();
    let mut hit = false;
    for j in 0..=32 {
        assert_eq!(west.vertex_xz_m(32, j), east.vertex_xz_m(0, j));
        assert_eq!(west.sample_vertex(32, j), east.sample_vertex(0, j));
        assert_eq!(east.sample_vertex(j, 32), north.sample_vertex(j, 0));
        hit |= east.sample_vertex(0, j).is_some();
        if j % 2 == 0 {
            assert_eq!(
                east.sample_vertex(0, j),
                coarse.sample_vertex(0, 16 + j / 2)
            );
        }
    }
    assert!(hit, "the shared edge passes through the crater");
    assert_ne!(region_at(center), region_at([center[0] - 1.0, center[1]]));
    assert!(field.sample([center[0] - 1.0, center[1]]).is_some());
    assert_eq!(field.surface_m([center[0] - 218.0, center[1]], 50.0), 50.0);
    let left_height = field.surface_m([center[0] - 0.001, center[1]], 50.0);
    let right_height = field.surface_m([center[0] + 0.001, center[1]], 50.0);
    assert!((left_height - right_height).abs() < 0.01);
}

#[test]
fn macro_planner_resolves_cross_region_conflicts_independently_of_load_order() {
    let catalogue = family_catalog("impact", FAMILIES[0].1, 1500.0);
    let protection = LandformProtection::default();
    let west = RegionCoord::new(-1, 0);
    let east = RegionCoord::new(0, 0);
    let survey_pair = |point| {
        let region = region_at(point)?;
        [west, east]
            .contains(&region)
            .then_some(LandformSite::new(LandformHost::Inland))
    };
    let mut cross_region_witnesses = 0;
    for seed in 0..32 {
        let planner = LandformPlanner::new(seed, &catalogue, &protection);
        let west_only = planner.plan_region(west, &|p| {
            (region_at(p) == Some(west)).then_some(LandformSite::new(LandformHost::Inland))
        });
        let east_only = planner.plan_region(east, &|p| {
            (region_at(p) == Some(east)).then_some(LandformSite::new(LandformHost::Inland))
        });
        let forward = planner.plan_regions([west, east], &survey_pair).unwrap();
        let reversed = planner
            .plan_regions([east, west, east], &survey_pair)
            .unwrap();
        assert_eq!(
            forward.to_json_string().unwrap(),
            reversed.to_json_string().unwrap()
        );
        let had_conflict = west_only.iter().any(|left| {
            east_only.iter().any(|right| {
                let [x, z] = left.center_xz_m();
                let [other_x, other_z] = right.center_xz_m();
                (x - other_x).hypot(z - other_z) < 1500.0 + MIN_SPACING_M
            })
        });
        if had_conflict {
            cross_region_witnesses += 1;
            assert!(forward.instances().len() < west_only.len() + east_only.len());
        }
    }
    assert!(cross_region_witnesses > 0);
}

#[test]
fn planner_enforces_host_and_rejects_protected_footprints() {
    let catalogue = family_catalog("coastal", &["sea_cliffs", "reef"], 340.0);
    let protected = LandformProtection::default();
    let region = RegionCoord::new(5, -8);
    let seed = 19;
    let coast_survey = |_| {
        Some(LandformSite {
            host: LandformHost::Coast,
            yaw_rad: Some(0.38),
        })
    };
    let inland_survey = |_| Some(LandformSite::new(LandformHost::Inland));
    let planner = LandformPlanner::new(seed, &catalogue, &protected);
    assert!(planner.plan_region(region, &inland_survey).is_empty());
    let local = planner.plan_region(region, &coast_survey);
    assert!(!local.is_empty());
    assert!(local.iter().all(|instance| instance.yaw_rad() == 0.38));
    let saved = LandformField::from_instances(seed, local.clone(), &protected)
        .unwrap()
        .to_json_string()
        .unwrap();

    let mut blocked = protected;
    let [x, z] = local[0].center_xz_m();
    // The center is outside the corridor. The support disk still reaches the protected channel.
    blocked
        .add(
            "flume",
            ProtectedGeometry::capsule([x + 140.0, z - 12.0], [x + 140.0, z + 12.0], 2.0),
            3.0,
        )
        .unwrap();
    assert_eq!(blocked.conflict(&local[0]), Some("flume"));
    let planner = LandformPlanner::new(seed, &catalogue, &blocked);
    let filtered = planner.plan_region(region, &coast_survey);
    assert!(filtered.iter().all(|i| i.id() != local[0].id()));
    assert!(matches!(
        LandformField::from_json_str(&saved, seed, &catalogue, &blocked),
        Err(LandformError::Protected { protected_id, .. }) if protected_id == "flume"
    ));

    let authored_plan = sample_hydromill_pilot_site_plan();
    let real_protection =
        LandformProtection::from_world(atlas::atlas(), &[&authored_plan]).unwrap();
    let capital = &atlas::atlas().sites[0];
    let in_city = catalogue
        .recipe("prototype")
        .unwrap()
        .instantiate(seed, [capital.x, capital.z + 440.0])
        .unwrap();
    assert_eq!(
        real_protection.conflict(&in_city),
        Some(capital.id.as_str())
    );
    let at_flume = catalogue
        .recipe("prototype")
        .unwrap()
        .instantiate(seed, [-327.0, -520.0])
        .unwrap();
    assert_eq!(
        real_protection.conflict(&at_flume),
        Some("hydromill_mountain_pilot:hydro_main_flume")
    );
}

#[test]
fn saves_pin_geometry_and_reject_invalid_or_conflicting_instance_sets() {
    let catalogue = family_catalog("karst", FAMILIES[3].1, 470.0);
    let protected = LandformProtection::default();
    let seed = 71;
    let recipe = catalogue.recipe("prototype").unwrap();
    let a = recipe.instantiate(seed, [-1510.0, -753.0]).unwrap();
    let b = recipe.instantiate(seed, [2310.0, -1382.0]).unwrap();
    let overlapping = recipe.instantiate(seed, [-1555.0, -753.0]).unwrap();
    assert!(matches!(
        LandformField::from_instances(seed, vec![a.clone(), overlapping], &protected),
        Err(LandformError::Overlap { .. })
    ));
    assert!(matches!(
        LandformField::from_instances(seed, vec![a.clone(), a.clone()], &protected),
        Err(LandformError::DuplicateInstance(_))
    ));
    assert!(matches!(
        LandformField::from_instances(seed + 1, vec![a.clone()], &protected),
        Err(LandformError::WrongWorld)
    ));
    let field = LandformField::from_instances(seed, vec![b, a], &protected).unwrap();
    let saved = field.to_json_string().unwrap();
    let updated_catalogue = family_catalog("karst", &["sinkholes"], 190.0);
    let restored =
        LandformField::from_json_str(&saved, seed, &updated_catalogue, &protected).unwrap();
    assert_eq!(restored.to_json_string().unwrap(), saved);
    for (original, loaded) in field.instances().iter().zip(restored.instances()) {
        assert_eq!(shape_signature(original), shape_signature(loaded));
        assert_eq!(original.center_xz_m(), loaded.center_xz_m());
        assert_eq!(original.diameter_m(), loaded.diameter_m());
    }

    let load = |value: &Value| {
        LandformField::from_json_str(&value.to_string(), seed, &catalogue, &protected)
    };
    let mut document: Value = serde_json::from_str(&saved).unwrap();
    document["schemaVersion"] = json!(9);
    assert!(matches!(
        load(&document),
        Err(LandformError::SaveVersion(9))
    ));
    document["schemaVersion"] = json!(1);
    document["worldSeed"] = json!(seed + 1);
    assert!(matches!(load(&document), Err(LandformError::WrongWorld)));
    document["worldSeed"] = json!(seed);
    document["instances"][0]["generatorVersion"] = json!(9);
    assert!(matches!(
        load(&document),
        Err(LandformError::GeneratorVersion(9))
    ));
    document["instances"][0]["generatorVersion"] = json!(1);
    document["instances"][0]["diameterM"] = json!(1501.0);
    assert!(matches!(
        load(&document),
        Err(LandformError::InvalidInstance { .. })
    ));
    document["instances"][0]["diameterM"] = json!(470.0);
    document["instances"][0]["centerXzM"] = json!([99999.0, 0.0]);
    assert!(matches!(
        load(&document),
        Err(LandformError::InvalidInstance { .. })
    ));
}

#[test]
fn loader_rejects_miniature_geometry_and_misclassified_prototypes() {
    let mut row = prototype("bad", "impact", FAMILIES[0].1, [29.0, 32.0]);
    assert!(matches!(
        catalog(vec![row.clone()]),
        Err(LandformError::InvalidRecipe { .. })
    ));
    row["worldShape"]["diameterM"] = json!([30, 1501]);
    assert!(matches!(
        catalog(vec![row.clone()]),
        Err(LandformError::InvalidRecipe { .. })
    ));
    row["worldShape"]["diameterM"] = json!([500, 90]);
    assert!(matches!(
        catalog(vec![row.clone()]),
        Err(LandformError::InvalidRecipe { .. })
    ));
    row["worldShape"]["diameterM"] = json!([30, 1500]);
    row["features"] = json!(["cone"]);
    assert!(matches!(
        catalog(vec![row.clone()]),
        Err(LandformError::InvalidRecipe { .. })
    ));
    row["features"] = json!(["raised_rim", "raised_rim"]);
    assert!(matches!(
        catalog(vec![row.clone()]),
        Err(LandformError::InvalidRecipe { .. })
    ));
    row["features"] = json!(["raised_rim"]);
    row["previewOnlyMesh"] = json!(false);
    assert!(matches!(
        catalog(vec![row.clone()]),
        Err(LandformError::InvalidRecipe { .. })
    ));
    row["previewOnlyMesh"] = json!(true);
    assert!(matches!(
        catalog(vec![row.clone(), row.clone()]),
        Err(LandformError::DuplicateAsset(_))
    ));
    row["scaleSemantic"] = json!("world_scale");
    row["previewOnlyMesh"] = json!(false);
    assert!(matches!(
        catalog(vec![row]),
        Err(LandformError::InvalidRecipe { .. })
    ));
}
