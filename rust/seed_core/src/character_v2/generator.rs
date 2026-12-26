//! Deterministic Cultural NPC Identity, Appearance & Diverse Wardrobe Generator
//! (WP-AC14, Astra §18).
//!
//! Guarantees:
//! - Isolated per-NPC appearance RNG streams (`face`, `body`, `hair`, `palette`,
//!   `wardrobe`, `accessory`) with ZERO mutation of legacy world RNG.
//! - Six-stage candidate filtering and integer-only multiplicative weighting:
//!   `W_i = W_culture * W_occupation * W_climate * W_wealth * W_rarity * W_diversity`.
//! - Canonical order invariance: generating `[A, B, C]` vs `[C, A, B]` produces
//!   bit-exact identical `AppearanceRecipeV2` + `EquipmentLoadout` for every NPC.
//! - Persistent exact identity recovery across reloads and late-joining residents.
//! - Honest capacity-exhaustion detection (`appearance_pool_exhausted`).

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use super::appearance::{
    compute_appearance_signature, derive_candidate_domain_seeds, derive_domain_seeds,
    make_safe_slug_instance_id, AccessoryOption, AppearanceError, AppearanceIdentityStore,
    BeardPresetEntry, CharacterGenerationCatalog, ClimateTag, CulturalPoolSpec,
    EyeIrisPaletteEntry, FacePresetEntry, GeneratedNpcIdentity, HairPaletteEntry,
    HairstylePresetEntry, IsolatedAppearanceRng, OutfitDefinition, PlayableRaceRigSpec,
    RegionalDyePalette, SkinPaletteEntry, UniformPolicy, WealthTier,
    DEFAULT_APPEARANCE_GENERATOR_VERSION,
};
use super::diversity::{
    audit_population_diversity, DiversityConfig, DiversityError, DiversityTracker,
    PoolCapacityReport, PopulationDiversityReport,
};
use super::types::{
    AppearanceRecipeV2, BodyArchetypeV2, BodyProfileRecipe, CharacterContractError,
    EquipmentLoadout, EquippedItemRef, HairCoexistenceState, HairRenderVariant, HostSlot,
    MountSlot, PaletteIdBundle, ShellLayer, SpeciesAttachmentKind, SpeciesAttachmentSpec,
    SurfaceMarkSpec, WornLayerMap, CANONICAL_RIG_VERSION_V2, CHARACTER_V2_SCHEMA_VERSION,
    HEIGHT_CM_MAX, HEIGHT_CM_MIN,
};
use super::{is_valid_slug, validate_appearance_recipe, validate_equipment_loadout};

/// Errors produced during NPC appearance and wardrobe generation.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum GenerationError {
    #[error(transparent)]
    Appearance(#[from] AppearanceError),
    #[error(transparent)]
    Diversity(#[from] DiversityError),
    #[error("unknown cultural wardrobe pool for culture='{culture_id}', role='{role}'")]
    UnknownCulturalPool { culture_id: String, role: String },
    #[error("duplicate stable_npc_id '{0}' inside settlement generation batch")]
    DuplicateNpcIdInBatch(String),
    #[error("invalid stable_npc_id '{0}': must satisfy canonical SlugId format")]
    InvalidNpcId(String),
    #[error(
        "no legal outfit candidates remain after 6-stage filtering for npc '{npc_id}' \
         (culture='{culture_id}', role='{role}', race='{race_id}')"
    )]
    NoLegalOutfits {
        npc_id: String,
        culture_id: String,
        role: String,
        race_id: String,
    },
    #[error("no legal visual presets for dimension '{dimension}' on race '{race_id}'")]
    NoLegalVisualPresets {
        dimension: &'static str,
        race_id: String,
    },
    #[error("generated recipe failed character_v2 contract validation: {0:?}")]
    RecipeContractViolation(Vec<CharacterContractError>),
    #[error("generated loadout failed character_v2 contract validation: {0:?}")]
    LoadoutContractViolation(Vec<CharacterContractError>),
}

/// Stage-6 named NPC story pin protecting plot characters' identity, race, and signature gear.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NamedNpcOverride {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub race_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub face_preset_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hairstyle_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub eyebrow_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub beard_id: Option<Option<String>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub forced_outfit_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub forced_dye_palette_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub forced_headwear_id: Option<Option<String>>,
}

/// Request describing a single NPC's deterministic cultural and contextual constraints.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NpcGenerationRequest {
    pub stable_npc_id: String,
    pub culture_id: String,
    pub role: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub race_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub subrace_id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub district_id: Option<String>,
    #[serde(default)]
    pub climate: ClimateTag,
    #[serde(default)]
    pub wealth: WealthTier,
    /// Stage-5 inventory constraint: `None` permits spawn-granted garments; `Some(set)` restricts
    /// outfit pieces to garments currently present in `set`.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub available_inventory_garment_ids: Option<BTreeSet<String>>,
    /// Stage-6 named NPC story pins.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub plot_override: Option<NamedNpcOverride>,
    /// Explicit story authorization to permit an identical visible twin signature.
    #[serde(default)]
    pub plot_authorized_twin: bool,
    /// Optional explicit generator version override (defaults to `DEFAULT_APPEARANCE_GENERATOR_VERSION`).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub generator_version: Option<u32>,
}

impl NpcGenerationRequest {
    pub fn new(
        stable_npc_id: impl Into<String>,
        culture_id: impl Into<String>,
        role: impl Into<String>,
    ) -> Self {
        Self {
            stable_npc_id: stable_npc_id.into(),
            culture_id: culture_id.into(),
            role: role.into(),
            race_id: None,
            subrace_id: None,
            district_id: None,
            climate: ClimateTag::Temperate,
            wealth: WealthTier::Common,
            available_inventory_garment_ids: None,
            plot_override: None,
            plot_authorized_twin: false,
            generator_version: None,
        }
    }

    pub fn with_race(mut self, race_id: impl Into<String>) -> Self {
        self.race_id = Some(race_id.into());
        self
    }

    pub fn with_district(mut self, district_id: impl Into<String>) -> Self {
        self.district_id = Some(district_id.into());
        self
    }

    pub fn with_climate(mut self, climate: ClimateTag) -> Self {
        self.climate = climate;
        self
    }

    pub fn with_wealth(mut self, wealth: WealthTier) -> Self {
        self.wealth = wealth;
        self
    }

    pub fn with_available_inventory(mut self, garment_ids: BTreeSet<String>) -> Self {
        self.available_inventory_garment_ids = Some(garment_ids);
        self
    }

    pub fn with_plot_override(mut self, plot_override: NamedNpcOverride) -> Self {
        self.plot_override = Some(plot_override);
        self
    }

    pub fn with_plot_authorized_twin(mut self, allowed: bool) -> Self {
        self.plot_authorized_twin = allowed;
        self
    }

    pub fn with_generator_version(mut self, version: u32) -> Self {
        self.generator_version = Some(version);
        self
    }
}

/// Output of a deterministic, order-invariant settlement population generation pass.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SettlementPopulationResult {
    pub population_id: String,
    pub identities_by_id: BTreeMap<String, GeneratedNpcIdentity>,
    pub ordered_identities: Vec<GeneratedNpcIdentity>,
    pub report: PopulationDiversityReport,
    pub store: AppearanceIdentityStore,
}

/// Deterministic cultural NPC appearance and wardrobe generator.
#[derive(Debug, Clone)]
pub struct NpcAppearanceGenerator {
    catalog: CharacterGenerationCatalog,
}

impl NpcAppearanceGenerator {
    /// Load and validate the bundled character catalogs from `data/characters/*.json`.
    pub fn bundled() -> Result<Self, GenerationError> {
        let catalog = CharacterGenerationCatalog::bundled()?;
        Ok(Self { catalog })
    }

    /// Construct a generator from a validated custom or test catalog.
    pub fn new(catalog: CharacterGenerationCatalog) -> Result<Self, GenerationError> {
        catalog.validate()?;
        Ok(Self { catalog })
    }

    pub fn catalog(&self) -> &CharacterGenerationCatalog {
        &self.catalog
    }

