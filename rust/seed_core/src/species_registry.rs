//! Species registry loader and deterministic lookup table.
//!
//! Parses the repository world registry `species.json` (array or wrapped object)
//! into strongly typed [`SpeciesRecord`] entries while preserving all additional
//! fields in `raw_extra`.
//!
//! M3 Wave 306A adds acyclic evolution DAG validation (`validate_evolution_dag`)
//! and T4 unique-seat, body-fit, and high-tier naming-rights metadata support.

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::collections::{BTreeMap, BTreeSet};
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

    /// Validate an evolution DAG against registered species and reject any cycle.
    pub fn validate_evolution_dag(
        &self,
        edges: &[SpeciesEvolutionEdgeSpec],
    ) -> Result<Vec<String>, SpeciesDagError> {
        if !self.is_empty() {
            for edge in edges {
                let from = edge.from_species.trim();
                let to = edge.to_species.trim();
                if from.is_empty() || to.is_empty() {
                    return Err(SpeciesDagError::EmptySpeciesId);
                }
                if !self.contains(from) {
                    return Err(SpeciesDagError::UnknownSpecies {
                        species_id: from.to_string(),
                    });
                }
                if !self.contains(to) {
                    return Err(SpeciesDagError::UnknownSpecies {
                        species_id: to.to_string(),
                    });
                }
            }
        }
        validate_evolution_dag(edges)
    }

    /// Extract optional M3 Wave 306A evolution metadata (T4 unique seat, body fit,
    /// high-tier naming rights) from a registered species record's `raw_extra`.
    pub fn evolution_metadata(&self, species_id: &str) -> Option<SpeciesEvolutionMeta> {
        let record = self.get(species_id)?;
        let extra = record.raw_extra.as_object();

        let tier = extra
            .and_then(|m| m.get("tier"))
            .and_then(Value::as_u64)
            .and_then(|v| u8::try_from(v).ok())
            .unwrap_or(1);

        let is_t4_unique_seat = extra
            .and_then(|m| m.get("is_t4_unique_seat").or_else(|| m.get("uniqueSeat")))
            .and_then(Value::as_bool)
            .unwrap_or(tier >= 4);

        let unique_seat_key = extra
            .and_then(|m| m.get("unique_seat_key").or_else(|| m.get("uniqueSeatKey")))
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(ToString::to_string)
            .or_else(|| {
                if is_t4_unique_seat {
                    Some(format!("seat_t4_{}", record.id))
                } else {
                    None
                }
            });

        let body_size = extra
            .and_then(|m| m.get("body_size").or_else(|| m.get("bodySize")))
            .and_then(Value::as_str)
            .map(BodySizeClass::from_label)
            .unwrap_or(BodySizeClass::Medium);

        let min_clearance_mm = extra
            .and_then(|m| m.get("min_clearance_mm").or_else(|| m.get("minClearanceMm")))
            .and_then(Value::as_u64)
            .and_then(|v| u32::try_from(v).ok())
            .unwrap_or_else(|| body_size.default_clearance_mm());

        let required_naming_tier = extra
            .and_then(|m| {
                m.get("required_naming_tier")
                    .or_else(|| m.get("requiredNamingTier"))
            })
            .and_then(Value::as_str)
            .map(NamingRightsTier::from_label)
            .unwrap_or(if tier >= 4 {
                NamingRightsTier::HighTierSovereign
            } else if tier >= 3 {
                NamingRightsTier::RegionalLord
            } else {
                NamingRightsTier::None
            });

        let required_jurisdiction = extra
            .and_then(|m| {
                m.get("required_jurisdiction")
                    .or_else(|| m.get("requiredJurisdiction"))
            })
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(ToString::to_string);

        Some(SpeciesEvolutionMeta {
            species_id: record.id.clone(),
            tier,
            is_t4_unique_seat,
            unique_seat_key,
            body_size,
            min_clearance_mm,
            required_habitats: record.tags.clone(),
            required_naming_tier,
            required_jurisdiction,
        })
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

// ============================================================================
// M3 Wave 306A: Acyclic Evolution DAG Validation & T4 / Body-Fit / Naming Meta
// ============================================================================

/// Errors returned by [`validate_evolution_dag`] and [`SpeciesMetadataTable`].
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum SpeciesDagError {
    #[error("species identifier in evolution edge must not be empty")]
    EmptySpeciesId,
    #[error("unknown species referenced in evolution DAG: '{species_id}'")]
    UnknownSpecies { species_id: String },
    #[error("cycle detected in species evolution DAG: {cycle:?}")]
    CycleDetected { cycle: Vec<String> },
    #[error("T4 unique-seat species '{species_id}' must declare a non-empty unique_seat_key")]
    InvalidT4UniqueSeat { species_id: String },
}

/// Physical size class governing habitat and body-fit clearance requirements.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
pub enum BodySizeClass {
    Tiny,
    Small,
    #[default]
    Medium,
    Large,
    Huge,
    Colossal,
}

impl BodySizeClass {
    /// Parse a size class label case-insensitively.
    pub fn from_label(label: &str) -> Self {
        match label.trim().to_ascii_lowercase().as_str() {
            "tiny" => Self::Tiny,
            "small" => Self::Small,
            "large" => Self::Large,
            "huge" => Self::Huge,
            "colossal" => Self::Colossal,
            _ => Self::Medium,
        }
    }

    /// Default minimum vertical/horizontal clearance in millimeters.
    pub fn default_clearance_mm(self) -> u32 {
        match self {
            Self::Tiny => 600,
            Self::Small => 1200,
            Self::Medium => 2000,
            Self::Large => 3200,
            Self::Huge => 5000,
            Self::Colossal => 8000,
        }
    }
}

/// Authority tier required to grant a true name for high-tier species evolutions.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
pub enum NamingRightsTier {
    #[default]
    None,
    LocalElder,
    RegionalLord,
    HighTierSovereign,
    WorldAuthority,
}

impl NamingRightsTier {
    /// Parse a naming rights tier label case-insensitively.
    pub fn from_label(label: &str) -> Self {
        match label.trim().to_ascii_lowercase().as_str() {
            "local_elder" | "localelder" => Self::LocalElder,
            "regional_lord" | "regionallord" => Self::RegionalLord,
            "high_tier_sovereign" | "hightiersovereign" | "sovereign" => Self::HighTierSovereign,
            "world_authority" | "worldauthority" => Self::WorldAuthority,
            _ => Self::None,
        }
    }

    /// Numeric tier rank (0..=4) for deterministic threshold comparisons.
    pub fn numeric_tier(self) -> u8 {
        match self {
            Self::None => 0,
            Self::LocalElder => 1,
            Self::RegionalLord => 2,
            Self::HighTierSovereign => 3,
            Self::WorldAuthority => 4,
        }
    }
}

/// M3 Wave 306A species evolution metadata: T4 unique seat, body-fit clearance,
/// and high-tier naming rights / jurisdiction requirements.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SpeciesEvolutionMeta {
    pub species_id: String,
    pub tier: u8,
    pub is_t4_unique_seat: bool,
    #[serde(default)]
    pub unique_seat_key: Option<String>,
    #[serde(default)]
    pub body_size: BodySizeClass,
    pub min_clearance_mm: u32,
    #[serde(default)]
    pub required_habitats: Vec<String>,
    #[serde(default)]
    pub required_naming_tier: NamingRightsTier,
    #[serde(default)]
    pub required_jurisdiction: Option<String>,
}

