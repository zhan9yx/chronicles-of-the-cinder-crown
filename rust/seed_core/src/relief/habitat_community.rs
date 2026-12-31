//! v0.6.0 / v0.7.0 Real Ecological `HabitatCommunity`, Canopy Continuity & Exclusion Engine
//! (`WP-060-I` + `WP-070-N`).
//!
//! Replaces random cross-season asset mixing and hardcoded `0.90 m` boulder clearance with:
//! 1. **Measured Catalog Asset Metrics (`habitat_asset_metrics_v06.json` + `CompositionSpec::asset_envelopes`)**:
//!    Every tree, shrub, groundcover tuft, wildflower, boulder, talus block, outcrop, and landmark rock
//!    carries its true baked catalog AABB (`[width_x_m, height_y_m, depth_z_m]`), rotated XZ occupancy
//!    radius, trunk radius, crown radius, collision clearance radius, and rock scale class (`Pebble`,
//!    `Talus`, `Boulder`, `Outcrop`, `LandmarkRock`).
//! 2. **Permanent Ban on `> 3.0 m` Outcrops in Ordinary Boulder Scatter**:
//!    Assets such as `c8_lnd_basalt_pillar_cluster` (`6.27 m x 5.32 m x 5.89 m`) and
//!    `c8_lnd_boulder_windbreak_hollow` (`5.20 m x 4.40 m x 3.84 m`) are classified as
//!    `LandmarkRock` / `Outcrop` with `requires_rock_formation = true` and `allow_street_scatter = false`.
//!    They are strictly excluded from ordinary habitat boulder scatter and may only be placed via
//!    geological [`RockFormationSpec`] binding with full rotated AABB clearance.
//! 3. **Cohesive Ecological Communities (`generate_community` / `generate_community_in_world`)**:
//!    - Strict species-zone and season membership (`0` out-of-zone winter/alien trees on coastal slopes).
//!    - Dominant canopy species share locked to `70%..=85%` per natural community.
//!    - High-saturation flowers (`hydrangea`, `bluebell`, `dawn_briar_rose`) strictly separated from
//!      shrubs/grass and capped at `<= 3.0%` outside explicit garden zones (`is_garden == true`).
//!    - Pairwise real-AABB clearance `d_ij >= r_i * s_i + r_j * s_j + m` (trunks never overlap while
//!      forest crowns achieve `55%..=80%` natural canopy coverage).
//!    - Full real-AABB & surface exclusion masks against paved roads/cobblestone, retaining-wall
//!      footings, water bodies, staircases, plazas, urban blocks, parcels, protected volumes, and
//!      H1/H2/H3 sightline corridors (`H_clear(s)`), with `[0.08..=0.20 m]` root embedment.
//! 4. **v0.7.0 Canopy Continuity & 6-Stratum Ecological Layering (`WP-070-N`)**:
//!    - Authoritative [`CanopyPatch`] (`bounds`, `density`, `canopy_height_m`, `dominant_species`,
//!      `age_variance`) bridging all 5 distance bands (`0-35 m`, `35-120 m`, `120-450 m`,
//!      `450-1400 m`, `> 1400 m`) with locked species identity, bounds, and mean canopy height.
//!    - Full ecological strata generation via [`generate_community_v07`]: canopy trees, sub-canopy,
//!      shrubs, grass tufts, deadwood/ground-litter, and bare-rock transition driven by unified
//!      `surface::encode_surface` channels.
//!    - 100% deterministic same-seed output using canonical `BTreeMap` / sorted candidate ordering.

use std::collections::{BTreeMap, BTreeSet, HashMap};
use std::f64::consts::{PI, SQRT_2, TAU};
use std::sync::OnceLock;

use serde::{Deserialize, Serialize};

use crate::relief::composition_spec::{
    ArcadeWallSpec, AssetCategory, AssetEnvelopeSpec, CompositionSpec, HabitatCommunitySpec,
    RockFormationSpec, StreetFrontageSpec, UrbanBlockSpec, V06_MAX_DOMINANT_SHARE_01,
    V06_MAX_STREET_SCATTER_ROCK_SPAN_M, V06_MAX_WILD_FLOWER_CAP_PCT, V06_MIN_DOMINANT_SHARE_01,
    VisualCorridorV06Spec, WaterfrontDomainSpec,
};
pub use crate::relief::site_contract::{
    BoundsXZ, CanopyPatch, GroundCover, PointQ, SiteError, SurfaceClass, validate_canopy_patch,
};
use crate::relief::surface::{
    PackedSurfaceChannels, WEIGHT_COBBLE_SAND_SNOW, WEIGHT_ROCK_STRATA, encode_surface,
    sample_surface,
};
use crate::relief::types::{
    BoundaryMode, HabitatInstance, HabitatLayer, LithologyId, MacroField, MacroSample, ParcelSpec,
    ProtectedVolume, Q, ReliefError, ReliefMaterialId, ReliefSitePlan, RoadGraphPlan, SolidSpan,
    SpanFlags, StreetKind, SurfaceHit, SurfaceQuery, ViewCorridorSpec, meters_to_q,
    point_in_polygon_xz, point_to_polygon_distance_xz, q_to_meters,
};
use crate::world_gen::landforms::{LandformField, LandformInstance};

use super::{
    CANOPY_MAX_SLOPE_DEG, DEFAULT_MAX_ROOT_EMBED_M, DEFAULT_MIN_ROOT_EMBED_M,
    SNOW_TREE_MIN_ELEVATION_M, compute_effective_ground_slope_rad, compute_root_embedment_m,
    edge_cluster_noise, estimate_soil_depth_m, eval_resolved_corridor_h_clear, grove_cluster_noise,
    hash_cell, is_snow_laden_species, is_valid_habitat_surface, macro_slope_rad,
    passes_grounded_ecology_filter, point_to_segment_distance_and_t_2d, polygon_aabb,
    protected_volume_aabb, query_authoritative_support, resolve_corridor_target_xyz,
    resolve_stable_span_id, smoothstep_f64, splitmix64_mix, u64_to_unit_f64,
};

/// Authoritative schema version for `godot/data/habitat_asset_metrics_v06.json`.
pub const HABITAT_ASSET_METRICS_SCHEMA_VERSION: u32 = 1;

/// Authoritative v0.6.0 generator version for habitat asset metrics.
pub const HABITAT_ASSET_METRICS_GENERATOR_VERSION: u32 = 6;

/// Embedded authoritative v0.6.0 habitat catalog AABB metrics (`godot/data/habitat_asset_metrics_v06.json`).
pub const EMBEDDED_HABITAT_ASSET_METRICS_V06_JSON: &str =
    include_str!("../../../../godot/data/habitat_asset_metrics_v06.json");

const COMMUNITY_GEOLOGY_SALT: u64 = 0x51a7_c006_0000_0099;
const COMMUNITY_FILL_SALT: u64 = 0x51a7_c006_0000_0055;
const COMMUNITY_DEADWOOD_SALT: u64 = 0x51a7_c007_0000_00d1;
const COMMUNITY_BARE_ROCK_SALT: u64 = 0x51a7_c007_0000_00b2;

/// Distance ceiling for near-field full-GLB trees and full understory (`0-35 m`, Astra §8.2).
pub const V07_CANOPY_NEAR_GLB_MAX_M: f32 = 35.0;

/// Distance ceiling for simplified MultiMesh trees (`35-120 m`, Astra §8.2).
pub const V07_CANOPY_MID_MULTIMESH_MAX_M: f32 = 120.0;

/// Distance ceiling for real canopy clusters and treeline envelopes (`120-450 m`, Astra §8.2).
pub const V07_CANOPY_CLUSTER_TREELINE_MAX_M: f32 = 450.0;

/// Distance ceiling for forest belt geometry and coverage (`450-1400 m`, Astra §8.2).
pub const V07_CANOPY_FOREST_BELT_MAX_M: f32 = 1400.0;

/// Hard ceiling on adjacent LOD canopy crown width delta (`<= 12%`, Astra §11 `WP-070-N`).
pub const V07_MAX_ADJACENT_CROWN_WIDTH_DELTA: f32 = 0.12;

/// Hard ceiling on adjacent LOD same-species albedo RGB continuity delta (`WP-070-N`).
pub const V07_MAX_ADJACENT_COLOR_DELTA: f32 = 0.08;

/// Default cobblestone / paving coverage exclusion threshold (`GroundCover::paving >= 0.35`).
pub const V07_DEFAULT_PAVING_EXCLUSION_THRESHOLD: f32 = 0.35;

/// Default horizontal shoreline buffer above water datum preventing submerged flora (`0.35 m`).
pub const V07_DEFAULT_WATER_SHORE_BUFFER_M: f64 = 0.35;

/// Default retaining-wall footing exclusion half-width (`1.35 m`).
pub const V07_DEFAULT_WALL_FOOTING_HALF_WIDTH_M: f64 = 1.35;

static EMBEDDED_METRICS_CACHE: OnceLock<HabitatAssetMetricsCatalog> = OnceLock::new();

// ---------------------------------------------------------------------------
// Real Catalog Asset Metrics Contract
// ---------------------------------------------------------------------------

/// Physical rock size classification separating small pebbles/boulders from geological outcrops.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RockScaleClass {
    Pebble,
    Talus,
    Boulder,
    Outcrop,
    LandmarkRock,
}

impl RockScaleClass {
    /// Returns `true` when this rock scale class belongs exclusively to geological rock formations
    /// and is strictly banned from ordinary habitat or street-edge boulder scatter.
    #[inline]
    pub const fn is_giant_formation_only(self) -> bool {
        matches!(self, Self::Outcrop | Self::LandmarkRock)
    }
}

fn default_max_elevation_m() -> f64 {
    260.0
}

fn default_scale_range() -> [f32; 2] {
    [0.85, 1.15]
}

/// Authoritative measured AABB and ecological metadata for one habitat catalog asset.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct HabitatAssetMetric {
    pub asset_id: String,
    /// Measured world-space AABB `[width_x_m, height_y_m, depth_z_m]` from catalog `.meta.json`.
    pub real_bounds_m: [f64; 3],
    /// Rotated XZ footprint radius in meters.
    pub footprint_radius_m: f64,
    /// Solid trunk / stem exclusion radius in meters (smaller than canopy for trees; equals footprint for rocks).
    pub trunk_radius_m: f64,
    /// Effective canopy coverage radius in meters (`0.0` for geological rocks).
    pub crown_radius_m: f64,
    /// Minimum collision / road / plaza / protected-volume clearance radius (`>= footprint_radius_m`).
    pub clearance_radius_m: f64,
    /// Measured physical mesh height in meters (`>= real_bounds_m[1]`).
    pub height_m: f64,
    /// Conservative vertical silhouette height in meters used for H1/H2/H3 sightline clearance.
    pub silhouette_height_m: f64,
    pub category: AssetCategory,
    #[serde(default)]
    pub rock_class: Option<RockScaleClass>,
    pub season_tags: Vec<String>,
    #[serde(default)]
    pub allowed_biomes: Vec<String>,
    #[serde(default)]
    pub is_snow_laden: bool,
    #[serde(default)]
    pub is_high_saturation_flower: bool,
    #[serde(default)]
    pub is_riparian: bool,
    #[serde(default)]
    pub allow_street_scatter: bool,
    #[serde(default)]
    pub requires_rock_formation: bool,
    #[serde(default)]
    pub min_elevation_m: f64,
    #[serde(default = "default_max_elevation_m")]
    pub max_elevation_m: f64,
    #[serde(default = "default_scale_range")]
    pub scale_range: [f32; 2],
    pub lod_distances_m: [f64; 3],
}

impl HabitatAssetMetric {
    /// Largest unscaled horizontal span `max(width_x_m, depth_z_m)`.
    #[inline]
    pub fn max_horizontal_span_m(&self) -> f64 {
        self.real_bounds_m[0].max(self.real_bounds_m[2])
    }

    /// Exact rotated XZ bounding-circle radius `0.5 * hypot(width_x_m, depth_z_m)`.
    #[inline]
    pub fn rotated_aabb_radius_m(&self) -> f64 {
        0.5 * self.real_bounds_m[0].hypot(self.real_bounds_m[2])
    }

    /// Returns `true` if this asset is a giant rock/outcrop (`> 3.0 m` span or `Outcrop`/`LandmarkRock`).
    #[inline]
    pub fn is_giant_outcrop(&self) -> bool {
        self.requires_rock_formation
            || matches!(
                self.category,
                AssetCategory::Outcrop | AssetCategory::LandmarkRock
            )
            || self
                .rock_class
                .is_some_and(RockScaleClass::is_giant_formation_only)
            || (self.category.is_geological_rock()
                && self.max_horizontal_span_m() > V06_MAX_STREET_SCATTER_ROCK_SPAN_M)
    }

    /// Construct a validated [`HabitatAssetMetric`] from a [`CompositionSpec`] [`AssetEnvelopeSpec`].
    pub fn from_asset_envelope(env: &AssetEnvelopeSpec) -> Self {
        let max_horiz = env.max_horizontal_span_m();
        let is_rock = env.category.is_geological_rock();
        let is_giant_rock = matches!(
            env.category,
            AssetCategory::Outcrop | AssetCategory::LandmarkRock
        ) || (is_rock && max_horiz > V06_MAX_STREET_SCATTER_ROCK_SPAN_M);

        let rock_class = match env.category {
            AssetCategory::Pebble => Some(RockScaleClass::Pebble),
            AssetCategory::Talus => Some(RockScaleClass::Talus),
            AssetCategory::Boulder => Some(RockScaleClass::Boulder),
            AssetCategory::Outcrop => Some(RockScaleClass::Outcrop),
            AssetCategory::LandmarkRock => Some(RockScaleClass::LandmarkRock),
            _ => None,
        };

        let trunk_radius_m = match env.category {
            AssetCategory::CanopyTree => (env.footprint_radius_m * 0.18).clamp(0.32, 0.65),
            AssetCategory::Sapling => (env.footprint_radius_m * 0.16).clamp(0.20, 0.45),
            AssetCategory::Shrub => (env.footprint_radius_m * 0.45).clamp(0.25, 0.75),
            AssetCategory::Groundcover | AssetCategory::Wildflower => {
                (env.footprint_radius_m * 0.45).clamp(0.15, 0.65)
            }
            _ => env.footprint_radius_m,
        };

        let crown_radius_m = match env.category {
            AssetCategory::CanopyTree => env.clearance_radius_m.max(env.footprint_radius_m),
            AssetCategory::Sapling => env.footprint_radius_m * 0.75,
            AssetCategory::Shrub | AssetCategory::Groundcover | AssetCategory::Wildflower => {
                env.footprint_radius_m
            }
            _ => 0.0,
        };

        let silhouette_height_m = match env.category {
            AssetCategory::CanopyTree => env.real_bounds_m[1].max(9.5),
            AssetCategory::Sapling => env.real_bounds_m[1].max(4.2),
            _ => env.real_bounds_m[1],
        };

        let snow = is_snow_laden_species(&env.asset_id)
            || env.season_tags.iter().any(|t| t == "winter_alpine");
        let high_sat_flower = env.category == AssetCategory::Wildflower
            || env.season_tags.iter().any(|t| t == "spring_blossom");
        let riparian = env.asset_id.contains("willow")
            || env.asset_id.contains("cattail")
            || env.asset_id.contains("reed")
            || env.asset_id.contains("streamside");

        Self {
            asset_id: env.asset_id.clone(),
            real_bounds_m: env.real_bounds_m,
            footprint_radius_m: env.footprint_radius_m,
            trunk_radius_m,
            crown_radius_m,
            clearance_radius_m: env.clearance_radius_m,
            height_m: env.real_bounds_m[1],
            silhouette_height_m,
            category: env.category,
            rock_class,
            season_tags: env.season_tags.clone(),
            allowed_biomes: Vec::new(),
            is_snow_laden: snow,
            is_high_saturation_flower: high_sat_flower,
            is_riparian: riparian,
            allow_street_scatter: env.allow_street_scatter && !is_giant_rock,
            requires_rock_formation: is_giant_rock,
            min_elevation_m: if snow { SNOW_TREE_MIN_ELEVATION_M } else { 0.0 },
            max_elevation_m: default_max_elevation_m(),
            scale_range: match env.category {
                AssetCategory::CanopyTree => [0.88, 1.28],
                AssetCategory::Sapling => [0.46, 0.72],
                AssetCategory::Outcrop | AssetCategory::LandmarkRock => [0.85, 1.15],
                _ => [0.78, 1.25],
            },
            lod_distances_m: env.lod_distances_m,
        }
    }

    /// Validate physical AABB honesty and anti-contamination invariants.
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.asset_id.trim().is_empty() {
            return Err(invalid_metrics("habitatAssetMetric assetId cannot be empty"));
        }
        if !self.real_bounds_m.iter().all(|v| v.is_finite() && *v > 0.0) {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' requires positive finite realBoundsM",
                self.asset_id
            )));
        }
        let max_horiz = self.max_horizontal_span_m();
        let min_honest_r = if self.category.is_geological_rock() {
            // Rocks must report their true rotated XZ bounding circle (prevents 0.90m on 6.27m basalt).
            self.rotated_aabb_radius_m() - 0.02
        } else {
            0.35 * max_horiz
        };
        if !self.footprint_radius_m.is_finite() || self.footprint_radius_m + 1e-6 < min_honest_r {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' footprintRadiusM {:.3} under-reports realBoundsM {:?} (min {:.3})",
                self.asset_id, self.footprint_radius_m, self.real_bounds_m, min_honest_r
            )));
        }
        if !self.trunk_radius_m.is_finite()
            || self.trunk_radius_m <= 0.0
            || self.trunk_radius_m > self.footprint_radius_m + 1e-6
        {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' trunkRadiusM {:.3} must be in (0, footprintRadiusM={:.3}]",
                self.asset_id, self.trunk_radius_m, self.footprint_radius_m
            )));
        }
        if !self.crown_radius_m.is_finite() || self.crown_radius_m < 0.0 {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' crownRadiusM must be finite >= 0",
                self.asset_id
            )));
        }
        if !self.clearance_radius_m.is_finite()
            || self.clearance_radius_m + 1e-9 < self.footprint_radius_m
        {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' clearanceRadiusM {:.3} must be >= footprintRadiusM {:.3}",
                self.asset_id, self.clearance_radius_m, self.footprint_radius_m
            )));
        }
        if !self.height_m.is_finite() || self.height_m + 1e-6 < self.real_bounds_m[1] {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' heightM {:.3} must be >= realBoundsM[1] {:.3}",
                self.asset_id, self.height_m, self.real_bounds_m[1]
            )));
        }
        if !self.silhouette_height_m.is_finite() || self.silhouette_height_m + 1e-6 < self.height_m {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' silhouetteHeightM {:.3} must be >= heightM {:.3}",
                self.asset_id, self.silhouette_height_m, self.height_m
            )));
        }
        if self.season_tags.is_empty() || self.season_tags.iter().any(|t| t.trim().is_empty()) {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' requires at least one non-empty seasonTag",
                self.asset_id
            )));
        }
        let [d0, d1, d2] = self.lod_distances_m;
        if !d0.is_finite() || !d1.is_finite() || !d2.is_finite() || d0 <= 0.0 || d0 >= d1 || d1 >= d2
        {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' lodDistancesM must be finite and strictly increasing > 0",
                self.asset_id
            )));
        }
        if !self.scale_range[0].is_finite()
            || !self.scale_range[1].is_finite()
            || self.scale_range[0] <= 0.0
            || self.scale_range[0] > self.scale_range[1]
        {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' scaleRange {:?} must satisfy 0 < min <= max",
                self.asset_id, self.scale_range
            )));
        }
        if self.category.is_geological_rock()
            && max_horiz > V06_MAX_STREET_SCATTER_ROCK_SPAN_M
            && (self.allow_street_scatter
                || !self.requires_rock_formation
                || !matches!(
                    self.category,
                    AssetCategory::Outcrop | AssetCategory::LandmarkRock
                ))
        {
            return Err(invalid_metrics(format!(
                "habitatAssetMetric '{}' (span {:.2}m > {:.1}m) must be Outcrop/LandmarkRock with requiresRockFormation=true and allowStreetScatter=false",
                self.asset_id, max_horiz, V06_MAX_STREET_SCATTER_ROCK_SPAN_M
            )));
        }
        Ok(())
    }
}

/// Complete registry of real catalog AABB metrics (`godot/data/habitat_asset_metrics_v06.json`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct HabitatAssetMetricsCatalog {
    pub schema_version: u32,
    pub generator_version: u32,
    pub coordinate_space: String,
    pub source: String,
    pub assets: Vec<HabitatAssetMetric>,
    #[serde(skip)]
    by_id: BTreeMap<String, usize>,
}

impl HabitatAssetMetricsCatalog {
    /// Strictly parse and validate a `habitat_asset_metrics_v06.json` document.
    pub fn from_json_str(json: &str) -> Result<Self, ReliefError> {
        let mut catalog: Self = serde_json::from_str(json).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })?;
        catalog.rebuild_and_validate()?;
        Ok(catalog)
    }

    /// Return the embedded authoritative v0.6.0 catalog metrics singleton.
    pub fn embedded_v06() -> &'static Self {
        EMBEDDED_METRICS_CACHE.get_or_init(|| {
            Self::from_json_str(EMBEDDED_HABITAT_ASSET_METRICS_V06_JSON)
                .expect("embedded godot/data/habitat_asset_metrics_v06.json must be valid")
        })
    }

    /// Clone and conservatively merge `CompositionSpec::asset_envelopes` into this catalog.
    ///
    /// For overlapping asset IDs, conservative maxima of physical bounds, footprint radius,
    /// clearance radius, and height are retained, and `allow_street_scatter` is intersected (`&&`)
    /// so neither file can under-report a giant boulder's clearance.
    pub fn merged_with_composition(&self, spec: &CompositionSpec) -> Result<Self, ReliefError> {
        let mut merged = self.clone();
        merged.merge_envelopes(&spec.asset_envelopes)?;
        Ok(merged)
    }

    /// Conservatively merge an array of [`AssetEnvelopeSpec`] records into this catalog.
    pub fn merge_envelopes(&mut self, envelopes: &[AssetEnvelopeSpec]) -> Result<(), ReliefError> {
        for env in envelopes {
            env.validate()?;
            if let Some(&idx) = self.by_id.get(&env.asset_id) {
                let rec = &mut self.assets[idx];
                for axis in 0..3 {
                    rec.real_bounds_m[axis] = rec.real_bounds_m[axis].max(env.real_bounds_m[axis]);
                }
                rec.footprint_radius_m = rec.footprint_radius_m.max(env.footprint_radius_m);
                rec.clearance_radius_m = rec
                    .clearance_radius_m
                    .max(env.clearance_radius_m)
                    .max(rec.footprint_radius_m);
                rec.height_m = rec.height_m.max(rec.real_bounds_m[1]);
                rec.silhouette_height_m = rec.silhouette_height_m.max(rec.height_m);
                rec.allow_street_scatter = rec.allow_street_scatter && env.allow_street_scatter;
                if rec.category.is_geological_rock()
                    && rec.max_horizontal_span_m() > V06_MAX_STREET_SCATTER_ROCK_SPAN_M
                {
                    rec.allow_street_scatter = false;
                    rec.requires_rock_formation = true;
                }
                for tag in &env.season_tags {
                    if !rec.season_tags.iter().any(|t| t == tag) {
                        rec.season_tags.push(tag.clone());
                    }
                }
            } else {
                let is_habitat_cat = matches!(
                    env.category,
                    AssetCategory::CanopyTree
                        | AssetCategory::Sapling
                        | AssetCategory::Shrub
                        | AssetCategory::Groundcover
                        | AssetCategory::Wildflower
                        | AssetCategory::Pebble
                        | AssetCategory::Talus
                        | AssetCategory::Boulder
                        | AssetCategory::Outcrop
                        | AssetCategory::LandmarkRock
                );
                if is_habitat_cat {
                    let metric = HabitatAssetMetric::from_asset_envelope(env);
                    let idx = self.assets.len();
                    self.by_id.insert(metric.asset_id.clone(), idx);
                    self.assets.push(metric);
                }
            }
        }
        self.rebuild_and_validate()
    }

    fn rebuild_and_validate(&mut self) -> Result<(), ReliefError> {
        if self.schema_version != HABITAT_ASSET_METRICS_SCHEMA_VERSION {
            return Err(invalid_metrics(format!(
                "expected habitatAssetMetrics schemaVersion {}, got {}",
                HABITAT_ASSET_METRICS_SCHEMA_VERSION, self.schema_version
            )));
        }
        if self.generator_version != HABITAT_ASSET_METRICS_GENERATOR_VERSION {
            return Err(invalid_metrics(format!(
                "expected habitatAssetMetrics generatorVersion {}, got {}",
                HABITAT_ASSET_METRICS_GENERATOR_VERSION, self.generator_version
            )));
        }
        if self.coordinate_space != "godot_world_m" {
            return Err(invalid_metrics(format!(
                "habitatAssetMetrics coordinateSpace must be 'godot_world_m', got '{}'",
                self.coordinate_space
            )));
        }
        if self.assets.is_empty() {
            return Err(invalid_metrics("habitatAssetMetrics assets cannot be empty"));
        }

        self.by_id.clear();
        for (idx, metric) in self.assets.iter().enumerate() {
            metric.validate()?;
            if self.by_id.insert(metric.asset_id.clone(), idx).is_some() {
                return Err(ReliefError::DuplicateId {
                    kind: "habitatAssetMetric".to_string(),
                    id: metric.asset_id.clone(),
                });
            }
        }
        Ok(())
    }

    /// Look up the measured [`HabitatAssetMetric`] for a catalog asset ID.
    #[inline]
    pub fn get(&self, asset_id: &str) -> Option<&HabitatAssetMetric> {
        self.by_id.get(asset_id).map(|&idx| &self.assets[idx])
    }

    /// Deterministic non-zero `u32` species code matching [`CanopyPatch::dominant_species`].
    #[inline]
    pub fn species_code(&self, asset_id: &str) -> u32 {
        stable_species_code(asset_id)
    }

    /// Reverse lookup a registered catalog [`HabitatAssetMetric`] by its [`CanopyPatch::dominant_species`] code.
    pub fn species_by_code(&self, code: u32) -> Option<&HabitatAssetMetric> {
        self.assets
            .iter()
            .find(|m| stable_species_code(&m.asset_id) == code)
    }

    /// Return all registered asset metrics.
    #[inline]
    pub fn assets(&self) -> &[HabitatAssetMetric] {
        &self.assets
    }

    /// Returns `true` iff `asset_id` is legally allowed in ordinary habitat boulder scatter
    /// (strictly rejects `> 3.0 m` outcrops/landmark rocks such as `c8_lnd_basalt_pillar_cluster`
    /// and `c8_lnd_boulder_windbreak_hollow`).
    pub fn is_allowed_ordinary_boulder(&self, asset_id: &str, max_scale: f32) -> bool {
        let Some(m) = self.get(asset_id) else {
            return false;
        };
        if !m.category.is_geological_rock() || m.is_giant_outcrop() {
            return false;
        }
        let s = f64::from(max_scale.max(0.1));
        m.max_horizontal_span_m() <= V06_MAX_STREET_SCATTER_ROCK_SPAN_M
            && (m.max_horizontal_span_m() * s) <= V06_MAX_STREET_SCATTER_ROCK_SPAN_M + 1e-6
    }

    /// Returns `true` iff `asset_id` may enter street-edge scatter pools.
    pub fn is_street_scatter_safe(&self, asset_id: &str) -> bool {
        self.get(asset_id)
            .is_some_and(|m| m.allow_street_scatter && !m.is_giant_outcrop())
    }

    /// Returns `true` iff `asset_id` is seasonally coherent with `season_id` (zero winter/autumn/desert
    /// contamination on coastal spring/evergreen slopes).
    pub fn is_season_compatible(&self, asset_id: &str, season_id: &str) -> bool {
        let Some(m) = self.get(asset_id) else {
            return false;
        };
        if m.season_tags.iter().any(|t| t == "all_seasons" || t == season_id) {
            return true;
        }
        let target = season_id.trim().to_ascii_lowercase();
        let has_tag = |tag: &str| m.season_tags.iter().any(|t| t == tag);

        // Strictly forbid cross-biome/cross-season aliens regardless of fallback rules.
        if has_tag("arid_oasis") && target != "arid_oasis" {
            return false;
        }
        if (m.is_snow_laden || has_tag("winter_alpine")) && target != "winter_alpine" {
            return false;
        }
        if has_tag("autumn_temperate") && target != "autumn_temperate" {
            return false;
        }
        if has_tag("spring_blossom") && target != "spring_blossom" && target != "spring_temperate" {
            return false;
        }

        match target.as_str() {
            "evergreen_montane" => {
                // Evergreen montane stands allow montane conifers plus non-flowering green temperate
                // secondary species (beech/oak/elm/fern/clover).
                (has_tag("evergreen_montane") || has_tag("spring_temperate"))
                    && !m.is_high_saturation_flower
            }
            "spring_temperate" => {
                has_tag("spring_temperate")
                    || has_tag("evergreen_montane")
                    || has_tag("summer_temperate")
            }
            "summer_temperate" => {
                has_tag("summer_temperate")
                    || has_tag("spring_temperate")
                    || has_tag("evergreen_montane")
            }
            "autumn_temperate" => has_tag("autumn_temperate") || has_tag("evergreen_montane"),
            "winter_alpine" => has_tag("winter_alpine") || has_tag("evergreen_montane"),
            "arid_oasis" => has_tag("arid_oasis"),
            _ => has_tag(&target),
        }
    }

    /// Returns `true` iff `asset_id` is legal at `elevation_m` (hard `>= 140 m` winter/snow gate).
    pub fn is_altitude_compatible(&self, asset_id: &str, elevation_m: f64) -> bool {
        if elevation_m < SNOW_TREE_MIN_ELEVATION_M && is_snow_laden_species(asset_id) {
            return false;
        }
        let Some(m) = self.get(asset_id) else {
            return elevation_m >= 0.0;
        };
        if m.is_snow_laden && elevation_m < SNOW_TREE_MIN_ELEVATION_M {
            return false;
        }
        elevation_m >= m.min_elevation_m && elevation_m <= m.max_elevation_m
    }

    /// Returns `true` if `asset_id` is a high-saturation flowering species subject to the `<= 3%`
    /// non-garden cap (`hydrangea`, `bluebell`, `dawn_briar_rose`, blossom cherry).
    pub fn is_high_saturation_flower(&self, asset_id: &str) -> bool {
        self.get(asset_id).is_some_and(|m| {
            m.is_high_saturation_flower || m.category == AssetCategory::Wildflower
        })
    }

    /// Returns `true` if `asset_id` is strictly a streamside/riparian species.
    pub fn is_riparian_species(&self, asset_id: &str) -> bool {
        self.get(asset_id).is_some_and(|m| m.is_riparian)
    }

    /// Measured rotated footprint radius scaled by `scale`.
    pub fn real_footprint_radius_m(&self, asset_id: &str, scale: f32) -> f64 {
        let s = f64::from(scale.max(0.1));
        self.get(asset_id)
            .map(|m| m.footprint_radius_m * s)
            .unwrap_or(0.75 * s)
    }

    /// Measured collision / road / plaza / protected-volume clearance radius scaled by `scale`.
    pub fn real_clearance_radius_m(&self, asset_id: &str, scale: f32) -> f64 {
        let s = f64::from(scale.max(0.1));
        self.get(asset_id)
            .map(|m| m.clearance_radius_m * s)
            .unwrap_or(0.90 * s)
    }

    /// Measured real mesh height in meters scaled by `scale`.
    pub fn real_height_m(&self, asset_id: &str, scale: f32) -> f64 {
        let s = f64::from(scale.max(0.1));
        self.get(asset_id)
            .map(|m| m.height_m * s)
            .unwrap_or(1.45 * s)
    }

    /// Conservative sightline silhouette height in meters scaled by `scale`.
    pub fn silhouette_height_m(&self, asset_id: &str, scale: f32) -> f64 {
        let s = f64::from(scale.max(0.1));
        self.get(asset_id)
            .map(|m| m.silhouette_height_m * s)
            .unwrap_or(1.45 * s)
    }

    /// Effective canopy coverage crown radius scaled by `scale`.
    pub fn effective_crown_radius_m(&self, asset_id: &str, scale: f32) -> f64 {
        let s = f64::from(scale.max(0.1));
        self.get(asset_id)
            .map(|m| m.crown_radius_m * s)
            .unwrap_or_else(|| super::crown_radius_m(asset_id, scale))
    }

    /// Solid trunk / stem exclusion radius scaled by `scale`.
    pub fn effective_trunk_radius_m(&self, asset_id: &str, scale: f32) -> f64 {
        let s = f64::from(scale.max(0.1));
        self.get(asset_id)
            .map(|m| m.trunk_radius_m * s)
            .unwrap_or(0.45 * s)
    }

    /// Exact pairwise non-overlap distance `d_ij >= r_i * s_i + r_j * s_j + margin_m` (Astra §4.5).
    ///
    /// Canopy crowns may touch/overlap (`trunk_radius_m` used for tree-tree / sapling-tree pairs),
    /// while rocks, outcrops, shrubs, and trunks strictly enforce rotated occupancy clearance.
    pub fn pairwise_min_distance_m(
        &self,
        id_a: &str,
        layer_a: HabitatLayer,
        scale_a: f32,
        id_b: &str,
        layer_b: HabitatLayer,
        scale_b: f32,
        margin_m: f64,
    ) -> f64 {
        let r_a = self.occupancy_radius_for_layer(id_a, layer_a, scale_a);
        let r_b = self.occupancy_radius_for_layer(id_b, layer_b, scale_b);
        r_a + r_b + margin_m.max(0.0)
    }

    fn occupancy_radius_for_layer(&self, asset_id: &str, layer: HabitatLayer, scale: f32) -> f64 {
        match layer {
            HabitatLayer::CanopyTree | HabitatLayer::Sapling => {
                self.effective_trunk_radius_m(asset_id, scale)
            }
            HabitatLayer::Boulder => self.real_footprint_radius_m(asset_id, scale),
            HabitatLayer::Shrub => self.real_footprint_radius_m(asset_id, scale),
            HabitatLayer::GrassClump | HabitatLayer::Wildflower => {
                self.real_footprint_radius_m(asset_id, scale) * 0.65
            }
        }
    }
}

