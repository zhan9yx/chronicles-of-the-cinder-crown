//! GDExtension adapter for the authoritative trophy ledger.

use crate::character_motion_node::json_to_variant;
use godot::prelude::*;
use seed_core::serde_json::{json, Value};
use seed_core::trophy::{
    TrophyCatalog, TrophyDeath, TrophyElement, TrophyError, TrophyItemRecord, TrophyLedger,
    TrophyStation,
};

#[derive(GodotClass)]
pub struct SeedTrophyLedger {
    ledger: Option<TrophyLedger>,
}

#[godot_api]
impl IRefCounted for SeedTrophyLedger {
    fn init(_base: Base<RefCounted>) -> Self {
        Self { ledger: None }
    }
}

#[godot_api]
impl SeedTrophyLedger {
    #[func]
    fn configure(&mut self, catalog_json: GString, world_seed: i64) -> VarDictionary {
        match TrophyCatalog::from_json(&catalog_json.to_string()) {
            Ok(catalog) => {
                self.ledger = Some(TrophyLedger::new(catalog, world_seed));
                success()
            }
            Err(error) => failure(&error),
        }
    }

    #[func]
    fn record_death(&mut self, death_id: GString, species_id: GString) -> VarDictionary {
        let Some(ledger) = self.ledger.as_mut() else {
            return unavailable();
        };
        match ledger.record_death(&death_id.to_string(), &species_id.to_string()) {
            Ok(death) => death_view(ledger.catalog(), &death),
            Err(error) => failure(&error),
        }
    }

    #[func]
    fn pickup(&mut self, death_id: GString) -> VarDictionary {
        let Some(ledger) = self.ledger.as_mut() else {
            return unavailable();
        };
        match ledger.pickup(&death_id.to_string()) {
            Ok(death) => death_view(ledger.catalog(), &death),
            Err(error) => failure(&error),
        }
    }

    #[func]
    fn craft(&mut self, recipe_id: GString, station: GString) -> VarDictionary {
        self.change_item(|ledger| {
            let station = TrophyStation::from_id(&station.to_string())?;
            ledger.craft(&recipe_id.to_string(), station)
        })
    }

    #[func]
    fn consume(&mut self, item_id: GString) -> VarDictionary {
        self.change_item(|ledger| ledger.consume(&item_id.to_string()))
    }

    #[func]
    fn equip(&mut self, item_id: GString) -> VarDictionary {
        self.change_item(|ledger| ledger.equip(&item_id.to_string()))
    }

    #[func]
    fn unequip(&mut self, slot: GString) -> VarDictionary {
        self.change_item(|ledger| ledger.unequip(&slot.to_string()))
    }

    #[func]
    fn inventory(&self) -> VarDictionary {
        self.ledger
            .as_ref()
            .map(|ledger| dictionary(json!(ledger.inventory())))
            .unwrap_or_default()
    }

    #[func]
    fn equipment(&self) -> VarDictionary {
        let mut equipment = VarDictionary::new();
        if let Some(ledger) = &self.ledger {
            for (slot, item) in ledger.equipment() {
                equipment.set(slot.as_str(), &record_view(ledger.catalog(), item));
            }
        }
        equipment
    }

    #[func]
    fn pending_loot(&self) -> Array<VarDictionary> {
        let mut pending = Array::new();
        if let Some(ledger) = &self.ledger {
            for death in ledger.pending_loot() {
                pending.push(&death_view(ledger.catalog(), death));
            }
        }
        pending
    }

    #[func]
    fn recipes(&self) -> Array<VarDictionary> {
        let mut recipes = Array::new();
        if let Some(ledger) = &self.ledger {
            for recipe in ledger.catalog().recipes() {
                recipes.push(&dictionary(json!(recipe)));
            }
        }
        recipes
    }

    #[func]
    fn item(&self, item_id: GString) -> VarDictionary {
        let Some(ledger) = &self.ledger else {
            return unavailable();
        };
        let item_id = item_id.to_string();
        let quantity = ledger.inventory().get(&item_id).copied().unwrap_or(0);
        item_view(ledger.catalog(), &item_id, quantity)
    }

    #[func]
    fn items(&self) -> Array<VarDictionary> {
        let mut items = Array::new();
        if let Some(ledger) = &self.ledger {
            for (item_id, &quantity) in ledger.inventory() {
                items.push(&item_view(ledger.catalog(), item_id, quantity));
            }
        }
        items
    }

