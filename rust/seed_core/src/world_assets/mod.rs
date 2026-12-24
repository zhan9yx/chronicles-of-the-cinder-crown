//! World tag index for the offline, versioned world-tags document.
//!
//! Queries are scoped to an exact category and consumer. In particular a
//! landform prototype is a generator reference, never a placeable mesh.
//! Selection is stateless. Persist the selected canonical ID for occupied
//! slots, and use rendezvous only when filling an unbound slot.

mod rendezvous;

use crate::prop_placement::fnv1a_64;
use rendezvous::Slot;
use serde::Deserialize;
use std::collections::BTreeMap;
use thiserror::Error;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ScaleSemantic {
    LandformPrototype,
    WorldScale,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum IntegrationMode {
    PreviewOnly,
    LandformGenerator,
    TerrainStamp,
    EmbeddedLandmark,
    EcologyCluster,
    BuildingLot,
    Socket,
    Actor,
    Wardrobe,
    Equipment,
    Vehicle,
    Atmosphere,
    Narrative,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ReviewStatus {
    PendingCloudReview,
    Reviewed,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Rarity {
    Common,
    Uncommon,
    Rare,
    Unique,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WorldAsset {
    pub asset_id: String,
    pub category: String,
    pub bounds_m: [f64; 3],
    pub scale_semantic: Option<ScaleSemantic>,
    pub preview_only_mesh: bool,
    pub review_status: ReviewStatus,
    pub world: WorldTags,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WorldTags {
    #[serde(deserialize_with = "Option::deserialize")]
    pub role: Option<String>,
    pub biomes: Vec<String>,
    pub cultures: Vec<String>,
    pub zones: Vec<String>,
    pub placement: Placement,
    pub integration: Integration,
    #[serde(deserialize_with = "Option::deserialize")]
    pub rarity: Option<Rarity>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Placement {
    #[serde(deserialize_with = "Option::deserialize")]
    pub surface: Option<String>,
    #[serde(deserialize_with = "Option::deserialize")]
    pub alignment: Option<String>,
    #[serde(deserialize_with = "Option::deserialize")]
    pub slope_max_deg: Option<f64>,
    #[serde(deserialize_with = "Option::deserialize")]
    pub min_spacing_m: Option<f64>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Integration {
    pub mode: IntegrationMode,
    #[serde(deserialize_with = "Option::deserialize")]
    pub base_profile: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Document {
    schema_version: u32,
    entries: Vec<WorldAsset>,
}

// Read the same category, role and placement vocabulary as the offline gate.
#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Dictionary {
    categories: BTreeMap<String, Category>,
    biomes: Vec<String>,
    cultures: Vec<String>,
    zones: Vec<String>,
    surfaces: Vec<String>,
    alignments: Vec<String>,
    base_profiles: Vec<String>,
}

#[derive(Deserialize)]
struct Category {
    roles: Vec<String>,
    modes: Vec<IntegrationMode>,
}

#[derive(Debug, Error)]
pub enum WorldAssetError {
    #[error("invalid world tag JSON: {0}")]
    Json(#[from] serde_json::Error),
    #[error("unsupported world tag schema {0}")]
    Schema(u32),
    #[error("world tag document contains no entries")]
    Empty,
    #[error("duplicate world asset ID: {0}")]
    DuplicateId(String),
    #[error("invalid world asset {id:?}: {reason}")]
    Invalid { id: String, reason: &'static str },
}

fn positive_bounds(bounds: [f64; 3]) -> bool {
    bounds.into_iter().all(|v| v.is_finite() && v > 0.0)
}

impl WorldAsset {
    fn valid_route(&self) -> bool {
        use IntegrationMode::*;
        let mode = self.world.integration.mode;
        if self.category == "biome_wonder" {
            return matches!(
                (self.scale_semantic, self.preview_only_mesh, mode),
                (
                    Some(ScaleSemantic::LandformPrototype),
                    true,
                    LandformGenerator
                ) | (
                    Some(ScaleSemantic::WorldScale),
                    false,
                    TerrainStamp | EmbeddedLandmark | EcologyCluster
                )
            );
        }
        self.scale_semantic.is_none()
            && mode != LandformGenerator
            && self.preview_only_mesh == (mode == PreviewOnly)
            && (self.world.role.as_deref() == Some("calibration")) == (mode == PreviewOnly)
    }

    fn validate(&self, dictionary: &Dictionary) -> Result<(), WorldAssetError> {
        let invalid = |reason| WorldAssetError::Invalid {
            id: self.asset_id.clone(),
            reason,
        };
        if !self
            .asset_id
            .starts_with(|c: char| c.is_ascii_alphanumeric())
            || !self.asset_id.bytes().all(|b| {
                b.is_ascii_lowercase() || b.is_ascii_digit() || matches!(b, b'_' | b'.' | b'-')
            })
        {
            return Err(invalid("missing or noncanonical ID"));
        }
        let category = dictionary
            .categories
            .get(&self.category)
            .ok_or_else(|| invalid("unknown category"))?;
        let tags = &self.world;
        if !self.valid_route()
            || !category.modes.contains(&tags.integration.mode)
            || (tags.role.as_deref() == Some("landform"))
                != (tags.integration.mode == IntegrationMode::LandformGenerator)
        {
            return Err(invalid(
                "category, scale, preview flag and consumer disagree",
            ));
        }
        let placement = &tags.placement;
        let reviewed = self.review_status == ReviewStatus::Reviewed;
        for (key, value, allowed) in [
            ("role", &tags.role, &category.roles),
            ("surface", &placement.surface, &dictionary.surfaces),
            ("alignment", &placement.alignment, &dictionary.alignments),
            (
                "baseProfile",
                &tags.integration.base_profile,
                &dictionary.base_profiles,
            ),
        ] {
            if value.as_ref().map_or(reviewed, |v| !allowed.contains(v)) {
                return Err(invalid(key));
            }
        }
        for (key, values, allowed) in [
            ("biomes", &tags.biomes, &dictionary.biomes),
            ("cultures", &tags.cultures, &dictionary.cultures),
            ("zones", &tags.zones, &dictionary.zones),
        ] {
            if (reviewed && values.is_empty())
                || values.iter().enumerate().any(|(i, v)| {
                    !allowed.contains(v)
                        || values[..i].contains(v)
                        || (values.len() > 1
                            && matches!(v.as_str(), "universal" | "not_applicable"))
                })
            {
                return Err(invalid(key));
            }
        }
        if reviewed && tags.rarity.is_none() {
            return Err(invalid("missing reviewed rarity"));
        }
        if !positive_bounds(self.bounds_m)
            || placement
                .slope_max_deg
                .is_some_and(|v| !(0.0..=90.0).contains(&v))
            || placement
                .min_spacing_m
                .is_some_and(|v| !v.is_finite() || v < 0.0)
        {
            return Err(invalid("invalid dimensions, slope or spacing"));
        }
        Ok(())
    }
}

/// Every supplied condition is mandatory except the two preferences.
/// Missing geometry cannot prove a fit. Bounds are unscaled XYZ metres in
/// the proposed orientation. A solver may query again with rotated extents.
#[derive(Debug, Clone)]
pub struct WorldAssetQuery<'a> {
    pub category: &'a str,
    pub mode: IntegrationMode,
    pub include_pending: bool,
    pub role: Option<&'a str>,
    pub zone: Option<&'a str>,
    pub surface: Option<&'a str>,
    pub alignment: Option<&'a str>,
    pub base_profile: Option<&'a str>,
    pub max_bounds_m: Option<[f64; 3]>,
    pub slope_deg: Option<f64>,
    pub available_spacing_m: Option<f64>,
    pub preferred_biome: Option<&'a str>,
    pub preferred_culture: Option<&'a str>,
}

impl<'a> WorldAssetQuery<'a> {
    pub fn new(category: &'a str, mode: IntegrationMode) -> Self {
        Self {
            category,
            mode,
            include_pending: false,
            role: None,
            zone: None,
            surface: None,
            alignment: None,
            base_profile: None,
            max_bounds_m: None,
            slope_deg: None,
            available_spacing_m: None,
            preferred_biome: None,
            preferred_culture: None,
        }
    }

    fn accepts(&self, asset: &WorldAsset) -> bool {
        let tags = &asset.world;
        let placement = &tags.placement;
        if asset.review_status != ReviewStatus::Reviewed && !self.include_pending
            || self.mode != tags.integration.mode
            || self.role.is_some_and(|v| tags.role.as_deref() != Some(v))
            || self
                .zone
                .is_some_and(|v| !tags.zones.iter().any(|z| z == v || z == "universal"))
            || self
                .surface
                .is_some_and(|v| placement.surface.as_deref() != Some(v))
            || self
                .alignment
                .is_some_and(|v| placement.alignment.as_deref() != Some(v))
            || self
                .base_profile
                .is_some_and(|v| tags.integration.base_profile.as_deref() != Some(v))
        {
            return false;
        }
        if let Some(max) = self.max_bounds_m {
            // The exhibition miniature says nothing about generated terrain.
            if asset.preview_only_mesh
                || !positive_bounds(max)
                || asset
                    .bounds_m
                    .into_iter()
                    .zip(max)
                    .any(|(extent, limit)| extent > limit)
            {
                return false;
            }
        }
        if let Some(slope) = self.slope_deg {
            if !placement
                .slope_max_deg
                .is_some_and(|max| (0.0..=max).contains(&slope))
            {
                return false;
            }
        }
        if let Some(spacing) = self.available_spacing_m {
            if !spacing.is_finite() || !placement.min_spacing_m.is_some_and(|min| spacing >= min) {
                return false;
            }
        }
        true
    }

    /// A rarity step halves the weight. Each exact affinity doubles it.
    /// Unknown and universal affinities remain neutral and eligible.
    fn weight(&self, tags: &WorldTags) -> u64 {
        let mut weight = match tags.rarity {
            Some(Rarity::Unique) => 1,
            Some(Rarity::Rare) => 2,
            Some(Rarity::Uncommon) => 4,
            Some(Rarity::Common) | None => 8,
        };
        for (preference, values) in [
            (self.preferred_biome, &tags.biomes),
            (self.preferred_culture, &tags.cultures),
        ] {
            if preference.is_some_and(|v| {
                !matches!(v, "" | "universal" | "not_applicable")
                    && values.iter().any(|item| item == v)
            }) {
                weight *= 2;
            }
        }
        weight
    }
}

#[derive(Debug, Clone, Copy)]
pub struct WorldAssetCandidate<'a> {
    pub asset: &'a WorldAsset,
    pub weight: u64,
}

#[derive(Debug)]
pub struct WorldAssetIndex {
    entries: Vec<WorldAsset>,
    // Each bucket preserves canonical ID order and caches ID hashes.
    by_category: BTreeMap<String, Vec<(usize, u64)>>,
}

impl WorldAssetIndex {
    pub fn from_json_str(json: &str) -> Result<Self, WorldAssetError> {
        let Document {
            schema_version,
            mut entries,
        } = serde_json::from_str(json)?;
        if schema_version != 1 {
            return Err(WorldAssetError::Schema(schema_version));
        }
        if entries.is_empty() {
            return Err(WorldAssetError::Empty);
        }
        let dictionary: Dictionary = serde_json::from_str(include_str!(
            "../../../../data/asset_standards/world_tag_dictionary.v1.json"
        ))?;
        #[derive(Deserialize)]
        struct Findings {
            findings: Vec<Finding>,
        }
        #[derive(Deserialize)]
        struct Finding {
            #[serde(rename = "assetId")]
            asset_id: String,
        }
        let blocked = serde_json::from_str::<Findings>(include_str!(
            "../../../../data/asset_standards/quality_findings.v1.json"
        ))?
        .findings
        .into_iter()
        .map(|row| row.asset_id)
        .collect::<std::collections::BTreeSet<_>>();
        entries.sort_unstable_by(|a, b| a.asset_id.cmp(&b.asset_id));
        let mut by_category = BTreeMap::<String, Vec<_>>::new();
        for (i, asset) in entries.iter().enumerate() {
            asset.validate(&dictionary)?;
            if i > 0 && entries[i - 1].asset_id == asset.asset_id {
                return Err(WorldAssetError::DuplicateId(asset.asset_id.clone()));
            }
            // Calibration bodies are available for explicit ID inspection,
            // never as world candidates, even in a draft preview.
            if asset.world.integration.mode == IntegrationMode::PreviewOnly
                || blocked.contains(&asset.asset_id)
            {
                continue;
            }
            by_category
                .entry(asset.category.clone())
                .or_default()
                .push((i, fnv1a_64(&asset.asset_id)));
        }
        Ok(Self {
            entries,
            by_category,
        })
    }

    pub fn len(&self) -> usize {
        self.entries.len()
    }

    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    /// Direct lookup includes unreviewed metadata for inspection.
    pub fn get(&self, asset_id: &str) -> Option<&WorldAsset> {
        let i = self
            .entries
            .binary_search_by(|row| row.asset_id.as_str().cmp(asset_id))
            .ok()?;
        self.entries.get(i)
    }

    fn eligible<'a, 'q>(
        &'a self,
        query: &'q WorldAssetQuery<'q>,
    ) -> impl Iterator<Item = (WorldAssetCandidate<'a>, u64)> + 'q
    where
        'a: 'q,
    {
        self.by_category
            .get(query.category)
            .into_iter()
            .flatten()
            .filter_map(move |&(index, hash)| {
                let asset = &self.entries[index];
                query.accepts(asset).then(|| {
                    (
                        WorldAssetCandidate {
                            asset,
                            weight: query.weight(&asset.world),
                        },
                        hash,
                    )
                })
            })
    }

    /// All hard matches in canonical ID order, including their effective weights.
    pub fn query_candidates(&self, query: &WorldAssetQuery<'_>) -> Vec<WorldAssetCandidate<'_>> {
        self.eligible(query)
            .map(|(candidate, _)| candidate)
            .collect()
    }

    /// Empty stable IDs and exhausted queries never trigger a fallback draw.
    pub fn select_candidate(
        &self,
        query: &WorldAssetQuery<'_>,
        world_seed: u64,
        stable_slot_id: &str,
    ) -> Option<WorldAssetCandidate<'_>> {
        self.select_candidate_where(query, world_seed, stable_slot_id, |_| true)
    }

    /// Apply consumer-side availability and geometry checks before ranking.
    pub fn select_candidate_where(
        &self,
        query: &WorldAssetQuery<'_>,
        world_seed: u64,
        stable_slot_id: &str,
        accepts: impl Fn(&WorldAsset) -> bool,
    ) -> Option<WorldAssetCandidate<'_>> {
        if stable_slot_id.trim().is_empty() {
            return None;
        }
        let slot = Slot::new(world_seed, stable_slot_id);
        self.eligible(query)
            .filter(|(candidate, _)| accepts(candidate.asset))
            .map(|(candidate, hash)| (candidate, slot.rank(hash, candidate.weight)))
            .min_by(|(a, rank_a), (b, rank_b)| {
                rank_a
                    .compare(rank_b)
                    .then_with(|| a.asset.asset_id.cmp(&b.asset.asset_id))
            })
            .map(|(candidate, _)| candidate)
    }
}
