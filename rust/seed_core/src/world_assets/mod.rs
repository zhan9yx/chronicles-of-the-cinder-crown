//! World tag index for the offline, versioned world-tags document.
//!
//! Queries are scoped to an exact category and consumer. In particular a
//! landform prototype is a generator reference, never a placeable mesh.
//! Selection is stateless. Persist the selected canonical ID for occupied
//! slots, and use rendezvous only when filling an unbound slot.
//!
//! M2-10 adds the authoritative slot selector on top of the legacy API:
//!
//! 1. Semantic role and category fit, including `roomKit`, `slot` and the
//!    declarative `world_role_constraints` purpose rules.
//! 2. Culture and biome affinity tiers (exact, neutral, compatible fallback).
//! 3. Physical bounds, size class and support surface fit.
//! 4. Interaction and physics ports (fluid shells, cloth, tagged ports).
//! 5. QA admission (reviewed, unblocked, canonical single-version ID).
//! 6. Runtime resolvability with an explicit missing-asset fallback.
//! 7. Save-stable portable rendezvous hashing with historical slot pinning.
//!
//! A five-stage coverage ledger (`registered -> reviewed -> compiled ->
//! runtime_resolvable -> composed_or_consumed`) audits true consumption.

pub mod rendezvous;

use crate::asset_id::resolve_canonical_asset_id;
use crate::prop_placement::fnv1a_64;
use rendezvous::{hrw_cost_from_slot_hash, hrw_order, slot_hash_v2, Slot};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use std::sync::OnceLock;
use thiserror::Error;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ScaleSemantic {
    LandformPrototype,
    WorldScale,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Deserialize)]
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

impl IntegrationMode {
    /// The controlled-vocabulary spelling used by the world tag document.
    pub fn as_str(self) -> &'static str {
        use IntegrationMode::*;
        match self {
            PreviewOnly => "preview_only",
            LandformGenerator => "landform_generator",
            TerrainStamp => "terrain_stamp",
            EmbeddedLandmark => "embedded_landmark",
            EcologyCluster => "ecology_cluster",
            BuildingLot => "building_lot",
            Socket => "socket",
            Actor => "actor",
            Wardrobe => "wardrobe",
            Equipment => "equipment",
            Vehicle => "vehicle",
            Atmosphere => "atmosphere",
            Narrative => "narrative",
        }
    }

    /// Static prop, building and landmark placement consumers.
    pub fn is_static_placement(self) -> bool {
        use IntegrationMode::*;
        matches!(
            self,
            Socket | BuildingLot | EmbeddedLandmark | EcologyCluster | TerrainStamp
        )
    }

    /// Consumers that mount a baked world mesh.
    pub fn spawns_world_mesh(self) -> bool {
        use IntegrationMode::*;
        !matches!(self, PreviewOnly | LandformGenerator | Atmosphere | Narrative)
    }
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

