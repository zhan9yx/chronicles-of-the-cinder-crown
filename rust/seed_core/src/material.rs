//! Semantic material catalog loader, read-only lookup table, and M2 physical/chemical
//! material property registry (`MaterialSpec`, `MaterialRegistry`).
//!
//! Aligns with `docs/architecture_research/semantic_material_table.json` (32 materials
//! including IDs 30=`eye_cornea`, 31=`eyelid_skin`, 32=`skin_living`).

use serde::{Deserialize, Serialize};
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

#[derive(Debug, Clone, Deserialize, Serialize)]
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

#[derive(Debug, Clone, Deserialize, Serialize)]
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

/// Water reference density (kg/m^3) used to determine whether oils or solids float.
pub const WATER_DENSITY_KG_M3: f32 = 1000.0;

/// Authoritative M2 physical and chemical material specification layered over
/// `SemanticMaterial`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MaterialSpec {
    pub id: u16,
    pub key: String,
    /// Bulk mass density (kg/m^3).
    pub density_kg_m3: f32,
    /// Minimum surface temperature for sustained ignition (deg C).
    pub ignition_temp_c: f32,
    /// Base combustion mass consumption rate when ignited (mg/s).
    pub burn_rate_mg_s: f32,
    /// Lower heating value of the fuel (MJ/kg; numerically equal to J/mg).
    pub fuel_energy_mj_kg: f32,
    /// Thermal conductivity (W/(m*K)).
    pub thermal_conductivity: f32,
    /// Normalized electrical conductivity in [0.0, 1.0].
    pub electrical_conductivity: f32,
    /// Normalized corrosion resistance in [0.0, 1.0] (1.0 = immune, 0.0 = rapid rust).
    pub corrosion_resistance_01: f32,
    /// Phase freezing point (deg C).
    pub freezing_point_c: f32,
    /// True if density < water (1000 kg/m^3) and the material floats on water (e.g. oil, wood, ice).
    pub oil_floating_density: bool,
    /// True if the material is a hydrocarbon oil capable of floating surface combustion.
    pub is_hydrocarbon_oil: bool,
    /// Normalized moisture absorption capacity in [0.0, 1.0].
    pub moisture_absorption_01: f32,
    /// Normalized flammability in [0.0, 1.0].
    pub flammability_01: f32,
    /// Specific heat capacity (J/(kg*K)).
    pub specific_heat_j_kg_k: f32,
    /// True when the semantic material represents a fluid placeholder (water, oil, magma).
    pub is_fluid: bool,
}

impl MaterialSpec {
    /// Derive an authoritative M2 `MaterialSpec` from a `SemanticMaterial` row.
    pub fn from_semantic(mat: &SemanticMaterial) -> Self {
        let key_lc = mat.key.to_ascii_lowercase();
        let is_oil = key_lc == "oil";
        let is_water = key_lc == "water";
        let is_ice_or_snow = key_lc == "ice" || key_lc == "snow";
        let is_magma = key_lc == "magma";

        let density = sanitize_non_negative(mat.density_kg_m3, 1000.0);
        let flammability = mat.flammability01.clamp(0.0, 1.0);
        let ignition_temp_c = if mat.burn_temp_c.is_finite() {
            mat.burn_temp_c
        } else {
            9999.0
        };

        let (burn_rate_mg_s, fuel_energy_mj_kg) = match key_lc.as_str() {
            "oil" => (180.0, 42.0),
            "thatch" => (220.0, 15.5),
            "foliage" => (195.0, 15.0),
            "fabric" => (140.0, 16.5),
            "silk" => (135.0, 16.0),
            "feather" => (150.0, 14.5),
            "fur" => (95.0, 14.0),
            "timber" | "wood" => (55.0, 17.5),
            "endgrain" => (48.0, 17.5),
            "scale" => (12.0, 10.0),
            "eyelid_skin" | "skin_living" => (8.0, 8.0),
            _ => {
                if flammability > 0.05 && !is_magma {
                    (flammability * 120.0, 15.0)
                } else {
                    (0.0, 0.0)
                }
            }
        };

        let corrosion_resistance_01 = match key_lc.as_str() {
            "iron" => 0.32,
            "forged_metal" => 0.42,
            "metal" => 0.38,
            "brass" => 0.78,
            "plaster" => 0.85,
            "stone" | "ashlar" | "tile" | "glass" | "glaze" | "emissive_rune" => 0.98,
            _ => 0.95,
        };

        let freezing_point_c = if is_water || is_ice_or_snow {
            0.0
        } else if is_oil {
            -25.0
        } else if is_magma {
            700.0
        } else {
            0.0
        };

        let specific_heat_j_kg_k = match key_lc.as_str() {
            "water" => 4186.0,
            "ice" | "snow" => 2100.0,
            "oil" => 2000.0,
            "timber" | "wood" | "endgrain" => 1700.0,
            "thatch" | "foliage" | "fabric" | "silk" | "fur" | "feather" => 1400.0,
            "iron" | "metal" | "forged_metal" => 450.0,
            "brass" => 380.0,
            "stone" | "ashlar" | "tile" | "glaze" | "glass" | "sand" | "soil" | "matte_voxel" => {
                840.0
            }
            "eye_cornea" | "eyelid_skin" | "skin_living" => 3500.0,
            "magma" => 1200.0,
            _ => 1000.0,
        };

        let oil_floating_density =
            density > 0.0 && density < WATER_DENSITY_KG_M3 && (is_oil || mat.buoyancy_factor > 0.0);

        Self {
            id: mat.id,
            key: mat.key.clone(),
            density_kg_m3: density,
            ignition_temp_c,
            burn_rate_mg_s,
            fuel_energy_mj_kg,
            thermal_conductivity: sanitize_non_negative(mat.thermal_conductivity, 0.5),
            electrical_conductivity: mat.conductivity01.clamp(0.0, 1.0),
            corrosion_resistance_01,
            freezing_point_c,
            oil_floating_density,
            is_hydrocarbon_oil: is_oil,
            moisture_absorption_01: mat.absorbency01.clamp(0.0, 1.0),
            flammability_01: flammability,
            specific_heat_j_kg_k,
            is_fluid: mat.is_fluid_placeholder,
        }
    }

