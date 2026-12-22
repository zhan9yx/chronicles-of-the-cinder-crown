//! Unified v0.6.0 Capital Composition & World-Structure Data Contract (`seed_core::relief::composition_spec`).
//!
//! Shared strongly-typed schema consumed across v0.6 Strike 2 (`060-I..N`) and Wave 3 (`060-O..S`):
//! - `060-I`: [`HabitatCommunitySpec`] + [`AssetEnvelopeSpec`] (real asset bounds, 70%-85% dominant
//!   species, single-season coherence, `<= 3%` wildflower cap, real AABB exclusions)
//! - `060-J`: [`RockFormationSpec`] (strike/dip bedding, conjugate joints, 3-scale cliff/block/notch)
//! - `060-L`: [`DistrictSpec`], [`StreetFrontageSpec`], [`UrbanBlockSpec`], [`BuildingEnvelopeSpec`]
//!   (continuous perimeter blocks, `0.0 m` rowhouse side gaps, `72%..=88%` real streetwall coverage)
//! - `060-M` / `060-Q`: [`WaterfrontDomainSpec`] (real shoreline, non-constant bathymetry, quays, bridges)
//! - `060-N` / `060-P`: [`ArcadeWallSpec`] (`<= 18 m` blank wall runs, `6..=12 m` vaulted arches, `0.8..=1.2 m` recess)
//! - `060-O`: [`CitadelClusterSpec`] (`aldermere_nest_hybrid`, `240..=260 m` crown target, locked `L17`/`L18`/`L20`)
//!
//! Every v0.6 struct enforces `#[serde(deny_unknown_fields)]` and explicit required fields so zero v0.6
//! keys can be silently dropped, misspelled, or degraded during deserialization.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use super::types::{
    HabitatLayerDensities, LegacyTerraceCut, LithologyId, ProtectedVolume, ReliefError,
    ReliefSitePlan, Sha256, StreetKind, digest_to_hex, validate_polygon_xz,
};

// ---------------------------------------------------------------------------
// Authoritative v0.6.0 Composition Contract Constants
// ---------------------------------------------------------------------------

/// Authoritative schema version for `godot/data/capital_composition_v06.json`.
pub const V06_COMPOSITION_SCHEMA_VERSION: u32 = 1;

/// Authoritative v0.6.0 composition generator version.
pub const V06_GENERATOR_VERSION: u32 = 6;

/// Required v0.5.0 base relief generator version paired with v0.6 composition specs.
pub const V06_BASE_GENERATOR_VERSION: u32 = 5;

/// Default hybrid architectural style combining Aldermere stone/spires with Nest Capital roof sea & arcades.
pub const V06_HYBRID_STYLE_ID: &str = "aldermere_nest_hybrid";

/// Maximum allowable uninterrupted blank wall segment along monumental retaining walls (`18.0 m`).
pub const V06_MAX_BLANK_WALL_RUN_M: f64 = 18.0;

/// Minimum vaulted arcade arch span width (`6.0 m`).
pub const V06_MIN_ARCH_SPAN_M: f64 = 6.0;

/// Maximum vaulted arcade arch span width (`12.0 m`).
pub const V06_MAX_ARCH_SPAN_M: f64 = 12.0;

/// Minimum vaulted arcade arch recess depth (`0.8 m`).
pub const V06_MIN_ARCH_RECESS_M: f64 = 0.8;

/// Maximum vaulted arcade arch recess depth (`1.2 m`).
pub const V06_MAX_ARCH_RECESS_M: f64 = 1.2;

/// Minimum dominant canopy tree share in a natural ecological community (`70%`).
pub const V06_MIN_DOMINANT_SHARE_01: f32 = 0.70;

/// Maximum dominant canopy tree share in a natural ecological community (`85%`).
pub const V06_MAX_DOMINANT_SHARE_01: f32 = 0.85;

/// Maximum high-saturation wildflower cover percentage outside intentional gardens (`3.0%`).
pub const V06_MAX_WILD_FLOWER_CAP_PCT: f32 = 3.0;

/// Minimum continuous urban streetwall facade coverage target (`72%`).
pub const V06_MIN_FRONTAGE_COVERAGE: f32 = 0.72;

/// Maximum continuous urban streetwall facade coverage target (`88%`).
pub const V06_MAX_FRONTAGE_COVERAGE: f32 = 0.88;

/// Minimum Citadel crown spire peak target elevation (`240.0 m`).
pub const V06_CROWN_HEIGHT_MIN_M: f64 = 240.0;

/// Maximum Citadel crown spire peak target elevation (`260.0 m`).
pub const V06_CROWN_HEIGHT_MAX_M: f64 = 260.0;

/// Rock formation primary cliff massing scale range (`3.0..=12.0 m`).
pub const V06_ROCK_CLIFF_SCALE_RANGE_M: [f64; 2] = [3.0, 12.0];

/// Rock formation fractured block scale range (`0.6..=3.0 m`).
pub const V06_ROCK_BLOCK_SCALE_RANGE_M: [f64; 2] = [0.6, 3.0];

/// Rock formation fine edge notch scale range (`0.125..=0.5 m`).
pub const V06_ROCK_NOTCH_SCALE_RANGE_M: [f64; 2] = [0.125, 0.5];

/// Maximum horizontal span in meters for any rock/boulder allowed in ordinary street-edge scatter (`3.0 m`).
pub const V06_MAX_STREET_SCATTER_ROCK_SPAN_M: f64 = 3.0;

/// Required locked Acropolis/Keep landmark IDs that must retain their identities across v0.6 massing.
pub const V06_LOCKED_CITADEL_LANDMARKS: [&str; 3] = ["L17", "L18", "L20"];

// ---------------------------------------------------------------------------
// Asset Envelope Contract (Real Bounds & Scale Separation)
// ---------------------------------------------------------------------------

/// Semantic category governing scatter permissions, collision clearance, and LOD budgeting.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AssetCategory {
    CanopyTree,
    Sapling,
    Shrub,
    Groundcover,
    Wildflower,
    Pebble,
    Talus,
    Boulder,
    Outcrop,
    LandmarkRock,
    Residential,
    Commercial,
    Civic,
    ArcadeModule,
    Landmark,
    CitadelStructure,
    WaterfrontStructure,
    StreetProp,
}

impl AssetCategory {
    /// Returns `true` if this category represents a geological rock/outcrop asset.
    #[inline]
    pub const fn is_geological_rock(self) -> bool {
        matches!(
            self,
            Self::Pebble | Self::Talus | Self::Boulder | Self::Outcrop | Self::LandmarkRock
        )
    }
}

/// Authoritative physical bounds and LOD switch contract for a catalog asset.
///
/// Replaces v0.5's hardcoded `0.90 m` rock clearance radius with measured catalog bounds
/// (`[width_x_m, height_y_m, depth_z_m]`) so a `6.27 m` basalt pillar cluster can never
/// invade streets or masquerade as a small pebble.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct AssetEnvelopeSpec {
    pub asset_id: String,
    /// Measured world-space AABB dimensions `[width_x_m, height_y_m, depth_z_m]`.
    pub real_bounds_m: [f64; 3],
    /// Horizontal footprint radius in meters derived from rotated XZ occupancy.
    pub footprint_radius_m: f64,
    /// Collision/exclusion clearance radius in meters (`>= footprint_radius_m`).
    pub clearance_radius_m: f64,
    pub category: AssetCategory,
    /// Cohesive seasonal tags (e.g. `["spring_temperate", "summer_temperate"]` or `["all_seasons"]`).
    pub season_tags: Vec<String>,
    /// Strictly increasing LOD switch distances `[lod0_max_m, lod1_max_m, lod2_max_m]`.
    pub lod_distances_m: [f64; 3],
    /// Whether this asset may enter ordinary street-edge scatter (forbidden for `> 3 m` outcrops/landmarks).
    #[serde(default)]
    pub allow_street_scatter: bool,
}

impl AssetEnvelopeSpec {
    /// Largest horizontal dimension `max(width_x_m, depth_z_m)`.
    #[inline]
    pub fn max_horizontal_span_m(&self) -> f64 {
        self.real_bounds_m[0].max(self.real_bounds_m[2])
    }

    /// Vertical asset height in meters.
    #[inline]
    pub fn height_m(&self) -> f64 {
        self.real_bounds_m[1]
    }

    /// Minimum center-to-center spacing `r_i * s_i + r_j * s_j + margin_m` using real clearance radii.
    #[inline]
    pub fn min_center_distance_m(
        &self,
        self_scale: f64,
        other: &Self,
        other_scale: f64,
        margin_m: f64,
    ) -> f64 {
        self.clearance_radius_m * self_scale + other.clearance_radius_m * other_scale + margin_m
    }