    fn resolve_pool(&self, culture_id: &str, role: &str) -> Result<&CulturalPoolSpec, GenerationError> {
        self.catalog
            .cultural_wardrobes
            .find_pool(culture_id, role)
            .ok_or_else(|| GenerationError::UnknownCulturalPool {
                culture_id: culture_id.to_string(),
                role: role.to_string(),
            })
    }

    fn resolve_race(
        &self,
        pool: &CulturalPoolSpec,
        request: &NpcGenerationRequest,
        body_rng: &mut IsolatedAppearanceRng,
    ) -> Result<&PlayableRaceRigSpec, GenerationError> {
        let explicit_race = request
            .plot_override
            .as_ref()
            .and_then(|o| o.race_id.as_deref())
            .or(request.race_id.as_deref());

        if let Some(race_id) = explicit_race {
            return self
                .catalog
                .rig_profiles
                .find_race(race_id)
                .ok_or_else(|| GenerationError::Appearance(AppearanceError::UnknownRace(race_id.to_string())));
        }

        let mut weighted_races: Vec<(&PlayableRaceRigSpec, u128)> = Vec::new();
        for rw in &pool.race_weights {
            if let Some(spec) = self.catalog.rig_profiles.find_race(&rw.race_id) {
                if rw.weight > 0 && race_allowed_by_pool(spec, pool) {
                    weighted_races.push((spec, u128::from(rw.weight)));
                }
            }
        }
        weighted_races.sort_by(|a, b| a.0.race_id.cmp(&b.0.race_id));

        if weighted_races.is_empty() {
            for spec in &self.catalog.rig_profiles.playable_races {
                if race_allowed_by_pool(spec, pool) {
                    weighted_races.push((spec, 1));
                }
            }
            weighted_races.sort_by(|a, b| a.0.race_id.cmp(&b.0.race_id));
        }

        let weights: Vec<u128> = weighted_races.iter().map(|(_, w)| *w).collect();
        let idx = body_rng
            .pick_weighted_index(&weights)
            .ok_or_else(|| GenerationError::NoLegalVisualPresets {
                dimension: "race",
                race_id: pool.culture_id.clone(),
            })?;
        Ok(weighted_races[idx].0)
    }