impl Rarity {
    /// Portable rendezvous weight exponent (`2^exp`), matching the legacy
    /// halving per rarity step.
    pub fn weight_exp(rarity: Option<Self>) -> u32 {
        match rarity {
            Some(Rarity::Unique) => 0,
            Some(Rarity::Rare) => 1,
            Some(Rarity::Uncommon) => 2,
            Some(Rarity::Common) | None => 3,
        }
    }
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
    #[serde(default)]
    pub settlement_tiers: Vec<String>,
    #[serde(default)]
    pub story_band: Option<String>,
    #[serde(default)]
    pub footprint_class: Option<String>,
    #[serde(default)]
    pub style_family: Option<String>,
    #[serde(default)]
    pub compound_role: Option<String>,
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
    #[serde(default)]
    settlement_tiers: Vec<String>,
    #[serde(default)]
    story_bands: Vec<String>,
    #[serde(default)]
    footprint_classes: Vec<String>,
    #[serde(default)]
    style_families: Vec<String>,
    #[serde(default)]
    compound_roles: Vec<String>,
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
        if !dictionary.settlement_tiers.is_empty()
            && tags.settlement_tiers.iter().enumerate().any(|(i, v)| {
                !dictionary.settlement_tiers.contains(v) || tags.settlement_tiers[..i].contains(v)
            })
        {
            return Err(invalid("settlementTiers"));
        }
        for (key, value, allowed) in [
            ("storyBand", &tags.story_band, &dictionary.story_bands),
            (
                "footprintClass",
                &tags.footprint_class,
                &dictionary.footprint_classes,
            ),
            ("styleFamily", &tags.style_family, &dictionary.style_families),
            ("compoundRole", &tags.compound_role, &dictionary.compound_roles),
        ] {
            if !allowed.is_empty() && value.as_ref().is_some_and(|v| !allowed.contains(v)) {
                return Err(invalid(key));
            }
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

    /// Review, consumer, role, zone, surface, alignment and base profile.
    fn accepts_tags(&self, asset: &WorldAsset) -> bool {
        let tags = &asset.world;
        let placement = &tags.placement;
        !(asset.review_status != ReviewStatus::Reviewed && !self.include_pending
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
                .is_some_and(|v| tags.integration.base_profile.as_deref() != Some(v)))
    }

    fn accepts_bounds(&self, asset: &WorldAsset) -> bool {
        self.max_bounds_m
            .is_none_or(|max| fits_extents(asset, asset.bounds_m, max, None))
    }

    fn accepts_ground(&self, asset: &WorldAsset) -> bool {
        let placement = &asset.world.placement;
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

    fn accepts(&self, asset: &WorldAsset) -> bool {
        self.accepts_tags(asset) && self.accepts_bounds(asset) && self.accepts_ground(asset)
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

/// The exhibition miniature says nothing about generated terrain, and
/// missing geometry cannot prove a fit.
fn fits_extents(asset: &WorldAsset, bounds: [f64; 3], max: [f64; 3], min: Option<[f64; 3]>) -> bool {
    !asset.preview_only_mesh
        && positive_bounds(max)
        && min.is_none_or(|m| m.into_iter().all(|v| v.is_finite() && v >= 0.0))
        && bounds.into_iter().zip(max).all(|(extent, limit)| extent <= limit)
        && min.is_none_or(|m| bounds.into_iter().zip(m).all(|(extent, floor)| extent >= floor))
}

#[derive(Debug, Clone, Copy)]
pub struct WorldAssetCandidate<'a> {
    pub asset: &'a WorldAsset,
    pub weight: u64,
}

// ---------------------------------------------------------------------------
// Registry traits (full_catalog_registry.json) and route guards.
// ---------------------------------------------------------------------------

/// The bake route of an asset with a world mesh.
pub const WORLD_MESH_ROUTE: &str = "world_glb";

/// Routes that never enter static prop, building or actor mesh placement.
pub const NON_PLACEABLE_ROUTES: &[&str] = &[
    "landform_recipe",
    "unclassified_landform",
    "calibration_only",
    "quality_blocked",
    "missing_build",
    "weather_fx",
    "water_weather_fx",
    "story_data",
    "avatar_expression",
    "polity_ui",
    "wardrobe_ui",
    "layout",
];

/// Non-mesh routes compiled into data consumed by a dedicated consumer.
pub const DATA_ROUTES: &[&str] = &[
    "landform_recipe",
    "weather_fx",
    "water_weather_fx",
    "story_data",
    "avatar_expression",
    "polity_ui",
    "wardrobe_ui",
    "layout",
];

/// Whether a consumer may draw an asset with this bake route.
pub fn route_admits_mode(route: &str, mode: IntegrationMode) -> bool {
    use IntegrationMode::*;
    match mode {
        PreviewOnly => false,
        LandformGenerator => route == "landform_recipe",
        Atmosphere => matches!(route, "weather_fx" | "water_weather_fx"),
        Narrative => matches!(route, "story_data" | "wardrobe_ui"),
        _ => route == WORLD_MESH_ROUTE,
    }
}

/// Size class ordinal (`tiny` = 0 ... `colossal` = 5).
pub fn size_class_rank(size_class: &str) -> Option<u8> {
    match size_class {
        "tiny" => Some(0),
        "small" => Some(1),
        "medium" => Some(2),
        "large" => Some(3),
        "huge" => Some(4),
        "colossal" => Some(5),
        _ => None,
    }
}

/// Per-asset facts published by the bake registry. Unknown fields are
/// ignored so the registry can grow without breaking the selector.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct AssetTraits {
    pub id: String,
    pub category: String,
    pub pack_id: String,
    pub tags: Vec<String>,
    pub slot: String,
    pub room_kit: String,
    pub size_class: String,
    pub has_fluid_containers: bool,
    pub has_cloth_parts: bool,
    pub world_bake_route: String,
    pub glb_rel_path: String,
}

#[derive(Deserialize)]
struct RegistryDocument {
    entries: Vec<AssetTraits>,
}

// ---------------------------------------------------------------------------
// Declarative purpose rules (world_role_constraints.v1.json).
// ---------------------------------------------------------------------------

#[derive(Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
struct RuleMatch {
    categories: Vec<String>,
    head_tokens: Vec<String>,
    id_or_name_tokens: Vec<String>,
    exclude_tokens: Vec<String>,
    exclude_categories: Vec<String>,
}

#[derive(Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
struct RuleConstraint {
    forbidden_roles: Vec<String>,
    forbidden_categories: Vec<String>,
    forbidden_modes: Vec<String>,
}

#[derive(Debug, Deserialize)]
struct PurposeRule {
    id: String,
    #[serde(default, rename = "match")]
    matcher: RuleMatch,
    #[serde(default)]
    constraint: RuleConstraint,
}

#[derive(Debug, Default, Deserialize)]
struct AllowRecord {
    #[serde(default, rename = "ruleIds")]
    rule_ids: Vec<String>,
}

#[derive(Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
struct RoleConstraints {
    purpose_rules: Vec<PurposeRule>,
    allowlist: BTreeMap<String, AllowRecord>,
}

fn role_constraints() -> &'static RoleConstraints {
    static RULES: OnceLock<RoleConstraints> = OnceLock::new();
    RULES.get_or_init(|| {
        serde_json::from_str(include_str!(
            "../../../../data/asset_standards/world_role_constraints.v1.json"
        ))
        .expect("Invalid bundled world role constraints")
    })
}

fn tokenize_ascii(text: &str) -> Vec<String> {
    text.to_ascii_lowercase()
        .split(|c: char| !c.is_ascii_alphanumeric())
        .filter(|t| !t.is_empty())
        .map(str::to_owned)
        .collect()
}

fn is_trailing_qualifier(token: &str) -> bool {
    let digits = |s: &str| !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit());
    digits(token)
        || token.strip_prefix('t').is_some_and(digits)
        || token.strip_suffix('m').is_some_and(digits)
        || matches!(token, "empty" | "pair" | "set" | "row" | "stack" | "pile")
}

/// Head-token candidates of an asset ID (mirrors `world-semantics.mjs`).
pub fn head_tokens(asset_id: &str) -> BTreeSet<String> {
    let tokens = tokenize_ascii(asset_id);
    let mut out = BTreeSet::new();
    if tokens.is_empty() {
        return out;
    }
    let mut end = tokens.len() - 1;
    while end > 0 && is_trailing_qualifier(&tokens[end]) {
        out.insert(tokens[end].clone());
        end -= 1;
    }
    out.insert(tokens[end].clone());
    if end >= 1 {
        out.insert(format!("{}_{}", tokens[end - 1], tokens[end]));
    }
    if end != tokens.len() - 1 {
        let n = tokens.len();
        out.insert(tokens[n - 1].clone());
        out.insert(format!("{}_{}", tokens[n - 2], tokens[n - 1]));
    }
    out
}