// ---------------------------------------------------------------------------
// v0.7.0 Real Exclusion Masks (Paved Roads, Retaining Wall Footings, Water)
// ---------------------------------------------------------------------------

/// Structured reason explaining why a candidate vegetation/prop placement was excluded.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ExclusionReason {
    PavedRoad,
    CobblePaving,
    RetainingWallFooting,
    WaterBody,
    UrbanBlock,
    Parcel,
    ProtectedVolume,
    SightlineCorridor,
    ForbiddenSurfaceClass,
}

/// Result of evaluating a candidate point against [`HabitatExclusionMask`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ExclusionVerdict {
    Allowed,
    Excluded(ExclusionReason),
}

impl ExclusionVerdict {
    #[inline]
    pub const fn is_allowed(self) -> bool {
        matches!(self, Self::Allowed)
    }

    #[inline]
    pub const fn reason(self) -> Option<ExclusionReason> {
        match self {
            Self::Allowed => None,
            Self::Excluded(r) => Some(r),
        }
    }
}

/// Authoritative paved-road / cobblestone corridor exclusion mask.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PavedRoadMask {
    pub id: String,
    pub polyline_xz: Vec<[f64; 2]>,
    pub half_width_m: f64,
    pub curb_margin_m: f64,
    pub elevation_band_m: [f64; 2],
    pub is_bridge: bool,
}

/// Authoritative retaining-wall / vaulted-arcade footing exclusion mask.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RetainingWallFootingMask {
    pub id: String,
    pub polyline_xz: Vec<[f64; 2]>,
    pub footing_half_width_m: f64,
    pub base_y_m: f64,
    pub top_y_m: f64,
}

/// Authoritative water-body / harbor-basin / stream-channel exclusion mask.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WaterBodyMask {
    pub id: String,
    /// Closed XZ water footprint polygon (harbor basin, lake, pond, river reach).
    pub polygon_xz: Vec<[f64; 2]>,
    /// Optional shoreline polyline paired with `water_datum_y_m` for coastal/bank margins.
    pub shoreline_polyline_xz: Vec<[f64; 2]>,
    pub water_datum_y_m: f64,
    pub shore_buffer_m: f64,
}

/// Unified v0.7.0 real spatial & surface exclusion mask preventing vegetation from clipping
/// paved roads/cobblestone plazas, retaining-wall footings, or harbor/river water bodies.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HabitatExclusionMask {
    pub paved_roads: Vec<PavedRoadMask>,
    pub paved_polygons_xz: Vec<Vec<[f64; 2]>>,
    pub retaining_walls: Vec<RetainingWallFootingMask>,
    pub water_bodies: Vec<WaterBodyMask>,
    pub water_datum_y_m: Option<f64>,
    pub water_shore_buffer_m: f64,
    pub cobble_paving_threshold: f32,
}

impl Default for HabitatExclusionMask {
    fn default() -> Self {
        Self {
            paved_roads: Vec::new(),
            paved_polygons_xz: Vec::new(),
            retaining_walls: Vec::new(),
            water_bodies: Vec::new(),
            water_datum_y_m: None,
            water_shore_buffer_m: V07_DEFAULT_WATER_SHORE_BUFFER_M,
            cobble_paving_threshold: V07_DEFAULT_PAVING_EXCLUSION_THRESHOLD,
        }
    }
}

impl HabitatExclusionMask {
    /// Compile real retaining-wall footing, waterfront quay/bridge/datum, and paved-road masks
    /// directly from a validated [`CompositionSpec`].
    pub fn from_composition(spec: &CompositionSpec) -> Self {
        let mut mask = Self::default();
        mask.add_arcade_walls(&spec.arcade_walls);
        mask.add_waterfronts(&spec.waterfronts);
        mask
    }

    /// Append vaulted arcade / retaining wall footing masks from [`ArcadeWallSpec`] entries.
    pub fn add_arcade_walls(&mut self, walls: &[ArcadeWallSpec]) {
        for wall in walls {
            let footing_half_w =
                (V07_DEFAULT_WALL_FOOTING_HALF_WIDTH_M + wall.recess_depth_m.max(0.0) * 0.5)
                    .clamp(1.0, 3.0);
            self.retaining_walls.push(RetainingWallFootingMask {
                id: wall.id.clone(),
                polyline_xz: wall.polyline_xz.clone(),
                footing_half_width_m: footing_half_w,
                base_y_m: wall.base_elevation_m,
                top_y_m: wall.top_elevation_m,
            });
        }
    }

    /// Append water datum, waterfront quays, and harbor bridge footprints from [`WaterfrontDomainSpec`].
    pub fn add_waterfronts(&mut self, waterfronts: &[WaterfrontDomainSpec]) {
        for wf in waterfronts {
            let datum = wf.reflection_foam.water_datum_y_m;
            if datum.is_finite() {
                self.water_datum_y_m = Some(match self.water_datum_y_m {
                    Some(prev) => prev.max(datum),
                    None => datum,
                });
            }
            for quay in &wf.quays {
                if quay.polygon_xz.len() >= 3 {
                    self.paved_polygons_xz.push(quay.polygon_xz.clone());
                }
            }
            for bridge in &wf.bridges {
                let half_w = (bridge.width_m.max(2.0)) * 0.5;
                let lo_y = bridge.from_xyz[1].min(bridge.to_xyz[1]);
                let hi_y = bridge.from_xyz[1].max(bridge.to_xyz[1]);
                self.paved_roads.push(PavedRoadMask {
                    id: bridge.id.clone(),
                    polyline_xz: vec![
                        [bridge.from_xyz[0], bridge.from_xyz[2]],
                        [bridge.to_xyz[0], bridge.to_xyz[2]],
                    ],
                    half_width_m: half_w,
                    curb_margin_m: 0.35,
                    elevation_band_m: [lo_y, hi_y],
                    is_bridge: true,
                });
            }
            if !wf.shoreline_polyline_xz.is_empty() {
                self.water_bodies.push(WaterBodyMask {
                    id: wf.id.clone(),
                    polygon_xz: Vec::new(),
                    shoreline_polyline_xz: wf.shoreline_polyline_xz.clone(),
                    water_datum_y_m: datum,
                    shore_buffer_m: wf
                        .reflection_foam
                        .shore_foam_width_m
                        .clamp(0.35, 1.5),
                });
            }
        }
    }

    /// Evaluate whether a candidate placement at `(x, z)` spanning `[placed_y_m, top_y_m]` with
    /// horizontal footprint clearance `clearance_r_m` is permitted or excluded by paved roads,
    /// cobblestone paving, retaining-wall footings, or water bodies.
    #[allow(clippy::too_many_arguments)]
    pub fn evaluate_point(
        &self,
        x: f64,
        z: f64,
        support_y_m: f64,
        placed_y_m: f64,
        top_y_m: f64,
        clearance_r_m: f64,
        surface_class: Option<SurfaceClass>,
        ground_cover: Option<&GroundCover>,
        packed_surface: Option<&PackedSurfaceChannels>,
    ) -> ExclusionVerdict {
        let r = clearance_r_m.max(0.0);

        // 1. Semantic SurfaceClass check (cobble paving, masonry walls, water surfaces).
        if let Some(sc) = surface_class {
            match sc {
                SurfaceClass::WaterSurface | SurfaceClass::WaterChannelStone => {
                    return ExclusionVerdict::Excluded(ExclusionReason::WaterBody);
                }
                SurfaceClass::CobblePaving
                | SurfaceClass::AshlarMasonry
                | SurfaceClass::BridgeMasonry
                | SurfaceClass::PlinthMasonry
                | SurfaceClass::TimberDeck => {
                    return ExclusionVerdict::Excluded(ExclusionReason::CobblePaving);
                }
                SurfaceClass::RetainingMasonry => {
                    return ExclusionVerdict::Excluded(ExclusionReason::RetainingWallFooting);
                }
                SurfaceClass::Unknown => {
                    return ExclusionVerdict::Excluded(ExclusionReason::ForbiddenSurfaceClass);
                }
                _ => {}
            }
        }

        // 2. Authoritative v0.7 GroundCover paving exclusion (cobble streets & plazas).
        if let Some(gc) = ground_cover {
            if gc.paving.is_finite() && gc.paving >= self.cobble_paving_threshold {
                return ExclusionVerdict::Excluded(ExclusionReason::CobblePaving);
            }
        }

        // 3. Packed WP-070-H surface channel cobble/masonry check (zero soil + high special channel).
        if let Some(packed) = packed_surface {
            let decoded = packed.decode();
            if decoded.soil_depth_m <= 0.06
                && packed.custom1[WEIGHT_COBBLE_SAND_SNOW] >= 0.45
                && support_y_m > 7.5
                && support_y_m < 140.0
            {
                return ExclusionVerdict::Excluded(ExclusionReason::CobblePaving);
            }
        }

        // 4. Water datum & explicit water body polygons / shoreline splash buffer.
        if let Some(datum_y) = self.water_datum_y_m {
            let shore_buf = self.water_shore_buffer_m.max(0.0);
            if support_y_m <= datum_y + shore_buf || placed_y_m <= datum_y {
                return ExclusionVerdict::Excluded(ExclusionReason::WaterBody);
            }
        }
        for wb in &self.water_bodies {
            let buf = wb.shore_buffer_m.max(0.0);
            if !wb.polygon_xz.is_empty()
                && (point_in_polygon_xz(x, z, &wb.polygon_xz)
                    || point_to_polygon_distance_xz(x, z, &wb.polygon_xz) <= r + buf + 1e-6)
            {
                return ExclusionVerdict::Excluded(ExclusionReason::WaterBody);
            }
            if !wb.shoreline_polyline_xz.is_empty()
                && support_y_m <= wb.water_datum_y_m + buf + 0.5
            {
                for seg in wb.shoreline_polyline_xz.windows(2) {
                    let (d, _) = point_to_segment_distance_and_t_2d([x, z], seg[0], seg[1]);
                    if d <= r + buf + 1e-6 {
                        return ExclusionVerdict::Excluded(ExclusionReason::WaterBody);
                    }
                }
            }
        }

        // 5. Retaining-wall footings (polylines + footing half-width + elevation span).
        for wall in &self.retaining_walls {
            let pad = wall.footing_half_width_m.max(0.5) + r;
            if top_y_m < wall.base_y_m - 2.5 || placed_y_m > wall.top_y_m + 3.0 {
                continue;
            }
            for seg in wall.polyline_xz.windows(2) {
                let (d, _) = point_to_segment_distance_and_t_2d([x, z], seg[0], seg[1]);
                if d <= pad + 1e-6 {
                    return ExclusionVerdict::Excluded(ExclusionReason::RetainingWallFooting);
                }
            }
        }

        // 6. Paved road corridors & cobblestone plazas.
        for road in &self.paved_roads {
            let pad = road.half_width_m.max(0.5) + road.curb_margin_m.max(0.0) + r;
            for seg in road.polyline_xz.windows(2) {
                let (d, t) = point_to_segment_distance_and_t_2d([x, z], seg[0], seg[1]);
                if d <= pad + 1e-6 {
                    let seg_y = road.elevation_band_m[0]
                        + (road.elevation_band_m[1] - road.elevation_band_m[0]) * t;
                    if road.is_bridge {
                        if top_y_m >= seg_y - 2.0 && placed_y_m <= seg_y + 4.5 {
                            return ExclusionVerdict::Excluded(ExclusionReason::PavedRoad);
                        }
                    } else if top_y_m >= road.elevation_band_m[0] - 18.0
                        && placed_y_m <= road.elevation_band_m[1] + 12.0
                    {
                        return ExclusionVerdict::Excluded(ExclusionReason::PavedRoad);
                    }
                }
            }
        }
        for poly in &self.paved_polygons_xz {
            if poly.len() >= 3
                && (point_in_polygon_xz(x, z, poly)
                    || point_to_polygon_distance_xz(x, z, poly) <= r + 1e-6)
            {
                return ExclusionVerdict::Excluded(ExclusionReason::CobblePaving);
            }
        }

        ExclusionVerdict::Allowed
    }
}

// ---------------------------------------------------------------------------
// v0.7.0 5-Band Canopy Continuity & 6-Stratum Ecological Layering (`WP-070-N`)
// ---------------------------------------------------------------------------

/// Five authoritative Astra §8.2 distance bands bridging near GLB forests to horizon mountain cover.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CanopyDistanceBand {
    /// `0-35 m`: full GLB trees, branches/foliage, and full ecological understory (crown proxy FORBIDDEN).
    NearFullGlb,
    /// `35-120 m`: simplified tree MultiMesh (`lod1`/`lod2`).
    MidMultiMesh,
    /// `120-450 m`: real canopy clusters & treeline.
    ClusterTreeline,
    /// `450-1400 m`: forest belt geometry & coverage.
    ForestBelt,
    /// `> 1400 m`: mountain shading & silhouette coverage.
    HorizonShading,
}

impl CanopyDistanceBand {
    pub const ALL: [Self; 5] = [
        Self::NearFullGlb,
        Self::MidMultiMesh,
        Self::ClusterTreeline,
        Self::ForestBelt,
        Self::HorizonShading,
    ];

    /// Classify a camera-to-patch distance in meters into one of the 5 Astra §8.2 bands.
    #[inline]
    pub fn from_distance_m(distance_m: f32) -> Self {
        let d = if distance_m.is_finite() {
            distance_m.max(0.0)
        } else {
            0.0
        };
        if d <= V07_CANOPY_NEAR_GLB_MAX_M {
            Self::NearFullGlb
        } else if d <= V07_CANOPY_MID_MULTIMESH_MAX_M {
            Self::MidMultiMesh
        } else if d <= V07_CANOPY_CLUSTER_TREELINE_MAX_M {
            Self::ClusterTreeline
        } else if d <= V07_CANOPY_FOREST_BELT_MAX_M {
            Self::ForestBelt
        } else {
            Self::HorizonShading
        }
    }

    #[inline]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::NearFullGlb => "near_full_glb",
            Self::MidMultiMesh => "mid_multimesh",
            Self::ClusterTreeline => "cluster_treeline",
            Self::ForestBelt => "forest_belt",
            Self::HorizonShading => "horizon_shading",
        }
    }

    #[inline]
    pub const fn distance_range_m(self) -> (f32, Option<f32>) {
        match self {
            Self::NearFullGlb => (0.0, Some(V07_CANOPY_NEAR_GLB_MAX_M)),
            Self::MidMultiMesh => (
                V07_CANOPY_NEAR_GLB_MAX_M,
                Some(V07_CANOPY_MID_MULTIMESH_MAX_M),
            ),
            Self::ClusterTreeline => (
                V07_CANOPY_MID_MULTIMESH_MAX_M,
                Some(V07_CANOPY_CLUSTER_TREELINE_MAX_M),
            ),
            Self::ForestBelt => (
                V07_CANOPY_CLUSTER_TREELINE_MAX_M,
                Some(V07_CANOPY_FOREST_BELT_MAX_M),
            ),
            Self::HorizonShading => (V07_CANOPY_FOREST_BELT_MAX_M, None),
        }
    }

    /// Returns `false` for `0-35 m` (crown proxy strictly forbidden in near field!).
    #[inline]
    pub const fn allows_crown_proxy(self) -> bool {
        !matches!(self, Self::NearFullGlb | Self::MidMultiMesh)
    }

    /// Returns `true` iff full GLB geometry is required in this band.
    #[inline]
    pub const fn requires_full_glb(self) -> bool {
        matches!(self, Self::NearFullGlb)
    }
}

/// Deterministic representation of one [`CanopyPatch`] at one of the 5 Astra §8.2 distance bands.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CanopyBandRepresentation {
    pub band: CanopyDistanceBand,
    pub patch: CanopyPatch,
    pub dominant_species_id: String,
    pub min_distance_m: f32,
    pub max_distance_m: Option<f32>,
    pub lod_mode: String,
    pub allow_crown_proxy: bool,
    pub use_full_glb: bool,
    pub include_understory: bool,
    pub effective_canopy_height_m: f32,
    pub effective_crown_width_m: f32,
    pub effective_density: f32,
    pub foliage_albedo_rgb: [f32; 3],
    pub cluster_spacing_m: f32,
    pub belt_coverage_01: f32,
    pub horizon_shading_weight: f32,
}

/// Validation report for cross-band canopy continuity on a single forest patch.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CanopyContinuityReport {
    pub valid: bool,
    pub patch_species_consistent: bool,
    pub patch_bounds_consistent: bool,
    pub patch_height_consistent: bool,
    pub near_band_forbids_crown_proxy: bool,
    pub max_adjacent_crown_width_delta: f32,
    pub max_adjacent_color_delta: f32,
    pub band_count: usize,
}

/// Complete 5-band continuity profile anchored to a single authoritative [`CanopyPatch`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CanopyContinuityProfile {
    pub community_id: String,
    pub dominant_species_id: String,
    pub patch: CanopyPatch,
    pub bands: [CanopyBandRepresentation; 5],
}

impl CanopyContinuityProfile {
    /// Resolve the band representation governing camera distance `distance_m`.
    #[inline]
    pub fn band_for_distance(&self, distance_m: f32) -> &CanopyBandRepresentation {
        let idx = match CanopyDistanceBand::from_distance_m(distance_m) {
            CanopyDistanceBand::NearFullGlb => 0,
            CanopyDistanceBand::MidMultiMesh => 1,
            CanopyDistanceBand::ClusterTreeline => 2,
            CanopyDistanceBand::ForestBelt => 3,
            CanopyDistanceBand::HorizonShading => 4,
        };
        &self.bands[idx]
    }

    /// Maximum fractional crown-width change `|w_{k+1} - w_k| / max(w_k, 1e-4)` across adjacent bands.
    pub fn max_adjacent_crown_width_delta(&self) -> f32 {
        let mut worst = 0.0_f32;
        for w in self.bands.windows(2) {
            let a = w[0].effective_crown_width_m.max(1e-4);
            let b = w[1].effective_crown_width_m.max(1e-4);
            let delta = ((b - a).abs() / a).max((a - b).abs() / b);
            if delta > worst {
                worst = delta;
            }
        }
        worst
    }

    /// Maximum Euclidean RGB color delta across adjacent bands for the same species patch.
    pub fn max_adjacent_color_delta(&self) -> f32 {
        let mut worst = 0.0_f32;
        for w in self.bands.windows(2) {
            let ca = w[0].foliage_albedo_rgb;
            let cb = w[1].foliage_albedo_rgb;
            let dr = ca[0] - cb[0];
            let dg = ca[1] - cb[1];
            let db = ca[2] - cb[2];
            let dist = (dr * dr + dg * dg + db * db).sqrt();
            if dist > worst {
                worst = dist;
            }
        }
        worst
    }

    /// Verify all v0.7.0 canopy continuity invariants (locked species, bounds, height, zero
    /// `0-35 m` crown proxy, `<= 12%` adjacent crown width delta, smooth albedo transition).
    pub fn validate(&self) -> Result<CanopyContinuityReport, SiteError> {
        validate_canopy_patch(&self.patch)?;
        let patch_species_consistent = self
            .bands
            .iter()
            .all(|b| b.patch.dominant_species == self.patch.dominant_species
                && b.dominant_species_id == self.dominant_species_id);
        let patch_bounds_consistent = self.bands.iter().all(|b| b.patch.bounds == self.patch.bounds);
        let patch_height_consistent = self.bands.iter().all(|b| {
            (b.patch.canopy_height_m - self.patch.canopy_height_m).abs() <= 1e-4
                && (b.effective_canopy_height_m - self.patch.canopy_height_m).abs() <= 0.15
        });
        let near_band_forbids_crown_proxy = !self.bands[0].allow_crown_proxy
            && self.bands[0].use_full_glb
            && self.bands[0].band == CanopyDistanceBand::NearFullGlb;
        let max_adj_w = self.max_adjacent_crown_width_delta();
        let max_adj_c = self.max_adjacent_color_delta();

        if !patch_species_consistent || !patch_bounds_consistent || !patch_height_consistent {
            return Err(SiteError::OutOfBounds {
                field: format!("canopy_continuity.{}", self.community_id),
                reason: "all 5 distance bands must preserve identical patch species, bounds, and canopy_height_m"
                    .to_string(),
            });
        }
        if !near_band_forbids_crown_proxy {
            return Err(SiteError::OutOfBounds {
                field: format!("canopy_continuity.{}.near_band", self.community_id),
                reason: "0-35 m near band must require full GLB and forbid crown_proxy".to_string(),
            });
        }
        if max_adj_w > V07_MAX_ADJACENT_CROWN_WIDTH_DELTA + 1e-6 {
            return Err(SiteError::OutOfBounds {
                field: format!("canopy_continuity.{}.crown_width_delta", self.community_id),
                reason: format!(
                    "adjacent band crown width delta {max_adj_w:.4} exceeds 12% limit"
                ),
            });
        }
        if max_adj_c > V07_MAX_ADJACENT_COLOR_DELTA + 1e-6 {
            return Err(SiteError::OutOfBounds {
                field: format!("canopy_continuity.{}.color_delta", self.community_id),
                reason: format!(
                    "adjacent band color delta {max_adj_c:.4} exceeds continuity threshold {V07_MAX_ADJACENT_COLOR_DELTA:.2}"
                ),
            });
        }

        Ok(CanopyContinuityReport {
            valid: true,
            patch_species_consistent,
            patch_bounds_consistent,
            patch_height_consistent,
            near_band_forbids_crown_proxy,
            max_adjacent_crown_width_delta: max_adj_w,
            max_adjacent_color_delta: max_adj_c,
            band_count: self.bands.len(),
        })
    }
}

/// Six ecological strata required by Astra §11 `WP-070-N`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EcologicalStratum {
    /// Mature forest canopy trees.
    Canopy,
    /// Sub-canopy / saplings filling understory gaps.
    SubCanopy,
    /// Woody shrubs and forest-edge thickets.
    Shrub,
    /// Ground-level grass tufts, ferns, and clover swards.
    GrassTuft,
    /// Fallen deadwood, twigs, and organic forest-floor litter beneath canopy crowns.
    DeadwoodLitter,
    /// Shallow-soil / talus / scree transition from soil/grass onto bare rock.
    BareRockTransition,
}

impl EcologicalStratum {
    pub const ALL: [Self; 6] = [
        Self::Canopy,
        Self::SubCanopy,
        Self::Shrub,
        Self::GrassTuft,
        Self::DeadwoodLitter,
        Self::BareRockTransition,
    ];

    #[inline]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Canopy => "canopy",
            Self::SubCanopy => "sub_canopy",
            Self::Shrub => "shrub",
            Self::GrassTuft => "grass_tuft",
            Self::DeadwoodLitter => "deadwood_litter",
            Self::BareRockTransition => "bare_rock_transition",
        }
    }
}

/// Enriched v0.7.0 ecological stratum placement carrying unified `WP-070-H` packed surface channels,
/// explicit stratum identity, physical crown/height bounds, and root embedment metadata.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EcologicalStratumInstance {
    pub instance_id: u64,
    pub stratum: EcologicalStratum,
    pub habitat_layer: HabitatLayer,
    pub entry_id: String,
    pub species_code: u32,
    pub position_q: [Q; 3],
    pub span_id: u64,
    pub yaw_rad: f32,
    pub scale: f32,
    pub crown_radius_m: f32,
    pub height_m: f32,
    pub root_embed_m: f32,
    pub ground_slope_rad: f32,
    pub soil_depth_m: f32,
    pub litter_weight_01: f32,
    pub rock_transition_weight_01: f32,
    pub surface_channels: PackedSurfaceChannels,
}

/// Complete v0.7.0 community synthesis bundling base `HabitatCommunityResult`, validated
/// [`CanopyPatch`], 5-band [`CanopyContinuityProfile`], and all 6 [`EcologicalStratum`] layers.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CommunityV07Result {
    pub base: HabitatCommunityResult,
    pub canopy_patch: CanopyPatch,
    pub continuity: CanopyContinuityProfile,
    pub strata_instances: Vec<EcologicalStratumInstance>,
    pub stratum_counts: BTreeMap<EcologicalStratum, usize>,
}

/// Deterministic non-zero `u32` species identifier derived from catalog `species_id`.
pub fn stable_species_code(species_id: &str) -> u32 {
    let h = hash_str_64(species_id.trim());
    let folded = ((h >> 32) ^ h) as u32;
    if folded == 0 { 1 } else { folded }
}