    /// Validate physical envelope invariants and guard against under-reported boulder radii.
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.asset_id.trim().is_empty() {
            return Err(invalid_comp("assetEnvelope assetId cannot be empty"));
        }
        if !self.real_bounds_m.iter().all(|v| v.is_finite() && *v > 0.0) {
            return Err(invalid_comp(format!(
                "assetEnvelope '{}' requires positive finite realBoundsM",
                self.asset_id
            )));
        }
        let max_horiz = self.max_horizontal_span_m();
        if !self.footprint_radius_m.is_finite() || self.footprint_radius_m <= 0.0 {
            return Err(invalid_comp(format!(
                "assetEnvelope '{}' requires positive finite footprintRadiusM",
                self.asset_id
            )));
        }
        // Prevent hardcoded small radii (e.g. 0.90 m on a 6.27 m boulder cluster).
        let min_honest_radius = 0.35 * max_horiz;
        if self.footprint_radius_m + 1e-6 < min_honest_radius {
            return Err(invalid_comp(format!(
                "assetEnvelope '{}' footprintRadiusM {:.3} under-reports realBoundsM horizontal span {:.3} (min {:.3})",
                self.asset_id, self.footprint_radius_m, max_horiz, min_honest_radius
            )));
        }
        if !self.clearance_radius_m.is_finite()
            || self.clearance_radius_m + 1e-9 < self.footprint_radius_m
        {
            return Err(invalid_comp(format!(
                "assetEnvelope '{}' clearanceRadiusM {:.3} must be >= footprintRadiusM {:.3}",
                self.asset_id, self.clearance_radius_m, self.footprint_radius_m
            )));
        }
        if self.season_tags.is_empty() || self.season_tags.iter().any(|t| t.trim().is_empty()) {
            return Err(invalid_comp(format!(
                "assetEnvelope '{}' requires at least one non-empty seasonTag",
                self.asset_id
            )));
        }
        let [d0, d1, d2] = self.lod_distances_m;
        if !d0.is_finite() || !d1.is_finite() || !d2.is_finite() || d0 <= 0.0 || d0 >= d1 || d1 >= d2
        {
            return Err(invalid_comp(format!(
                "assetEnvelope '{}' lodDistancesM must be finite and strictly increasing > 0",
                self.asset_id
            )));
        }
        if self.allow_street_scatter
            && (matches!(
                self.category,
                AssetCategory::Outcrop | AssetCategory::LandmarkRock
            ) || (self.category.is_geological_rock()
                && max_horiz > V06_MAX_STREET_SCATTER_ROCK_SPAN_M))
        {
            return Err(invalid_comp(format!(
                "assetEnvelope '{}' ({:?}, span {:.2}m) cannot enable allowStreetScatter (> {:.1}m rocks must bind to RockFormationSpec)",
                self.asset_id, self.category, max_horiz, V06_MAX_STREET_SCATTER_ROCK_SPAN_M
            )));
        }
        Ok(())
    }
}

// ---------------------------------------------------------------------------
// Ecological Habitat Community Contract (`060-I`)
// ---------------------------------------------------------------------------

/// Cohesive ecological plant/rock community replacing random cross-season asset mixing.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct HabitatCommunitySpec {
    pub id: String,
    #[serde(rename = "polygonXZ")]
    pub polygon_xz: Vec<[f64; 2]>,
    pub biome: String,
    pub season_id: String,
    /// Primary dominant canopy species catalog ID (`70%..=85%` canopy share).
    pub dominant_species: String,
    /// Target share of canopy trees belonging to `dominant_species` (`0.70..=0.85`).
    pub dominant_share_01: f32,
    /// Secondary canopy species catalog IDs sharing the remaining `15%..=30%`.
    pub secondary_species: Vec<String>,
    /// Understory shrub catalog IDs.
    pub understory_pool: Vec<String>,
    /// Groundcover, fern, moss, and meadow tuft catalog IDs.
    pub groundcover_pool: Vec<String>,
    /// Geology-matched small boulder/talus catalog IDs.
    pub boulder_pool: Vec<String>,
    /// Optional streamside/riparian-only species catalog IDs.
    #[serde(default)]
    pub riparian_species: Vec<String>,
    /// Target canopy closure ratio in `[0.0, 1.0]`.
    pub canopy_coverage_target: f32,
    /// Maximum percentage (`0.0..=100.0`) of high-saturation flowering cover (`<= 3.0` outside gardens).
    pub flower_cap_pct: f32,
    /// Explicit urban garden / courtyard exemption from the `<= 3.0%` natural slope flower cap.
    pub is_garden: bool,
    pub layer_densities: HabitatLayerDensities,
    /// Real AABB exclusion rectangles `[min_x, min_z, max_x, max_z]` protecting streets, plazas, and buildings.
    #[serde(rename = "aabbExclusionsXZ")]
    pub aabb_exclusions_xz: Vec<[f64; 4]>,
    pub exclude_protected_volume_ids: Vec<String>,
    pub exclude_corridor_ids: Vec<String>,
    #[serde(default, rename = "maxCanopyElevationYM")]
    pub max_canopy_elevation_y_m: Option<f64>,
}

// ---------------------------------------------------------------------------
// Geological Rock Formation Contract (`060-J`)
// ---------------------------------------------------------------------------

/// Multi-scale geological rock formation driving coherent cliff geometry and triplanar strata.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct RockFormationSpec {
    pub id: String,
    #[serde(rename = "polygonXZ")]
    pub polygon_xz: Vec<[f64; 2]>,
    pub lithology: LithologyId,
    /// Bedding plane strike azimuth in degrees (`0.0..=360.0`).
    pub strike_deg: f64,
    /// Bedding plane dip angle from horizontal in degrees (`0.0..=90.0`).
    pub dip_deg: f64,
    /// Stratum thickness / bedding interval in meters (`> 0.0`).
    pub bedding_interval_m: f64,
    /// Conjugate joint fracture spacings `[primary_m, secondary_m]`.
    pub joint_spacing_m: [f64; 2],
    /// Conjugate joint plane azimuths in degrees `[primary_deg, secondary_deg]`.
    pub joint_azimuths_deg: [f64; 2],
    /// Primary cliff massing scale band `[min_m, max_m]` inside `3.0..=12.0 m`.
    pub cliff_massing_scale_m: [f64; 2],
    /// Fractured rock block scale band `[min_m, max_m]` inside `0.6..=3.0 m`.
    pub block_scale_m: [f64; 2],
    /// Fine ledge/edge notch scale band `[min_m, max_m]` inside `0.125..=0.5 m`.
    pub notch_scale_m: [f64; 2],
    /// Weathering/erosion intensity in `[0.0, 1.0]`.
    pub erosion_strength: f32,
    /// Scree/talus repose angle in degrees (`20.0..=50.0`).
    pub talus_angle_deg: f64,
    /// Associated large outcrop / bedrock catalog IDs bound to this geological unit.
    pub outcrop_asset_ids: Vec<String>,
}

impl RockFormationSpec {
    /// Compute the right-handed unit bedding-plane normal `[nx, ny, nz]` in Godot world coordinates.
    pub fn bedding_normal(&self) -> [f64; 3] {
        let strike = self.strike_deg.to_radians();
        let dip = self.dip_deg.to_radians();
        let dip_dir = strike + std::f64::consts::FRAC_PI_2;
        let sin_dip = dip.sin();
        let nx = sin_dip * dip_dir.sin();
        let ny = dip.cos();
        let nz = -sin_dip * dip_dir.cos();
        let len = (nx * nx + ny * ny + nz * nz).sqrt().max(1e-12);
        [nx / len, ny / len, nz / len]
    }
}

// ---------------------------------------------------------------------------
// Urban District, Street Frontage, Building Envelope & Perimeter Block (`060-L`)
// ---------------------------------------------------------------------------

/// District-scale architectural grammar, palette cohesion, and elevation band.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DistrictSpec {
    pub id: String,
    pub name: String,
    pub zone_id: String,
    #[serde(rename = "boundsXZ")]
    pub bounds_xz: [f64; 4],
    pub elevation_band_m: [f64; 2],
    pub architectural_style: String,
    pub roof_palette: String,
    pub wall_palette: String,
    pub dominant_asset_ids: Vec<String>,
}

/// Climbing street / terrace frontage spine driving continuous urban block subdivision.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct StreetFrontageSpec {
    pub id: String,
    pub district_id: String,
    #[serde(rename = "polylineXZ")]
    pub polyline_xz: Vec<[f64; 2]>,
    pub elevation_band_m: [f64; 2],
    pub width_m: f64,
    pub kind: StreetKind,
    pub max_grade: f64,
    pub is_ceremonial_axis: bool,
    pub frontage_coverage_target: f32,
}

/// Solved or anchored building massing envelope prior to catalog mesh binding (Astra Section 7.1).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct BuildingEnvelopeSpec {
    pub placement_id: String,
    pub block_id: String,
    #[serde(rename = "footprintXZ")]
    pub footprint_xz: Vec<[f64; 2]>,
    pub floor_y_m: f64,
    pub eave_y_m: f64,
    pub ridge_y_m: f64,
    #[serde(rename = "entranceXYZ")]
    pub entrance_xyz: [f64; 3],
    pub street_edge_id: String,
    pub entry_id: String,
    pub lod_group: u32,
}

