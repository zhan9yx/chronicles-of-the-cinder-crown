use seed_core::asset_id::resolve_canonical_asset_id;
use seed_core::quest_graph::{CustomAssetRequest, StoryAssetRegistry};
use seed_core::serde_json::{self, json, Value};
use seed_core::trophy::{TrophyCatalog, TrophyError, TrophyLedger};

const CATALOG: &str = include_str!("../../../godot/data/trophy_catalog_v1.json");
const WORLD_SEED: i64 = 20261224;
const LEGACY_DEER: &str = "c10_amb_forest_sika_deer";
const LEGACY_HEDGEHOG: &str = "c5_fau_thicket_hedgehog";
const LEGACY_FOX: &str = "c5_fau_woodland_red_fox";

#[test]
fn old_asset_references_select_canonical_assets_and_species() {
    let catalog = TrophyCatalog::from_json(CATALOG).unwrap();
    for (old_id, id, species) in [
        (LEGACY_DEER, "c2_fauna_forest_sika_deer", "deer"),
        (
            LEGACY_HEDGEHOG,
            "c2_fauna_thicket_hedgehog",
            "c2_fauna_thicket_hedgehog",
        ),
        (LEGACY_FOX, "c4_wildlife_red_fox", "red_fox"),
    ] {
        assert_eq!(resolve_canonical_asset_id(old_id), id);
        assert_eq!(catalog.resolve_species(old_id), catalog.resolve_species(id));
        let mut ledger = TrophyLedger::new(catalog.clone(), WORLD_SEED);
        assert_eq!(
            ledger.record_death("new_hunt", old_id).unwrap().species_id,
            species
        );
        let assets = StoryAssetRegistry::strict([id]);
        assert!(assets.resolves(&CustomAssetRequest {
            asset_id: old_id.into(),
            target_pack_id: "historical_fixture_pack".into(),
            fallback_asset_id: "fixture_fallback".into(),
            fallback_pack_id: "fixture_fallback_pack".into(),
        }));
    }
    assert_eq!(resolve_canonical_asset_id("unknown_asset"), "unknown_asset");
}

fn legacy_death(death_id: &str, species_id: &str, tier: u8, items: &[(&str, u32)]) -> Value {
    let drops = items
        .iter()
        .map(|(id, quantity)| {
            json!({"item_id": id, "quantity": quantity, "taxonomy": "mammal",
                "tier": tier, "element": "neutral"})
        })
        .collect::<Vec<_>>();
    json!({"type": "death", "death": {
        "death_id": death_id, "species_id": species_id, "taxonomy": "mammal",
        "tier": tier, "element": "neutral", "items": drops
    }})
}

#[test]
fn version_one_journal_restores_claimed_and_pending_legacy_drops() {
    let deer = legacy_death(
        "legacy:deer",
        LEGACY_DEER,
        2,
        &[
            ("drop_bone_femur_bundle", 2),
            ("drop_claw_talon_curved", 1),
            ("drop_fang_curved_pair", 1),
            ("drop_meat_prime_marbled", 2),
            ("drop_pelt_thick_fur_roll", 2),
        ],
    );
    let hedgehog = legacy_death(
        "legacy:hedgehog",
        LEGACY_HEDGEHOG,
        1,
        &[
            ("drop_bone_femur_bundle", 1),
            ("drop_fang_curved_pair", 1),
            ("drop_hide_rough_bundle", 1),
            ("drop_meat_raw_cut", 1),
            ("drop_tallow_fat_jar", 1),
        ],
    );
    let saved = json!({"schema_version": 1, "world_seed": WORLD_SEED, "events": [
        deer, {"type": "pickup", "death_id": "legacy:deer"}, hedgehog
    ]});
    let mut ledger = TrophyLedger::new(TrophyCatalog::from_json(CATALOG).unwrap(), WORLD_SEED);
    ledger.restore_json(&saved.to_string()).unwrap();
    assert_eq!(ledger.inventory().get("drop_pelt_thick_fur_roll"), Some(&2));
    assert_eq!(
        ledger.pending_loot().next().unwrap().species_id,
        LEGACY_HEDGEHOG
    );
    assert_eq!(
        serde_json::from_str::<Value>(&ledger.snapshot_json().unwrap()).unwrap(),
        saved
    );

    let mut tampered = saved;
    tampered["events"][0]["death"]["items"][0]["quantity"] = json!(3);
    assert_eq!(
        ledger.restore_json(&tampered.to_string()),
        Err(TrophyError::ReplayMismatch(0))
    );
    assert_eq!(ledger.inventory().get("drop_pelt_thick_fur_roll"), Some(&2));
    assert_eq!(ledger.pickup("legacy:hedgehog").unwrap().items.len(), 5);
    assert_eq!(ledger.inventory().get("drop_hide_rough_bundle"), Some(&1));
}