    fn filtered_skin_palettes<'a>(&'a self, race: &PlayableRaceRigSpec) -> Vec<&'a SkinPaletteEntry> {
        let race_specific: Vec<&SkinPaletteEntry> = self
            .catalog
            .palette_sets
            .skin_palettes
            .iter()
            .filter(|s| s.weight > 0 && s.allowed_race_ids.iter().any(|id| id == &race.race_id))
            .collect();
        let mut out = if !race_specific.is_empty() {
            race_specific
        } else {
            self.catalog
                .palette_sets
                .skin_palettes
                .iter()
                .filter(|s| {
                    s.weight > 0
                        && s.allowed_race_ids.is_empty()
                        && (s.allowed_parent_races.is_empty()
                            || s.allowed_parent_races.iter().any(|p| p == &race.parent_race_id))
                })
                .collect()
        };
        out.sort_by(|a, b| a.id.cmp(&b.id));
        out
    }

    fn filtered_hair_palettes<'a>(&'a self, race: &PlayableRaceRigSpec) -> Vec<&'a HairPaletteEntry> {
        let race_specific: Vec<&HairPaletteEntry> = self
            .catalog
            .palette_sets
            .hair_palettes
            .iter()
            .filter(|h| h.weight > 0 && h.allowed_race_ids.iter().any(|id| id == &race.race_id))
            .collect();
        let mut out = if !race_specific.is_empty() {
            race_specific
        } else {
            self.catalog
                .palette_sets
                .hair_palettes
                .iter()
                .filter(|h| {
                    h.weight > 0
                        && h.allowed_race_ids.is_empty()
                        && (h.allowed_parent_races.is_empty()
                            || h.allowed_parent_races.iter().any(|p| p == &race.parent_race_id))
                })
                .collect()
        };
        out.sort_by(|a, b| a.id.cmp(&b.id));
        out
    }

    fn filtered_iris_palettes<'a>(
        &'a self,
        race: &PlayableRaceRigSpec,
    ) -> Vec<&'a EyeIrisPaletteEntry> {
        let mut out: Vec<&EyeIrisPaletteEntry> = self
            .catalog
            .palette_sets
            .eye_iris_palettes
            .iter()
            .filter(|i| {
                i.weight > 0
                    && (i.allowed_parent_races.is_empty()
                        || i.allowed_parent_races.iter().any(|p| p == &race.parent_race_id))
            })
            .collect();
        out.sort_by(|a, b| a.id.cmp(&b.id));
        out
    }

    fn filtered_faces<'a>(&'a self, race: &PlayableRaceRigSpec) -> Vec<&'a FacePresetEntry> {
        let mut out: Vec<&FacePresetEntry> = self
            .catalog
            .palette_sets
            .face_presets
            .iter()
            .filter(|f| {
                f.weight > 0
                    && (f.allowed_parent_races.is_empty()
                        || f.allowed_parent_races.iter().any(|p| p == &race.parent_race_id))
            })
            .collect();
        out.sort_by(|a, b| a.id.cmp(&b.id));
        out
    }

    fn filtered_hairstyles<'a>(&'a self, culture_id: &str) -> Vec<&'a HairstylePresetEntry> {
        let mut out: Vec<&HairstylePresetEntry> = self
            .catalog
            .palette_sets
            .hairstyles
            .iter()
            .filter(|h| {
                h.weight > 0
                    && (h.culture_tags.is_empty()
                        || h.culture_tags.iter().any(|t| t == "all" || t == culture_id))
            })
            .collect();
        out.sort_by(|a, b| a.id.cmp(&b.id));
        out
    }

    fn filtered_beards<'a>(&'a self, race: &PlayableRaceRigSpec) -> Vec<&'a BeardPresetEntry> {
        let mut out: Vec<&BeardPresetEntry> = self
            .catalog
            .palette_sets
            .beards
            .iter()
            .filter(|b| {
                b.weight > 0
                    && (b.allowed_parent_races.is_empty()
                        || b.allowed_parent_races.iter().any(|p| p == &race.parent_race_id))
            })
            .collect();
        out.sort_by(|a, b| a.id.cmp(&b.id));
        out
    }

    fn filtered_dye_palettes<'a>(&'a self, pool: &CulturalPoolSpec) -> Vec<&'a RegionalDyePalette> {
        let mut out: Vec<&RegionalDyePalette> = pool
            .palette_sets
            .iter()
            .filter_map(|id| self.catalog.palette_sets.find_dye_palette(id))
            .filter(|p| p.weight > 0)
            .collect();
        out.sort_by(|a, b| a.id.cmp(&b.id));
        out.dedup_by(|a, b| a.id == b.id);
        out
    }

    fn filtered_accessory_options<'a>(
        &'a self,
        pool_key: Option<&str>,
        race: &PlayableRaceRigSpec,
        available_inventory: Option<&BTreeSet<String>>,
    ) -> Vec<&'a AccessoryOption> {
        let Some(key) = pool_key else {
            return Vec::new();
        };
        let Some(raw) = self.catalog.cultural_wardrobes.accessory_pools.get(key) else {
            return Vec::new();
        };
        let mut out: Vec<&AccessoryOption> = raw
            .iter()
            .filter(|opt| {
                if opt.weight == 0 {
                    return false;
                }
                if opt
                    .excluded_traits
                    .iter()
                    .any(|t| race.anatomical_traits.contains(t))
                {
                    return false;
                }
                if let (Some(inv), Some(gid)) = (available_inventory, &opt.garment_id) {
                    if !inv.contains(gid) {
                        return false;
                    }
                }
                true
            })
            .collect();
        out.sort_by(|a, b| a.garment_id.cmp(&b.garment_id));
        out
    }

    /// Six-stage legal outfit filtering + integer multiplicative weighting per Astra §18.2:
    /// `W_i = W_culture * W_occupation * W_climate * W_wealth * W_rarity * W_diversity`.
    fn filter_and_weight_outfits<'a>(
        &'a self,
        pool: &CulturalPoolSpec,
        race: &PlayableRaceRigSpec,
        request: &NpcGenerationRequest,
        recent_outfit_counts: Option<&BTreeMap<String, u32>>,
    ) -> Vec<(&'a OutfitDefinition, u128)> {
        // Stage 6: Named NPC plot pin overrides candidate pool when present.
        if let Some(forced_id) = request
            .plot_override
            .as_ref()
            .and_then(|o| o.forced_outfit_id.as_deref())
        {
            if let Some(def) = self.catalog.cultural_wardrobes.find_outfit(forced_id) {
                return vec![(def, 100)];
            }
        }

        let mut candidates: Vec<(&OutfitDefinition, u128)> = Vec::new();
        for entry in &pool.outfits {
            if entry.weight == 0 {
                continue;
            }
            let Some(def) = self.catalog.cultural_wardrobes.find_outfit(&entry.id) else {
                continue;
            };

            // Stage 1: Race and anatomical body capability filter.
            if !def.compatible_rig_profiles.is_empty()
                && !def
                    .compatible_rig_profiles
                    .iter()
                    .any(|p| p == "*" || p == &race.rig_profile_id)
            {
                continue;
            }
            if def
                .excluded_traits
                .iter()
                .any(|t| race.anatomical_traits.contains(t))
            {
                continue;
            }

            // Stage 2: Slot, clearance, and requiredSlots check.
            if !outfit_satisfies_required_slots(def, &pool.required_slots) {
                continue;
            }

            // Stage 5: Available inventory / spawn-grant filter.
            if let Some(inv) = &request.available_inventory_garment_ids {
                let required_pieces_available = def
                    .pieces
                    .iter()
                    .filter(|p| !p.optional)
                    .all(|p| inv.contains(&p.garment_id));
                if !required_pieces_available {
                    continue;
                }
            }

            // Stages 3 & 4: Integer multiplicative weighting (Astra §18.2).
            let w_culture: u128 = if def.culture_tags.is_empty()
                || def
                    .culture_tags
                    .iter()
                    .any(|c| c == &pool.culture_id || c == &pool.faction_id)
            {
                100
            } else {
                50
            };
            let w_occupation: u128 = u128::from(entry.weight);
            let w_climate: u128 = compute_climate_multiplier(def, request.climate);
            let w_wealth: u128 = compute_wealth_multiplier(def, request.wealth);
            let w_rarity: u128 = def.rarity.integer_weight_multiplier();
            let w_diversity: u128 = match (pool.uniform_policy, recent_outfit_counts) {
                (UniformPolicy::Uniform, _) => 100,
                (_, Some(counts)) => {
                    let seen = u128::from(counts.get(&def.id).copied().unwrap_or(0));
                    (100u128 / (1 + seen)).max(1)
                }
                (_, None) => 100,
            };

            let total_weight = w_culture
                .saturating_mul(w_occupation)
                .saturating_mul(w_climate)
                .saturating_mul(w_wealth)
                .saturating_mul(w_rarity)
                .saturating_mul(w_diversity);

            if total_weight > 0 {
                candidates.push((def, total_weight));
            }
        }

        // Canonical lexicographical order by outfit ID for cross-platform determinism (Astra §18.2).
        candidates.sort_by(|a, b| a.0.id.cmp(&b.0.id));
        candidates
    }

    /// Compute the exact combinatorial capacity of the legal visual space for a request's pool,
    /// enabling honest `appearance_pool_exhausted` reporting (Astra §18.3).
    pub fn evaluate_pool_capacity(
        &self,
        request: &NpcGenerationRequest,
    ) -> Result<PoolCapacityReport, GenerationError> {
        let pool = self.resolve_pool(&request.culture_id, &request.role)?;
        let races: Vec<&PlayableRaceRigSpec> = if let Some(explicit) = request
            .plot_override
            .as_ref()
            .and_then(|o| o.race_id.as_deref())
            .or(request.race_id.as_deref())
        {
            vec![self
                .catalog
                .rig_profiles
                .find_race(explicit)
                .ok_or_else(|| {
                    GenerationError::Appearance(AppearanceError::UnknownRace(explicit.to_string()))
                })?]
        } else {
            let mut list: Vec<&PlayableRaceRigSpec> = pool
                .race_weights
                .iter()
                .filter(|rw| rw.weight > 0)
                .filter_map(|rw| self.catalog.rig_profiles.find_race(&rw.race_id))
                .filter(|spec| race_allowed_by_pool(spec, pool))
                .collect();
            if list.is_empty() {
                list = self
                    .catalog
                    .rig_profiles
                    .playable_races
                    .iter()
                    .filter(|spec| race_allowed_by_pool(spec, pool))
                    .collect();
            }
            list.sort_by(|a, b| a.race_id.cmp(&b.race_id));
            list.dedup_by(|a, b| a.race_id == b.race_id);
            list
        };

        let mut total_effective = 0u128;
        let mut total_personal = 0u128;

        let mut face_set = BTreeSet::new();
        let mut hair_set = BTreeSet::new();
        let mut brow_set = BTreeSet::new();
        let mut beard_set = BTreeSet::new();
        let mut skin_set = BTreeSet::new();
        let mut iris_set = BTreeSet::new();
        let mut outfit_silhouettes = BTreeSet::new();
        let mut dye_set = BTreeSet::new();
        let mut head_acc_set = BTreeSet::new();
        let mut mark_set = BTreeSet::new();
        let mut body_shape_max = 0usize;

        let hairstyles = self.filtered_hairstyles(&pool.culture_id);
        let hair_count = if request
            .plot_override
            .as_ref()
            .and_then(|o| o.hairstyle_id.as_ref())
            .is_some()
        {
            1usize
        } else {
            for h in &hairstyles {
                hair_set.insert(h.id.as_str());
            }
            hair_set.len().max(1)
        };

        let brows: Vec<_> = self
            .catalog
            .palette_sets
            .eyebrows
            .iter()
            .filter(|b| b.weight > 0)
            .collect();
        let brow_count = if request
            .plot_override
            .as_ref()
            .and_then(|o| o.eyebrow_id.as_ref())
            .is_some()
        {
            1usize
        } else {
            for b in &brows {
                brow_set.insert(b.id.as_str());
            }
            brow_set.len().max(1)
        };

        for m in &self.catalog.palette_sets.surface_marks {
            if m.weight > 0 {
                mark_set.insert(m.id.as_deref().unwrap_or("none"));
            }
        }
        let mark_count = mark_set.len().max(1);

        let dyes = self.filtered_dye_palettes(pool);
        let dye_count = if request
            .plot_override
            .as_ref()
            .and_then(|o| o.forced_dye_palette_id.as_ref())
            .is_some()
        {
            1usize
        } else {
            for d in &dyes {
                dye_set.insert(d.id.as_str());
            }
            dye_set.len().max(1)
        };

        for race in &races {
            let faces = self.filtered_faces(race);
            let f_cnt = if request
                .plot_override
                .as_ref()
                .and_then(|o| o.face_preset_id.as_ref())
                .is_some()
            {
                1usize
            } else {
                for f in &faces {
                    face_set.insert(f.id.as_str());
                }
                faces.len()
            };

            let beards = self.filtered_beards(race);
            let b_cnt = if request
                .plot_override
                .as_ref()
                .and_then(|o| o.beard_id.as_ref())
                .is_some()
            {
                1usize
            } else {
                for b in &beards {
                    beard_set.insert(b.id.as_deref().unwrap_or("none"));
                }
                beards.len().max(1)
            };

            let skins = self.filtered_skin_palettes(race);
            for s in &skins {
                skin_set.insert(s.id.as_str());
            }

            let irises = self.filtered_iris_palettes(race);
            for i in &irises {
                iris_set.insert(i.id.as_str());
            }

            let body_shapes = count_distinct_body_shapes(race);
            if body_shapes > body_shape_max {
                body_shape_max = body_shapes;
            }

            let outfits = self.filter_and_weight_outfits(pool, race, request, None);
            let mut race_silhouettes = BTreeSet::new();
            for (o, _) in &outfits {
                race_silhouettes.insert(o.silhouette_tag.as_str());
                outfit_silhouettes.insert(o.silhouette_tag.as_str());
            }

            let head_opts = if pool.allow_accessory_variation {
                self.filtered_accessory_options(
                    pool.headwear_pool.as_deref(),
                    race,
                    request.available_inventory_garment_ids.as_ref(),
                )
            } else {
                Vec::new()
            };
            let face_opts = if pool.allow_accessory_variation {
                self.filtered_accessory_options(
                    pool.face_accessory_pool.as_deref(),
                    race,
                    request.available_inventory_garment_ids.as_ref(),
                )
            } else {
                Vec::new()
            };
            let outfit_has_optional_crown = outfits.iter().any(|(o, _)| {
                o.pieces
                    .iter()
                    .any(|p| p.optional && p.mount_slots.iter().any(|m| m.is_headwear_crown_slot()))
            });
            let head_cnt = if head_opts.is_empty() {
                if outfit_has_optional_crown {
                    2usize
                } else {
                    1usize
                }
            } else {
                for opt in &head_opts {
                    head_acc_set.insert(opt.garment_id.as_deref().unwrap_or("none"));
                }
                head_opts.len()
            };
            let face_acc_cnt = if face_opts.is_empty() {
                1usize
            } else {
                face_opts.len()
            };
            let combined_head_acc = head_cnt.saturating_mul(face_acc_cnt).max(1);

            let race_personal = (f_cnt as u128)
                .saturating_mul(hair_count as u128)
                .saturating_mul(brow_count as u128)
                .saturating_mul(b_cnt as u128)
                .saturating_mul(skins.len() as u128)
                .saturating_mul(irises.len() as u128)
                .saturating_mul(body_shapes as u128)
                .saturating_mul(combined_head_acc as u128)
                .saturating_mul(mark_count as u128);

            let race_full = race_personal
                .saturating_mul(race_silhouettes.len() as u128)
                .saturating_mul(dye_count as u128);

            total_personal = total_personal.saturating_add(race_personal);
            total_effective = total_effective.saturating_add(race_full);
        }

        Ok(PoolCapacityReport {
            culture_id: pool.culture_id.clone(),
            role: pool.role.clone(),
            race_count: races.len(),
            face_count: face_set.len().max(1),
            hair_count,
            brow_count,
            beard_count: beard_set.len().max(1),
            skin_palette_count: skin_set.len().max(1),
            iris_palette_count: iris_set.len().max(1),
            body_shape_count: body_shape_max.max(1),
            outfit_silhouette_count: outfit_silhouettes.len(),
            dye_palette_count: dye_count,
            head_accessory_count: head_acc_set.len().max(1),
            mark_count,
            effective_capacity: total_effective,
            personal_identity_capacity: total_personal,
        })
    }

    /// Deterministically generate candidate `candidate_index` for a single NPC using purely
    /// isolated appearance domain seeds (zero mutation of legacy world RNG).
    pub fn generate_candidate(
        &self,
        world_seed: &str,
        request: &NpcGenerationRequest,
        candidate_index: u32,
        recent_outfit_counts: Option<&BTreeMap<String, u32>>,
    ) -> Result<GeneratedNpcIdentity, GenerationError> {
        if !is_valid_slug(&request.stable_npc_id) {
            return Err(GenerationError::InvalidNpcId(request.stable_npc_id.clone()));
        }

        let gen_ver = request
            .generator_version
            .unwrap_or(DEFAULT_APPEARANCE_GENERATOR_VERSION);
        let base_seeds = derive_domain_seeds(world_seed, &request.stable_npc_id, gen_ver)?;
        let seeds = derive_candidate_domain_seeds(&base_seeds, candidate_index);
        let pool = self.resolve_pool(&request.culture_id, &request.role)?;

        let mut body_rng = IsolatedAppearanceRng::from_seed(seeds.body_seed);
        let mut face_rng = IsolatedAppearanceRng::from_seed(seeds.face_seed);
        let mut hair_rng = IsolatedAppearanceRng::from_seed(seeds.hair_seed);
        let mut palette_rng = IsolatedAppearanceRng::from_seed(seeds.palette_seed);
        let mut wardrobe_rng = IsolatedAppearanceRng::from_seed(seeds.wardrobe_seed);
        let mut accessory_rng = IsolatedAppearanceRng::from_seed(seeds.accessory_seed);

        // 1. Resolve race & body morph profile within rig_profiles.json legal bounds.
        let race = self.resolve_race(pool, request, &mut body_rng)?;
        let body_profile = sample_body_profile(race, &mut body_rng);
        let height_scale = f32::from(body_profile.height_permille) / 1000.0;
        let height_cm = ((race.reference_body_m.stature * height_scale * 100.0).round() as u16)
            .clamp(HEIGHT_CM_MIN, HEIGHT_CM_MAX);

        // 2. Resolve face preset, eyebrow, beard, surface marks (faceSeed + hairSeed).
        let faces = self.filtered_faces(race);
        let face_preset_id = if let Some(forced) = request
            .plot_override
            .as_ref()
            .and_then(|o| o.face_preset_id.as_ref())
        {
            forced.clone()
        } else {
            let weights: Vec<u128> = faces.iter().map(|f| u128::from(f.weight)).collect();
            let idx = face_rng.pick_weighted_index(&weights).ok_or_else(|| {
                GenerationError::NoLegalVisualPresets {
                    dimension: "face",
                    race_id: race.race_id.clone(),
                }
            })?;
            faces[idx].id.clone()
        };

        let mut eyebrows: Vec<_> = self
            .catalog
            .palette_sets
            .eyebrows
            .iter()
            .filter(|b| b.weight > 0)
            .collect();
        eyebrows.sort_by(|a, b| a.id.cmp(&b.id));
        let eyebrow_id = if let Some(forced) = request
            .plot_override
            .as_ref()
            .and_then(|o| o.eyebrow_id.as_ref())
        {
            forced.clone()
        } else {
            let weights: Vec<u128> = eyebrows.iter().map(|b| u128::from(b.weight)).collect();
            let idx = face_rng.pick_weighted_index(&weights).ok_or_else(|| {
                GenerationError::NoLegalVisualPresets {
                    dimension: "eyebrow",
                    race_id: race.race_id.clone(),
                }
            })?;
            eyebrows[idx].id.clone()
        };

        let hairstyles = self.filtered_hairstyles(&pool.culture_id);
        let hairstyle_id = if let Some(forced) = request
            .plot_override
            .as_ref()
            .and_then(|o| o.hairstyle_id.as_ref())
        {
            forced.clone()
        } else {
            let weights: Vec<u128> = hairstyles.iter().map(|h| u128::from(h.weight)).collect();
            let idx = hair_rng.pick_weighted_index(&weights).ok_or_else(|| {
                GenerationError::NoLegalVisualPresets {
                    dimension: "hairstyle",
                    race_id: race.race_id.clone(),
                }
            })?;
            hairstyles[idx].id.clone()
        };

        let beards = self.filtered_beards(race);
        let beard_id = if let Some(forced) = request
            .plot_override
            .as_ref()
            .and_then(|o| o.beard_id.as_ref())
        {
            forced.clone()
        } else if beards.is_empty() {
            None
        } else {
            let weights: Vec<u128> = beards.iter().map(|b| u128::from(b.weight)).collect();
            let idx = hair_rng.pick_weighted_index(&weights).unwrap_or(0);
            beards[idx].id.clone()
        };

        // Surface marks (scars, freckles, tattoos, warpaints).
        let mut mark_presets: Vec<_> = self
            .catalog
            .palette_sets
            .surface_marks
            .iter()
            .filter(|m| m.weight > 0)
            .collect();
        mark_presets.sort_by(|a, b| a.id.cmp(&b.id));
        let (tattoo_scar_id, marks, tattoo_hex, scar_hex) = if mark_presets.is_empty() {
            (None, Vec::new(), "#263b5e".to_string(), "#b17752".to_string())
        } else {
            let weights: Vec<u128> = mark_presets.iter().map(|m| u128::from(m.weight)).collect();
            let idx = face_rng.pick_weighted_index(&weights).unwrap_or(0);
            let chosen = mark_presets[idx];
            match &chosen.id {
                Some(mark_id) => {
                    let color_hex = self
                        .catalog
                        .palette_sets
                        .find_mark_palette(&chosen.color_id)
                        .map(|p| p.color_hex.clone())
                        .unwrap_or_else(|| "#b17752".to_string());
                    let spec = SurfaceMarkSpec {
                        id: mark_id.clone(),
                        kind: chosen.kind,
                        anchor: chosen.anchor.clone(),
                        color_id: chosen.color_id.clone(),
                        color_hex: Some(color_hex.clone()),
                    };
                    let t_hex = if chosen.kind == super::types::SurfaceMarkKind::Tattoo {
                        color_hex.clone()
                    } else {
                        "#263b5e".to_string()
                    };
                    let s_hex = if chosen.kind == super::types::SurfaceMarkKind::Scar {
                        color_hex
                    } else {
                        "#b17752".to_string()
                    };
                    (Some(mark_id.clone()), vec![spec], t_hex, s_hex)
                }
                None => (None, Vec::new(), "#263b5e".to_string(), "#b17752".to_string()),
            }
        };

        // 3. Resolve skin, hair, iris, brow, and regional fabric dye palettes (paletteSeed).
        let skins = self.filtered_skin_palettes(race);
        let skin_weights: Vec<u128> = skins.iter().map(|s| u128::from(s.weight)).collect();
        let skin = skins[palette_rng.pick_weighted_index(&skin_weights).ok_or_else(|| {
            GenerationError::NoLegalVisualPresets {
                dimension: "skin_palette",
                race_id: race.race_id.clone(),
            }
        })?];

        let hair_pals = self.filtered_hair_palettes(race);
        let hair_pal_weights: Vec<u128> = hair_pals.iter().map(|h| u128::from(h.weight)).collect();
        let hair_pal = hair_pals[palette_rng
            .pick_weighted_index(&hair_pal_weights)
            .ok_or_else(|| GenerationError::NoLegalVisualPresets {
                dimension: "hair_palette",
                race_id: race.race_id.clone(),
            })?];

        let irises = self.filtered_iris_palettes(race);
        let iris_weights: Vec<u128> = irises.iter().map(|i| u128::from(i.weight)).collect();
        let iris_pal = irises[palette_rng.pick_weighted_index(&iris_weights).ok_or_else(|| {
            GenerationError::NoLegalVisualPresets {
                dimension: "iris_palette",
                race_id: race.race_id.clone(),
            }
        })?];

        let mut brow_pals: Vec<_> = self
            .catalog
            .palette_sets
            .brow_palettes
            .iter()
            .filter(|b| b.weight > 0)
            .collect();
        brow_pals.sort_by(|a, b| a.id.cmp(&b.id));
        let (brow_pal_id, eyebrow_color_hex) = if brow_pals.is_empty() {
            (hair_pal.id.clone(), hair_pal.brow_color.clone())
        } else {
            let weights: Vec<u128> = brow_pals.iter().map(|b| u128::from(b.weight)).collect();
            let bp = brow_pals[palette_rng.pick_weighted_index(&weights).unwrap_or(0)];
            match &bp.color_hex {
                Some(hex) => (bp.id.clone(), hex.clone()),
                None => (hair_pal.id.clone(), hair_pal.brow_color.clone()),
            }
        };

        let dye_palettes = self.filtered_dye_palettes(pool);
        let dye_pal = if let Some(forced_dye) = request
            .plot_override
            .as_ref()
            .and_then(|o| o.forced_dye_palette_id.as_deref())
        {
            self.catalog
                .palette_sets
                .find_dye_palette(forced_dye)
                .ok_or_else(|| {
                    GenerationError::Appearance(AppearanceError::UnknownDyePalette(
                        forced_dye.to_string(),
                    ))
                })?
        } else {
            let weights: Vec<u128> = dye_palettes.iter().map(|d| u128::from(d.weight)).collect();
            let idx = palette_rng.pick_weighted_index(&weights).ok_or_else(|| {
                GenerationError::NoLegalVisualPresets {
                    dimension: "regional_dye_palette",
                    race_id: race.race_id.clone(),
                }
            })?;
            dye_palettes[idx]
        };

        // 4. Resolve species attachments cleanly from rig_profiles.json traits.
        let (ear_horn_attachment_id, species_attachments) =
            derive_species_attachments(race, &skin.skin_base, &hair_pal.hair_base);

        // 5. Populate canonical 15 per-instance palette channels.
        let mut palette_channels = BTreeMap::new();
        palette_channels.insert("skin_base".to_string(), skin.skin_base.clone());
        palette_channels.insert("skin_warm".to_string(), skin.skin_warm.clone());
        palette_channels.insert("skin_shadow".to_string(), skin.skin_shadow.clone());
        palette_channels.insert("hair_base".to_string(), hair_pal.hair_base.clone());
        palette_channels.insert("hair_highlight".to_string(), hair_pal.hair_highlight.clone());
        palette_channels.insert("iris_dark".to_string(), iris_pal.iris_dark.clone());
        palette_channels.insert("iris_bright".to_string(), iris_pal.iris_bright.clone());
        palette_channels.insert("brow".to_string(), eyebrow_color_hex.clone());
        palette_channels.insert("beard".to_string(), hair_pal.beard_color.clone());
        palette_channels.insert("tattoo".to_string(), tattoo_hex);
        palette_channels.insert("scar".to_string(), scar_hex);
        palette_channels.insert("fabric_primary".to_string(), dye_pal.fabric_primary.clone());
        palette_channels.insert("fabric_trim".to_string(), dye_pal.fabric_trim.clone());
        palette_channels.insert("leather".to_string(), dye_pal.leather.clone());
        palette_channels.insert("metal".to_string(), dye_pal.metal.clone());

        let recipe = AppearanceRecipeV2 {
            schema_version: CHARACTER_V2_SCHEMA_VERSION,
            actor_id: request.stable_npc_id.clone(),
            race_id: race.race_id.clone(),
            subrace_id: request.subrace_id.clone(),
            rig_version: CANONICAL_RIG_VERSION_V2.to_string(),
            rig_profile_id: Some(race.rig_profile_id.clone()),
            body_profile,
            height_scale,
            height_cm,
            face_preset_id,
            face_style: super::types::default_face_style(),
            eye_shape_id: None,
            nose_style_id: None,
            mouth_style_id: None,
            hairstyle_id: hairstyle_id.clone(),
            eyebrow_id,
            beard_id: beard_id.clone(),
            face_accessory_id: None,
            ear_horn_attachment_id,
            species_attachments,
            skin_tone_hex: skin.skin_base.clone(),
            hair_color_hex: hair_pal.hair_base.clone(),
            eye_iris_hex: iris_pal.iris_dark.clone(),
            eye_pupil_style: race.default_eye_pupil_style,
            eyebrow_color_hex,
            beard_color_hex: beard_id.as_ref().map(|_| hair_pal.beard_color.clone()),
            tattoo_scar_id,
            marks,
            palette_ids: Some(PaletteIdBundle {
                skin: skin.id.clone(),
                hair: hair_pal.id.clone(),
                iris: iris_pal.id.clone(),
                brow: brow_pal_id,
            }),
            palette_channels,
            cultural_wardrobe_seed: seeds.wardrobe_seed,
            generator_version: gen_ver,
            revision: 1,
        };

        validate_appearance_recipe(&recipe).map_err(GenerationError::RecipeContractViolation)?;

        // 6. Culturally weighted 6-stage outfit selection (wardrobeSeed).
        let weighted_outfits =
            self.filter_and_weight_outfits(pool, race, request, recent_outfit_counts);
        if weighted_outfits.is_empty() {
            return Err(GenerationError::NoLegalOutfits {
                npc_id: request.stable_npc_id.clone(),
                culture_id: request.culture_id.clone(),
                role: request.role.clone(),
                race_id: race.race_id.clone(),
            });
        }
        let outfit_weights: Vec<u128> = weighted_outfits.iter().map(|(_, w)| *w).collect();
        let chosen_idx = wardrobe_rng
            .pick_weighted_index(&outfit_weights)
            .ok_or_else(|| GenerationError::NoLegalOutfits {
                npc_id: request.stable_npc_id.clone(),
                culture_id: request.culture_id.clone(),
                role: request.role.clone(),
                race_id: race.race_id.clone(),
            })?;
        let outfit = weighted_outfits[chosen_idx].0;

        // 7. Assemble EquipmentLoadout with concentric L1..L4 slots + accessory variation (accessorySeed).
        let loadout = self.build_equipment_loadout(
            request,
            pool,
            race,
            outfit,
            dye_pal,
            &hairstyle_id,
            &mut accessory_rng,
        )?;
        validate_equipment_loadout(&loadout, &recipe)
            .map_err(GenerationError::LoadoutContractViolation)?;

        let signature =
            compute_appearance_signature(&recipe, &loadout, &outfit.silhouette_tag, &dye_pal.id);

        Ok(GeneratedNpcIdentity {
            stable_npc_id: request.stable_npc_id.clone(),
            culture_id: pool.culture_id.clone(),
            role: pool.role.clone(),
            district_id: request.district_id.clone(),
            uniform_policy: pool.uniform_policy,
            outfit_id: outfit.id.clone(),
            outfit_silhouette: outfit.silhouette_tag.clone(),
            dye_palette_id: dye_pal.id.clone(),
            plot_authorized_twin: request.plot_authorized_twin,
            candidate_index_selected: candidate_index,
            recipe,
            loadout,
            signature,
        })
    }

    #[allow(clippy::too_many_arguments)]
    fn build_equipment_loadout(
        &self,
        request: &NpcGenerationRequest,
        pool: &CulturalPoolSpec,
        race: &PlayableRaceRigSpec,
        outfit: &OutfitDefinition,
        dye: &RegionalDyePalette,
        hairstyle_id: &str,
        accessory_rng: &mut IsolatedAppearanceRng,
    ) -> Result<EquipmentLoadout, GenerationError> {
        let mut inventory_slots: BTreeMap<String, Option<String>> = BTreeMap::new();
        inventory_slots.insert("hair".to_string(), Some(hairstyle_id.to_string()));
        let mut worn_layers = WornLayerMap::default();
        let mut dye_channels = BTreeMap::new();
        dye_channels.insert("fabric_primary".to_string(), dye.fabric_primary.clone());
        dye_channels.insert("fabric_trim".to_string(), dye.fabric_trim.clone());
        dye_channels.insert("leather".to_string(), dye.leather.clone());
        dye_channels.insert("metal".to_string(), dye.metal.clone());

        let has_headwear_variation = pool.allow_accessory_variation && pool.headwear_pool.is_some();
        let forced_headwear = request
            .plot_override
            .as_ref()
            .and_then(|o| o.forced_headwear_id.as_ref());

        let mut inventory_slot_layers: BTreeMap<String, u8> = BTreeMap::new();
        let mut active_headwear: Option<(String, Vec<MountSlot>)> = None;

        for piece in &outfit.pieces {
            let is_crown = piece.mount_slots.iter().any(|m| m.is_headwear_crown_slot());
            if piece.optional {
                if is_crown && (has_headwear_variation || forced_headwear.is_some()) {
                    continue;
                }
                if let Some(inv) = &request.available_inventory_garment_ids {
                    if !inv.contains(&piece.garment_id) {
                        continue;
                    }
                }
                // Deterministic 65% probability for optional outfit cape/accessory layers.
                if accessory_rng.next_u64_bounded(100) >= 65 {
                    continue;
                }
            }

            let instance_id = make_safe_slug_instance_id(&request.stable_npc_id, &piece.garment_id);
            let item_ref = EquippedItemRef {
                item_instance_id: instance_id.clone(),
                garment_id: piece.garment_id.clone(),
                host_slot: piece.host_slot,
                mount_slots: piece.mount_slots.clone(),
                layer: piece.layer,
                dye_channels: dye_channels.clone(),
                hidden_by_override: false,
            };

            let slot_key = piece.host_slot.as_str().to_string();
            let prev_layer = inventory_slot_layers.get(&slot_key).copied().unwrap_or(0);
            if piece.layer.as_u8() >= prev_layer {
                inventory_slot_layers.insert(slot_key.clone(), piece.layer.as_u8());
                inventory_slots.insert(slot_key, Some(piece.garment_id.clone()));
            }

            let bucket = worn_layers.layer_map_mut(piece.layer);
            for &slot in &piece.mount_slots {
                bucket.insert(slot, item_ref.clone());
            }
            if is_crown {
                active_headwear = Some((instance_id, piece.mount_slots.clone()));
            }
        }

        // Optional headwear variation (strictly preserves recipe.hairstyle_id via HairCoexistenceState).
        if active_headwear.is_none() {
            if let Some(forced_hw) = forced_headwear {
                if let Some(gid) = forced_hw {
                    let instance_id = make_safe_slug_instance_id(&request.stable_npc_id, gid);
                    let item_ref = EquippedItemRef {
                        item_instance_id: instance_id.clone(),
                        garment_id: gid.clone(),
                        host_slot: HostSlot::HeadwearHat,
                        mount_slots: vec![MountSlot::Hat],
                        layer: ShellLayer::L2,
                        dye_channels: dye_channels.clone(),
                        hidden_by_override: false,
                    };
                    inventory_slots.insert("headwear_hat".to_string(), Some(gid.clone()));
                    worn_layers
                        .layer_map_mut(ShellLayer::L2)
                        .insert(MountSlot::Hat, item_ref);
                    active_headwear = Some((instance_id, vec![MountSlot::Hat]));
                }
            } else if has_headwear_variation {
                let options = self.filtered_accessory_options(
                    pool.headwear_pool.as_deref(),
                    race,
                    request.available_inventory_garment_ids.as_ref(),
                );
                if !options.is_empty() {
                    let weights: Vec<u128> = options.iter().map(|o| u128::from(o.weight)).collect();
                    if let Some(idx) = accessory_rng.pick_weighted_index(&weights) {
                        if let Some(gid) = &options[idx].garment_id {
                            let opt = options[idx];
                            let instance_id = make_safe_slug_instance_id(&request.stable_npc_id, gid);
                            let item_ref = EquippedItemRef {
                                item_instance_id: instance_id.clone(),
                                garment_id: gid.clone(),
                                host_slot: opt.host_slot,
                                mount_slots: opt.mount_slots.clone(),
                                layer: opt.layer,
                                dye_channels: dye_channels.clone(),
                                hidden_by_override: false,
                            };
                            inventory_slots
                                .insert(opt.host_slot.as_str().to_string(), Some(gid.clone()));
                            let bucket = worn_layers.layer_map_mut(opt.layer);
                            for &slot in &opt.mount_slots {
                                bucket.insert(slot, item_ref.clone());
                            }
                            if opt.mount_slots.iter().any(|m| m.is_headwear_crown_slot()) {
                                active_headwear = Some((instance_id, opt.mount_slots.clone()));
                            }
                        }
                    }
                }
            }
        }

        // Optional face accessory variation (glasses, goggles, earrings, masks).
        if pool.allow_accessory_variation && pool.face_accessory_pool.is_some() {
            let options = self.filtered_accessory_options(
                pool.face_accessory_pool.as_deref(),
                race,
                request.available_inventory_garment_ids.as_ref(),
            );
            if !options.is_empty() {
                let weights: Vec<u128> = options.iter().map(|o| u128::from(o.weight)).collect();
                if let Some(idx) = accessory_rng.pick_weighted_index(&weights) {
                    if let Some(gid) = &options[idx].garment_id {
                        let opt = options[idx];
                        let slot_free = opt
                            .mount_slots
                            .iter()
                            .all(|s| !worn_layers.layer_map(opt.layer).contains_key(s));
                        if slot_free {
                            let instance_id = make_safe_slug_instance_id(&request.stable_npc_id, gid);
                            let item_ref = EquippedItemRef {
                                item_instance_id: instance_id,
                                garment_id: gid.clone(),
                                host_slot: opt.host_slot,
                                mount_slots: opt.mount_slots.clone(),
                                layer: opt.layer,
                                dye_channels,
                                hidden_by_override: false,
                            };
                            inventory_slots
                                .insert(opt.host_slot.as_str().to_string(), Some(gid.clone()));
                            let bucket = worn_layers.layer_map_mut(opt.layer);
                            for &slot in &opt.mount_slots {
                                bucket.insert(slot, item_ref.clone());
                            }
                        }
                    }
                }
            }
        }

        let hair_state = match active_headwear {
            None => HairCoexistenceState {
                active_hairstyle_id: hairstyle_id.to_string(),
                render_variant: HairRenderVariant::Default,
                hidden_regions: Vec::new(),
                active_headwear_item_id: None,
            },
            Some((item_id, slots)) => {
                let (variant, hidden) = if slots.contains(&MountSlot::Helmet) {
                    (
                        HairRenderVariant::UnderHelmet,
                        vec!["scalp_crown".to_string(), "scalp_sides".to_string()],
                    )
                } else if slots.contains(&MountSlot::Hat) {
                    (HairRenderVariant::UnderHat, vec!["scalp_crown".to_string()])
                } else {
                    (HairRenderVariant::Default, Vec::new())
                };
                HairCoexistenceState {
                    active_hairstyle_id: hairstyle_id.to_string(),
                    render_variant: variant,
                    hidden_regions: hidden,
                    active_headwear_item_id: Some(item_id),
                }
            }
        };

        Ok(EquipmentLoadout {
            schema_version: CHARACTER_V2_SCHEMA_VERSION,
            actor_id: request.stable_npc_id.clone(),
            revision: 1,
            inventory_slots,
            worn_layers,
            hair_state,
            cosmetic_overrides: BTreeMap::new(),
        })
    }

    /// Stateless deterministic single-NPC generation (`candidate_index = 0`).
    /// Inherently 100% order-invariant and isolated from legacy world RNG.
    pub fn generate_npc(
        &self,
        world_seed: &str,
        request: &NpcGenerationRequest,
    ) -> Result<GeneratedNpcIdentity, GenerationError> {
        self.generate_candidate(world_seed, request, 0, None)
    }

    /// Resolve a resident from `store` if already persisted, or deterministically generate,
    /// deduplicate against `tracker`, persist into `store`, and return the new identity.
    /// Existing persisted residents are NEVER re-rolled when new NPCs join later (Astra §18.3).
    pub fn resolve_or_generate_resident(
        &self,
        world_seed: &str,
        request: &NpcGenerationRequest,
        store: &mut AppearanceIdentityStore,
        tracker: &mut DiversityTracker,
    ) -> Result<GeneratedNpcIdentity, GenerationError> {
        if let Some(existing) = store.get(&request.stable_npc_id) {
            return Ok(existing.clone());
        }

        let capacity = self.evaluate_pool_capacity(request)?;
        let recent_counts = tracker.recent_outfit_counts(request.district_id.as_deref());
        let primary_k = tracker.config().candidate_pool_size.max(1);

        let mut candidates = Vec::with_capacity(primary_k as usize);
        for cand_idx in 0..primary_k {
            let cand =
                self.generate_candidate(world_seed, request, cand_idx, Some(&recent_counts))?;
            candidates.push(cand);
        }

        let selected = match tracker.select_best_candidate(&candidates, &capacity) {
            Ok(winner) => winner.clone(),
            Err(first_err) => {
                // If capacity mathematically remains, run bounded deterministic collision probes
                // before declaring exhaustion so tight finite pools fill cleanly up to exact capacity.
                let pool_count = tracker.pool_registered_count(&capacity.culture_id, &capacity.role);
                let pool = self.resolve_pool(&request.culture_id, &request.role)?;
                let limit = if pool.uniform_policy == UniformPolicy::Uniform
                    && tracker.config().allow_uniform_outfit_sharing
                {
                    capacity
                        .effective_capacity
                        .min(capacity.personal_identity_capacity)
                } else {
                    capacity.effective_capacity
                };

                if !request.plot_authorized_twin && (pool_count as u128) >= limit {
                    return Err(GenerationError::Diversity(first_err));
                }

                let max_extra = tracker.config().max_collision_probes;
                let mut found: Option<GeneratedNpcIdentity> = None;
                for probe in primary_k..(primary_k.saturating_add(max_extra)) {
                    let cand = self.generate_candidate(
                        world_seed,
                        request,
                        probe,
                        Some(&recent_counts),
                    )?;
                    if !tracker.is_candidate_duplicate(&cand) {
                        found = Some(cand);
                        break;
                    }
                }
                match found {
                    Some(winner) => winner,
                    None => {
                        let recommended_expansions = capacity.recommended_expansions();
                        return Err(GenerationError::Diversity(
                            DiversityError::AppearancePoolExhausted {
                                reason_code: super::diversity::APPEARANCE_POOL_EXHAUSTED_CODE,
                                population_id: tracker.population_id().to_string(),
                                culture_id: capacity.culture_id,
                                role: capacity.role,
                                npc_id: request.stable_npc_id.clone(),
                                resident_index: pool_count,
                                registered_count: pool_count,
                                effective_capacity: limit,
                                candidates_evaluated: primary_k.saturating_add(max_extra),
                                recommended_expansions,
                            },
                        ));
                    }
                }
            }
        };

        tracker.register_identity(&selected);
        store.insert(selected.clone());
        Ok(selected)
    }

    /// Generate a full settlement population with anti-clone town diversity AND guaranteed
    /// input-order invariance (`[A, B, C]` == `[C, A, B]` bit-exact for every NPC!).
    ///
    /// Canonicalizes batch ordering by sorting on `stable_npc_id` ascending before candidate
    /// resolution (Astra §18.3 step 1).
    pub fn generate_settlement_population(
        &self,
        world_seed: &str,
        population_id: impl Into<String>,
        requests: &[NpcGenerationRequest],
        config: &DiversityConfig,
    ) -> Result<SettlementPopulationResult, GenerationError> {
        let population_id = population_id.into();
        let mut seen_ids = BTreeSet::new();
        for req in requests {
            if !is_valid_slug(&req.stable_npc_id) {
                return Err(GenerationError::InvalidNpcId(req.stable_npc_id.clone()));
            }
            if !seen_ids.insert(req.stable_npc_id.as_str()) {
                return Err(GenerationError::DuplicateNpcIdInBatch(
                    req.stable_npc_id.clone(),
                ));
            }
        }

        // Canonical sort by stable_npc_id ascending guarantees strict order invariance.
        let mut canonical_order: Vec<&NpcGenerationRequest> = requests.iter().collect();
        canonical_order.sort_by(|a, b| a.stable_npc_id.cmp(&b.stable_npc_id));

        let mut store = AppearanceIdentityStore::new();
        let mut tracker = DiversityTracker::new(population_id.clone(), config.clone());
        let mut ordered_identities = Vec::with_capacity(canonical_order.len());

        for req in canonical_order {
            let identity =
                self.resolve_or_generate_resident(world_seed, req, &mut store, &mut tracker)?;
            ordered_identities.push(identity);
        }

        let report =
            audit_population_diversity(&ordered_identities, config.neighborhood_window_size);
        let identities_by_id = store.records.clone();

        Ok(SettlementPopulationResult {
            population_id,
            identities_by_id,
            ordered_identities,
            report,
            store,
        })
    }
}