/// Canonical species foliage RGB albedo shared across all 5 distance bands and `SeedHabitatRenderer`.
pub fn canonical_species_foliage_rgb(species_id: &str) -> [f32; 3] {
    let low = species_id.to_ascii_lowercase();
    if low.contains("basalt") {
        return [0.28, 0.30, 0.34];
    }
    if low.contains("boulder") || low.contains("shale") || low.contains("outcrop") {
        return if low.contains("moss") {
            [0.42, 0.48, 0.38]
        } else {
            [0.52, 0.50, 0.46]
        };
    }
    if low.contains("crimson") || low.contains("maple") {
        return [0.72, 0.30, 0.16];
    }
    if low.contains("golden") || low.contains("ginkgo") || low.contains("sugar_maple") {
        return [0.78, 0.62, 0.20];
    }
    if low.contains("cherry") || low.contains("blossom") {
        return [0.86, 0.62, 0.68];
    }
    if low.contains("snow") || low.contains("rime") || low.contains("larch") || low.contains("fir") {
        return [0.22, 0.38, 0.32];
    }
    if low.contains("pine") || low.contains("cypress") {
        return [0.18, 0.36, 0.24];
    }
    if low.contains("birch") || low.contains("beech") || low.contains("oak") {
        return [0.24, 0.48, 0.24];
    }
    if low.contains("willow") || low.contains("fern") || low.contains("reed") {
        return [0.28, 0.54, 0.30];
    }
    if low.contains("bluebell") || low.contains("hydrangea") {
        return [0.46, 0.56, 0.84];
    }
    if low.contains("rose") || low.contains("briar") {
        return [0.32, 0.50, 0.28];
    }
    [0.30, 0.54, 0.26]
}

/// Build and validate a [`CanopyPatch`] (`bounds`, `density`, `canopy_height_m`,
/// `dominant_species`, `age_variance`) directly from a generated community.
pub fn build_canopy_patch_from_community(
    zone: &HabitatCommunitySpec,
    result: &HabitatCommunityResult,
    asset_metrics: &HabitatAssetMetricsCatalog,
) -> Result<CanopyPatch, SiteError> {
    let mut pts_q: Vec<PointQ> = Vec::with_capacity(zone.polygon_xz.len());
    for &[x, z] in &zone.polygon_xz {
        pts_q.push(PointQ::from_meters(x, z)?);
    }
    let bounds = BoundsXZ::from_points(&pts_q)?;

    let mut heights: Vec<f64> = Vec::new();
    let mut scales: Vec<f64> = Vec::new();
    let mut sapling_count = 0usize;
    for inst in &result.instances {
        match inst.layer {
            HabitatLayer::CanopyTree => {
                heights.push(asset_metrics.real_height_m(&inst.entry_id, inst.scale));
                scales.push(f64::from(inst.scale));
            }
            HabitatLayer::Sapling => {
                sapling_count += 1;
            }
            _ => {}
        }
    }

    let canopy_height_m = if !heights.is_empty() {
        let sum: f64 = heights.iter().copied().sum();
        (sum / heights.len() as f64) as f32
    } else {
        asset_metrics.real_height_m(&zone.dominant_species, 1.0) as f32
    }
    .max(0.0);

    let density = if result.metrics.forestable_area_m2 > 1e-3 && !heights.is_empty() {
        (result.metrics.canopy_coverage_01 as f32).clamp(0.0, 1.0)
    } else {
        zone.canopy_coverage_target.clamp(0.0, 1.0)
    };

    let age_variance = if scales.len() >= 2 {
        let mean_s = scales.iter().copied().sum::<f64>() / scales.len() as f64;
        let var_s = scales
            .iter()
            .map(|s| {
                let d = s - mean_s;
                d * d
            })
            .sum::<f64>()
            / scales.len() as f64;
        let std_s = var_s.sqrt();
        let sapling_mix =
            sapling_count as f64 / (scales.len() + sapling_count).max(1) as f64;
        ((std_s / 0.22) * 0.65 + sapling_mix * 0.35).clamp(0.0, 1.0) as f32
    } else if sapling_count > 0 {
        0.35
    } else {
        0.15
    };

    let patch = CanopyPatch {
        bounds,
        density,
        canopy_height_m,
        dominant_species: stable_species_code(&zone.dominant_species),
        age_variance,
    };
    validate_canopy_patch(&patch)?;
    Ok(patch)
}

/// Construct the 5-band [`CanopyContinuityProfile`] anchored to a single [`CanopyPatch`],
/// guaranteeing identical species identity, footprint bounds, and mean canopy height across
/// `0-35 m`, `35-120 m`, `120-450 m`, `450-1400 m`, and `> 1400 m`.
pub fn build_canopy_continuity_profile(
    community_id: &str,
    dominant_species_id: &str,
    patch: CanopyPatch,
    asset_metrics: &HabitatAssetMetricsCatalog,
) -> Result<CanopyContinuityProfile, SiteError> {
    validate_canopy_patch(&patch)?;
    let base_crown_w = (asset_metrics.effective_crown_radius_m(dominant_species_id, 1.0) * 2.0)
        .max(1.5) as f32;
    let base_rgb = canonical_species_foliage_rgb(dominant_species_id);
    // Subtle atmospheric harmony target shifts smoothly without harsh hue jumps (max step <= 0.025).
    let far_harmony = [
        (base_rgb[0] * 0.88 + 0.04).clamp(0.0, 1.0),
        (base_rgb[1] * 0.90 + 0.04).clamp(0.0, 1.0),
        (base_rgb[2] * 0.92 + 0.05).clamp(0.0, 1.0),
    ];

    let blend_rgb = |t: f32| -> [f32; 3] {
        [
            base_rgb[0] + (far_harmony[0] - base_rgb[0]) * t,
            base_rgb[1] + (far_harmony[1] - base_rgb[1]) * t,
            base_rgb[2] + (far_harmony[2] - base_rgb[2]) * t,
        ]
    };

    // Crown width multipliers step by <= 2.1% per band (strictly <= 12% contract!).
    let specs: [(
        CanopyDistanceBand,
        &str,
        bool,
        bool,
        bool,
        f32,
        f32,
        f32,
        f32,
        f32,
    ); 5] = [
        (
            CanopyDistanceBand::NearFullGlb,
            "lod0_full_glb",
            false,
            true,
            true,
            1.00,
            0.00,
            base_crown_w * 1.15,
            patch.density,
            0.0,
        ),
        (
            CanopyDistanceBand::MidMultiMesh,
            "simplified_multimesh",
            false,
            true,
            true,
            0.98,
            0.22,
            base_crown_w * 1.25,
            patch.density,
            0.08,
        ),
        (
            CanopyDistanceBand::ClusterTreeline,
            "canopy_cluster_treeline",
            true,
            false,
            false,
            0.96,
            0.48,
            (base_crown_w * 2.2).max(10.0),
            patch.density,
            0.25,
        ),
        (
            CanopyDistanceBand::ForestBelt,
            "forest_belt_geometry",
            true,
            false,
            false,
            0.95,
            0.74,
            (base_crown_w * 4.0).max(20.0),
            patch.density,
            0.65,
        ),
        (
            CanopyDistanceBand::HorizonShading,
            "mountain_horizon_shading",
            true,
            false,
            false,
            0.94,
            1.00,
            (base_crown_w * 8.0).max(40.0),
            patch.density,
            1.0,
        ),
    ];

    let bands = specs.map(
        |(
            band,
            lod_mode,
            allow_crown_proxy,
            use_full_glb,
            include_understory,
            width_mult,
            color_t,
            cluster_spacing_m,
            belt_coverage_01,
            horizon_shading_weight,
        )| {
            let (min_distance_m, max_distance_m) = band.distance_range_m();
            CanopyBandRepresentation {
                band,
                patch,
                dominant_species_id: dominant_species_id.to_string(),
                min_distance_m,
                max_distance_m,
                lod_mode: lod_mode.to_string(),
                allow_crown_proxy,
                use_full_glb,
                include_understory,
                effective_canopy_height_m: patch.canopy_height_m,
                effective_crown_width_m: base_crown_w * width_mult,
                effective_density: patch.density,
                foliage_albedo_rgb: blend_rgb(color_t),
                cluster_spacing_m,
                belt_coverage_01,
                horizon_shading_weight,
            }
        },
    );

    let profile = CanopyContinuityProfile {
        community_id: community_id.to_string(),
        dominant_species_id: dominant_species_id.to_string(),
        patch,
        bands,
    };
    profile.validate()?;
    Ok(profile)
}

// ---------------------------------------------------------------------------
// World Context & Community Output Types
// ---------------------------------------------------------------------------

/// External terrain, street, urban block, protected-volume, exclusion-mask, and H1/H2/H3 corridor
/// context supplied to [`generate_community_in_world`], [`generate_community_v07`], and
/// [`place_geological_outcrops`].
pub struct CommunityWorldContext<'a> {
    pub query: &'a dyn SurfaceQuery,
    pub macro_field: &'a dyn MacroField,
    pub streets: &'a [StreetFrontageSpec],
    pub urban_blocks: &'a [UrbanBlockSpec],
    pub protected_volumes: Vec<&'a ProtectedVolume>,
    pub visual_corridors: &'a [VisualCorridorV06Spec],
    pub legacy_corridors: &'a [ViewCorridorSpec],
    pub road_graph: Option<&'a RoadGraphPlan>,
    pub parcels: &'a [ParcelSpec],
    pub extra_aabb_exclusions_xz: Vec<[f64; 4]>,
    pub root_embed_range_m: [f64; 2],
    pub exclusion_mask: HabitatExclusionMask,
}

impl<'a> CommunityWorldContext<'a> {
    /// Create a minimal terrain-only world context.
    pub fn new(query: &'a dyn SurfaceQuery, macro_field: &'a dyn MacroField) -> Self {
        Self {
            query,
            macro_field,
            streets: &[],
            urban_blocks: &[],
            protected_volumes: Vec::new(),
            visual_corridors: &[],
            legacy_corridors: &[],
            road_graph: None,
            parcels: &[],
            extra_aabb_exclusions_xz: Vec::new(),
            root_embed_range_m: [DEFAULT_MIN_ROOT_EMBED_M, DEFAULT_MAX_ROOT_EMBED_M],
            exclusion_mask: HabitatExclusionMask::default(),
        }
    }

    /// Build a world context wired directly to a validated v0.6 [`CompositionSpec`].
    pub fn from_composition(
        spec: &'a CompositionSpec,
        query: &'a dyn SurfaceQuery,
        macro_field: &'a dyn MacroField,
    ) -> Self {
        let mut extra_aabb_exclusions_xz = Vec::new();
        for hab in &spec.habitat_communities {
            extra_aabb_exclusions_xz.extend_from_slice(&hab.aabb_exclusions_xz);
        }
        Self {
            query,
            macro_field,
            streets: &spec.street_frontages,
            urban_blocks: &spec.urban_blocks,
            protected_volumes: spec.protected_volumes.iter().collect(),
            visual_corridors: &spec.visual_corridors,
            legacy_corridors: &[],
            road_graph: None,
            parcels: &[],
            extra_aabb_exclusions_xz,
            root_embed_range_m: [DEFAULT_MIN_ROOT_EMBED_M, DEFAULT_MAX_ROOT_EMBED_M],
            exclusion_mask: HabitatExclusionMask::from_composition(spec),
        }
    }

    /// Build a combined world context merging v0.6 [`CompositionSpec`] streets, blocks, corridors,
    /// arcade walls, waterfronts, and protected volumes with a base v0.5 [`ReliefSitePlan`]'s road
    /// graph, parcels, and volumes.
    pub fn from_composition_and_plan(
        spec: &'a CompositionSpec,
        plan: &'a ReliefSitePlan,
        query: &'a dyn SurfaceQuery,
        macro_field: &'a dyn MacroField,
    ) -> Self {
        let mut protected_volumes: Vec<&'a ProtectedVolume> =
            Vec::with_capacity(spec.protected_volumes.len() + plan.protected_volumes.len());
        let mut seen: BTreeSet<&str> = BTreeSet::new();
        for pv in &spec.protected_volumes {
            if seen.insert(pv.id.as_str()) {
                protected_volumes.push(pv);
            }
        }
        for pv in &plan.protected_volumes {
            if seen.insert(pv.id.as_str()) {
                protected_volumes.push(pv);
            }
        }
        let mut extra_aabb_exclusions_xz = Vec::new();
        for hab in &spec.habitat_communities {
            extra_aabb_exclusions_xz.extend_from_slice(&hab.aabb_exclusions_xz);
        }
        Self {
            query,
            macro_field,
            streets: &spec.street_frontages,
            urban_blocks: &spec.urban_blocks,
            protected_volumes,
            visual_corridors: &spec.visual_corridors,
            legacy_corridors: &plan.view_corridors,
            road_graph: Some(&plan.road_graph),
            parcels: &plan.parcels,
            extra_aabb_exclusions_xz,
            root_embed_range_m: [DEFAULT_MIN_ROOT_EMBED_M, DEFAULT_MAX_ROOT_EMBED_M],
            exclusion_mask: HabitatExclusionMask::from_composition(spec),
        }
    }

    pub fn with_streets(mut self, streets: &'a [StreetFrontageSpec]) -> Self {
        self.streets = streets;
        self
    }

    pub fn with_urban_blocks(mut self, blocks: &'a [UrbanBlockSpec]) -> Self {
        self.urban_blocks = blocks;
        self
    }

    pub fn with_protected_volumes(mut self, volumes: &'a [ProtectedVolume]) -> Self {
        self.protected_volumes.extend(volumes.iter());
        self
    }

    pub fn with_visual_corridors(mut self, corridors: &'a [VisualCorridorV06Spec]) -> Self {
        self.visual_corridors = corridors;
        self
    }

    pub fn with_legacy_corridors(mut self, corridors: &'a [ViewCorridorSpec]) -> Self {
        self.legacy_corridors = corridors;
        self
    }

    pub fn with_road_graph(mut self, road_graph: &'a RoadGraphPlan) -> Self {
        self.road_graph = Some(road_graph);
        self
    }

    pub fn with_parcels(mut self, parcels: &'a [ParcelSpec]) -> Self {
        self.parcels = parcels;
        self
    }

    pub fn with_extra_aabb_exclusions(mut self, exclusions: Vec<[f64; 4]>) -> Self {
        self.extra_aabb_exclusions_xz = exclusions;
        self
    }

    pub fn with_root_embed_range(mut self, range_m: [f64; 2]) -> Self {
        self.root_embed_range_m = range_m;
        self
    }

    pub fn with_exclusion_mask(mut self, mask: HabitatExclusionMask) -> Self {
        self.exclusion_mask = mask;
        self
    }

    pub fn with_arcade_walls(mut self, walls: &[ArcadeWallSpec]) -> Self {
        self.exclusion_mask.add_arcade_walls(walls);
        self
    }

    pub fn with_waterfronts(mut self, waterfronts: &[WaterfrontDomainSpec]) -> Self {
        self.exclusion_mask.add_waterfronts(waterfronts);
        self
    }

    pub fn with_paved_polygons(mut self, polygons: Vec<Vec<[f64; 2]>>) -> Self {
        self.exclusion_mask.paved_polygons_xz.extend(polygons);
        self
    }

    pub fn with_retaining_walls(mut self, walls: Vec<RetainingWallFootingMask>) -> Self {
        self.exclusion_mask.retaining_walls.extend(walls);
        self
    }

    pub fn with_water_bodies(mut self, bodies: Vec<WaterBodyMask>) -> Self {
        self.exclusion_mask.water_bodies.extend(bodies);
        self
    }

    pub fn with_water_datum_y_m(mut self, datum_y_m: f64) -> Self {
        self.exclusion_mask.water_datum_y_m = Some(datum_y_m);
        self
    }
}

/// Diagnostic and acceptance metrics returned alongside generated community instances.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct HabitatCommunityMetrics {
    pub zone_area_m2: f64,
    pub forestable_area_m2: f64,
    pub canopy_tree_count: usize,
    pub dominant_tree_count: usize,
    pub dominant_species_share_01: f64,
    pub canopy_coverage_01: f64,
    pub sapling_count: usize,
    pub shrub_count: usize,
    pub groundcover_count: usize,
    pub boulder_count: usize,
    pub wildflower_count: usize,
    pub wildflower_area_cover_pct: f64,
    pub wildflower_ground_share_pct: f64,
    pub rejected_oversized_boulders: usize,
    pub rejected_out_of_zone_species: usize,
    pub rejected_aabb_clearance: usize,
    pub rejected_sightline: usize,
    pub rejected_pairwise_spacing: usize,
    pub rejected_slope_or_grounding: usize,
    #[serde(default)]
    pub rejected_paved_road: usize,
    #[serde(default)]
    pub rejected_retaining_wall: usize,
    #[serde(default)]
    pub rejected_water_body: usize,
    #[serde(default)]
    pub deadwood_litter_count: usize,
    #[serde(default)]
    pub bare_rock_transition_count: usize,
}

/// Deterministic ecological community generation result (`WP-060-I` + `WP-070-N`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HabitatCommunityResult {
    pub community_id: String,
    pub biome: String,
    pub season_id: String,
    pub is_garden: bool,
    pub instances: Vec<HabitatInstance>,
    pub metrics: HabitatCommunityMetrics,
    #[serde(default)]
    pub canopy_patch: Option<CanopyPatch>,
}

// ---------------------------------------------------------------------------
// Public Entry Points (`WP-060-I`)
// ---------------------------------------------------------------------------

/// Evaluate `H_clear(s)` sightline ceiling for a v0.6 [`VisualCorridorV06Spec`] (`H1`/`H2`/`H3`)
/// at world `(x, z)` expanded horizontally by `horizontal_pad_m`.
pub fn visual_corridor_v06_h_clear(
    corr: &VisualCorridorV06Spec,
    x: f64,
    z: f64,
    horizontal_pad_m: f64,
) -> Option<f64> {
    let dx = corr.look_at_xyz[0] - corr.camera_xyz[0];
    let dz = corr.look_at_xyz[2] - corr.camera_xyz[2];
    let dist_horiz = (dx * dx + dz * dz).sqrt();
    if !dist_horiz.is_finite() || dist_horiz < 1e-3 {
        return None;
    }
    eval_resolved_corridor_h_clear(
        corr.camera_xyz,
        corr.look_at_xyz[1],
        dx / dist_horiz,
        dz / dist_horiz,
        dist_horiz,
        corr.half_angle_deg.to_radians().tan(),
        corr.clearance_m.max(0.0),
        x,
        z,
        horizontal_pad_m,
    )
}

/// Generate a cohesive, deterministic ecological [`HabitatCommunityResult`] directly from a
/// [`HabitatCommunitySpec`], [`HabitatAssetMetricsCatalog`], and `seed`.
///
/// Uses a gentle natural hillside fallback surface when no external terrain [`SurfaceQuery`] is
/// supplied, while enforcing 100% of real-AABB exclusions (`zone.aabb_exclusions_xz`), pairwise
/// spacing `d_ij >= r_i * s_i + r_j * s_j + m`, `70%..=85%` dominant canopy share, strict
/// season/species membership, `<= 3.0%` non-garden wildflower caps, `> 3.0 m` boulder ban,
/// `55%..=80%` natural canopy coverage, and `[0.08..=0.20 m]` root embedment.
pub fn generate_community(
    zone: &HabitatCommunitySpec,
    asset_metrics: &HabitatAssetMetricsCatalog,
    seed: u64,
) -> HabitatCommunityResult {
    let base_elev = zone
        .max_canopy_elevation_y_m
        .map(|cap| (cap - 16.0).clamp(8.0, 26.0))
        .unwrap_or(18.0);
    let fallback_macro = FallbackCommunitySlopeMacro {
        base_elevation_m: base_elev,
        wetness: if zone.riparian_species.is_empty() {
            0.32
        } else {
            0.52
        },
    };
    let fallback_query = FallbackCommunitySurfaceQuery {
        macro_field: fallback_macro,
    };
    let world = CommunityWorldContext::new(&fallback_query, &fallback_macro);
    generate_community_in_world(zone, asset_metrics, &world, seed)
}

/// Generate a cohesive, deterministic ecological [`HabitatCommunityResult`] grounded against a
/// live terrain [`SurfaceQuery`] and full urban/street/block/protected-volume/H1-H2-H3 sightline
/// [`CommunityWorldContext`].
pub fn generate_community_in_world(
    zone: &HabitatCommunitySpec,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    seed: u64,
) -> HabitatCommunityResult {
    let exclusions = CompiledWorldExclusions::compile(zone, world);
    generate_community_in_world_with_exclusions(zone, asset_metrics, world, &exclusions, seed)
}

fn generate_community_in_world_with_exclusions(
    zone: &HabitatCommunitySpec,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
    seed: u64,
) -> HabitatCommunityResult {
    let mut metrics = HabitatCommunityMetrics::default();
    let Some(poly_aabb) = polygon_aabb(&zone.polygon_xz) else {
        return HabitatCommunityResult {
            community_id: zone.id.clone(),
            biome: zone.biome.clone(),
            season_id: zone.season_id.clone(),
            is_garden: zone.is_garden,
            instances: Vec::new(),
            metrics,
            canopy_patch: None,
        };
    };

    let zone_salt = hash_str_64(&zone.id);
    let community_seed = splitmix64_mix(seed ^ zone_salt);
    let rosters = FilteredCommunityRosters::build(zone, asset_metrics, &mut metrics);

    // Precompute forestable sample grid ONCE per community (O(Area) single terrain pass!).
    let forest_grid = ForestableSampleGrid::build(zone, world, exclusions, 1.5);
    metrics.zone_area_m2 = forest_grid.zone_area_m2;
    metrics.forestable_area_m2 = forest_grid.forestable_area_m2();

    let min_embed = world.root_embed_range_m[0].clamp(0.08, 0.20);
    let max_embed = world.root_embed_range_m[1].clamp(min_embed, 0.20);

    let mut occupancy = SpatialOccupancyGrid::new(4.0);
    let mut all_instances: Vec<HabitatInstance> = Vec::new();

    // -----------------------------------------------------------------------
    // Stratum 1: Canopy Trees (70%-85% dominant share, 55%-80% natural cover)
    // -----------------------------------------------------------------------
    let mut canopy_trees = generate_canopy_stratum(
        zone,
        poly_aabb,
        &rosters,
        asset_metrics,
        world,
        exclusions,
        &forest_grid,
        &mut occupancy,
        community_seed,
        min_embed,
        max_embed,
        &mut metrics,
    );
    metrics.canopy_tree_count = canopy_trees.len();
    metrics.dominant_tree_count = canopy_trees
        .iter()
        .filter(|i| i.entry_id == rosters.dominant_species)
        .count();
    metrics.dominant_species_share_01 = if canopy_trees.is_empty() {
        0.0
    } else {
        metrics.dominant_tree_count as f64 / canopy_trees.len() as f64
    };
    metrics.canopy_coverage_01 = forest_grid.coverage_of_instances(&canopy_trees, asset_metrics);
    all_instances.append(&mut canopy_trees);

    // -----------------------------------------------------------------------
    // Stratum 2: Understory Saplings (zone's own canopy roster, 0 aliens)
    // -----------------------------------------------------------------------
    let mut saplings = generate_sapling_stratum(
        zone,
        poly_aabb,
        &rosters,
        asset_metrics,
        world,
        exclusions,
        &mut occupancy,
        community_seed,
        min_embed,
        max_embed,
        &mut metrics,
    );
    metrics.sapling_count = saplings.len();
    all_instances.append(&mut saplings);

    // -----------------------------------------------------------------------
    // Stratum 3: Boulders (strictly <= 3.0 m, true rotated AABB clearance)
    // -----------------------------------------------------------------------
    let mut boulders = generate_boulder_stratum(
        zone,
        poly_aabb,
        &rosters,
        asset_metrics,
        world,
        exclusions,
        &mut occupancy,
        community_seed,
        min_embed,
        max_embed,
        &mut metrics,
    );
    metrics.boulder_count = boulders.len();
    all_instances.append(&mut boulders);

    // -----------------------------------------------------------------------
    // Stratum 4: Understory Shrubs (zero high-saturation flower hijacking)
    // -----------------------------------------------------------------------
    let mut shrubs = generate_shrub_stratum(
        zone,
        poly_aabb,
        &rosters,
        asset_metrics,
        world,
        exclusions,
        &mut occupancy,
        community_seed,
        min_embed,
        max_embed,
        &mut metrics,
    );
    metrics.shrub_count = shrubs.len();
    all_instances.append(&mut shrubs);

    // -----------------------------------------------------------------------
    // Stratum 5: Groundcover & Riparian Reeds
    // -----------------------------------------------------------------------
    let mut groundcover = generate_groundcover_stratum(
        zone,
        poly_aabb,
        &rosters,
        asset_metrics,
        world,
        exclusions,
        &occupancy,
        community_seed,
        min_embed,
        max_embed,
        &mut metrics,
    );
    metrics.groundcover_count = groundcover.len();
    all_instances.append(&mut groundcover);

    // -----------------------------------------------------------------------
    // Stratum 6: High-Saturation Wildflowers (<= 3.0% cap outside gardens!)
    // -----------------------------------------------------------------------
    let mut wildflowers = generate_wildflower_stratum(
        zone,
        poly_aabb,
        &rosters,
        asset_metrics,
        world,
        exclusions,
        &occupancy,
        community_seed,
        min_embed,
        max_embed,
        metrics.zone_area_m2,
        metrics.shrub_count + metrics.groundcover_count,
        &mut metrics,
    );
    metrics.wildflower_count = wildflowers.len();
    let wf_area: f64 = wildflowers
        .iter()
        .map(|inst| {
            let r = asset_metrics.real_footprint_radius_m(&inst.entry_id, inst.scale);
            PI * r * r
        })
        .fold(0.0_f64, |acc, v| acc + v);
    metrics.wildflower_area_cover_pct = if metrics.zone_area_m2 > 1e-6 {
        (wf_area / metrics.zone_area_m2) * 100.0
    } else {
        0.0
    };
    let ground_total = metrics.wildflower_count + metrics.shrub_count + metrics.groundcover_count;
    metrics.wildflower_ground_share_pct = if ground_total > 0 {
        (metrics.wildflower_count as f64 / ground_total as f64) * 100.0
    } else {
        0.0
    };
    all_instances.append(&mut wildflowers);

    // Canonical deterministic ordering by (layer, instance_id).
    all_instances.sort_by(|a, b| {
        a.layer
            .cmp(&b.layer)
            .then_with(|| a.instance_id.cmp(&b.instance_id))
    });

    let mut result = HabitatCommunityResult {
        community_id: zone.id.clone(),
        biome: zone.biome.clone(),
        season_id: zone.season_id.clone(),
        is_garden: zone.is_garden,
        instances: all_instances,
        metrics,
        canopy_patch: None,
    };
    result.canopy_patch = build_canopy_patch_from_community(zone, &result, asset_metrics).ok();
    result
}

/// Generate a full v0.7.0 6-stratum ecological community (`Canopy`, `SubCanopy`, `Shrub`,
/// `GrassTuft`, `DeadwoodLitter`, `BareRockTransition`) together with its validated
/// [`CanopyPatch`] and 5-band [`CanopyContinuityProfile`] (`0-35 m`, `35-120 m`, `120-450 m`,
/// `450-1400 m`, `> 1400 m`) under real paved-road, retaining-wall, and water exclusion masks.
pub fn generate_community_v07(
    zone: &HabitatCommunitySpec,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    seed: u64,
) -> Result<CommunityV07Result, SiteError> {
    let exclusions = CompiledWorldExclusions::compile(zone, world);
    let mut base =
        generate_community_in_world_with_exclusions(zone, asset_metrics, world, &exclusions, seed);
    let canopy_patch = match base.canopy_patch {
        Some(p) => {
            validate_canopy_patch(&p)?;
            p
        }
        None => build_canopy_patch_from_community(zone, &base, asset_metrics)?,
    };
    base.canopy_patch = Some(canopy_patch);

    let continuity = build_canopy_continuity_profile(
        &zone.id,
        &zone.dominant_species,
        canopy_patch,
        asset_metrics,
    )?;

    let zone_salt = hash_str_64(&zone.id);
    let community_seed = splitmix64_mix(seed ^ zone_salt);
    let min_embed = world.root_embed_range_m[0].clamp(0.08, 0.20);
    let max_embed = world.root_embed_range_m[1].clamp(min_embed, 0.20);

    let mut strata_instances: Vec<EcologicalStratumInstance> =
        Vec::with_capacity(base.instances.len() + 64);

    // 1. Project base ecological strata (Canopy, SubCanopy, Shrub, GrassTuft, BareRockTransition boulders)
    //    with authoritative WP-070-H `surface::encode_surface` channels.
    for inst in &base.instances {
        let wx = inst.position_q[0].to_meters();
        let wy = inst.position_q[1].to_meters();
        let wz = inst.position_q[2].to_meters();
        let ms = world.macro_field.sample_macro(wx, wz);
        let hit_opt = world.query.highest_walkable(wx, wz);
        let (base_mat, face_n, root_embed_m) = match hit_opt {
            Some(hit) => (
                hit.material,
                hit.normal_approx,
                (hit.y_m() - wy).clamp(0.0, 0.5) as f32,
            ),
            None => (
                ReliefMaterialId::FOREST_DUFF,
                [0.0, 1.0, 0.0],
                min_embed as f32,
            ),
        };
        let surf = sample_surface(wx, wy, wz, base_mat, &ms, ms.wetness, face_n);
        let packed = encode_surface(&surf);
        let stratum = match inst.layer {
            HabitatLayer::CanopyTree => EcologicalStratum::Canopy,
            HabitatLayer::Sapling => EcologicalStratum::SubCanopy,
            HabitatLayer::Shrub => EcologicalStratum::Shrub,
            HabitatLayer::GrassClump | HabitatLayer::Wildflower => EcologicalStratum::GrassTuft,
            HabitatLayer::Boulder => EcologicalStratum::BareRockTransition,
        };
        let rock_w = packed.custom1[WEIGHT_ROCK_STRATA];
        let litter_w = if matches!(stratum, EcologicalStratum::Canopy | EcologicalStratum::SubCanopy)
        {
            (0.45 + 0.45 * (1.0 - rock_w)).clamp(0.0, 1.0)
        } else {
            0.0
        };
        strata_instances.push(EcologicalStratumInstance {
            instance_id: inst.instance_id,
            stratum,
            habitat_layer: inst.layer,
            entry_id: inst.entry_id.clone(),
            species_code: stable_species_code(&inst.entry_id),
            position_q: inst.position_q,
            span_id: inst.span_id,
            yaw_rad: inst.yaw_rad,
            scale: inst.scale,
            crown_radius_m: asset_metrics.effective_crown_radius_m(&inst.entry_id, inst.scale)
                as f32,
            height_m: asset_metrics.real_height_m(&inst.entry_id, inst.scale) as f32,
            root_embed_m,
            ground_slope_rad: inst.ground_slope_rad,
            soil_depth_m: inst.soil_depth_m,
            litter_weight_01: litter_w,
            rock_transition_weight_01: rock_w,
            surface_channels: packed,
        });
    }

    // 2. Synthesize Deadwood & Ground-Litter stratum beneath mature canopy drip lines.
    let mut deadwood = generate_deadwood_litter_stratum(
        zone,
        &base.instances,
        asset_metrics,
        world,
        &exclusions,
        community_seed,
        min_embed,
        max_embed,
    );
    base.metrics.deadwood_litter_count = deadwood.len();
    strata_instances.append(&mut deadwood);

    // 3. Synthesize Bare-Rock Transition markers along shallow-soil / steep / high-rock margins.
    if let Some(poly_aabb) = polygon_aabb(&zone.polygon_xz) {
        let mut bare_rock = generate_bare_rock_transition_stratum(
            zone,
            poly_aabb,
            asset_metrics,
            world,
            &exclusions,
            community_seed,
            min_embed,
            max_embed,
        );
        strata_instances.append(&mut bare_rock);
    }

    strata_instances.sort_by(|a, b| {
        a.stratum
            .cmp(&b.stratum)
            .then_with(|| a.instance_id.cmp(&b.instance_id))
    });

    let mut stratum_counts: BTreeMap<EcologicalStratum, usize> = BTreeMap::new();
    for &s in &EcologicalStratum::ALL {
        stratum_counts.insert(s, 0);
    }
    for inst in &strata_instances {
        *stratum_counts.entry(inst.stratum).or_insert(0) += 1;
    }
    base.metrics.bare_rock_transition_count = stratum_counts
        .get(&EcologicalStratum::BareRockTransition)
        .copied()
        .unwrap_or(0);

    Ok(CommunityV07Result {
        base,
        canopy_patch,
        continuity,
        strata_instances,
        stratum_counts,
    })
}

