//! Deterministic creature harvest, pickup, and workshop transactions.

use crate::asset_id::{resolve_canonical_asset_id, was_trophy_species_key};
use crate::rng::SeedRng;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use std::sync::Arc;
use thiserror::Error;

const CATALOG_VERSION: u32 = 1;
const SAVE_VERSION: u32 = 1;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TrophyTaxonomy {
    Mammal,
    Avian,
    Fish,
    Crustacean,
    Shellfish,
    Reptile,
    Insect,
    Arachnid,
    Slime,
    Plant,
    Elemental,
    Construct,
    Humanoid,
    Drake,
    Amphibian,
    Mollusk,
    Spirit,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TrophyElement {
    Neutral,
    Fire,
    Frost,
    Volt,
    Water,
    Wind,
    Earth,
    Arcane,
    Shadow,
    Poison,
}

impl TrophyElement {
    pub fn from_combat_element(element: &str) -> Option<Self> {
        Some(match element {
            "fire" => Self::Fire,
            "frost" | "ice" => Self::Frost,
            "volt" | "lightning" => Self::Volt,
            "water" => Self::Water,
            "wind" => Self::Wind,
            "earth" => Self::Earth,
            "arcane" => Self::Arcane,
            "shadow" | "dark" => Self::Shadow,
            "poison" => Self::Poison,
            "neutral" | "physical" => Self::Neutral,
            _ => return None,
        })
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TrophyKind {
    Weapon,
    Armor,
    Dish,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TrophyStation {
    Forge,
    Cooking,
}

impl TrophyStation {
    pub fn from_id(station: &str) -> Result<Self, TrophyError> {
        match station {
            "forge" => Ok(Self::Forge),
            "cooking" => Ok(Self::Cooking),
            _ => Err(TrophyError::WrongStation),
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrophyStack {
    pub item_id: String,
    pub quantity: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrophySpecies {
    pub taxonomy: TrophyTaxonomy,
    pub tier: u8,
    pub element: TrophyElement,
    #[serde(default)]
    pub parts: Vec<TrophyStack>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrophyRecipe {
    pub id: String,
    #[serde(default)]
    pub name: String,
    pub station: TrophyStation,
    pub kind: TrophyKind,
    pub inputs: Vec<TrophyStack>,
    pub output: TrophyStack,
    pub asset_id: String,
    #[serde(default)]
    pub slot: String,
    #[serde(default)]
    pub weapon_class: String,
    pub effect: u32,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub resist_element: Option<TrophyElement>,
    #[serde(default)]
    pub source_species: Vec<String>,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrophyVisual {
    pub asset_id: String,
    pub status: String,
    #[serde(default)]
    pub name: String,
}

#[derive(Deserialize)]
struct TrophyCatalogFile {
    schema_version: u32,
    species: BTreeMap<String, TrophySpecies>,
    #[serde(default)]
    aliases: BTreeMap<String, String>,
    recipes: Vec<TrophyRecipe>,
    #[serde(default)]
    visuals: BTreeMap<String, TrophyVisual>,
}

#[derive(Debug, Clone)]
pub struct TrophyCatalog {
    species: BTreeMap<String, TrophySpecies>,
    aliases: BTreeMap<String, String>,
    recipes: BTreeMap<String, TrophyRecipe>,
    recipe_by_item: BTreeMap<String, String>,
    materials: BTreeSet<String>,
    visuals: BTreeMap<String, TrophyVisual>,
}

impl TrophyCatalog {
    pub fn from_json(json: &str) -> Result<Self, TrophyError> {
        let file: TrophyCatalogFile = serde_json::from_str(json)
            .map_err(|error| TrophyError::InvalidCatalog(error.to_string()))?;
        if file.schema_version != CATALOG_VERSION || file.species.is_empty() {
            return Err(TrophyError::InvalidCatalog(
                "unsupported version or empty species catalog".into(),
            ));
        }
        let mut materials = BTreeSet::new();
        for (species_id, species) in &file.species {
            if !valid_id(species_id)
                || !(1..=4).contains(&species.tier)
                || !valid_stacks(&species.parts)
            {
                return Err(TrophyError::InvalidCatalog(format!(
                    "invalid harvest profile for {species_id}"
                )));
            }
            let generic = species.generic_drops();
            if species
                .parts
                .iter()
                .any(|part| generic.contains_key(part.item_id.as_str()))
            {
                return Err(TrophyError::InvalidCatalog(format!(
                    "dedicated part overlaps a generic drop for {species_id}"
                )));
            }
            materials.extend(generic.into_keys().map(str::to_owned));
            materials.extend(species.parts.iter().map(|part| part.item_id.clone()));
        }
        for (alias, species_id) in &file.aliases {
            if !valid_id(alias)
                || !file.species.contains_key(species_id)
                || (file.species.contains_key(alias) && alias != species_id)
            {
                return Err(TrophyError::InvalidCatalog(format!(
                    "invalid alias {alias} -> {species_id}"
                )));
            }
        }

        let mut recipes = BTreeMap::new();
        let mut recipe_by_item = BTreeMap::new();
        for mut recipe in file.recipes {
            let valid_placement = match (recipe.kind, recipe.station) {
                (TrophyKind::Weapon, TrophyStation::Forge) => {
                    !recipe.slot.is_empty() && !recipe.weapon_class.is_empty()
                }
                (TrophyKind::Armor, TrophyStation::Forge) => !recipe.slot.is_empty(),
                (TrophyKind::Dish, TrophyStation::Cooking) => recipe.slot.is_empty(),
                _ => false,
            };
            if !valid_placement
                || !valid_id(&recipe.id)
                || !valid_id(&recipe.output.item_id)
                || !valid_id(&recipe.asset_id)
                || recipe.effect == 0
                || recipe.output.quantity == 0
                || recipe.inputs.is_empty()
                || !valid_stacks(&recipe.inputs)
                || recipe
                    .inputs
                    .iter()
                    .any(|stack| !materials.contains(&stack.item_id))
                || materials.contains(&recipe.output.item_id)
                || recipes.contains_key(&recipe.id)
                || recipe_by_item.contains_key(&recipe.output.item_id)
            {
                return Err(TrophyError::InvalidCatalog(format!(
                    "invalid recipe {}",
                    recipe.id
                )));
            }
            recipe
                .inputs
                .sort_by(|left, right| left.item_id.cmp(&right.item_id));
            recipe_by_item.insert(recipe.output.item_id.clone(), recipe.id.clone());
            recipes.insert(recipe.id.clone(), recipe);
        }

        Ok(Self {
            species: file.species,
            aliases: file.aliases,
            recipes,
            recipe_by_item,
            materials,
            visuals: file.visuals,
        })
    }

    pub fn resolve_species(&self, id: &str) -> Option<(&str, &TrophySpecies)> {
        let id = resolve_canonical_asset_id(id);
        let canonical = self.aliases.get(id).map_or(id, String::as_str);
        self.species
            .get_key_value(canonical)
            .map(|(key, profile)| (key.as_str(), profile))
    }

    pub fn recipes(&self) -> impl Iterator<Item = &TrophyRecipe> {
        self.recipes.values()
    }

    pub fn recipe_for_item(&self, item_id: &str) -> Option<&TrophyRecipe> {
        self.recipe_by_item
            .get(item_id)
            .and_then(|recipe_id| self.recipes.get(recipe_id))
    }

    pub fn is_material(&self, item_id: &str) -> bool {
        self.materials.contains(item_id)
    }

    pub fn visual(&self, item_id: &str) -> Option<&TrophyVisual> {
        self.visuals.get(item_id)
    }
}

fn valid_id(value: &str) -> bool {
    !value.is_empty()
        && value
            .bytes()
            .all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit() || byte == b'_')
}

fn valid_stacks(stacks: &[TrophyStack]) -> bool {
    let mut ids = BTreeSet::new();
    stacks.iter().all(|stack| {
        stack.quantity > 0 && valid_id(&stack.item_id) && ids.insert(stack.item_id.as_str())
    })
}

impl TrophySpecies {
    fn generic_drops(&self) -> BTreeMap<&'static str, bool> {
        use TrophyTaxonomy::*;
        let tier = usize::from(self.tier - 1);
        let meat = [
            "drop_meat_raw_cut",
            "drop_meat_prime_marbled",
            "drop_meat_gourmet_roastcut",
            "drop_meat_gourmet_roastcut",
        ][tier];
        let hide = [
            "drop_hide_rough_bundle",
            "drop_pelt_thick_fur_roll",
            "drop_pelt_apex_mane_mantle",
            "drop_pelt_apex_mane_mantle",
        ][tier];
        let bone = if self.tier < 3 {
            "drop_bone_femur_bundle"
        } else {
            "drop_skull_beast_trophy"
        };
        let fang = if self.tier < 3 {
            "drop_fang_curved_pair"
        } else {
            "drop_tusk_ivory_heavy"
        };
        let core = [
            "drop_core_raw_shard",
            "drop_core_faceted_gem",
            "drop_core_arcane_orb",
            "drop_core_apex_heartstone",
        ][tier];
        let poultry = if self.tier == 1 {
            "drop_poultry_drumstick_raw"
        } else {
            "drop_poultry_whole_bird_raw"
        };
        let fish = if self.tier == 1 {
            "drop_fish_fillet_raw"
        } else {
            "drop_fish_prime_steak"
        };

        let (guaranteed, optional): (&[&str], &[&str]) = match self.taxonomy {
            Mammal => (
                &[meat, hide, bone],
                &[
                    fang,
                    "drop_claw_talon_curved",
                    "drop_horn_ridged_single",
                    "drop_tallow_fat_jar",
                ],
            ),
            Avian => (
                &[
                    poultry,
                    "drop_egg_fresh_nest_cluster",
                    "drop_feather_bundle_plume",
                ],
                &["drop_claw_talon_curved"],
            ),
            Fish => (&[fish, "drop_scale_single_plate"], &[bone]),
            Crustacean => (
                &["drop_crustacean_claw_meat", "drop_carapace_chitin_shard"],
                &["drop_claw_talon_curved"],
            ),
            Shellfish | Mollusk => (
                &["drop_shellfish_pearl_meat"],
                &["drop_carapace_chitin_shard"],
            ),
            Reptile => (
                &[
                    "drop_egg_fresh_nest_cluster",
                    "drop_scale_single_plate",
                    fang,
                ],
                &["drop_horn_ridged_single"],
            ),
            Insect => (
                &["drop_carapace_chitin_shard"],
                &[
                    "drop_wing_membrane_folded",
                    "drop_stinger_venom_barb",
                    "drop_silk_spool_cocoon",
                ],
            ),
            Arachnid => (
                &["drop_carapace_chitin_shard", "drop_silk_spool_cocoon"],
                &["drop_stinger_venom_barb"],
            ),
            Slime => (&["drop_slime_gel_glob"], &[]),
            Plant => (&["drop_spore_cluster_glow"], &[]),
            Elemental | Construct | Spirit => (&[core, "drop_powder_elemental_pouch"], &[]),
            Humanoid => (&[bone], &[fang]),
            Drake => (
                &[
                    "drop_scale_single_plate",
                    "drop_wing_membrane_folded",
                    "drop_horn_ridged_single",
                ],
                &[fang, "drop_claw_talon_curved"],
            ),
            Amphibian => (&[meat, bone], &["drop_tallow_fat_jar"]),
        };
        let mut drops: BTreeMap<_, _> = optional.iter().map(|&id| (id, false)).collect();
        drops.extend(guaranteed.iter().map(|&id| (id, true)));
        match self.element {
            TrophyElement::Neutral => {}
            TrophyElement::Poison => {
                drops.insert("drop_gland_venom_vial", true);
                if matches!(self.taxonomy, Insect | Arachnid | Drake) {
                    drops.insert("drop_stinger_venom_barb", true);
                }
            }
            element => {
                drops.insert(core, true);
                drops.entry("drop_powder_elemental_pouch").or_insert(false);
                if matches!(
                    element,
                    TrophyElement::Fire
                        | TrophyElement::Frost
                        | TrophyElement::Volt
                        | TrophyElement::Water
                ) && !matches!(self.taxonomy, Elemental | Construct | Spirit)
                {
                    drops.insert("drop_sac_flame_frost_organ", false);
                }
            }
        }
        drops
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrophyDrop {
    pub item_id: String,
    pub quantity: u32,
    pub taxonomy: TrophyTaxonomy,
    pub tier: u8,
    pub element: TrophyElement,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrophyDeath {
    pub death_id: String,
    pub species_id: String,
    pub taxonomy: TrophyTaxonomy,
    pub tier: u8,
    pub element: TrophyElement,
    pub items: Vec<TrophyDrop>,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrophyEffects {
    pub healing: u32,
    pub defense: u32,
    pub power: u32,
    pub resist_element: Option<TrophyElement>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrophyItemRecord {
    pub recipe_id: String,
    pub item_id: String,
    pub quantity: u32,
    pub kind: TrophyKind,
    pub slot: String,
    pub weapon_class: String,
    pub effect: u32,
    pub effects: TrophyEffects,
}

impl TrophyRecipe {
    pub fn item_record(&self, quantity: u32) -> TrophyItemRecord {
        let mut effects = TrophyEffects::default();
        match self.kind {
            TrophyKind::Dish => effects.healing = self.effect,
            TrophyKind::Weapon => effects.power = self.effect,
            TrophyKind::Armor => {
                effects.defense = self.effect;
                effects.resist_element = self.resist_element;
            }
        }
        TrophyItemRecord {
            recipe_id: self.id.clone(),
            item_id: self.output.item_id.clone(),
            quantity,
            kind: self.kind,
            slot: self.slot.clone(),
            weapon_class: self.weapon_class.clone(),
            effect: self.effect,
            effects,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum TrophyEvent {
    Death {
        death: TrophyDeath,
    },
    Pickup {
        death_id: String,
    },
    Craft {
        station: TrophyStation,
        inputs: Vec<TrophyStack>,
        item: TrophyItemRecord,
    },
    Consume {
        item: TrophyItemRecord,
    },
    Equip {
        item: TrophyItemRecord,
    },
    Unequip {
        item: TrophyItemRecord,
    },
}

#[derive(Debug, Serialize, Deserialize)]
struct TrophySave {
    schema_version: u32,
    world_seed: i64,
    events: Vec<TrophyEvent>,
}

#[derive(Debug, PartialEq, Eq, Error)]
pub enum TrophyError {
    #[error("invalid trophy catalog: {0}")]
    InvalidCatalog(String),
    #[error("invalid trophy save: {0}")]
    InvalidSave(String),
    #[error("trophy replay diverged at event {0}")]
    ReplayMismatch(usize),
    #[error("invalid death id")]
    InvalidDeathId,
    #[error("creature death is already recorded")]
    DeathAlreadyRecorded,
    #[error("unknown species {0}")]
    UnknownSpecies(String),
    #[error("unknown death {0}")]
    UnknownDeath(String),
    #[error("loot was already picked up")]
    LootAlreadyPickedUp,
    #[error("unknown recipe {0}")]
    UnknownRecipe(String),
    #[error("wrong crafting station")]
    WrongStation,
    #[error("missing required quantity of {0}")]
    MissingIngredient(String),
    #[error("item count overflow for {0}")]
    QuantityOverflow(String),
    #[error("unknown crafted item {0}")]
    UnknownItem(String),
    #[error("item is incompatible with this action")]
    WrongItemKind,
    #[error("empty equipment slot {0}")]
    EmptyEquipmentSlot(String),
}

impl TrophyError {
    pub fn code(&self) -> &'static str {
        match self {
            Self::InvalidCatalog(_) => "invalid_catalog",
            Self::InvalidSave(_) => "invalid_save",
            Self::ReplayMismatch(_) => "replay_mismatch",
            Self::InvalidDeathId => "invalid_death_id",
            Self::DeathAlreadyRecorded => "death_already_recorded",
            Self::UnknownSpecies(_) => "unknown_species",
            Self::UnknownDeath(_) => "unknown_death",
            Self::LootAlreadyPickedUp => "loot_already_picked_up",
            Self::UnknownRecipe(_) => "unknown_recipe",
            Self::WrongStation => "wrong_station",
            Self::MissingIngredient(_) => "missing_ingredient",
            Self::QuantityOverflow(_) => "quantity_overflow",
            Self::UnknownItem(_) => "unknown_item",
            Self::WrongItemKind => "wrong_item_kind",
            Self::EmptyEquipmentSlot(_) => "empty_equipment_slot",
        }
    }
}

/// Owns all committed trophy transactions for one world. A death creates loot
/// off-inventory. A pickup claims that death exactly once.
#[derive(Debug)]
pub struct TrophyLedger {
    catalog: Arc<TrophyCatalog>,
    world_seed: i64,
    pending: BTreeMap<String, TrophyDeath>,
    picked_up: BTreeSet<String>,
    inventory: BTreeMap<String, u32>,
    equipment: BTreeMap<String, TrophyItemRecord>,
    events: Vec<TrophyEvent>,
}

impl TrophyLedger {
    pub fn new(catalog: TrophyCatalog, world_seed: i64) -> Self {
        Self::empty(Arc::new(catalog), world_seed)
    }

    fn empty(catalog: Arc<TrophyCatalog>, world_seed: i64) -> Self {
        Self {
            catalog,
            world_seed,
            pending: BTreeMap::new(),
            picked_up: BTreeSet::new(),
            inventory: BTreeMap::new(),
            equipment: BTreeMap::new(),
            events: Vec::new(),
        }
    }

    pub fn catalog(&self) -> &TrophyCatalog {
        &self.catalog
    }

    pub fn pending_loot(&self) -> impl Iterator<Item = &TrophyDeath> {
        self.pending.values()
    }

    pub fn inventory(&self) -> &BTreeMap<String, u32> {
        &self.inventory
    }

    pub fn equipment(&self) -> &BTreeMap<String, TrophyItemRecord> {
        &self.equipment
    }

    pub fn events(&self) -> &[TrophyEvent] {
        &self.events
    }

    pub fn record_death(
        &mut self,
        death_id: &str,
        species_id: &str,
    ) -> Result<TrophyDeath, TrophyError> {
        self.record_death_with_species_key(death_id, species_id, false)
    }

    fn record_death_with_species_key(
        &mut self,
        death_id: &str,
        species_id: &str,
        use_saved_species_key: bool,
    ) -> Result<TrophyDeath, TrophyError> {
        if death_id.trim().is_empty()
            || death_id.len() > 512
            || death_id.chars().any(char::is_control)
        {
            return Err(TrophyError::InvalidDeathId);
        }
        if self.pending.contains_key(death_id) || self.picked_up.contains(death_id) {
            return Err(TrophyError::DeathAlreadyRecorded);
        }
        let (canonical_species_id, profile) = self
            .catalog
            .resolve_species(species_id)
            .ok_or_else(|| TrophyError::UnknownSpecies(species_id.into()))?;
        // A v1 journal records the species key used for its original loot roll.
        // Keep that key during replay to verify the receipt and preserve claimed loot.
        let species_id = if use_saved_species_key {
            species_id
        } else {
            canonical_species_id
        };

        // An item has its own substream, so visitation order and neighboring rolls
        // cannot change the result for an existing item on this death.
        let rng = SeedRng::from_seed(self.world_seed as u64)
            .fork("trophy_death_v1", 0)
            .fork(species_id, 0)
            .fork(death_id, 0);
        let mut stacks = BTreeMap::new();
        for (item_id, guaranteed) in profile.generic_drops() {
            let mut roll = rng.fork(item_id, 0);
            if guaranteed || roll.range_i32(1, 100) <= 35 + i32::from(profile.tier) * 10 {
                let max_quantity = if guaranteed {
                    1 + i32::from(profile.tier) / 2
                } else {
                    1
                };
                stacks.insert(item_id, roll.range_i32(1, max_quantity) as u32);
            }
        }
        for part in &profile.parts {
            // An authored part has its own ID and a fixed quantity.
            stacks.insert(part.item_id.as_str(), part.quantity);
        }
        let death = TrophyDeath {
            death_id: death_id.into(),
            species_id: species_id.into(),
            taxonomy: profile.taxonomy,
            tier: profile.tier,
            element: profile.element,
            items: stacks
                .into_iter()
                .map(|(item_id, quantity)| TrophyDrop {
                    item_id: item_id.into(),
                    quantity,
                    taxonomy: profile.taxonomy,
                    tier: profile.tier,
                    element: profile.element,
                })
                .collect(),
        };
        self.pending.insert(death_id.into(), death.clone());
        self.events.push(TrophyEvent::Death {
            death: death.clone(),
        });
        Ok(death)
    }

    pub fn pickup(&mut self, death_id: &str) -> Result<TrophyDeath, TrophyError> {
        if self.picked_up.contains(death_id) {
            return Err(TrophyError::LootAlreadyPickedUp);
        }
        let death = self
            .pending
            .get(death_id)
            .ok_or_else(|| TrophyError::UnknownDeath(death_id.into()))?;
        let changes = death
            .items
            .iter()
            .map(|drop| {
                Ok((
                    drop.item_id.clone(),
                    self.increased_count(&drop.item_id, drop.quantity)?,
                ))
            })
            .collect::<Result<Vec<_>, TrophyError>>()?;
        let death = self
            .pending
            .remove(death_id)
            .ok_or_else(|| TrophyError::UnknownDeath(death_id.into()))?;
        self.inventory.extend(changes);
        self.picked_up.insert(death_id.into());
        self.events.push(TrophyEvent::Pickup {
            death_id: death_id.into(),
        });
        Ok(death)
    }

    pub fn craft(
        &mut self,
        recipe_id: &str,
        station: TrophyStation,
    ) -> Result<TrophyItemRecord, TrophyError> {
        let recipe = self
            .catalog
            .recipes
            .get(recipe_id)
            .ok_or_else(|| TrophyError::UnknownRecipe(recipe_id.into()))?;
        if recipe.station != station {
            return Err(TrophyError::WrongStation);
        }
        for stack in &recipe.inputs {
            self.require_count(&stack.item_id, stack.quantity)?;
        }
        let output_count = self.increased_count(&recipe.output.item_id, recipe.output.quantity)?;
        let item = recipe.item_record(recipe.output.quantity);
        let inputs = recipe.inputs.clone();
        for stack in &inputs {
            self.deduct(&stack.item_id, stack.quantity);
        }
        self.inventory.insert(item.item_id.clone(), output_count);
        self.events.push(TrophyEvent::Craft {
            station,
            inputs,
            item: item.clone(),
        });
        Ok(item)
    }

    pub fn consume(&mut self, item_id: &str) -> Result<TrophyItemRecord, TrophyError> {
        let item = self.crafted_item(item_id)?;
        if item.kind != TrophyKind::Dish {
            return Err(TrophyError::WrongItemKind);
        }
        self.require_count(item_id, 1)?;
        self.deduct(item_id, 1);
        self.events
            .push(TrophyEvent::Consume { item: item.clone() });
        Ok(item)
    }

    pub fn equip(&mut self, item_id: &str) -> Result<TrophyItemRecord, TrophyError> {
        let item = self.crafted_item(item_id)?;
        if item.kind == TrophyKind::Dish {
            return Err(TrophyError::WrongItemKind);
        }
        self.require_count(item_id, 1)?;
        if self.equipment.get(&item.slot) == Some(&item) {
            return Ok(item);
        }
        self.equipment.insert(item.slot.clone(), item.clone());
        self.events.push(TrophyEvent::Equip { item: item.clone() });
        Ok(item)
    }

    pub fn unequip(&mut self, slot: &str) -> Result<TrophyItemRecord, TrophyError> {
        let item = self
            .equipment
            .remove(slot)
            .ok_or_else(|| TrophyError::EmptyEquipmentSlot(slot.into()))?;
        self.events
            .push(TrophyEvent::Unequip { item: item.clone() });
        Ok(item)
    }

    pub fn mitigate_damage(&self, amount: f64, element: Option<TrophyElement>) -> f64 {
        if !amount.is_finite() || amount <= 0.0 {
            return 0.0;
        }
        let defense = self
            .equipment
            .values()
            .map(|item| {
                let defense = f64::from(item.effects.defense);
                let element_match = element.is_some() && item.effects.resist_element == element;
                if element_match {
                    defense * 2.0
                } else {
                    defense
                }
            })
            .sum::<f64>();
        (amount - defense).max(amount * 0.2)
    }

    pub fn snapshot_json(&self) -> Result<String, TrophyError> {
        #[derive(Serialize)]
        struct SaveView<'a> {
            schema_version: u32,
            world_seed: i64,
            events: &'a [TrophyEvent],
        }
        serde_json::to_string(&SaveView {
            schema_version: SAVE_VERSION,
            world_seed: self.world_seed,
            events: &self.events,
        })
        .map_err(|error| TrophyError::InvalidSave(error.to_string()))
    }

    /// Verify the entire journal before replacing the live ledger. Comparisons use
    /// gameplay records, so adding or baking visual assets does not invalidate saves.
    pub fn restore_json(&mut self, json: &str) -> Result<(), TrophyError> {
        let save: TrophySave = serde_json::from_str(json)
            .map_err(|error| TrophyError::InvalidSave(error.to_string()))?;
        if save.schema_version != SAVE_VERSION || save.world_seed != self.world_seed {
            return Err(TrophyError::InvalidSave(
                "version or world seed mismatch".into(),
            ));
        }
        let replay = Self::replay(Arc::clone(&self.catalog), save.world_seed, &save.events)?;
        *self = replay;
        Ok(())
    }

    fn replay(
        catalog: Arc<TrophyCatalog>,
        world_seed: i64,
        events: &[TrophyEvent],
    ) -> Result<Self, TrophyError> {
        let mut ledger = Self::empty(catalog, world_seed);
        for (index, event) in events.iter().enumerate() {
            let applied = match event {
                TrophyEvent::Death { death } => ledger
                    .record_death_with_species_key(
                        &death.death_id,
                        &death.species_id,
                        was_trophy_species_key(&death.species_id),
                    )
                    .map(|_| ()),
                TrophyEvent::Pickup { death_id } => ledger.pickup(death_id).map(|_| ()),
                TrophyEvent::Craft { station, item, .. } => {
                    ledger.craft(&item.recipe_id, *station).map(|_| ())
                }
                TrophyEvent::Consume { item } => ledger.consume(&item.item_id).map(|_| ()),
                TrophyEvent::Equip { item } => ledger.equip(&item.item_id).map(|_| ()),
                TrophyEvent::Unequip { item } => ledger.unequip(&item.slot).map(|_| ()),
            };
            if applied.is_err()
                || ledger.events.len() != index + 1
                || ledger.events.last() != Some(event)
            {
                return Err(TrophyError::ReplayMismatch(index));
            }
        }
        Ok(ledger)
    }

    fn crafted_item(&self, item_id: &str) -> Result<TrophyItemRecord, TrophyError> {
        self.catalog
            .recipe_for_item(item_id)
            .map(|recipe| recipe.item_record(1))
            .ok_or_else(|| TrophyError::UnknownItem(item_id.into()))
    }

    fn increased_count(&self, item_id: &str, quantity: u32) -> Result<u32, TrophyError> {
        self.inventory
            .get(item_id)
            .copied()
            .unwrap_or_default()
            .checked_add(quantity)
            .ok_or_else(|| TrophyError::QuantityOverflow(item_id.into()))
    }

    fn require_count(&self, item_id: &str, quantity: u32) -> Result<(), TrophyError> {
        if self.inventory.get(item_id).copied().unwrap_or_default() < quantity {
            return Err(TrophyError::MissingIngredient(item_id.into()));
        }
        Ok(())
    }

    fn deduct(&mut self, item_id: &str, quantity: u32) {
        if let Some(count) = self.inventory.get_mut(item_id) {
            *count -= quantity;
            if *count == 0 {
                self.inventory.remove(item_id);
            }
        }
    }
}