fn race_allowed_by_pool(race: &PlayableRaceRigSpec, pool: &CulturalPoolSpec) -> bool {
    pool.allowed_body_profiles.is_empty()
        || pool
            .allowed_body_profiles
            .iter()
            .any(|p| p == "*" || p == &race.rig_profile_id)
}

fn outfit_satisfies_required_slots(outfit: &OutfitDefinition, required_slots: &[String]) -> bool {
    for req in required_slots {
        let matched = match req.as_str() {
            "outer_top" => outfit.pieces.iter().any(|p| {
                !p.optional
                    && (p.host_slot == HostSlot::UpperOutfit
                        || p.mount_slots
                            .iter()
                            .any(|m| matches!(m, MountSlot::OuterTop | MountSlot::ArmorChest)))
            }),
            "footwear" | "footwear_shoes" => outfit
                .pieces
                .iter()
                .any(|p| !p.optional && p.host_slot == HostSlot::FootwearShoes),
            "lower_outfit" | "outer_bottom" => outfit
                .pieces
                .iter()
                .any(|p| !p.optional && p.host_slot == HostSlot::LowerOutfit),
            other => outfit
                .pieces
                .iter()
                .any(|p| !p.optional && (p.host_slot.as_str() == other || p.mount_slots.iter().any(|m| m.as_str() == other))),
        };
        if !matched {
            return false;
        }
    }
    true
}