fn all_tokens(asset_id: &str, tags: &[String]) -> BTreeSet<String> {
    let mut out = BTreeSet::new();
    let mut add = |text: &str| {
        let parts = tokenize_ascii(text);
        for (i, part) in parts.iter().enumerate() {
            out.insert(part.clone());
            if let Some(next) = parts.get(i + 1) {
                out.insert(format!("{part}_{next}"));
            }
        }
    };
    add(asset_id);
    for tag in tags {
        add(tag);
    }
    for tag in tags {
        out.insert(tag.to_ascii_lowercase());
    }
    out
}

/// The first declarative purpose rule violated by this asset's tagged role,
/// category or consumer, judged from its ID head and registry tags. A
/// fountain tagged as storage, for example, violates `SEM_WATER_FEATURE_ROLE`.
pub fn purpose_rule_violation(asset: &WorldAsset, traits: Option<&AssetTraits>) -> Option<&'static str> {
    let constraints = role_constraints();
    let id = asset.asset_id.as_str();
    let tags: &[String] = traits.map_or(&[], |t| t.tags.as_slice());
    let heads = head_tokens(id);
    let tokens = all_tokens(id, tags);
    let role = asset.world.role.as_deref().unwrap_or("");
    let mode = asset.world.integration.mode.as_str();
    let allowed = constraints.allowlist.get(id);
    for rule in &constraints.purpose_rules {
        let m = &rule.matcher;
        if (!m.categories.is_empty() && !m.categories.contains(&asset.category))
            || m.exclude_categories.contains(&asset.category)
            || m.exclude_tokens.iter().any(|ex| {
                let ex = ex.to_ascii_lowercase();
                tokens.contains(&ex) || id.contains(&ex)
            })
        {
            continue;
        }
        let matched = m.head_tokens.iter().any(|t| heads.contains(&t.to_ascii_lowercase()))
            || m
                .id_or_name_tokens
                .iter()
                .any(|t| tokens.contains(&t.to_ascii_lowercase()));
        if !matched {
            continue;
        }
        let c = &rule.constraint;
        let violated = c.forbidden_roles.iter().any(|r| r == role)
            || c.forbidden_categories.contains(&asset.category)
            || c.forbidden_modes.iter().any(|v| v == mode);
        if violated
            && !allowed.is_some_and(|a| a.rule_ids.iter().any(|r| r == "*" || *r == rule.id))
        {
            return Some(rule.id.as_str());
        }
    }
    None
}

// ---------------------------------------------------------------------------
// 7-factor slot query.
// ---------------------------------------------------------------------------

/// Support surface offered by a target socket.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Support {
    Ground,
    Floor,
    Wall,
    Table,
    WaterEdge,
    Ceiling,
}

impl Support {
    pub fn parse(text: &str) -> Option<Self> {
        match text {
            "ground" => Some(Self::Ground),
            "floor" => Some(Self::Floor),
            "wall" => Some(Self::Wall),
            "table" => Some(Self::Table),
            "water_edge" => Some(Self::WaterEdge),
            "ceiling" => Some(Self::Ceiling),
            _ => None,
        }
    }

    /// Placement surfaces a socket with this support can carry.
    pub fn accepts(self, surface: Option<&str>, alignment: Option<&str>) -> bool {
        let surface = surface.unwrap_or("");
        match self {
            Self::Ground => matches!(surface, "ground" | "rock" | "road_shoulder"),
            Self::Floor => matches!(surface, "floor" | "ground"),
            Self::Wall => surface == "wall",
            Self::Table => matches!(surface, "table" | "shelf"),
            Self::WaterEdge => surface == "water" || alignment == Some("shoreline"),
            Self::Ceiling => surface == "ceiling",
        }
    }
}

/// Socket envelope in unscaled metres. Yaw swap tries the X/Z-swapped
/// orientation when the authored one does not fit.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct SocketEnvelope {
    pub max_m: [f64; 3],
    pub min_m: Option<[f64; 3]>,
    pub allow_yaw_swap: bool,
}

/// Interaction and physics port requirements. Unproven requirements reject.
#[derive(Debug, Clone, Default)]
pub struct PortRequirements<'a> {
    /// `Some(true)` needs a dry fluid shell, `Some(false)` forbids one.
    pub fluid_container: Option<bool>,
    pub cloth: Option<bool>,
    /// Registry tags naming atomic ports (for example `soft_cloth`).
    pub required_tags: Vec<&'a str>,
}

impl PortRequirements<'_> {
    fn is_empty(&self) -> bool {
        self.fluid_container.is_none() && self.cloth.is_none() && self.required_tags.is_empty()
    }
}

#[derive(Debug, Clone)]
pub struct SlotQuery<'a> {
    pub base: WorldAssetQuery<'a>,
    pub room_kit: Option<&'a str>,
    pub slot: Option<&'a str>,
    pub size_class: Option<&'a str>,
    pub support: Option<Support>,
    pub envelope: Option<SocketEnvelope>,
    pub ports: PortRequirements<'a>,
    pub strict_culture: bool,
    pub strict_biome: bool,
    /// Demand published registry traits (route, size, ports) for every pick.
    pub require_traits: bool,
}

impl<'a> SlotQuery<'a> {
    pub fn new(category: &'a str, mode: IntegrationMode) -> Self {
        Self::from_base(WorldAssetQuery::new(category, mode))
    }