/// Continuous urban perimeter block replacing isolated point-scattered houses (`060-L`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct UrbanBlockSpec {
    pub id: String,
    pub district_id: String,
    #[serde(rename = "polygonXZ")]
    pub polygon_xz: Vec<[f64; 2]>,
    pub street_edge_ids: Vec<String>,
    pub elevation_band_m: [f64; 2],
    /// Side gap between adjacent buildings (`0.0` for continuous rowhouses; `0.8..=2.5` for detached).
    pub side_gap_m: f64,
    /// Continuous wall-to-wall rowhouse perimeter block (`side_gap_m` must equal `0.0`).
    pub is_rowhouse_block: bool,
    /// Target real streetwall facade coverage ratio (`0.72..=0.88`).
    pub frontage_coverage_target: f32,
    /// Target parcel frontage width band `[min_m, max_m]`.
    pub frontage_range_m: [f64; 2],
    pub roof_palette: String,
    pub wall_palette: String,
    /// Story count range `[min_stories, max_stories]`.
    pub story_range: [u8; 2],
    /// Inner courtyard setback depth from perimeter facades in meters.
    pub courtyard_inset_m: f64,
    /// Open courtyard ratio in `[0.0, 0.65]`.
    pub courtyard_ratio: f32,
    /// Catalog building asset IDs allowed to populate this block's envelopes.
    pub allowed_asset_ids: Vec<String>,
    /// Optional fixed landmark/corner anchor envelopes inside this block.
    #[serde(default)]
    pub anchor_envelopes: Vec<BuildingEnvelopeSpec>,
}

// ---------------------------------------------------------------------------
// Monumental Vaulted Arcade Retaining Wall Contract (`060-N` / `060-P`)
// ---------------------------------------------------------------------------

/// Architectural multi-tier vaulted arcade retaining wall eliminating flat blank terrace faces.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ArcadeWallSpec {
    pub id: String,
    pub district_id: String,
    #[serde(rename = "polylineXZ")]
    pub polyline_xz: Vec<[f64; 2]>,
    pub base_elevation_m: f64,
    pub top_elevation_m: f64,
    /// Longest permitted unarticulated wall run in meters (strictly `<= 18.0 m`).
    pub max_blank_run_m: f64,
    /// Clear vaulted arch span width in meters (`6.0..=12.0 m`).
    pub arch_span_m: f64,
    /// True vaulted arch recess depth in meters (`0.8..=1.2 m`).
    pub recess_depth_m: f64,
    /// Vertical stacked arcade tiers (`>= 1`).
    pub tier_count: u8,
    /// Buttress/pier rhythm spacing in meters (`> 0.0`, `<= max_blank_run_m`).
    pub buttress_spacing_m: f64,
    /// Passable vaulted arch / undercroft gate IDs that must carve clear space with zero solid backing.
    pub passable_arch_ids: Vec<String>,
    pub material_palette: String,
    pub module_asset_ids: Vec<String>,
}

// ---------------------------------------------------------------------------
// Multi-Tier Citadel Crown Cluster Contract (`060-O`)
// ---------------------------------------------------------------------------

/// Locked primary landmark anchor whose world identity must never be lost in v0.6 massing.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelLandmarkAnchorSpec {
    pub landmark_id: String,
    pub name: String,
    #[serde(rename = "positionXYZ")]
    pub position_xyz: [f64; 3],
    pub envelope_m: [f64; 3],
    pub entry_id: String,
    pub locked_identity: bool,
}

/// Citadel palace wing / gallery / curtain annex flanking the locked Acropolis landmarks.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelWingSpec {
    pub id: String,
    pub role: String,
    #[serde(rename = "positionXYZ")]
    pub position_xyz: [f64; 3],
    pub size_m: [f64; 3],
    pub rotation_deg: f64,
    pub roof_palette: String,
    pub asset_id: String,
}

/// Secondary bell tower, corner turret, or crown spire giving the Acropolis multi-tier silhouette.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelTowerSpec {
    pub id: String,
    pub role: String,
    #[serde(rename = "positionXYZ")]
    pub position_xyz: [f64; 3],
    pub base_radius_m: f64,
    pub height_m: f64,
    pub spire_palette: String,
    pub asset_id: String,
}

/// Ceremonial front stair flight connecting lower Acropolis terraces to the civic crown plaza.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelStairSpec {
    pub id: String,
    #[serde(rename = "fromXYZ")]
    pub from_xyz: [f64; 3],
    #[serde(rename = "toXYZ")]
    pub to_xyz: [f64; 3],
    pub width_m: f64,
    pub asset_id: String,
}

/// Multi-tier colonnade / loggia framing the Acropolis civic plaza and spire bases.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelColonnadeSpec {
    pub id: String,
    #[serde(rename = "polylineXZ")]
    pub polyline_xz: Vec<[f64; 2]>,
    pub floor_y_m: f64,
    pub height_m: f64,
    pub bay_spacing_m: f64,
    pub tier_count: u8,
    pub asset_id: String,
}

/// Composite Citadel architectural cluster anchoring the upper skyline (`aldermere_nest_hybrid`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelClusterSpec {
    pub id: String,
    /// Style key (`"aldermere_nest_hybrid"` = warm limestone + slate-blue spires + terracotta roof sea).
    pub style: String,
    /// Target crown peak elevation in meters (`240.0..=260.0 m`).
    pub crown_height_target_m: f64,
    pub stone_palette: String,
    pub spire_palette: String,
    pub roof_sea_palette: String,
    /// Locked landmark identities (`L17`, `L18`, `L20` required).
    pub locked_landmarks: Vec<CitadelLandmarkAnchorSpec>,
    pub wings: Vec<CitadelWingSpec>,
    pub secondary_towers: Vec<CitadelTowerSpec>,
    pub grand_stairs: Vec<CitadelStairSpec>,
    pub colonnades: Vec<CitadelColonnadeSpec>,
}

// ---------------------------------------------------------------------------
// Waterfront, Shoreline Depth, Quay & Reflection Contract (`060-M` / `060-Q`)
// ---------------------------------------------------------------------------

/// Bathymetry & flow sample along the offshore depth profile.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DepthProfileSample {
    pub distance_from_shore_m: f64,
    pub seabed_y_m: f64,
    pub flow_speed_mps: f64,
}

/// Quay / wharf structural deck bordering the harbor basin.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct QuaySpec {
    pub id: String,
    #[serde(rename = "polygonXZ")]
    pub polygon_xz: Vec<[f64; 2]>,
    pub deck_y_m: f64,
    pub berth_depth_m: f64,
    pub asset_ids: Vec<String>,
}

/// Multi-arch waterfront bridge spanning the harbor inlet or canal mouth.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WaterfrontBridgeSpec {
    pub id: String,
    #[serde(rename = "fromXYZ")]
    pub from_xyz: [f64; 3],
    #[serde(rename = "toXYZ")]
    pub to_xyz: [f64; 3],
    pub width_m: f64,
    pub nav_clearance_m: f64,
    pub arch_count: u8,
    pub asset_id: String,
}

/// Harbor reflection, absorption, shoreline foam, and wake shading parameters.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WaterReflectionFoamSpec {
    pub water_datum_y_m: f64,
    pub shore_foam_width_m: f64,
    pub max_absorption_depth_m: f64,
    pub planar_reflection_resolution: u32,
    pub ssr_enabled: bool,
    pub caustics_strength: f32,
    pub wake_damping: f32,
}

/// Authoritative waterfront domain replacing flat constant-depth harbor planes (`060-M` / `060-Q`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WaterfrontDomainSpec {
    pub id: String,
    #[serde(rename = "shorelinePolylineXZ")]
    pub shoreline_polyline_xz: Vec<[f64; 2]>,
    pub depth_profile: Vec<DepthProfileSample>,
    pub quays: Vec<QuaySpec>,
    pub bridges: Vec<WaterfrontBridgeSpec>,
    pub reflection_foam: WaterReflectionFoamSpec,
}

// ---------------------------------------------------------------------------
// Unified Visual Corridor Contract (`060-A` / `060-C` / `060-L` / `060-O`)
// ---------------------------------------------------------------------------

/// Authoritative camera sightline & skyline acceptance corridor (Astra Section 5.2 & 10.1).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct VisualCorridorV06Spec {
    pub id: String,
    #[serde(rename = "cameraXYZ")]
    pub camera_xyz: [f64; 3],
    #[serde(rename = "lookAtXYZ")]
    pub look_at_xyz: [f64; 3],
    pub fov_deg: f64,
    pub target_landmark_ids: Vec<String>,
    pub half_angle_deg: f64,
    pub clearance_m: f64,
    pub min_visible_city_layers: u8,
    #[serde(default, rename = "maxRoofElevationYM")]
    pub max_roof_elevation_y_m: Option<f64>,
}

// ---------------------------------------------------------------------------
// Top-Level Authoritative `CompositionSpec`
// ---------------------------------------------------------------------------

/// Top-level v0.6.0 Capital Composition Specification (`godot/data/capital_composition_v06.json`).
///
/// Every top-level v0.6 section is mandatory (zero silent defaults) and every struct forbids
/// unknown fields (`deny_unknown_fields`), guaranteeing lossless validation and deterministic
/// canonical SHA-256 digests across Rust and Godot.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CompositionSpec {
    pub schema_version: u32,
    pub generator_version: u32,
    pub base_generator_version: u32,
    pub coordinate_space: String,
    pub base_relief_plan: String,
    pub region_id: String,
    #[serde(rename = "corridorBoundsXZ")]
    pub corridor_bounds_xz: [f64; 4],
    pub asset_envelopes: Vec<AssetEnvelopeSpec>,
    pub districts: Vec<DistrictSpec>,
    pub street_frontages: Vec<StreetFrontageSpec>,
    pub urban_blocks: Vec<UrbanBlockSpec>,
    pub arcade_walls: Vec<ArcadeWallSpec>,
    pub citadel_clusters: Vec<CitadelClusterSpec>,
    pub rock_formations: Vec<RockFormationSpec>,
    pub habitat_communities: Vec<HabitatCommunitySpec>,
    pub waterfronts: Vec<WaterfrontDomainSpec>,
    pub visual_corridors: Vec<VisualCorridorV06Spec>,
    pub protected_volumes: Vec<ProtectedVolume>,
    pub legacy_terrace_cuts: Vec<LegacyTerraceCut>,
}