fn compute_climate_multiplier(outfit: &OutfitDefinition, climate: ClimateTag) -> u128 {
    if outfit.climate_tags.is_empty()
        || outfit
            .climate_tags
            .iter()
            .any(|c| c == "all" || c == climate.as_str())
    {
        100
    } else {
        35
    }
}

fn compute_wealth_multiplier(outfit: &OutfitDefinition, wealth: WealthTier) -> u128 {
    if outfit.wealth_tiers.is_empty() || outfit.wealth_tiers.contains(&wealth) {
        100
    } else {
        let min_dist = outfit
            .wealth_tiers
            .iter()
            .map(|w| (w.rank() - wealth.rank()).abs())
            .min()
            .unwrap_or(2);
        match min_dist {
            1 => 45,
            _ => 15,
        }
    }
}

fn archetype_height_subrange(archetype: BodyArchetypeV2, range: [u16; 2]) -> (u16, u16) {
    let (band_lo, band_hi) = match archetype {
        BodyArchetypeV2::Petite => (880, 959),
        BodyArchetypeV2::Standard => (960, 1059),
        BodyArchetypeV2::Stout => (1060, 1140),
    };
    let lo = range[0].max(band_lo);
    let hi = range[1].min(band_hi);
    if lo <= hi {
        (lo, hi)
    } else {
        (range[0], range[1])
    }
}