    pub fn from_base(base: WorldAssetQuery<'a>) -> Self {
        Self {
            base,
            room_kit: None,
            slot: None,
            size_class: None,
            support: None,
            envelope: None,
            ports: PortRequirements::default(),
            strict_culture: false,
            strict_biome: false,
            require_traits: false,
        }
    }
}

/// Culture or biome affinity of one candidate.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum AffinityTier {
    Foreign = 0,
    Neutral = 1,
    Exact = 2,
}

impl AffinityTier {
    pub fn classify(preference: Option<&str>, values: &[String]) -> Self {
        match preference {
            None | Some("" | "universal" | "not_applicable") => Self::Neutral,
            Some(p) if values.iter().any(|v| v == p) => Self::Exact,
            Some(_) if values.iter().any(|v| v == "universal" || v == "not_applicable") => {
                Self::Neutral
            }
            Some(_) => Self::Foreign,
        }
    }
}

/// Which of the seven factors rejected a candidate.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum SlotRejection {
    /// Factor 5: pending, blocked, calibration or non-canonical ID.
    Admission,
    /// Factor 1: category, consumer, role, zone, kit, slot or purpose rule.
    Semantic,
    /// Factor 1/6: the bake route is not admissible for the consumer.
    RouteGuard,
    /// Factor 2: no compatible culture or biome tier.
    Affinity,
    /// Factor 3: bounds or size class.
    Bounds,
    /// Factor 3: support surface, slope or spacing.
    Support,
    /// Factor 4: interaction and physics ports.
    Ports,
    /// Registry traits are required but missing.
    Traits,
}

#[derive(Debug, Clone, Copy)]
pub struct QualifiedCandidate<'a> {
    pub asset: &'a WorldAsset,
    pub traits: Option<&'a AssetTraits>,
    pub route: &'a str,
    pub culture_tier: AffinityTier,
    pub biome_tier: AffinityTier,
    /// Rendezvous weight `2^weight_exp`.
    pub weight_exp: u32,
}

impl QualifiedCandidate<'_> {
    pub fn size_class(&self) -> Option<&str> {
        self.traits.map(|t| t.size_class.as_str()).filter(|s| !s.is_empty())
    }

    /// `exact`, `neutral`, `biome_compatible_fallback` or
    /// `culture_compatible_fallback`.
    pub fn affinity_label(&self) -> &'static str {
        use AffinityTier::*;
        match (self.culture_tier, self.biome_tier) {
            (Foreign, _) => "biome_compatible_fallback",
            (_, Foreign) => "culture_compatible_fallback",
            (Exact, _) | (_, Exact) => "exact",
            _ => "neutral",
        }
    }
}

#[derive(Debug, Clone, Copy)]
pub struct RankedSlotCandidate<'a> {
    pub candidate: QualifiedCandidate<'a>,
    pub cost: u64,
}

/// Outcome of filling one slot. `intended_id` is the save-stable choice.
/// `realized_id` is what the runtime can actually mount right now.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SlotSelection {
    pub intended_id: String,
    pub realized_id: Option<String>,
    pub fallback: bool,
    pub warning: Option<&'static str>,
    pub weight_exp: u32,
    pub cost: u64,
    pub size_class: Option<String>,
}

/// Missing-asset warnings recorded on a selection.
pub const WARN_SUBSTITUTED: &str = "missing_runtime_asset_substituted";
pub const WARN_UNRESOLVED: &str = "no_runtime_resolvable_candidate";

// ---------------------------------------------------------------------------
// Historical save slot pinning.
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SlotBindingRecord {
    pub slot_key: String,
    pub canonical_id: String,
    pub catalog_gen: u32,
    pub pinned: bool,
}

/// Slot bindings persisted with a save. Pinned slots always resolve to their
/// recorded canonical ID (after alias normalization), whatever the catalog.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct SlotBindings {
    catalog_gen: u32,
    records: BTreeMap<String, SlotBindingRecord>,
}

impl SlotBindings {
    pub fn new(catalog_gen: u32) -> Self {
        Self {
            catalog_gen,
            records: BTreeMap::new(),
        }
    }

    pub fn catalog_gen(&self) -> u32 {
        self.catalog_gen
    }

    pub fn set_catalog_gen(&mut self, catalog_gen: u32) {
        self.catalog_gen = catalog_gen;
    }

    pub fn len(&self) -> usize {
        self.records.len()
    }

    pub fn is_empty(&self) -> bool {
        self.records.is_empty()
    }

    pub fn get(&self, slot_key: &str) -> Option<&SlotBindingRecord> {
        self.records.get(slot_key)
    }

    /// Pin a slot to a canonical ID under the current catalog generation.
    pub fn pin(&mut self, slot_key: &str, asset_id: &str) -> Option<&SlotBindingRecord> {
        let gen = self.catalog_gen;
        self.pin_with_gen(slot_key, asset_id, gen)
    }

    pub fn pin_with_gen(
        &mut self,
        slot_key: &str,
        asset_id: &str,
        catalog_gen: u32,
    ) -> Option<&SlotBindingRecord> {
        let canonical = resolve_canonical_asset_id(asset_id.trim());
        if slot_key.trim().is_empty() || canonical.is_empty() {
            return None;
        }
        self.records.insert(
            slot_key.to_owned(),
            SlotBindingRecord {
                slot_key: slot_key.to_owned(),
                canonical_id: canonical.to_owned(),
                catalog_gen,
                pinned: true,
            },
        );
        self.records.get(slot_key)
    }

    pub fn unpin(&mut self, slot_key: &str) -> Option<SlotBindingRecord> {
        self.records.remove(slot_key)
    }

    /// Records in slot key order.
    pub fn export(&self) -> Vec<SlotBindingRecord> {
        self.records.values().cloned().collect()
    }