/// Directed species edge descriptor validated by [`validate_evolution_dag`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SpeciesEvolutionEdgeSpec {
    pub from_species: String,
    pub to_species: String,
}

impl SpeciesEvolutionEdgeSpec {
    /// Construct a new directed evolution edge specification.
    pub fn new(from_species: impl Into<String>, to_species: impl Into<String>) -> Self {
        Self {
            from_species: from_species.into(),
            to_species: to_species.into(),
        }
    }
}

/// Deterministic lookup table of [`SpeciesEvolutionMeta`] entries.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct SpeciesMetadataTable {
    entries: BTreeMap<String, SpeciesEvolutionMeta>,
}

impl SpeciesMetadataTable {
    /// Create an empty species evolution metadata table.
    pub fn new() -> Self {
        Self::default()
    }

    /// Register and validate a [`SpeciesEvolutionMeta`] entry.
    pub fn insert(&mut self, meta: SpeciesEvolutionMeta) -> Result<(), SpeciesDagError> {
        if meta.species_id.trim().is_empty() {
            return Err(SpeciesDagError::EmptySpeciesId);
        }
        if meta.is_t4_unique_seat
            && meta
                .unique_seat_key
                .as_deref()
                .map(str::trim)
                .unwrap_or("")
                .is_empty()
        {
            return Err(SpeciesDagError::InvalidT4UniqueSeat {
                species_id: meta.species_id,
            });
        }
        self.entries.insert(meta.species_id.clone(), meta);
        Ok(())
    }

