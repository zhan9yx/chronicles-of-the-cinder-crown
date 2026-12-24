use seed_core::world_assets::{
    IntegrationMode, ScaleSemantic, WorldAssetError, WorldAssetIndex, WorldAssetQuery,
};
use serde_json::{json, Value};
use std::{fs, path::PathBuf};

fn prop(id: &str) -> Value {
    json!({
        "assetId":id, "category":"prop", "boundsM":[1,2,3],
        "previewOnlyMesh":false, "reviewStatus":"reviewed",
        "world":{
            "role":"prop", "biomes":["universal"], "cultures":["universal"], "zones":["market"],
            "placement":{"surface":"table", "alignment":"upright", "slopeMaxDeg":5, "minSpacingM":0.25},
            "integration":{"mode":"socket", "baseProfile":"none"}, "rarity":"common"
        }
    })
}

fn load(rows: Vec<Value>) -> Result<WorldAssetIndex, WorldAssetError> {
    WorldAssetIndex::from_json_str(&json!({"schemaVersion":1, "entries":rows}).to_string())
}

fn query() -> WorldAssetQuery<'static> {
    WorldAssetQuery::new("prop", IntegrationMode::Socket)
}

#[test]
fn malformed_tags_and_duplicate_canonical_ids_fail_loading() {
    assert!(matches!(
        load(vec![prop("a"), prop("a")]),
        Err(WorldAssetError::DuplicateId(_))
    ));
    assert!(matches!(
        WorldAssetIndex::from_json_str(r#"{"schemaVersion":2,"entries":[]}"#),
        Err(WorldAssetError::Schema(2))
    ));
    for (path, invalid) in [
        ("/assetId", json!("../x")),
        ("/boundsM", json!([1, 0, 2])),
        ("/boundsM", Value::Null),
        ("/reviewStatus", json!("unchecked")),
        ("/world/rarity", Value::Null),
        ("/world/cultures", json!(["universal", "marches_ironthorn"])),
        ("/world/placement/slopeMaxDeg", json!(91)),
        ("/world/placement/minSpacingM", json!(-1)),
        ("/world/integration/mode", json!("static_mesh")),
        ("/world/integration/mode", json!("wardrobe")),
    ] {
        let mut bad = prop("a");
        *bad.pointer_mut(path).unwrap() = invalid;
        assert!(load(vec![bad]).is_err(), "{path}");
    }
}

#[test]
fn preview_is_opt_in_and_cannot_bypass_physical_constraints() {
    let mut pending = prop("pending");
    pending["reviewStatus"] = json!("pending_cloud_review");
    let mut unknown = prop("unknown");
    unknown["world"]["placement"]["slopeMaxDeg"] = Value::Null;
    let index = load(vec![pending, unknown]).unwrap();
    let mut q = query();
    q.max_bounds_m = Some([1.0, 2.0, 3.0]);
    q.slope_deg = Some(5.0);
    assert!(index.query_candidates(&q).is_empty());
    q.include_pending = true;
    q.available_spacing_m = Some(0.25);
    q.surface = Some("table");
    q.role = Some("prop");
    q.zone = Some("market");
    q.alignment = Some("upright");
    q.base_profile = Some("none");
    assert_eq!(
        index
            .select_candidate(&q, 42, "table/1")
            .unwrap()
            .asset
            .asset_id,
        "pending"
    );
    for rejected in [
        WorldAssetQuery {
            slope_deg: Some(5.1),
            ..q.clone()
        },
        WorldAssetQuery {
            available_spacing_m: Some(0.249),
            ..q.clone()
        },
        WorldAssetQuery {
            max_bounds_m: Some([3.0, 2.0, 1.0]),
            ..q.clone()
        },
        WorldAssetQuery {
            max_bounds_m: Some([1.0, f64::NAN, 3.0]),
            ..q.clone()
        },
        WorldAssetQuery {
            surface: Some("floor"),
            ..q.clone()
        },
        WorldAssetQuery {
            role: Some("dish"),
            ..q.clone()
        },
        WorldAssetQuery {
            zone: Some("dock"),
            ..q.clone()
        },
        WorldAssetQuery {
            alignment: Some("wall"),
            ..q.clone()
        },
        WorldAssetQuery {
            base_profile: Some("pier"),
            ..q.clone()
        },
    ] {
        assert!(
            index.select_candidate(&rejected, 42, "table/1").is_none(),
            "{rejected:?}"
        );
    }
}

#[test]
fn calibration_bodies_are_inspectable_but_never_spawnable() {
    let mut body = prop("hero_body_petite_088");
    body["previewOnlyMesh"] = json!(true);
    body["world"]["role"] = json!("calibration");
    body["world"]["integration"]["mode"] = json!("preview_only");
    let index = load(vec![body]).unwrap();
    assert!(index.get("hero_body_petite_088").unwrap().preview_only_mesh);
    for mode in [IntegrationMode::Socket, IntegrationMode::PreviewOnly] {
        let mut q = WorldAssetQuery::new("prop", mode);
        q.include_pending = true;
        assert!(index.query_candidates(&q).is_empty());
        assert!(index.select_candidate(&q, 9, "street/4").is_none());
    }
}

#[test]
fn preview_geometry_is_never_a_terrain_or_static_mesh_candidate() {
    let mut prototype = prop("crater");
    prototype["category"] = json!("biome_wonder");
    prototype["scaleSemantic"] = json!("landform_prototype");
    prototype["previewOnlyMesh"] = json!(true);
    prototype["world"]["role"] = json!("landform");
    prototype["world"]["integration"]["mode"] = json!("landform_generator");
    let mut stamp = prototype.clone();
    stamp["assetId"] = json!("rock");
    stamp["scaleSemantic"] = json!("world_scale");
    stamp["previewOnlyMesh"] = json!(false);
    stamp["world"]["role"] = json!("natural_landmark");
    stamp["world"]["integration"]["mode"] = json!("terrain_stamp");
    let index = load(vec![stamp.clone(), prototype.clone()]).unwrap();
    let mut generator = WorldAssetQuery::new("biome_wonder", IntegrationMode::LandformGenerator);
    let terrain = WorldAssetQuery::new("biome_wonder", IntegrationMode::TerrainStamp);
    assert_eq!(
        index.query_candidates(&generator)[0].asset.asset_id,
        "crater"
    );
    assert_eq!(index.query_candidates(&terrain)[0].asset.asset_id, "rock");
    assert!(index.query_candidates(&query()).is_empty());
    generator.max_bounds_m = Some([100.0; 3]);
    assert!(index.query_candidates(&generator).is_empty());
    for (row, path, invalid) in [
        (&prototype, "/previewOnlyMesh", json!(false)),
        (
            &prototype,
            "/world/integration/mode",
            json!("terrain_stamp"),
        ),
        (
            &stamp,
            "/world/integration/mode",
            json!("landform_generator"),
        ),
        (&stamp, "/world/integration/mode", json!("socket")),
        (&stamp, "/world/role", json!("landform")),
        (&stamp, "/scaleSemantic", Value::Null),
    ] {
        let mut bad = row.clone();
        *bad.pointer_mut(path).unwrap() = invalid;
        assert!(load(vec![bad]).is_err());
    }
}

fn winners(index: &WorldAssetIndex, q: &WorldAssetQuery<'_>, seed: u64) -> String {
    (0..16)
        .map(|i| {
            let slot = format!("market/{i}");
            index
                .select_candidate(q, seed, &slot)
                .unwrap()
                .asset
                .asset_id
                .as_str()
        })
        .collect()
}

#[test]
fn stable_slots_have_golden_winners_and_only_newcomers_can_displace_them() {
    let q = query();
    let original = load(vec![prop("b"), prop("a")]).unwrap();
    let reordered = load(vec![prop("a"), prop("b")]).unwrap();
    let extended = load(vec![prop("c"), prop("b"), prop("a")]).unwrap();
    assert!(original.select_candidate(&q, 42, " ").is_none());
    let ids: Vec<_> = original
        .query_candidates(&q)
        .iter()
        .map(|c| c.asset.asset_id.as_str())
        .collect();
    assert_eq!(ids, ["a", "b"]);
    let before = winners(&original, &q, 42);
    assert_eq!(before, "bbbbbbabbaaaaaab");
    assert_eq!(before, winners(&reordered, &q, 42));
    assert_ne!(before, winners(&original, &q, 43));
    let after = winners(&extended, &q, 42);
    assert_eq!(after, "bcbccbacbaccaaab");
    for (previous, next) in before.chars().zip(after.chars()) {
        assert!(next == previous || next == 'c');
    }
}

#[test]
fn affinities_change_weights_without_relaxing_hard_constraints() {
    let mut local = prop("b");
    local["world"]["biomes"] = json!(["highland_alpine"]);
    local["world"]["cultures"] = json!(["marches_ironthorn"]);
    let index = load(vec![local, prop("a")]).unwrap();
    let mut q = query();
    q.preferred_biome = Some("highland_alpine");
    q.preferred_culture = Some("marches_ironthorn");
    let candidates = index.query_candidates(&q);
    assert_eq!(candidates.len(), 2);
    assert_eq!(candidates[1].weight, candidates[0].weight * 4);
    assert_eq!(winners(&index, &q, 42), "bbbbbbbbbabbabbb");
    q.zone = Some("dock");
    assert!(index.select_candidate(&q, 42, "market/0").is_none());
}

#[test]
fn real_world_tag_prefill_routes_agree_with_the_bake_registry() {
    // Snapshot of prefillWorldTags for clean checkouts. Where the offline
    // projection has run, examine every generated row against the registry.
    let root = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..");
    let explicit = std::env::var_os("R6_WORLD_TAGS_JSON").map(PathBuf::from);
    let path = root.join("artifacts/round6/world-tags.prefill.json");
    let input = explicit.or_else(|| path.exists().then_some(path));
    let sample = r#"{"schemaVersion":1,"entries":[
        {"assetId":"c10_cst_wave_carved_seastack","category":"biome_wonder","boundsM":[2.85,4.5,2.65],"previewOnlyMesh":true,"scaleSemantic":"landform_prototype","reviewStatus":"pending_cloud_review","world":{"role":"landform","biomes":[],"cultures":[],"zones":[],"placement":{"surface":null,"alignment":null,"slopeMaxDeg":null,"minSpacingM":null},"integration":{"mode":"landform_generator","baseProfile":null},"rarity":null}},
        {"assetId":"c10_alp_blue_ice_crevasse_drift","category":"biome_wonder","boundsM":[3.9,2.6,3.8],"previewOnlyMesh":false,"scaleSemantic":"world_scale","reviewStatus":"pending_cloud_review","world":{"role":null,"biomes":[],"cultures":["marches_ironthorn"],"zones":[],"placement":{"surface":null,"alignment":null,"slopeMaxDeg":null,"minSpacingM":null},"integration":{"mode":"terrain_stamp","baseProfile":null},"rarity":null}}
    ]}"#;
    let json = input.as_ref().map(|p| fs::read_to_string(p).unwrap());
    let index = WorldAssetIndex::from_json_str(json.as_deref().unwrap_or(sample)).unwrap();
    let registry: Value = serde_json::from_str(
        &fs::read_to_string(root.join("godot/data/full_catalog_registry.json")).unwrap(),
    )
    .unwrap();
    let rows = registry["entries"].as_array().unwrap();
    if input.is_some() {
        assert_eq!(index.len(), rows.len());
    }
    let mut found = 0;
    for row in rows {
        if let Some(asset) = index.get(row["id"].as_str().unwrap()) {
            found += 1;
            assert_eq!(asset.category, row["category"].as_str().unwrap());
            assert_eq!(
                asset.bounds_m,
                serde_json::from_value::<[f64; 3]>(row["boundsM"].clone()).unwrap()
            );
            assert_eq!(
                asset.scale_semantic == Some(ScaleSemantic::LandformPrototype),
                row["worldBakeRoute"] == "landform_recipe"
            );
            assert_eq!(
                asset.world.integration.mode == IntegrationMode::PreviewOnly,
                row["packId"] == "pack_hero_avatar_exemplars"
            );
        }
    }
    assert_eq!(found, index.len());
    let findings: Value = serde_json::from_str(include_str!(
        "../../../data/asset_standards/quality_findings.v1.json"
    ))
    .unwrap();
    for row in findings["findings"].as_array().unwrap() {
        let id = row["assetId"].as_str().unwrap();
        let restricted = load(vec![prop(id)]).unwrap();
        let mut preview = query();
        preview.include_pending = true;
        assert!(restricted.get(id).is_some());
        assert!(restricted.query_candidates(&preview).is_empty());
    }
    let mut q = WorldAssetQuery::new("biome_wonder", IntegrationMode::LandformGenerator);
    assert!(index.query_candidates(&q).is_empty());
    q.include_pending = true;
    assert!(
        index
            .select_candidate(&q, 11, "coast/2")
            .unwrap()
            .asset
            .preview_only_mesh
    );
}