    /// Merge saved records, normalizing retired aliases. Empty keys or IDs
    /// reject the whole batch so a corrupt save cannot half-apply.
    pub fn import(&mut self, records: Vec<SlotBindingRecord>) -> Result<usize, WorldAssetError> {
        let mut staged = Vec::with_capacity(records.len());
        for mut record in records {
            let canonical = resolve_canonical_asset_id(record.canonical_id.trim()).to_owned();
            if record.slot_key.trim().is_empty() || canonical.is_empty() {
                return Err(WorldAssetError::Invalid {
                    id: record.slot_key,
                    reason: "slot binding needs a slot key and canonical ID",
                });
            }
            record.canonical_id = canonical;
            staged.push(record);
        }
        let count = staged.len();
        for record in staged {
            self.records.insert(record.slot_key.clone(), record);
        }
        Ok(count)
    }

    pub fn to_json(&self) -> String {
        serde_json::to_string(&self.export()).unwrap_or_else(|_| "[]".to_owned())
    }

    pub fn from_json(json: &str, catalog_gen: u32) -> Result<Self, WorldAssetError> {
        let records: Vec<SlotBindingRecord> = serde_json::from_str(json)?;
        let mut bindings = Self::new(catalog_gen);
        bindings.import(records)?;
        Ok(bindings)
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SlotSource {
    /// The pinned canonical ID was still admissible.
    Pinned,
    /// The pinned ID was a retired alias and was rewritten to its target.
    PinnedAlias,
    /// A fresh rendezvous draw filled an unbound slot.
    Rendezvous,
    /// The pinned asset was withdrawn (blocked or removed) and redrawn.
    Repinned,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SlotResolution {
    pub selection: SlotSelection,
    pub source: SlotSource,
    pub record: SlotBindingRecord,
}

// ---------------------------------------------------------------------------
// Five-stage coverage accounting.
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum CoverageStage {
    Registered,
    Reviewed,
    Compiled,
    RuntimeResolvable,
    ComposedOrConsumed,
}

impl CoverageStage {
    pub const ALL: [Self; 5] = [
        Self::Registered,
        Self::Reviewed,
        Self::Compiled,
        Self::RuntimeResolvable,
        Self::ComposedOrConsumed,
    ];

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Registered => "registered",
            Self::Reviewed => "reviewed",
            Self::Compiled => "compiled",
            Self::RuntimeResolvable => "runtime_resolvable",
            Self::ComposedOrConsumed => "composed_or_consumed",
        }
    }
}

/// Funnel counts: a stage counts an entry only when every earlier stage
/// also holds, so the five numbers never increase left to right.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub struct StageCounts {
    pub registered: usize,
    pub reviewed: usize,
    pub compiled: usize,
    pub runtime_resolvable: usize,
    pub composed_or_consumed: usize,
}

impl StageCounts {
    fn add(&mut self, stage: CoverageStage) {
        for reached in CoverageStage::ALL.into_iter().filter(|s| *s <= stage) {
            match reached {
                CoverageStage::Registered => self.registered += 1,
                CoverageStage::Reviewed => self.reviewed += 1,
                CoverageStage::Compiled => self.compiled += 1,
                CoverageStage::RuntimeResolvable => self.runtime_resolvable += 1,
                CoverageStage::ComposedOrConsumed => self.composed_or_consumed += 1,
            }
        }
    }

    pub fn get(&self, stage: CoverageStage) -> usize {
        match stage {
            CoverageStage::Registered => self.registered,
            CoverageStage::Reviewed => self.reviewed,
            CoverageStage::Compiled => self.compiled,
            CoverageStage::RuntimeResolvable => self.runtime_resolvable,
            CoverageStage::ComposedOrConsumed => self.composed_or_consumed,
        }
    }
}

#[derive(Debug, Clone)]
struct EntryCoverage {
    category: String,
    reviewed: bool,
    compiled: bool,
    runtime_resolvable: bool,
    consumers: BTreeSet<String>,
}

impl EntryCoverage {
    fn stage(&self) -> CoverageStage {
        use CoverageStage::*;
        if !self.reviewed {
            Registered
        } else if !self.compiled {
            Reviewed
        } else if !self.runtime_resolvable {
            Compiled
        } else if self.consumers.is_empty() {
            RuntimeResolvable
        } else {
            ComposedOrConsumed
        }
    }
}

#[derive(Debug, Clone, Default)]
pub struct CoverageLedger {
    entries: BTreeMap<String, EntryCoverage>,
    unknown_consumptions: usize,
}

impl CoverageLedger {
    /// Registered, reviewed and compiled come from the index and registry.
    pub fn from_index(index: &WorldAssetIndex) -> Self {
        let mut entries = BTreeMap::new();
        for asset in &index.entries {
            let id = asset.asset_id.as_str();
            let route = index.effective_route(id).unwrap_or("");
            let compiled = index.traits.get(id).is_some_and(|t| {
                (route == WORLD_MESH_ROUTE && !t.glb_rel_path.is_empty())
                    || DATA_ROUTES.contains(&route)
            });
            entries.insert(
                id.to_owned(),
                EntryCoverage {
                    category: asset.category.clone(),
                    reviewed: asset.review_status == ReviewStatus::Reviewed
                        && !index.blocked.contains(id),
                    compiled,
                    runtime_resolvable: false,
                    consumers: BTreeSet::new(),
                },
            );
        }
        Self {
            entries,
            unknown_consumptions: 0,
        }
    }

    pub fn len(&self) -> usize {
        self.entries.len()
    }

    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    pub fn mark_runtime_resolvable(&mut self, asset_id: &str) -> bool {
        let id = resolve_canonical_asset_id(asset_id);
        self.entries
            .get_mut(id)
            .map(|e| e.runtime_resolvable = true)
            .is_some()
    }

