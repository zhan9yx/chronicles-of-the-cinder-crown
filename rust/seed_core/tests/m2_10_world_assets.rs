//! M2-10: save-stable rendezvous world asset pool, 7-factor qualification,
//! historical slot pinning, missing-asset fallback and coverage accounting.

use seed_core::world_assets::rendezvous::{
    hrw_cost_v2, hrw_draw_v2, neg_log2_q30, slot_hash_v2, HRW_MAX_WEIGHT_EXP,
};
use seed_core::world_assets::{
    route_admits_mode, AffinityTier, AssetTraits, CoverageStage, IntegrationMode, SlotBindingRecord,
    SlotBindings, SlotQuery, SlotRejection, SlotSource, SocketEnvelope, Support, WorldAssetIndex,
    WorldAssetQuery, NON_PLACEABLE_ROUTES, WARN_SUBSTITUTED, WARN_UNRESOLVED, WORLD_MESH_ROUTE,
};
use serde_json::{json, Value};
use std::collections::{BTreeMap, BTreeSet};
use std::{fs, path::PathBuf};

fn root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../..")
}

fn real_index() -> WorldAssetIndex {
    let pool = fs::read_to_string(root().join("godot/data/world_asset_pool_v1.json")).unwrap();
    let registry = fs::read_to_string(root().join("godot/data/full_catalog_registry.json")).unwrap();
    let mut index = WorldAssetIndex::from_json_str(&pool).unwrap();
    assert_eq!(index.attach_registry_json(&registry).unwrap(), index.len());
    index
}

fn registry_rows() -> Vec<Value> {
    let registry: Value = serde_json::from_str(
        &fs::read_to_string(root().join("godot/data/full_catalog_registry.json")).unwrap(),
    )
    .unwrap();
    registry["entries"].as_array().unwrap().clone()
}

fn prop(id: &str) -> Value {
    json!({
        "assetId": id, "category": "prop", "boundsM": [1, 2, 3],
        "previewOnlyMesh": false, "reviewStatus": "reviewed",
        "world": {
            "role": "prop", "biomes": ["universal"], "cultures": ["universal"], "zones": ["market"],
            "placement": {"surface": "table", "alignment": "upright", "slopeMaxDeg": 5, "minSpacingM": 0.25},
            "integration": {"mode": "socket", "baseProfile": "none"}, "rarity": "common"
        }
    })
}

fn furnishing(id: &str, role: &str) -> Value {
    let mut row = prop(id);
    row["category"] = json!("furnishing");
    row["world"]["role"] = json!(role);
    row["world"]["placement"]["surface"] = json!("floor");
    row
}

fn traits(id: &str, category: &str, size: &str) -> AssetTraits {
    AssetTraits {
        id: id.to_owned(),
        category: category.to_owned(),
        size_class: size.to_owned(),
        world_bake_route: WORLD_MESH_ROUTE.to_owned(),
        glb_rel_path: format!("res://assets/catalog/{id}.glb"),
        ..AssetTraits::default()
    }
}

fn load(rows: &[Value]) -> WorldAssetIndex {
    WorldAssetIndex::from_json_str(&json!({"schemaVersion": 1, "entries": rows}).to_string()).unwrap()
}

fn load_with_traits(rows: &[Value], size: &str) -> WorldAssetIndex {
    let mut index = load(rows);
    let t: Vec<_> = rows
        .iter()
        .map(|r| traits(r["assetId"].as_str().unwrap(), r["category"].as_str().unwrap(), size))
        .collect();
    index.attach_registry_traits(t).unwrap();
    index
}

fn ids_of(index: &WorldAssetIndex, q: &SlotQuery<'_>) -> Vec<String> {
    index
        .query_slot_candidates(q)
        .iter()
        .map(|c| c.asset.asset_id.clone())
        .collect()
}

// ---------------------------------------------------------------------------
// Real catalog: indexing, semantic guards and the new modular packs.
// ---------------------------------------------------------------------------