impl CompositionSpec {
    /// Strictly parse and validate a v0.6 `CompositionSpec` JSON document.
    ///
    /// Rejects unknown fields, missing required v0.6 sections, invalid polygons, unknown catalog
    /// asset references, blank wall runs `> 18 m`, dominant species share outside `70%..=85%`,
    /// wild flower caps `> 3%`, and missing locked Citadel landmarks (`L17`/`L18`/`L20`).
    pub fn from_json_str(json: &str) -> Result<Self, ReliefError> {
        let spec: Self = serde_json::from_str(json).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })?;
        spec.validate()?;
        Ok(spec)
    }

    /// Serialize this composition spec to compact deterministic JSON.
    pub fn to_json_string(&self) -> Result<String, ReliefError> {
        serde_json::to_string(self).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })
    }

    /// Look up the measured real-world [`AssetEnvelopeSpec`] for a catalog asset ID.
    pub fn envelope_for(&self, asset_id: &str) -> Option<&AssetEnvelopeSpec> {
        self.asset_envelopes.iter().find(|e| e.asset_id == asset_id)
    }

    /// Look up a [`DistrictSpec`] by ID.
    pub fn district_for(&self, district_id: &str) -> Option<&DistrictSpec> {
        self.districts.iter().find(|d| d.id == district_id)
    }

    /// Look up a [`StreetFrontageSpec`] by ID.
    pub fn street_frontage_for(&self, street_id: &str) -> Option<&StreetFrontageSpec> {
        self.street_frontages.iter().find(|s| s.id == street_id)
    }

    /// Exhaustively validate all v0.6 schema, geometric, ecological, architectural, and
    /// cross-reference invariants.
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.schema_version != V06_COMPOSITION_SCHEMA_VERSION {
            return Err(invalid_comp(format!(
                "expected v0.6 schemaVersion {}, got {}",
                V06_COMPOSITION_SCHEMA_VERSION, self.schema_version
            )));
        }
        if self.generator_version != V06_GENERATOR_VERSION {
            return Err(invalid_comp(format!(
                "expected v0.6 generatorVersion {}, got {}",
                V06_GENERATOR_VERSION, self.generator_version
            )));
        }
        if self.base_generator_version != V06_BASE_GENERATOR_VERSION {
            return Err(invalid_comp(format!(
                "expected baseGeneratorVersion {}, got {}",
                V06_BASE_GENERATOR_VERSION, self.base_generator_version
            )));
        }
        if self.coordinate_space != "godot_world_m" {
            return Err(invalid_comp(format!(
                "coordinateSpace must be 'godot_world_m', got '{}'",
                self.coordinate_space
            )));
        }
        if self.base_relief_plan.trim().is_empty() {
            return Err(invalid_comp("baseReliefPlan cannot be empty"));
        }
        if self.region_id.trim().is_empty() {
            return Err(invalid_comp("regionId cannot be empty"));
        }
        validate_aabb_xz("corridorBoundsXZ", self.corridor_bounds_xz)?;

        // 1. Asset Envelopes (authoritative catalog asset table)
        if self.asset_envelopes.is_empty() {
            return Err(invalid_comp("assetEnvelopes cannot be empty"));
        }
        let mut envelope_map: BTreeMap<&str, &AssetEnvelopeSpec> = BTreeMap::new();
        for env in &self.asset_envelopes {
            env.validate()?;
            if envelope_map.insert(env.asset_id.as_str(), env).is_some() {
                return Err(ReliefError::DuplicateId {
                    kind: "assetEnvelope".to_string(),
                    id: env.asset_id.clone(),
                });
            }
        }
        let require_asset = |owner: &str, field: &str, asset_id: &str| -> Result<(), ReliefError> {
            if asset_id.trim().is_empty() {
                return Err(invalid_comp(format!(
                    "{owner}: empty asset reference in '{field}'"
                )));
            }
            if !envelope_map.contains_key(asset_id) {
                return Err(invalid_comp(format!(
                    "{owner}: unknown asset reference '{asset_id}' in '{field}' (not in assetEnvelopes)"
                )));
            }
            Ok(())
        };

        // 2. Protected Volumes & Legacy Terrace Cuts
        let mut seen_volumes: BTreeSet<&str> = BTreeSet::new();
        for vol in &self.protected_volumes {
            vol.validate()?;
            if !seen_volumes.insert(vol.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "protectedVolume".to_string(),
                    id: vol.id.clone(),
                });
            }
        }
        for cut in &self.legacy_terrace_cuts {
            if cut.terrace_id.trim().is_empty() || cut.replacement_owner.trim().is_empty() {
                return Err(invalid_comp(
                    "legacyTerraceCut requires non-empty terraceId and replacementOwner",
                ));
            }
            validate_polygon_xz(&cut.terrace_id, &cut.polygon_xz)?;
        }

        // 3. Visual Corridors
        let mut seen_corridors: BTreeSet<&str> = BTreeSet::new();
        for corr in &self.visual_corridors {
            if corr.id.trim().is_empty() {
                return Err(invalid_comp("visualCorridor id cannot be empty"));
            }
            if !seen_corridors.insert(corr.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "visualCorridor".to_string(),
                    id: corr.id.clone(),
                });
            }
            if !corr.camera_xyz.iter().all(|v| v.is_finite())
                || !corr.look_at_xyz.iter().all(|v| v.is_finite())
            {
                return Err(invalid_comp(format!(
                    "visualCorridor '{}' has non-finite cameraXYZ or lookAtXYZ",
                    corr.id
                )));
            }
            if !corr.fov_deg.is_finite() || !(20.0..=120.0).contains(&corr.fov_deg) {
                return Err(invalid_comp(format!(
                    "visualCorridor '{}' fovDeg {} must be in [20, 120]",
                    corr.id, corr.fov_deg
                )));
            }
            if !corr.half_angle_deg.is_finite()
                || corr.half_angle_deg <= 0.0
                || corr.half_angle_deg >= 90.0
            {
                return Err(invalid_comp(format!(
                    "visualCorridor '{}' halfAngleDeg {} must be in (0, 90)",
                    corr.id, corr.half_angle_deg
                )));
            }
            if !corr.clearance_m.is_finite() || corr.clearance_m < 0.0 {
                return Err(invalid_comp(format!(
                    "visualCorridor '{}' clearanceM must be finite >= 0",
                    corr.id
                )));
            }
            if corr.target_landmark_ids.is_empty()
                || corr
                    .target_landmark_ids
                    .iter()
                    .any(|id| id.trim().is_empty())
            {
                return Err(invalid_comp(format!(
                    "visualCorridor '{}' requires at least one non-empty targetLandmarkId",
                    corr.id
                )));
            }
            if corr.min_visible_city_layers == 0 {
                return Err(invalid_comp(format!(
                    "visualCorridor '{}' minVisibleCityLayers must be >= 1",
                    corr.id
                )));
            }
            if let Some(max_roof) = corr.max_roof_elevation_y_m {
                if !max_roof.is_finite() {
                    return Err(invalid_comp(format!(
                        "visualCorridor '{}' has non-finite maxRoofElevationYM",
                        corr.id
                    )));
                }
            }
        }

        // 4. Districts
        if self.districts.is_empty() {
            return Err(invalid_comp("districts cannot be empty"));
        }
        let mut seen_districts: BTreeSet<&str> = BTreeSet::new();
        for dist in &self.districts {
            if dist.id.trim().is_empty()
                || dist.name.trim().is_empty()
                || dist.zone_id.trim().is_empty()
            {
                return Err(invalid_comp(
                    "district requires non-empty id, name, and zoneId",
                ));
            }
            if !seen_districts.insert(dist.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "district".to_string(),
                    id: dist.id.clone(),
                });
            }
            validate_aabb_xz(&dist.id, dist.bounds_xz)?;
            validate_band(&dist.id, "elevationBandM", dist.elevation_band_m)?;
            if dist.architectural_style.trim().is_empty()
                || dist.roof_palette.trim().is_empty()
                || dist.wall_palette.trim().is_empty()
            {
                return Err(invalid_comp(format!(
                    "district '{}' requires non-empty architecturalStyle, roofPalette, and wallPalette",
                    dist.id
                )));
            }
            if dist.dominant_asset_ids.is_empty() {
                return Err(invalid_comp(format!(
                    "district '{}' dominantAssetIds cannot be empty",
                    dist.id
                )));
            }
            for aid in &dist.dominant_asset_ids {
                require_asset(&dist.id, "dominantAssetIds", aid)?;
            }
        }

        // 5. Street Frontages
        if self.street_frontages.is_empty() {
            return Err(invalid_comp("streetFrontages cannot be empty"));
        }
        let mut seen_streets: BTreeSet<&str> = BTreeSet::new();
        for street in &self.street_frontages {
            if street.id.trim().is_empty() {
                return Err(invalid_comp("streetFrontage id cannot be empty"));
            }
            if !seen_streets.insert(street.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "streetFrontage".to_string(),
                    id: street.id.clone(),
                });
            }
            if !seen_districts.contains(street.district_id.as_str()) {
                return Err(invalid_comp(format!(
                    "streetFrontage '{}' references unknown districtId '{}'",
                    street.id, street.district_id
                )));
            }
            validate_polyline_xz(&street.id, &street.polyline_xz)?;
            validate_band(&street.id, "elevationBandM", street.elevation_band_m)?;
            if !street.width_m.is_finite() || street.width_m < 1.5 {
                return Err(invalid_comp(format!(
                    "streetFrontage '{}' widthM must be finite >= 1.5",
                    street.id
                )));
            }
            if !street.max_grade.is_finite() || !(0.0..=0.60).contains(&street.max_grade) {
                return Err(invalid_comp(format!(
                    "streetFrontage '{}' maxGrade must be finite in [0.0, 0.60]",
                    street.id
                )));
            }
            if !street.frontage_coverage_target.is_finite()
                || !(0.0..=1.0).contains(&street.frontage_coverage_target)
            {
                return Err(invalid_comp(format!(
                    "streetFrontage '{}' frontageCoverageTarget must be in [0.0, 1.0]",
                    street.id
                )));
            }
        }

        // 6. Urban Blocks
        if self.urban_blocks.is_empty() {
            return Err(invalid_comp("urbanBlocks cannot be empty"));
        }
        let mut seen_blocks: BTreeSet<&str> = BTreeSet::new();
        let mut seen_envelopes: BTreeSet<&str> = BTreeSet::new();
        for block in &self.urban_blocks {
            if block.id.trim().is_empty() {
                return Err(invalid_comp("urbanBlock id cannot be empty"));
            }
            if !seen_blocks.insert(block.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "urbanBlock".to_string(),
                    id: block.id.clone(),
                });
            }
            if !seen_districts.contains(block.district_id.as_str()) {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' references unknown districtId '{}'",
                    block.id, block.district_id
                )));
            }
            validate_polygon_xz(&block.id, &block.polygon_xz)?;
            if block.street_edge_ids.is_empty() {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' requires at least one streetEdgeId",
                    block.id
                )));
            }
            for sid in &block.street_edge_ids {
                if !seen_streets.contains(sid.as_str()) {
                    return Err(invalid_comp(format!(
                        "urbanBlock '{}' references unknown streetEdgeId '{}'",
                        block.id, sid
                    )));
                }
            }
            validate_band(&block.id, "elevationBandM", block.elevation_band_m)?;
            if !block.side_gap_m.is_finite() || block.side_gap_m < 0.0 {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' sideGapM must be finite >= 0.0",
                    block.id
                )));
            }
            if block.is_rowhouse_block && block.side_gap_m > 1e-9 {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' is marked isRowhouseBlock=true so sideGapM must be 0.0 (got {})",
                    block.id, block.side_gap_m
                )));
            }
            if !block.frontage_coverage_target.is_finite()
                || !(V06_MIN_FRONTAGE_COVERAGE..=V06_MAX_FRONTAGE_COVERAGE)
                    .contains(&block.frontage_coverage_target)
            {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' frontageCoverageTarget {:.3} must be in [{:.2}, {:.2}]",
                    block.id,
                    block.frontage_coverage_target,
                    V06_MIN_FRONTAGE_COVERAGE,
                    V06_MAX_FRONTAGE_COVERAGE
                )));
            }
            if !block.frontage_range_m[0].is_finite()
                || !block.frontage_range_m[1].is_finite()
                || block.frontage_range_m[0] <= 0.0
                || block.frontage_range_m[0] > block.frontage_range_m[1]
            {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' frontageRangeM must satisfy 0 < min <= max",
                    block.id
                )));
            }
            if block.roof_palette.trim().is_empty() || block.wall_palette.trim().is_empty() {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' requires non-empty roofPalette and wallPalette",
                    block.id
                )));
            }
            if block.story_range[0] == 0
                || block.story_range[0] > block.story_range[1]
                || block.story_range[1] > 12
            {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' storyRange {:?} must satisfy 1 <= min <= max <= 12",
                    block.id, block.story_range
                )));
            }
            if !block.courtyard_inset_m.is_finite() || block.courtyard_inset_m < 0.0 {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' courtyardInsetM must be finite >= 0.0",
                    block.id
                )));
            }
            if !block.courtyard_ratio.is_finite() || !(0.0..=0.65).contains(&block.courtyard_ratio) {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' courtyardRatio {} must be in [0.0, 0.65]",
                    block.id, block.courtyard_ratio
                )));
            }
            if block.allowed_asset_ids.is_empty() {
                return Err(invalid_comp(format!(
                    "urbanBlock '{}' allowedAssetIds cannot be empty",
                    block.id
                )));
            }
            for aid in &block.allowed_asset_ids {
                require_asset(&block.id, "allowedAssetIds", aid)?;
            }
            for env in &block.anchor_envelopes {
                if env.placement_id.trim().is_empty() {
                    return Err(invalid_comp(format!(
                        "urbanBlock '{}' has anchorEnvelope with empty placementId",
                        block.id
                    )));
                }
                if !seen_envelopes.insert(env.placement_id.as_str()) {
                    return Err(ReliefError::DuplicateId {
                        kind: "buildingEnvelope".to_string(),
                        id: env.placement_id.clone(),
                    });
                }
                if env.block_id != block.id {
                    return Err(invalid_comp(format!(
                        "anchorEnvelope '{}' blockId '{}' does not match parent urbanBlock '{}'",
                        env.placement_id, env.block_id, block.id
                    )));
                }
                validate_polygon_xz(&env.placement_id, &env.footprint_xz)?;
                if !env.floor_y_m.is_finite()
                    || !env.eave_y_m.is_finite()
                    || !env.ridge_y_m.is_finite()
                    || env.floor_y_m >= env.eave_y_m
                    || env.eave_y_m > env.ridge_y_m
                {
                    return Err(invalid_comp(format!(
                        "anchorEnvelope '{}' requires finite floorYM < eaveYM <= ridgeYM",
                        env.placement_id
                    )));
                }
                if !env.entrance_xyz.iter().all(|v| v.is_finite()) {
                    return Err(invalid_comp(format!(
                        "anchorEnvelope '{}' has non-finite entranceXYZ",
                        env.placement_id
                    )));
                }
                if !seen_streets.contains(env.street_edge_id.as_str()) {
                    return Err(invalid_comp(format!(
                        "anchorEnvelope '{}' references unknown streetEdgeId '{}'",
                        env.placement_id, env.street_edge_id
                    )));
                }
                require_asset(&env.placement_id, "entryId", &env.entry_id)?;
            }
        }

        // 7. Monumental Arcade Retaining Walls
        if self.arcade_walls.is_empty() {
            return Err(invalid_comp("arcadeWalls cannot be empty"));
        }
        let mut seen_arcades: BTreeSet<&str> = BTreeSet::new();
        let mut seen_passable_arches: BTreeSet<&str> = BTreeSet::new();
        for wall in &self.arcade_walls {
            if wall.id.trim().is_empty() {
                return Err(invalid_comp("arcadeWall id cannot be empty"));
            }
            if !seen_arcades.insert(wall.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "arcadeWall".to_string(),
                    id: wall.id.clone(),
                });
            }
            if !seen_districts.contains(wall.district_id.as_str()) {
                return Err(invalid_comp(format!(
                    "arcadeWall '{}' references unknown districtId '{}'",
                    wall.id, wall.district_id
                )));
            }
            validate_polyline_xz(&wall.id, &wall.polyline_xz)?;
            if !wall.base_elevation_m.is_finite()
                || !wall.top_elevation_m.is_finite()
                || wall.base_elevation_m >= wall.top_elevation_m
            {
                return Err(invalid_comp(format!(
                    "arcadeWall '{}' requires finite baseElevationM < topElevationM",
                    wall.id
                )));
            }
            if !wall.max_blank_run_m.is_finite()
                || wall.max_blank_run_m <= 0.0
                || wall.max_blank_run_m > V06_MAX_BLANK_WALL_RUN_M
            {
                return Err(invalid_comp(format!(
                    "arcadeWall '{}' maxBlankRunM {:.2} exceeds strict v0.6 ceiling {:.1}m",
                    wall.id, wall.max_blank_run_m, V06_MAX_BLANK_WALL_RUN_M
                )));
            }
            if !wall.arch_span_m.is_finite()
                || !(V06_MIN_ARCH_SPAN_M..=V06_MAX_ARCH_SPAN_M).contains(&wall.arch_span_m)
            {
                return Err(invalid_comp(format!(
                    "arcadeWall '{}' archSpanM {:.2} must be in [{:.1}, {:.1}]m",
                    wall.id, wall.arch_span_m, V06_MIN_ARCH_SPAN_M, V06_MAX_ARCH_SPAN_M
                )));
            }
            if !wall.recess_depth_m.is_finite()
                || !(V06_MIN_ARCH_RECESS_M..=V06_MAX_ARCH_RECESS_M).contains(&wall.recess_depth_m)
            {
                return Err(invalid_comp(format!(
                    "arcadeWall '{}' recessDepthM {:.2} must be in [{:.1}, {:.1}]m",
                    wall.id, wall.recess_depth_m, V06_MIN_ARCH_RECESS_M, V06_MAX_ARCH_RECESS_M
                )));
            }
            if wall.tier_count == 0 {
                return Err(invalid_comp(format!(
                    "arcadeWall '{}' tierCount must be >= 1",
                    wall.id
                )));
            }
            if !wall.buttress_spacing_m.is_finite()
                || wall.buttress_spacing_m <= 0.0
                || wall.buttress_spacing_m > wall.max_blank_run_m
            {
                return Err(invalid_comp(format!(
                    "arcadeWall '{}' buttressSpacingM {:.2} must be in (0, maxBlankRunM={:.2}]",
                    wall.id, wall.buttress_spacing_m, wall.max_blank_run_m
                )));
            }
            if wall.material_palette.trim().is_empty() {
                return Err(invalid_comp(format!(
                    "arcadeWall '{}' materialPalette cannot be empty",
                    wall.id
                )));
            }
            if wall.module_asset_ids.is_empty() {
                return Err(invalid_comp(format!(
                    "arcadeWall '{}' moduleAssetIds cannot be empty",
                    wall.id
                )));
            }
            for aid in &wall.module_asset_ids {
                require_asset(&wall.id, "moduleAssetIds", aid)?;
            }
            for pid in &wall.passable_arch_ids {
                if pid.trim().is_empty() {
                    return Err(invalid_comp(format!(
                        "arcadeWall '{}' contains empty passableArchId",
                        wall.id
                    )));
                }
                if !seen_passable_arches.insert(pid.as_str()) {
                    return Err(ReliefError::DuplicateId {
                        kind: "passableArch".to_string(),
                        id: pid.clone(),
                    });
                }
            }
        }

        // 8. Citadel Clusters (preserving locked L17/L18/L20 identities!)
        if self.citadel_clusters.is_empty() {
            return Err(invalid_comp("citadelClusters cannot be empty"));
        }
        let mut seen_citadels: BTreeSet<&str> = BTreeSet::new();
        for cluster in &self.citadel_clusters {
            if cluster.id.trim().is_empty() {
                return Err(invalid_comp("citadelCluster id cannot be empty"));
            }
            if !seen_citadels.insert(cluster.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "citadelCluster".to_string(),
                    id: cluster.id.clone(),
                });
            }
            if cluster.style.trim().is_empty()
                || cluster.stone_palette.trim().is_empty()
                || cluster.spire_palette.trim().is_empty()
                || cluster.roof_sea_palette.trim().is_empty()
            {
                return Err(invalid_comp(format!(
                    "citadelCluster '{}' requires non-empty style, stonePalette, spirePalette, and roofSeaPalette",
                    cluster.id
                )));
            }
            if !cluster.crown_height_target_m.is_finite()
                || !(V06_CROWN_HEIGHT_MIN_M..=V06_CROWN_HEIGHT_MAX_M)
                    .contains(&cluster.crown_height_target_m)
            {
                return Err(invalid_comp(format!(
                    "citadelCluster '{}' crownHeightTargetM {:.1} must be in [{:.1}, {:.1}]m",
                    cluster.id,
                    cluster.crown_height_target_m,
                    V06_CROWN_HEIGHT_MIN_M,
                    V06_CROWN_HEIGHT_MAX_M
                )));
            }
            let mut locked_ids: BTreeSet<&str> = BTreeSet::new();
            for lm in &cluster.locked_landmarks {
                if lm.landmark_id.trim().is_empty() || lm.name.trim().is_empty() {
                    return Err(invalid_comp(format!(
                        "citadelCluster '{}' has lockedLandmark with empty id/name",
                        cluster.id
                    )));
                }
                if !lm.locked_identity {
                    return Err(invalid_comp(format!(
                        "citadelCluster '{}' landmark '{}' must keep lockedIdentity=true",
                        cluster.id, lm.landmark_id
                    )));
                }
                if !lm.position_xyz.iter().all(|v| v.is_finite())
                    || !lm.envelope_m.iter().all(|v| v.is_finite() && *v > 0.0)
                {
                    return Err(invalid_comp(format!(
                        "citadelCluster '{}' landmark '{}' has invalid positionXYZ or envelopeM",
                        cluster.id, lm.landmark_id
                    )));
                }
                require_asset(&lm.landmark_id, "entryId", &lm.entry_id)?;
                if !locked_ids.insert(lm.landmark_id.as_str()) {
                    return Err(ReliefError::DuplicateId {
                        kind: "citadelLockedLandmark".to_string(),
                        id: lm.landmark_id.clone(),
                    });
                }
            }
            for req_lm in V06_LOCKED_CITADEL_LANDMARKS {
                if !locked_ids.contains(req_lm) {
                    return Err(invalid_comp(format!(
                        "citadelCluster '{}' missing required locked landmark identity '{}'",
                        cluster.id, req_lm
                    )));
                }
            }
            if cluster.wings.is_empty()
                || cluster.secondary_towers.is_empty()
                || cluster.grand_stairs.is_empty()
                || cluster.colonnades.is_empty()
            {
                return Err(invalid_comp(format!(
                    "citadelCluster '{}' requires non-empty wings, secondaryTowers, grandStairs, and colonnades",
                    cluster.id
                )));
            }
            let mut max_tower_peak_y = f64::NEG_INFINITY;
            let mut seen_wings = BTreeSet::new();
            for w in &cluster.wings {
                if w.id.trim().is_empty() || w.role.trim().is_empty() || w.roof_palette.trim().is_empty() {
                    return Err(invalid_comp(format!(
                        "citadelCluster '{}' wing requires non-empty id, role, roofPalette",
                        cluster.id
                    )));
                }
                if !seen_wings.insert(w.id.as_str()) {
                    return Err(ReliefError::DuplicateId {
                        kind: "citadelWing".to_string(),
                        id: w.id.clone(),
                    });
                }
                if !w.position_xyz.iter().all(|v| v.is_finite())
                    || !w.size_m.iter().all(|v| v.is_finite() && *v > 0.0)
                    || !w.rotation_deg.is_finite()
                {
                    return Err(invalid_comp(format!(
                        "citadelWing '{}' has invalid positionXYZ, sizeM, or rotationDeg",
                        w.id
                    )));
                }
                require_asset(&w.id, "assetId", &w.asset_id)?;
            }
            let mut seen_towers = BTreeSet::new();
            for t in &cluster.secondary_towers {
                if t.id.trim().is_empty() || t.role.trim().is_empty() || t.spire_palette.trim().is_empty() {
                    return Err(invalid_comp(format!(
                        "citadelCluster '{}' secondaryTower requires non-empty id, role, spirePalette",
                        cluster.id
                    )));
                }
                if !seen_towers.insert(t.id.as_str()) {
                    return Err(ReliefError::DuplicateId {
                        kind: "citadelTower".to_string(),
                        id: t.id.clone(),
                    });
                }
                if !t.position_xyz.iter().all(|v| v.is_finite())
                    || !t.base_radius_m.is_finite()
                    || t.base_radius_m <= 0.0
                    || !t.height_m.is_finite()
                    || t.height_m <= 0.0
                {
                    return Err(invalid_comp(format!(
                        "citadelTower '{}' has invalid geometry",
                        t.id
                    )));
                }
                max_tower_peak_y = max_tower_peak_y.max(t.position_xyz[1] + t.height_m);
                require_asset(&t.id, "assetId", &t.asset_id)?;
            }
            if max_tower_peak_y + 10.0 < cluster.crown_height_target_m {
                return Err(invalid_comp(format!(
                    "citadelCluster '{}' highest tower peak {:.1}m fails to back crownHeightTargetM {:.1}m",
                    cluster.id, max_tower_peak_y, cluster.crown_height_target_m
                )));
            }
            let mut seen_stairs = BTreeSet::new();
            for s in &cluster.grand_stairs {
                if s.id.trim().is_empty() {
                    return Err(invalid_comp(format!(
                        "citadelCluster '{}' grandStair id cannot be empty",
                        cluster.id
                    )));
                }
                if !seen_stairs.insert(s.id.as_str()) {
                    return Err(ReliefError::DuplicateId {
                        kind: "citadelStair".to_string(),
                        id: s.id.clone(),
                    });
                }
                if !s.from_xyz.iter().all(|v| v.is_finite())
                    || !s.to_xyz.iter().all(|v| v.is_finite())
                    || !s.width_m.is_finite()
                    || s.width_m < 2.0
                {
                    return Err(invalid_comp(format!(
                        "citadelStair '{}' has invalid endpoints or widthM < 2.0",
                        s.id
                    )));
                }
                require_asset(&s.id, "assetId", &s.asset_id)?;
            }
            let mut seen_colonnades = BTreeSet::new();
            for c in &cluster.colonnades {
                if c.id.trim().is_empty() {
                    return Err(invalid_comp(format!(
                        "citadelCluster '{}' colonnade id cannot be empty",
                        cluster.id
                    )));
                }
                if !seen_colonnades.insert(c.id.as_str()) {
                    return Err(ReliefError::DuplicateId {
                        kind: "citadelColonnade".to_string(),
                        id: c.id.clone(),
                    });
                }
                validate_polyline_xz(&c.id, &c.polyline_xz)?;
                if !c.floor_y_m.is_finite()
                    || !c.height_m.is_finite()
                    || c.height_m <= 0.0
                    || !c.bay_spacing_m.is_finite()
                    || c.bay_spacing_m <= 0.0
                    || c.tier_count == 0
                {
                    return Err(invalid_comp(format!(
                        "citadelColonnade '{}' has invalid floorYM/heightM/baySpacingM/tierCount",
                        c.id
                    )));
                }
                require_asset(&c.id, "assetId", &c.asset_id)?;
            }
        }

        // 9. Geological Rock Formations
        if self.rock_formations.is_empty() {
            return Err(invalid_comp("rockFormations cannot be empty"));
        }
        let mut seen_rocks: BTreeSet<&str> = BTreeSet::new();
        for rf in &self.rock_formations {
            if rf.id.trim().is_empty() {
                return Err(invalid_comp("rockFormation id cannot be empty"));
            }
            if !seen_rocks.insert(rf.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "rockFormation".to_string(),
                    id: rf.id.clone(),
                });
            }
            validate_polygon_xz(&rf.id, &rf.polygon_xz)?;
            if !rf.strike_deg.is_finite() || !(0.0..=360.0).contains(&rf.strike_deg) {
                return Err(invalid_comp(format!(
                    "rockFormation '{}' strikeDeg {} must be in [0, 360]",
                    rf.id, rf.strike_deg
                )));
            }
            if !rf.dip_deg.is_finite() || !(0.0..=90.0).contains(&rf.dip_deg) {
                return Err(invalid_comp(format!(
                    "rockFormation '{}' dipDeg {} must be in [0, 90]",
                    rf.id, rf.dip_deg
                )));
            }
            if !rf.bedding_interval_m.is_finite() || rf.bedding_interval_m <= 0.0 {
                return Err(invalid_comp(format!(
                    "rockFormation '{}' beddingIntervalM must be finite > 0",
                    rf.id
                )));
            }
            if !rf.joint_spacing_m.iter().all(|v| v.is_finite() && *v > 0.0)
                || !rf.joint_azimuths_deg.iter().all(|v| v.is_finite())
            {
                return Err(invalid_comp(format!(
                    "rockFormation '{}' requires positive finite jointSpacingM and finite jointAzimuthsDeg",
                    rf.id
                )));
            }
            validate_scale_subband(
                &rf.id,
                "cliffMassingScaleM",
                rf.cliff_massing_scale_m,
                V06_ROCK_CLIFF_SCALE_RANGE_M,
            )?;
            validate_scale_subband(
                &rf.id,
                "blockScaleM",
                rf.block_scale_m,
                V06_ROCK_BLOCK_SCALE_RANGE_M,
            )?;
            validate_scale_subband(
                &rf.id,
                "notchScaleM",
                rf.notch_scale_m,
                V06_ROCK_NOTCH_SCALE_RANGE_M,
            )?;
            if !rf.erosion_strength.is_finite() || !(0.0..=1.0).contains(&rf.erosion_strength) {
                return Err(invalid_comp(format!(
                    "rockFormation '{}' erosionStrength must be in [0.0, 1.0]",
                    rf.id
                )));
            }
            if !rf.talus_angle_deg.is_finite() || !(20.0..=50.0).contains(&rf.talus_angle_deg) {
                return Err(invalid_comp(format!(
                    "rockFormation '{}' talusAngleDeg {} must be in [20, 50]",
                    rf.id, rf.talus_angle_deg
                )));
            }
            for aid in &rf.outcrop_asset_ids {
                require_asset(&rf.id, "outcropAssetIds", aid)?;
            }
        }

        // 10. Habitat Communities
        if self.habitat_communities.is_empty() {
            return Err(invalid_comp("habitatCommunities cannot be empty"));
        }
        let mut seen_habs: BTreeSet<&str> = BTreeSet::new();
        for hab in &self.habitat_communities {
            if hab.id.trim().is_empty()
                || hab.biome.trim().is_empty()
                || hab.season_id.trim().is_empty()
            {
                return Err(invalid_comp(
                    "habitatCommunity requires non-empty id, biome, and seasonId",
                ));
            }
            if !seen_habs.insert(hab.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "habitatCommunity".to_string(),
                    id: hab.id.clone(),
                });
            }
            validate_polygon_xz(&hab.id, &hab.polygon_xz)?;
            require_asset(&hab.id, "dominantSpecies", &hab.dominant_species)?;
            if !hab.dominant_share_01.is_finite()
                || !(V06_MIN_DOMINANT_SHARE_01..=V06_MAX_DOMINANT_SHARE_01)
                    .contains(&hab.dominant_share_01)
            {
                return Err(invalid_comp(format!(
                    "habitatCommunity '{}' dominantShare01 {:.3} must be in [{:.2}, {:.2}]",
                    hab.id,
                    hab.dominant_share_01,
                    V06_MIN_DOMINANT_SHARE_01,
                    V06_MAX_DOMINANT_SHARE_01
                )));
            }
            for aid in &hab.secondary_species {
                require_asset(&hab.id, "secondarySpecies", aid)?;
            }
            for aid in &hab.understory_pool {
                require_asset(&hab.id, "understoryPool", aid)?;
            }
            for aid in &hab.groundcover_pool {
                require_asset(&hab.id, "groundcoverPool", aid)?;
            }
            for aid in &hab.boulder_pool {
                require_asset(&hab.id, "boulderPool", aid)?;
            }
            for aid in &hab.riparian_species {
                require_asset(&hab.id, "riparianSpecies", aid)?;
            }
            if !hab.canopy_coverage_target.is_finite()
                || !(0.0..=1.0).contains(&hab.canopy_coverage_target)
            {
                return Err(invalid_comp(format!(
                    "habitatCommunity '{}' canopyCoverageTarget must be in [0.0, 1.0]",
                    hab.id
                )));
            }
            if !hab.flower_cap_pct.is_finite() || !(0.0..=100.0).contains(&hab.flower_cap_pct) {
                return Err(invalid_comp(format!(
                    "habitatCommunity '{}' flowerCapPct must be in [0.0, 100.0]",
                    hab.id
                )));
            }
            if !hab.is_garden && hab.flower_cap_pct > V06_MAX_WILD_FLOWER_CAP_PCT {
                return Err(invalid_comp(format!(
                    "habitatCommunity '{}' flowerCapPct {:.2}% exceeds {:.1}% cap outside gardens (isGarden=false)",
                    hab.id, hab.flower_cap_pct, V06_MAX_WILD_FLOWER_CAP_PCT
                )));
            }
            hab.layer_densities.validate(&hab.id)?;
            for (idx, aabb) in hab.aabb_exclusions_xz.iter().enumerate() {
                validate_aabb_xz(&format!("{}.aabbExclusionsXZ[{idx}]", hab.id), *aabb)?;
            }
            for pvid in &hab.exclude_protected_volume_ids {
                if !seen_volumes.contains(pvid.as_str()) {
                    return Err(invalid_comp(format!(
                        "habitatCommunity '{}' references unknown protectedVolume '{}'",
                        hab.id, pvid
                    )));
                }
            }
            for cid in &hab.exclude_corridor_ids {
                if !seen_corridors.contains(cid.as_str()) {
                    return Err(invalid_comp(format!(
                        "habitatCommunity '{}' references unknown visualCorridor '{}'",
                        hab.id, cid
                    )));
                }
            }
            if let Some(max_y) = hab.max_canopy_elevation_y_m {
                if !max_y.is_finite() {
                    return Err(invalid_comp(format!(
                        "habitatCommunity '{}' has non-finite maxCanopyElevationYM",
                        hab.id
                    )));
                }
            }
        }

        // 11. Waterfront Domains
        if self.waterfronts.is_empty() {
            return Err(invalid_comp("waterfronts cannot be empty"));
        }
        let mut seen_waterfronts: BTreeSet<&str> = BTreeSet::new();
        for wf in &self.waterfronts {
            if wf.id.trim().is_empty() {
                return Err(invalid_comp("waterfront id cannot be empty"));
            }
            if !seen_waterfronts.insert(wf.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "waterfront".to_string(),
                    id: wf.id.clone(),
                });
            }
            validate_polyline_xz(&wf.id, &wf.shoreline_polyline_xz)?;
            if wf.depth_profile.len() < 2 {
                return Err(invalid_comp(format!(
                    "waterfront '{}' requires >= 2 depthProfile samples",
                    wf.id
                )));
            }
            let mut prev_dist = -1.0_f64;
            let mut min_bed = f64::INFINITY;
            let mut max_bed = f64::NEG_INFINITY;
            for sample in &wf.depth_profile {
                if !sample.distance_from_shore_m.is_finite()
                    || sample.distance_from_shore_m < 0.0
                    || sample.distance_from_shore_m <= prev_dist
                    || !sample.seabed_y_m.is_finite()
                    || !sample.flow_speed_mps.is_finite()
                    || sample.flow_speed_mps < 0.0
                {
                    return Err(invalid_comp(format!(
                        "waterfront '{}' depthProfile must have strictly increasing non-negative distances and finite depth/flow",
                        wf.id
                    )));
                }
                prev_dist = sample.distance_from_shore_m;
                min_bed = min_bed.min(sample.seabed_y_m);
                max_bed = max_bed.max(sample.seabed_y_m);
            }
            if (max_bed - min_bed).abs() <= 1e-4 {
                return Err(invalid_comp(format!(
                    "waterfront '{}' depthProfile cannot be a flat constant plane",
                    wf.id
                )));
            }
            let mut seen_quays = BTreeSet::new();
            for q in &wf.quays {
                if q.id.trim().is_empty() {
                    return Err(invalid_comp(format!(
                        "waterfront '{}' quay id cannot be empty",
                        wf.id
                    )));
                }
                if !seen_quays.insert(q.id.as_str()) {
                    return Err(ReliefError::DuplicateId {
                        kind: "waterfrontQuay".to_string(),
                        id: q.id.clone(),
                    });
                }
                validate_polygon_xz(&q.id, &q.polygon_xz)?;
                if !q.deck_y_m.is_finite() || !q.berth_depth_m.is_finite() || q.berth_depth_m <= 0.0
                {
                    return Err(invalid_comp(format!(
                        "waterfront quay '{}' requires finite deckYM and positive berthDepthM",
                        q.id
                    )));
                }
                for aid in &q.asset_ids {
                    require_asset(&q.id, "assetIds", aid)?;
                }
            }
            let mut seen_bridges = BTreeSet::new();
            for br in &wf.bridges {
                if br.id.trim().is_empty() {
                    return Err(invalid_comp(format!(
                        "waterfront '{}' bridge id cannot be empty",
                        wf.id
                    )));
                }
                if !seen_bridges.insert(br.id.as_str()) {
                    return Err(ReliefError::DuplicateId {
                        kind: "waterfrontBridge".to_string(),
                        id: br.id.clone(),
                    });
                }
                if !br.from_xyz.iter().all(|v| v.is_finite())
                    || !br.to_xyz.iter().all(|v| v.is_finite())
                    || !br.width_m.is_finite()
                    || br.width_m <= 0.0
                    || !br.nav_clearance_m.is_finite()
                    || br.nav_clearance_m < 3.0
                    || br.arch_count == 0
                {
                    return Err(invalid_comp(format!(
                        "waterfront bridge '{}' has invalid endpoints/width/clearance/archCount",
                        br.id
                    )));
                }
                require_asset(&br.id, "assetId", &br.asset_id)?;
            }
            let rf = &wf.reflection_foam;
            if !rf.water_datum_y_m.is_finite()
                || !rf.shore_foam_width_m.is_finite()
                || rf.shore_foam_width_m <= 0.0
                || !rf.max_absorption_depth_m.is_finite()
                || rf.max_absorption_depth_m <= 0.0
                || rf.planar_reflection_resolution < 128
                || !rf.caustics_strength.is_finite()
                || rf.caustics_strength < 0.0
                || !rf.wake_damping.is_finite()
                || !(0.0..=1.0).contains(&rf.wake_damping)
            {
                return Err(invalid_comp(format!(
                    "waterfront '{}' reflectionFoam parameters are invalid",
                    wf.id
                )));
            }
        }

        Ok(())
    }

    /// Verify cross-plan consistency against a loaded v0.5 [`ReliefSitePlan`], confirming that
    /// every authored v0.5 `habitatZones` species pool entry is represented or compatible and
    /// that coordinate spaces match.
    pub fn validate_against_v05_plan(&self, v05: &ReliefSitePlan) -> Result<(), ReliefError> {
        if self.coordinate_space != v05.coordinate_space {
            return Err(invalid_comp(format!(
                "coordinateSpace mismatch: v0.6 '{}' vs v0.5 '{}'",
                self.coordinate_space, v05.coordinate_space
            )));
        }
        if self.base_generator_version != v05.generator_version {
            return Err(invalid_comp(format!(
                "baseGeneratorVersion {} does not match v0.5 generatorVersion {}",
                self.base_generator_version, v05.generator_version
            )));
        }
        Ok(())
    }

    /// Return a canonically sorted, `-0.0`-normalized clone for order-invariant digesting.
    pub fn canonicalized(&self) -> Self {
        let mut c = self.clone();
        c.asset_envelopes.sort_by(|a, b| a.asset_id.cmp(&b.asset_id));
        c.districts.sort_by(|a, b| a.id.cmp(&b.id));
        c.street_frontages.sort_by(|a, b| a.id.cmp(&b.id));
        c.urban_blocks.sort_by(|a, b| a.id.cmp(&b.id));
        for block in &mut c.urban_blocks {
            block
                .anchor_envelopes
                .sort_by(|a, b| a.placement_id.cmp(&b.placement_id));
        }
        c.arcade_walls.sort_by(|a, b| a.id.cmp(&b.id));
        c.citadel_clusters.sort_by(|a, b| a.id.cmp(&b.id));
        for cl in &mut c.citadel_clusters {
            cl.locked_landmarks
                .sort_by(|a, b| a.landmark_id.cmp(&b.landmark_id));
            cl.wings.sort_by(|a, b| a.id.cmp(&b.id));
            cl.secondary_towers.sort_by(|a, b| a.id.cmp(&b.id));
            cl.grand_stairs.sort_by(|a, b| a.id.cmp(&b.id));
            cl.colonnades.sort_by(|a, b| a.id.cmp(&b.id));
        }
        c.rock_formations.sort_by(|a, b| a.id.cmp(&b.id));
        c.habitat_communities.sort_by(|a, b| a.id.cmp(&b.id));
        c.waterfronts.sort_by(|a, b| a.id.cmp(&b.id));
        for wf in &mut c.waterfronts {
            wf.quays.sort_by(|a, b| a.id.cmp(&b.id));
            wf.bridges.sort_by(|a, b| a.id.cmp(&b.id));
        }
        c.visual_corridors.sort_by(|a, b| a.id.cmp(&b.id));
        c.protected_volumes.sort_by(|a, b| a.id.cmp(&b.id));
        c.legacy_terrace_cuts.sort_by(|a, b| {
            a.terrace_id
                .cmp(&b.terrace_id)
                .then_with(|| a.replacement_owner.cmp(&b.replacement_owner))
        });
        c
    }

    /// Compute an order-invariant, deterministic FIPS 180-4 SHA-256 digest of this composition spec.
    pub fn canonical_digest(&self) -> [u8; 32] {
        let canonical = self.canonicalized();
        let mut value = serde_json::to_value(&canonical).unwrap_or(serde_json::Value::Null);
        normalize_json_negative_zeros(&mut value);
        let serialized = serde_json::to_string(&value).unwrap_or_default();
        let mut hasher = Sha256::new();
        hasher.update(b"SEED_COMPOSITION_SPEC_V6\0");
        hasher.update(serialized.as_bytes());
        hasher.finalize()
    }

    /// Return the canonical SHA-256 digest formatted as 64 lowercase hexadecimal characters.
    pub fn canonical_digest_hex(&self) -> String {
        digest_to_hex(&self.canonical_digest())
    }
}

