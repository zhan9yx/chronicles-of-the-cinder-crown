use std::collections::{BTreeMap, BTreeSet};
use std::path::Path;

use serde::{Deserialize, Serialize};

use crate::world_assets::ReviewStatus;

use super::{valid_key, LandformError, MAX_DIAMETER_M, MIN_DIAMETER_M};

pub const LANDFORM_CATALOG_VERSION: u32 = 1;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LandformGenerator {
    Impact,
    Volcanic,
    Erosion,
    Karst,
    Glacial,
    Coastal,
    Hydrothermal,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LandformFeature {
    CraterFloor,
    RaisedRim,
    Ejecta,
    Cone,
    Caldera,
    LavaFlow,
    Canyon,
    Tributaries,
    Strata,
    Mesa,
    Sinkholes,
    Towers,
    Caves,
    Trough,
    Cirque,
    Moraines,
    SeaCliffs,
    Headlands,
    WaveCutPlatform,
    Reef,
    Terraces,
    Pools,
    Vents,
}

impl LandformFeature {
    pub fn generator(self) -> LandformGenerator {
        use LandformFeature::*;
        match self {
            CraterFloor | RaisedRim | Ejecta => LandformGenerator::Impact,
            Cone | Caldera | LavaFlow => LandformGenerator::Volcanic,
            Canyon | Tributaries | Strata | Mesa => LandformGenerator::Erosion,
            Sinkholes | Towers | Caves => LandformGenerator::Karst,
            Trough | Cirque | Moraines => LandformGenerator::Glacial,
            SeaCliffs | Headlands | WaveCutPlatform | Reef => LandformGenerator::Coastal,
            Terraces | Pools | Vents => LandformGenerator::Hydrothermal,
        }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct LandformRecipe {
    pub(super) asset_id: String,
    pub(super) diameter_m: [f64; 2],
    pub(super) profile: RecipeProfile,
    review_status: ReviewStatus,
}

impl LandformRecipe {
    pub fn asset_id(&self) -> &str {
        &self.asset_id
    }

    pub fn generator(&self) -> LandformGenerator {
        self.profile.generator
    }

    pub fn diameter_m(&self) -> [f64; 2] {
        self.diameter_m
    }

    pub fn features(&self) -> &[LandformFeature] {
        &self.profile.features
    }

    pub fn material_profile(&self) -> &str {
        &self.profile.material_profile
    }

    pub fn ecology_profile(&self) -> &str {
        &self.profile.ecology_profile
    }

    pub fn review_status(&self) -> ReviewStatus {
        self.review_status
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(super) struct RecipeProfile {
    pub generator: LandformGenerator,
    pub features: Vec<LandformFeature>,
    pub material_profile: String,
    pub ecology_profile: String,
}

impl RecipeProfile {
    pub(super) fn validate(&self) -> Result<(), &'static str> {
        if self.features.is_empty() {
            return Err("at least one generator feature is required");
        }
        if self
            .features
            .iter()
            .any(|f| f.generator() != self.generator)
        {
            return Err("features must belong to the declared generator");
        }
        if self.features.iter().collect::<BTreeSet<_>>().len() != self.features.len() {
            return Err("features must be unique");
        }
        if !valid_key(&self.material_profile) || !valid_key(&self.ecology_profile) {
            return Err("materialProfile and ecologyProfile must be stable identifiers");
        }
        Ok(())
    }
}

#[derive(Debug, Clone)]
pub struct LandformCatalog {
    recipes: BTreeMap<String, LandformRecipe>,
    local_ids: BTreeSet<String>,
}

impl LandformCatalog {
    /// Read the authored catalog from disk for tools and offline world generation.
    pub fn load(path: impl AsRef<Path>) -> Result<Self, LandformError> {
        Self::from_json_str(&std::fs::read_to_string(path)?)
    }

    /// Read the same authored catalog when a deployed build has no repository data directory.
    pub fn repository() -> Result<Self, LandformError> {
        Self::from_json_str(include_str!(
            "../../../../../data/worldgen/landforms/catalog.v1.json"
        ))
    }

    pub fn from_json_str(json: &str) -> Result<Self, LandformError> {
        let document: CatalogDocument = serde_json::from_str(json)?;
        if document.schema_version != LANDFORM_CATALOG_VERSION {
            return Err(LandformError::CatalogVersion(document.schema_version));
        }

        let mut recipes = BTreeMap::new();
        let mut local_ids = BTreeSet::new();
        for entry in document.entries {
            if !valid_key(&entry.asset_id) {
                return Err(entry.invalid("assetId must be a stable identifier"));
            }
            if recipes.contains_key(&entry.asset_id) || local_ids.contains(&entry.asset_id) {
                return Err(LandformError::DuplicateAsset(entry.asset_id));
            }
            match entry.scale_semantic {
                ScaleSemantic::WorldScale => {
                    if entry.preview_only_mesh
                        || entry.world_shape.is_some()
                        || entry.generator.is_some()
                        || entry.features.is_some()
                        || entry.material_profile.is_some()
                        || entry.ecology_profile.is_some()
                    {
                        return Err(entry.invalid("world_scale cannot define a macro recipe"));
                    }
                    local_ids.insert(entry.asset_id);
                }
                ScaleSemantic::LandformPrototype => {
                    let recipe = entry.into_recipe()?;
                    recipes.insert(recipe.asset_id.clone(), recipe);
                }
            }
        }
        Ok(Self { recipes, local_ids })
    }

    /// Local terrain stamps, embedded landmarks, and ecology clusters are not macro landforms.
    pub fn recipe(&self, asset_id: &str) -> Result<&LandformRecipe, LandformError> {
        if self.local_ids.contains(asset_id) {
            return Err(LandformError::NonMacro(asset_id.to_owned()));
        }
        self.recipes
            .get(asset_id)
            .ok_or_else(|| LandformError::UnknownAsset(asset_id.to_owned()))
    }

    pub fn recipes(&self) -> impl Iterator<Item = &LandformRecipe> {
        self.recipes.values()
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CatalogDocument {
    schema_version: u32,
    entries: Vec<CatalogEntry>,
}

#[derive(Deserialize)]
#[serde(rename_all = "snake_case")]
enum ScaleSemantic {
    LandformPrototype,
    WorldScale,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CatalogEntry {
    asset_id: String,
    scale_semantic: ScaleSemantic,
    preview_only_mesh: bool,
    review_status: ReviewStatus,
    generator: Option<LandformGenerator>,
    world_shape: Option<WorldShape>,
    features: Option<Vec<LandformFeature>>,
    material_profile: Option<String>,
    ecology_profile: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct WorldShape {
    diameter_m: [f64; 2],
}

impl CatalogEntry {
    fn invalid(&self, reason: &'static str) -> LandformError {
        LandformError::InvalidRecipe {
            asset_id: self.asset_id.clone(),
            reason,
        }
    }

    fn into_recipe(mut self) -> Result<LandformRecipe, LandformError> {
        if !self.preview_only_mesh {
            return Err(self.invalid("a macro prototype requires previewOnlyMesh: true"));
        }
        let Some(shape) = &self.world_shape else {
            return Err(self.invalid("worldShape.diameterM is required"));
        };
        let diameter_m = shape.diameter_m;
        let [min_m, max_m] = diameter_m;
        if !(MIN_DIAMETER_M..=MAX_DIAMETER_M).contains(&min_m)
            || !(min_m..=MAX_DIAMETER_M).contains(&max_m)
        {
            return Err(self.invalid("worldShape.diameterM requires 30 <= min <= max <= 1500"));
        }
        let Some(generator) = self.generator else {
            return Err(self.invalid("generator is required"));
        };
        let mut features = self.features.take().unwrap_or_default();
        features.sort_unstable();
        let profile = RecipeProfile {
            generator,
            features,
            material_profile: self.material_profile.take().unwrap_or_default(),
            ecology_profile: self.ecology_profile.take().unwrap_or_default(),
        };
        profile.validate().map_err(|reason| self.invalid(reason))?;
        Ok(LandformRecipe {
            asset_id: self.asset_id,
            diameter_m,
            profile,
            review_status: self.review_status,
        })
    }
}