#[test]
fn real_catalog_indexes_all_3575_entries_with_registry_traits() {
    let index = real_index();
    assert_eq!(index.len(), 3575);
    assert!(index.has_registry_traits());
    let rows = registry_rows();
    assert_eq!(rows.len(), 3575);
    let mut packs = BTreeMap::<String, usize>::new();
    for row in &rows {
        let id = row["id"].as_str().unwrap();
        let t = index.traits(id).unwrap();
        assert_eq!(t.world_bake_route, row["worldBakeRoute"].as_str().unwrap());
        *packs.entry(t.pack_id.clone()).or_default() += 1;
    }
    for (pack, count) in [
        ("pack_urban_section_kit", 32),
        ("pack_foundation_edge_kit", 36),
        ("pack_streetwall_connectors", 24),
        ("pack_landform_local_details", 42),
        ("pack_eco_canopy_clusters", 24),
        ("pack_culinary_common_everyday_staples", 30),
        ("pack_weapons_common_starter_melee", 30),
        ("pack_props_micro_garnish_floaters", 40),
        ("pack_props_common_everyday_containers", 25),
        ("pack_weapons_common_starter_ranged_shields", 25),
        ("pack_weapons_tools_common_everyday_tools", 30),
        ("pack_props_common_camp_lighting_gear", 25),
        ("pack_furnishings_common_humble_furniture", 30),
        ("pack_props_common_street_yard_clutter", 26),
        ("pack_furnishings_common_tavern_beds_carts_livestock", 25),
        ("pack_furnishings_int_d01_rugs_curtains_tapestries", 36),
        ("pack_furnishings_int_d02_wall_art_shelves_hanging", 36),
        ("pack_furnishings_int_d03_lighting_hearth_seating", 34),
        ("pack_furnishings_int_d04_room_customizer_arch_parts", 34),
        ("pack_props_common_empty_potion_bottles", 25),
        ("pack_props_common_repair_kits_and_notice_boards", 25),
        ("pack_props_common_traveler_packs_and_cloaks", 25),
    ] {
        assert_eq!(packs.get(pack).copied(), Some(count), "{pack}");
    }
    assert!(index.ids().zip(index.ids().skip(1)).all(|(a, b)| a < b));
}

fn every_mode() -> [IntegrationMode; 13] {
    use IntegrationMode::*;
    [
        PreviewOnly,
        LandformGenerator,
        TerrainStamp,
        EmbeddedLandmark,
        EcologyCluster,
        BuildingLot,
        Socket,
        Actor,
        Wardrobe,
        Equipment,
        Vehicle,
        Atmosphere,
        Narrative,
    ]
}

#[test]
fn semantic_guards_keep_recipes_calibration_and_data_routes_out_of_mesh_placement() {
    let index = real_index();
    let categories: BTreeSet<String> = index
        .ids()
        .map(|id| index.get(id).unwrap().category.clone())
        .collect();
    let mut placed = BTreeSet::new();
    for category in &categories {
        for mode in every_mode() {
            let q = SlotQuery::new(category, mode);
            for c in index.query_slot_candidates(&q) {
                assert!(route_admits_mode(c.route, mode), "{} {mode:?}", c.asset.asset_id);
                if mode.spawns_world_mesh() {
                    assert_eq!(c.route, WORLD_MESH_ROUTE, "{}", c.asset.asset_id);
                    assert!(!NON_PLACEABLE_ROUTES.contains(&c.route));
                    assert!(!c.asset.preview_only_mesh, "{}", c.asset.asset_id);
                }
                assert_ne!(mode, IntegrationMode::PreviewOnly);
                placed.insert(c.asset.asset_id.clone());
            }
        }
    }
    // Every reviewed non-calibration entry is reachable by its own consumer,
    // except the routes deliberately withheld from mesh consumers.
    let withheld: Vec<_> = index
        .ids()
        .filter(|id| !placed.contains(*id))
        .map(|id| index.traits(id).unwrap().world_bake_route.clone())
        .collect();
    assert!(withheld
        .iter()
        .all(|route| matches!(route.as_str(), "calibration_only" | "avatar_expression" | "polity_ui" | "layout")));
    assert_eq!(withheld.len(), 3 + 9 + 5);
    // The four new modular packs are all live static-placement candidates.
    for id in index.ids().filter(|id| {
        let pack = &index.traits(id).unwrap().pack_id;
        matches!(
            pack.as_str(),
            "pack_urban_section_kit" | "pack_foundation_edge_kit" | "pack_streetwall_connectors"
        )
    }) {
        assert!(placed.contains(id), "{id}");
    }
    // A fountain is never a storage pick and a recipe never a static prop.
    let mut storage = SlotQuery::new("furnishing", IntegrationMode::Socket);
    storage.base.role = Some("storage");
    assert!(index
        .query_slot_candidates(&storage)
        .iter()
        .all(|c| !c.asset.asset_id.contains("fountain")));
    let generator = SlotQuery::new("biome_wonder", IntegrationMode::LandformGenerator);
    let recipes = index.query_slot_candidates(&generator);
    assert_eq!(recipes.len(), 90);
    assert!(recipes.iter().all(|c| c.route == "landform_recipe"));
    for mode in [
        IntegrationMode::EmbeddedLandmark,
        IntegrationMode::EcologyCluster,
        IntegrationMode::TerrainStamp,
    ] {
        let q = SlotQuery::new("biome_wonder", mode);
        assert!(index
            .query_slot_candidates(&q)
            .iter()
            .all(|c| c.route == WORLD_MESH_ROUTE && !c.asset.preview_only_mesh));
    }
}