/// Generate every [`HabitatCommunitySpec`] in a [`CompositionSpec`] using the full v0.7.0
/// 6-stratum ecological + 5-band canopy continuity pipeline.
pub fn generate_all_communities_v07(
    spec: &CompositionSpec,
    plan: Option<&ReliefSitePlan>,
    asset_metrics: &HabitatAssetMetricsCatalog,
    query: &dyn SurfaceQuery,
    macro_field: &dyn MacroField,
    seed: u64,
) -> Result<Vec<CommunityV07Result>, SiteError> {
    let world = match plan {
        Some(p) => CommunityWorldContext::from_composition_and_plan(spec, p, query, macro_field),
        None => CommunityWorldContext::from_composition(spec, query, macro_field),
    };
    let mut sorted_zones: Vec<&HabitatCommunitySpec> = spec.habitat_communities.iter().collect();
    sorted_zones.sort_by(|a, b| a.id.cmp(&b.id));
    let mut out = Vec::with_capacity(sorted_zones.len());
    for z in sorted_zones {
        out.push(generate_community_v07(z, asset_metrics, &world, seed)?);
    }
    Ok(out)
}

// ---------------------------------------------------------------------------
// V5-12 Directional Volcanic & Primary-Landform Ecological Recovery Belts
// ---------------------------------------------------------------------------

/// Successional ecological recovery belt surrounding primary volcanic and macro landforms (V5-12).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RecoveryBeltStage {
    /// Active vents, fresh cooled basalt lava tongues, and steep rocky rims (`canopy = 0`).
    BarrenThermalOrFreshLava,
    /// Weathered ash, scoria benches, and upper talus colonized by moss, lichen, and sparse tufts.
    PioneerColonization,
    /// Moist radial scour gullies and alluvial fan heads supporting woody shrub thickets & saplings.
    GullyAndFanThicket,
    /// Mid-to-outer piedmont apron recovering into uneven-aged conifer/broadleaf woodland.
    PiedmontWoodlandRecovery,
    /// Outer regional forest transition locking continuously into `WP-070-N` [`CanopyPatch`].
    MatureRegionalForest,
}

impl RecoveryBeltStage {
    #[inline]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::BarrenThermalOrFreshLava => "barren_thermal_or_fresh_lava",
            Self::PioneerColonization => "pioneer_colonization",
            Self::GullyAndFanThicket => "gully_and_fan_thicket",
            Self::PiedmontWoodlandRecovery => "piedmont_woodland_recovery",
            Self::MatureRegionalForest => "mature_regional_forest",
        }
    }
}

/// Ecological recovery belt sample bridging [`LandformField`] secondary geomorphology
/// (basalt lava tongues, radial scour gullies, piedmont deposition fans) with `WP-070-N`
/// canopy species, coverage density, and soil depth.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct LandformRecoveryBeltSample {
    pub stage: RecoveryBeltStage,
    pub canopy_density_01: f32,
    pub shrub_density_01: f32,
    pub groundcover_density_01: f32,
    pub canopy_height_m: f32,
    pub dominant_species_id: &'static str,
    pub dominant_species_code: u32,
    pub age_variance: f32,
    pub soil_depth_m: f32,
}

/// Evaluate directional ecological vegetation recovery at `(x_m, z_m)` around primary landforms.
pub fn evaluate_landform_recovery_belt(
    landforms: &LandformField,
    macro_field: &dyn MacroField,
    x_m: f64,
    z_m: f64,
    seed: u64,
) -> LandformRecoveryBeltSample {
    let ms = macro_field.sample_macro(x_m, z_m);
    let slope_rad = macro_slope_rad(&ms);
    let slope_deg = slope_rad.to_degrees();
    let sec = landforms.sample_secondary_geomorphology([x_m, z_m]);
    let primary = PointQ::from_meters(x_m, z_m)
        .ok()
        .map(|pq| landforms.sample_landform_surface(pq))
        .unwrap_or_default();

    let is_barren_primary = (primary.feature_mask & LandformField::ZONE_ACTIVE_THERMAL_OR_RAY) != 0
        || (primary.feature_mask & LandformField::ZONE_INNER_WALL) != 0
        || (primary.feature_mask & LandformField::ZONE_THICK_RIM_CREST) != 0
            && primary.vegetation <= 20;
    let is_fresh_lava = sec.present && sec.lava_apron_weight >= 0.40;
    let too_steep = slope_deg > CANOPY_MAX_SLOPE_DEG;

    let grove_n = grove_cluster_noise(seed ^ COMMUNITY_GEOLOGY_SALT, x_m, z_m);
    let edge_n = edge_cluster_noise(seed ^ COMMUNITY_FILL_SALT, x_m, z_m);

    if is_barren_primary || is_fresh_lava || too_steep || ms.elevation <= 1.0 {
        let species = "c10_alp_cliff_welcome_pine";
        return LandformRecoveryBeltSample {
            stage: RecoveryBeltStage::BarrenThermalOrFreshLava,
            canopy_density_01: 0.0,
            shrub_density_01: 0.0,
            groundcover_density_01: if is_fresh_lava { 0.02 } else { 0.05 },
            canopy_height_m: 0.0,
            dominant_species_id: species,
            dominant_species_code: stable_species_code(species),
            age_variance: 0.0,
            soil_depth_m: 0.04,
        };
    }

    let elev_pine = ms.elevation >= 135.0;
    let species = if elev_pine {
        "c10_alp_twin_trunk_black_pine"
    } else if sec.present && (sec.scour_gully_weight >= 0.30 || sec.deposition_fan_weight >= 0.35) {
        "c10_bir_mossy_old_beech_tree"
    } else {
        "c10_alp_cliff_welcome_pine"
    };
    let species_code = stable_species_code(species);
    let slope_factor = (1.0 - smoothstep_f64(18.0, f64::from(CANOPY_MAX_SLOPE_DEG), f64::from(slope_deg))) as f32;
    let alt_factor = (1.0 - smoothstep_f64(195.0, 265.0, ms.elevation)) as f32;
    let env_ok = (slope_factor * alt_factor).clamp(0.0, 1.0);

    let stage = if !sec.present {
        if primary.feature_mask != 0 && primary.vegetation < 75 {
            RecoveryBeltStage::PioneerColonization
        } else {
            RecoveryBeltStage::MatureRegionalForest
        }
    } else {
        match sec.recovery_stage {
            0 => RecoveryBeltStage::BarrenThermalOrFreshLava,
            1 => RecoveryBeltStage::PioneerColonization,
            2 => RecoveryBeltStage::GullyAndFanThicket,
            3 => RecoveryBeltStage::PiedmontWoodlandRecovery,
            _ => RecoveryBeltStage::MatureRegionalForest,
        }
    };

    let (canopy, shrub, ground, height_m, age_var, soil_m) = match stage {
        RecoveryBeltStage::BarrenThermalOrFreshLava => (0.0, 0.0, 0.04, 0.0, 0.0, 0.05),
        RecoveryBeltStage::PioneerColonization => {
            let g = (0.24 + 0.30 * (edge_n as f32)) * env_ok.max(0.25);
            let sh = (0.08 + 0.14 * (grove_n as f32)) * env_ok;
            (0.0, sh.clamp(0.0, 0.28), g.clamp(0.05, 0.62), 0.0, 0.18, 0.16)
        }
        RecoveryBeltStage::GullyAndFanThicket => {
            let moisture_boost = (f32::from(sec.moisture) / 255.0).clamp(0.2, 1.0);
            let c = (0.14 + 0.24 * moisture_boost * (0.6 + 0.4 * grove_n as f32)) * env_ok;
            let sh = (0.38 + 0.34 * moisture_boost * (0.65 + 0.35 * edge_n as f32)) * env_ok.max(0.35);
            let g = (0.48 + 0.32 * moisture_boost) * env_ok.max(0.4);
            let h = if c > 0.05 { 4.8 + 2.4 * moisture_boost } else { 0.0 };
            (c.clamp(0.0, 0.42), sh.clamp(0.10, 0.78), g.clamp(0.20, 0.88), h, 0.52, 0.34)
        }
        RecoveryBeltStage::PiedmontWoodlandRecovery => {
            let veg_w = sec.vegetation_recovery_weight.max(0.35);
            let c = (0.34 + 0.32 * veg_w * (0.65 + 0.35 * grove_n as f32)) * env_ok;
            let sh = (0.24 + 0.22 * (edge_n as f32)) * env_ok;
            let g = (0.42 + 0.26 * veg_w) * env_ok.max(0.3);
            let h = if c > 0.05 { 7.6 + 2.2 * veg_w } else { 0.0 };
            (c.clamp(0.0, 0.68), sh.clamp(0.0, 0.55), g.clamp(0.15, 0.78), h, 0.46, 0.48)
        }
        RecoveryBeltStage::MatureRegionalForest => {
            let c = (0.56 + 0.26 * (grove_n as f32)) * env_ok;
            let sh = (0.18 + 0.16 * (edge_n as f32)) * env_ok;
            let g = (0.35 + 0.25 * (edge_n as f32)) * env_ok.max(0.25);
            let h = if c > 0.05 { 9.8 + 2.4 * (grove_n as f32) } else { 0.0 };
            (c.clamp(0.0, 0.84), sh.clamp(0.0, 0.42), g.clamp(0.10, 0.72), h, 0.34, 0.64)
        }
    };

    LandformRecoveryBeltSample {
        stage,
        canopy_density_01: canopy,
        shrub_density_01: shrub,
        groundcover_density_01: ground,
        canopy_height_m: height_m,
        dominant_species_id: species,
        dominant_species_code: species_code,
        age_variance: age_var,
        soil_depth_m: soil_m,
    }
}

/// Build validated `WP-070-N` [`CanopyPatch`] recovery belts across the 4 quadrant sectors
/// surrounding a primary landform instance (`0.85 R .. 1.75 R`).
pub fn build_landform_recovery_canopy_patches(
    landforms: &LandformField,
    macro_field: &dyn MacroField,
    instance: &LandformInstance,
    seed: u64,
) -> Result<Vec<(RecoveryBeltStage, CanopyPatch)>, SiteError> {
    let [cx, cz] = instance.center_xz_m();
    let radius_m = instance.diameter_m() * 0.5;
    let r_in = radius_m * 0.85;
    let r_out = radius_m * 1.72;
    let quadrants: [(f64, f64, f64, f64); 4] = [
        (cx - r_out, cz - r_out, cx - r_in * 0.25, cz - r_in * 0.25),
        (cx + r_in * 0.25, cz - r_out, cx + r_out, cz - r_in * 0.25),
        (cx - r_out, cz + r_in * 0.25, cx - r_in * 0.25, cz + r_out),
        (cx + r_in * 0.25, cz + r_in * 0.25, cx + r_out, cz + r_out),
    ];

    let mut patches = Vec::with_capacity(4);
    for (min_x, min_z, max_x, max_z) in quadrants {
        let bounds = BoundsXZ::from_meters(min_x, min_z, max_x, max_z)?;
        let mut sum_canopy = 0.0_f64;
        let mut sum_h = 0.0_f64;
        let mut sum_age = 0.0_f64;
        let mut forested = 0usize;
        let mut total = 0usize;
        let mut stage_counts: BTreeMap<RecoveryBeltStage, usize> = BTreeMap::new();
        let mut species_counts: BTreeMap<u32, usize> = BTreeMap::new();

        for iz in 0..5 {
            let tz = (iz as f64 + 0.5) / 5.0;
            let wz = min_z + (max_z - min_z) * tz;
            for ix in 0..5 {
                let tx = (ix as f64 + 0.5) / 5.0;
                let wx = min_x + (max_x - min_x) * tx;
                let s = evaluate_landform_recovery_belt(landforms, macro_field, wx, wz, seed);
                total += 1;
                sum_canopy += f64::from(s.canopy_density_01);
                *stage_counts.entry(s.stage).or_default() += 1;
                *species_counts.entry(s.dominant_species_code).or_default() += 1;
                if s.canopy_density_01 > 0.05 && s.canopy_height_m > 0.0 {
                    sum_h += f64::from(s.canopy_height_m);
                    sum_age += f64::from(s.age_variance);
                    forested += 1;
                }
            }
        }

        let dom_stage = stage_counts
            .into_iter()
            .max_by(|a, b| a.1.cmp(&b.1).then_with(|| b.0.cmp(&a.0)))
            .map_or(RecoveryBeltStage::PioneerColonization, |(st, _)| st);
        let dom_species = species_counts
            .into_iter()
            .max_by(|a, b| a.1.cmp(&b.1).then_with(|| b.0.cmp(&a.0)))
            .map_or_else(|| stable_species_code("c10_alp_cliff_welcome_pine"), |(sp, _)| sp);
        let density = (sum_canopy / (total.max(1) as f64)).clamp(0.0, 1.0) as f32;
        let (canopy_height_m, age_variance) = if forested > 0 {
            (
                (sum_h / (forested as f64)).clamp(0.0, 18.0) as f32,
                (sum_age / (forested as f64)).clamp(0.0, 1.0) as f32,
            )
        } else {
            (0.0, 0.0)
        };

        let patch = CanopyPatch {
            bounds,
            density,
            canopy_height_m,
            dominant_species: dom_species,
            age_variance,
        };
        validate_canopy_patch(&patch)?;
        patches.push((dom_stage, patch));
    }
    Ok(patches)
}

/// Generate every [`HabitatCommunitySpec`] authored in a [`CompositionSpec`] deterministically
/// in canonical community ID order.
pub fn generate_all_communities_for_composition(
    spec: &CompositionSpec,
    plan: Option<&ReliefSitePlan>,
    asset_metrics: &HabitatAssetMetricsCatalog,
    query: &dyn SurfaceQuery,
    macro_field: &dyn MacroField,
    seed: u64,
) -> Vec<HabitatCommunityResult> {
    let world = match plan {
        Some(p) => CommunityWorldContext::from_composition_and_plan(spec, p, query, macro_field),
        None => CommunityWorldContext::from_composition(spec, query, macro_field),
    };
    let mut sorted_zones: Vec<&HabitatCommunitySpec> = spec.habitat_communities.iter().collect();
    sorted_zones.sort_by(|a, b| a.id.cmp(&b.id));
    sorted_zones
        .into_iter()
        .map(|z| generate_community_in_world(z, asset_metrics, &world, seed))
        .collect()
}

/// Place geological `> 3.0 m` outcrops and landmark rock clusters strictly bound to a
/// [`RockFormationSpec`] polygon with full real-AABB clearance against roads, staircases,
/// plazas, urban blocks, protected volumes, H1/H2/H3 sightlines, and pairwise rock spacing.
pub fn place_geological_outcrops(
    formation: &RockFormationSpec,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    seed: u64,
) -> Vec<HabitatInstance> {
    let Some(aabb) = polygon_aabb(&formation.polygon_xz) else {
        return Vec::new();
    };
    let valid_assets: Vec<&str> = formation
        .outcrop_asset_ids
        .iter()
        .map(String::as_str)
        .filter(|id| {
            asset_metrics
                .get(id)
                .is_some_and(|m| m.category.is_geological_rock())
        })
        .collect();
    if valid_assets.is_empty() {
        return Vec::new();
    }

    let dummy_zone = HabitatCommunitySpec {
        id: formation.id.clone(),
        polygon_xz: formation.polygon_xz.clone(),
        biome: "geological_rock_formation".to_string(),
        season_id: "all_seasons".to_string(),
        dominant_species: valid_assets[0].to_string(),
        dominant_share_01: 0.75,
        secondary_species: Vec::new(),
        understory_pool: Vec::new(),
        groundcover_pool: Vec::new(),
        boulder_pool: Vec::new(),
        riparian_species: Vec::new(),
        canopy_coverage_target: 0.0,
        flower_cap_pct: 0.0,
        is_garden: false,
        layer_densities: Default::default(),
        aabb_exclusions_xz: Vec::new(),
        exclude_protected_volume_ids: Vec::new(),
        exclude_corridor_ids: Vec::new(),
        max_canopy_elevation_y_m: None,
    };
    let exclusions = CompiledWorldExclusions::compile(&dummy_zone, world);
    let formation_seed = splitmix64_mix(seed ^ hash_str_64(&formation.id) ^ COMMUNITY_GEOLOGY_SALT);

    let max_clearance = valid_assets
        .iter()
        .map(|id| asset_metrics.real_clearance_radius_m(id, 1.15))
        .fold(4.5_f64, f64::max);
    let cell_s = (max_clearance * 2.2).max(10.0);
    let gx0 = (aabb[0] / cell_s).floor() as i64;
    let gx1 = (aabb[2] / cell_s).floor() as i64;
    let gz0 = (aabb[1] / cell_s).floor() as i64;
    let gz1 = (aabb[3] / cell_s).floor() as i64;

    let min_embed = world.root_embed_range_m[0].clamp(0.08, 0.20);
    let max_embed = world.root_embed_range_m[1].clamp(min_embed, 0.20);

    let mut cands: Vec<(u64, i64, i64, f64, f64, Q, Q, f32, f32, f64, u64, &str)> = Vec::new();
    for gz in gz0..=gz1 {
        for gx in gx0..=gx1 {
            let ux = u64_to_unit_f64(hash_cell(formation_seed, COMMUNITY_GEOLOGY_SALT, gx, gz, 0));
            let uz = u64_to_unit_f64(hash_cell(formation_seed, COMMUNITY_GEOLOGY_SALT, gx, gz, 1));
            let Ok(x_q) = meters_to_q((gx as f64 + ux) * cell_s) else {
                continue;
            };
            let Ok(z_q) = meters_to_q((gz as f64 + uz) * cell_s) else {
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);
            if !point_in_polygon_xz(wx, wz, &formation.polygon_xz) {
                continue;
            }
            let p_roll =
                u64_to_unit_f64(hash_cell(formation_seed, COMMUNITY_GEOLOGY_SALT, gx, gz, 2));
            if p_roll >= 0.42 {
                continue;
            }
            let priority = hash_cell(formation_seed, COMMUNITY_GEOLOGY_SALT, gx, gz, 3);
            let yaw_rad =
                (u64_to_unit_f64(hash_cell(formation_seed, COMMUNITY_GEOLOGY_SALT, gx, gz, 4))
                    * TAU) as f32;
            let scale_t =
                u64_to_unit_f64(hash_cell(formation_seed, COMMUNITY_GEOLOGY_SALT, gx, gz, 5))
                    as f32;
            let sp_hash = hash_cell(formation_seed, COMMUNITY_GEOLOGY_SALT, gx, gz, 6);
            let embed_t =
                u64_to_unit_f64(hash_cell(formation_seed, COMMUNITY_GEOLOGY_SALT, gx, gz, 7));
            let raw_id = hash_cell(formation_seed, COMMUNITY_GEOLOGY_SALT, gx, gz, 8);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };
            let entry_id = valid_assets[(sp_hash as usize) % valid_assets.len()];
            let scale_range = asset_metrics
                .get(entry_id)
                .map(|m| m.scale_range)
                .unwrap_or([0.85, 1.15]);
            let scale = scale_range[0] + (scale_range[1] - scale_range[0]) * scale_t;
            cands.push((
                priority,
                gx,
                gz,
                wx,
                wz,
                x_q,
                z_q,
                yaw_rad,
                scale,
                embed_t,
                instance_id,
                entry_id,
            ));
        }
    }

    cands.sort_by(|a, b| {
        b.0.cmp(&a.0)
            .then_with(|| a.1.cmp(&b.1))
            .then_with(|| a.2.cmp(&b.2))
    });

    let mut placed_grid = SpatialOccupancyGrid::new(max_clearance.max(6.0));
    let mut out = Vec::new();
    for (_, _, _, wx, wz, x_q, z_q, yaw_rad, scale, embed_t, instance_id, entry_id) in cands {
        let clear_r = asset_metrics.real_clearance_radius_m(entry_id, scale);
        let foot_r = asset_metrics.real_footprint_radius_m(entry_id, scale);
        let height_m = asset_metrics.silhouette_height_m(entry_id, scale);

        let macro_sample = world.macro_field.sample_macro(wx, wz);
        let Some(hit) = query_authoritative_support(
            world.query,
            wx,
            wz,
            macro_sample.elevation,
            height_m.min(2.0),
        ) else {
            continue;
        };
        if !is_valid_habitat_surface(HabitatLayer::Boulder, &hit) || hit.y_m() < 0.5 {
            continue;
        }
        let slope_rad =
            compute_effective_ground_slope_rad(world.query, wx, wz, &hit, &macro_sample);
        if slope_rad.to_degrees() > CANOPY_MAX_SLOPE_DEG || macro_sample.cliff_mask >= 0.55 {
            continue;
        }
        let Some(embed_m) = compute_root_embedment_m(
            HabitatLayer::Boulder,
            world.query,
            wx,
            wz,
            &hit,
            slope_rad,
            embed_t,
            min_embed,
            max_embed,
        ) else {
            continue;
        };
        let Ok(embed_q) = meters_to_q(embed_m) else {
            continue;
        };
        let placed_y_q = hit.y_q.saturating_sub(embed_q);
        let placed_y = placed_y_q.to_meters();
        let top_y = placed_y + height_m;

        // Strict full-AABB exclusion against streets, plazas, urban blocks, protected volumes & sightlines!
        if exclusions.intrudes_any_spatial(
            world.query,
            wx,
            wz,
            hit.y_m(),
            placed_y,
            top_y,
            clear_r,
            true,
            false,
        ) || exclusions.violates_any_sightline(wx, wz, top_y, foot_r)
        {
            continue;
        }

        if !placed_grid.can_place(wx, wz, clear_r, 1.0) {
            continue;
        }
        placed_grid.insert(wx, wz, clear_r, HabitatLayer::Boulder);

        let soil_depth_m = estimate_soil_depth_m(&macro_sample, hit.material, slope_rad);
        let span_id = resolve_stable_span_id(world.query, x_q, z_q, &hit);
        out.push(HabitatInstance {
            instance_id,
            layer: HabitatLayer::Boulder,
            entry_id: entry_id.to_string(),
            position_q: [x_q, placed_y_q, z_q],
            span_id,
            yaw_rad,
            scale,
            ground_slope_rad: slope_rad,
            soil_depth_m,
        });
    }

    out.sort_by_key(|i| i.instance_id);
    out
}

// ---------------------------------------------------------------------------
// Filtered Ecological Rosters (Zero Aliens, Zero Giant Boulders)
// ---------------------------------------------------------------------------

struct FilteredCommunityRosters {
    dominant_species: String,
    secondary_species: Vec<String>,
    riparian_trees: Vec<String>,
    shrub_pool: Vec<String>,
    groundcover_pool: Vec<String>,
    riparian_groundcover: Vec<String>,
    flower_pool: Vec<String>,
    boulder_pool: Vec<String>,
}

impl FilteredCommunityRosters {
    fn build(
        zone: &HabitatCommunitySpec,
        metrics: &HabitatAssetMetricsCatalog,
        stats: &mut HabitatCommunityMetrics,
    ) -> Self {
        let mut dominant_species = String::new();
        if let Some(m) = metrics.get(&zone.dominant_species) {
            if matches!(m.category, AssetCategory::CanopyTree | AssetCategory::Sapling)
                && metrics.is_season_compatible(&zone.dominant_species, &zone.season_id)
            {
                dominant_species = zone.dominant_species.clone();
            } else {
                stats.rejected_out_of_zone_species += 1;
            }
        } else {
            stats.rejected_out_of_zone_species += 1;
        }

        let mut secondary_species = Vec::new();
        for id in &zone.secondary_species {
            if id == &dominant_species {
                continue;
            }
            if let Some(m) = metrics.get(id) {
                if matches!(m.category, AssetCategory::CanopyTree | AssetCategory::Sapling)
                    && metrics.is_season_compatible(id, &zone.season_id)
                {
                    if dominant_species.is_empty() {
                        dominant_species = id.clone();
                    } else if !secondary_species.contains(id) {
                        secondary_species.push(id.clone());
                    }
                    continue;
                }
            }
            stats.rejected_out_of_zone_species += 1;
        }

        let mut riparian_trees = Vec::new();
        let mut riparian_groundcover = Vec::new();
        for id in &zone.riparian_species {
            if let Some(m) = metrics.get(id) {
                if metrics.is_season_compatible(id, &zone.season_id) {
                    match m.category {
                        AssetCategory::CanopyTree | AssetCategory::Sapling => {
                            if !riparian_trees.contains(id) {
                                riparian_trees.push(id.clone());
                            }
                        }
                        AssetCategory::Groundcover | AssetCategory::Shrub => {
                            if !riparian_groundcover.contains(id) {
                                riparian_groundcover.push(id.clone());
                            }
                        }
                        _ => stats.rejected_out_of_zone_species += 1,
                    }
                    continue;
                }
            }
            stats.rejected_out_of_zone_species += 1;
        }

        let mut shrub_pool = Vec::new();
        let mut flower_pool = Vec::new();
        for id in &zone.understory_pool {
            if let Some(m) = metrics.get(id) {
                if !metrics.is_season_compatible(id, &zone.season_id) {
                    stats.rejected_out_of_zone_species += 1;
                    continue;
                }
                if metrics.is_high_saturation_flower(id) {
                    // Outside explicit gardens, flowering plants NEVER enter the shrub pool;
                    // they are strictly routed into the capped wildflower pool (<= 3.0%).
                    if !flower_pool.contains(id) {
                        flower_pool.push(id.clone());
                    }
                } else if matches!(m.category, AssetCategory::Shrub | AssetCategory::Groundcover) {
                    if !shrub_pool.contains(id) {
                        shrub_pool.push(id.clone());
                    }
                } else {
                    stats.rejected_out_of_zone_species += 1;
                }
            } else {
                stats.rejected_out_of_zone_species += 1;
            }
        }

        let mut groundcover_pool = Vec::new();
        for id in &zone.groundcover_pool {
            if let Some(m) = metrics.get(id) {
                if !metrics.is_season_compatible(id, &zone.season_id) {
                    stats.rejected_out_of_zone_species += 1;
                    continue;
                }
                if metrics.is_high_saturation_flower(id) {
                    if !flower_pool.contains(id) {
                        flower_pool.push(id.clone());
                    }
                } else if matches!(m.category, AssetCategory::Groundcover | AssetCategory::Shrub) {
                    if !groundcover_pool.contains(id) {
                        groundcover_pool.push(id.clone());
                    }
                } else {
                    stats.rejected_out_of_zone_species += 1;
                }
            } else {
                stats.rejected_out_of_zone_species += 1;
            }
        }

        // Strict boulder anti-contamination filter: reject ALL > 3.0 m outcrops / landmark rocks!
        let mut boulder_pool = Vec::new();
        for id in &zone.boulder_pool {
            let max_s = metrics.get(id).map(|m| m.scale_range[1]).unwrap_or(1.35);
            if metrics.is_allowed_ordinary_boulder(id, max_s) {
                if !boulder_pool.contains(id) {
                    boulder_pool.push(id.clone());
                }
            } else {
                stats.rejected_oversized_boulders += 1;
            }
        }

        Self {
            dominant_species,
            secondary_species,
            riparian_trees,
            shrub_pool,
            groundcover_pool,
            riparian_groundcover,
            flower_pool,
            boulder_pool,
        }
    }
}