    /// True if this material is a water-based surface/fluid that freezes at 0 deg C.
    pub fn is_water_like(&self) -> bool {
        let key_lc = self.key.to_ascii_lowercase();
        key_lc == "water" || key_lc == "ice" || key_lc == "snow"
    }
}

/// Authoritative M2 physical/chemical material registry layered over `SemanticMaterialTable`.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct MaterialRegistry {
    specs_by_id: BTreeMap<u16, MaterialSpec>,
    id_by_key: BTreeMap<String, u16>,
    aliases: BTreeMap<String, String>,
}

impl MaterialRegistry {
    /// Construct a `MaterialRegistry` from any `SemanticMaterialTable`.
    pub fn from_semantic_table(table: &SemanticMaterialTable) -> Self {
        let mut specs_by_id = BTreeMap::new();
        let mut id_by_key = BTreeMap::new();

        for mat in &table.materials {
            let spec = MaterialSpec::from_semantic(mat);
            id_by_key.insert(spec.key.to_ascii_lowercase(), spec.id);
            specs_by_id.insert(spec.id, spec);
        }

        let mut aliases = BTreeMap::new();
        for (alias, canonical) in &table.aliases {
            aliases.insert(alias.to_ascii_lowercase(), canonical.to_ascii_lowercase());
        }

        Self {
            specs_by_id,
            id_by_key,
            aliases,
        }
    }

    /// Load a `MaterialRegistry` directly from a `semantic_material_table.json` file.
    pub fn from_file(path: impl AsRef<Path>) -> Result<Self, MaterialError> {
        let table = SemanticMaterialTable::from_file(path)?;
        Ok(Self::from_semantic_table(&table))
    }

    /// Authoritative built-in 32-material registry matching
    /// `docs/architecture_research/semantic_material_table.json` (IDs 1..=32,
    /// including 30=`eye_cornea`, 31=`eyelid_skin`, 32=`skin_living`).
    pub fn builtin_32() -> Self {
        let table = SemanticMaterialTable {
            schema_version: 1,
            materials: builtin_32_semantic_materials(),
            aliases: builtin_32_aliases(),
        };
        Self::from_semantic_table(&table)
    }

    /// Look up a `MaterialSpec` by numeric material ID.
    pub fn get(&self, id: u16) -> Option<&MaterialSpec> {
        self.specs_by_id.get(&id)
    }

    /// Resolve a canonical key or alias (case-insensitive) to a `MaterialSpec`.
    pub fn resolve(&self, key_or_alias: &str) -> Option<&MaterialSpec> {
        let trimmed = key_or_alias.trim();
        if trimmed.is_empty() {
            return None;
        }
        let lowered = trimmed.to_ascii_lowercase();
        if let Some(canonical) = self.aliases.get(&lowered) {
            if let Some(&id) = self.id_by_key.get(canonical) {
                return self.specs_by_id.get(&id);
            }
        }
        self.id_by_key
            .get(&lowered)
            .and_then(|id| self.specs_by_id.get(id))
    }

    /// Number of registered materials.
    pub fn len(&self) -> usize {
        self.specs_by_id.len()
    }