#[test]
fn purpose_rules_reject_mislabelled_water_features_and_stale_routes() {
    let rows = [
        furnishing("t_marble_lion_fountain", "storage"),
        furnishing("t_oak_storage_chest", "storage"),
        furnishing("t_stone_street_well", "decoration"),
    ];
    let mut index = load_with_traits(&rows, "small");
    let mut q = SlotQuery::new("furnishing", IntegrationMode::Socket);
    q.base.role = Some("storage");
    assert_eq!(ids_of(&index, &q), ["t_oak_storage_chest"]);
    assert_eq!(
        index.explain_rejections(&q).get(&SlotRejection::Semantic),
        Some(&2)
    );
    // A stale landform or blocked route in the registry is never mounted.
    let mut stale = traits("t_oak_storage_chest", "furnishing", "small");
    stale.world_bake_route = "landform_recipe".to_owned();
    let mut blocked = traits("t_stone_street_well", "furnishing", "small");
    blocked.world_bake_route = "quality_blocked".to_owned();
    index.attach_registry_traits([stale, blocked]).unwrap();
    assert!(ids_of(&index, &q).is_empty());
    let any = SlotQuery::new("furnishing", IntegrationMode::Socket);
    assert!(ids_of(&index, &any).is_empty());
    assert!(!index.admits_pinned("t_stone_street_well"));
    assert!(index.admits_pinned("t_oak_storage_chest"));
    // Category disagreement rejects the registry and keeps the old traits.
    let wrong = traits("t_oak_storage_chest", "prop", "small");
    assert!(index.attach_registry_traits([wrong]).is_err());
    assert_eq!(
        index.traits("t_oak_storage_chest").unwrap().world_bake_route,
        "landform_recipe"
    );
}

#[test]
fn admission_rejects_pending_calibration_and_noncanonical_ids() {
    let mut pending = prop("t_pending");
    pending["reviewStatus"] = json!("pending_cloud_review");
    let mut body = prop("t_body");
    body["previewOnlyMesh"] = json!(true);
    body["world"]["role"] = json!("calibration");
    body["world"]["integration"]["mode"] = json!("preview_only");
    // A retired alias cannot be drawn under its old name.
    let alias = prop("c5_fau_woodland_red_fox");
    let index = load_with_traits(&[pending, body, alias, prop("t_ok")], "small");
    let mut q = SlotQuery::new("prop", IntegrationMode::Socket);
    assert_eq!(ids_of(&index, &q), ["t_ok"]);
    assert_eq!(index.explain_rejections(&q).get(&SlotRejection::Admission), Some(&3));
    q.base.include_pending = true;
    assert_eq!(ids_of(&index, &q), ["t_ok", "t_pending"]);
    q.require_traits = true;
    let bare = load(&[prop("t_ok")]);
    assert!(ids_of(&bare, &q).is_empty());
    assert_eq!(bare.explain_rejections(&q).get(&SlotRejection::Traits), Some(&1));
}