// ---------------------------------------------------------------------------
// Compiled World Exclusions (Roads, Plazas, Blocks, PVs, H1/H2/H3 Corridors)
// ---------------------------------------------------------------------------

struct CompiledStreetSeg {
    a_xz: [f64; 2],
    b_xz: [f64; 2],
    half_width_m: f64,
    elev_band: [f64; 2],
    is_bridge: bool,
    aabb_xz: [f64; 4],
}

struct CompiledBlockPoly<'a> {
    poly: &'a [[f64; 2]],
    aabb_xz: [f64; 4],
}

struct CompiledPv<'a> {
    vol: &'a ProtectedVolume,
    aabb_xz: [f64; 4],
}

struct CompiledSightline {
    camera: [f64; 3],
    target_y: f64,
    dir_x: f64,
    dir_z: f64,
    dist_horiz: f64,
    tan_half: f64,
    clearance_m: f64,
}

struct CompiledWaterPoly<'a> {
    poly: &'a [[f64; 2]],
    aabb_xz: [f64; 4],
    shore_buffer_m: f64,
}

struct CompiledShoreSeg {
    a_xz: [f64; 2],
    b_xz: [f64; 2],
    aabb_xz: [f64; 4],
    water_datum_y_m: f64,
    shore_buffer_m: f64,
}

struct CompiledRetainingSeg {
    a_xz: [f64; 2],
    b_xz: [f64; 2],
    aabb_xz: [f64; 4],
    footing_half_width_m: f64,
    base_y_m: f64,
    top_y_m: f64,
}

struct CompiledPavedRoadSeg {
    a_xz: [f64; 2],
    b_xz: [f64; 2],
    aabb_xz: [f64; 4],
    base_pad_m: f64,
    elev_band: [f64; 2],
    is_bridge: bool,
}

struct CompiledExclusionMask<'a> {
    water_datum_y_m: Option<f64>,
    water_shore_buffer_m: f64,
    water_polys: Vec<CompiledWaterPoly<'a>>,
    water_shore_segs: Vec<CompiledShoreSeg>,
    retaining_segs: Vec<CompiledRetainingSeg>,
    paved_road_segs: Vec<CompiledPavedRoadSeg>,
    paved_polys: Vec<CompiledBlockPoly<'a>>,
}

#[inline]
fn aabb_overlaps_filter(a: [f64; 4], filter: Option<[f64; 4]>) -> bool {
    match filter {
        Some(f) => a[2] >= f[0] && a[0] <= f[2] && a[3] >= f[1] && a[1] <= f[3],
        None => true,
    }
}

impl<'a> CompiledExclusionMask<'a> {
    fn compile(mask: &'a HabitatExclusionMask, filter: Option<[f64; 4]>) -> Self {
        let mut water_polys = Vec::new();
        let mut water_shore_segs = Vec::new();
        for wb in &mask.water_bodies {
            let buf = wb.shore_buffer_m.max(0.0);
            if let Some(aabb_xz) = polygon_aabb(&wb.polygon_xz) {
                let padded = [
                    aabb_xz[0] - buf,
                    aabb_xz[1] - buf,
                    aabb_xz[2] + buf,
                    aabb_xz[3] + buf,
                ];
                if aabb_overlaps_filter(padded, filter) {
                    water_polys.push(CompiledWaterPoly {
                        poly: &wb.polygon_xz,
                        aabb_xz,
                        shore_buffer_m: buf,
                    });
                }
            }
            for seg in wb.shoreline_polyline_xz.windows(2) {
                let a = seg[0];
                let b = seg[1];
                let aabb_xz = [
                    a[0].min(b[0]) - buf,
                    a[1].min(b[1]) - buf,
                    a[0].max(b[0]) + buf,
                    a[1].max(b[1]) + buf,
                ];
                if aabb_overlaps_filter(aabb_xz, filter) {
                    water_shore_segs.push(CompiledShoreSeg {
                        a_xz: a,
                        b_xz: b,
                        aabb_xz,
                        water_datum_y_m: wb.water_datum_y_m,
                        shore_buffer_m: buf,
                    });
                }
            }
        }

        let mut retaining_segs = Vec::new();
        for wall in &mask.retaining_walls {
            let hw = wall.footing_half_width_m.max(0.5);
            for seg in wall.polyline_xz.windows(2) {
                let a = seg[0];
                let b = seg[1];
                let aabb_xz = [
                    a[0].min(b[0]) - hw,
                    a[1].min(b[1]) - hw,
                    a[0].max(b[0]) + hw,
                    a[1].max(b[1]) + hw,
                ];
                if aabb_overlaps_filter(aabb_xz, filter) {
                    retaining_segs.push(CompiledRetainingSeg {
                        a_xz: a,
                        b_xz: b,
                        aabb_xz,
                        footing_half_width_m: hw,
                        base_y_m: wall.base_y_m,
                        top_y_m: wall.top_y_m,
                    });
                }
            }
        }

        let mut paved_road_segs = Vec::new();
        for road in &mask.paved_roads {
            let base_pad = road.half_width_m.max(0.5) + road.curb_margin_m.max(0.0);
            for seg in road.polyline_xz.windows(2) {
                let a = seg[0];
                let b = seg[1];
                let aabb_xz = [
                    a[0].min(b[0]) - base_pad,
                    a[1].min(b[1]) - base_pad,
                    a[0].max(b[0]) + base_pad,
                    a[1].max(b[1]) + base_pad,
                ];
                if aabb_overlaps_filter(aabb_xz, filter) {
                    paved_road_segs.push(CompiledPavedRoadSeg {
                        a_xz: a,
                        b_xz: b,
                        aabb_xz,
                        base_pad_m: base_pad,
                        elev_band: road.elevation_band_m,
                        is_bridge: road.is_bridge,
                    });
                }
            }
        }

        let mut paved_polys = Vec::new();
        for poly in &mask.paved_polygons_xz {
            if poly.len() >= 3 {
                if let Some(aabb_xz) = polygon_aabb(poly) {
                    if aabb_overlaps_filter(aabb_xz, filter) {
                        paved_polys.push(CompiledBlockPoly { poly, aabb_xz });
                    }
                }
            }
        }

        Self {
            water_datum_y_m: mask.water_datum_y_m,
            water_shore_buffer_m: mask.water_shore_buffer_m,
            water_polys,
            water_shore_segs,
            retaining_segs,
            paved_road_segs,
            paved_polys,
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn evaluate_point_fast(
        &self,
        x: f64,
        z: f64,
        support_y_m: f64,
        placed_y_m: f64,
        top_y_m: f64,
        r: f64,
        surface_class: Option<SurfaceClass>,
    ) -> ExclusionVerdict {
        if let Some(sc) = surface_class {
            match sc {
                SurfaceClass::WaterSurface | SurfaceClass::WaterChannelStone => {
                    return ExclusionVerdict::Excluded(ExclusionReason::WaterBody);
                }
                SurfaceClass::CobblePaving
                | SurfaceClass::AshlarMasonry
                | SurfaceClass::BridgeMasonry
                | SurfaceClass::PlinthMasonry
                | SurfaceClass::TimberDeck => {
                    return ExclusionVerdict::Excluded(ExclusionReason::CobblePaving);
                }
                SurfaceClass::RetainingMasonry => {
                    return ExclusionVerdict::Excluded(ExclusionReason::RetainingWallFooting);
                }
                SurfaceClass::Unknown => {
                    return ExclusionVerdict::Excluded(ExclusionReason::ForbiddenSurfaceClass);
                }
                _ => {}
            }
        }

        if let Some(datum_y) = self.water_datum_y_m {
            let shore_buf = self.water_shore_buffer_m.max(0.0);
            if support_y_m <= datum_y + shore_buf || placed_y_m <= datum_y {
                return ExclusionVerdict::Excluded(ExclusionReason::WaterBody);
            }
        }
        for wp in &self.water_polys {
            let pad = r + wp.shore_buffer_m + 1e-6;
            if x < wp.aabb_xz[0] - pad
                || x > wp.aabb_xz[2] + pad
                || z < wp.aabb_xz[1] - pad
                || z > wp.aabb_xz[3] + pad
            {
                continue;
            }
            if point_in_polygon_xz(x, z, wp.poly)
                || point_to_polygon_distance_xz(x, z, wp.poly) <= pad
            {
                return ExclusionVerdict::Excluded(ExclusionReason::WaterBody);
            }
        }
        for seg in &self.water_shore_segs {
            if support_y_m > seg.water_datum_y_m + seg.shore_buffer_m + 0.5 {
                continue;
            }
            let r_pad = r + 1e-6;
            if x < seg.aabb_xz[0] - r_pad
                || x > seg.aabb_xz[2] + r_pad
                || z < seg.aabb_xz[1] - r_pad
                || z > seg.aabb_xz[3] + r_pad
            {
                continue;
            }
            let (d, _) = point_to_segment_distance_and_t_2d([x, z], seg.a_xz, seg.b_xz);
            if d <= r + seg.shore_buffer_m + 1e-6 {
                return ExclusionVerdict::Excluded(ExclusionReason::WaterBody);
            }
        }

        for seg in &self.retaining_segs {
            if top_y_m < seg.base_y_m - 2.5 || placed_y_m > seg.top_y_m + 3.0 {
                continue;
            }
            let r_pad = r + 1e-6;
            if x < seg.aabb_xz[0] - r_pad
                || x > seg.aabb_xz[2] + r_pad
                || z < seg.aabb_xz[1] - r_pad
                || z > seg.aabb_xz[3] + r_pad
            {
                continue;
            }
            let (d, _) = point_to_segment_distance_and_t_2d([x, z], seg.a_xz, seg.b_xz);
            if d <= seg.footing_half_width_m + r + 1e-6 {
                return ExclusionVerdict::Excluded(ExclusionReason::RetainingWallFooting);
            }
        }

        for seg in &self.paved_road_segs {
            let r_pad = r + 1e-6;
            if x < seg.aabb_xz[0] - r_pad
                || x > seg.aabb_xz[2] + r_pad
                || z < seg.aabb_xz[1] - r_pad
                || z > seg.aabb_xz[3] + r_pad
            {
                continue;
            }
            let (d, t) = point_to_segment_distance_and_t_2d([x, z], seg.a_xz, seg.b_xz);
            if d <= seg.base_pad_m + r + 1e-6 {
                let seg_y = seg.elev_band[0] + (seg.elev_band[1] - seg.elev_band[0]) * t;
                if seg.is_bridge {
                    if top_y_m >= seg_y - 2.0 && placed_y_m <= seg_y + 4.5 {
                        return ExclusionVerdict::Excluded(ExclusionReason::PavedRoad);
                    }
                } else if top_y_m >= seg.elev_band[0] - 18.0 && placed_y_m <= seg.elev_band[1] + 12.0
                {
                    return ExclusionVerdict::Excluded(ExclusionReason::PavedRoad);
                }
            }
        }

        for pp in &self.paved_polys {
            let pad = r + 1e-6;
            if x < pp.aabb_xz[0] - pad
                || x > pp.aabb_xz[2] + pad
                || z < pp.aabb_xz[1] - pad
                || z > pp.aabb_xz[3] + pad
            {
                continue;
            }
            if point_in_polygon_xz(x, z, pp.poly)
                || point_to_polygon_distance_xz(x, z, pp.poly) <= pad
            {
                return ExclusionVerdict::Excluded(ExclusionReason::CobblePaving);
            }
        }

        ExclusionVerdict::Allowed
    }
}

struct CompiledWorldExclusions<'a> {
    aabb_exclusions: Vec<[f64; 4]>,
    street_segs: Vec<CompiledStreetSeg>,
    road_nodes: Vec<([f64; 3], f64, bool)>,
    block_polys: Vec<CompiledBlockPoly<'a>>,
    parcel_polys: Vec<CompiledBlockPoly<'a>>,
    protected_volumes: Vec<CompiledPv<'a>>,
    sightlines: Vec<CompiledSightline>,
    compiled_mask: CompiledExclusionMask<'a>,
}

impl<'a> CompiledWorldExclusions<'a> {
    fn compile(zone: &'a HabitatCommunitySpec, world: &'a CommunityWorldContext<'a>) -> Self {
        const ZONE_FILTER_PAD_M: f64 = 80.0;
        let zone_filter = polygon_aabb(&zone.polygon_xz).map(|b| {
            [
                b[0] - ZONE_FILTER_PAD_M,
                b[1] - ZONE_FILTER_PAD_M,
                b[2] + ZONE_FILTER_PAD_M,
                b[3] + ZONE_FILTER_PAD_M,
            ]
        });

        let mut aabb_exclusions = Vec::new();
        for &aabb in zone
            .aabb_exclusions_xz
            .iter()
            .chain(world.extra_aabb_exclusions_xz.iter())
        {
            if aabb_overlaps_filter(aabb, zone_filter) {
                aabb_exclusions.push(aabb);
            }
        }

        let mut street_segs = Vec::new();
        for st in world.streets {
            let half_w = (st.width_m.max(1.5)) * 0.5;
            let is_bridge = st.kind == StreetKind::SwitchbackBridge;
            for seg in st.polyline_xz.windows(2) {
                let a = seg[0];
                let b = seg[1];
                let aabb_xz = [
                    a[0].min(b[0]) - half_w,
                    a[1].min(b[1]) - half_w,
                    a[0].max(b[0]) + half_w,
                    a[1].max(b[1]) + half_w,
                ];
                if aabb_overlaps_filter(aabb_xz, zone_filter) {
                    street_segs.push(CompiledStreetSeg {
                        a_xz: a,
                        b_xz: b,
                        half_width_m: half_w,
                        elev_band: st.elevation_band_m,
                        is_bridge,
                        aabb_xz,
                    });
                }
            }
        }

        let mut road_nodes = Vec::new();
        if let Some(rg) = world.road_graph {
            let node_map: BTreeMap<&str, [f64; 3]> = rg
                .nodes
                .iter()
                .map(|n| (n.id.as_str(), n.position_xyz))
                .collect();
            let mut node_r: BTreeMap<&str, (f64, bool)> = BTreeMap::new();
            for edge in &rg.edges {
                let (Some(&p_from), Some(&p_to)) =
                    (node_map.get(edge.from.as_str()), node_map.get(edge.to.as_str()))
                else {
                    continue;
                };
                let half_w = (edge.width_m.max(1.0)) * 0.5;
                let is_bridge = edge.layer > 0 || edge.kind == StreetKind::SwitchbackBridge;
                node_r
                    .entry(edge.from.as_str())
                    .and_modify(|(r, b)| {
                        *r = r.max(half_w);
                        *b = *b && is_bridge;
                    })
                    .or_insert((half_w, is_bridge));
                node_r
                    .entry(edge.to.as_str())
                    .and_modify(|(r, b)| {
                        *r = r.max(half_w);
                        *b = *b && is_bridge;
                    })
                    .or_insert((half_w, is_bridge));

                let mut pts = Vec::with_capacity(edge.control_points.len() + 2);
                pts.push(p_from);
                pts.extend_from_slice(&edge.control_points);
                pts.push(p_to);
                for seg in pts.windows(2) {
                    let a = [seg[0][0], seg[0][2]];
                    let b = [seg[1][0], seg[1][2]];
                    let aabb_xz = [
                        a[0].min(b[0]) - half_w,
                        a[1].min(b[1]) - half_w,
                        a[0].max(b[0]) + half_w,
                        a[1].max(b[1]) + half_w,
                    ];
                    if aabb_overlaps_filter(aabb_xz, zone_filter) {
                        let lo_y = seg[0][1].min(seg[1][1]);
                        let hi_y = seg[0][1].max(seg[1][1]);
                        street_segs.push(CompiledStreetSeg {
                            a_xz: a,
                            b_xz: b,
                            half_width_m: half_w,
                            elev_band: [lo_y, hi_y],
                            is_bridge,
                            aabb_xz,
                        });
                    }
                }
            }
            for node in &rg.nodes {
                let (r, b) = node_r
                    .get(node.id.as_str())
                    .copied()
                    .unwrap_or((2.5, node.layer > 0));
                let pos = node.position_xyz;
                let node_aabb = [pos[0] - r, pos[2] - r, pos[0] + r, pos[2] + r];
                if aabb_overlaps_filter(node_aabb, zone_filter) {
                    road_nodes.push((pos, r, b));
                }
            }
        }

        // Compute zone centroid to detect if an intentional courtyard garden (`is_garden = true`)
        // resides inside an enclosing urban block's open interior courtyard.
        let zone_centroid = polygon_centroid(&zone.polygon_xz);
        let mut block_polys = Vec::new();
        for blk in world.urban_blocks {
            if let Some(aabb_xz) = polygon_aabb(&blk.polygon_xz) {
                if aabb_overlaps_filter(aabb_xz, zone_filter) {
                    let is_enclosing_courtyard_block = zone.is_garden
                        && zone_centroid.is_some_and(|[cx, cz]| {
                            point_in_polygon_xz(cx, cz, &blk.polygon_xz)
                                && point_to_polygon_distance_xz(cx, cz, &blk.polygon_xz)
                                    >= blk.courtyard_inset_m.min(2.0)
                        });
                    if !is_enclosing_courtyard_block {
                        block_polys.push(CompiledBlockPoly {
                            poly: &blk.polygon_xz,
                            aabb_xz,
                        });
                    }
                }
            }
            // Always exclude explicit anchor building envelopes even inside courtyard gardens.
            for anchor in &blk.anchor_envelopes {
                if let Some(aabb_xz) = polygon_aabb(&anchor.footprint_xz) {
                    if aabb_overlaps_filter(aabb_xz, zone_filter) {
                        block_polys.push(CompiledBlockPoly {
                            poly: &anchor.footprint_xz,
                            aabb_xz,
                        });
                    }
                }
            }
        }

        let mut parcel_polys = Vec::new();
        for p in world.parcels {
            if let Some(aabb_xz) = polygon_aabb(&p.polygon_xz) {
                if aabb_overlaps_filter(aabb_xz, zone_filter) {
                    parcel_polys.push(CompiledBlockPoly {
                        poly: &p.polygon_xz,
                        aabb_xz,
                    });
                }
            }
        }

        let mut protected_volumes = Vec::new();
        for &vol in &world.protected_volumes {
            let aabb_xz = protected_volume_aabb(vol);
            if aabb_overlaps_filter(aabb_xz, zone_filter) {
                protected_volumes.push(CompiledPv { vol, aabb_xz });
            }
        }

        let mut sightlines =
            Vec::with_capacity(world.visual_corridors.len() + world.legacy_corridors.len());
        for vc in world.visual_corridors {
            let dx = vc.look_at_xyz[0] - vc.camera_xyz[0];
            let dz = vc.look_at_xyz[2] - vc.camera_xyz[2];
            let dist_horiz = (dx * dx + dz * dz).sqrt();
            if dist_horiz.is_finite() && dist_horiz >= 1e-3 {
                sightlines.push(CompiledSightline {
                    camera: vc.camera_xyz,
                    target_y: vc.look_at_xyz[1],
                    dir_x: dx / dist_horiz,
                    dir_z: dz / dist_horiz,
                    dist_horiz,
                    tan_half: vc.half_angle_deg.to_radians().tan(),
                    clearance_m: vc.clearance_m.max(0.0),
                });
            }
        }
        for lc in world.legacy_corridors {
            if let Some(target) = resolve_corridor_target_xyz(lc) {
                let dx = target[0] - lc.camera[0];
                let dz = target[2] - lc.camera[2];
                let dist_horiz = (dx * dx + dz * dz).sqrt();
                if dist_horiz.is_finite() && dist_horiz >= 1e-3 {
                    sightlines.push(CompiledSightline {
                        camera: lc.camera,
                        target_y: target[1],
                        dir_x: dx / dist_horiz,
                        dir_z: dz / dist_horiz,
                        dist_horiz,
                        tan_half: lc.half_angle_deg.to_radians().tan(),
                        clearance_m: lc.clearance_m.max(0.0),
                    });
                }
            }
        }

        let compiled_mask = CompiledExclusionMask::compile(&world.exclusion_mask, zone_filter);

        Self {
            aabb_exclusions,
            street_segs,
            road_nodes,
            block_polys,
            parcel_polys,
            protected_volumes,
            sightlines,
            compiled_mask,
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn evaluate_spatial_exclusion(
        &self,
        query: &dyn SurfaceQuery,
        x: f64,
        z: f64,
        support_y: f64,
        placed_y: f64,
        top_y: f64,
        clearance_r: f64,
        is_rock: bool,
        allow_street_scatter: bool,
        surface_class: Option<SurfaceClass>,
    ) -> ExclusionVerdict {
        let r = clearance_r.max(0.0);

        // 0. Real v0.7 exclusion mask: paved roads, cobblestone plazas, retaining-wall footings,
        //    and water bodies / harbor datum.
        if crate::world_gen::atlas::occupied(x, z, r) {
            return ExclusionVerdict::Excluded(ExclusionReason::ProtectedVolume);
        }
        let mask_verdict = self.compiled_mask.evaluate_point_fast(
            x,
            z,
            support_y,
            placed_y,
            top_y,
            r,
            surface_class,
        );
        if !mask_verdict.is_allowed() {
            return mask_verdict;
        }

        // 1. Live SurfaceQuery protected checks (root, midpoint, crown top).
        if query.is_protected(x, support_y, z)
            || query.is_protected(x, 0.5 * (placed_y + top_y), z)
            || query.is_protected(x, top_y, z)
        {
            return ExclusionVerdict::Excluded(ExclusionReason::ProtectedVolume);
        }

        // 2. Real AABB exclusion rectangles (plazas, staircases, canals, landings).
        let r_eps = r + 1e-6;
        for &aabb in &self.aabb_exclusions {
            if x < aabb[0] - r_eps
                || x > aabb[2] + r_eps
                || z < aabb[1] - r_eps
                || z > aabb[3] + r_eps
            {
                continue;
            }
            let cx = x.clamp(aabb[0], aabb[2]);
            let cz = z.clamp(aabb[1], aabb[3]);
            let dist = (x - cx).hypot(z - cz);
            if dist <= r_eps {
                return ExclusionVerdict::Excluded(ExclusionReason::CobblePaving);
            }
        }

        // 3. Streets & staircases (`StreetFrontageSpec` + `RoadGraphPlan`).
        let extra_rock_street_pad = if is_rock && !allow_street_scatter {
            3.0
        } else {
            0.0
        };
        let street_pad = r + extra_rock_street_pad;
        for seg in &self.street_segs {
            if x < seg.aabb_xz[0] - street_pad
                || x > seg.aabb_xz[2] + street_pad
                || z < seg.aabb_xz[1] - street_pad
                || z > seg.aabb_xz[3] + street_pad
            {
                continue;
            }
            let (dist, t) = point_to_segment_distance_and_t_2d([x, z], seg.a_xz, seg.b_xz);
            if dist <= seg.half_width_m + street_pad + 1e-6 {
                let seg_y = seg.elev_band[0] + (seg.elev_band[1] - seg.elev_band[0]) * t;
                if seg.is_bridge {
                    // Rocks/outcrops are strictly barred from full 2D bridge right-of-way (piers & span clearance).
                    if is_rock || (top_y >= seg_y - 2.0 && placed_y <= seg_y + 4.5) {
                        return ExclusionVerdict::Excluded(ExclusionReason::PavedRoad);
                    }
                } else {
                    // Ground streets/staircases protect their full XZ right-of-way and cut/fill zone.
                    if is_rock
                        || (top_y >= seg.elev_band[0] - 18.0 && placed_y <= seg.elev_band[1] + 12.0)
                    {
                        return ExclusionVerdict::Excluded(ExclusionReason::PavedRoad);
                    }
                }
            }
        }
        for &(pos, node_r, is_bridge) in &self.road_nodes {
            let lim = node_r + street_pad + 1e-6;
            let dx = x - pos[0];
            if dx.abs() > lim {
                continue;
            }
            let dz = z - pos[2];
            if dz.abs() > lim {
                continue;
            }
            let d = dx.hypot(dz);
            if d <= lim {
                let below = if is_bridge { 2.0 } else { 18.0 };
                if top_y >= pos[1] - below && placed_y <= pos[1] + 12.0 {
                    return ExclusionVerdict::Excluded(ExclusionReason::PavedRoad);
                }
            }
        }

        // 4. Urban blocks, plazas, and building parcels.
        for bp in &self.block_polys {
            if x < bp.aabb_xz[0] - r
                || x > bp.aabb_xz[2] + r
                || z < bp.aabb_xz[1] - r
                || z > bp.aabb_xz[3] + r
            {
                continue;
            }
            if point_in_polygon_xz(x, z, bp.poly)
                || point_to_polygon_distance_xz(x, z, bp.poly) <= r + 1e-6
            {
                return ExclusionVerdict::Excluded(ExclusionReason::UrbanBlock);
            }
        }
        for pp in &self.parcel_polys {
            if x < pp.aabb_xz[0] - r
                || x > pp.aabb_xz[2] + r
                || z < pp.aabb_xz[1] - r
                || z > pp.aabb_xz[3] + r
            {
                continue;
            }
            if point_in_polygon_xz(x, z, pp.poly)
                || point_to_polygon_distance_xz(x, z, pp.poly) <= r + 1e-6
            {
                return ExclusionVerdict::Excluded(ExclusionReason::Parcel);
            }
        }

        // 5. Protected volumes (3D span + real asset clearance radius).
        for pv in &self.protected_volumes {
            let vol = pv.vol;
            let pad = vol.clearance_m.max(0.0);
            if top_y < vol.min_y - pad - 1e-9 || placed_y > vol.max_y + pad + 1e-9 {
                continue;
            }
            let total_pad = pad + r;
            if x < pv.aabb_xz[0] - total_pad
                || x > pv.aabb_xz[2] + total_pad
                || z < pv.aabb_xz[1] - total_pad
                || z > pv.aabb_xz[3] + total_pad
            {
                continue;
            }
            if vol.geometry.contains_xz(x, z, total_pad) {
                return ExclusionVerdict::Excluded(ExclusionReason::ProtectedVolume);
            }
        }

        ExclusionVerdict::Allowed
    }

    #[allow(clippy::too_many_arguments)]
    fn intrudes_any_spatial(
        &self,
        query: &dyn SurfaceQuery,
        x: f64,
        z: f64,
        support_y: f64,
        placed_y: f64,
        top_y: f64,
        clearance_r: f64,
        is_rock: bool,
        allow_street_scatter: bool,
    ) -> bool {
        !self
            .evaluate_spatial_exclusion(
                query,
                x,
                z,
                support_y,
                placed_y,
                top_y,
                clearance_r,
                is_rock,
                allow_street_scatter,
                None,
            )
            .is_allowed()
    }

    #[allow(clippy::too_many_arguments)]
    fn check_and_record_spatial(
        &self,
        query: &dyn SurfaceQuery,
        x: f64,
        z: f64,
        support_y: f64,
        placed_y: f64,
        top_y: f64,
        clearance_r: f64,
        is_rock: bool,
        allow_street_scatter: bool,
        surface_class: SurfaceClass,
        stats: &mut HabitatCommunityMetrics,
    ) -> bool {
        match self.evaluate_spatial_exclusion(
            query,
            x,
            z,
            support_y,
            placed_y,
            top_y,
            clearance_r,
            is_rock,
            allow_street_scatter,
            Some(surface_class),
        ) {
            ExclusionVerdict::Allowed => false,
            ExclusionVerdict::Excluded(reason) => {
                stats.rejected_aabb_clearance += 1;
                match reason {
                    ExclusionReason::PavedRoad | ExclusionReason::CobblePaving => {
                        stats.rejected_paved_road += 1;
                    }
                    ExclusionReason::RetainingWallFooting => {
                        stats.rejected_retaining_wall += 1;
                    }
                    ExclusionReason::WaterBody => {
                        stats.rejected_water_body += 1;
                    }
                    _ => {}
                }
                true
            }
        }
    }

    fn violates_any_sightline(&self, x: f64, z: f64, top_y: f64, horizontal_pad_m: f64) -> bool {
        for corr in &self.sightlines {
            if let Some(h_clear) = eval_resolved_corridor_h_clear(
                corr.camera,
                corr.target_y,
                corr.dir_x,
                corr.dir_z,
                corr.dist_horiz,
                corr.tan_half,
                corr.clearance_m,
                x,
                z,
                horizontal_pad_m,
            ) {
                if top_y > h_clear {
                    return true;
                }
            }
        }
        false
    }
}

// ---------------------------------------------------------------------------
// Deterministic Pairwise Spatial Occupancy Grid (`d_ij >= r_i s_i + r_j s_j + m`)
// ---------------------------------------------------------------------------

struct OccupiedFootprint {
    x: f64,
    z: f64,
    radius_m: f64,
    layer: HabitatLayer,
}

struct SpatialOccupancyGrid {
    cell_size_m: f64,
    buckets: HashMap<(i64, i64), Vec<OccupiedFootprint>>,
    max_radius_m: f64,
}

impl SpatialOccupancyGrid {
    fn new(cell_size_m: f64) -> Self {
        Self {
            cell_size_m: cell_size_m.max(1.0),
            buckets: HashMap::new(),
            max_radius_m: 0.0,
        }
    }

    #[inline]
    fn cell_of(&self, x: f64, z: f64) -> (i64, i64) {
        (
            (x / self.cell_size_m).floor() as i64,
            (z / self.cell_size_m).floor() as i64,
        )
    }

    fn can_place(&self, x: f64, z: f64, radius_m: f64, margin_m: f64) -> bool {
        self.can_place_filtered(x, z, radius_m, margin_m, |_| true)
    }

    fn can_place_filtered<F>(
        &self,
        x: f64,
        z: f64,
        radius_m: f64,
        margin_m: f64,
        mut check_layer: F,
    ) -> bool
    where
        F: FnMut(HabitatLayer) -> bool,
    {
        let search_r = radius_m + self.max_radius_m + margin_m;
        let span = (search_r / self.cell_size_m).ceil() as i64 + 1;
        let (cx, cz) = self.cell_of(x, z);
        for dz in -span..=span {
            for dx in -span..=span {
                if let Some(entries) = self.buckets.get(&(cx + dx, cz + dz)) {
                    for e in entries {
                        if !check_layer(e.layer) {
                            continue;
                        }
                        let min_d = radius_m + e.radius_m + margin_m;
                        let ox = x - e.x;
                        let oz = z - e.z;
                        if ox * ox + oz * oz < (min_d - 1e-6).max(0.0).powi(2) {
                            return false;
                        }
                    }
                }
            }
        }
        true
    }

    fn insert(&mut self, x: f64, z: f64, radius_m: f64, layer: HabitatLayer) {
        if radius_m > self.max_radius_m {
            self.max_radius_m = radius_m;
        }
        let cell = self.cell_of(x, z);
        self.buckets.entry(cell).or_default().push(OccupiedFootprint {
            x,
            z,
            radius_m,
            layer,
        });
    }
}

// ---------------------------------------------------------------------------
// Per-Stratum Deterministic Community Placement Engines
// ---------------------------------------------------------------------------

struct GroundedCanopyCand {
    priority: u64,
    gx: i64,
    gz: i64,
    wx: f64,
    wz: f64,
    x_q: Q,
    placed_y_q: Q,
    z_q: Q,
    span_id: u64,
    yaw_rad: f32,
    scale: f32,
    slope_rad: f32,
    soil_depth_m: f32,
    wetness: f32,
    instance_id: u64,
    cluster_score: f64,
    species_hash: u64,
    entry_id: String,
}

#[allow(clippy::too_many_arguments)]
fn generate_canopy_stratum(
    zone: &HabitatCommunitySpec,
    poly_aabb: [f64; 4],
    rosters: &FilteredCommunityRosters,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
    forest_grid: &ForestableSampleGrid,
    occupancy: &mut SpatialOccupancyGrid,
    seed: u64,
    min_embed: f64,
    max_embed: f64,
    stats: &mut HabitatCommunityMetrics,
) -> Vec<HabitatInstance> {
    if rosters.dominant_species.is_empty() || zone.canopy_coverage_target <= 0.0 {
        return Vec::new();
    }

    let dom_metric = asset_metrics.get(&rosters.dominant_species);
    let scale_range = dom_metric.map(|m| m.scale_range).unwrap_or([0.88, 1.28]);
    let mean_scale = 0.5 * (scale_range[0] + scale_range[1]);
    let mean_crown_r = asset_metrics.effective_crown_radius_m(&rosters.dominant_species, mean_scale);
    let mean_crown_area = (PI * mean_crown_r * mean_crown_r).max(4.0);

    // Calibrate target spacing from desired canopy coverage and optional authored trees/ha.
    let target_cov = f64::from(zone.canopy_coverage_target.clamp(0.05, 0.90));
    let lambda_from_cov = -((1.0 - target_cov).max(0.05).ln()) / (mean_crown_area * 1.12);
    let lambda_target = match zone.layer_densities.tree_density_per_ha {
        Some(per_ha) if per_ha > 0.0 => {
            let from_ha = f64::from(per_ha) / 10_000.0;
            // Blend authored density with true crown-area requirement so 55%-80% natural coverage holds.
            0.55 * lambda_from_cov + 0.45 * from_ha
        }
        _ => lambda_from_cov,
    };

    let r_min_m = (0.72 / lambda_target.sqrt()).clamp(3.10, 7.50);
    let mut placed = collect_canopy_candidates(
        zone,
        poly_aabb,
        rosters,
        asset_metrics,
        world,
        exclusions,
        occupancy,
        seed,
        HabitatLayer::CanopyTree.channel_salt(),
        r_min_m,
        0.92,
        min_embed,
        max_embed,
        stats,
    );

    // Assign dominant vs secondary species deterministically to lock 70%-85% dominant share!
    assign_dominant_and_secondary_species(
        zone,
        rosters,
        asset_metrics,
        exclusions,
        &mut placed,
    );

    // For natural forest zones targeting 55%-80% canopy cover, apply O(1)-incremental refinement
    // over the precomputed forestable sample grid if exclusions/glades drifted cover outside [0.55, 0.80].
    if !zone.is_garden
        && (0.55..=0.80).contains(&zone.canopy_coverage_target)
        && !forest_grid.forestable_pts.is_empty()
    {
        let mut tracker = IncrementalCoverageTracker::new(forest_grid, &placed, asset_metrics);
        let mut current_cov = tracker.coverage_01();
        if current_cov < 0.56 {
            let fill_r = (r_min_m * 0.78).clamp(2.55, 4.20);
            let extra = collect_canopy_candidates(
                zone,
                poly_aabb,
                rosters,
                asset_metrics,
                world,
                exclusions,
                occupancy,
                splitmix64_mix(seed ^ COMMUNITY_FILL_SALT),
                COMMUNITY_FILL_SALT,
                fill_r,
                0.96,
                min_embed,
                max_embed,
                stats,
            );
            let desired_cov = target_cov.clamp(0.58, 0.76);
            for cand in extra {
                let r = asset_metrics.effective_crown_radius_m(&cand.entry_id, cand.scale);
                tracker.add_disk(cand.wx, cand.wz, r);
                placed.push(cand);
                current_cov = tracker.coverage_01();
                if current_cov >= desired_cov {
                    break;
                }
            }
            assign_dominant_and_secondary_species(
                zone,
                rosters,
                asset_metrics,
                exclusions,
                &mut placed,
            );
        } else if current_cov > 0.79 && placed.len() > 8 {
            // Deterministically thin lowest-priority edge trees until coverage <= 0.78.
            placed.sort_by(|a, b| {
                b.priority
                    .cmp(&a.priority)
                    .then_with(|| a.instance_id.cmp(&b.instance_id))
            });
            while current_cov > 0.78 && placed.len() > 6 {
                let drop_count = ((placed.len() as f64) * 0.06).ceil().max(1.0) as usize;
                let new_len = placed.len().saturating_sub(drop_count).max(6);
                placed.truncate(new_len);
                current_cov = forest_grid.coverage_of_candidates(&placed, asset_metrics);
            }
            assign_dominant_and_secondary_species(
                zone,
                rosters,
                asset_metrics,
                exclusions,
                &mut placed,
            );
        }
    }

    placed
        .into_iter()
        .map(|c| HabitatInstance {
            instance_id: c.instance_id,
            layer: HabitatLayer::CanopyTree,
            entry_id: c.entry_id,
            position_q: [c.x_q, c.placed_y_q, c.z_q],
            span_id: c.span_id,
            yaw_rad: c.yaw_rad,
            scale: c.scale,
            ground_slope_rad: c.slope_rad,
            soil_depth_m: c.soil_depth_m,
        })
        .collect()
}

#[allow(clippy::too_many_arguments)]
fn collect_canopy_candidates(
    zone: &HabitatCommunitySpec,
    poly_aabb: [f64; 4],
    rosters: &FilteredCommunityRosters,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
    occupancy: &mut SpatialOccupancyGrid,
    seed: u64,
    salt: u64,
    r_min_m: f64,
    base_accept_prob: f64,
    min_embed: f64,
    max_embed: f64,
    stats: &mut HabitatCommunityMetrics,
) -> Vec<GroundedCanopyCand> {
    let cell_s = r_min_m / SQRT_2;
    let gx0 = (poly_aabb[0] / cell_s).floor() as i64;
    let gx1 = (poly_aabb[2] / cell_s).floor() as i64;
    let gz0 = (poly_aabb[1] / cell_s).floor() as i64;
    let gz1 = (poly_aabb[3] / cell_s).floor() as i64;

    let dom_id = &rosters.dominant_species;
    let scale_range = asset_metrics
        .get(dom_id)
        .map(|m| m.scale_range)
        .unwrap_or([0.88, 1.28]);

    // Conservative tree clearance uses max across zone canopy species so secondary assignment never invalidates clearance.
    let max_clear_unscaled = std::iter::once(dom_id.as_str())
        .chain(rosters.secondary_species.iter().map(String::as_str))
        .map(|id| asset_metrics.real_clearance_radius_m(id, 1.0))
        .fold(2.5_f64, f64::max);
    let max_sil_h_unscaled = std::iter::once(dom_id.as_str())
        .chain(rosters.secondary_species.iter().map(String::as_str))
        .map(|id| asset_metrics.silhouette_height_m(id, 1.0))
        .fold(9.5_f64, f64::max);
    let max_real_h_unscaled = std::iter::once(dom_id.as_str())
        .chain(rosters.secondary_species.iter().map(String::as_str))
        .map(|id| asset_metrics.real_height_m(id, 1.0))
        .fold(4.5_f64, f64::max);
    let max_crown_unscaled = std::iter::once(dom_id.as_str())
        .chain(rosters.secondary_species.iter().map(String::as_str))
        .map(|id| asset_metrics.effective_crown_radius_m(id, 1.0))
        .fold(3.0_f64, f64::max);
    let max_trunk_unscaled = std::iter::once(dom_id.as_str())
        .chain(rosters.secondary_species.iter().map(String::as_str))
        .map(|id| asset_metrics.effective_trunk_radius_m(id, 1.0))
        .fold(0.45_f64, f64::max);

    let mut raw_cands: Vec<(u64, i64, i64, f64, f64, Q, Q, f32, f32, f64, u64, u64)> = Vec::new();
    for gz in gz0..=gz1 {
        for gx in gx0..=gx1 {
            let ux = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 0));
            let uz = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 1));
            let Ok(x_q) = meters_to_q((gx as f64 + ux) * cell_s) else {
                continue;
            };
            let Ok(z_q) = meters_to_q((gz as f64 + uz) * cell_s) else {
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);
            if !point_in_polygon_xz(wx, wz, &zone.polygon_xz) {
                continue;
            }
            let p_roll = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 2));
            let grove = grove_cluster_noise(seed, wx, wz);
            let density = crate::world_gen::atlas::influence(wx, wz).scatter_scale;
            let prob = (base_accept_prob * density * (0.68 + 0.32 * smoothstep_f64(0.18, 0.72, grove)))
                .clamp(0.0, 0.98);
            if p_roll >= prob {
                continue;
            }
            let priority = hash_cell(seed, salt, gx, gz, 3);
            let yaw_rad = (u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 4)) * TAU) as f32;
            let scale_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 5)) as f32;
            let species_hash = hash_cell(seed, salt, gx, gz, 6);
            let embed_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 7));
            let raw_id = hash_cell(seed, salt, gx, gz, 8);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };
            let scale = scale_range[0] + (scale_range[1] - scale_range[0]) * scale_t;
            raw_cands.push((
                priority,
                gx,
                gz,
                wx,
                wz,
                x_q,
                z_q,
                yaw_rad,
                scale,
                embed_t,
                species_hash,
                instance_id,
            ));
        }
    }

    raw_cands.sort_by(|a, b| {
        b.0.cmp(&a.0)
            .then_with(|| a.1.cmp(&b.1))
            .then_with(|| a.2.cmp(&b.2))
    });

    let mut accepted = Vec::new();
    for (priority, gx, gz, wx, wz, x_q, z_q, yaw_rad, scale, embed_t, species_hash, instance_id) in
        raw_cands
    {
        let macro_sample = world.macro_field.sample_macro(wx, wz);
        let Some(hit) = query_authoritative_support(
            world.query,
            wx,
            wz,
            macro_sample.elevation,
            6.0,
        ) else {
            stats.rejected_slope_or_grounding += 1;
            continue;
        };
        if !is_valid_habitat_surface(HabitatLayer::CanopyTree, &hit) {
            stats.rejected_slope_or_grounding += 1;
            continue;
        }
        let slope_rad =
            compute_effective_ground_slope_rad(world.query, wx, wz, &hit, &macro_sample);
        let soil_depth_m = estimate_soil_depth_m(&macro_sample, hit.material, slope_rad);
        if !passes_grounded_ecology_filter(
            HabitatLayer::CanopyTree,
            hit.y_m(),
            hit.material,
            slope_rad,
            soil_depth_m,
            &macro_sample,
        ) {
            stats.rejected_slope_or_grounding += 1;
            continue;
        }
        if !asset_metrics.is_altitude_compatible(dom_id, hit.y_m()) {
            stats.rejected_out_of_zone_species += 1;
            continue;
        }

        let Some(embed_m) = compute_root_embedment_m(
            HabitatLayer::CanopyTree,
            world.query,
            wx,
            wz,
            &hit,
            slope_rad,
            embed_t,
            min_embed,
            max_embed,
        ) else {
            stats.rejected_slope_or_grounding += 1;
            continue;
        };
        let Ok(embed_q) = meters_to_q(embed_m) else {
            continue;
        };
        let placed_y_q = hit.y_q.saturating_sub(embed_q);
        let placed_y = placed_y_q.to_meters();

        let s_f64 = f64::from(scale);
        let top_real_y = placed_y + max_real_h_unscaled * s_f64;
        let top_sil_y = placed_y + max_sil_h_unscaled * s_f64;
        let clear_r = max_clear_unscaled * s_f64;
        let crown_r = max_crown_unscaled * s_f64;
        let trunk_r = max_trunk_unscaled * s_f64;

        if let Some(max_canopy_y) = zone.max_canopy_elevation_y_m {
            if top_real_y > max_canopy_y {
                stats.rejected_sightline += 1;
                continue;
            }
        }
        if exclusions.check_and_record_spatial(
            world.query,
            wx,
            wz,
            hit.y_m(),
            placed_y,
            top_sil_y,
            clear_r,
            false,
            false,
            SurfaceClass::from_relief_material(hit.material),
            stats,
        ) {
            continue;
        }
        if exclusions.violates_any_sightline(wx, wz, top_sil_y, crown_r) {
            stats.rejected_sightline += 1;
            continue;
        }

        // Enforce pairwise trunk non-overlap + natural Poisson minimum trunk separation `r_min_m`.
        let tree_margin = (r_min_m - 2.0 * trunk_r).max(0.85);
        if !occupancy.can_place_filtered(wx, wz, trunk_r, tree_margin, |l| {
            l == HabitatLayer::CanopyTree
        }) {
            stats.rejected_pairwise_spacing += 1;
            continue;
        }

        occupancy.insert(wx, wz, trunk_r, HabitatLayer::CanopyTree);
        let span_id = resolve_stable_span_id(world.query, x_q, z_q, &hit);
        let cluster_score =
            0.65 * grove_cluster_noise(seed ^ 0xA5A5_1234, wx, wz) + 0.35 * u64_to_unit_f64(species_hash);

        accepted.push(GroundedCanopyCand {
            priority,
            gx,
            gz,
            wx,
            wz,
            x_q,
            placed_y_q,
            z_q,
            span_id,
            yaw_rad,
            scale,
            slope_rad,
            soil_depth_m,
            wetness: macro_sample.wetness,
            instance_id,
            cluster_score,
            species_hash,
            entry_id: dom_id.clone(),
        });
    }

    accepted
}