    /// True if no materials are registered.
    pub fn is_empty(&self) -> bool {
        self.specs_by_id.is_empty()
    }

    /// Deterministic ascending-ID iterator over all registered material specs.
    pub fn iter(&self) -> impl Iterator<Item = &MaterialSpec> {
        self.specs_by_id.values()
    }

    /// True if the material ID is a hydrocarbon oil whose density is lower than water.
    pub fn is_oil_floating_on_water(&self, material_id: u16) -> bool {
        self.specs_by_id
            .get(&material_id)
            .map(|spec| spec.is_hydrocarbon_oil && spec.oil_floating_density)
            .unwrap_or(false)
    }
}

fn sanitize_non_negative(value: f32, fallback: f32) -> f32 {
    if value.is_finite() && value >= 0.0 {
        value
    } else {
        fallback
    }
}

#[allow(clippy::too_many_arguments)]
fn make_sem(
    id: u16,
    key: &str,
    density_kg_m3: f32,
    flammability01: f32,
    burn_temp_c: f32,
    conductivity01: f32,
    thermal_conductivity: f32,
    hardness01: f32,
    buoyancy_factor: f32,
    absorbency01: f32,
    fluid_permeable: bool,
    is_fluid_placeholder: bool,
    sound_group: &str,
) -> SemanticMaterial {
    SemanticMaterial {
        id,
        key: key.to_string(),
        density_kg_m3,
        flammability01,
        burn_temp_c,
        conductivity01,
        thermal_conductivity,
        hardness01,
        buoyancy_factor,
        absorbency01,
        fluid_permeable,
        is_fluid_placeholder,
        sound_group: sound_group.to_string(),
    }
}

fn builtin_32_semantic_materials() -> Vec<SemanticMaterial> {
    vec![
        make_sem(1, "unknown_solid", 1500.0, 0.0, 9999.0, 0.0, 1.0, 0.5, 0.0, 0.0, false, false, "stone"),
        make_sem(2, "stone", 2650.0, 0.0, 9999.0, 0.0, 2.4, 0.82, 0.0, 0.05, false, false, "stone"),
        make_sem(3, "ashlar", 2700.0, 0.0, 9999.0, 0.0, 2.5, 0.85, 0.0, 0.04, false, false, "stone"),
        make_sem(4, "plaster", 1450.0, 0.0, 9999.0, 0.0, 0.65, 0.42, 0.0, 0.28, false, false, "stone"),
        make_sem(5, "timber", 680.0, 0.72, 290.0, 0.02, 0.16, 0.48, 0.65, 0.35, false, false, "wood"),
        make_sem(6, "tile", 2100.0, 0.0, 9999.0, 0.0, 1.3, 0.68, 0.0, 0.08, false, false, "ceramic"),
        make_sem(7, "thatch", 220.0, 0.94, 210.0, 0.0, 0.07, 0.14, 0.75, 0.72, true, false, "foliage"),
        make_sem(8, "metal", 7800.0, 0.0, 9999.0, 0.92, 55.0, 0.9, 0.0, 0.0, false, false, "metal"),
        make_sem(9, "forged_metal", 7900.0, 0.0, 9999.0, 0.94, 52.0, 0.93, 0.0, 0.0, false, false, "metal"),
        make_sem(10, "brass", 8500.0, 0.0, 9999.0, 0.88, 109.0, 0.76, 0.0, 0.0, false, false, "metal"),
        make_sem(11, "iron", 7870.0, 0.0, 9999.0, 0.91, 80.0, 0.89, 0.0, 0.0, false, false, "metal"),
        make_sem(12, "fabric", 320.0, 0.85, 235.0, 0.0, 0.06, 0.1, 0.35, 0.88, true, false, "cloth"),
        make_sem(13, "silk", 260.0, 0.82, 240.0, 0.0, 0.05, 0.08, 0.4, 0.76, true, false, "cloth"),
        make_sem(14, "fur", 380.0, 0.68, 260.0, 0.0, 0.04, 0.16, 0.45, 0.62, false, false, "organic"),
        make_sem(15, "feather", 180.0, 0.76, 245.0, 0.0, 0.035, 0.12, 0.7, 0.25, false, false, "organic"),
        make_sem(16, "scale", 1350.0, 0.12, 520.0, 0.02, 0.35, 0.72, 0.08, 0.04, false, false, "chitin"),
        make_sem(17, "glass", 2500.0, 0.0, 9999.0, 0.0, 1.05, 0.62, 0.0, 0.0, false, false, "glass"),
        make_sem(18, "emissive_rune", 2400.0, 0.0, 9999.0, 0.65, 4.2, 0.78, 0.0, 0.0, false, false, "crystal"),
        make_sem(19, "water", 1000.0, 0.0, 9999.0, 0.55, 0.6, 0.0, 1.0, 1.0, true, true, "water"),
        make_sem(20, "oil", 880.0, 0.96, 180.0, 0.02, 0.15, 0.0, 0.88, 0.0, true, true, "water"),
        make_sem(21, "magma", 2800.0, 0.0, 1150.0, 0.4, 3.5, 0.1, 0.0, 0.0, true, true, "lava"),
        make_sem(22, "foliage", 360.0, 0.78, 250.0, 0.02, 0.12, 0.15, 0.5, 0.45, true, false, "foliage"),
        make_sem(23, "soil", 1550.0, 0.0, 9999.0, 0.08, 0.9, 0.28, 0.0, 0.65, true, false, "dirt"),
        make_sem(24, "sand", 1620.0, 0.0, 9999.0, 0.0, 0.75, 0.22, 0.0, 0.55, true, false, "sand"),
        make_sem(25, "ice", 917.0, 0.0, 9999.0, 0.05, 2.22, 0.52, 0.92, 0.0, false, false, "glass"),
        make_sem(26, "snow", 300.0, 0.0, 9999.0, 0.02, 0.25, 0.1, 0.6, 0.8, true, false, "snow"),
        make_sem(27, "glaze", 2350.0, 0.0, 9999.0, 0.0, 1.4, 0.74, 0.0, 0.01, false, false, "ceramic"),
        make_sem(28, "endgrain", 710.0, 0.68, 295.0, 0.02, 0.19, 0.54, 0.62, 0.42, false, false, "wood"),
        make_sem(29, "matte_voxel", 1650.0, 0.0, 9999.0, 0.0, 1.1, 0.55, 0.0, 0.08, false, false, "stone"),
        make_sem(30, "eye_cornea", 1060.0, 0.0, 9999.0, 0.12, 0.58, 0.25, 0.0, 0.0, false, false, "organic"),
        make_sem(31, "eyelid_skin", 1040.0, 0.05, 450.0, 0.08, 0.42, 0.2, 0.0, 0.15, false, false, "organic"),
        make_sem(32, "skin_living", 1050.0, 0.05, 450.0, 0.08, 0.45, 0.22, 0.0, 0.18, false, false, "organic"),
    ]
}