#[test]
fn affinity_tiers_are_scored_explicitly_and_foreign_pairs_are_rejected() {
    let mut exact = prop("t_exact");
    exact["world"]["cultures"] = json!(["marches_ironthorn"]);
    exact["world"]["biomes"] = json!(["highland_alpine"]);
    let neutral = prop("t_neutral");
    let mut biome_fallback = prop("t_biome_fallback");
    biome_fallback["world"]["cultures"] = json!(["kingdom_morningstar"]);
    let mut culture_fallback = prop("t_culture_fallback");
    culture_fallback["world"]["biomes"] = json!(["arid_desert"]);
    let mut foreign = prop("t_foreign");
    foreign["world"]["cultures"] = json!(["kingdom_morningstar"]);
    foreign["world"]["biomes"] = json!(["arid_desert"]);
    foreign["world"]["rarity"] = json!("rare");
    let index = load(&[exact, neutral, biome_fallback, culture_fallback, foreign]);
    let mut q = SlotQuery::new("prop", IntegrationMode::Socket);
    q.base.preferred_culture = Some("marches_ironthorn");
    q.base.preferred_biome = Some("highland_alpine");
    let got: BTreeMap<_, _> = index
        .query_slot_candidates(&q)
        .iter()
        .map(|c| {
            (
                c.asset.asset_id.clone(),
                (c.culture_tier, c.biome_tier, c.weight_exp, c.affinity_label()),
            )
        })
        .collect();
    use AffinityTier::*;
    assert_eq!(got["t_exact"], (Exact, Exact, 7, "exact"));
    assert_eq!(got["t_neutral"], (Neutral, Neutral, 5, "neutral"));
    assert_eq!(got["t_biome_fallback"], (Foreign, Neutral, 4, "biome_compatible_fallback"));
    assert_eq!(got["t_culture_fallback"], (Neutral, Foreign, 4, "culture_compatible_fallback"));
    assert!(!got.contains_key("t_foreign"));
    q.strict_culture = true;
    assert_eq!(
        ids_of(&index, &q),
        ["t_culture_fallback", "t_exact", "t_neutral"]
    );
    q.strict_biome = true;
    assert_eq!(ids_of(&index, &q), ["t_exact", "t_neutral"]);
}

#[test]
fn bounds_support_and_ports_are_hard_physical_gates() {
    let mut wide = prop("t_wide");
    wide["boundsM"] = json!([3.0, 1.0, 1.0]);
    let mut wall = prop("t_wall_sconce");
    wall["world"]["role"] = json!("lighting");
    wall["world"]["placement"]["surface"] = json!("wall");
    let mut shore = prop("t_shore");
    shore["world"]["placement"]["surface"] = json!("ground");
    shore["world"]["placement"]["alignment"] = json!("shoreline");
    let rows = [prop("t_cup"), wide, wall, shore];
    let mut index = load_with_traits(&rows, "small");
    let mut cup = traits("t_cup", "prop", "tiny");
    cup.has_fluid_containers = true;
    cup.tags = vec!["pour_spout".to_owned()];
    let mut cloth = traits("t_wide", "prop", "small");
    cloth.has_cloth_parts = true;
    index
        .attach_registry_traits([
            cup,
            cloth,
            traits("t_wall_sconce", "prop", "small"),
            traits("t_shore", "prop", "medium"),
        ])
        .unwrap();
    let mut q = SlotQuery::new("prop", IntegrationMode::Socket);
    q.envelope = Some(SocketEnvelope {
        max_m: [1.5, 2.5, 3.5],
        min_m: None,
        allow_yaw_swap: false,
    });
    assert_eq!(ids_of(&index, &q), ["t_cup", "t_shore", "t_wall_sconce"]);
    q.envelope = Some(SocketEnvelope {
        max_m: [3.0, 2.0, 3.0],
        min_m: Some([0.5, 0.5, 0.5]),
        allow_yaw_swap: true,
    });
    assert_eq!(ids_of(&index, &q).len(), 4);
    q.envelope = Some(SocketEnvelope {
        max_m: [3.0, 2.0, 3.0],
        min_m: Some([2.0, 0.0, 0.0]),
        allow_yaw_swap: false,
    });
    assert_eq!(ids_of(&index, &q), ["t_wide"]);
    q.envelope = None;
    q.size_class = Some("tiny");
    assert_eq!(ids_of(&index, &q), ["t_cup"]);
    q.size_class = None;
    for (support, expected) in [
        (Support::Wall, vec!["t_wall_sconce"]),
        (Support::Table, vec!["t_cup", "t_wide"]),
        (Support::WaterEdge, vec!["t_shore"]),
        (Support::Ground, vec!["t_shore"]),
        (Support::Ceiling, vec![]),
    ] {
        q.support = Some(support);
        assert_eq!(ids_of(&index, &q), expected, "{support:?}");
    }
    assert_eq!(Support::parse("water_edge"), Some(Support::WaterEdge));
    q.support = None;
    q.ports.fluid_container = Some(true);
    assert_eq!(ids_of(&index, &q), ["t_cup"]);
    q.ports.fluid_container = Some(false);
    assert!(!ids_of(&index, &q).contains(&"t_cup".to_owned()));
    q.ports.fluid_container = None;
    q.ports.cloth = Some(true);
    assert_eq!(ids_of(&index, &q), ["t_wide"]);
    q.ports.cloth = None;
    q.ports.required_tags = vec!["pour_spout"];
    assert_eq!(ids_of(&index, &q), ["t_cup"]);
    let bare = load(&rows);
    assert!(ids_of(&bare, &q).is_empty());
    q.base.slope_deg = Some(6.0);
    q.ports.required_tags.clear();
    assert!(ids_of(&index, &q).is_empty());
    assert_eq!(
        index.explain_rejections(&q).get(&SlotRejection::Support),
        Some(&4)
    );
}