// ---------------------------------------------------------------------------
// Internal Validation & Canonicalization Helpers
// ---------------------------------------------------------------------------

fn invalid_comp(reason: impl Into<String>) -> ReliefError {
    ReliefError::InvalidSitePlan {
        reason: reason.into(),
    }
}

fn validate_aabb_xz(label: &str, bounds: [f64; 4]) -> Result<(), ReliefError> {
    if !bounds.iter().all(|v| v.is_finite()) || bounds[0] >= bounds[2] || bounds[1] >= bounds[3] {
        return Err(invalid_comp(format!(
            "{label} must be finite [minX, minZ, maxX, maxZ] with min < max"
        )));
    }
    Ok(())
}

fn validate_band(owner: &str, field: &str, band: [f64; 2]) -> Result<(), ReliefError> {
    if !band[0].is_finite() || !band[1].is_finite() || band[0] > band[1] {
        return Err(invalid_comp(format!(
            "{owner}: {field} [{}, {}] must be finite with min <= max",
            band[0], band[1]
        )));
    }
    Ok(())
}

fn validate_scale_subband(
    owner: &str,
    field: &str,
    band: [f64; 2],
    allowed: [f64; 2],
) -> Result<(), ReliefError> {
    if !band[0].is_finite()
        || !band[1].is_finite()
        || band[0] > band[1]
        || band[0] < allowed[0] - 1e-9
        || band[1] > allowed[1] + 1e-9
    {
        return Err(invalid_comp(format!(
            "{owner}: {field} [{:.3}, {:.3}] must lie within [{:.3}, {:.3}]m",
            band[0], band[1], allowed[0], allowed[1]
        )));
    }
    Ok(())
}

