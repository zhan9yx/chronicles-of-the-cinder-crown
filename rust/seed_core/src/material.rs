//! Semantic material catalog loader and read-only lookup table.
//!
//! Aligns with `docs/architecture_research/semantic_material_table.json`.

use std::collections::BTreeMap;
use std::fs;
use std::path::Path;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum MaterialError {
    #[error("failed to read semantic material table: {0}")]
    Io(#[from] std::io::Error),
    #[error("failed to parse semantic material table JSON: {0}")]
    Json(#[from] serde_json::Error),
}

#[derive(Debug, Clone, serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SemanticMaterial {
    pub id: u16,
    pub key: String,
    pub density_kg_m3: f32,
    pub flammability01: f32,
    pub burn_temp_c: f32,
    pub conductivity01: f32,
    pub thermal_conductivity: f32,
    pub hardness01: f32,
    pub buoyancy_factor: f32,
    pub absorbency01: f32,
    pub fluid_permeable: bool,
    pub is_fluid_placeholder: bool,
    pub sound_group: String,
}

#[derive(Debug, Clone, serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SemanticMaterialTable {
    pub schema_version: u32,
    pub materials: Vec<SemanticMaterial>,
    #[serde(default)]
    pub aliases: BTreeMap<String, String>,
}

impl SemanticMaterialTable {
    /// Parse a semantic material table from a JSON string.
    pub fn from_json_str(json: &str) -> Result<Self, MaterialError> {
        let table: Self = serde_json::from_str(json)?;
        Ok(table)
    }

    /// Load and parse a semantic material table from a file on disk.
    pub fn from_file(path: impl AsRef<Path>) -> Result<Self, MaterialError> {
        let raw = fs::read_to_string(path)?;
        Self::from_json_str(&raw)
    }

    /// Look up a semantic material by its numeric ID.
    pub fn get_by_id(&self, id: u16) -> Option<&SemanticMaterial> {
        self.materials.iter().find(|mat| mat.id == id)
    }

    /// Resolve a canonical key or alias to a semantic material.
    pub fn resolve_key(&self, key_or_alias: &str) -> Option<&SemanticMaterial> {
        let trimmed = key_or_alias.trim();
        if trimmed.is_empty() {
            return None;
        }

        if let Some(canonical) = self.aliases.get(trimmed) {
            if let Some(mat) = self.find_exact_key(canonical) {
                return Some(mat);
            }
        }

        if let Some(mat) = self.find_exact_key(trimmed) {
            return Some(mat);
        }

        let lowered = trimmed.to_ascii_lowercase();
        if let Some(canonical) = self
            .aliases
            .iter()
            .find(|(alias, _)| alias.to_ascii_lowercase() == lowered)
            .map(|(_, target)| target.as_str())
        {
            if let Some(mat) = self.find_case_insensitive_key(canonical) {
                return Some(mat);
            }
        }

        self.find_case_insensitive_key(&lowered)
    }

    /// Built-in fallback table for offline simulation and unit tests.
    pub fn builtin_defaults() -> Self {
        let mut aliases = BTreeMap::new();
        aliases.insert("timber".to_string(), "wood".to_string());
        aliases.insert("oak".to_string(), "wood".to_string());
        aliases.insert("granite".to_string(), "stone".to_string());
        aliases.insert("steel".to_string(), "iron".to_string());
        aliases.insert("metal".to_string(), "iron".to_string());

        Self {
            schema_version: 1,
            materials: vec![
                SemanticMaterial {
                    id: 0,
                    key: "air".to_string(),
                    density_kg_m3: 1.2,
                    flammability01: 0.0,
                    burn_temp_c: 9999.0,
                    conductivity01: 0.0,
                    thermal_conductivity: 0.025,
                    hardness01: 0.0,
                    buoyancy_factor: 0.0,
                    absorbency01: 0.0,
                    fluid_permeable: true,
                    is_fluid_placeholder: false,
                    sound_group: "none".to_string(),
                },
                SemanticMaterial {
                    id: 1,
                    key: "stone".to_string(),
                    density_kg_m3: 2600.0,
                    flammability01: 0.0,
                    burn_temp_c: 1800.0,
                    conductivity01: 0.05,
                    thermal_conductivity: 2.2,
                    hardness01: 0.85,
                    buoyancy_factor: 0.0,
                    absorbency01: 0.05,
                    fluid_permeable: false,
                    is_fluid_placeholder: false,
                    sound_group: "stone".to_string(),
                },
                SemanticMaterial {
                    id: 2,
                    key: "wood".to_string(),
                    density_kg_m3: 650.0,
                    flammability01: 0.85,
                    burn_temp_c: 260.0,
                    conductivity01: 0.02,
                    thermal_conductivity: 0.14,
                    hardness01: 0.45,
                    buoyancy_factor: 1.35,
                    absorbency01: 0.35,
                    fluid_permeable: false,
                    is_fluid_placeholder: false,
                    sound_group: "wood".to_string(),
                },
                SemanticMaterial {
                    id: 3,
                    key: "iron".to_string(),
                    density_kg_m3: 7870.0,
                    flammability01: 0.0,
                    burn_temp_c: 1538.0,
                    conductivity01: 0.92,
                    thermal_conductivity: 80.0,
                    hardness01: 0.92,
                    buoyancy_factor: 0.0,
                    absorbency01: 0.0,
                    fluid_permeable: false,
                    is_fluid_placeholder: false,
                    sound_group: "metal".to_string(),
                },
                SemanticMaterial {
                    id: 4,
                    key: "water".to_string(),
                    density_kg_m3: 1000.0,
                    flammability01: 0.0,
                    burn_temp_c: 9999.0,
                    conductivity01: 0.78,
                    thermal_conductivity: 0.6,
                    hardness01: 0.0,
                    buoyancy_factor: 1.0,
                    absorbency01: 0.0,
                    fluid_permeable: true,
                    is_fluid_placeholder: true,
                    sound_group: "water".to_string(),
                },
                SemanticMaterial {
                    id: 5,
                    key: "ice".to_string(),
                    density_kg_m3: 917.0,
                    flammability01: 0.0,
                    burn_temp_c: 9999.0,
                    conductivity01: 0.12,
                    thermal_conductivity: 2.18,
                    hardness01: 0.35,
                    buoyancy_factor: 1.08,
                    absorbency01: 0.0,
                    fluid_permeable: false,
                    is_fluid_placeholder: false,
                    sound_group: "ice".to_string(),
                },
            ],
            aliases,
        }
    }

    fn find_exact_key(&self, key: &str) -> Option<&SemanticMaterial> {
        self.materials.iter().find(|mat| mat.key == key)
    }

    fn find_case_insensitive_key(&self, lowered: &str) -> Option<&SemanticMaterial> {
        self.materials
            .iter()
            .find(|mat| mat.key.to_ascii_lowercase() == lowered)
    }
}