// ---------------------------------------------------------------------------
// Rendezvous: determinism, minimal churn, portable parity vectors.
// ---------------------------------------------------------------------------

fn catalog(n: usize, prefix: &str) -> Vec<Value> {
    (0..n).map(|i| prop(&format!("{prefix}{i:04}"))).collect()
}

fn picks(index: &WorldAssetIndex, q: &SlotQuery<'_>, slots: usize) -> Vec<String> {
    (0..slots)
        .map(|i| {
            index
                .select_slot(q, 42, &format!("district/7/socket/{i}"), |_| true)
                .unwrap()
                .intended_id
        })
        .collect()
}

#[test]
fn rendezvous_is_order_free_and_catalog_growth_has_minimal_churn() {
    let q = SlotQuery::new("prop", IntegrationMode::Socket);
    let base = catalog(200, "p");
    let mut reversed = base.clone();
    reversed.reverse();
    let mut grown = base.clone();
    grown.extend(catalog(20, "q"));
    let before = picks(&load(&base), &q, 2000);
    assert_eq!(before, picks(&load(&reversed), &q, 2000));
    let after = picks(&load(&grown), &q, 2000);
    let mut changed = 0;
    for (old, new) in before.iter().zip(&after) {
        if old != new {
            changed += 1;
            assert!(new.starts_with('q'), "{old} -> {new} reshuffled an old slot");
        }
    }
    // Expected churn k / (N + k) = 20 / 220 = 9.1 percent of 2000 slots.
    assert!((100..=270).contains(&changed), "churn {changed}");
    let distinct: BTreeSet<_> = before.iter().collect();
    assert!(distinct.len() > 150, "rendezvous spreads load: {}", distinct.len());
    // Removing assets only moves the slots they held.
    let shrunk = picks(&load(&base[..180]), &q, 2000);
    for (old, new) in before.iter().zip(&shrunk) {
        if old != new {
            assert!(old.as_str() >= "p0180", "{old} -> {new}");
        }
    }
}

#[test]
fn heavier_affinity_wins_more_slots_without_starving_neutral_assets() {
    let mut local = prop("b");
    local["world"]["cultures"] = json!(["marches_ironthorn"]);
    let index = load(&[local, prop("a")]);
    let mut q = SlotQuery::new("prop", IntegrationMode::Socket);
    q.base.preferred_culture = Some("marches_ironthorn");
    let wins = (0..4000)
        .filter(|i| index.select_slot(&q, 9, &format!("s/{i}"), |_| true).unwrap().intended_id == "b")
        .count();
    // Weight 2^6 vs 2^5: expected share 2/3.
    assert!((2500..=2850).contains(&wins), "{wins}");
}