    /// Mark compiled entries whose runtime artifact the predicate confirms.
    pub fn mark_runtime_resolvable_where(&mut self, resolvable: impl Fn(&str) -> bool) -> usize {
        let mut count = 0;
        for (id, entry) in &mut self.entries {
            if entry.compiled && resolvable(id) {
                entry.runtime_resolvable = true;
                count += 1;
            }
        }
        count
    }

    /// Record that a consumer composed or mounted this asset.
    pub fn record_consumption(&mut self, asset_id: &str, consumer: &str) -> bool {
        let id = resolve_canonical_asset_id(asset_id.trim());
        match self.entries.get_mut(id) {
            Some(entry) => {
                entry.consumers.insert(consumer.to_owned());
                true
            }
            None => {
                self.unknown_consumptions += 1;
                false
            }
        }
    }

    pub fn unknown_consumptions(&self) -> usize {
        self.unknown_consumptions
    }

    /// Highest contiguous stage reached by one entry.
    pub fn stage(&self, asset_id: &str) -> Option<CoverageStage> {
        self.entries
            .get(resolve_canonical_asset_id(asset_id))
            .map(EntryCoverage::stage)
    }

    pub fn consumers(&self, asset_id: &str) -> Vec<String> {
        self.entries
            .get(resolve_canonical_asset_id(asset_id))
            .map(|e| e.consumers.iter().cloned().collect())
            .unwrap_or_default()
    }

    pub fn category_counts(&self) -> BTreeMap<String, StageCounts> {
        let mut out = BTreeMap::<String, StageCounts>::new();
        for entry in self.entries.values() {
            out.entry(entry.category.clone()).or_default().add(entry.stage());
        }
        out
    }

    pub fn totals(&self) -> StageCounts {
        let mut totals = StageCounts::default();
        for entry in self.entries.values() {
            totals.add(entry.stage());
        }
        totals
    }

    /// Entries consumed without passing an earlier gate (audit failures).
    pub fn anomalies(&self) -> Vec<String> {
        self.entries
            .iter()
            .filter(|(_, e)| {
                !e.consumers.is_empty() && e.stage() != CoverageStage::ComposedOrConsumed
            })
            .map(|(id, _)| id.clone())
            .collect()
    }
}

// ---------------------------------------------------------------------------
// Index.
// ---------------------------------------------------------------------------

