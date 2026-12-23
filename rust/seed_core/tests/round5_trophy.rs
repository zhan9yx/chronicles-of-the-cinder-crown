use seed_core::serde_json::{self, json, Value};
use seed_core::trophy::{TrophyCatalog, TrophyElement, TrophyError, TrophyLedger, TrophyStation};
use std::collections::BTreeSet;

const CATALOG_JSON: &str = include_str!("../../../godot/data/trophy_catalog_v1.json");
const SHIELD: &str = "c6_mhg_shd_mossback_bear_greatshield";
const BOWL: &str = "c6_feast_braised_meat_platter_bowl";
const HELM: &str = "c6_mhg_arm_frosthorn_helm";

fn catalog() -> TrophyCatalog {
    TrophyCatalog::from_json(CATALOG_JSON).expect("production trophy catalog")
}

#[test]
fn real_deaths_restore_equipment_inventory_and_pending_pickups() {
    let mut ledger = TrophyLedger::new(catalog(), 5072);
    let death = ledger
        .record_death("test:bear:1", "c6_mhe_mossback_bear")
        .unwrap();
    assert_eq!(death.species_id, "mossback_bear");
    assert_eq!(death.tier, 2);
    assert!(death
        .items
        .iter()
        .any(|drop| drop.item_id == "c6_mhe_part_mossback_bear"));
    assert!(ledger.inventory().is_empty());
    assert_eq!(
        ledger.record_death("test:bear:1", "bear"),
        Err(TrophyError::DeathAlreadyRecorded)
    );
    let shield_recipe = format!("forge_{SHIELD}");
    assert!(matches!(
        ledger.craft(&shield_recipe, TrophyStation::Forge),
        Err(TrophyError::MissingIngredient(_))
    ));
    ledger.pickup("test:bear:1").unwrap();
    assert_eq!(
        ledger.pickup("test:bear:1"),
        Err(TrophyError::LootAlreadyPickedUp)
    );
    assert_eq!(
        ledger.craft(&shield_recipe, TrophyStation::Cooking),
        Err(TrophyError::WrongStation)
    );
    let shield = ledger.craft(&shield_recipe, TrophyStation::Forge).unwrap();
    assert_eq!(shield.item_id, SHIELD);
    assert!(shield.effects.power > 0);
    assert_eq!(ledger.equip(SHIELD).unwrap().slot, "weapon");

    let bowl = ledger
        .craft(&format!("cook_{BOWL}"), TrophyStation::Cooking)
        .unwrap();
    assert!(bowl.effects.healing > 0);
    assert_eq!(
        ledger.consume(BOWL).unwrap().effects.healing,
        bowl.effects.healing
    );
    assert!(!ledger.inventory().contains_key(BOWL));
    assert!(matches!(
        ledger.consume(BOWL),
        Err(TrophyError::MissingIngredient(_))
    ));

    ledger
        .record_death("test:stag:1", "frosthorn_stag")
        .unwrap();
    ledger.pickup("test:stag:1").unwrap();
    let helm = ledger
        .craft(&format!("forge_{HELM}"), TrophyStation::Forge)
        .unwrap();
    assert_eq!(
        ledger.mitigate_damage(100.0, Some(TrophyElement::Frost)),
        100.0
    );
    let equipped = ledger.equip(HELM).unwrap();
    assert_eq!(equipped.slot, "headwear_hat");
    let defense = f64::from(helm.effects.defense);
    assert_eq!(ledger.mitigate_damage(100.0, None), 100.0 - defense);
    assert_eq!(
        ledger.mitigate_damage(100.0, Some(TrophyElement::Frost)),
        100.0 - defense * 2.0
    );

    let pending_id = "test:frilldrake:1";
    let pending = ledger.record_death(pending_id, "frilldrake").unwrap();
    let saved = ledger.snapshot_json().unwrap();
    let mut restored = TrophyLedger::new(catalog(), 5072);
    restored.restore_json(&saved).unwrap();
    assert_eq!(restored.inventory(), ledger.inventory());
    assert_eq!(restored.equipment(), ledger.equipment());
    assert_eq!(restored.events(), ledger.events());
    assert_eq!(restored.snapshot_json().unwrap(), saved);
    assert_eq!(restored.pending_loot().collect::<Vec<_>>(), [&pending]);

    restored.unequip(&equipped.slot).unwrap();
    assert_eq!(
        restored.mitigate_damage(100.0, Some(TrophyElement::Frost)),
        100.0
    );
    assert_eq!(
        restored.pickup(pending_id).unwrap(),
        ledger.pickup(pending_id).unwrap()
    );
    assert_eq!(
        restored.record_death("test:bear:1", "bear"),
        Err(TrophyError::DeathAlreadyRecorded)
    );

    let mut modified: Value = serde_json::from_str(&saved).unwrap();
    modified["events"][0]["death"]["items"][0]["quantity"] = json!(4000);
    let live_snapshot = restored.snapshot_json().unwrap();
    assert_eq!(
        restored.restore_json(&modified.to_string()),
        Err(TrophyError::ReplayMismatch(0))
    );
    assert_eq!(restored.snapshot_json().unwrap(), live_snapshot);
    assert!(TrophyLedger::new(catalog(), 1)
        .restore_json(&saved)
        .is_err());
}