/// The Godot mirror (`headless_m2_10_dynamic_asset_pool.gd`) asserts the
/// same constants, proving bit-exact cross-language rendezvous.
#[test]
fn portable_rendezvous_matches_published_parity_vectors() {
    let slot = slot_hash_v2(42, "market/0");
    assert_eq!(slot as i64, PARITY_SLOT_HASH);
    assert_eq!(hrw_draw_v2(slot, "a") as i64, PARITY_DRAW_A);
    assert_eq!(neg_log2_q30(0), 63 << 30);
    assert_eq!(neg_log2_q30(PARITY_DRAW_A as u64), PARITY_LOG_A);
    assert_eq!(hrw_cost_v2(42, "market/0", "a", 3), PARITY_COST_A3);
    assert_eq!(HRW_MAX_WEIGHT_EXP, 15);
    let index = parity_index();
    let q = parity_query();
    let winners: String = (0..16)
        .map(|i| {
            index
                .select_slot(&q, 42, &format!("market/{i}"), |_| true)
                .unwrap()
                .intended_id
        })
        .collect();
    assert_eq!(winners, PARITY_WINNERS);
}

const PARITY_SLOT_HASH: i64 = -8404714096589213634;
const PARITY_DRAW_A: i64 = 7494265096808043053;
const PARITY_LOG_A: u64 = 1395335319;
const PARITY_COST_A3: u64 = 5715293466624;
const PARITY_WINNERS: &str = "cddbbdabbbabbbbc";

fn parity_index() -> WorldAssetIndex {
    let mut b = prop("b");
    b["world"]["cultures"] = json!(["marches_ironthorn"]);
    let mut c = prop("c");
    c["world"]["rarity"] = json!("rare");
    let mut d = prop("d");
    d["world"]["biomes"] = json!(["highland_alpine"]);
    d["world"]["rarity"] = json!("uncommon");
    load(&[prop("a"), b, c, d])
}

fn parity_query() -> SlotQuery<'static> {
    let mut q = SlotQuery::new("prop", IntegrationMode::Socket);
    q.base.preferred_culture = Some("marches_ironthorn");
    q.base.preferred_biome = Some("highland_alpine");
    q
}

// ---------------------------------------------------------------------------
// Save slot pinning and missing-asset fallback.
// ---------------------------------------------------------------------------

#[test]
fn pinned_save_slots_never_reshuffle_when_the_catalog_grows() {
    let q = SlotQuery::new("prop", IntegrationMode::Socket);
    let v1 = load(&catalog(50, "p"));
    let mut save = SlotBindings::new(1);
    let mut first = Vec::new();
    for i in 0..300 {
        let key = format!("town/3/socket/{i}");
        let r = v1.resolve_slot(&mut save, &q, 77, &key, |_| true).unwrap();
        assert_eq!(r.source, SlotSource::Rendezvous);
        assert_eq!(r.record.catalog_gen, 1);
        first.push(r.selection.intended_id);
    }
    let json = save.to_json();
    // A much larger catalog: unpinned draws would move about half the slots.
    let mut rows = catalog(50, "p");
    rows.extend(catalog(50, "a"));
    let v2 = load(&rows);
    let mut restored = SlotBindings::from_json(&json, 2).unwrap();
    assert_eq!(restored.len(), 300);
    let mut moved_if_unpinned = 0;
    for (i, expected) in first.iter().enumerate() {
        let key = format!("town/3/socket/{i}");
        let r = v2.resolve_slot(&mut restored, &q, 77, &key, |_| true).unwrap();
        assert_eq!(r.source, SlotSource::Pinned);
        assert_eq!(&r.selection.intended_id, expected);
        assert_eq!(r.record.catalog_gen, 1);
        let fresh = v2.select_slot(&q, 77, &key, |_| true).unwrap().intended_id;
        moved_if_unpinned += usize::from(&fresh != expected);
    }
    assert!(moved_if_unpinned > 60, "{moved_if_unpinned}");
    // Newly explored slots draw from the expanded catalog under gen 2.
    let mut new_ids = 0;
    for i in 300..600 {
        let r = v2
            .resolve_slot(&mut restored, &q, 77, &format!("town/3/socket/{i}"), |_| true)
            .unwrap();
        assert_eq!(r.record.catalog_gen, 2);
        new_ids += usize::from(r.selection.intended_id.starts_with('a'));
    }
    assert!(new_ids > 80, "{new_ids}");
    assert_eq!(restored.export().len(), 600);
}