#[derive(Debug)]
pub struct WorldAssetIndex {
    entries: Vec<WorldAsset>,
    // Each bucket preserves canonical ID order and caches ID hashes.
    by_category: BTreeMap<String, Vec<(usize, u64)>>,
    blocked: BTreeSet<String>,
    traits: BTreeMap<String, AssetTraits>,
    // Purpose-rule verdicts depend only on the ID, tags and traits, so they
    // are cached once per load or registry attach.
    violations: BTreeMap<String, &'static str>,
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
        .collect::<BTreeSet<_>>();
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
        let mut index = Self {
            entries,
            by_category,
            blocked,
            traits: BTreeMap::new(),
            violations: BTreeMap::new(),
        };
        index.refresh_violations();
        Ok(index)
    }

    fn refresh_violations(&mut self) {
        self.violations = self
            .entries
            .iter()
            .filter_map(|asset| {
                purpose_rule_violation(asset, self.traits.get(&asset.asset_id))
                    .map(|rule| (asset.asset_id.clone(), rule))
            })
            .collect();
    }

    /// Purpose rule violated by an asset under the current traits, if any.
    pub fn semantic_violation(&self, asset_id: &str) -> Option<&'static str> {
        self.violations.get(resolve_canonical_asset_id(asset_id)).copied()
    }

    /// Attach bake-registry traits (route, size class, kit, ports). Rows
    /// for unknown IDs are skipped; a category disagreement rejects the
    /// whole registry and keeps the previous traits.
    pub fn attach_registry_json(&mut self, json: &str) -> Result<usize, WorldAssetError> {
        let document: RegistryDocument = serde_json::from_str(json)?;
        self.attach_registry_traits(document.entries)
    }

    pub fn attach_registry_traits(
        &mut self,
        rows: impl IntoIterator<Item = AssetTraits>,
    ) -> Result<usize, WorldAssetError> {
        let mut staged = BTreeMap::new();
        for mut row in rows {
            let id = resolve_canonical_asset_id(row.id.trim()).to_owned();
            let Some(asset) = self.get(&id) else {
                continue;
            };
            if !row.category.is_empty() && row.category != asset.category {
                return Err(WorldAssetError::Invalid {
                    id,
                    reason: "registry category disagrees with world tags",
                });
            }
            if row.world_bake_route.is_empty() {
                row.world_bake_route = WORLD_MESH_ROUTE.to_owned();
            }
            row.id = id.clone();
            staged.insert(id, row);
        }
        let count = staged.len();
        self.traits = staged;
        self.refresh_violations();
        Ok(count)
    }

    pub fn has_registry_traits(&self) -> bool {
        !self.traits.is_empty()
    }

    pub fn traits(&self, asset_id: &str) -> Option<&AssetTraits> {
        self.traits.get(resolve_canonical_asset_id(asset_id))
    }

    pub fn len(&self) -> usize {
        self.entries.len()
    }

    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    /// Canonical IDs in ascending order.
    pub fn ids(&self) -> impl Iterator<Item = &str> {
        self.entries.iter().map(|e| e.asset_id.as_str())
    }

    /// Direct lookup includes unreviewed metadata for inspection.
    pub fn get(&self, asset_id: &str) -> Option<&WorldAsset> {
        let i = self
            .entries
            .binary_search_by(|row| row.asset_id.as_str().cmp(asset_id))
            .ok()?;
        self.entries.get(i)
    }

    /// Published route, with quality findings, calibration and landform
    /// semantics overriding any stale registry value.
    pub fn effective_route(&self, asset_id: &str) -> Option<&str> {
        let id = resolve_canonical_asset_id(asset_id);
        let asset = self.get(id)?;
        if self.blocked.contains(id) {
            return Some("quality_blocked");
        }
        let published = self.traits.get(id).map(|t| t.world_bake_route.as_str());
        if published == Some("quality_blocked") {
            return Some("quality_blocked");
        }
        if asset.world.integration.mode == IntegrationMode::PreviewOnly {
            return Some("calibration_only");
        }
        if asset.scale_semantic == Some(ScaleSemantic::LandformPrototype)
            || asset.world.integration.mode == IntegrationMode::LandformGenerator
        {
            return Some("landform_recipe");
        }
        published.or_else(|| {
            asset
                .world
                .integration
                .mode
                .spawns_world_mesh()
                .then_some(WORLD_MESH_ROUTE)
        })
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

    // -- 7-factor slot selection ------------------------------------------

    /// Judge one asset against all seven factors.
    pub fn qualify<'a>(
        &'a self,
        query: &SlotQuery<'_>,
        asset: &'a WorldAsset,
    ) -> Result<QualifiedCandidate<'a>, SlotRejection> {
        let id = asset.asset_id.as_str();
        let base = &query.base;
        let tags = &asset.world;
        // Factor 5: admission.
        if tags.integration.mode == IntegrationMode::PreviewOnly
            || self.blocked.contains(id)
            || resolve_canonical_asset_id(id) != id
            || (asset.review_status != ReviewStatus::Reviewed && !base.include_pending)
        {
            return Err(SlotRejection::Admission);
        }
        let traits = self.traits.get(id);
        if query.require_traits && traits.is_none() {
            return Err(SlotRejection::Traits);
        }
        // Factor 1: semantic role and category.
        if asset.category != base.category || !base.accepts_tags(asset) {
            return Err(SlotRejection::Semantic);
        }
        for (wanted, actual) in [
            (query.room_kit, traits.map(|t| t.room_kit.as_str())),
            (query.slot, traits.map(|t| t.slot.as_str())),
        ] {
            if wanted.is_some_and(|w| actual != Some(w)) {
                return Err(SlotRejection::Semantic);
            }
        }
        if self.violations.contains_key(id) {
            return Err(SlotRejection::Semantic);
        }
        // Factors 1 and 6: route guard (never a recipe, calibration body,
        // blocked asset, weather effect, story datum or avatar expression).
        let route = self.effective_route(id).unwrap_or("");
        if !route_admits_mode(route, base.mode) {
            return Err(SlotRejection::RouteGuard);
        }
        // Factor 2: culture and biome tiers.
        let culture_tier = AffinityTier::classify(base.preferred_culture, &tags.cultures);
        let biome_tier = AffinityTier::classify(base.preferred_biome, &tags.biomes);
        if (query.strict_culture && culture_tier == AffinityTier::Foreign)
            || (query.strict_biome && biome_tier == AffinityTier::Foreign)
            || (culture_tier == AffinityTier::Foreign && biome_tier == AffinityTier::Foreign)
        {
            return Err(SlotRejection::Affinity);
        }
        // Factor 3: bounds, size class, support.
        if !base.accepts_bounds(asset) {
            return Err(SlotRejection::Bounds);
        }
        if let Some(envelope) = query.envelope {
            let b = asset.bounds_m;
            if !fits_extents(asset, b, envelope.max_m, envelope.min_m)
                && !(envelope.allow_yaw_swap
                    && fits_extents(asset, [b[2], b[1], b[0]], envelope.max_m, envelope.min_m))
            {
                return Err(SlotRejection::Bounds);
            }
        }
        if query
            .size_class
            .is_some_and(|wanted| traits.map(|t| t.size_class.as_str()) != Some(wanted))
        {
            return Err(SlotRejection::Bounds);
        }
        if query.support.is_some_and(|support| {
            !support.accepts(
                tags.placement.surface.as_deref(),
                tags.placement.alignment.as_deref(),
            )
        }) || !base.accepts_ground(asset)
        {
            return Err(SlotRejection::Support);
        }
        // Factor 4: interaction and physics ports.
        if !query.ports.is_empty() {
            let Some(t) = traits else {
                return Err(SlotRejection::Ports);
            };
            if query
                .ports
                .fluid_container
                .is_some_and(|v| v != t.has_fluid_containers)
                || query.ports.cloth.is_some_and(|v| v != t.has_cloth_parts)
                || query
                    .ports
                    .required_tags
                    .iter()
                    .any(|tag| !t.tags.iter().any(|have| have == tag))
            {
                return Err(SlotRejection::Ports);
            }
        }
        Ok(QualifiedCandidate {
            asset,
            traits,
            route,
            culture_tier,
            biome_tier,
            weight_exp: Rarity::weight_exp(tags.rarity) + culture_tier as u32 + biome_tier as u32,
        })
    }

    /// Qualified candidates in canonical ID order.
    pub fn query_slot_candidates(&self, query: &SlotQuery<'_>) -> Vec<QualifiedCandidate<'_>> {
        self.entries
            .iter()
            .filter(|asset| asset.category == query.base.category)
            .filter_map(|asset| self.qualify(query, asset).ok())
            .collect()
    }

    /// Rejection counts per factor across the query's category (audit).
    pub fn explain_rejections(&self, query: &SlotQuery<'_>) -> BTreeMap<SlotRejection, usize> {
        let mut out = BTreeMap::new();
        for asset in self.entries.iter().filter(|a| a.category == query.base.category) {
            if let Err(reason) = self.qualify(query, asset) {
                *out.entry(reason).or_insert(0) += 1;
            }
        }
        out
    }

    /// Candidates ordered by portable weighted rendezvous for one slot.
    pub fn rank_slot(
        &self,
        query: &SlotQuery<'_>,
        world_seed: u64,
        slot_key: &str,
    ) -> Vec<RankedSlotCandidate<'_>> {
        if slot_key.trim().is_empty() {
            return Vec::new();
        }
        let hash = slot_hash_v2(world_seed, slot_key);
        let mut ranked: Vec<_> = self
            .query_slot_candidates(query)
            .into_iter()
            .map(|candidate| RankedSlotCandidate {
                cost: hrw_cost_from_slot_hash(hash, &candidate.asset.asset_id, candidate.weight_exp),
                candidate,
            })
            .collect();
        ranked.sort_by(|a, b| {
            hrw_order(
                a.cost,
                &a.candidate.asset.asset_id,
                b.cost,
                &b.candidate.asset.asset_id,
            )
        });
        ranked
    }

    /// Fill one unbound slot. The intended pick ignores runtime state so it
    /// stays save-stable; the realized pick walks down the same ranking to
    /// the next runtime-resolvable asset of the same size class.
    pub fn select_slot(
        &self,
        query: &SlotQuery<'_>,
        world_seed: u64,
        slot_key: &str,
        resolvable: impl Fn(&str) -> bool,
    ) -> Option<SlotSelection> {
        let ranked = self.rank_slot(query, world_seed, slot_key);
        let first = ranked.first()?;
        Some(Self::realize(
            &first.candidate.asset.asset_id,
            first.candidate.weight_exp,
            first.cost,
            first.candidate.size_class(),
            &ranked,
            &resolvable,
        ))
    }

    fn realize(
        intended: &str,
        weight_exp: u32,
        cost: u64,
        size_class: Option<&str>,
        ranked: &[RankedSlotCandidate<'_>],
        resolvable: &dyn Fn(&str) -> bool,
    ) -> SlotSelection {
        let mut selection = SlotSelection {
            intended_id: intended.to_owned(),
            realized_id: None,
            fallback: false,
            warning: None,
            weight_exp,
            cost,
            size_class: size_class.map(str::to_owned),
        };
        if resolvable(intended) {
            selection.realized_id = Some(intended.to_owned());
            return selection;
        }
        let substitute = ranked.iter().find(|r| {
            let id = r.candidate.asset.asset_id.as_str();
            id != intended
                && size_class.is_none_or(|s| r.candidate.size_class() == Some(s))
                && resolvable(id)
        });
        match substitute {
            Some(r) => {
                selection.realized_id = Some(r.candidate.asset.asset_id.clone());
                selection.fallback = true;
                selection.warning = Some(WARN_SUBSTITUTED);
            }
            None => selection.warning = Some(WARN_UNRESOLVED),
        }
        selection
    }

    /// A pinned asset stays valid unless withdrawn from the world entirely.
    pub fn admits_pinned(&self, asset_id: &str) -> bool {
        let id = resolve_canonical_asset_id(asset_id);
        self.get(id).is_some_and(|asset| {
            asset.world.integration.mode != IntegrationMode::PreviewOnly
                && !matches!(
                    self.effective_route(id),
                    Some("quality_blocked" | "calibration_only")
                )
        })
    }

    /// Resolve a slot against saved bindings. Pinned slots keep their
    /// canonical ID across catalog growth; unbound slots draw from the
    /// current catalog and are pinned under the bindings' generation.
    pub fn resolve_slot(
        &self,
        bindings: &mut SlotBindings,
        query: &SlotQuery<'_>,
        world_seed: u64,
        slot_key: &str,
        resolvable: impl Fn(&str) -> bool,
    ) -> Option<SlotResolution> {
        if slot_key.trim().is_empty() {
            return None;
        }
        let mut withdrawn = false;
        if let Some(record) = bindings.get(slot_key).filter(|r| r.pinned).cloned() {
            let canonical = resolve_canonical_asset_id(&record.canonical_id).to_owned();
            if self.admits_pinned(&canonical) {
                let source = if canonical == record.canonical_id {
                    SlotSource::Pinned
                } else {
                    SlotSource::PinnedAlias
                };
                let record = bindings
                    .pin_with_gen(slot_key, &canonical, record.catalog_gen)?
                    .clone();
                let ranked = self.rank_slot(query, world_seed, slot_key);
                let traits_size = self
                    .traits
                    .get(&canonical)
                    .map(|t| t.size_class.as_str())
                    .filter(|s| !s.is_empty());
                let hash = slot_hash_v2(world_seed, slot_key);
                let weight_exp = self
                    .get(&canonical)
                    .map_or(0, |a| Rarity::weight_exp(a.world.rarity));
                let cost = hrw_cost_from_slot_hash(hash, &canonical, weight_exp);
                let selection =
                    Self::realize(&canonical, weight_exp, cost, traits_size, &ranked, &resolvable);
                return Some(SlotResolution {
                    selection,
                    source,
                    record,
                });
            }
            withdrawn = true;
        }
        let selection = self.select_slot(query, world_seed, slot_key, &resolvable)?;
        let record = bindings.pin(slot_key, &selection.intended_id)?.clone();
        Some(SlotResolution {
            selection,
            source: if withdrawn {
                SlotSource::Repinned
            } else {
                SlotSource::Rendezvous
            },
            record,
        })
    }

    /// Coverage ledger seeded with registered, reviewed and compiled facts.
    pub fn coverage_ledger(&self) -> CoverageLedger {
        CoverageLedger::from_index(self)
    }
}