    #[func]
    fn mitigate_damage(&self, amount: f64, element: GString) -> f64 {
        let damage_type = TrophyElement::from_combat_element(&element.to_string());
        self.ledger
            .as_ref()
            .map_or(amount, |ledger| ledger.mitigate_damage(amount, damage_type))
    }

    #[func]
    fn snapshot_json(&self) -> GString {
        self.ledger
            .as_ref()
            .and_then(|ledger| ledger.snapshot_json().ok())
            .map(|json| GString::from(json.as_str()))
            .unwrap_or_default()
    }

    #[func]
    fn restore_json(&mut self, snapshot: GString) -> VarDictionary {
        let Some(ledger) = self.ledger.as_mut() else {
            return unavailable();
        };
        match ledger.restore_json(&snapshot.to_string()) {
            Ok(()) => success(),
            Err(error) => failure(&error),
        }
    }
}

impl SeedTrophyLedger {
    fn change_item(
        &mut self,
        change: impl FnOnce(&mut TrophyLedger) -> Result<TrophyItemRecord, TrophyError>,
    ) -> VarDictionary {
        let Some(ledger) = self.ledger.as_mut() else {
            return unavailable();
        };
        match change(ledger) {
            Ok(item) => record_view(ledger.catalog(), &item),
            Err(error) => failure(&error),
        }
    }
}

fn item_view(catalog: &TrophyCatalog, item_id: &str, quantity: u32) -> VarDictionary {
    if let Some(recipe) = catalog.recipe_for_item(item_id) {
        return record_view(catalog, &recipe.item_record(quantity));
    }
    if !catalog.is_material(item_id) {
        return failure(&TrophyError::UnknownItem(item_id.into()));
    }
    let mut item = dictionary(json!({
        "ok": true,
        "item_id": item_id,
        "quantity": quantity,
        "kind": "material",
    }));
    add_visual(&mut item, catalog, item_id, item_id, item_id);
    item
}

fn record_view(catalog: &TrophyCatalog, item: &TrophyItemRecord) -> VarDictionary {
    let mut record = dictionary(json!(item));
    record.set("ok", true);
    let recipe = catalog.recipe_for_item(&item.item_id);
    let default_asset = recipe.map_or(item.item_id.as_str(), |recipe| recipe.asset_id.as_str());
    let default_name = recipe
        .filter(|recipe| !recipe.name.is_empty())
        .map_or(item.item_id.as_str(), |recipe| recipe.name.as_str());
    add_visual(
        &mut record,
        catalog,
        &item.item_id,
        default_asset,
        default_name,
    );
    record
}

fn death_view(catalog: &TrophyCatalog, death: &TrophyDeath) -> VarDictionary {
    let mut drops: Array<VarDictionary> = Array::new();
    for drop in &death.items {
        let mut view = dictionary(json!(drop));
        add_visual(
            &mut view,
            catalog,
            &drop.item_id,
            &drop.item_id,
            &drop.item_id,
        );
        drops.push(&view);
    }
    let mut result = success();
    result.set("death_id", death.death_id.as_str());
    result.set("species_id", death.species_id.as_str());
    result.set("taxonomy", &json_to_variant(&json!(death.taxonomy)));
    result.set("tier", death.tier as i64);
    result.set("element", &json_to_variant(&json!(death.element)));
    result.set("items", &drops);
    result
}

fn add_visual(
    record: &mut VarDictionary,
    catalog: &TrophyCatalog,
    item_id: &str,
    default_asset: &str,
    default_name: &str,
) {
    let visual = catalog.visual(item_id);
    let asset_id = visual
        .filter(|entry| !entry.asset_id.is_empty())
        .map_or(default_asset, |entry| entry.asset_id.as_str());
    let name = visual
        .filter(|entry| !entry.name.is_empty())
        .map_or(default_name, |entry| entry.name.as_str());
    let status = visual
        .filter(|entry| !entry.status.is_empty())
        .map_or("pending", |entry| entry.status.as_str());
    record.set("asset_id", asset_id);
    record.set("visual_status", status);
    record.set("name", name);
}

fn dictionary(value: Value) -> VarDictionary {
    json_to_variant(&value).try_to().unwrap_or_default()
}

fn success() -> VarDictionary {
    dictionary(json!({"ok": true}))
}

fn failure(error: &TrophyError) -> VarDictionary {
    dictionary(json!({
        "ok": false,
        "error": error.code(),
        "reason": error.code(),
        "message": error.to_string(),
    }))
}

fn unavailable() -> VarDictionary {
    dictionary(json!({
        "ok": false,
        "error": "not_configured",
        "reason": "not_configured",
    }))
}