fn assign_dominant_and_secondary_species(
    zone: &HabitatCommunitySpec,
    rosters: &FilteredCommunityRosters,
    asset_metrics: &HabitatAssetMetricsCatalog,
    exclusions: &CompiledWorldExclusions<'_>,
    placed: &mut [GroundedCanopyCand],
) {
    if placed.is_empty() {
        return;
    }
    if rosters.secondary_species.is_empty() && rosters.riparian_trees.is_empty() {
        for c in placed.iter_mut() {
            c.entry_id = rosters.dominant_species.clone();
        }
        return;
    }

    let n = placed.len();
    let share = f64::from(
        zone.dominant_share_01
            .clamp(V06_MIN_DOMINANT_SHARE_01, V06_MAX_DOMINANT_SHARE_01),
    );
    let mut target_dom = (n as f64 * share).round() as usize;
    let min_dom = (n as f64 * f64::from(V06_MIN_DOMINANT_SHARE_01)).ceil() as usize;
    let max_dom = (n as f64 * f64::from(V06_MAX_DOMINANT_SHARE_01)).floor() as usize;
    if min_dom <= max_dom {
        target_dom = target_dom.clamp(min_dom, max_dom);
    }
    target_dom = target_dom.min(n);

    // Deterministic ranking so dominant trees form cohesive stand cores while secondary species
    // populate natural glade margins and wet depressions.
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&a, &b| {
        let ca = &placed[a];
        let cb = &placed[b];
        cb.cluster_score
            .total_cmp(&ca.cluster_score)
            .then_with(|| ca.gx.cmp(&cb.gx))
            .then_with(|| ca.gz.cmp(&cb.gz))
            .then_with(|| ca.instance_id.cmp(&cb.instance_id))
    });

    for (rank, &idx) in order.iter().enumerate() {
        if rank < target_dom {
            placed[idx].entry_id = rosters.dominant_species.clone();
        } else {
            let cand = &placed[idx];
            let elev_m = cand.placed_y_q.to_meters();
            let chosen = if cand.wetness >= 0.55 && !rosters.riparian_trees.is_empty() {
                let pick = &rosters.riparian_trees
                    [(cand.species_hash as usize) % rosters.riparian_trees.len()];
                if asset_metrics.is_altitude_compatible(pick, elev_m) {
                    pick.clone()
                } else {
                    pick_valid_secondary(
                        &rosters.secondary_species,
                        &rosters.dominant_species,
                        asset_metrics,
                        elev_m,
                        cand.species_hash,
                    )
                }
            } else {
                pick_valid_secondary(
                    &rosters.secondary_species,
                    &rosters.dominant_species,
                    asset_metrics,
                    elev_m,
                    cand.species_hash,
                )
            };

            // Verify assigned secondary species still satisfies sightlines; fallback to dominant if needed.
            let top_y = elev_m + asset_metrics.silhouette_height_m(&chosen, cand.scale);
            let crown_r = asset_metrics.effective_crown_radius_m(&chosen, cand.scale);
            if !exclusions.violates_any_sightline(cand.wx, cand.wz, top_y, crown_r) {
                placed[idx].entry_id = chosen;
            } else {
                placed[idx].entry_id = rosters.dominant_species.clone();
            }
        }
    }
}

fn pick_valid_secondary(
    secondaries: &[String],
    dominant: &str,
    asset_metrics: &HabitatAssetMetricsCatalog,
    elev_m: f64,
    species_hash: u64,
) -> String {
    if secondaries.is_empty() {
        return dominant.to_string();
    }
    let start = (species_hash as usize) % secondaries.len();
    for offset in 0..secondaries.len() {
        let candidate = &secondaries[(start + offset) % secondaries.len()];
        if asset_metrics.is_altitude_compatible(candidate, elev_m) {
            return candidate.clone();
        }
    }
    dominant.to_string()
}

#[allow(clippy::too_many_arguments)]
fn generate_sapling_stratum(
    zone: &HabitatCommunitySpec,
    poly_aabb: [f64; 4],
    rosters: &FilteredCommunityRosters,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
    occupancy: &mut SpatialOccupancyGrid,
    seed: u64,
    min_embed: f64,
    max_embed: f64,
    stats: &mut HabitatCommunityMetrics,
) -> Vec<HabitatInstance> {
    if rosters.dominant_species.is_empty() || zone.canopy_coverage_target <= 0.0 {
        return Vec::new();
    }
    let density_per_ha = zone
        .layer_densities
        .sapling_density_per_ha
        .unwrap_or(if zone.is_garden { 0.0 } else { 100.0 });
    if density_per_ha <= 0.0 {
        return Vec::new();
    }

    let salt = HabitatLayer::Sapling.channel_salt();
    let lambda = f64::from(density_per_ha) / 10_000.0;
    let r_min_m = (0.75 / lambda.sqrt()).clamp(2.40, 7.0);
    let cell_s = r_min_m / SQRT_2;
    let gx0 = (poly_aabb[0] / cell_s).floor() as i64;
    let gx1 = (poly_aabb[2] / cell_s).floor() as i64;
    let gz0 = (poly_aabb[1] / cell_s).floor() as i64;
    let gz1 = (poly_aabb[3] / cell_s).floor() as i64;

    let mut out = Vec::new();
    let dom_share = f64::from(zone.dominant_share_01.clamp(0.70, 0.85));

    for gz in gz0..=gz1 {
        for gx in gx0..=gx1 {
            let ux = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 0));
            let uz = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 1));
            let Ok(x_q) = meters_to_q((gx as f64 + ux) * cell_s) else {
                continue;
            };
            let Ok(z_q) = meters_to_q((gz as f64 + uz) * cell_s) else {
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);
            if !point_in_polygon_xz(wx, wz, &zone.polygon_xz) {
                continue;
            }
            let p_roll = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 2));
            let edge = edge_cluster_noise(seed, wx, wz);
            if p_roll >= (0.34 + 0.30 * edge) {
                continue;
            }
            let yaw_rad = (u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 4)) * TAU) as f32;
            let scale_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 5)) as f32;
            let sp_hash = hash_cell(seed, salt, gx, gz, 6);
            let embed_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 7));
            let raw_id = hash_cell(seed, salt, gx, gz, 8);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };
            let scale = 0.46 + 0.24 * scale_t;

            let entry_id = if rosters.secondary_species.is_empty()
                || u64_to_unit_f64(sp_hash) < dom_share
            {
                rosters.dominant_species.as_str()
            } else {
                rosters.secondary_species[(sp_hash as usize) % rosters.secondary_species.len()]
                    .as_str()
            };

            let macro_sample = world.macro_field.sample_macro(wx, wz);
            let Some(hit) =
                query_authoritative_support(world.query, wx, wz, macro_sample.elevation, 3.5)
            else {
                continue;
            };
            if !is_valid_habitat_surface(HabitatLayer::Sapling, &hit)
                || !asset_metrics.is_altitude_compatible(entry_id, hit.y_m())
            {
                continue;
            }
            let slope_rad =
                compute_effective_ground_slope_rad(world.query, wx, wz, &hit, &macro_sample);
            let soil_depth_m = estimate_soil_depth_m(&macro_sample, hit.material, slope_rad);
            if !passes_grounded_ecology_filter(
                HabitatLayer::Sapling,
                hit.y_m(),
                hit.material,
                slope_rad,
                soil_depth_m,
                &macro_sample,
            ) {
                continue;
            }
            let Some(embed_m) = compute_root_embedment_m(
                HabitatLayer::Sapling,
                world.query,
                wx,
                wz,
                &hit,
                slope_rad,
                embed_t,
                min_embed,
                max_embed,
            ) else {
                continue;
            };
            let Ok(embed_q) = meters_to_q(embed_m) else {
                continue;
            };
            let placed_y_q = hit.y_q.saturating_sub(embed_q);
            let placed_y = placed_y_q.to_meters();

            let clear_r = asset_metrics.real_clearance_radius_m(entry_id, scale);
            let trunk_r = asset_metrics.effective_trunk_radius_m(entry_id, scale);
            let crown_r = asset_metrics.effective_crown_radius_m(entry_id, scale) * 0.65;
            let top_y = placed_y + asset_metrics.silhouette_height_m(entry_id, scale);

            if exclusions.check_and_record_spatial(
                world.query,
                wx,
                wz,
                hit.y_m(),
                placed_y,
                top_y,
                clear_r,
                false,
                false,
                SurfaceClass::from_relief_material(hit.material),
                stats,
            ) {
                continue;
            }
            if exclusions.violates_any_sightline(wx, wz, top_y, crown_r) {
                stats.rejected_sightline += 1;
                continue;
            }
            if !occupancy.can_place_filtered(wx, wz, trunk_r, 0.75, |l| {
                matches!(l, HabitatLayer::CanopyTree | HabitatLayer::Sapling)
            }) {
                stats.rejected_pairwise_spacing += 1;
                continue;
            }

            occupancy.insert(wx, wz, trunk_r, HabitatLayer::Sapling);
            let span_id = resolve_stable_span_id(world.query, x_q, z_q, &hit);
            out.push(HabitatInstance {
                instance_id,
                layer: HabitatLayer::Sapling,
                entry_id: entry_id.to_string(),
                position_q: [x_q, placed_y_q, z_q],
                span_id,
                yaw_rad,
                scale,
                ground_slope_rad: slope_rad,
                soil_depth_m,
            });
        }
    }
    out
}

#[allow(clippy::too_many_arguments)]
fn generate_boulder_stratum(
    zone: &HabitatCommunitySpec,
    poly_aabb: [f64; 4],
    rosters: &FilteredCommunityRosters,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
    occupancy: &mut SpatialOccupancyGrid,
    seed: u64,
    min_embed: f64,
    max_embed: f64,
    stats: &mut HabitatCommunityMetrics,
) -> Vec<HabitatInstance> {
    if rosters.boulder_pool.is_empty() {
        return Vec::new();
    }

    let salt = HabitatLayer::Boulder.channel_salt();
    let per_ha = zone.layer_densities.boulder_density_per_ha.unwrap_or(55.0);
    if per_ha <= 0.0 {
        return Vec::new();
    }
    let lambda = f64::from(per_ha) / 10_000.0;
    let r_min_m = (0.85 / lambda.sqrt()).clamp(2.8, 9.0);
    let cell_s = r_min_m / SQRT_2;
    let gx0 = (poly_aabb[0] / cell_s).floor() as i64;
    let gx1 = (poly_aabb[2] / cell_s).floor() as i64;
    let gz0 = (poly_aabb[1] / cell_s).floor() as i64;
    let gz1 = (poly_aabb[3] / cell_s).floor() as i64;

    let mut cands = Vec::new();
    for gz in gz0..=gz1 {
        for gx in gx0..=gx1 {
            let ux = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 0));
            let uz = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 1));
            let Ok(x_q) = meters_to_q((gx as f64 + ux) * cell_s) else {
                continue;
            };
            let Ok(z_q) = meters_to_q((gz as f64 + uz) * cell_s) else {
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);
            if !point_in_polygon_xz(wx, wz, &zone.polygon_xz) {
                continue;
            }
            let p_roll = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 2));
            let edge = edge_cluster_noise(seed, wx, wz);
            if p_roll >= (0.28 + 0.32 * edge) {
                continue;
            }
            let priority = hash_cell(seed, salt, gx, gz, 3);
            let yaw_rad = (u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 4)) * TAU) as f32;
            let scale_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 5)) as f32;
            let sp_hash = hash_cell(seed, salt, gx, gz, 6);
            let embed_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 7));
            let raw_id = hash_cell(seed, salt, gx, gz, 8);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };
            let entry_id =
                rosters.boulder_pool[(sp_hash as usize) % rosters.boulder_pool.len()].as_str();
            let scale_range = asset_metrics
                .get(entry_id)
                .map(|m| m.scale_range)
                .unwrap_or([0.75, 1.30]);
            let scale = scale_range[0] + (scale_range[1] - scale_range[0]) * scale_t;
            cands.push((
                priority, gx, gz, wx, wz, x_q, z_q, yaw_rad, scale, embed_t, instance_id, entry_id,
            ));
        }
    }

    cands.sort_by(|a, b| {
        b.0.cmp(&a.0)
            .then_with(|| a.1.cmp(&b.1))
            .then_with(|| a.2.cmp(&b.2))
    });

    let mut out = Vec::new();
    for (_, _, _, wx, wz, x_q, z_q, yaw_rad, scale, embed_t, instance_id, entry_id) in cands {
        if !asset_metrics.is_allowed_ordinary_boulder(entry_id, scale) {
            stats.rejected_oversized_boulders += 1;
            continue;
        }
        let foot_r = asset_metrics.real_footprint_radius_m(entry_id, scale);
        let clear_r = asset_metrics.real_clearance_radius_m(entry_id, scale);
        let height_m = asset_metrics.silhouette_height_m(entry_id, scale);
        let allow_street = asset_metrics.is_street_scatter_safe(entry_id);

        let macro_sample = world.macro_field.sample_macro(wx, wz);
        let Some(hit) =
            query_authoritative_support(world.query, wx, wz, macro_sample.elevation, 1.0)
        else {
            stats.rejected_slope_or_grounding += 1;
            continue;
        };
        if !is_valid_habitat_surface(HabitatLayer::Boulder, &hit) {
            stats.rejected_slope_or_grounding += 1;
            continue;
        }
        let slope_rad =
            compute_effective_ground_slope_rad(world.query, wx, wz, &hit, &macro_sample);
        let soil_depth_m = estimate_soil_depth_m(&macro_sample, hit.material, slope_rad);
        if !passes_grounded_ecology_filter(
            HabitatLayer::Boulder,
            hit.y_m(),
            hit.material,
            slope_rad,
            soil_depth_m,
            &macro_sample,
        ) {
            stats.rejected_slope_or_grounding += 1;
            continue;
        }
        let Some(embed_m) = compute_root_embedment_m(
            HabitatLayer::Boulder,
            world.query,
            wx,
            wz,
            &hit,
            slope_rad,
            embed_t,
            min_embed,
            max_embed,
        ) else {
            stats.rejected_slope_or_grounding += 1;
            continue;
        };
        let Ok(embed_q) = meters_to_q(embed_m) else {
            continue;
        };
        let placed_y_q = hit.y_q.saturating_sub(embed_q);
        let placed_y = placed_y_q.to_meters();
        let top_y = placed_y + height_m;

        if exclusions.check_and_record_spatial(
            world.query,
            wx,
            wz,
            hit.y_m(),
            placed_y,
            top_y,
            clear_r,
            true,
            allow_street,
            SurfaceClass::from_relief_material(hit.material),
            stats,
        ) {
            continue;
        }
        if exclusions.violates_any_sightline(wx, wz, top_y, foot_r) {
            stats.rejected_sightline += 1;
            continue;
        }

        // Exact pairwise real-AABB clearance `d_ij >= r_i * s_i + r_j * s_j + m` against boulders & trunks!
        if !occupancy.can_place_filtered(wx, wz, foot_r, 0.50, |l| {
            matches!(
                l,
                HabitatLayer::Boulder | HabitatLayer::CanopyTree | HabitatLayer::Sapling
            )
        }) {
            stats.rejected_pairwise_spacing += 1;
            continue;
        }

        occupancy.insert(wx, wz, foot_r, HabitatLayer::Boulder);
        let span_id = resolve_stable_span_id(world.query, x_q, z_q, &hit);
        out.push(HabitatInstance {
            instance_id,
            layer: HabitatLayer::Boulder,
            entry_id: entry_id.to_string(),
            position_q: [x_q, placed_y_q, z_q],
            span_id,
            yaw_rad,
            scale,
            ground_slope_rad: slope_rad,
            soil_depth_m,
        });
    }
    out
}