fn count_distinct_body_shapes(race: &PlayableRaceRigSpec) -> usize {
    let archetypes: &[BodyArchetypeV2] = if race.allowed_archetypes.is_empty() {
        &[race.default_archetype]
    } else {
        &race.allowed_archetypes
    };
    let mut shapes = BTreeSet::new();
    let min_build_band =
        ((u32::from(race.shoulder_permille_range[0]) + u32::from(race.muscle_permille_range[0]))
            / 2)
            / 100;
    let max_build_band =
        ((u32::from(race.shoulder_permille_range[1]) + u32::from(race.muscle_permille_range[1]))
            / 2)
            / 100;

    for &arch in archetypes {
        let (h_lo, h_hi) = archetype_height_subrange(arch, race.height_permille_range);
        let h_band_lo = h_lo / 60;
        let h_band_hi = h_hi / 60;
        for hb in h_band_lo..=h_band_hi {
            for bb in min_build_band..=max_build_band {
                shapes.insert((arch, hb, bb));
            }
        }
    }
    shapes.len().max(1)
}

fn sample_body_profile(
    race: &PlayableRaceRigSpec,
    rng: &mut IsolatedAppearanceRng,
) -> BodyProfileRecipe {
    let archetype = if race.allowed_archetypes.is_empty() {
        race.default_archetype
    } else {
        // Weight the race's default archetype more heavily while keeping full petite/standard/stout diversity.
        let mut sorted = race.allowed_archetypes.clone();
        sorted.sort();
        sorted.dedup();
        let weights: Vec<u128> = sorted
            .iter()
            .map(|&a| if a == race.default_archetype { 52 } else { 24 })
            .collect();
        let idx = rng.pick_weighted_index(&weights).unwrap_or(0);
        sorted[idx]
    };

    let (h_lo, h_hi) = archetype_height_subrange(archetype, race.height_permille_range);
    let height_permille = rng.next_range_u16(h_lo, h_hi);
    let shoulder_permille =
        rng.next_range_u16(race.shoulder_permille_range[0], race.shoulder_permille_range[1]);
    let waist_permille =
        rng.next_range_u16(race.waist_permille_range[0], race.waist_permille_range[1]);
    let muscle_permille =
        rng.next_range_u16(race.muscle_permille_range[0], race.muscle_permille_range[1]);
    let hip_lo = race.waist_permille_range[0].saturating_sub(20).max(750);
    let hip_hi = race.waist_permille_range[1].saturating_add(40).min(1350);
    let hip_permille = Some(rng.next_range_u16(hip_lo, hip_hi));

    BodyProfileRecipe {
        profile_id: race.rig_profile_id.clone(),
        archetype,
        height_permille,
        shoulder_permille,
        waist_permille,
        hip_permille,
        muscle_permille,
    }
}