fn builtin_32_aliases() -> BTreeMap<String, String> {
    let pairs = [
        ("basalt", "stone"),
        ("cobble", "stone"),
        ("brick", "stone"),
        ("masonry", "ashlar"),
        ("flagstone", "ashlar"),
        ("wall", "plaster"),
        ("stucco", "plaster"),
        ("wood", "timber"),
        ("plank", "timber"),
        ("bark", "timber"),
        ("roof", "tile"),
        ("shingle", "tile"),
        ("slate", "tile"),
        ("copper", "brass"),
        ("bronze", "brass"),
        ("gold", "brass"),
        ("steel", "iron"),
        ("blackiron", "iron"),
        ("cloth", "fabric"),
        ("wool", "fabric"),
        ("linen", "fabric"),
        ("leather", "fur"),
        ("hide", "fur"),
        ("pelt", "fur"),
        ("coat", "fur"),
        ("chitin", "scale"),
        ("glass_window", "glass"),
        ("stained_glass", "glass"),
        ("translucent_glass", "glass"),
        ("emissive_glass", "emissive_rune"),
        ("emissive_lamp", "emissive_rune"),
        ("emissive_glow", "emissive_rune"),
        ("lantern", "emissive_rune"),
        ("glow", "emissive_rune"),
        ("water_surface", "water"),
        ("water_surface_jet", "water"),
        ("brine", "water"),
        ("quenching_oil", "oil"),
        ("tar", "oil"),
        ("lava", "magma"),
        ("molten", "magma"),
        ("leaf", "foliage"),
        ("leaves", "foliage"),
        ("moss", "foliage"),
        ("grass", "foliage"),
        ("dirt", "soil"),
        ("mud", "soil"),
        ("gravel", "sand"),
        ("ice_crystal", "ice"),
        ("frost_web", "ice"),
        ("ceramic", "glaze"),
        ("porcelain", "glaze"),
        ("creature_eye", "eye_cornea"),
        ("eye_iris", "eye_cornea"),
        ("eye_pupil", "eye_cornea"),
        ("cornea", "eye_cornea"),
        ("eyelid", "eyelid_skin"),
        ("eye_lid", "eyelid_skin"),
        ("skin", "skin_living"),
        ("flesh_living", "skin_living"),
        ("avatar_skin", "skin_living"),
    ];
    let mut map = BTreeMap::new();
    for (alias, canonical) in pairs {
        map.insert(alias.to_string(), canonical.to_string());
    }
    map
}