#[allow(clippy::too_many_arguments)]
fn generate_shrub_stratum(
    zone: &HabitatCommunitySpec,
    poly_aabb: [f64; 4],
    rosters: &FilteredCommunityRosters,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
    occupancy: &mut SpatialOccupancyGrid,
    seed: u64,
    min_embed: f64,
    max_embed: f64,
    stats: &mut HabitatCommunityMetrics,
) -> Vec<HabitatInstance> {
    if rosters.shrub_pool.is_empty() {
        return Vec::new();
    }
    let density_m2 = zone.layer_densities.shrub_density_per_m2.unwrap_or(0.14);
    if density_m2 <= 0.0 {
        return Vec::new();
    }

    let salt = HabitatLayer::Shrub.channel_salt();
    let r_min_m = (0.72 / f64::from(density_m2).sqrt()).clamp(1.65, 4.0);
    let cell_s = r_min_m / SQRT_2;
    let gx0 = (poly_aabb[0] / cell_s).floor() as i64;
    let gx1 = (poly_aabb[2] / cell_s).floor() as i64;
    let gz0 = (poly_aabb[1] / cell_s).floor() as i64;
    let gz1 = (poly_aabb[3] / cell_s).floor() as i64;

    let mut out = Vec::new();
    for gz in gz0..=gz1 {
        for gx in gx0..=gx1 {
            let ux = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 0));
            let uz = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 1));
            let Ok(x_q) = meters_to_q((gx as f64 + ux) * cell_s) else {
                continue;
            };
            let Ok(z_q) = meters_to_q((gz as f64 + uz) * cell_s) else {
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);
            if !point_in_polygon_xz(wx, wz, &zone.polygon_xz) {
                continue;
            }
            let p_roll = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 2));
            let edge = edge_cluster_noise(seed, wx, wz);
            if p_roll >= (0.35 + 0.35 * edge) {
                continue;
            }
            let yaw_rad = (u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 4)) * TAU) as f32;
            let scale_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 5)) as f32;
            let sp_hash = hash_cell(seed, salt, gx, gz, 6);
            let embed_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 7));
            let raw_id = hash_cell(seed, salt, gx, gz, 8);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };
            let entry_id =
                rosters.shrub_pool[(sp_hash as usize) % rosters.shrub_pool.len()].as_str();
            let scale_range = asset_metrics
                .get(entry_id)
                .map(|m| m.scale_range)
                .unwrap_or([0.78, 1.22]);
            let scale = scale_range[0] + (scale_range[1] - scale_range[0]) * scale_t;

            let foot_r = asset_metrics.real_footprint_radius_m(entry_id, scale);
            let clear_r = asset_metrics.real_clearance_radius_m(entry_id, scale);
            let height_m = asset_metrics.silhouette_height_m(entry_id, scale);

            let macro_sample = world.macro_field.sample_macro(wx, wz);
            let Some(hit) =
                query_authoritative_support(world.query, wx, wz, macro_sample.elevation, 1.4)
            else {
                continue;
            };
            if !is_valid_habitat_surface(HabitatLayer::Shrub, &hit) {
                continue;
            }
            let slope_rad =
                compute_effective_ground_slope_rad(world.query, wx, wz, &hit, &macro_sample);
            let soil_depth_m = estimate_soil_depth_m(&macro_sample, hit.material, slope_rad);
            if !passes_grounded_ecology_filter(
                HabitatLayer::Shrub,
                hit.y_m(),
                hit.material,
                slope_rad,
                soil_depth_m,
                &macro_sample,
            ) {
                continue;
            }
            let Some(embed_m) = compute_root_embedment_m(
                HabitatLayer::Shrub,
                world.query,
                wx,
                wz,
                &hit,
                slope_rad,
                embed_t,
                min_embed,
                max_embed,
            ) else {
                continue;
            };
            let Ok(embed_q) = meters_to_q(embed_m) else {
                continue;
            };
            let placed_y_q = hit.y_q.saturating_sub(embed_q);
            let placed_y = placed_y_q.to_meters();
            let top_y = placed_y + height_m;

            if exclusions.check_and_record_spatial(
                world.query,
                wx,
                wz,
                hit.y_m(),
                placed_y,
                top_y,
                clear_r,
                false,
                true,
                SurfaceClass::from_relief_material(hit.material),
                stats,
            ) {
                continue;
            }
            if exclusions.violates_any_sightline(wx, wz, top_y, foot_r) {
                stats.rejected_sightline += 1;
                continue;
            }
            if !occupancy.can_place(wx, wz, foot_r, 0.25) {
                stats.rejected_pairwise_spacing += 1;
                continue;
            }

            occupancy.insert(wx, wz, foot_r, HabitatLayer::Shrub);
            let span_id = resolve_stable_span_id(world.query, x_q, z_q, &hit);
            out.push(HabitatInstance {
                instance_id,
                layer: HabitatLayer::Shrub,
                entry_id: entry_id.to_string(),
                position_q: [x_q, placed_y_q, z_q],
                span_id,
                yaw_rad,
                scale,
                ground_slope_rad: slope_rad,
                soil_depth_m,
            });
        }
    }
    out
}

#[allow(clippy::too_many_arguments)]
fn generate_groundcover_stratum(
    zone: &HabitatCommunitySpec,
    poly_aabb: [f64; 4],
    rosters: &FilteredCommunityRosters,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
    occupancy: &SpatialOccupancyGrid,
    seed: u64,
    min_embed: f64,
    max_embed: f64,
    stats: &mut HabitatCommunityMetrics,
) -> Vec<HabitatInstance> {
    if rosters.groundcover_pool.is_empty() && rosters.riparian_groundcover.is_empty() {
        return Vec::new();
    }
    let density_m2 = zone.layer_densities.grass_density_per_m2.unwrap_or(2.0);
    if density_m2 <= 0.0 {
        return Vec::new();
    }

    let salt = HabitatLayer::GrassClump.channel_salt();
    let cell_s = (0.85 / f64::from(density_m2).sqrt()).clamp(0.55, 1.35);
    let gx0 = (poly_aabb[0] / cell_s).floor() as i64;
    let gx1 = (poly_aabb[2] / cell_s).floor() as i64;
    let gz0 = (poly_aabb[1] / cell_s).floor() as i64;
    let gz1 = (poly_aabb[3] / cell_s).floor() as i64;

    let mut out = Vec::new();
    for gz in gz0..=gz1 {
        for gx in gx0..=gx1 {
            let ux = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 0));
            let uz = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 1));
            let Ok(x_q) = meters_to_q((gx as f64 + ux) * cell_s) else {
                continue;
            };
            let Ok(z_q) = meters_to_q((gz as f64 + uz) * cell_s) else {
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);
            if !point_in_polygon_xz(wx, wz, &zone.polygon_xz) {
                continue;
            }
            let p_roll = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 2));
            let edge = edge_cluster_noise(seed, wx, wz);
            if p_roll >= (0.48 + 0.34 * edge) {
                continue;
            }
            let yaw_rad = (u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 4)) * TAU) as f32;
            let scale_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 5)) as f32;
            let sp_hash = hash_cell(seed, salt, gx, gz, 6);
            let embed_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 7));
            let raw_id = hash_cell(seed, salt, gx, gz, 8);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };

            let macro_sample = world.macro_field.sample_macro(wx, wz);
            let entry_id =
                if macro_sample.wetness >= 0.55 && !rosters.riparian_groundcover.is_empty() {
                    rosters.riparian_groundcover
                        [(sp_hash as usize) % rosters.riparian_groundcover.len()]
                        .as_str()
                } else if !rosters.groundcover_pool.is_empty() {
                    rosters.groundcover_pool[(sp_hash as usize) % rosters.groundcover_pool.len()]
                        .as_str()
                } else {
                    continue;
                };

            let scale_range = asset_metrics
                .get(entry_id)
                .map(|m| m.scale_range)
                .unwrap_or([0.76, 1.24]);
            let scale = scale_range[0] + (scale_range[1] - scale_range[0]) * scale_t;
            let foot_r = asset_metrics.real_footprint_radius_m(entry_id, scale);
            let clear_r = asset_metrics.real_clearance_radius_m(entry_id, scale);
            let height_m = asset_metrics.silhouette_height_m(entry_id, scale);

            let Some(hit) = world.query.highest_walkable(wx, wz).or_else(|| {
                query_authoritative_support(world.query, wx, wz, macro_sample.elevation, 0.7)
            }) else {
                continue;
            };
            if !is_valid_habitat_surface(HabitatLayer::GrassClump, &hit) {
                continue;
            }
            let slope_rad = hit.normal_approx[1]
                .clamp(-1.0, 1.0)
                .acos()
                .max(macro_slope_rad(&macro_sample));
            let soil_depth_m = estimate_soil_depth_m(&macro_sample, hit.material, slope_rad);
            if !passes_grounded_ecology_filter(
                HabitatLayer::GrassClump,
                hit.y_m(),
                hit.material,
                slope_rad,
                soil_depth_m,
                &macro_sample,
            ) {
                continue;
            }
            let Some(embed_m) = compute_root_embedment_m(
                HabitatLayer::GrassClump,
                world.query,
                wx,
                wz,
                &hit,
                slope_rad,
                embed_t,
                min_embed,
                max_embed,
            ) else {
                continue;
            };
            let Ok(embed_q) = meters_to_q(embed_m) else {
                continue;
            };
            let placed_y_q = hit.y_q.saturating_sub(embed_q);
            let placed_y = placed_y_q.to_meters();
            let top_y = placed_y + height_m;

            if exclusions.check_and_record_spatial(
                world.query,
                wx,
                wz,
                hit.y_m(),
                placed_y,
                top_y,
                clear_r,
                false,
                true,
                SurfaceClass::from_relief_material(hit.material),
                stats,
            ) {
                continue;
            }
            if exclusions.violates_any_sightline(wx, wz, top_y, foot_r * 0.5) {
                stats.rejected_sightline += 1;
                continue;
            }
            if !occupancy.can_place_filtered(wx, wz, foot_r * 0.35, 0.10, |l| {
                matches!(l, HabitatLayer::Boulder | HabitatLayer::CanopyTree)
            }) {
                continue;
            }

            let span_id = resolve_stable_span_id(world.query, x_q, z_q, &hit);
            out.push(HabitatInstance {
                instance_id,
                layer: HabitatLayer::GrassClump,
                entry_id: entry_id.to_string(),
                position_q: [x_q, placed_y_q, z_q],
                span_id,
                yaw_rad,
                scale,
                ground_slope_rad: slope_rad,
                soil_depth_m,
            });
        }
    }
    out
}

#[allow(clippy::too_many_arguments)]
fn generate_wildflower_stratum(
    zone: &HabitatCommunitySpec,
    poly_aabb: [f64; 4],
    rosters: &FilteredCommunityRosters,
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
    occupancy: &SpatialOccupancyGrid,
    seed: u64,
    min_embed: f64,
    max_embed: f64,
    zone_area_m2: f64,
    non_flower_ground_count: usize,
    stats: &mut HabitatCommunityMetrics,
) -> Vec<HabitatInstance> {
    if rosters.flower_pool.is_empty() || zone_area_m2 <= 1e-3 {
        return Vec::new();
    }
    let cap_pct = if zone.is_garden {
        f64::from(zone.flower_cap_pct.clamp(0.0, 100.0))
    } else {
        f64::from(zone.flower_cap_pct.clamp(0.0, V06_MAX_WILD_FLOWER_CAP_PCT))
    };
    if cap_pct <= 0.0 {
        return Vec::new();
    }

    let max_flower_area_m2 = zone_area_m2 * (cap_pct / 100.0);
    // Outside gardens, also bound wildflower count share strictly below cap_pct of ground+shrub+flower!
    let max_flower_count_by_share = if zone.is_garden || non_flower_ground_count == 0 {
        usize::MAX
    } else {
        let frac = (cap_pct / 100.0).min(0.99);
        ((non_flower_ground_count as f64) * frac / (1.0 - frac)).floor() as usize
    };

    let salt = HabitatLayer::Wildflower.channel_salt();
    let cell_s = if zone.is_garden { 1.15 } else { 1.45 };
    let gx0 = (poly_aabb[0] / cell_s).floor() as i64;
    let gx1 = (poly_aabb[2] / cell_s).floor() as i64;
    let gz0 = (poly_aabb[1] / cell_s).floor() as i64;
    let gz1 = (poly_aabb[3] / cell_s).floor() as i64;

    let mut cands: Vec<(u64, f64, HabitatInstance)> = Vec::new();
    let mut local_occ = SpatialOccupancyGrid::new(2.0);

    for gz in gz0..=gz1 {
        for gx in gx0..=gx1 {
            let ux = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 0));
            let uz = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 1));
            let Ok(x_q) = meters_to_q((gx as f64 + ux) * cell_s) else {
                continue;
            };
            let Ok(z_q) = meters_to_q((gz as f64 + uz) * cell_s) else {
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);
            if !point_in_polygon_xz(wx, wz, &zone.polygon_xz) {
                continue;
            }
            let p_roll = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 2));
            let patch = edge_cluster_noise(seed ^ 0x3377_9911, wx, wz);
            let prob = if zone.is_garden {
                0.55 + 0.35 * patch
            } else {
                // Organic small edge patches outside gardens.
                0.08 + 0.28 * smoothstep_f64(0.58, 0.88, patch)
            };
            if p_roll >= prob {
                continue;
            }
            let priority = hash_cell(seed, salt, gx, gz, 3);
            let yaw_rad = (u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 4)) * TAU) as f32;
            let scale_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 5)) as f32;
            let sp_hash = hash_cell(seed, salt, gx, gz, 6);
            let embed_t = u64_to_unit_f64(hash_cell(seed, salt, gx, gz, 7));
            let raw_id = hash_cell(seed, salt, gx, gz, 8);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };
            let entry_id =
                rosters.flower_pool[(sp_hash as usize) % rosters.flower_pool.len()].as_str();
            let scale_range = asset_metrics
                .get(entry_id)
                .map(|m| m.scale_range)
                .unwrap_or([0.76, 1.18]);
            let scale = scale_range[0] + (scale_range[1] - scale_range[0]) * scale_t;
            let foot_r = asset_metrics.real_footprint_radius_m(entry_id, scale);
            let clear_r = asset_metrics.real_clearance_radius_m(entry_id, scale);
            let height_m = asset_metrics.silhouette_height_m(entry_id, scale);

            let macro_sample = world.macro_field.sample_macro(wx, wz);
            let Some(hit) = world.query.highest_walkable(wx, wz).or_else(|| {
                query_authoritative_support(world.query, wx, wz, macro_sample.elevation, 0.6)
            }) else {
                continue;
            };
            if !is_valid_habitat_surface(HabitatLayer::Wildflower, &hit) {
                continue;
            }
            let slope_rad = hit.normal_approx[1]
                .clamp(-1.0, 1.0)
                .acos()
                .max(macro_slope_rad(&macro_sample));
            let soil_depth_m = estimate_soil_depth_m(&macro_sample, hit.material, slope_rad);
            if !passes_grounded_ecology_filter(
                HabitatLayer::Wildflower,
                hit.y_m(),
                hit.material,
                slope_rad,
                soil_depth_m,
                &macro_sample,
            ) {
                continue;
            }
            let Some(embed_m) = compute_root_embedment_m(
                HabitatLayer::Wildflower,
                world.query,
                wx,
                wz,
                &hit,
                slope_rad,
                embed_t,
                min_embed,
                max_embed,
            ) else {
                continue;
            };
            let Ok(embed_q) = meters_to_q(embed_m) else {
                continue;
            };
            let placed_y_q = hit.y_q.saturating_sub(embed_q);
            let placed_y = placed_y_q.to_meters();
            let top_y = placed_y + height_m;

            if exclusions.check_and_record_spatial(
                world.query,
                wx,
                wz,
                hit.y_m(),
                placed_y,
                top_y,
                clear_r,
                false,
                false,
                SurfaceClass::from_relief_material(hit.material),
                stats,
            ) {
                continue;
            }
            if exclusions.violates_any_sightline(wx, wz, top_y, foot_r) {
                stats.rejected_sightline += 1;
                continue;
            }
            if !occupancy.can_place_filtered(wx, wz, foot_r * 0.5, 0.15, |l| {
                matches!(l, HabitatLayer::Boulder | HabitatLayer::CanopyTree)
            }) {
                continue;
            }

            let span_id = resolve_stable_span_id(world.query, x_q, z_q, &hit);
            cands.push((
                priority,
                foot_r,
                HabitatInstance {
                    instance_id,
                    layer: HabitatLayer::Wildflower,
                    entry_id: entry_id.to_string(),
                    position_q: [x_q, placed_y_q, z_q],
                    span_id,
                    yaw_rad,
                    scale,
                    ground_slope_rad: slope_rad,
                    soil_depth_m,
                },
            ));
        }
    }

    // Deterministically enforce both area-cover cap and non-garden ground-share cap.
    cands.sort_by(|a, b| {
        b.0.cmp(&a.0)
            .then_with(|| a.2.instance_id.cmp(&b.2.instance_id))
    });

    let mut out = Vec::new();
    let mut used_area = 0.0_f64;
    for (_, foot_r, inst) in cands {
        if out.len() >= max_flower_count_by_share {
            break;
        }
        let disk_area = PI * foot_r * foot_r;
        if used_area + disk_area > max_flower_area_m2 + 1e-9 {
            continue;
        }
        let wx = inst.position_q[0].to_meters();
        let wz = inst.position_q[2].to_meters();
        if !local_occ.can_place(wx, wz, foot_r * 0.75, 0.10) {
            continue;
        }
        local_occ.insert(wx, wz, foot_r * 0.75, HabitatLayer::Wildflower);
        used_area += disk_area;
        out.push(inst);
    }

    out
}

// ---------------------------------------------------------------------------
// Precomputed Forestable Area & O(1) Incremental Canopy Coverage Tracker
// ---------------------------------------------------------------------------

struct ForestableSampleGrid {
    zone_area_m2: f64,
    cell_area_m2: f64,
    forestable_pts: Vec<[f64; 2]>,
    grid_min_x: f64,
    grid_min_z: f64,
    inv_cell_m: f64,
    grid_nx: usize,
    grid_nz: usize,
    cell_pts: Vec<Vec<u32>>,
}

impl ForestableSampleGrid {
    fn build(
        zone: &HabitatCommunitySpec,
        world: &CommunityWorldContext<'_>,
        exclusions: &CompiledWorldExclusions<'_>,
        step_m: f64,
    ) -> Self {
        let Some(aabb) = polygon_aabb(&zone.polygon_xz) else {
            return Self {
                zone_area_m2: 0.0,
                cell_area_m2: step_m * step_m,
                forestable_pts: Vec::new(),
                grid_min_x: 0.0,
                grid_min_z: 0.0,
                inv_cell_m: 0.125,
                grid_nx: 1,
                grid_nz: 1,
                cell_pts: vec![Vec::new()],
            };
        };
        let step = step_m.max(0.5);
        let cell_area_m2 = step * step;
        let nx = (((aabb[2] - aabb[0]) / step).ceil() as usize).max(1);
        let nz = (((aabb[3] - aabb[1]) / step).ceil() as usize).max(1);
        let mut zone_cells = 0_u64;
        let mut forestable_pts = Vec::with_capacity((nx * nz) / 2);

        let inv_cell_m = 1.0 / 8.0_f64;
        let grid_nx = (((aabb[2] - aabb[0]) * inv_cell_m).ceil() as usize).clamp(1, 256);
        let grid_nz = (((aabb[3] - aabb[1]) * inv_cell_m).ceil() as usize).clamp(1, 256);
        let mut cell_pts: Vec<Vec<u32>> = vec![Vec::new(); grid_nx * grid_nz];

        for iz in 0..nz {
            let z = aabb[1] + (iz as f64 + 0.5) * step;
            let gcz = ((z - aabb[1]) * inv_cell_m)
                .floor()
                .clamp(0.0, (grid_nz - 1) as f64) as usize;
            let row = gcz * grid_nx;
            for ix in 0..nx {
                let x = aabb[0] + (ix as f64 + 0.5) * step;
                if !point_in_polygon_xz(x, z, &zone.polygon_xz) {
                    continue;
                }
                zone_cells += 1;
                if is_forestable_sample_point(zone, x, z, world, exclusions) {
                    let pt_idx = forestable_pts.len() as u32;
                    forestable_pts.push([x, z]);
                    let gcx = ((x - aabb[0]) * inv_cell_m)
                        .floor()
                        .clamp(0.0, (grid_nx - 1) as f64) as usize;
                    cell_pts[row + gcx].push(pt_idx);
                }
            }
        }
        Self {
            zone_area_m2: zone_cells as f64 * cell_area_m2,
            cell_area_m2,
            forestable_pts,
            grid_min_x: aabb[0],
            grid_min_z: aabb[1],
            inv_cell_m,
            grid_nx,
            grid_nz,
            cell_pts,
        }
    }

    #[inline]
    fn clamp_cx(&self, x: f64) -> usize {
        ((x - self.grid_min_x) * self.inv_cell_m)
            .floor()
            .clamp(0.0, (self.grid_nx - 1) as f64) as usize
    }

    #[inline]
    fn clamp_cz(&self, z: f64) -> usize {
        ((z - self.grid_min_z) * self.inv_cell_m)
            .floor()
            .clamp(0.0, (self.grid_nz - 1) as f64) as usize
    }

    #[inline]
    fn forestable_area_m2(&self) -> f64 {
        self.forestable_pts.len() as f64 * self.cell_area_m2
    }

    fn coverage_of_disks(&self, disks: &[(f64, f64, f64)]) -> f64 {
        if self.forestable_pts.is_empty() {
            return 0.0;
        }
        let mut covered = vec![false; self.forestable_pts.len()];
        let mut count = 0_usize;
        for &(cx, cz, r2) in disks {
            let r = r2.sqrt() + 1e-6;
            let cx0 = self.clamp_cx(cx - r);
            let cx1 = self.clamp_cx(cx + r);
            let cz0 = self.clamp_cz(cz - r);
            let cz1 = self.clamp_cz(cz + r);
            for gcz in cz0..=cz1 {
                let row = gcz * self.grid_nx;
                for gcx in cx0..=cx1 {
                    for &idx_u32 in &self.cell_pts[row + gcx] {
                        let idx = idx_u32 as usize;
                        if !covered[idx] {
                            let [x, z] = self.forestable_pts[idx];
                            if (x - cx).powi(2) + (z - cz).powi(2) <= r2 {
                                covered[idx] = true;
                                count += 1;
                            }
                        }
                    }
                }
            }
        }
        count as f64 / self.forestable_pts.len() as f64
    }

    fn coverage_of_candidates(
        &self,
        placed: &[GroundedCanopyCand],
        asset_metrics: &HabitatAssetMetricsCatalog,
    ) -> f64 {
        let disks: Vec<(f64, f64, f64)> = placed
            .iter()
            .map(|c| {
                let r = asset_metrics.effective_crown_radius_m(&c.entry_id, c.scale);
                (c.wx, c.wz, r * r)
            })
            .collect();
        self.coverage_of_disks(&disks)
    }

    fn coverage_of_instances(
        &self,
        trees: &[HabitatInstance],
        asset_metrics: &HabitatAssetMetricsCatalog,
    ) -> f64 {
        let disks: Vec<(f64, f64, f64)> = trees
            .iter()
            .filter(|i| i.layer == HabitatLayer::CanopyTree)
            .map(|i| {
                let r = asset_metrics.effective_crown_radius_m(&i.entry_id, i.scale);
                (i.position_q[0].to_meters(), i.position_q[2].to_meters(), r * r)
            })
            .collect();
        self.coverage_of_disks(&disks)
    }
}

struct IncrementalCoverageTracker<'a> {
    grid: &'a ForestableSampleGrid,
    covered: Vec<bool>,
    covered_count: usize,
}

impl<'a> IncrementalCoverageTracker<'a> {
    fn new(
        grid: &'a ForestableSampleGrid,
        initial: &[GroundedCanopyCand],
        asset_metrics: &HabitatAssetMetricsCatalog,
    ) -> Self {
        let mut tracker = Self {
            grid,
            covered: vec![false; grid.forestable_pts.len()],
            covered_count: 0,
        };
        for c in initial {
            let r = asset_metrics.effective_crown_radius_m(&c.entry_id, c.scale);
            tracker.add_disk(c.wx, c.wz, r);
        }
        tracker
    }

    fn add_disk(&mut self, cx: f64, cz: f64, r: f64) {
        if self.grid.forestable_pts.is_empty() {
            return;
        }
        let r2 = r * r;
        let rp = r + 1e-6;
        let cx0 = self.grid.clamp_cx(cx - rp);
        let cx1 = self.grid.clamp_cx(cx + rp);
        let cz0 = self.grid.clamp_cz(cz - rp);
        let cz1 = self.grid.clamp_cz(cz + rp);
        for gcz in cz0..=cz1 {
            let row = gcz * self.grid.grid_nx;
            for gcx in cx0..=cx1 {
                for &idx_u32 in &self.grid.cell_pts[row + gcx] {
                    let idx = idx_u32 as usize;
                    if self.covered[idx] {
                        continue;
                    }
                    let [x, z] = self.grid.forestable_pts[idx];
                    let dx = x - cx;
                    let dz = z - cz;
                    if dx * dx + dz * dz <= r2 {
                        self.covered[idx] = true;
                        self.covered_count += 1;
                    }
                }
            }
        }
    }

    #[inline]
    fn coverage_01(&self) -> f64 {
        if self.grid.forestable_pts.is_empty() {
            0.0
        } else {
            self.covered_count as f64 / self.grid.forestable_pts.len() as f64
        }
    }
}

fn is_forestable_sample_point(
    zone: &HabitatCommunitySpec,
    x: f64,
    z: f64,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
) -> bool {
    let ms = world.macro_field.sample_macro(x, z);
    let slope_deg = macro_slope_rad(&ms).to_degrees();
    if slope_deg > CANOPY_MAX_SLOPE_DEG
        || ms.lithology == LithologyId::Scree
        || ms.cliff_mask >= 0.55
    {
        return false;
    }
    let Some(hit) = world.query.highest_walkable(x, z) else {
        return false;
    };
    if !is_valid_habitat_surface(HabitatLayer::CanopyTree, &hit) || hit.y_m() <= 0.4 {
        return false;
    }
    if let Some(max_y) = zone.max_canopy_elevation_y_m {
        if hit.y_m() + 4.5 > max_y {
            return false;
        }
    }
    if exclusions.intrudes_any_spatial(
        world.query,
        x,
        z,
        hit.y_m(),
        hit.y_m(),
        hit.y_m() + 9.5,
        1.0,
        false,
        false,
    ) {
        return false;
    }
    if exclusions.violates_any_sightline(x, z, hit.y_m() + 9.5, 2.5) {
        return false;
    }
    true
}

// ---------------------------------------------------------------------------
// Standalone Fallback Analytical Slope Surface (for `generate_community`)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct FallbackCommunitySlopeMacro {
    base_elevation_m: f64,
    wetness: f32,
}

impl MacroField for FallbackCommunitySlopeMacro {
    fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
        let wave = (x * 0.025).sin() * 0.9 + (z * 0.022).cos() * 0.8;
        let elevation = self.base_elevation_m + wave;
        let gx = (x * 0.025).cos() * 0.9 * 0.025;
        let gz = -(z * 0.022).sin() * 0.8 * 0.022;
        let slope = (gx * gx + gz * gz).sqrt() as f32;
        MacroSample {
            elevation,
            ridge_weight: 0.30,
            cliff_mask: 0.05,
            lithology: LithologyId::Limestone,
            fault_offset: 0.0,
            strata_phase: ((elevation as f32) / 2.5).fract().abs(),
            slope_2m: slope,
            slope_6m: slope,
            wetness: self.wetness,
            boundary_mode: BoundaryMode::WalkableBank,
        }
    }
}

struct FallbackCommunitySurfaceQuery {
    macro_field: FallbackCommunitySlopeMacro,
}

impl FallbackCommunitySurfaceQuery {
    fn hit_at(&self, x: f64, z: f64) -> SurfaceHit {
        let s = self.macro_field.sample_macro(x, z);
        let y_q = meters_to_q(s.elevation).unwrap_or(Q::ZERO);
        SurfaceHit {
            y_q,
            span_index: 0,
            material: ReliefMaterialId::FOREST_DUFF,
            owner_id: 1,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            clearance_above_q: Q::MAX,
            normal_approx: [0.0, 1.0, 0.0],
        }
    }
}

