//! Species registry loader and deterministic lookup table.
//!
//! Parses the repository world registry `species.json` (array or wrapped object)
//! into strongly typed [`SpeciesRecord`] entries while preserving all additional
//! fields in `raw_extra`.

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::collections::BTreeMap;
use std::fs;
use std::path::Path;
use thiserror::Error;

/// Errors returned when loading or parsing a [`SpeciesRegistry`].
#[derive(Debug, Error)]
pub enum SpeciesError {
    #[error("failed to read species registry file: {0}")]
    Io(#[from] std::io::Error),
    #[error("failed to parse species registry JSON: {0}")]
    Json(#[from] serde_json::Error),
    #[error("species registry JSON root must be an array or an object containing a species array")]
    InvalidRootFormat,
    #[error("species entry at index {index} must be a JSON object")]
    InvalidRecordFormat { index: usize },
    #[error("species entry at index {index} is missing a non-empty string id")]
    MissingId { index: usize },
    #[error("duplicate species id: {0}")]
    DuplicateId(String),
}

/// Canonical species entry parsed from `species.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SpeciesRecord {
    pub id: String,
    #[serde(default, alias = "nameZh")]
    pub name_zh: String,
    #[serde(default, alias = "kind")]
    pub category: String,
    #[serde(default)]
    pub social: String,
    #[serde(default)]
    pub tags: Vec<String>,
    #[serde(default)]
    pub raw_extra: Value,
}

/// Deterministic, read-only lookup table of registered world species.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct SpeciesRegistry {
    records: BTreeMap<String, SpeciesRecord>,
}

impl SpeciesRegistry {
    /// Parse a species registry from a JSON string.
    ///
    /// Accepts either a top-level JSON array of species objects (matching
    /// `src/content/world_registry/20_ecology/species.json`) or a top-level
    /// JSON object with a `"species"` or `"records"` array field.
    pub fn from_json_str(json: &str) -> Result<Self, SpeciesError> {
        let root: Value = serde_json::from_str(json)?;
        let items = extract_record_array(root)?;

        let mut records = BTreeMap::new();
        for (index, item) in items.into_iter().enumerate() {
            let record = parse_species_record(item, index)?;
            if records.contains_key(&record.id) {
                return Err(SpeciesError::DuplicateId(record.id));
            }
            records.insert(record.id.clone(), record);
        }

        Ok(Self { records })
    }

    /// Load and parse a species registry from a file path on disk.
    pub fn from_file(path: impl AsRef<Path>) -> Result<Self, SpeciesError> {
        let raw = fs::read_to_string(path)?;
        Self::from_json_str(&raw)
    }

    /// Look up a species record by its canonical identifier.
    pub fn get(&self, id: &str) -> Option<&SpeciesRecord> {
        self.records.get(id)
    }

    /// Return whether a species identifier exists in the registry.
    pub fn contains(&self, id: &str) -> bool {
        self.records.contains_key(id)
    }

    /// Return the total number of registered species.
    pub fn len(&self) -> usize {
        self.records.len()
    }

    /// Return true when no species are registered.
    pub fn is_empty(&self) -> bool {
        self.records.is_empty()
    }

    /// Return all registered species identifiers in deterministic lexical order.
    pub fn ids(&self) -> Vec<&str> {
        self.records.keys().map(String::as_str).collect()
    }

    /// Iterate over all registered species records in deterministic ID order.
    pub fn iter(&self) -> impl Iterator<Item = &SpeciesRecord> {
        self.records.values()
    }
}

fn extract_record_array(root: Value) -> Result<Vec<Value>, SpeciesError> {
    match root {
        Value::Array(items) => Ok(items),
        Value::Object(mut obj) => {
            if let Some(Value::Array(items)) = obj.remove("species") {
                Ok(items)
            } else if let Some(Value::Array(items)) = obj.remove("records") {
                Ok(items)
            } else {
                Err(SpeciesError::InvalidRootFormat)
            }
        }
        _ => Err(SpeciesError::InvalidRootFormat),
    }
}

fn parse_species_record(item: Value, index: usize) -> Result<SpeciesRecord, SpeciesError> {
    let mut obj = match item {
        Value::Object(map) => map,
        _ => return Err(SpeciesError::InvalidRecordFormat { index }),
    };

    let id = take_non_empty_string(&mut obj, &["id"]).ok_or(SpeciesError::MissingId { index })?;
    let name_zh = take_non_empty_string(&mut obj, &["name_zh", "nameZh", "name"]).unwrap_or_default();
    let category = take_non_empty_string(&mut obj, &["category", "kind"]).unwrap_or_default();
    let social = take_non_empty_string(&mut obj, &["social", "socialStructure", "social_structure"])
        .unwrap_or_default();

    let tags = match obj.remove("tags") {
        Some(val) => value_to_string_vec(&val),
        None => obj
            .get("habitats")
            .map(value_to_string_vec)
            .unwrap_or_default(),
    };

    Ok(SpeciesRecord {
        id,
        name_zh,
        category,
        social,
        tags,
        raw_extra: Value::Object(obj),
    })
}

fn take_non_empty_string(obj: &mut Map<String, Value>, keys: &[&str]) -> Option<String> {
    for key in keys {
        if let Some(val) = obj.remove(*key) {
            if let Some(s) = val.as_str() {
                let trimmed = s.trim();
                if !trimmed.is_empty() {
                    return Some(trimmed.to_string());
                }
            }
        }
    }
    None
}

fn value_to_string_vec(value: &Value) -> Vec<String> {
    match value {
        Value::Array(items) => items
            .iter()
            .filter_map(|v| v.as_str())
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(ToString::to_string)
            .collect(),
        Value::String(s) => {
            let trimmed = s.trim();
            if trimmed.is_empty() {
                Vec::new()
            } else {
                vec![trimmed.to_string()]
            }
        }
        _ => Vec::new(),
    }
}