#[test]
fn renamed_and_withdrawn_pins_resolve_deterministically() {
    let mut fox = prop("c4_wildlife_red_fox");
    fox["world"]["rarity"] = json!("rare");
    let rows = [fox, prop("t_lamp"), prop("t_crate")];
    let mut index = load_with_traits(&rows, "small");
    let q = SlotQuery::new("prop", IntegrationMode::Socket);
    let mut save = SlotBindings::new(4);
    let imported = save
        .import(vec![
            SlotBindingRecord {
                slot_key: "old/1".to_owned(),
                canonical_id: "c5_fau_woodland_red_fox".to_owned(),
                catalog_gen: 1,
                pinned: true,
            },
            SlotBindingRecord {
                slot_key: "old/2".to_owned(),
                canonical_id: "t_lamp".to_owned(),
                catalog_gen: 1,
                pinned: true,
            },
        ])
        .unwrap();
    assert_eq!(imported, 2);
    assert_eq!(save.get("old/1").unwrap().canonical_id, "c4_wildlife_red_fox");
    let r = index.resolve_slot(&mut save, &q, 5, "old/1", |_| true).unwrap();
    assert_eq!(r.selection.intended_id, "c4_wildlife_red_fox");
    assert_eq!(r.source, SlotSource::Pinned);
    // Withdrawing a pinned asset (quality block) redraws and repins it.
    let mut blocked = traits("t_lamp", "prop", "small");
    blocked.world_bake_route = "quality_blocked".to_owned();
    index
        .attach_registry_traits([
            blocked,
            traits("c4_wildlife_red_fox", "prop", "small"),
            traits("t_crate", "prop", "small"),
        ])
        .unwrap();
    let r = index.resolve_slot(&mut save, &q, 5, "old/2", |_| true).unwrap();
    assert_eq!(r.source, SlotSource::Repinned);
    assert_ne!(r.selection.intended_id, "t_lamp");
    assert_eq!(save.get("old/2").unwrap().canonical_id, r.selection.intended_id);
    assert_eq!(save.get("old/2").unwrap().catalog_gen, 4);
    assert!(save
        .import(vec![SlotBindingRecord {
            slot_key: " ".to_owned(),
            canonical_id: "x".to_owned(),
            catalog_gen: 1,
            pinned: true,
        }])
        .is_err());
    assert!(index.resolve_slot(&mut save, &q, 5, "", |_| true).is_none());
}

#[test]
fn missing_runtime_assets_fall_back_to_the_next_ranked_same_size_candidate() {
    let rows: Vec<Value> = ["t_a", "t_b", "t_c", "t_d", "t_e"].iter().map(|id| prop(id)).collect();
    let mut index = load(&rows);
    index
        .attach_registry_traits([
            traits("t_a", "prop", "small"),
            traits("t_b", "prop", "small"),
            traits("t_c", "prop", "small"),
            traits("t_d", "prop", "large"),
            traits("t_e", "prop", "large"),
        ])
        .unwrap();
    let q = SlotQuery::new("prop", IntegrationMode::Socket);
    let key = (0..64)
        .map(|i| format!("lot/{i}"))
        .find(|k| {
            index
                .select_slot(&q, 3, k, |_| true)
                .is_some_and(|s| s.size_class.as_deref() == Some("small"))
        })
        .unwrap();
    let ranked: Vec<String> = index
        .rank_slot(&q, 3, &key)
        .iter()
        .map(|r| r.candidate.asset.asset_id.clone())
        .collect();
    let intended = ranked[0].clone();
    let next_small = ranked
        .iter()
        .skip(1)
        .find(|id| index.traits(id).unwrap().size_class == "small")
        .unwrap()
        .clone();
    let s = index.select_slot(&q, 3, &key, |id| id != intended).unwrap();
    assert_eq!(s.intended_id, intended);
    assert_eq!(s.realized_id.as_deref(), Some(next_small.as_str()));
    assert!(s.fallback);
    assert_eq!(s.warning, Some(WARN_SUBSTITUTED));
    // Only large assets on disk: no same-size substitute, explicit warning.
    let s = index
        .select_slot(&q, 3, &key, |id| index.traits(id).unwrap().size_class == "large")
        .unwrap();
    assert_eq!(s.realized_id, None);
    assert_eq!(s.warning, Some(WARN_UNRESOLVED));
    // Repeated calls are deterministic.
    assert_eq!(
        index.select_slot(&q, 3, &key, |id| id != intended),
        index.select_slot(&q, 3, &key, |id| id != intended)
    );
}