impl SurfaceQuery for FallbackCommunitySurfaceQuery {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        if max_drop_m < 0.0 || required_clearance_m < 0.0 {
            return None;
        }
        let hit = self.hit_at(x, z);
        let sy = hit.y_m();
        if sy > y + 1e-6 || (y - sy) > max_drop_m + 1e-6 {
            return None;
        }
        Some(hit)
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        Some(self.hit_at(x, z))
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        let hit = self.hit_at(x, z);
        vec![
            SolidSpan::new(
                Q(hit.y_q.0 - 16_000),
                hit.y_q,
                hit.material,
                hit.owner_id,
                hit.flags,
            )
            .expect("valid fallback span"),
        ]
    }

    fn is_protected(&self, _x: f64, _y: f64, _z: f64) -> bool {
        false
    }
}

// ---------------------------------------------------------------------------
// Internal Utilities
// ---------------------------------------------------------------------------

fn invalid_metrics(reason: impl Into<String>) -> ReliefError {
    ReliefError::InvalidSitePlan {
        reason: reason.into(),
    }
}

fn hash_str_64(s: &str) -> u64 {
    let mut h = 0xcbf2_9ce4_8422_2325_u64;
    for &b in s.as_bytes() {
        h ^= u64::from(b);
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    splitmix64_mix(h)
}

fn polygon_centroid(poly: &[[f64; 2]]) -> Option<[f64; 2]> {
    if poly.is_empty() {
        return None;
    }
    let mut sx = 0.0_f64;
    let mut sz = 0.0_f64;
    for p in poly {
        sx += p[0];
        sz += p[1];
    }
    let n = poly.len() as f64;
    Some([sx / n, sz / n])
}

// ---------------------------------------------------------------------------
// v0.7.0 Deadwood / Ground-Litter & Bare-Rock Transition Strata Generators
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn generate_deadwood_litter_stratum(
    zone: &HabitatCommunitySpec,
    base_instances: &[HabitatInstance],
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
    seed: u64,
    min_embed: f64,
    max_embed: f64,
) -> Vec<EcologicalStratumInstance> {
    let mut out = Vec::new();
    let mut canopy_trees: Vec<&HabitatInstance> = base_instances
        .iter()
        .filter(|i| i.layer == HabitatLayer::CanopyTree)
        .collect();
    canopy_trees.sort_by_key(|i| i.instance_id);

    for (tree_idx, tree) in canopy_trees.iter().enumerate() {
        let tx = tree.position_q[0].to_meters();
        let tz = tree.position_q[2].to_meters();
        let crown_r = asset_metrics.effective_crown_radius_m(&tree.entry_id, tree.scale);
        let litter_samples = if zone.is_garden { 1usize } else { 2usize };

        for s_idx in 0..litter_samples {
            let salt = COMMUNITY_DEADWOOD_SALT ^ ((s_idx as u64).wrapping_mul(0x9E37_79B9));
            let h_ang = hash_cell(seed, salt, tree_idx as i64, s_idx as i64, 0);
            let h_rad = hash_cell(seed, salt, tree_idx as i64, s_idx as i64, 1);
            let h_prob = hash_cell(seed, salt, tree_idx as i64, s_idx as i64, 2);
            let h_yaw = hash_cell(seed, salt, tree_idx as i64, s_idx as i64, 3);
            let h_scale = hash_cell(seed, salt, tree_idx as i64, s_idx as i64, 4);
            let h_embed = hash_cell(seed, salt, tree_idx as i64, s_idx as i64, 5);
            let raw_id = hash_cell(seed, salt, tree_idx as i64, s_idx as i64, 6);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };

            let accept_prob = if zone.is_garden { 0.25 } else { 0.65 };
            if u64_to_unit_f64(h_prob) >= accept_prob {
                continue;
            }
            let ang = u64_to_unit_f64(h_ang) * TAU;
            let rad = crown_r * (0.38 + 0.55 * u64_to_unit_f64(h_rad));
            let Ok(x_q) = meters_to_q(tx + ang.cos() * rad) else {
                continue;
            };
            let Ok(z_q) = meters_to_q(tz + ang.sin() * rad) else {
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);
            if !point_in_polygon_xz(wx, wz, &zone.polygon_xz) {
                continue;
            }

            let ms = world.macro_field.sample_macro(wx, wz);
            let Some(hit) = world.query.highest_walkable(wx, wz).or_else(|| {
                query_authoritative_support(world.query, wx, wz, ms.elevation, 0.5)
            }) else {
                continue;
            };
            if !is_valid_habitat_surface(HabitatLayer::GrassClump, &hit) {
                continue;
            }
            let slope_rad = hit.normal_approx[1]
                .clamp(-1.0, 1.0)
                .acos()
                .max(macro_slope_rad(&ms));
            if slope_rad.to_degrees() > 32.0 {
                continue;
            }
            let soil_depth_m = estimate_soil_depth_m(&ms, hit.material, slope_rad);
            if soil_depth_m < 0.14 {
                continue;
            }

            let embed_t = u64_to_unit_f64(h_embed);
            let embed_m = (min_embed + (max_embed - min_embed) * (0.20 + 0.45 * embed_t))
                .clamp(min_embed, max_embed);
            let Ok(embed_q) = meters_to_q(embed_m) else {
                continue;
            };
            let placed_y_q = hit.y_q.saturating_sub(embed_q);
            let placed_y = placed_y_q.to_meters();
            let scale = (0.70 + 0.55 * u64_to_unit_f64(h_scale)) as f32;
            let height_m = 0.28 * scale;
            let clear_r = 0.55 * f64::from(scale);
            let top_y = placed_y + f64::from(height_m);

            let surface_class = SurfaceClass::from_relief_material(hit.material);
            if !exclusions
                .evaluate_spatial_exclusion(
                    world.query,
                    wx,
                    wz,
                    hit.y_m(),
                    placed_y,
                    top_y,
                    clear_r,
                    false,
                    false,
                    Some(surface_class),
                )
                .is_allowed()
            {
                continue;
            }
            if exclusions.violates_any_sightline(wx, wz, top_y, clear_r) {
                continue;
            }

            let surf = sample_surface(wx, hit.y_m(), wz, hit.material, &ms, ms.wetness, hit.normal_approx);
            let packed = encode_surface(&surf);
            let litter_w = (0.60 + 0.35 * (1.0 - packed.custom1[WEIGHT_ROCK_STRATA])).clamp(0.0, 1.0);
            let entry_id = if s_idx == 0 {
                "v07_deadwood_fallen_branch"
            } else {
                "v07_forest_duff_litter_patch"
            };
            let span_id = resolve_stable_span_id(world.query, x_q, z_q, &hit);

            out.push(EcologicalStratumInstance {
                instance_id,
                stratum: EcologicalStratum::DeadwoodLitter,
                habitat_layer: HabitatLayer::GrassClump,
                entry_id: entry_id.to_string(),
                species_code: stable_species_code(entry_id),
                position_q: [x_q, placed_y_q, z_q],
                span_id,
                yaw_rad: (u64_to_unit_f64(h_yaw) * TAU) as f32,
                scale,
                crown_radius_m: clear_r as f32,
                height_m,
                root_embed_m: embed_m as f32,
                ground_slope_rad: slope_rad,
                soil_depth_m,
                litter_weight_01: litter_w,
                rock_transition_weight_01: packed.custom1[WEIGHT_ROCK_STRATA],
                surface_channels: packed,
            });
        }
    }

    out.sort_by_key(|i| i.instance_id);
    out
}

#[allow(clippy::too_many_arguments)]
fn generate_bare_rock_transition_stratum(
    zone: &HabitatCommunitySpec,
    poly_aabb: [f64; 4],
    asset_metrics: &HabitatAssetMetricsCatalog,
    world: &CommunityWorldContext<'_>,
    exclusions: &CompiledWorldExclusions<'_>,
    seed: u64,
    min_embed: f64,
    max_embed: f64,
) -> Vec<EcologicalStratumInstance> {
    let cell_s = 6.5_f64;
    let gx0 = (poly_aabb[0] / cell_s).floor() as i64;
    let gx1 = (poly_aabb[2] / cell_s).floor() as i64;
    let gz0 = (poly_aabb[1] / cell_s).floor() as i64;
    let gz1 = (poly_aabb[3] / cell_s).floor() as i64;

    let rock_entry = zone
        .boulder_pool
        .iter()
        .find(|id| asset_metrics.is_allowed_ordinary_boulder(id, 1.15))
        .map(String::as_str)
        .unwrap_or("c10_alp_red_moss_boulder_pile");

    let mut out = Vec::new();
    for gz in gz0..=gz1 {
        for gx in gx0..=gx1 {
            let ux = u64_to_unit_f64(hash_cell(seed, COMMUNITY_BARE_ROCK_SALT, gx, gz, 0));
            let uz = u64_to_unit_f64(hash_cell(seed, COMMUNITY_BARE_ROCK_SALT, gx, gz, 1));
            let Ok(x_q) = meters_to_q((gx as f64 + ux) * cell_s) else {
                continue;
            };
            let Ok(z_q) = meters_to_q((gz as f64 + uz) * cell_s) else {
                continue;
            };
            let wx = q_to_meters(x_q);
            let wz = q_to_meters(z_q);
            if !point_in_polygon_xz(wx, wz, &zone.polygon_xz) {
                continue;
            }
            let p_roll = u64_to_unit_f64(hash_cell(seed, COMMUNITY_BARE_ROCK_SALT, gx, gz, 2));
            let ms = world.macro_field.sample_macro(wx, wz);
            let Some(hit) = world.query.highest_walkable(wx, wz).or_else(|| {
                query_authoritative_support(world.query, wx, wz, ms.elevation, 0.8)
            }) else {
                continue;
            };
            if !is_valid_habitat_surface(HabitatLayer::Boulder, &hit) {
                continue;
            }

            let slope_rad =
                compute_effective_ground_slope_rad(world.query, wx, wz, &hit, &ms);
            let soil_depth_m = estimate_soil_depth_m(&ms, hit.material, slope_rad);
            let surf = sample_surface(wx, hit.y_m(), wz, hit.material, &ms, ms.wetness, hit.normal_approx);
            let packed = encode_surface(&surf);
            let rock_w = packed.custom1[WEIGHT_ROCK_STRATA];
            let slope_deg = slope_rad.to_degrees();

            // Bare-rock transition clusters on shallow-soil margins, steeper slopes, scree/rock
            // fringes, or convex ridge shoulders transitioning between soil and bedrock.
            let transition_score = (rock_w * 0.55
                + ((slope_deg - 10.0).max(0.0) / 30.0).clamp(0.0, 1.0) * 0.30
                + (1.0 - (soil_depth_m / 0.85).clamp(0.0, 1.0)) * 0.25
                + ms.cliff_mask.clamp(0.0, 1.0) * 0.35
                + ms.ridge_weight.clamp(0.0, 1.0) * 0.15)
                .clamp(0.0, 1.0);
            let accept_prob = if transition_score >= 0.30 {
                (0.28 + 0.50 * transition_score) as f64
            } else {
                0.14
            };
            if p_roll >= accept_prob {
                continue;
            }

            let yaw_rad = (u64_to_unit_f64(hash_cell(seed, COMMUNITY_BARE_ROCK_SALT, gx, gz, 4))
                * TAU) as f32;
            let scale_t =
                u64_to_unit_f64(hash_cell(seed, COMMUNITY_BARE_ROCK_SALT, gx, gz, 5)) as f32;
            let embed_t = u64_to_unit_f64(hash_cell(seed, COMMUNITY_BARE_ROCK_SALT, gx, gz, 6));
            let raw_id = hash_cell(seed, COMMUNITY_BARE_ROCK_SALT, gx, gz, 7);
            let instance_id = if raw_id == 0 { 1 } else { raw_id };

            let scale = 0.72 + 0.43 * scale_t;
            let clear_r = asset_metrics.real_clearance_radius_m(rock_entry, scale);
            let height_m = asset_metrics.real_height_m(rock_entry, scale);
            let embed_m = (min_embed + (max_embed - min_embed) * (0.35 + 0.50 * embed_t))
                .clamp(min_embed, max_embed);
            let Ok(embed_q) = meters_to_q(embed_m) else {
                continue;
            };
            let placed_y_q = hit.y_q.saturating_sub(embed_q);
            let placed_y = placed_y_q.to_meters();
            let top_y = placed_y + height_m;

            let surface_class = SurfaceClass::from_relief_material(hit.material);
            if !exclusions
                .evaluate_spatial_exclusion(
                    world.query,
                    wx,
                    wz,
                    hit.y_m(),
                    placed_y,
                    top_y,
                    clear_r,
                    true,
                    asset_metrics.is_street_scatter_safe(rock_entry),
                    Some(surface_class),
                )
                .is_allowed()
            {
                continue;
            }
            if exclusions.violates_any_sightline(wx, wz, top_y, clear_r) {
                continue;
            }

            let span_id = resolve_stable_span_id(world.query, x_q, z_q, &hit);
            out.push(EcologicalStratumInstance {
                instance_id,
                stratum: EcologicalStratum::BareRockTransition,
                habitat_layer: HabitatLayer::Boulder,
                entry_id: rock_entry.to_string(),
                species_code: stable_species_code(rock_entry),
                position_q: [x_q, placed_y_q, z_q],
                span_id,
                yaw_rad,
                scale,
                crown_radius_m: clear_r as f32,
                height_m: height_m as f32,
                root_embed_m: embed_m as f32,
                ground_slope_rad: slope_rad,
                soil_depth_m,
                litter_weight_01: 0.0,
                rock_transition_weight_01: transition_score,
                surface_channels: packed,
            });
        }
    }

    out.sort_by_key(|i| i.instance_id);
    out
}

#[cfg(test)]
mod v07_canopy_continuity_tests {
    use super::*;
    use crate::relief::surface::SURFACE_WEIGHT_SUM_TOLERANCE;
    use crate::relief::types::point_to_segment_distance_2d;

    const TEST_V06_COMPOSITION_JSON: &str =
        include_str!("../../../../godot/data/capital_composition_v06.json");

    #[derive(Debug, Clone, Copy)]
    struct SlopedCoastalMacro {
        base_y: f64,
        slope_z: f64,
    }

    impl MacroField for SlopedCoastalMacro {
        fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
            let elevation = self.base_y + (-z - 400.0) * self.slope_z + (x * 0.03).sin() * 0.8;
            let slope_rad = self.slope_z.atan() as f32;
            MacroSample {
                elevation,
                ridge_weight: if elevation > 28.0 { 0.65 } else { 0.25 },
                cliff_mask: if elevation > 32.0 { 0.42 } else { 0.08 },
                lithology: if elevation > 32.0 {
                    LithologyId::CoastalCliff
                } else {
                    LithologyId::Limestone
                },
                fault_offset: 0.0,
                strata_phase: 0.25,
                slope_2m: slope_rad,
                slope_6m: slope_rad,
                wetness: if elevation < 3.0 { 0.85 } else { 0.35 },
                boundary_mode: BoundaryMode::WalkableBank,
            }
        }
    }

    struct ExclusionMaskTestQuery {
        macro_field: SlopedCoastalMacro,
        cobble_aabb: [f64; 4],
    }

    impl ExclusionMaskTestQuery {
        fn hit_at(&self, x: f64, z: f64) -> SurfaceHit {
            let s = self.macro_field.sample_macro(x, z);
            let y_q = meters_to_q(s.elevation).unwrap_or(Q::ZERO);
            let on_cobble = x >= self.cobble_aabb[0]
                && x <= self.cobble_aabb[2]
                && z >= self.cobble_aabb[1]
                && z <= self.cobble_aabb[3];
            SurfaceHit {
                y_q,
                span_index: 0,
                material: if on_cobble {
                    ReliefMaterialId::COBBLE
                } else {
                    ReliefMaterialId::FOREST_DUFF
                },
                owner_id: 1,
                flags: if on_cobble {
                    SpanFlags::WALKABLE | SpanFlags::STREET_DECK
                } else {
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN
                },
                clearance_above_q: Q::MAX,
                normal_approx: [0.0, 1.0, 0.0],
            }
        }
    }

    impl SurfaceQuery for ExclusionMaskTestQuery {
        fn support_below(
            &self,
            x: f64,
            y: f64,
            z: f64,
            max_drop_m: f64,
            required_clearance_m: f64,
        ) -> Option<SurfaceHit> {
            if max_drop_m < 0.0 || required_clearance_m < 0.0 {
                return None;
            }
            let hit = self.hit_at(x, z);
            if hit.y_m() > y + 1e-6 || (y - hit.y_m()) > max_drop_m + 1e-6 {
                return None;
            }
            Some(hit)
        }

        fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
            Some(self.hit_at(x, z))
        }

        fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
            let hit = self.hit_at(x, z);
            vec![
                SolidSpan::new(
                    Q(hit.y_q.0 - 16_000),
                    hit.y_q,
                    hit.material,
                    hit.owner_id,
                    hit.flags,
                )
                .expect("valid test span"),
            ]
        }

        fn is_protected(&self, _x: f64, _y: f64, _z: f64) -> bool {
            false
        }
    }

    #[test]
    fn canopy_patch_and_5_band_continuity_hold_across_all_distance_bands() {
        let comp = CompositionSpec::from_json_str(TEST_V06_COMPOSITION_JSON).unwrap();
        let metrics = HabitatAssetMetricsCatalog::embedded_v06()
            .merged_with_composition(&comp)
            .unwrap();
        let zone = &comp.habitat_communities[0];

        let mf = SlopedCoastalMacro {
            base_y: 18.0,
            slope_z: 0.10,
        };
        let query = ExclusionMaskTestQuery {
            macro_field: mf,
            cobble_aabb: [999.0, 999.0, 1000.0, 1000.0],
        };
        let world = CommunityWorldContext::new(&query, &mf);
        let res_a = generate_community_v07(zone, &metrics, &world, 20261222).unwrap();
        let res_b = generate_community_v07(zone, &metrics, &world, 20261222).unwrap();
        assert_eq!(res_a, res_b, "generate_community_v07 must be 100% deterministic");

        // Validate CanopyPatch fields and reverse species lookup.
        res_a.canopy_patch.validate().unwrap();
        assert_eq!(
            res_a.canopy_patch.dominant_species,
            metrics.species_code(&zone.dominant_species)
        );
        let resolved_sp = metrics
            .species_by_code(res_a.canopy_patch.dominant_species)
            .expect("reverse lookup dominant_species code");
        assert_eq!(resolved_sp.asset_id, zone.dominant_species);
        assert!(res_a.canopy_patch.canopy_height_m > 3.0);
        assert!((0.0..=1.0).contains(&res_a.canopy_patch.density));
        assert!((0.0..=1.0).contains(&res_a.canopy_patch.age_variance));

        // Validate all 5 Astra §8.2 bands preserve identical patch species, bounds & height.
        let report = res_a.continuity.validate().unwrap();
        assert!(report.valid);
        assert_eq!(report.band_count, 5);
        assert!(report.patch_species_consistent);
        assert!(report.patch_bounds_consistent);
        assert!(report.patch_height_consistent);
        assert!(report.near_band_forbids_crown_proxy);
        assert!(report.max_adjacent_crown_width_delta <= V07_MAX_ADJACENT_CROWN_WIDTH_DELTA);
        assert!(report.max_adjacent_color_delta <= V07_MAX_ADJACENT_COLOR_DELTA);

        let sample_distances = [
            (10.0_f32, CanopyDistanceBand::NearFullGlb, false),
            (35.0_f32, CanopyDistanceBand::NearFullGlb, false),
            (75.0_f32, CanopyDistanceBand::MidMultiMesh, false),
            (250.0_f32, CanopyDistanceBand::ClusterTreeline, true),
            (900.0_f32, CanopyDistanceBand::ForestBelt, true),
            (1850.0_f32, CanopyDistanceBand::HorizonShading, true),
        ];
        for (dist_m, expected_band, expected_proxy) in sample_distances {
            let b = res_a.continuity.band_for_distance(dist_m);
            assert_eq!(b.band, expected_band);
            assert_eq!(b.allow_crown_proxy, expected_proxy);
            assert_eq!(b.patch.bounds, res_a.canopy_patch.bounds);
            assert_eq!(b.patch.dominant_species, res_a.canopy_patch.dominant_species);
            assert!((b.patch.canopy_height_m - res_a.canopy_patch.canopy_height_m).abs() < 1e-4);
        }

        // All 6 ecological strata must be populated and carry valid WP-070-H packed channels.
        for &st in &EcologicalStratum::ALL {
            let cnt = res_a.stratum_counts.get(&st).copied().unwrap_or(0);
            assert!(cnt > 0, "stratum {:?} must be populated (got 0)", st);
        }
        for inst in &res_a.strata_instances {
            assert!(
                inst.surface_channels.weight_sum_error() < SURFACE_WEIGHT_SUM_TOLERANCE,
                "stratum instance surface channel weights must sum to 1.0 within 1e-5"
            );
        }
    }

    #[test]
    fn real_exclusion_masks_block_roads_cobble_retaining_walls_and_water_across_all_strata() {
        let metrics = HabitatAssetMetricsCatalog::embedded_v06();
        let zone = HabitatCommunitySpec {
            id: "hab_v07_exclusion_stress".to_string(),
            polygon_xz: vec![
                [-80.0, -490.0],
                [20.0, -490.0],
                [20.0, -390.0],
                [-80.0, -390.0],
            ],
            biome: "coastal_bluff_pine".to_string(),
            season_id: "evergreen_montane".to_string(),
            dominant_species: "c10_alp_cliff_welcome_pine".to_string(),
            dominant_share_01: 0.78,
            secondary_species: vec!["c10_alp_twin_trunk_black_pine".to_string()],
            understory_pool: vec!["c10_bir_hazelnut_broadleaf_shrub".to_string()],
            groundcover_pool: vec!["c10_bir_clover_wildflower_sward".to_string()],
            boulder_pool: vec!["c10_alp_red_moss_boulder_pile".to_string()],
            riparian_species: Vec::new(),
            canopy_coverage_target: 0.68,
            flower_cap_pct: 1.5,
            is_garden: false,
            layer_densities: Default::default(),
            aabb_exclusions_xz: Vec::new(),
            exclude_protected_volume_ids: Vec::new(),
            exclude_corridor_ids: Vec::new(),
            max_canopy_elevation_y_m: None,
        };

        let mf = SlopedCoastalMacro {
            base_y: 8.0,
            slope_z: 0.14,
        };
        let cobble_aabb = [-65.0, -470.0, -45.0, -450.0];
        let query = ExclusionMaskTestQuery {
            macro_field: mf,
            cobble_aabb,
        };

        let paved_road = PavedRoadMask {
            id: "cobble_avenue".to_string(),
            polyline_xz: vec![[-78.0, -440.0], [18.0, -440.0]],
            half_width_m: 4.0,
            curb_margin_m: 0.5,
            elevation_band_m: [8.0, 24.0],
            is_bridge: false,
        };
        let retaining_wall = RetainingWallFootingMask {
            id: "terrace_retaining_wall".to_string(),
            polyline_xz: vec![[-75.0, -462.0], [15.0, -462.0]],
            footing_half_width_m: 1.75,
            base_y_m: 6.0,
            top_y_m: 28.0,
        };
        let harbor_water = WaterBodyMask {
            id: "harbor_inlet".to_string(),
            polygon_xz: vec![
                [-35.0, -420.0],
                [15.0, -420.0],
                [15.0, -392.0],
                [-35.0, -392.0],
            ],
            shoreline_polyline_xz: Vec::new(),
            water_datum_y_m: 9.0,
            shore_buffer_m: 0.6,
        };

        let mut mask = HabitatExclusionMask::default();
        mask.paved_roads.push(paved_road.clone());
        mask.retaining_walls.push(retaining_wall.clone());
        mask.water_bodies.push(harbor_water.clone());
        mask.water_datum_y_m = Some(6.0);

        // Direct GroundCover paving mask unit check.
        let cobble_gc = GroundCover {
            substrate: LithologyId::Limestone.as_u8(),
            paving: 0.85,
            ..Default::default()
        };
        assert_eq!(
            mask.evaluate_point(0.0, -450.0, 15.0, 14.9, 15.5, 0.4, None, Some(&cobble_gc), None),
            ExclusionVerdict::Excluded(ExclusionReason::CobblePaving)
        );
        assert_eq!(
            mask.evaluate_point(
                0.0,
                -450.0,
                15.0,
                14.9,
                15.5,
                0.4,
                Some(SurfaceClass::WaterSurface),
                None,
                None
            ),
            ExclusionVerdict::Excluded(ExclusionReason::WaterBody)
        );
        assert_eq!(
            mask.evaluate_point(
                0.0,
                -450.0,
                15.0,
                14.9,
                15.5,
                0.4,
                Some(SurfaceClass::RetainingMasonry),
                None,
                None
            ),
            ExclusionVerdict::Excluded(ExclusionReason::RetainingWallFooting)
        );

        let world = CommunityWorldContext::new(&query, &mf).with_exclusion_mask(mask);
        let res = generate_community_v07(&zone, metrics, &world, 20261222).unwrap();
        assert!(!res.strata_instances.is_empty());
        assert!(res.base.metrics.rejected_paved_road > 0);
        assert!(res.base.metrics.rejected_retaining_wall > 0);
        assert!(res.base.metrics.rejected_water_body > 0);

        for inst in &res.strata_instances {
            let x = inst.position_q[0].to_meters();
            let y = inst.position_q[1].to_meters();
            let z = inst.position_q[2].to_meters();

            // 0 placements on cobble surface AABB
            assert!(
                !(x >= cobble_aabb[0]
                    && x <= cobble_aabb[2]
                    && z >= cobble_aabb[1]
                    && z <= cobble_aabb[3]),
                "stratum {:?} '{}' clipped cobblestone surface at ({x:.2}, {z:.2})",
                inst.stratum,
                inst.entry_id
            );

            // 0 placements on paved road corridor
            let d_road =
                point_to_segment_distance_2d([x, z], paved_road.polyline_xz[0], paved_road.polyline_xz[1]);
            assert!(
                d_road >= paved_road.half_width_m + paved_road.curb_margin_m - 1e-4,
                "stratum {:?} '{}' clipped paved road (d={d_road:.3})",
                inst.stratum,
                inst.entry_id
            );

            // 0 placements on retaining wall footing
            let d_wall = point_to_segment_distance_2d(
                [x, z],
                retaining_wall.polyline_xz[0],
                retaining_wall.polyline_xz[1],
            );
            assert!(
                d_wall >= retaining_wall.footing_half_width_m - 1e-4,
                "stratum {:?} '{}' clipped retaining wall footing (d={d_wall:.3})",
                inst.stratum,
                inst.entry_id
            );

            // 0 placements inside harbor water polygon or below water datum
            assert!(
                !point_in_polygon_xz(x, z, &harbor_water.polygon_xz)
                    && point_to_polygon_distance_xz(x, z, &harbor_water.polygon_xz)
                        >= harbor_water.shore_buffer_m - 1e-4,
                "stratum {:?} '{}' clipped harbor water body at ({x:.2}, {z:.2})",
                inst.stratum,
                inst.entry_id
            );
            assert!(
                y > 6.0,
                "stratum {:?} '{}' placed at/below water datum y={y:.2}",
                inst.stratum,
                inst.entry_id
            );
        }
    }

    #[test]
    fn canopy_continuity_validator_rejects_near_proxy_and_excessive_width_jump() {
        let comp = CompositionSpec::from_json_str(TEST_V06_COMPOSITION_JSON).unwrap();
        let metrics = HabitatAssetMetricsCatalog::embedded_v06()
            .merged_with_composition(&comp)
            .unwrap();
        let mask = HabitatExclusionMask::from_composition(&comp);
        assert!(
            !mask.retaining_walls.is_empty(),
            "from_composition must compile arcade_walls into retaining_walls mask"
        );
        assert!(
            mask.water_datum_y_m.is_some() && !mask.paved_polygons_xz.is_empty(),
            "from_composition must compile waterfront datum and quay paved polygons"
        );

        let patch = CanopyPatch {
            bounds: BoundsXZ::from_meters(-456.0, -444.0, -368.0, -352.0).unwrap(),
            density: 0.72,
            canopy_height_m: 6.2,
            dominant_species: stable_species_code("c10_alp_cliff_welcome_pine"),
            age_variance: 0.34,
        };
        let profile = build_canopy_continuity_profile(
            "hab_negative_test",
            "c10_alp_cliff_welcome_pine",
            patch,
            &metrics,
        )
        .unwrap();
        assert!(profile.validate().is_ok());

        // 1. Tamper 0-35m near band to allow crown_proxy -> must be rejected!
        let mut bad_near_proxy = profile.clone();
        bad_near_proxy.bands[0].allow_crown_proxy = true;
        assert!(
            bad_near_proxy.validate().is_err(),
            "allowing crown_proxy in 0-35m near band must fail continuity validation"
        );

        // 2. Tamper adjacent band crown width by +20% (> 12% limit) -> must be rejected!
        let mut bad_width = profile.clone();
        bad_width.bands[2].effective_crown_width_m = bad_width.bands[1].effective_crown_width_m * 1.20;
        assert!(
            bad_width.validate().is_err(),
            "adjacent crown width jump of 20% (> 12%) must fail continuity validation"
        );

        // 3. Tamper dominant species in distant band -> must be rejected!
        let mut bad_species = profile.clone();
        bad_species.bands[3].patch.dominant_species = stable_species_code("c10_bir_mossy_old_beech_tree");
        assert!(
            bad_species.validate().is_err(),
            "species drift across distance bands must fail continuity validation"
        );
    }
}