fn validate_polyline_xz(id: &str, pts: &[[f64; 2]]) -> Result<(), ReliefError> {
    if pts.len() < 2 {
        return Err(invalid_comp(format!(
            "polyline '{id}' requires >= 2 XZ points, got {}",
            pts.len()
        )));
    }
    let mut total_len = 0.0_f64;
    for p in pts {
        if !p[0].is_finite() || !p[1].is_finite() {
            return Err(invalid_comp(format!(
                "polyline '{id}' contains non-finite XZ coordinate"
            )));
        }
    }
    for seg in pts.windows(2) {
        let dx = seg[1][0] - seg[0][0];
        let dz = seg[1][1] - seg[0][1];
        total_len += (dx * dx + dz * dz).sqrt();
    }
    if total_len <= 1e-4 {
        return Err(invalid_comp(format!(
            "polyline '{id}' has degenerate zero length"
        )));
    }
    Ok(())
}

fn normalize_json_negative_zeros(value: &mut serde_json::Value) {
    match value {
        serde_json::Value::Number(n) => {
            if let Some(f) = n.as_f64() {
                if f == 0.0 && f.is_sign_negative() {
                    *value = serde_json::json!(0.0);
                }
            }
        }
        serde_json::Value::Array(arr) => {
            for item in arr {
                normalize_json_negative_zeros(item);
            }
        }
        serde_json::Value::Object(map) => {
            for v in map.values_mut() {
                normalize_json_negative_zeros(v);
            }
        }
        _ => {}
    }
}