// ---------------------------------------------------------------------------
// Five-stage coverage ledger.
// ---------------------------------------------------------------------------

#[test]
fn coverage_ledger_audits_the_full_catalog_funnel() {
    let index = real_index();
    let mut ledger = index.coverage_ledger();
    let totals = ledger.totals();
    assert_eq!(totals.registered, 3575);
    assert_eq!(totals.reviewed, 3575);
    // 3,350 world meshes with a GLB path plus every data route except
    // calibration bodies (3).
    assert_eq!(totals.compiled, 3575 - 3);
    assert_eq!(totals.runtime_resolvable, 0);
    let rows = registry_rows();
    let live: BTreeSet<String> = rows
        .iter()
        .filter(|r| r["packId"] == "pack_urban_section_kit" || r["worldBakeRoute"] == "story_data")
        .map(|r| r["id"].as_str().unwrap().to_owned())
        .collect();
    let marked = ledger.mark_runtime_resolvable_where(|id| live.contains(id));
    assert_eq!(marked, 32 + 72);
    let urban: Vec<String> = index
        .ids()
        .filter(|id| index.traits(id).unwrap().pack_id == "pack_urban_section_kit")
        .map(str::to_owned)
        .collect();
    for id in &urban[..10] {
        assert!(ledger.record_consumption(id, "city_dresser"));
    }
    assert!(ledger.record_consumption("c5_fau_woodland_red_fox", "ecotone"));
    assert!(!ledger.record_consumption("no_such_asset", "x"));
    assert_eq!(ledger.unknown_consumptions(), 1);
    assert_eq!(ledger.stage(&urban[0]), Some(CoverageStage::ComposedOrConsumed));
    assert_eq!(ledger.stage(&urban[20]), Some(CoverageStage::RuntimeResolvable));
    assert_eq!(ledger.consumers(&urban[0]), ["city_dresser"]);
    // Consuming an unresolvable asset is reported as an audit anomaly.
    assert_eq!(ledger.anomalies(), ["c4_wildlife_red_fox"]);
    let totals = ledger.totals();
    assert_eq!(totals.composed_or_consumed, 10);
    assert_eq!(totals.runtime_resolvable, 104);
    let by_category = ledger.category_counts();
    assert_eq!(
        by_category.values().map(|c| c.registered).sum::<usize>(),
        3575
    );
    for counts in by_category.values() {
        let funnel: Vec<_> = CoverageStage::ALL.iter().map(|s| counts.get(*s)).collect();
        assert!(funnel.windows(2).all(|w| w[0] >= w[1]), "{funnel:?}");
    }
    assert_eq!(CoverageStage::RuntimeResolvable.as_str(), "runtime_resolvable");
}

#[test]
fn legacy_query_api_is_unchanged_by_the_slot_selector() {
    let index = load(&[prop("b"), prop("a")]);
    let q = WorldAssetQuery::new("prop", IntegrationMode::Socket);
    let winners: String = (0..16)
        .map(|i| {
            index
                .select_candidate(&q, 42, &format!("market/{i}"))
                .unwrap()
                .asset
                .asset_id
                .clone()
        })
        .collect();
    assert_eq!(winners, "bbbbbbabbaaaaaab");
}