#[test]
fn exact_audit_items_and_authored_recipes_are_reachable() {
    let fixture: Value = serde_json::from_str(CATALOG_JSON).unwrap();
    let catalog = catalog();
    let visuals = fixture["visuals"].as_object().unwrap();
    let expected: BTreeSet<_> = visuals
        .keys()
        .filter(|id| id.starts_with("drop_"))
        .collect();
    assert_eq!(expected.len(), 35);
    let mut found = BTreeSet::new();
    let mut loot_world = TrophyLedger::new(catalog.clone(), 1001);
    for species_id in fixture["species"].as_object().unwrap().keys() {
        for sample in 0..10 {
            let death = loot_world
                .record_death(&format!("coverage:{species_id}:{sample}"), species_id)
                .unwrap();
            for item in death.items {
                if item.item_id.starts_with("drop_") {
                    found.insert(item.item_id);
                }
            }
        }
    }
    assert_eq!(found.iter().collect::<BTreeSet<_>>(), expected);

    assert_eq!(catalog.recipes().count(), 106);
    for recipe in catalog.recipes() {
        let mut world = TrophyLedger::new(catalog.clone(), 1001);
        for source in &recipe.source_species {
            for sample in 0..10 {
                let id = format!("recipe:{}:{source}:{sample}", recipe.id);
                world.record_death(&id, source).unwrap();
                world.pickup(&id).unwrap();
            }
        }
        let crafted = world
            .craft(&recipe.id, recipe.station)
            .unwrap_or_else(|error| panic!("{}: {error}", recipe.id));
        assert_eq!(crafted.item_id, recipe.output.item_id);
        assert_eq!(crafted.quantity, recipe.output.quantity);
    }
}

#[test]
fn roll_depends_on_world_and_canonical_death_instead_of_visit_order() {
    let catalog = catalog();
    let mut first = TrophyLedger::new(catalog.clone(), 1702);
    let mut second = TrophyLedger::new(catalog.clone(), 1702);
    let mut different_world = TrophyLedger::new(catalog, 1703);
    second.record_death("unrelated", "frilldrake").unwrap();
    let mut quantity_changes = 0;
    for life_index in 0..12 {
        let death_id = format!("hunting_zone:bear:{life_index}");
        let canonical = first.record_death(&death_id, "mossback_bear").unwrap();
        let alias = second.record_death(&death_id, "bear").unwrap();
        let another = different_world.record_death(&death_id, "bear").unwrap();
        assert_eq!(canonical, alias);
        if canonical.items != another.items {
            quantity_changes += 1;
        }
    }
    assert!(quantity_changes > 0);
}

#[test]
fn insufficient_inputs_and_pickup_overflow_preserve_every_stack() {
    let catalog = TrophyCatalog::from_json(
        &json!({
            "schema_version": 1,
            "species": {
                "deer": {"taxonomy": "mammal", "tier": 1, "element": "neutral"},
                "trout": {"taxonomy": "fish", "tier": 1, "element": "neutral"},
                "cache_crab": {"taxonomy": "crustacean", "tier": 1, "element": "neutral",
                    "parts": [{"item_id": "sample_relic", "quantity": u32::MAX}]}
            },
            "recipes": [{
                "id": "cook_roast_and_fish",
                "station": "cooking",
                "kind": "dish",
                "effect": 42,
                "asset_id": "roast_and_fish",
                "inputs": [
                    {"item_id": "drop_meat_raw_cut", "quantity": 2},
                    {"item_id": "drop_fish_fillet_raw", "quantity": 1}
                ],
                "output": {"item_id": "roast_and_fish", "quantity": 3}
            }]
        })
        .to_string(),
    )
    .unwrap();
    let mut ledger = TrophyLedger::new(catalog, 1234);
    for (death_id, species_id) in [
        ("big1", "cache_crab"),
        ("deer1", "deer"),
        ("fish1", "trout"),
    ] {
        ledger.record_death(death_id, species_id).unwrap();
        ledger.pickup(death_id).unwrap();
    }
    ledger.record_death("big2", "cache_crab").unwrap();
    let before = ledger.snapshot_json().unwrap();
    assert!(matches!(
        ledger.pickup("big2"),
        Err(TrophyError::QuantityOverflow(_))
    ));
    assert_eq!(ledger.snapshot_json().unwrap(), before);
    assert!(matches!(
        ledger.craft("cook_roast_and_fish", TrophyStation::Cooking),
        Err(TrophyError::MissingIngredient(_))
    ));
    assert_eq!(ledger.snapshot_json().unwrap(), before);
    assert_eq!(
        ledger.inventory().get("drop_crustacean_claw_meat"),
        Some(&1)
    );
    assert_eq!(ledger.inventory().get("sample_relic"), Some(&u32::MAX));
    assert_eq!(ledger.inventory().get("drop_fish_fillet_raw"), Some(&1));
    ledger.record_death("deer2", "deer").unwrap();
    ledger.pickup("deer2").unwrap();
    let meal = ledger
        .craft("cook_roast_and_fish", TrophyStation::Cooking)
        .unwrap();
    assert_eq!(meal.quantity, 3);
    assert_eq!(ledger.inventory().get("roast_and_fish"), Some(&3));
    assert!(!ledger.inventory().contains_key("drop_meat_raw_cut"));
    assert!(!ledger.inventory().contains_key("drop_fish_fillet_raw"));
    ledger.consume("roast_and_fish").unwrap();
    assert_eq!(ledger.inventory().get("roast_and_fish"), Some(&2));
}