fn derive_species_attachments(
    race: &PlayableRaceRigSpec,
    skin_hex: &str,
    hair_hex: &str,
) -> (Option<String>, Vec<SpeciesAttachmentSpec>) {
    let mut attachments = Vec::new();
    let mut primary_id: Option<String> = None;

    for trait_id in &race.anatomical_traits {
        match trait_id.as_str() {
            "elf_long_ears" | "drow_long_ears" | "half_elf_ears" | "gnomish_ears" => {
                if primary_id.is_none() {
                    primary_id = Some(trait_id.clone());
                }
                attachments.push(SpeciesAttachmentSpec {
                    id: format!("{trait_id}_l"),
                    kind: SpeciesAttachmentKind::Ear,
                    anchor: "head.ear.L".to_string(),
                    color_hex: Some(skin_hex.to_string()),
                });
                attachments.push(SpeciesAttachmentSpec {
                    id: format!("{trait_id}_r"),
                    kind: SpeciesAttachmentKind::Ear,
                    anchor: "head.ear.R".to_string(),
                    color_hex: Some(skin_hex.to_string()),
                });
            }
            "tiefling_swept_horns" | "dragon_crest_horns" => {
                primary_id = Some(trait_id.clone());
                attachments.push(SpeciesAttachmentSpec {
                    id: format!("{trait_id}_l"),
                    kind: SpeciesAttachmentKind::Horn,
                    anchor: "head.horn.L".to_string(),
                    color_hex: Some(hair_hex.to_string()),
                });
                attachments.push(SpeciesAttachmentSpec {
                    id: format!("{trait_id}_r"),
                    kind: SpeciesAttachmentKind::Horn,
                    anchor: "head.horn.R".to_string(),
                    color_hex: Some(hair_hex.to_string()),
                });
            }
            "tiefling_tail" => {
                attachments.push(SpeciesAttachmentSpec {
                    id: "tiefling_tail_01".to_string(),
                    kind: SpeciesAttachmentKind::Tail,
                    anchor: "pelvis".to_string(),
                    color_hex: Some(skin_hex.to_string()),
                });
            }
            "draconic_snout" => {
                attachments.push(SpeciesAttachmentSpec {
                    id: "draconic_snout_01".to_string(),
                    kind: SpeciesAttachmentKind::Snout,
                    anchor: "head.face".to_string(),
                    color_hex: Some(skin_hex.to_string()),
                });
            }
            "aasimar_halo" | "fungal_cap_crown" | "astral_psionic_brow" => {
                if primary_id.is_none() {
                    primary_id = Some(trait_id.clone());
                }
                attachments.push(SpeciesAttachmentSpec {
                    id: trait_id.clone(),
                    kind: SpeciesAttachmentKind::Aura,
                    anchor: "head.crown".to_string(),
                    color_hex: Some(hair_hex.to_string()),
                });
            }
            "human_ears" => {
                if primary_id.is_none() {
                    primary_id = Some("human_default".to_string());
                }
            }
            _ => {}
        }
    }

    (primary_id, attachments)
}
