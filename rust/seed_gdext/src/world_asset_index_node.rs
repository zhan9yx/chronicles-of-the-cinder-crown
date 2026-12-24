//! Read the reviewed world tags and expose the engine-neutral asset index.

use std::collections::{BTreeMap, BTreeSet};

use godot::prelude::*;
use seed_core::serde_json::{self, Value};
use seed_core::world_assets::{
    IntegrationMode, WorldAssetCandidate, WorldAssetIndex, WorldAssetQuery,
};

use crate::character_motion_node::{json_to_variant, simple_err_dict};

struct Snapshot {
    index: WorldAssetIndex,
    rows: BTreeMap<String, Value>,
}

#[derive(GodotClass)]
pub struct SeedWorldAssetIndex {
    snapshot: Option<Snapshot>,
}

#[godot_api]
impl IRefCounted for SeedWorldAssetIndex {
    fn init(_base: Base<RefCounted>) -> Self {
        Self { snapshot: None }
    }
}

#[godot_api]
impl SeedWorldAssetIndex {
    /// Replace the index only after validating the entire document.
    #[func]
    fn load_json(&mut self, document: GString) -> VarDictionary {
        let json = document.to_string();
        let index = match WorldAssetIndex::from_json_str(&json) {
            Ok(index) => index,
            Err(error) => return simple_err_dict("invalid_world_tags", &error.to_string()),
        };
        let mut document = match serde_json::from_str::<Value>(&json) {
            Ok(document) => document,
            Err(error) => return simple_err_dict("invalid_world_tags", &error.to_string()),
        };
        let Some(entries) = document["entries"].as_array_mut() else {
            return simple_err_dict("invalid_world_tags", "entries must be an array");
        };
        let mut rows = BTreeMap::new();
        for entry in entries.drain(..) {
            let Some(id) = entry["assetId"].as_str() else {
                return simple_err_dict("invalid_world_tags", "entry missing assetId");
            };
            rows.insert(id.to_owned(), entry);
        }
        let mut result = VarDictionary::new();
        result.set("ok", true);
        result.set("count", index.len() as i64);
        self.snapshot = Some(Snapshot { index, rows });
        result
    }

    /// Inspection includes draft entries. World queries require reviewed tags.
    #[func]
    fn get_entry(&self, id: GString) -> VarDictionary {
        self.snapshot
            .as_ref()
            .map(|snapshot| snapshot.row(&id.to_string()))
            .unwrap_or_default()
    }

    #[func]
    fn query_candidates(&self, values: VarDictionary) -> Array<VarDictionary> {
        let Some(snapshot) = &self.snapshot else {
            return Array::new();
        };
        let Some(ids) = candidate_ids(&values) else {
            return Array::new();
        };
        with_query(&values, |query| {
            let mut result = Array::new();
            for candidate in snapshot.index.query_candidates(query) {
                if ids
                    .as_ref()
                    .is_none_or(|ids| ids.contains(&candidate.asset.asset_id))
                {
                    result.push(&snapshot.candidate(candidate));
                }
            }
            result
        })
        .unwrap_or_default()
    }

    #[func]
    fn select_candidate(
        &self,
        values: VarDictionary,
        world_seed: i64,
        stable_slot_id: GString,
    ) -> VarDictionary {
        let Some(snapshot) = &self.snapshot else {
            return VarDictionary::new();
        };
        let Some(ids) = candidate_ids(&values) else {
            return VarDictionary::new();
        };
        with_query(&values, |query| {
            snapshot
                .index
                .select_candidate_where(
                    query,
                    world_seed as u64,
                    &stable_slot_id.to_string(),
                    |asset| ids.as_ref().is_none_or(|ids| ids.contains(&asset.asset_id)),
                )
                .map(|candidate| snapshot.candidate(candidate))
                .unwrap_or_default()
        })
        .unwrap_or_default()
    }
}

fn candidate_ids(values: &VarDictionary) -> Option<Option<BTreeSet<String>>> {
    let Some(raw) = values.get("candidate_ids") else {
        return Some(None);
    };
    let ids = raw.try_to::<PackedStringArray>().ok()?;
    Some(Some(
        ids.as_slice().iter().map(GString::to_string).collect(),
    ))
}

impl Snapshot {
    fn row(&self, id: &str) -> VarDictionary {
        self.rows
            .get(id)
            .and_then(|row| json_to_variant(row).try_to::<VarDictionary>().ok())
            .unwrap_or_default()
    }

    fn candidate(&self, candidate: WorldAssetCandidate<'_>) -> VarDictionary {
        let mut row = self.row(&candidate.asset.asset_id);
        row.set("weight", candidate.weight as i64);
        row
    }
}

fn with_query<T>(
    values: &VarDictionary,
    consume: impl FnOnce(&WorldAssetQuery<'_>) -> T,
) -> Option<T> {
    let category = text(values, "category").ok()??;
    let mode = text(values, "mode").ok()??;
    let mode = serde_json::from_value::<IntegrationMode>(Value::String(mode)).ok()?;
    let role = text(values, "role").ok()?;
    let zone = text(values, "zone").ok()?;
    let surface = text(values, "surface").ok()?;
    let alignment = text(values, "alignment").ok()?;
    let base_profile = text(values, "base_profile").ok()?;
    let biome = text(values, "preferred_biome").ok()?;
    let culture = text(values, "preferred_culture").ok()?;
    let bounds = values
        .get("max_bounds_m")
        .map(|value| value.try_to::<Vector3>())
        .transpose()
        .ok()?;
    let query = WorldAssetQuery {
        role: role.as_deref(),
        zone: zone.as_deref(),
        surface: surface.as_deref(),
        alignment: alignment.as_deref(),
        base_profile: base_profile.as_deref(),
        max_bounds_m: bounds.map(|v| [f64::from(v.x), f64::from(v.y), f64::from(v.z)]),
        slope_deg: number(values, "slope_deg").ok()?,
        available_spacing_m: number(values, "available_spacing_m").ok()?,
        preferred_biome: biome.as_deref(),
        preferred_culture: culture.as_deref(),
        ..WorldAssetQuery::new(&category, mode)
    };
    Some(consume(&query))
}

fn text(values: &VarDictionary, key: &str) -> Result<Option<String>, ()> {
    values
        .get(key)
        .map(|value| {
            value
                .try_to::<GString>()
                .map(|text| text.to_string())
                .map_err(|_| ())
        })
        .transpose()
}

fn number(values: &VarDictionary, key: &str) -> Result<Option<f64>, ()> {
    values
        .get(key)
        .map(|value| {
            value
                .try_to::<f64>()
                .or_else(|_| value.try_to::<i64>().map(|integer| integer as f64))
                .map_err(|_| ())
        })
        .transpose()
}