    /// Look up metadata for a species identifier.
    pub fn get(&self, species_id: &str) -> Option<&SpeciesEvolutionMeta> {
        self.entries.get(species_id)
    }

    /// Return true when the species is configured as a T4 unique seat.
    pub fn is_t4_unique_seat(&self, species_id: &str) -> bool {
        self.entries
            .get(species_id)
            .is_some_and(|meta| meta.is_t4_unique_seat)
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum DagVisit {
    Unvisited,
    Visiting,
    Visited,
}

/// Validate that a set of species evolution edges forms a strict directed acyclic
/// graph (DAG), returning a deterministic topological ordering of species IDs.
///
/// Rejects self-loops and multi-node cycles with [`SpeciesDagError::CycleDetected`].
pub fn validate_evolution_dag(
    edges: &[SpeciesEvolutionEdgeSpec],
) -> Result<Vec<String>, SpeciesDagError> {
    let mut nodes: BTreeSet<&str> = BTreeSet::new();
    let mut adjacency: BTreeMap<&str, Vec<&str>> = BTreeMap::new();

    for edge in edges {
        let from = edge.from_species.trim();
        let to = edge.to_species.trim();
        if from.is_empty() || to.is_empty() {
            return Err(SpeciesDagError::EmptySpeciesId);
        }
        nodes.insert(from);
        nodes.insert(to);
        adjacency.entry(from).or_default().push(to);
    }

    for neighbors in adjacency.values_mut() {
        neighbors.sort_unstable();
        neighbors.dedup();
    }

    let mut states: BTreeMap<&str, DagVisit> = nodes
        .iter()
        .map(|&node| (node, DagVisit::Unvisited))
        .collect();
    let mut stack: Vec<&str> = Vec::new();
    let mut post_order: Vec<String> = Vec::with_capacity(nodes.len());

    for node in nodes {
        if states.get(node) == Some(&DagVisit::Unvisited) {
            dag_dfs(node, &adjacency, &mut states, &mut stack, &mut post_order)?;
        }
    }

    post_order.reverse();
    Ok(post_order)
}

fn dag_dfs<'a>(
    node: &'a str,
    adjacency: &BTreeMap<&'a str, Vec<&'a str>>,
    states: &mut BTreeMap<&'a str, DagVisit>,
    stack: &mut Vec<&'a str>,
    post_order: &mut Vec<String>,
) -> Result<(), SpeciesDagError> {
    states.insert(node, DagVisit::Visiting);
    stack.push(node);

    if let Some(neighbors) = adjacency.get(node) {
        for &next in neighbors {
            match states.get(next).copied().unwrap_or(DagVisit::Unvisited) {
                DagVisit::Visiting => {
                    let start = stack.iter().position(|&n| n == next).unwrap_or(0);
                    let mut cycle: Vec<String> =
                        stack[start..].iter().map(|&s| s.to_string()).collect();
                    cycle.push(next.to_string());
                    return Err(SpeciesDagError::CycleDetected { cycle });
                }
                DagVisit::Unvisited => {
                    dag_dfs(next, adjacency, states, stack, post_order)?;
                }
                DagVisit::Visited => {}
            }
        }
    }

    stack.pop();
    states.insert(node, DagVisit::Visited);
    post_order.push(node.to_string());
    Ok(())
}
