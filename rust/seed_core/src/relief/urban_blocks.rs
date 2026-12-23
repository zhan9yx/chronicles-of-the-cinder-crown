//! WP-060-L (`v0.6.0` Strike 2 Wave 2): Continuous Terraced `UrbanBlock` & Dense Hillside
//! Roof-Sea Solver (`seed_core::relief::parcels::urban_blocks`).
//!
//! Replaces v0.5's sparse point-scattered buildings with perimeter-driven continuous hillside
//! urban blocks (`side_gap = 0.0 m` stepped rowhouses, corner shops, courtyard townhouses,
//! detached hillside cottages with `0.8-2.5 m` side gaps, and stepped contour-aligned pitched
//! terraced roof ribbons).
//!
//! Implements Astra Diagnosis Sections 5.4, 5.5, 7.1, 7.2, 8, 9 (`WP-060-L`), and 10.1:
//! - Deterministic multi-objective candidate ranking per block:
//!   `J = w_f * C_f + w_r * C_r + w_v * V + w_a * A - w_o * O - w_g * G - w_e * E`
//! - Strict catalog matching against `AssetEnvelopeSpec` (`real_bounds_m`) with isotropic
//!   `uniform_scale = 1.0` (ZERO arbitrary non-uniform scaling, ZERO fake `6 m` roof guesses).
//! - Honest ALL-SIDES street-frontage coverage counting both `+1` and `-1` sides of every
//!   street (including empty sides and empty streets) using actual matched building widths.
//! - Hard zero-tolerance gates for building-to-building overlaps, road encroachments,
//!   protected-volume intrusions, and visual-corridor sightline obstructions.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use crate::relief::composition_spec::{
    AssetCategory, AssetEnvelopeSpec, BuildingEnvelopeSpec, CompositionSpec, StreetFrontageSpec,
    UrbanBlockSpec, V06_GENERATOR_VERSION, V06_MAX_FRONTAGE_COVERAGE, V06_MIN_FRONTAGE_COVERAGE,
    VisualCorridorV06Spec,
};
use crate::relief::site_contract::{
    BearingHit, BearingProbe, BearingSourceKind, SiteError, SiteSample, SiteSurface, SupportMode,
    SurfaceClass, SurfaceLayer,
};
use crate::relief::types::{
    MacroField, PARCEL_QUANT_STEP_Q, ProtectedVolume, Q, ReliefError, Sha256, digest_to_hex,
    meters_to_q, point_in_polygon_xz, point_to_segment_distance_2d, polygon_signed_area_xz,
    q_to_meters, quantize_step, validate_polygon_xz,
};

#[path = "overlook.rs"]
mod overlook;
pub(crate) use overlook::{plan_guild_overlook, solve_guild_terraces};

#[path = "urban_visibility.rs"]
pub mod urban_visibility;

pub use urban_visibility::{
    BlankRetainingWallSegment, CameraProjection, CameraVisibilityMetrics,
    CapitalCorridorSiteSurface, CitadelVisibilityVolume, ForegroundHillMound,
    NeighborhoodVisibilityReport, OcclusionDiagnostic, OcclusionSample, SemanticClass,
    SemanticDepthBuffer, UrbanVisibilityReport, V07_DEFAULT_CENTER_ROI_UV,
    V07_FOREGROUND_OCCLUSION_END_M, V07_FOREGROUND_OCCLUSION_START_M,
    V07_H3_BUILDING_AND_CITADEL_MIN_PCT, V07_H3_CITADEL_HEIGHT_MAX_PCT,
    V07_H3_CITADEL_HEIGHT_MIN_PCT, V07_H3_CROWN_VISIBILITY_MIN_PCT, V07_H3_MAX_BLANK_WALL_PCT,
    V07_H3_MIN_DEPTH_LAYERS, V07_H3_ROOF_AREA_MIN_PCT, V07_KEY_STREET_FRONTAGE_MIN_01,
    V07_NEIGHBORHOOD_PASS_RATE_MIN_01, V07_NEIGHBORHOOD_TARGET_RATIO_01,
    V07_ROWHOUSE_CLEAR_SPACING_MAX_M, V07_ROWHOUSE_CLEAR_SPACING_MIN_M,
    V07_VISIBILITY_PROTO_HEIGHT, V07_VISIBILITY_PROTO_WIDTH, V07_VISIBILITY_VERIFY_HEIGHT,
    V07_VISIBILITY_VERIFY_WIDTH, ViewConstraint, VisibilityMitigationAction,
    VisibilityMitigationKind, VisibilityResolution, VisibilitySceneContext, VisibilityTargets,
    build_citadel_visibility_volumes, build_h3_observation_neighborhood,
    compute_true_visible_roof_depth_tiers, diagnose_foreground_occlusion,
    evaluate_blocks_visibility, evaluate_camera_visibility, optimize_visible_blocks,
    optimize_visible_blocks_with_context,
};

// ---------------------------------------------------------------------------
// Authoritative WP-060-L Constants (Astra Sections 7.1, 7.2, 8, 9, 10.1)
// ---------------------------------------------------------------------------

/// Authoritative schema version for `godot/data/capital_blocks_v06.json`.
pub const V06_BLOCKS_SCHEMA_VERSION: u32 = 1;

/// Exact wall-to-wall side gap for continuous terraced rowhouse blocks (`0.0 m`).
pub const V06_ROWHOUSE_SIDE_GAP_M: f64 = 0.0;

/// Minimum detached hillside house median side gap (`0.8 m`).
pub const V06_DETACHED_GAP_MIN_M: f64 = 0.8;

/// Maximum detached hillside house median side gap (`2.5 m`).
pub const V06_DETACHED_GAP_MAX_M: f64 = 2.5;

/// Maximum permitted unassigned bare open flat pad area outside planned courtyards (`250 m^2`).
pub const V06_UNASSIGNED_VOID_LIMIT_M2: f64 = 250.0;

/// Minimum stacked terraced roof depth tiers required across the H3 -> Acropolis corridor.
pub const V06_MIN_ROOF_DEPTH_TIERS: usize = 4;

/// Maximum storey count for ordinary hillside residential/commercial terraced buildings (`1-4`).
pub const V06_MAX_ORDINARY_STOREYS: u8 = 4;

/// Maximum foundation plinth depth before excessive earthwork penalty spikes (`10.0 m`).
pub const V06_MAX_PLINTH_DEPTH_M: f64 = 10.0;

/// Maximum permitted hillside excavation cut depth before excessive cut rejection (`10.0 m`).
pub const V07_MAX_CUT_DEPTH_M: f64 = 10.0;

/// Maximum horizontal distance from a block perimeter edge to a fronted street edge (`12.0 m`).
pub const V06_STREET_EDGE_FRONT_REACH_M: f64 = 12.0;

/// Number of deterministic candidate layouts evaluated per block under objective `J`.
pub const V06_CANDIDATES_PER_BLOCK: usize = 6;

/// Touch tolerance for wall-to-wall rowhouse shared party walls (`1 mm`).
const OBB_OVERLAP_EPS_M: f64 = 1e-3;

// ---------------------------------------------------------------------------
// Public Data Contracts (`godot/data/capital_blocks_v06.json` & Solver Output)
// ---------------------------------------------------------------------------

/// Deterministic multi-objective weights for Astra Section 7.2:
/// `J = w_f*C_f + w_r*C_r + w_v*V + w_a*A - w_o*O - w_g*G - w_e*E`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct UrbanObjectiveWeights {
    /// Weight on honest continuous streetwall facade coverage (`C_f`).
    pub w_f: f64,
    /// Weight on visible contour-aligned roof-sea continuity (`C_r`).
    pub w_r: f64,
    /// Weight on primary landmark visibility & sightline compliance (`V`).
    pub w_v: f64,
    /// Weight on building entrance to street accessibility & doorstep alignment (`A`).
    pub w_a: f64,
    /// Penalty weight on overlaps, road blockage, protected intrusion, and sightline occlusion (`O`).
    pub w_o: f64,
    /// Penalty weight on unassigned bare flat voids (`> 250 m^2`) (`G`).
    pub w_g: f64,
    /// Penalty weight on excessive earthwork cut/fill and deep foundations (`E`).
    pub w_e: f64,
}

impl Default for UrbanObjectiveWeights {
    fn default() -> Self {
        Self {
            w_f: 3.4,
            w_r: 2.5,
            w_v: 2.8,
            w_a: 1.8,
            w_o: 50.0,
            w_g: 1.6,
            w_e: 1.2,
        }
    }
}

impl UrbanObjectiveWeights {
    pub fn validate(&self) -> Result<(), ReliefError> {
        let vals = [
            self.w_f, self.w_r, self.w_v, self.w_a, self.w_o, self.w_g, self.w_e,
        ];
        if !vals.iter().all(|v| v.is_finite() && *v >= 0.0) {
            return Err(invalid_blocks(
                "objectiveWeights must contain only finite non-negative numbers",
            ));
        }
        Ok(())
    }
}

/// Authoritative v0.6 urban-blocks corridor specification (`godot/data/capital_blocks_v06.json`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct UrbanBlocksPlan {
    pub schema_version: u32,
    pub generator_version: u32,
    pub coordinate_space: String,
    pub region_id: String,
    pub world_seed: u64,
    pub base_composition_plan: String,
    #[serde(rename = "corridorBoundsXZ")]
    pub corridor_bounds_xz: [f64; 4],
    #[serde(default)]
    pub objective_weights: UrbanObjectiveWeights,
    pub street_frontages: Vec<StreetFrontageSpec>,
    pub urban_blocks: Vec<UrbanBlockSpec>,
    #[serde(default)]
    pub visual_corridors: Vec<VisualCorridorV06Spec>,
    #[serde(default)]
    pub protected_volumes: Vec<ProtectedVolume>,
}

impl UrbanBlocksPlan {
    /// Strictly parse `godot/data/capital_blocks_v06.json` (rejects unknown fields).
    pub fn from_json_str(json: &str) -> Result<Self, ReliefError> {
        let plan: Self = serde_json::from_str(json).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })?;
        plan.validate_structure()?;
        Ok(plan)
    }

    /// Build an [`UrbanBlocksPlan`] directly from a validated [`CompositionSpec`].
    pub fn from_composition_spec(comp: &CompositionSpec, world_seed: u64) -> Self {
        Self {
            schema_version: V06_BLOCKS_SCHEMA_VERSION,
            generator_version: comp.generator_version,
            coordinate_space: comp.coordinate_space.clone(),
            region_id: comp.region_id.clone(),
            world_seed,
            base_composition_plan: "res://data/capital_composition_v06.json".to_string(),
            corridor_bounds_xz: comp.corridor_bounds_xz,
            objective_weights: UrbanObjectiveWeights::default(),
            street_frontages: comp.street_frontages.clone(),
            urban_blocks: comp.urban_blocks.clone(),
            visual_corridors: comp.visual_corridors.clone(),
            protected_volumes: comp.protected_volumes.clone(),
        }
    }

    /// Serialize to compact deterministic JSON.
    pub fn to_json_string(&self) -> Result<String, ReliefError> {
        serde_json::to_string(self).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })
    }

    /// Validate structural invariants independent of the external catalog.
    pub fn validate_structure(&self) -> Result<(), ReliefError> {
        if self.schema_version != V06_BLOCKS_SCHEMA_VERSION {
            return Err(invalid_blocks(format!(
                "expected urbanBlocks schemaVersion {}, got {}",
                V06_BLOCKS_SCHEMA_VERSION, self.schema_version
            )));
        }
        if self.generator_version != V06_GENERATOR_VERSION {
            return Err(invalid_blocks(format!(
                "expected generatorVersion {}, got {}",
                V06_GENERATOR_VERSION, self.generator_version
            )));
        }
        if self.coordinate_space != "godot_world_m" {
            return Err(invalid_blocks(format!(
                "coordinateSpace must be 'godot_world_m', got '{}'",
                self.coordinate_space
            )));
        }
        if self.region_id.trim().is_empty() || self.base_composition_plan.trim().is_empty() {
            return Err(invalid_blocks(
                "regionId and baseCompositionPlan cannot be empty",
            ));
        }
        if !self.corridor_bounds_xz.iter().all(|v| v.is_finite())
            || self.corridor_bounds_xz[0] >= self.corridor_bounds_xz[2]
            || self.corridor_bounds_xz[1] >= self.corridor_bounds_xz[3]
        {
            return Err(invalid_blocks("corridorBoundsXZ must be finite with min < max"));
        }
        self.objective_weights.validate()?;
        if self.urban_blocks.is_empty() {
            return Err(invalid_blocks("urbanBlocks cannot be empty"));
        }
        let mut seen_blocks = BTreeSet::new();
        for block in &self.urban_blocks {
            if block.id.trim().is_empty() {
                return Err(invalid_blocks("urbanBlock id cannot be empty"));
            }
            if !seen_blocks.insert(block.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "urbanBlock".to_string(),
                    id: block.id.clone(),
                });
            }
            validate_polygon_xz(&block.id, &block.polygon_xz)?;
            if block.is_rowhouse_block && block.side_gap_m > 1e-9 {
                return Err(invalid_blocks(format!(
                    "rowhouse block '{}' must have sideGapM = 0.0 (got {})",
                    block.id, block.side_gap_m
                )));
            }
            if !block.is_rowhouse_block && block.side_gap_m < 0.0 {
                return Err(invalid_blocks(format!(
                    "block '{}' sideGapM must be >= 0.0",
                    block.id
                )));
            }
            if !(V06_MIN_FRONTAGE_COVERAGE..=V06_MAX_FRONTAGE_COVERAGE)
                .contains(&block.frontage_coverage_target)
            {
                return Err(invalid_blocks(format!(
                    "block '{}' frontageCoverageTarget {:.3} outside [{:.2}, {:.2}]",
                    block.id,
                    block.frontage_coverage_target,
                    V06_MIN_FRONTAGE_COVERAGE,
                    V06_MAX_FRONTAGE_COVERAGE
                )));
            }
            if block.elevation_band_m[0] > block.elevation_band_m[1]
                || !block.elevation_band_m.iter().all(|v| v.is_finite())
            {
                return Err(invalid_blocks(format!(
                    "block '{}' elevationBandM invalid",
                    block.id
                )));
            }
            if block.allowed_asset_ids.is_empty() {
                return Err(invalid_blocks(format!(
                    "block '{}' allowedAssetIds cannot be empty",
                    block.id
                )));
            }
        }
        for pv in &self.protected_volumes {
            pv.validate()?;
        }
        Ok(())
    }

    /// Return a canonically sorted clone for order-invariant solving and hashing.
    pub fn canonicalized(&self) -> Self {
        let mut c = self.clone();
        c.street_frontages.sort_by(|a, b| a.id.cmp(&b.id));
        c.urban_blocks.sort_by(|a, b| a.id.cmp(&b.id));
        for blk in &mut c.urban_blocks {
            blk.street_edge_ids.sort();
            blk.anchor_envelopes
                .sort_by(|a, b| a.placement_id.cmp(&b.placement_id));
        }
        c.visual_corridors.sort_by(|a, b| a.id.cmp(&b.id));
        c.protected_volumes.sort_by(|a, b| a.id.cmp(&b.id));
        c
    }
}

/// Architectural typology assigned to a solved building envelope inside an [`UrbanBlockSpec`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BuildingTypology {
    /// Fixed authored anchor preserved from `block.anchor_envelopes`.
    Anchor,
    /// Corner shophouse / tavern anchoring a street corner or block end.
    CornerShop,
    /// Wall-to-wall continuous stepped streetwall rowhouse (`side_gap = 0.0 m`).
    Rowhouse,
    /// Detached hillside cottage or townhouse (`side_gap = 0.8-2.5 m`).
    DetachedHouse,
    /// Interior townhouse framing a block courtyard.
    CourtyardTownhouse,
    /// Stepped uphill terraced roof-ribbon house forming the dense hillside roof sea.
    TerracedRoofRibbon,
}

/// Pitched hillside roof form assigned to a solved building envelope.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RoofForm {
    PitchedContourAligned,
    SteppedGable,
    HipCorner,
    CourtyardShed,
}

/// Per-candidate evaluation breakdown of Astra Section 7.2 objective `J`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ObjectiveScoreBreakdown {
    pub strategy: String,
    pub candidate_index: usize,
    pub c_f: f64,
    pub c_r: f64,
    pub v: f64,
    pub a: f64,
    pub o: f64,
    pub g: f64,
    pub e: f64,
    pub total_j: f64,
}

impl ObjectiveScoreBreakdown {
    #[inline]
    pub fn evaluate_j(
        weights: &UrbanObjectiveWeights,
        c_f: f64,
        c_r: f64,
        v: f64,
        a: f64,
        o: f64,
        g: f64,
        e: f64,
    ) -> f64 {
        weights.w_f * c_f + weights.w_r * c_r + weights.w_v * v + weights.w_a * a
            - weights.w_o * o
            - weights.w_g * g
            - weights.w_e * e
    }
}

/// Solved hillside building envelope bound 1:1 to a real catalog [`AssetEnvelopeSpec`]
/// with isotropic `uniform_scale = 1.0` (ZERO non-uniform scaling).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolvedBuildingEnvelope {
    pub envelope: BuildingEnvelopeSpec,
    pub district_id: String,
    pub typology: BuildingTypology,
    pub roof_form: RoofForm,
    pub yaw_deg: f64,
    #[serde(rename = "ridgeDirectionXZ")]
    pub ridge_direction_xz: [f64; 2],
    pub catalog_bounds_m: [f64; 3],
    pub uniform_scale: f64,
    pub facade_width_m: f64,
    pub depth_m: f64,
    pub storeys: u8,
    pub terrace_step_index: u8,
    pub street_side: i8,
    pub entrance_to_street_m: f64,
    /// Signed elevation delta `floor_y_m - natural_y_m` (v0.7 preserves sign: `> 0` fill/plinth
    /// below floor, `< 0` hillside cut/excavation; never collapsed with `abs()`).
    pub foundation_depth_m: f64,
    /// Explicit signed cut/fill delta `floor_y_m - natural_y_m` (`+` fill, `-` cut).
    #[serde(default)]
    pub signed_cut_fill_m: f64,
    /// Non-negative fill / plinth support height `(floor_y_m - natural_y_m).max(0.0)`.
    #[serde(default)]
    pub fill_depth_m: f64,
    /// Non-negative hillside cut / excavation depth `(natural_y_m - floor_y_m).max(0.0)`.
    #[serde(default)]
    pub cut_depth_m: f64,
    /// Authoritative v0.7 structural bearing regime classified from signed cut/fill.
    #[serde(default)]
    pub support_mode: SupportMode,
    pub roof_palette: String,
    pub wall_palette: String,
}

/// Solved continuous terraced urban block with winning candidate score and courtyard geometry.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolvedUrbanBlock {
    pub block_id: String,
    pub district_id: String,
    pub is_rowhouse_block: bool,
    pub side_gap_m: f64,
    pub elevation_band_m: [f64; 2],
    pub roof_palette: String,
    pub wall_palette: String,
    pub winning_score: ObjectiveScoreBreakdown,
    pub candidates_evaluated: usize,
    pub buildings: Vec<SolvedBuildingEnvelope>,
    #[serde(rename = "courtyardPolygonXZ")]
    pub courtyard_polygon_xz: Option<Vec<[f64; 2]>>,
    pub courtyard_area_m2: f64,
    pub unassigned_void_area_m2: f64,
    pub block_frontage_coverage_01: f32,
    pub roof_coverage_01: f32,
}

/// Honest per-street two-sided facade coverage metric (always counting both `+1` and `-1` sides).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StreetFrontageCoverageMetric {
    pub street_id: String,
    pub district_id: String,
    pub length_m: f64,
    pub width_m: f64,
    pub is_ceremonial_axis: bool,
    pub pos_side_covered_m: f64,
    pub neg_side_covered_m: f64,
    pub pos_side_coverage_01: f32,
    pub neg_side_coverage_01: f32,
    pub all_sides_coverage_01: f32,
    pub empty_side_count: usize,
}

/// Stacked terraced roof-sea depth band visible along the H3 -> Acropolis visual corridor.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RoofDepthTierSummary {
    pub tier_index: usize,
    pub min_depth_m: f64,
    pub max_depth_m: f64,
    pub mean_depth_m: f64,
    pub min_ridge_y_m: f64,
    pub max_ridge_y_m: f64,
    pub mean_ridge_y_m: f64,
    pub building_count: usize,
}

/// Quantitative WP-060-L acceptance metrics across the entire solved urban-block corridor.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UrbanBlocksMetrics {
    pub block_count: usize,
    pub building_count: usize,
    pub anchor_count: usize,
    pub corner_shop_count: usize,
    pub rowhouse_count: usize,
    pub detached_house_count: usize,
    pub courtyard_townhouse_count: usize,
    pub terraced_roof_ribbon_count: usize,
    /// Honest effective street-frontage coverage across ALL street sides (both `+1` and `-1`
    /// of every core street, including empty sides) using actual catalog building widths.
    pub core_street_frontage_coverage_01: f32,
    pub total_street_sides: usize,
    pub empty_street_sides: usize,
    pub rowhouse_side_gap_median_m: Option<f64>,
    pub detached_side_gap_median_m: Option<f64>,
    pub building_overlap_count: usize,
    pub road_encroachment_count: usize,
    pub sightline_encroachment_count: usize,
    pub protected_volume_encroachment_count: usize,
    pub non_uniform_scale_violations: usize,
    pub unmatched_catalog_violations: usize,
    pub max_unassigned_void_m2: f64,
    pub stacked_roof_depth_tiers: usize,
    pub roof_depth_tiers: Vec<RoofDepthTierSummary>,
    pub ridge_contour_alignment_mean_01: f32,
    pub per_street_coverage: Vec<StreetFrontageCoverageMetric>,
}

/// Complete deterministic output of [`solve_urban_blocks`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UrbanBlocksSolution {
    pub schema_version: u32,
    pub generator_version: u32,
    pub region_id: String,
    pub world_seed: u64,
    pub blocks: Vec<SolvedUrbanBlock>,
    pub envelopes: Vec<BuildingEnvelopeSpec>,
    pub buildings: Vec<SolvedBuildingEnvelope>,
    pub metrics: UrbanBlocksMetrics,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub visibility_report: Option<UrbanVisibilityReport>,
    pub digest: [u8; 32],
    pub digest_hex: String,
}

// ---------------------------------------------------------------------------
// Primary Entry Points
// ---------------------------------------------------------------------------

/// Solve continuous terraced hillside [`UrbanBlockSpec`]s into catalog-matched building
/// envelopes and roof ribbons using Astra Section 7.2's deterministic multi-objective `J`
/// anchored to the authoritative [`CapitalCorridorSiteSurface`] (NEVER passing `terrain = None`).
///
/// Exact `WP-060-L` signature: `solve_urban_blocks(spec, streets, catalog)`.
pub fn solve_urban_blocks(
    spec: &UrbanBlocksPlan,
    streets: &[StreetFrontageSpec],
    catalog: &[AssetEnvelopeSpec],
) -> Result<UrbanBlocksSolution, ReliefError> {
    let surface = CapitalCorridorSiteSurface::for_plan(spec, streets);
    solve_urban_blocks_with_surface(spec, streets, catalog, &surface)
}

/// Convenience entry point solving the `urban_blocks` directly from a [`CompositionSpec`]
/// anchored to the authoritative [`CapitalCorridorSiteSurface`].
pub fn solve_composition_urban_blocks(
    comp: &CompositionSpec,
    world_seed: u64,
) -> Result<UrbanBlocksSolution, ReliefError> {
    let plan = UrbanBlocksPlan::from_composition_spec(comp, world_seed);
    let surface = CapitalCorridorSiteSurface::for_plan(&plan, &comp.street_frontages);
    solve_urban_blocks_with_surface(&plan, &comp.street_frontages, &comp.asset_envelopes, &surface)
}

/// Solve continuous terraced hillside urban blocks anchored to a unified v0.7 [`SiteSurface`]
/// (`Natural S0` + `Engineered S1`) with signed cut/fill preservation and true depth-buffer
/// roof-tier visibility evaluation.
pub fn solve_urban_blocks_with_surface(
    spec: &UrbanBlocksPlan,
    streets: &[StreetFrontageSpec],
    catalog: &[AssetEnvelopeSpec],
    surface: &dyn SiteSurface,
) -> Result<UrbanBlocksSolution, ReliefError> {
    solve_urban_blocks_with_options(spec, streets, catalog, None, Some(surface), 0.0, 0.66)
}

/// Solve continuous terraced hillside urban blocks with an optional real [`MacroField`] for
/// terrain elevation & signed cut/fill foundation earthwork (`E`) queries.
/// When `field` is `None`, automatically falls back to [`CapitalCorridorSiteSurface`] so real
/// terrain elevations are always consulted.
pub fn solve_urban_blocks_with_field(
    spec: &UrbanBlocksPlan,
    streets: &[StreetFrontageSpec],
    catalog: &[AssetEnvelopeSpec],
    field: Option<&dyn MacroField>,
) -> Result<UrbanBlocksSolution, ReliefError> {
    if field.is_some() {
        solve_urban_blocks_with_options(spec, streets, catalog, field, None, 0.0, 0.66)
    } else {
        let surface = CapitalCorridorSiteSurface::for_plan(spec, streets);
        solve_urban_blocks_with_options(spec, streets, catalog, None, Some(&surface), 0.0, 0.66)
    }
}

/// Internal unified solver entry point supporting both v0.6 backward-compatible solving and
/// v0.7 `optimize_visible_blocks` (`0.5-3.0 m` clear spacing + steep pitched roof geometry).
#[allow(clippy::too_many_arguments)]
pub(crate) fn solve_urban_blocks_with_options(
    spec: &UrbanBlocksPlan,
    streets: &[StreetFrontageSpec],
    catalog: &[AssetEnvelopeSpec],
    field: Option<&dyn MacroField>,
    surface: Option<&dyn SiteSurface>,
    v07_rowhouse_gap_override_m: f64,
    roof_eave_ratio: f64,
) -> Result<UrbanBlocksSolution, ReliefError> {
    spec.validate_structure()?;
    if catalog.is_empty() {
        return Err(invalid_blocks("catalog assetEnvelopes cannot be empty"));
    }

    let canonical = spec.canonicalized();

    // Build deterministic catalog lookup (sorted by asset_id).
    let mut catalog_map: BTreeMap<String, AssetEnvelopeSpec> = BTreeMap::new();
    for env in catalog {
        env.validate()?;
        catalog_map.insert(env.asset_id.clone(), env.clone());
    }

    // Merge street list: prefer explicit `streets` argument, augmenting with `spec.street_frontages`
    // so both `solve_urban_blocks(&blocks_plan, &blocks_plan.street_frontages, &catalog)` and
    // `solve_urban_blocks(&blocks_plan, &[], &catalog)` work identically without duplicates.
    let mut street_by_id: BTreeMap<String, StreetFrontageSpec> = BTreeMap::new();
    for st in &canonical.street_frontages {
        street_by_id.insert(st.id.clone(), st.clone());
    }
    for st in streets {
        street_by_id.insert(st.id.clone(), st.clone());
    }
    if street_by_id.is_empty() {
        return Err(invalid_blocks(
            "at least one StreetFrontageSpec is required to solve urban blocks",
        ));
    }

    let all_streets: Vec<StreetFrontageSpec> = street_by_id.into_values().collect();
    let street_geoms: Vec<StreetPolyline2D> = all_streets
        .iter()
        .map(StreetPolyline2D::from_spec)
        .collect::<Result<Vec<_>, _>>()?;
    let street_idx_by_id: BTreeMap<&str, usize> = all_streets
        .iter()
        .enumerate()
        .map(|(i, s)| (s.id.as_str(), i))
        .collect();

    // Validate all block street & catalog references upfront.
    for blk in &canonical.urban_blocks {
        for sid in &blk.street_edge_ids {
            if !street_idx_by_id.contains_key(sid.as_str()) {
                return Err(invalid_blocks(format!(
                    "urbanBlock '{}' references unknown streetEdgeId '{}'",
                    blk.id, sid
                )));
            }
        }
        for aid in &blk.allowed_asset_ids {
            if !catalog_map.contains_key(aid.as_str()) {
                return Err(invalid_blocks(format!(
                    "urbanBlock '{}' references unknown catalog asset '{}'",
                    blk.id, aid
                )));
            }
        }
        for anc in &blk.anchor_envelopes {
            if !catalog_map.contains_key(anc.entry_id.as_str()) {
                return Err(invalid_blocks(format!(
                    "anchorEnvelope '{}' references unknown catalog asset '{}'",
                    anc.placement_id, anc.entry_id
                )));
            }
            if !street_idx_by_id.contains_key(anc.street_edge_id.as_str()) {
                return Err(invalid_blocks(format!(
                    "anchorEnvelope '{}' references unknown streetEdgeId '{}'",
                    anc.placement_id, anc.street_edge_id
                )));
            }
        }
    }

    let default_corridor_surface = if surface.is_none() && field.is_none() {
        Some(CapitalCorridorSiteSurface::for_plan(&canonical, &all_streets))
    } else {
        None
    };
    let active_surface: Option<&dyn SiteSurface> = surface
        .or_else(|| default_corridor_surface.as_ref().map(|s| s as &dyn SiteSurface));
    let macro_adapter = field.map(|f| MacroFieldSiteSurfaceAdapter { field: f });
    let visibility_surface: &dyn SiteSurface = if let Some(s) = active_surface {
        s
    } else if let Some(ref ma) = macro_adapter {
        ma
    } else {
        unreachable!("either active_surface or macro_adapter is always present")
    };

    let mut global_obbs: Vec<Obb2D> = Vec::new();
    let mut solved_blocks: Vec<SolvedUrbanBlock> = Vec::with_capacity(canonical.urban_blocks.len());

    for block in &canonical.urban_blocks {
        let solved = solve_single_block(
            block,
            &canonical,
            &all_streets,
            &street_geoms,
            &street_idx_by_id,
            &catalog_map,
            &global_obbs,
            field,
            active_surface,
            v07_rowhouse_gap_override_m,
            roof_eave_ratio,
        );
        for b in &solved.buildings {
            if let Some(obb) = Obb2D::from_quad(&b.envelope.footprint_xz) {
                global_obbs.push(obb);
            }
        }
        solved_blocks.push(solved);
    }

    solved_blocks.sort_by(|a, b| a.block_id.cmp(&b.block_id));

    let mut all_buildings: Vec<SolvedBuildingEnvelope> = Vec::new();
    for sb in &solved_blocks {
        all_buildings.extend(sb.buildings.iter().cloned());
    }
    all_buildings.sort_by(|a, b| a.envelope.placement_id.cmp(&b.envelope.placement_id));

    let all_envelopes: Vec<BuildingEnvelopeSpec> =
        all_buildings.iter().map(|b| b.envelope.clone()).collect();

    let metrics = compute_urban_blocks_metrics(
        &solved_blocks,
        &all_buildings,
        &all_streets,
        &street_geoms,
        &canonical.visual_corridors,
        &canonical.protected_volumes,
        &catalog_map,
        visibility_surface,
    );

    let mut solution = UrbanBlocksSolution {
        schema_version: canonical.schema_version,
        generator_version: canonical.generator_version,
        region_id: canonical.region_id,
        world_seed: canonical.world_seed,
        blocks: solved_blocks,
        envelopes: all_envelopes,
        buildings: all_buildings,
        metrics,
        visibility_report: None,
        digest: [0u8; 32],
        digest_hex: String::new(),
    };
    solution.digest = compute_solution_digest(&solution);
    solution.digest_hex = digest_to_hex(&solution.digest);
    Ok(solution)
}

/// Evaluate exact sightline clearance height `H_clear(s)` at `(x, z)` for a v0.6
/// [`VisualCorridorV06Spec`], returning `Some(h_clear_m)` iff `(x, z)` falls inside the
/// horizontal viewing cone between camera and target.
pub fn visual_corridor_v06_clearance_at_xz(
    x: f64,
    z: f64,
    corr: &VisualCorridorV06Spec,
) -> Option<f64> {
    let dx = corr.look_at_xyz[0] - corr.camera_xyz[0];
    let dz = corr.look_at_xyz[2] - corr.camera_xyz[2];
    let dist_total = (dx * dx + dz * dz).sqrt();
    if dist_total <= 1e-6 {
        return None;
    }
    let ux = dx / dist_total;
    let uz = dz / dist_total;
    let vx = x - corr.camera_xyz[0];
    let vz = z - corr.camera_xyz[2];
    let s = vx * ux + vz * uz;
    if s <= 1e-6 || s >= dist_total {
        return None;
    }
    let lat = (vx * (-uz) + vz * ux).abs();
    let half_w = s * corr.half_angle_deg.to_radians().tan();
    if lat > half_w + 1e-9 {
        return None;
    }
    let mut h_clear = corr.camera_xyz[1]
        + (s / dist_total) * (corr.look_at_xyz[1] - corr.camera_xyz[1])
        - corr.clearance_m;
    if let Some(max_roof) = corr.max_roof_elevation_y_m {
        h_clear = h_clear.min(max_roof);
    }
    Some(h_clear)
}

// ---------------------------------------------------------------------------
// Internal Geometry Types (2D OBB, SAT Overlap, Street Polylines)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone)]
struct StreetPolyline2D {
    id: String,
    pts: Vec<[f64; 2]>,
    cum_len: Vec<f64>,
    total_len_m: f64,
    width_m: f64,
    elev_band: [f64; 2],
}

impl StreetPolyline2D {
    fn from_spec(spec: &StreetFrontageSpec) -> Result<Self, ReliefError> {
        if spec.polyline_xz.len() < 2 {
            return Err(invalid_blocks(format!(
                "street '{}' requires >= 2 polyline points",
                spec.id
            )));
        }
        let mut cum_len = Vec::with_capacity(spec.polyline_xz.len());
        cum_len.push(0.0);
        let mut total = 0.0;
        for w in spec.polyline_xz.windows(2) {
            total += dist_2d(w[0], w[1]);
            cum_len.push(total);
        }
        if total <= 1e-4 {
            return Err(invalid_blocks(format!(
                "street '{}' has degenerate zero length",
                spec.id
            )));
        }
        Ok(Self {
            id: spec.id.clone(),
            pts: spec.polyline_xz.clone(),
            cum_len,
            total_len_m: total,
            width_m: spec.width_m,
            elev_band: spec.elevation_band_m,
        })
    }

    /// Returns `(edge_dist_m, center_dist_m, arc_s_m, signed_side, unit_tangent_xz, street_y_m)`.
    fn project_point(&self, pt: [f64; 2]) -> (f64, f64, f64, f64, [f64; 2], f64) {
        let half_w = 0.5 * self.width_m;
        let mut best: Option<(f64, f64, f64, f64, [f64; 2], f64)> = None;
        for i in 0..(self.pts.len() - 1) {
            let a = self.pts[i];
            let b = self.pts[i + 1];
            let vx = b[0] - a[0];
            let vz = b[1] - a[1];
            let len_sq = vx * vx + vz * vz;
            if len_sq <= 1e-12 {
                continue;
            }
            let seg_len = len_sq.sqrt();
            let wx = pt[0] - a[0];
            let wz = pt[1] - a[1];
            let t = ((wx * vx + wz * vz) / len_sq).clamp(0.0, 1.0);
            let px = a[0] + t * vx;
            let pz = a[1] + t * vz;
            let dx = pt[0] - px;
            let dz = pt[1] - pz;
            let center_dist = (dx * dx + dz * dz).sqrt();
            let edge_dist = (center_dist - half_w).max(0.0);
            let arc_s = self.cum_len[i] + t * seg_len;
            let ux = vx / seg_len;
            let uz = vz / seg_len;
            let side = ux * dz - uz * dx;
            let frac = (arc_s / self.total_len_m).clamp(0.0, 1.0);
            let street_y = self.elev_band[0] + frac * (self.elev_band[1] - self.elev_band[0]);

            let better = match best {
                None => true,
                Some((_, bc, _, _, _, _)) => center_dist < bc - 1e-9,
            };
            if better {
                best = Some((edge_dist, center_dist, arc_s, side, [ux, uz], street_y));
            }
        }
        best.unwrap_or((f64::INFINITY, f64::INFINITY, 0.0, 1.0, [1.0, 0.0], self.elev_band[0]))
    }

    /// Minimum distance from any street centerline segment to a 2D OBB.
    fn min_center_dist_to_obb(&self, obb: &Obb2D) -> f64 {
        let mut min_d = f64::INFINITY;
        for seg in self.pts.windows(2) {
            min_d = min_d.min(segment_to_obb_distance(seg[0], seg[1], obb));
        }
        min_d
    }
}

#[derive(Debug, Clone, Copy)]
struct Obb2D {
    center: [f64; 2],
    axis_u: [f64; 2], // unit facade tangent axis
    axis_v: [f64; 2], // unit depth axis (inward)
    half_u: f64,
    half_v: f64,
    corners: [[f64; 2]; 4],
}

impl Obb2D {
    fn new(center: [f64; 2], axis_u: [f64; 2], axis_v: [f64; 2], width: f64, depth: f64) -> Self {
        let hu = 0.5 * width;
        let hv = 0.5 * depth;
        // Order: front-left, front-right, back-right, back-left (front edge is v = -hv).
        let c0 = [
            center[0] - axis_u[0] * hu - axis_v[0] * hv,
            center[1] - axis_u[1] * hu - axis_v[1] * hv,
        ];
        let c1 = [
            center[0] + axis_u[0] * hu - axis_v[0] * hv,
            center[1] + axis_u[1] * hu - axis_v[1] * hv,
        ];
        let c2 = [
            center[0] + axis_u[0] * hu + axis_v[0] * hv,
            center[1] + axis_u[1] * hu + axis_v[1] * hv,
        ];
        let c3 = [
            center[0] - axis_u[0] * hu + axis_v[0] * hv,
            center[1] - axis_u[1] * hu + axis_v[1] * hv,
        ];
        Self {
            center,
            axis_u,
            axis_v,
            half_u: hu,
            half_v: hv,
            corners: [c0, c1, c2, c3],
        }
    }

    fn from_quad(poly: &[[f64; 2]]) -> Option<Self> {
        if poly.len() != 4 {
            return None;
        }
        let ux = poly[1][0] - poly[0][0];
        let uz = poly[1][1] - poly[0][1];
        let w = (ux * ux + uz * uz).sqrt();
        let vx = poly[3][0] - poly[0][0];
        let vz = poly[3][1] - poly[0][1];
        let d = (vx * vx + vz * vz).sqrt();
        if w <= 1e-6 || d <= 1e-6 {
            return None;
        }
        let center = [
            0.25 * (poly[0][0] + poly[1][0] + poly[2][0] + poly[3][0]),
            0.25 * (poly[0][1] + poly[1][1] + poly[2][1] + poly[3][1]),
        ];
        Some(Self {
            center,
            axis_u: [ux / w, uz / w],
            axis_v: [vx / d, vz / d],
            half_u: 0.5 * w,
            half_v: 0.5 * d,
            corners: [poly[0], poly[1], poly[2], poly[3]],
        })
    }

    /// Exact 2D Separating Axis Theorem overlap check.
    /// Touching wall-to-wall edges (`penetration <= eps`) return `false` (valid rowhouse contact!).
    fn overlaps(&self, other: &Self, eps: f64) -> bool {
        // Quick bounding circle rejection.
        let r_self = (self.half_u * self.half_u + self.half_v * self.half_v).sqrt();
        let r_other = (other.half_u * other.half_u + other.half_v * other.half_v).sqrt();
        let dx = other.center[0] - self.center[0];
        let dz = other.center[1] - self.center[1];
        if dx * dx + dz * dz > (r_self + r_other + eps).powi(2) {
            return false;
        }
        let axes = [self.axis_u, self.axis_v, other.axis_u, other.axis_v];
        for axis in axes {
            let (min_a, max_a) = self.project_onto_axis(axis);
            let (min_b, max_b) = other.project_onto_axis(axis);
            let overlap = max_a.min(max_b) - min_a.max(min_b);
            if overlap <= eps {
                return false;
            }
        }
        true
    }

    fn project_onto_axis(&self, axis: [f64; 2]) -> (f64, f64) {
        let c = self.center[0] * axis[0] + self.center[1] * axis[1];
        let r = self.half_u * (self.axis_u[0] * axis[0] + self.axis_u[1] * axis[1]).abs()
            + self.half_v * (self.axis_v[0] * axis[0] + self.axis_v[1] * axis[1]).abs();
        (c - r, c + r)
    }

    /// Exact edge-to-edge Euclidean distance between two non-overlapping OBBs (`0.0` if touching/overlapping).
    fn distance_to(&self, other: &Self) -> f64 {
        if self.overlaps(other, -1e-6) {
            return 0.0;
        }
        let mut min_d = f64::INFINITY;
        for &p in &self.corners {
            min_d = min_d.min(point_to_obb_distance(p, other));
        }
        for &p in &other.corners {
            min_d = min_d.min(point_to_obb_distance(p, self));
        }
        for i in 0..4 {
            let a1 = self.corners[i];
            let a2 = self.corners[(i + 1) % 4];
            for j in 0..4 {
                let b1 = other.corners[j];
                let b2 = other.corners[(j + 1) % 4];
                min_d = min_d.min(segment_to_segment_distance(a1, a2, b1, b2));
            }
        }
        min_d
    }

    fn contains_point(&self, p: [f64; 2], tol: f64) -> bool {
        let rx = p[0] - self.center[0];
        let rz = p[1] - self.center[1];
        let u = (rx * self.axis_u[0] + rz * self.axis_u[1]).abs();
        let v = (rx * self.axis_v[0] + rz * self.axis_v[1]).abs();
        u <= self.half_u + tol && v <= self.half_v + tol
    }
}

#[derive(Debug, Clone)]
struct BlockStreetEdge {
    edge_idx: usize,
    p0: [f64; 2],
    len_m: f64,
    tan: [f64; 2],
    outward: [f64; 2],
    inward: [f64; 2],
    street_idx: usize,
    street_id: String,
}

#[derive(Debug, Clone)]
struct CatalogCandidate {
    asset_id: String,
    facade_w: f64,
    depth_d: f64,
    height_m: f64,
    raw_bounds: [f64; 3],
    storeys: u8,
    rotated_90: bool,
    is_corner_capable: bool,
}

#[derive(Debug, Clone, Copy)]
struct CandidateStrategy {
    name: &'static str,
    phase_shift: usize,
    prefer_corner_shops: bool,
    prefer_low_profile: bool,
    prefer_compact_ribbon: bool,
    reverse_edge_order: bool,
    density_bias: f64,
    elev_step_bias_m: f64,
}

const CANDIDATE_STRATEGIES: [CandidateStrategy; V06_CANDIDATES_PER_BLOCK] = [
    CandidateStrategy {
        name: "perimeter_rowhouse_courtyard",
        phase_shift: 0,
        prefer_corner_shops: true,
        prefer_low_profile: false,
        prefer_compact_ribbon: true,
        reverse_edge_order: false,
        density_bias: 0.0,
        elev_step_bias_m: 0.0,
    },
    CandidateStrategy {
        name: "dense_terraced_roof_sea",
        phase_shift: 1,
        prefer_corner_shops: true,
        prefer_low_profile: false,
        prefer_compact_ribbon: true,
        reverse_edge_order: false,
        density_bias: 0.03,
        elev_step_bias_m: 0.0,
    },
    CandidateStrategy {
        name: "shifted_phase_corner_lead",
        phase_shift: 2,
        prefer_corner_shops: true,
        prefer_low_profile: false,
        prefer_compact_ribbon: false,
        reverse_edge_order: true,
        density_bias: 0.01,
        elev_step_bias_m: 0.0,
    },
    CandidateStrategy {
        name: "low_profile_sightline_step",
        phase_shift: 3,
        prefer_corner_shops: false,
        prefer_low_profile: true,
        prefer_compact_ribbon: true,
        reverse_edge_order: false,
        density_bias: -0.02,
        elev_step_bias_m: -0.5,
    },
    CandidateStrategy {
        name: "double_loaded_contour_ribbons",
        phase_shift: 4,
        prefer_corner_shops: true,
        prefer_low_profile: false,
        prefer_compact_ribbon: true,
        reverse_edge_order: true,
        density_bias: 0.02,
        elev_step_bias_m: 0.25,
    },
    CandidateStrategy {
        name: "artisan_courtyard_cluster",
        phase_shift: 5,
        prefer_corner_shops: true,
        prefer_low_profile: true,
        prefer_compact_ribbon: false,
        reverse_edge_order: false,
        density_bias: -0.01,
        elev_step_bias_m: -0.25,
    },
];

// ---------------------------------------------------------------------------
// Single UrbanBlock Multi-Candidate Solver
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn solve_single_block(
    block: &UrbanBlockSpec,
    plan: &UrbanBlocksPlan,
    all_streets: &[StreetFrontageSpec],
    street_geoms: &[StreetPolyline2D],
    street_idx_by_id: &BTreeMap<&str, usize>,
    catalog_map: &BTreeMap<String, AssetEnvelopeSpec>,
    global_obbs: &[Obb2D],
    field: Option<&dyn MacroField>,
    surface: Option<&dyn SiteSurface>,
    v07_rowhouse_gap_override_m: f64,
    roof_eave_ratio: f64,
) -> SolvedUrbanBlock {
    let block_edges = identify_block_street_edges(block, street_geoms, street_idx_by_id);
    let block_bounds = poly_bounds_xz(&block.polygon_xz);
    let block_area_m2 = polygon_signed_area_xz(&block.polygon_xz).abs().max(1.0);
    let pool = build_block_catalog_pool(block, catalog_map);
    let seed_hash = deterministic_block_hash(
        plan.world_seed,
        &plan.region_id,
        &block.id,
        plan.generator_version,
    );

    let mut best_result: Option<(
        ObjectiveScoreBreakdown,
        Vec<SolvedBuildingEnvelope>,
        Option<Vec<[f64; 2]>>,
        f64,
        f64,
        f32,
        f32,
    )> = None;

    for (cand_idx, strat) in CANDIDATE_STRATEGIES.iter().enumerate() {
        let (buildings, courtyard_poly, courtyard_area_m2) = generate_block_candidate(
            block,
            &block_edges,
            block_bounds,
            &pool,
            strat,
            cand_idx,
            seed_hash,
            plan,
            all_streets,
            street_geoms,
            catalog_map,
            global_obbs,
            field,
            surface,
            v07_rowhouse_gap_override_m,
            roof_eave_ratio,
        );

        let (score, unassigned_void_m2, block_cov_01, roof_cov_01) = evaluate_block_candidate(
            block,
            &block_edges,
            block_area_m2,
            &buildings,
            courtyard_area_m2,
            strat,
            cand_idx,
            plan,
            street_geoms,
            global_obbs,
        );

        let is_better = match &best_result {
            None => true,
            Some((best_s, _, _, _, _, _, _)) => {
                // Strict preference for zero hard violations (`O == 0`).
                let cur_clean = score.o <= 1e-9;
                let best_clean = best_s.o <= 1e-9;
                if cur_clean != best_clean {
                    cur_clean
                } else {
                    score.total_j > best_s.total_j + 1e-9
                        || ((score.total_j - best_s.total_j).abs() <= 1e-9
                            && (score.c_f > best_s.c_f + 1e-9
                                || ((score.c_f - best_s.c_f).abs() <= 1e-9
                                    && (score.e < best_s.e - 1e-9
                                        || ((score.e - best_s.e).abs() <= 1e-9
                                            && cand_idx < best_s.candidate_index)))))
                }
            }
        };

        if is_better {
            best_result = Some((
                score,
                buildings,
                courtyard_poly,
                courtyard_area_m2,
                unassigned_void_m2,
                block_cov_01,
                roof_cov_01,
            ));
        }
    }

    let (
        winning_score,
        mut buildings,
        courtyard_polygon_xz,
        courtyard_area_m2,
        unassigned_void_area_m2,
        block_frontage_coverage_01,
        roof_coverage_01,
    ) = best_result.expect("at least one candidate strategy evaluated");

    buildings.sort_by(|a, b| a.envelope.placement_id.cmp(&b.envelope.placement_id));

    SolvedUrbanBlock {
        block_id: block.id.clone(),
        district_id: block.district_id.clone(),
        is_rowhouse_block: block.is_rowhouse_block,
        side_gap_m: block.side_gap_m,
        elevation_band_m: block.elevation_band_m,
        roof_palette: block.roof_palette.clone(),
        wall_palette: block.wall_palette.clone(),
        winning_score,
        candidates_evaluated: CANDIDATE_STRATEGIES.len(),
        buildings,
        courtyard_polygon_xz,
        courtyard_area_m2,
        unassigned_void_area_m2,
        block_frontage_coverage_01,
        roof_coverage_01,
    }
}

fn identify_block_street_edges(
    block: &UrbanBlockSpec,
    street_geoms: &[StreetPolyline2D],
    street_idx_by_id: &BTreeMap<&str, usize>,
) -> Vec<BlockStreetEdge> {
    let poly = &block.polygon_xz;
    let n = poly.len();
    if n < 3 {
        return Vec::new();
    }
    let signed_area = polygon_signed_area_xz(poly);
    let preferred_idxs: BTreeSet<usize> = block
        .street_edge_ids
        .iter()
        .filter_map(|id| street_idx_by_id.get(id.as_str()).copied())
        .collect();

    let mut out = Vec::new();
    for i in 0..n {
        let p0 = poly[i];
        let p1 = poly[(i + 1) % n];
        let dx = p1[0] - p0[0];
        let dz = p1[1] - p0[1];
        let len_m = (dx * dx + dz * dz).sqrt();
        if len_m < 8.0 {
            continue;
        }
        let tan = [dx / len_m, dz / len_m];
        let mut nx = if signed_area >= 0.0 { tan[1] } else { -tan[1] };
        let mut nz = if signed_area >= 0.0 { -tan[0] } else { tan[0] };
        let mid = [0.5 * (p0[0] + p1[0]), 0.5 * (p0[1] + p1[1])];
        let eps = 0.08_f64.min(0.25 * len_m);
        if point_in_polygon_xz(mid[0] + nx * eps, mid[1] + nz * eps, poly) {
            nx = -nx;
            nz = -nz;
        }
        let outward = [nx, nz];
        let inward = [-nx, -nz];

        let q1 = [p0[0] + 0.25 * dx, p0[1] + 0.25 * dz];
        let q3 = [p0[0] + 0.75 * dx, p0[1] + 0.75 * dz];

        let mut best: Option<(bool, f64, usize, i8)> = None;
        for (st_idx, sg) in street_geoms.iter().enumerate() {
            let (d_mid, _, _, side_mid, st_tan, _) = sg.project_point(mid);
            let (d_q1, _, _, _, _, _) = sg.project_point(q1);
            let (d_q3, _, _, _, _, _) = sg.project_point(q3);
            let avg_d = (d_mid + d_q1 + d_q3) / 3.0;
            if avg_d > V06_STREET_EDGE_FRONT_REACH_M {
                continue;
            }
            let align = (tan[0] * st_tan[0] + tan[1] * st_tan[1]).abs();
            if align < 0.72 {
                continue;
            }
            let is_pref = preferred_idxs.contains(&st_idx);
            let side_sign = if side_mid >= 0.0 { 1 } else { -1 };
            let better = match best {
                None => true,
                Some((bp, bd, bi, _)) => {
                    (is_pref && !bp)
                        || (is_pref == bp
                            && (avg_d < bd - 1e-6
                                || ((avg_d - bd).abs() <= 1e-6 && st_idx < bi)))
                }
            };
            if better {
                best = Some((is_pref, avg_d, st_idx, side_sign));
            }
        }

        if let Some((_, _, street_idx, _)) = best {
            out.push(BlockStreetEdge {
                edge_idx: i,
                p0,
                len_m,
                tan,
                outward,
                inward,
                street_idx,
                street_id: street_geoms[street_idx].id.clone(),
            });
        }
    }

    // Sort primary longer contour/E-W edges ahead of shorter cross edges deterministically.
    out.sort_by(|a, b| {
        b.len_m
            .total_cmp(&a.len_m)
            .then_with(|| a.edge_idx.cmp(&b.edge_idx))
    });
    out
}

fn build_block_catalog_pool(
    block: &UrbanBlockSpec,
    catalog_map: &BTreeMap<String, AssetEnvelopeSpec>,
) -> Vec<CatalogCandidate> {
    let mut pool = Vec::new();
    let max_allow_w = block.frontage_range_m[1].max(16.0) + 1.5;

    for aid in &block.allowed_asset_ids {
        let Some(env) = catalog_map.get(aid.as_str()) else {
            continue;
        };
        if !matches!(
            env.category,
            AssetCategory::Residential
                | AssetCategory::Commercial
                | AssetCategory::Civic
                | AssetCategory::CitadelStructure
        ) {
            continue;
        }
        let [w, h, d] = env.real_bounds_m;
        // Skip monumental >20m civic halls/spires from normal perimeter lot packing;
        // those belong to CitadelCluster or explicit anchor_envelopes.
        if w > max_allow_w || d > max_allow_w || h > 18.0 {
            continue;
        }
        let storeys = infer_storeys(h, block.story_range);
        let is_corner = env.category == AssetCategory::Commercial
            || env.category == AssetCategory::Civic
            || aid.contains("corner")
            || aid.contains("arcade")
            || aid.contains("tavern")
            || aid.contains("market")
            || aid.contains("guild");

        pool.push(CatalogCandidate {
            asset_id: env.asset_id.clone(),
            facade_w: w,
            depth_d: d,
            height_m: h,
            raw_bounds: env.real_bounds_m,
            storeys,
            rotated_90: false,
            is_corner_capable: is_corner,
        });

        // If non-square and rotated orientation fits well, also allow exact 90-degree rotated
        // placement (still 100% isotropic uniform_scale = 1.0!).
        if (w - d).abs() > 0.75 && d >= 7.5 && d <= max_allow_w && w <= max_allow_w {
            pool.push(CatalogCandidate {
                asset_id: env.asset_id.clone(),
                facade_w: d,
                depth_d: w,
                height_m: h,
                raw_bounds: env.real_bounds_m,
                storeys,
                rotated_90: true,
                is_corner_capable: is_corner,
            });
        }
    }

    // Fallback: if all allowed assets were unusually large, keep unrotated allowed assets.
    if pool.is_empty() {
        for aid in &block.allowed_asset_ids {
            if let Some(env) = catalog_map.get(aid.as_str()) {
                let [w, h, d] = env.real_bounds_m;
                pool.push(CatalogCandidate {
                    asset_id: env.asset_id.clone(),
                    facade_w: w,
                    depth_d: d,
                    height_m: h,
                    raw_bounds: env.real_bounds_m,
                    storeys: infer_storeys(h, block.story_range),
                    rotated_90: false,
                    is_corner_capable: true,
                });
            }
        }
    }

    pool
}

#[allow(clippy::too_many_arguments)]
fn generate_block_candidate(
    block: &UrbanBlockSpec,
    block_edges: &[BlockStreetEdge],
    block_bounds: (f64, f64, f64, f64),
    pool: &[CatalogCandidate],
    strat: &CandidateStrategy,
    cand_idx: usize,
    seed_hash: u64,
    plan: &UrbanBlocksPlan,
    _all_streets: &[StreetFrontageSpec],
    street_geoms: &[StreetPolyline2D],
    catalog_map: &BTreeMap<String, AssetEnvelopeSpec>,
    global_obbs: &[Obb2D],
    field: Option<&dyn MacroField>,
    surface: Option<&dyn SiteSurface>,
    v07_rowhouse_gap_override_m: f64,
    roof_eave_ratio: f64,
) -> (Vec<SolvedBuildingEnvelope>, Option<Vec<[f64; 2]>>, f64) {
    let mut placed: Vec<SolvedBuildingEnvelope> = Vec::new();
    let mut local_obbs: Vec<Obb2D> = Vec::new();
    let mut seq: usize = 0;
    let clamped_eave_ratio = roof_eave_ratio.clamp(0.55, 0.78);

    // 1. Preserve explicit authored anchor envelopes first (with exact catalog bounds).
    for anc in &block.anchor_envelopes {
        if let Some(env_spec) = catalog_map.get(anc.entry_id.as_str()) {
            if let Some(obb) = Obb2D::from_quad(&anc.footprint_xz) {
                let mut adj_anc = anc.clone();
                let height_m = env_spec.height_m();
                // Ensure ridge height honors actual catalog height & sightline clearance.
                let min_h_clear = min_sightline_clearance_for_obb(&obb, &plan.visual_corridors);
                if let Some(hc) = min_h_clear {
                    if adj_anc.floor_y_m + height_m > hc {
                        adj_anc.floor_y_m = quantize_elev_m(
                            (hc - height_m).clamp(block.elevation_band_m[0], block.elevation_band_m[1]),
                        );
                    }
                }
                adj_anc.ridge_y_m = adj_anc.floor_y_m + height_m;
                adj_anc.eave_y_m = adj_anc.floor_y_m + height_m * clamped_eave_ratio;

                let road_ok = !obb_encroaches_any_street(&obb, street_geoms);
                let overlap_ok = !obb_overlaps_any(&obb, global_obbs)
                    && !obb_overlaps_any(&obb, &local_obbs);
                let pv_ok = !obb_intrudes_protected(
                    &obb,
                    adj_anc.floor_y_m,
                    adj_anc.ridge_y_m,
                    &plan.protected_volumes,
                );
                let sight_ok = min_h_clear
                    .map(|hc| adj_anc.ridge_y_m <= hc + 1e-4)
                    .unwrap_or(true);

                if road_ok && overlap_ok && pv_ok && sight_ok {
                    let yaw = axis_to_yaw_deg([-obb.axis_v[0], -obb.axis_v[1]]);
                    let ridge_dir = canonicalize_ridge_dir(obb.axis_u);
                    let (st_dist, st_side) = street_geoms
                        .iter()
                        .find(|s| s.id == adj_anc.street_edge_id)
                        .map(|s| {
                            let (ed, _, _, side, _, _) =
                                s.project_point([adj_anc.entrance_xyz[0], adj_anc.entrance_xyz[2]]);
                            (ed, if side >= 0.0 { 1 } else { -1 })
                        })
                        .unwrap_or((1.0, 1));
                    let (nat_y, _eng_y) = sample_terrain_heights(
                        obb.center[0],
                        obb.center[1],
                        block,
                        block_bounds,
                        None,
                        field,
                        surface,
                    );
                    let (signed_cut_fill_m, fill_depth_m, cut_depth_m, support_mode) =
                        classify_signed_foundation(adj_anc.floor_y_m, nat_y);
                    local_obbs.push(obb);
                    placed.push(SolvedBuildingEnvelope {
                        envelope: adj_anc,
                        district_id: block.district_id.clone(),
                        typology: BuildingTypology::Anchor,
                        roof_form: RoofForm::HipCorner,
                        yaw_deg: yaw,
                        ridge_direction_xz: ridge_dir,
                        catalog_bounds_m: env_spec.real_bounds_m,
                        uniform_scale: 1.0,
                        facade_width_m: 2.0 * obb.half_u,
                        depth_m: 2.0 * obb.half_v,
                        storeys: infer_storeys(height_m, block.story_range),
                        terrace_step_index: 0,
                        street_side: st_side,
                        entrance_to_street_m: st_dist,
                        foundation_depth_m: signed_cut_fill_m,
                        signed_cut_fill_m,
                        fill_depth_m,
                        cut_depth_m,
                        support_mode,
                        roof_palette: block.roof_palette.clone(),
                        wall_palette: block.wall_palette.clone(),
                    });
                }
            }
        }
    }

    // 2. Order perimeter street edges for this candidate strategy.
    let mut edge_order: Vec<&BlockStreetEdge> = block_edges.iter().collect();
    if strat.reverse_edge_order && edge_order.len() > 1 {
        edge_order.reverse();
    }

    let side_gap = if block.is_rowhouse_block {
        if v07_rowhouse_gap_override_m > 1e-6 {
            v07_rowhouse_gap_override_m.clamp(
                V07_ROWHOUSE_CLEAR_SPACING_MIN_M,
                V07_ROWHOUSE_CLEAR_SPACING_MAX_M,
            )
        } else {
            V06_ROWHOUSE_SIDE_GAP_M
        }
    } else {
        block
            .side_gap_m
            .clamp(V06_DETACHED_GAP_MIN_M, V06_DETACHED_GAP_MAX_M)
    };

    // Preferred asset lists for this strategy.
    let mut ordered_pool: Vec<&CatalogCandidate> = pool.iter().collect();
    if strat.prefer_low_profile {
        ordered_pool.sort_by(|a, b| {
            a.height_m
                .total_cmp(&b.height_m)
                .then_with(|| a.asset_id.cmp(&b.asset_id))
        });
    } else {
        // Favor unrotated primary frontage assets first, then deterministic rotation by phase.
        ordered_pool.sort_by(|a, b| {
            a.rotated_90
                .cmp(&b.rotated_90)
                .then_with(|| b.facade_w.total_cmp(&a.facade_w))
                .then_with(|| a.asset_id.cmp(&b.asset_id))
        });
    }
    let mut low_profile_pool: Vec<&CatalogCandidate> = pool.iter().collect();
    low_profile_pool.sort_by(|a, b| {
        a.height_m
            .total_cmp(&b.height_m)
            .then_with(|| a.facade_w.total_cmp(&b.facade_w))
            .then_with(|| a.asset_id.cmp(&b.asset_id))
    });
    let mut corner_pool: Vec<&CatalogCandidate> = pool
        .iter()
        .filter(|c| c.is_corner_capable && !c.rotated_90)
        .collect();
    corner_pool.sort_by(|a, b| {
        b.facade_w
            .total_cmp(&a.facade_w)
            .then_with(|| a.asset_id.cmp(&b.asset_id))
    });
    if corner_pool.is_empty() {
        corner_pool = ordered_pool.clone();
    }

    // 3. Populate streetwall along every street-facing perimeter edge.
    let target_edge_cov =
        (f64::from(block.frontage_coverage_target) + strat.density_bias).clamp(0.75, 0.87);

    for (e_ord_idx, edge) in edge_order.iter().enumerate() {
        let sg = &street_geoms[edge.street_idx];
        let mut cursor_u = 0.0_f64;
        let max_u = edge.len_m;
        let mut cluster_run_m = 0.0_f64;
        let mut edge_covered_m = 0.0_f64;
        let mut buildings_on_edge = 0usize;

        // Insert periodic stepped pedestrian stair-alleys between contiguous rowhouse clusters
        // (3-4 houses = ~36-46 m) so every core street achieves >= 70% continuous facade coverage
        // (and 72%-88% in v0.6) while preserving explicit pedestrian alleyways and courtyard access.
        let alley_trigger_m = if block.is_rowhouse_block {
            34.0 + ((seed_hash.wrapping_add(e_ord_idx as u64) % 3) as f64) * 5.0
        } else {
            f64::INFINITY
        };
        let alley_width_m = if v07_rowhouse_gap_override_m > 1e-6 {
            4.0_f64
        } else {
            6.5_f64
        };

        let mut step_guard = 0usize;
        while cursor_u + 7.5 <= max_u + 1e-6 && step_guard < 64 {
            step_guard += 1;
            let remaining_u = max_u - cursor_u;

            if block.is_rowhouse_block
                && cluster_run_m >= alley_trigger_m
                && remaining_u > alley_width_m + 9.5
            {
                cursor_u += alley_width_m;
                cluster_run_m = 0.0;
                continue;
            }
            // Prevent overshooting block target coverage on uncrossed long edges.
            if block.is_rowhouse_block
                && buildings_on_edge >= 2
                && (edge_covered_m / max_u) >= target_edge_cov + 0.015
            {
                break;
            }

            let is_corner_slot = strat.prefer_corner_shops
                && block.is_rowhouse_block
                && buildings_on_edge == 0
                && (block_edges.len() >= 2 || max_u >= 65.0);

            let mut tried_assets: Vec<&CatalogCandidate> = Vec::with_capacity(ordered_pool.len() + 4);
            if is_corner_slot {
                let c_start =
                    (seed_hash as usize + strat.phase_shift + e_ord_idx) % corner_pool.len();
                for k in 0..corner_pool.len() {
                    tried_assets.push(corner_pool[(c_start + k) % corner_pool.len()]);
                }
            }
            let p_start = (seed_hash as usize
                + strat.phase_shift * 3
                + e_ord_idx * 5
                + buildings_on_edge)
                % ordered_pool.len().max(1);
            for k in 0..ordered_pool.len() {
                tried_assets.push(ordered_pool[(p_start + k) % ordered_pool.len()]);
            }
            for lp in &low_profile_pool {
                tried_assets.push(lp);
            }

            let mut placed_this_step = false;
            for cand in tried_assets {
                if cand.facade_w > remaining_u + 0.05 {
                    continue;
                }
                // Check if placing this candidate keeps us inside block and clear of all obstacles.
                let center_u = cursor_u + 0.5 * cand.facade_w;
                let center_v = 0.5 * cand.depth_d + 0.15; // slight 15 cm architectural curb setback
                let cx = edge.p0[0] + edge.tan[0] * center_u + edge.inward[0] * center_v;
                let cz = edge.p0[1] + edge.tan[1] * center_u + edge.inward[1] * center_v;

                let obb = Obb2D::new([cx, cz], edge.tan, edge.inward, cand.facade_w, cand.depth_d);

                if !obb_inside_polygon(&obb, &block.polygon_xz, 0.25) {
                    continue;
                }
                if obb_overlaps_any(&obb, global_obbs) || obb_overlaps_any(&obb, &local_obbs) {
                    continue;
                }
                if obb_encroaches_any_street(&obb, street_geoms) {
                    continue;
                }

                // Compute doorstep-aligned hillside floor elevation against real SiteSurface / MacroField.
                let front_mid = [
                    edge.p0[0] + edge.tan[0] * center_u + edge.inward[0] * 0.15,
                    edge.p0[1] + edge.tan[1] * center_u + edge.inward[1] * 0.15,
                ];
                let (ent_dist, _, _, st_side_f, _, street_y) = sg.project_point(front_mid);
                let (nat_y, eng_y) = sample_terrain_heights(
                    cx,
                    cz,
                    block,
                    block_bounds,
                    Some(street_y),
                    field,
                    surface,
                );
                let preferred_y = (street_y + 0.25 + strat.elev_step_bias_m)
                    .clamp(block.elevation_band_m[0], block.elevation_band_m[1]);
                let mut floor_y = quantize_elev_m(preferred_y);

                // Sightline hard gate: step down within block elevation band if needed!
                if let Some(h_clear) = min_sightline_clearance_for_obb(&obb, &plan.visual_corridors)
                {
                    if floor_y + cand.height_m > h_clear {
                        let max_floor = quantize_elev_m_floor(h_clear - cand.height_m);
                        if max_floor >= block.elevation_band_m[0] - 1e-6 {
                            floor_y = max_floor.min(block.elevation_band_m[1]);
                        } else {
                            continue;
                        }
                    }
                }

                let ridge_y = floor_y + cand.height_m;
                let eave_y = floor_y + cand.height_m * clamped_eave_ratio;

                if obb_intrudes_protected(&obb, floor_y, ridge_y, &plan.protected_volumes) {
                    continue;
                }

                // Preserve signed cut/fill relative to natural S0 terrain (positive fill, negative cut),
                // and guard engineered plinth/cut depth separately without collapsing sign with `abs()`.
                let (signed_cut_fill_m, fill_depth_m, cut_depth_m, support_mode) =
                    classify_signed_foundation(floor_y, nat_y);
                let eng_delta_m = floor_y - eng_y;
                if eng_delta_m > V06_MAX_PLINTH_DEPTH_M || -eng_delta_m > V07_MAX_CUT_DEPTH_M {
                    continue;
                }

                let typology = if is_corner_slot {
                    BuildingTypology::CornerShop
                } else if block.is_rowhouse_block {
                    BuildingTypology::Rowhouse
                } else {
                    BuildingTypology::DetachedHouse
                };
                let roof_form = if is_corner_slot {
                    RoofForm::HipCorner
                } else if block.is_rowhouse_block {
                    RoofForm::PitchedContourAligned
                } else {
                    RoofForm::SteppedGable
                };

                seq += 1;
                let placement_id = format!("{}_e{}_b{:03}", block.id, edge.edge_idx, seq);
                let yaw_deg = axis_to_yaw_deg(edge.outward);
                let ridge_dir = canonicalize_ridge_dir(edge.tan);
                let st_side = if st_side_f >= 0.0 { 1 } else { -1 };

                local_obbs.push(obb);
                placed.push(SolvedBuildingEnvelope {
                    envelope: BuildingEnvelopeSpec {
                        placement_id,
                        block_id: block.id.clone(),
                        footprint_xz: obb.corners.to_vec(),
                        floor_y_m: floor_y,
                        eave_y_m: eave_y,
                        ridge_y_m: ridge_y,
                        entrance_xyz: [front_mid[0], floor_y, front_mid[1]],
                        street_edge_id: edge.street_id.clone(),
                        entry_id: cand.asset_id.clone(),
                        lod_group: lod_group_for_typology(typology),
                    },
                    district_id: block.district_id.clone(),
                    typology,
                    roof_form,
                    yaw_deg,
                    ridge_direction_xz: ridge_dir,
                    catalog_bounds_m: cand.raw_bounds,
                    uniform_scale: 1.0,
                    facade_width_m: cand.facade_w,
                    depth_m: cand.depth_d,
                    storeys: cand.storeys,
                    terrace_step_index: 0,
                    street_side: st_side,
                    entrance_to_street_m: ent_dist,
                    foundation_depth_m: signed_cut_fill_m,
                    signed_cut_fill_m,
                    fill_depth_m,
                    cut_depth_m,
                    support_mode,
                    roof_palette: block.roof_palette.clone(),
                    wall_palette: block.wall_palette.clone(),
                });

                cursor_u += cand.facade_w + side_gap;
                cluster_run_m += cand.facade_w + side_gap;
                edge_covered_m += cand.facade_w;
                buildings_on_edge += 1;
                placed_this_step = true;
                break;
            }

            if !placed_this_step {
                // Advance cleanly past corner obstruction (e.g., perpendicular street corner building).
                cursor_u += 2.0;
                cluster_run_m = 0.0;
            }
        }
    }

    // 4. Plan interior semi-private courtyard & populate stepped terraced roof ribbons /
    //    courtyard townhouses on deep hillside blocks (`depth >= 30 m`) so roof sea is dense
    //    and no bare unassigned flat void exceeds 250 m^2!
    let (min_x, min_z, max_x, max_z) = block_bounds;
    let span_x = max_x - min_x;
    let span_z = max_z - min_z;
    let block_area_m2 = (span_x * span_z).max(1.0);

    // Determine which perimeter sides face streets before placing the interior courtyard pocket
    // so single-street hillside blocks shift their planned courtyard cleanly away from the
    // streetwall rather than colliding with the front-row shophouses!
    let mut has_west_street = false;
    let mut has_east_street = false;
    let mut has_north_street = false;
    let mut has_south_street = false;
    for edge in block_edges {
        if edge.outward[0] < -0.6 {
            has_west_street = true;
        } else if edge.outward[0] > 0.6 {
            has_east_street = true;
        } else if edge.outward[1] < -0.6 {
            has_north_street = true;
        } else if edge.outward[1] > 0.6 {
            has_south_street = true;
        }
    }

    // Reserve a planned civic courtyard pocket inside the block (clamped <= 190 m^2
    // so it reads as an intimate courtyard garden rather than a parking lot!).
    let (courtyard_poly, courtyard_obb, courtyard_area_m2) = if block.courtyard_ratio > 0.05
        && span_x >= 32.0
        && span_z >= 26.0
    {
        let desired_area = (block_area_m2 * f64::from(block.courtyard_ratio)).min(190.0);
        let cw = desired_area.sqrt().clamp(8.5, (span_x - 20.0).max(8.5));
        let max_cd = if has_north_street && has_south_street {
            (span_z - 21.0).max(6.0)
        } else {
            (span_z - 14.5).max(6.0)
        };
        let cd = (desired_area / cw).clamp(6.0, max_cd);
        let cx = 0.5 * (min_x + max_x);
        let cz = if has_south_street && !has_north_street {
            min_z + 0.5 * cd + 2.5
        } else if has_north_street && !has_south_street {
            max_z - 0.5 * cd - 2.5
        } else {
            0.5 * (min_z + max_z)
        };
        let c_obb = Obb2D::new([cx, cz], [1.0, 0.0], [0.0, -1.0], cw, cd);
        if obb_inside_polygon(&c_obb, &block.polygon_xz, -0.5)
            && !obb_overlaps_any(&c_obb, &local_obbs)
        {
            (Some(c_obb.corners.to_vec()), Some(c_obb), cw * cd)
        } else {
            (None, None, 0.0)
        }
    } else {
        (None, None, 0.0)
    };

    // Populate stepped interior contour-parallel roof ribbons & courtyard townhouses!
    let primary_street_id = block_edges
        .first()
        .map(|e| e.street_id.clone())
        .or_else(|| block.street_edge_ids.first().cloned())
        .unwrap_or_default();

    let mut ribbon_pool: Vec<&CatalogCandidate> = if strat.prefer_compact_ribbon {
        let mut v: Vec<&CatalogCandidate> = pool.iter().filter(|c| c.depth_d <= 10.8).collect();
        v.sort_by(|a, b| {
            a.depth_d
                .total_cmp(&b.depth_d)
                .then_with(|| a.height_m.total_cmp(&b.height_m))
                .then_with(|| a.asset_id.cmp(&b.asset_id))
        });
        v
    } else {
        low_profile_pool.clone()
    };
    if ribbon_pool.is_empty() {
        ribbon_pool = low_profile_pool.clone();
    }

    let margin_west = if has_west_street { 12.0 } else { 1.5 };
    let margin_east = if has_east_street { 12.0 } else { 1.5 };
    let margin_north = if has_north_street { 11.5 } else { 1.5 };
    let margin_south = if has_south_street { 11.5 } else { 1.5 };

    let avail_inner_x = span_x - margin_west - margin_east;
    let avail_inner_z = span_z - margin_north - margin_south;

    if avail_inner_z >= 9.0 && avail_inner_x >= 14.0 && !ribbon_pool.is_empty() {
        let row_step_z = 11.5_f64;
        let inner_z_south = max_z - margin_south;
        let inner_z_north = min_z + margin_north;
        let mut row_idx: u8 = 1;
        let mut cur_z = inner_z_south - 4.75;

        while cur_z >= inner_z_north + 4.25 && row_idx <= 3 {
            let mut cur_x = min_x + margin_west;
            let row_end_x = max_x - margin_east;
            let mut row_slot = 0usize;

            while cur_x + 8.5 <= row_end_x {
                let p_idx = (seed_hash as usize
                    + cand_idx * 7
                    + (row_idx as usize) * 3
                    + row_slot)
                    % ribbon_pool.len();
                let mut placed_interior = false;

                for try_k in 0..ribbon_pool.len() {
                    let cand = ribbon_pool[(p_idx + try_k) % ribbon_pool.len()];
                    let cx = cur_x + 0.5 * cand.facade_w;
                    let cz = cur_z;
                    if cur_x + cand.facade_w > row_end_x + 0.2 {
                        continue;
                    }
                    // Ridge oriented parallel to E-W hillside contour (+X), facing south (+Z) down the slope.
                    let obb = Obb2D::new([cx, cz], [1.0, 0.0], [0.0, -1.0], cand.facade_w, cand.depth_d);

                    if !obb_inside_polygon(&obb, &block.polygon_xz, 0.0) {
                        continue;
                    }
                    if let Some(c_obb) = courtyard_obb {
                        if obb.overlaps(&c_obb, 0.5) {
                            continue;
                        }
                    }
                    if obb_overlaps_any(&obb, global_obbs) || obb_overlaps_any(&obb, &local_obbs) {
                        continue;
                    }
                    if obb_encroaches_any_street(&obb, street_geoms) {
                        continue;
                    }

                    let (nat_y, eng_y) =
                        sample_terrain_heights(cx, cz, block, block_bounds, None, field, surface);
                    let stepped_target_y = (eng_y + f64::from(row_idx) * 0.5 + strat.elev_step_bias_m)
                        .clamp(block.elevation_band_m[0], block.elevation_band_m[1]);
                    let mut floor_y = quantize_elev_m(stepped_target_y);

                    if let Some(h_clear) =
                        min_sightline_clearance_for_obb(&obb, &plan.visual_corridors)
                    {
                        if floor_y + cand.height_m > h_clear {
                            let max_floor = quantize_elev_m_floor(h_clear - cand.height_m);
                            if max_floor >= block.elevation_band_m[0] - 1e-6 {
                                floor_y = max_floor.min(block.elevation_band_m[1]);
                            } else {
                                continue;
                            }
                        }
                    }

                    let ridge_y = floor_y + cand.height_m;
                    let eave_y = floor_y + cand.height_m * clamped_eave_ratio;
                    if obb_intrudes_protected(&obb, floor_y, ridge_y, &plan.protected_volumes) {
                        continue;
                    }
                    let (signed_cut_fill_m, fill_depth_m, cut_depth_m, support_mode) =
                        classify_signed_foundation(floor_y, nat_y);
                    let eng_delta_m = floor_y - eng_y;
                    if eng_delta_m > V06_MAX_PLINTH_DEPTH_M || -eng_delta_m > V07_MAX_CUT_DEPTH_M {
                        continue;
                    }

                    let near_courtyard = courtyard_obb
                        .map(|c| obb.distance_to(&c) <= 8.0)
                        .unwrap_or(false);
                    let typology = if near_courtyard {
                        BuildingTypology::CourtyardTownhouse
                    } else {
                        BuildingTypology::TerracedRoofRibbon
                    };
                    let roof_form = if near_courtyard {
                        RoofForm::CourtyardShed
                    } else {
                        RoofForm::PitchedContourAligned
                    };

                    let entrance_pt = [cx, cz + 0.5 * cand.depth_d];
                    let nearest_st = nearest_street_for_point(entrance_pt, street_geoms);

                    seq += 1;
                    let placement_id = format!("{}_r{}_b{:03}", block.id, row_idx, seq);
                    local_obbs.push(obb);
                    placed.push(SolvedBuildingEnvelope {
                        envelope: BuildingEnvelopeSpec {
                            placement_id,
                            block_id: block.id.clone(),
                            footprint_xz: obb.corners.to_vec(),
                            floor_y_m: floor_y,
                            eave_y_m: eave_y,
                            ridge_y_m: ridge_y,
                            entrance_xyz: [entrance_pt[0], floor_y, entrance_pt[1]],
                            street_edge_id: nearest_st
                                .as_ref()
                                .map(|(id, _, _)| id.clone())
                                .unwrap_or_else(|| primary_street_id.clone()),
                            entry_id: cand.asset_id.clone(),
                            lod_group: lod_group_for_typology(typology),
                        },
                        district_id: block.district_id.clone(),
                        typology,
                        roof_form,
                        yaw_deg: 0.0,
                        ridge_direction_xz: [1.0, 0.0],
                        catalog_bounds_m: cand.raw_bounds,
                        uniform_scale: 1.0,
                        facade_width_m: cand.facade_w,
                        depth_m: cand.depth_d,
                        storeys: cand.storeys,
                        terrace_step_index: row_idx,
                        street_side: nearest_st.as_ref().map(|(_, _, s)| *s).unwrap_or(1),
                        entrance_to_street_m: nearest_st.as_ref().map(|(_, d, _)| *d).unwrap_or(12.0),
                        foundation_depth_m: signed_cut_fill_m,
                        signed_cut_fill_m,
                        fill_depth_m,
                        cut_depth_m,
                        support_mode,
                        roof_palette: block.roof_palette.clone(),
                        wall_palette: block.wall_palette.clone(),
                    });

                    cur_x += cand.facade_w + side_gap;
                    row_slot += 1;
                    placed_interior = true;
                    break;
                }

                if !placed_interior {
                    cur_x += 4.0;
                }
            }

            cur_z -= row_step_z;
            row_idx += 1;
        }
    }

    (placed, courtyard_poly, courtyard_area_m2)
}

#[allow(clippy::too_many_arguments)]
fn evaluate_block_candidate(
    block: &UrbanBlockSpec,
    block_edges: &[BlockStreetEdge],
    block_area_m2: f64,
    buildings: &[SolvedBuildingEnvelope],
    courtyard_area_m2: f64,
    strat: &CandidateStrategy,
    cand_idx: usize,
    plan: &UrbanBlocksPlan,
    street_geoms: &[StreetPolyline2D],
    global_obbs: &[Obb2D],
) -> (ObjectiveScoreBreakdown, f64, f32, f32) {
    // 1. C_f: Honest real facade coverage along ALL street-facing edges of this block.
    let mut avail_edge_m = 0.0_f64;
    let mut covered_edge_m = 0.0_f64;
    let obbs: Vec<Obb2D> = buildings
        .iter()
        .filter_map(|b| Obb2D::from_quad(&b.envelope.footprint_xz))
        .collect();

    for edge in block_edges {
        avail_edge_m += edge.len_m;
        let mut spans: Vec<(f64, f64)> = Vec::new();
        for (b, obb) in buildings.iter().zip(obbs.iter()) {
            // Check proximity of building to this block perimeter edge.
            let mid_rx = obb.center[0] - edge.p0[0];
            let mid_rz = obb.center[1] - edge.p0[1];
            let perp = mid_rx * edge.inward[0] + mid_rz * edge.inward[1];
            let half_along = obb.half_u * (obb.axis_u[0] * edge.tan[0] + obb.axis_u[1] * edge.tan[1]).abs()
                + obb.half_v * (obb.axis_v[0] * edge.tan[0] + obb.axis_v[1] * edge.tan[1]).abs();
            let half_perp = obb.half_u * (obb.axis_u[0] * edge.inward[0] + obb.axis_u[1] * edge.inward[1]).abs()
                + obb.half_v * (obb.axis_v[0] * edge.inward[0] + obb.axis_v[1] * edge.inward[1]).abs();
            if (perp - half_perp).abs() <= 2.5 {
                let along = mid_rx * edge.tan[0] + mid_rz * edge.tan[1];
                let a = (along - half_along).clamp(0.0, edge.len_m);
                let bb = (along + half_along).clamp(0.0, edge.len_m);
                let _ = b;
                if bb > a + 1e-6 {
                    spans.push((a, bb));
                }
            }
        }
        covered_edge_m += merge_intervals_len_f64(&mut spans);
    }

    let raw_cov = if avail_edge_m > 1e-6 {
        (covered_edge_m / avail_edge_m).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let target_cov = f64::from(block.frontage_coverage_target);
    // Reward hitting [0.72, 0.88] close to block target; penalize under-coverage or walling shut > 0.90.
    let c_f = if (0.72..=0.88).contains(&raw_cov) {
        1.0 - 0.8 * (raw_cov - target_cov).abs()
    } else if raw_cov < 0.72 {
        (raw_cov / 0.72).powi(2) * 0.85
    } else {
        (1.0 - 2.0 * (raw_cov - 0.88)).clamp(0.4, 1.0)
    };

    // 2. C_r: Visible roof-sea continuity (roof area ratio + contour ridge alignment + stepped tiers).
    let total_roof_area: f64 = buildings
        .iter()
        .map(|b| b.facade_width_m * b.depth_m)
        .sum();
    let buildable_area = (block_area_m2 - courtyard_area_m2).max(1.0);
    let roof_fill_ratio = (total_roof_area / buildable_area).clamp(0.0, 1.0);
    let alignment_mean = if buildings.is_empty() {
        0.0
    } else {
        buildings
            .iter()
            .map(|b| {
                // Alignment with primary contour / fronted street direction.
                let r = b.ridge_direction_xz;
                let best_align = block_edges
                    .iter()
                    .map(|e| (r[0] * e.tan[0] + r[1] * e.tan[1]).abs())
                    .fold(r[0].abs(), f64::max);
                best_align.clamp(0.0, 1.0)
            })
            .sum::<f64>()
            / (buildings.len() as f64)
    };
    let distinct_step_tiers: BTreeSet<u8> = buildings.iter().map(|b| b.terrace_step_index).collect();
    let step_bonus = if distinct_step_tiers.len() >= 2 { 0.15 } else { 0.0 };
    let c_r = (0.65 * roof_fill_ratio + 0.35 * alignment_mean + step_bonus).clamp(0.0, 1.0);

    // 3. O & V: Hard violation check (overlaps, road encroachments, protected intrusions, sightlines).
    let mut violations = 0usize;
    let mut sightline_violations = 0usize;
    for (i, (b, obb)) in buildings.iter().zip(obbs.iter()).enumerate() {
        if obb_overlaps_any(obb, global_obbs) {
            violations += 1;
        }
        for other in obbs.iter().skip(i + 1) {
            if obb.overlaps(other, OBB_OVERLAP_EPS_M) {
                violations += 1;
            }
        }
        if obb_encroaches_any_street(obb, street_geoms) {
            violations += 1;
        }
        if obb_intrudes_protected(
            obb,
            b.envelope.floor_y_m,
            b.envelope.ridge_y_m,
            &plan.protected_volumes,
        ) {
            violations += 1;
        }
        if let Some(hc) = min_sightline_clearance_for_obb(obb, &plan.visual_corridors) {
            if b.envelope.ridge_y_m > hc + 1e-4 {
                violations += 1;
                sightline_violations += 1;
            }
        }
    }
    let o = violations as f64;
    let v = if buildings.is_empty() {
        0.0
    } else {
        (1.0 - (sightline_violations as f64) / (buildings.len() as f64)).clamp(0.0, 1.0)
    };

    // 4. A: Entrance-to-street accessibility quality.
    let a = if buildings.is_empty() {
        0.0
    } else {
        buildings
            .iter()
            .map(|b| {
                let d_score = if b.terrace_step_index == 0 {
                    (1.0 - (b.entrance_to_street_m - 2.0).max(0.0) / 10.0).clamp(0.0, 1.0)
                } else {
                    // Interior courtyard / ribbon houses connect via stepped passageways.
                    (1.0 - (b.entrance_to_street_m - 10.0).max(0.0) / 35.0).clamp(0.45, 1.0)
                };
                d_score
            })
            .sum::<f64>()
            / (buildings.len() as f64)
    };

    // 5. G: Unassigned large open flat void penalty (`> 250 m^2`, Astra Section 10.1).
    // Estimate largest contiguous unbuilt non-courtyard open pocket on a 2 m grid inside block.
    let unassigned_void_m2 =
        estimate_max_unassigned_void_m2(&block.polygon_xz, &obbs, courtyard_area_m2, block_area_m2);
    let g = if unassigned_void_m2 > V06_UNASSIGNED_VOID_LIMIT_M2 {
        ((unassigned_void_m2 - V06_UNASSIGNED_VOID_LIMIT_M2) / V06_UNASSIGNED_VOID_LIMIT_M2)
            .clamp(0.0, 4.0)
    } else {
        0.0
    };

    // 6. E: Asymmetric signed cut/fill earthwork & deep foundation penalty.
    let e = if buildings.is_empty() {
        1.0
    } else {
        buildings
            .iter()
            .map(|b| {
                let fill_cost = (b.fill_depth_m / 4.0).clamp(0.0, 2.5);
                let cut_cost = (b.cut_depth_m / 3.2).clamp(0.0, 3.0);
                let cliff_pen = if b.fill_depth_m > V06_MAX_PLINTH_DEPTH_M {
                    5.0 * (b.fill_depth_m - V06_MAX_PLINTH_DEPTH_M)
                } else {
                    0.0
                };
                let cut_pen = if b.cut_depth_m > V07_MAX_CUT_DEPTH_M {
                    5.5 * (b.cut_depth_m - V07_MAX_CUT_DEPTH_M)
                } else {
                    0.0
                };
                fill_cost + cut_cost + cliff_pen + cut_pen
            })
            .sum::<f64>()
            / (buildings.len() as f64)
    };

    let total_j = ObjectiveScoreBreakdown::evaluate_j(
        &plan.objective_weights,
        c_f,
        c_r,
        v,
        a,
        o,
        g,
        e,
    );

    let breakdown = ObjectiveScoreBreakdown {
        strategy: strat.name.to_string(),
        candidate_index: cand_idx,
        c_f,
        c_r,
        v,
        a,
        o,
        g,
        e,
        total_j,
    };
    (
        breakdown,
        unassigned_void_m2,
        raw_cov as f32,
        roof_fill_ratio as f32,
    )
}

// ---------------------------------------------------------------------------
/// Recompute visibility, spacing and interference on the final engineered
/// surface after civil works have resolved the doors and ground elevations.
pub(crate) fn refresh_civil_metrics(
    urban: &mut UrbanBlocksSolution,
    plan: &UrbanBlocksPlan,
    catalog: &[AssetEnvelopeSpec],
    surface: &dyn SiteSurface,
) -> Result<(), SiteError> {
    let canonical = plan.canonicalized();
    let streets = &canonical.street_frontages;
    let geoms = streets
        .iter()
        .map(StreetPolyline2D::from_spec)
        .collect::<Result<Vec<_>, _>>()?;
    let assets = catalog
        .iter()
        .map(|a| (a.asset_id.clone(), a.clone()))
        .collect();
    urban.metrics = compute_urban_blocks_metrics(
        &urban.blocks,
        &urban.buildings,
        streets,
        &geoms,
        &canonical.visual_corridors,
        &canonical.protected_volumes,
        &assets,
        surface,
    );
    Ok(())
}

// ---------------------------------------------------------------------------

// Global Honest Metrics & H3 Roof-Sea Depth Tier Verification
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn compute_urban_blocks_metrics(
    blocks: &[SolvedUrbanBlock],
    buildings: &[SolvedBuildingEnvelope],
    streets: &[StreetFrontageSpec],
    street_geoms: &[StreetPolyline2D],
    visual_corridors: &[VisualCorridorV06Spec],
    protected_volumes: &[ProtectedVolume],
    catalog_map: &BTreeMap<String, AssetEnvelopeSpec>,
    visibility_surface: &dyn SiteSurface,
) -> UrbanBlocksMetrics {
    let mut anchor_count = 0usize;
    let mut corner_shop_count = 0usize;
    let mut rowhouse_count = 0usize;
    let mut detached_house_count = 0usize;
    let mut courtyard_townhouse_count = 0usize;
    let mut terraced_roof_ribbon_count = 0usize;

    let mut non_uniform_scale_violations = 0usize;
    let mut unmatched_catalog_violations = 0usize;
    let mut road_encroachment_count = 0usize;
    let mut sightline_encroachment_count = 0usize;
    let mut protected_volume_encroachment_count = 0usize;

    let obbs: Vec<Obb2D> = buildings
        .iter()
        .filter_map(|b| Obb2D::from_quad(&b.envelope.footprint_xz))
        .collect();

    // Street frontage coverage intervals indexed by `(street_idx, side_sign)` across ALL streets.
    let mut street_intervals: BTreeMap<(usize, i8), Vec<(f64, f64)>> = BTreeMap::new();
    let mut ridge_align_sum = 0.0_f64;

    for (b, obb) in buildings.iter().zip(obbs.iter()) {
        match b.typology {
            BuildingTypology::Anchor => anchor_count += 1,
            BuildingTypology::CornerShop => corner_shop_count += 1,
            BuildingTypology::Rowhouse => rowhouse_count += 1,
            BuildingTypology::DetachedHouse => detached_house_count += 1,
            BuildingTypology::CourtyardTownhouse => courtyard_townhouse_count += 1,
            BuildingTypology::TerracedRoofRibbon => terraced_roof_ribbon_count += 1,
        }

        // Verify strict isotropic 1.0 catalog matching (ZERO non-uniform scaling).
        if (b.uniform_scale - 1.0).abs() > 1e-6 {
            non_uniform_scale_violations += 1;
        }
        if let Some(cat) = catalog_map.get(b.envelope.entry_id.as_str()) {
            let [cw, ch, cd] = cat.real_bounds_m;
            let unrot_match = (b.facade_width_m - cw).abs() <= 0.05
                && (b.depth_m - cd).abs() <= 0.05;
            let rot_match = (b.facade_width_m - cd).abs() <= 0.05
                && (b.depth_m - cw).abs() <= 0.05;
            let height_match = ((b.envelope.ridge_y_m - b.envelope.floor_y_m) - ch).abs() <= 0.05;
            if (!unrot_match && !rot_match) || !height_match {
                non_uniform_scale_violations += 1;
            }
        } else {
            unmatched_catalog_violations += 1;
        }

        if obb_encroaches_any_street(obb, street_geoms) {
            road_encroachment_count += 1;
        }
        if obb_intrudes_protected(
            obb,
            b.envelope.floor_y_m,
            b.envelope.ridge_y_m,
            protected_volumes,
        ) {
            protected_volume_encroachment_count += 1;
        }
        if let Some(hc) = min_sightline_clearance_for_obb(obb, visual_corridors) {
            if b.envelope.ridge_y_m > hc + 1e-4 {
                sightline_encroachment_count += 1;
            }
        }

        // Project every street-adjacent building onto ALL streets it genuinely fronts
        // (corner buildings project their respective facade width onto both intersecting streets!).
        let mut best_ridge_align = b.ridge_direction_xz[0].abs();
        for (st_idx, sg) in street_geoms.iter().enumerate() {
            let (edge_dist, _, arc_s, side_f, st_tan, _) = sg.project_point(obb.center);
            let half_along = obb.half_u
                * (obb.axis_u[0] * st_tan[0] + obb.axis_u[1] * st_tan[1]).abs()
                + obb.half_v * (obb.axis_v[0] * st_tan[0] + obb.axis_v[1] * st_tan[1]).abs();
            let st_normal = [-st_tan[1], st_tan[0]];
            let half_perp = obb.half_u
                * (obb.axis_u[0] * st_normal[0] + obb.axis_u[1] * st_normal[1]).abs()
                + obb.half_v
                    * (obb.axis_v[0] * st_normal[0] + obb.axis_v[1] * st_normal[1]).abs();

            // True facade-to-street distance (subtracting half-depth of building).
            let facade_dist = (edge_dist - half_perp).max(0.0);
            if facade_dist <= 6.5 {
                let side_sign = if side_f >= 0.0 { 1 } else { -1 };
                let a = (arc_s - half_along).clamp(0.0, sg.total_len_m);
                let bb = (arc_s + half_along).clamp(0.0, sg.total_len_m);
                if bb > a + 1e-6 {
                    street_intervals
                        .entry((st_idx, side_sign))
                        .or_default()
                        .push((a, bb));
                }
                let r_align = (b.ridge_direction_xz[0] * st_tan[0]
                    + b.ridge_direction_xz[1] * st_tan[1])
                .abs();
                best_ridge_align = best_ridge_align.max(r_align);
            }
        }
        ridge_align_sum += best_ridge_align;
    }

    // Exact global building-to-building OBB overlap count (must be 0!).
    let mut building_overlap_count = 0usize;
    for i in 0..obbs.len() {
        for j in (i + 1)..obbs.len() {
            if obbs[i].overlaps(&obbs[j], OBB_OVERLAP_EPS_M) {
                building_overlap_count += 1;
            }
        }
    }

    // Honest ALL-SIDES street coverage across EVERY street (both +1 and -1 sides, never skipping empty!).
    let mut per_street_coverage = Vec::with_capacity(streets.len());
    let mut total_covered_m = 0.0_f64;
    let mut total_avail_m = 0.0_f64;
    let mut empty_street_sides = 0usize;

    for (st_idx, (st, sg)) in streets.iter().zip(street_geoms.iter()).enumerate() {
        let len_m = sg.total_len_m;
        let pos_cov = street_intervals
            .get_mut(&(st_idx, 1))
            .map(|v| merge_intervals_len_f64(v).min(len_m))
            .unwrap_or(0.0);
        let neg_cov = street_intervals
            .get_mut(&(st_idx, -1))
            .map(|v| merge_intervals_len_f64(v).min(len_m))
            .unwrap_or(0.0);
        let mut st_empty = 0usize;
        if pos_cov <= 1e-6 {
            st_empty += 1;
        }
        if neg_cov <= 1e-6 {
            st_empty += 1;
        }
        empty_street_sides += st_empty;
        total_covered_m += pos_cov + neg_cov;
        total_avail_m += 2.0 * len_m;

        per_street_coverage.push(StreetFrontageCoverageMetric {
            street_id: st.id.clone(),
            district_id: st.district_id.clone(),
            length_m: len_m,
            width_m: st.width_m,
            is_ceremonial_axis: st.is_ceremonial_axis,
            pos_side_covered_m: pos_cov,
            neg_side_covered_m: neg_cov,
            pos_side_coverage_01: (pos_cov / len_m.max(1e-6)).clamp(0.0, 1.0) as f32,
            neg_side_coverage_01: (neg_cov / len_m.max(1e-6)).clamp(0.0, 1.0) as f32,
            all_sides_coverage_01: ((pos_cov + neg_cov) / (2.0 * len_m.max(1e-6))).clamp(0.0, 1.0)
                as f32,
            empty_side_count: st_empty,
        });
    }

    let core_street_frontage_coverage_01 = if total_avail_m > 1e-6 {
        (total_covered_m / total_avail_m).clamp(0.0, 1.0) as f32
    } else {
        0.0
    };

    // Separate side-gap medians for Rowhouse pairs (`== 0.0 m`) and DetachedHouse pairs (`0.8-2.5 m`).
    let rowhouse_side_gap_median_m = compute_typology_side_gap_median(
        buildings,
        &obbs,
        |t| matches!(t, BuildingTypology::Rowhouse),
        3.5,
    );
    let detached_side_gap_median_m = compute_typology_side_gap_median(
        buildings,
        &obbs,
        |t| matches!(t, BuildingTypology::DetachedHouse),
        5.0,
    );

    let max_unassigned_void_m2 = blocks
        .iter()
        .map(|b| b.unassigned_void_area_m2)
        .fold(0.0_f64, f64::max);

    let roof_depth_tiers = compute_true_visible_roof_depth_tiers(
        buildings,
        visual_corridors,
        visibility_surface,
    );
    let stacked_roof_depth_tiers = roof_depth_tiers.len();

    let ridge_contour_alignment_mean_01 = if buildings.is_empty() {
        0.0
    } else {
        (ridge_align_sum / (buildings.len() as f64)).clamp(0.0, 1.0) as f32
    };

    UrbanBlocksMetrics {
        block_count: blocks.len(),
        building_count: buildings.len(),
        anchor_count,
        corner_shop_count,
        rowhouse_count,
        detached_house_count,
        courtyard_townhouse_count,
        terraced_roof_ribbon_count,
        core_street_frontage_coverage_01,
        total_street_sides: streets.len() * 2,
        empty_street_sides,
        rowhouse_side_gap_median_m,
        detached_side_gap_median_m,
        building_overlap_count,
        road_encroachment_count,
        sightline_encroachment_count,
        protected_volume_encroachment_count,
        non_uniform_scale_violations,
        unmatched_catalog_violations,
        max_unassigned_void_m2,
        stacked_roof_depth_tiers,
        roof_depth_tiers,
        ridge_contour_alignment_mean_01,
        per_street_coverage,
    }
}

fn compute_typology_side_gap_median<F>(
    buildings: &[SolvedBuildingEnvelope],
    obbs: &[Obb2D],
    pred: F,
    max_neighbor_gap_m: f64,
) -> Option<f64>
where
    F: Fn(BuildingTypology) -> bool,
{
    let mut gaps = Vec::new();
    for i in 0..buildings.len() {
        if !pred(buildings[i].typology) {
            continue;
        }
        let mut best_neighbor_gap: Option<f64> = None;
        for j in 0..buildings.len() {
            if i == j || !pred(buildings[j].typology) {
                continue;
            }
            if buildings[i].envelope.block_id != buildings[j].envelope.block_id
                || buildings[i].envelope.street_edge_id != buildings[j].envelope.street_edge_id
                || buildings[i].terrace_step_index != buildings[j].terrace_step_index
            {
                continue;
            }
            // Neighbor must be predominantly side-by-side along facade axis `axis_u`.
            let dx = obbs[j].center[0] - obbs[i].center[0];
            let dz = obbs[j].center[1] - obbs[i].center[1];
            let along = (dx * obbs[i].axis_u[0] + dz * obbs[i].axis_u[1]).abs();
            let across = (dx * obbs[i].axis_v[0] + dz * obbs[i].axis_v[1]).abs();
            if along <= across {
                continue;
            }
            let d = obbs[i].distance_to(&obbs[j]);
            if d <= max_neighbor_gap_m {
                best_neighbor_gap = Some(match best_neighbor_gap {
                    None => d,
                    Some(prev) => prev.min(d),
                });
            }
        }
        if let Some(g) = best_neighbor_gap {
            gaps.push(g);
        }
    }
    if gaps.is_empty() {
        return None;
    }
    gaps.sort_by(|a, b| a.total_cmp(b));
    let mid = gaps.len() / 2;
    if gaps.len() % 2 == 1 {
        Some(gaps[mid])
    } else {
        Some(0.5 * (gaps[mid - 1] + gaps[mid]))
    }
}

/// Lightweight [`SiteSurface`] adapter wrapping a caller-supplied [`MacroField`] so
/// `solve_urban_blocks_with_field` also feeds real terrain into the true 3D depth-buffer solver.
struct MacroFieldSiteSurfaceAdapter<'a> {
    field: &'a dyn MacroField,
}

impl<'a> SiteSurface for MacroFieldSiteSurfaceAdapter<'a> {
    fn sample(&self, x_q: Q, z_q: Q, _layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        let x = q_to_meters(x_q);
        let z = q_to_meters(z_q);
        let s = self.field.sample_macro(x, z);
        let y_q = meters_to_q(s.elevation)?;
        Ok(SiteSample {
            natural_y_q: y_q,
            engineered_y_q: y_q,
            normal: [0.0, 1.0, 0.0],
            slope: s.slope_2m.max(0.0),
            curvature: 0.0,
            moisture: s.wetness.clamp(0.0, 1.0),
            road_distance_m: 100.0,
            shore_distance_m: s.elevation as f32,
            material: SurfaceClass::Limestone,
            owner_id: 1,
            revision: 1,
        })
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        probe.validate()?;
        let s = self.sample(probe.x_q, probe.z_q, probe.layer)?;
        Ok(BearingHit {
            y_q: s.engineered_y_q,
            normal: s.normal,
            material: s.material,
            hit_source: BearingSourceKind::NaturalColumn,
            layer: probe.layer,
            owner_id: 1,
            span_index: 0,
            solid_thickness_q: Q(12_000),
            clearance_above_q: Q::MAX,
            revision: 1,
        })
    }
}

fn classify_signed_foundation(floor_y: f64, nat_y: f64) -> (f64, f64, f64, SupportMode) {
    let signed_delta = floor_y - nat_y;
    let fill_m = signed_delta.max(0.0);
    let cut_m = (-signed_delta).max(0.0);
    let mode = if signed_delta >= 0.0 {
        let drop_q = meters_to_q(fill_m).unwrap_or(Q::ZERO);
        SupportMode::classify_drop_q(drop_q)
    } else if cut_m <= 0.25 {
        SupportMode::EmbeddedFooting
    } else if cut_m <= 3.0 {
        SupportMode::SegmentedRetaining
    } else {
        SupportMode::SemiBasement
    };
    (signed_delta, fill_m, cut_m, mode)
}

// ---------------------------------------------------------------------------
// Deterministic SHA-256 Solution Digest
// ---------------------------------------------------------------------------

pub(crate) fn compute_solution_digest(sol: &UrbanBlocksSolution) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(b"SEED_URBAN_BLOCKS_V6\0");
    h.update(&sol.schema_version.to_le_bytes());
    h.update(&sol.generator_version.to_le_bytes());
    h.update(&(sol.region_id.len() as u32).to_le_bytes());
    h.update(sol.region_id.as_bytes());
    h.update(&sol.world_seed.to_le_bytes());
    h.update(&(sol.buildings.len() as u64).to_le_bytes());

    let hash_f64 = |h: &mut Sha256, v: f64| {
        let bits = if v == 0.0 { 0.0_f64.to_bits() } else { v.to_bits() };
        h.update(&bits.to_le_bytes());
    };

    for b in &sol.buildings {
        h.update(&(b.envelope.placement_id.len() as u32).to_le_bytes());
        h.update(b.envelope.placement_id.as_bytes());
        h.update(&(b.envelope.block_id.len() as u32).to_le_bytes());
        h.update(b.envelope.block_id.as_bytes());
        h.update(&(b.envelope.entry_id.len() as u32).to_le_bytes());
        h.update(b.envelope.entry_id.as_bytes());
        for pt in &b.envelope.footprint_xz {
            hash_f64(&mut h, pt[0]);
            hash_f64(&mut h, pt[1]);
        }
        hash_f64(&mut h, b.envelope.floor_y_m);
        hash_f64(&mut h, b.envelope.eave_y_m);
        hash_f64(&mut h, b.envelope.ridge_y_m);
        hash_f64(&mut h, b.signed_cut_fill_m);
        hash_f64(&mut h, b.yaw_deg);
        hash_f64(&mut h, b.uniform_scale);
        h.update(&[b.storeys, b.terrace_step_index]);
    }
    h.finalize()
}

// ---------------------------------------------------------------------------
// Geometry, Sightline, Void Estimation & Deterministic Hashing Helpers
// ---------------------------------------------------------------------------

fn invalid_blocks(reason: impl Into<String>) -> ReliefError {
    ReliefError::InvalidSitePlan {
        reason: reason.into(),
    }
}

fn deterministic_block_hash(
    world_seed: u64,
    region_id: &str,
    block_id: &str,
    generator_version: u32,
) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325 ^ world_seed;
    for b in region_id.as_bytes() {
        h ^= u64::from(*b);
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    h ^= 0xff;
    for b in block_id.as_bytes() {
        h ^= u64::from(*b);
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    h ^= u64::from(generator_version);
    h = h.wrapping_mul(0x0000_0100_0000_01b3);
    h ^ (h >> 33)
}

fn infer_storeys(height_m: f64, story_range: [u8; 2]) -> u8 {
    let raw = ((height_m - 1.8) / 3.0).round().clamp(1.0, 4.0) as u8;
    let lo = story_range[0].clamp(1, V06_MAX_ORDINARY_STOREYS);
    let hi = story_range[1].clamp(lo, V06_MAX_ORDINARY_STOREYS);
    raw.clamp(lo, hi)
}

fn lod_group_for_typology(t: BuildingTypology) -> u32 {
    match t {
        BuildingTypology::Anchor | BuildingTypology::CornerShop => 1,
        BuildingTypology::Rowhouse | BuildingTypology::DetachedHouse => 2,
        BuildingTypology::CourtyardTownhouse | BuildingTypology::TerracedRoofRibbon => 3,
    }
}

fn quantize_elev_m(y: f64) -> f64 {
    meters_to_q(y)
        .and_then(|q| quantize_step(q, PARCEL_QUANT_STEP_Q))
        .map(q_to_meters)
        .unwrap_or((y * 8.0).round() / 8.0)
}

fn quantize_elev_m_floor(y: f64) -> f64 {
    (y * 8.0).floor() / 8.0
}

fn sample_terrain_heights(
    x: f64,
    z: f64,
    block: &UrbanBlockSpec,
    bounds: (f64, f64, f64, f64),
    street_y_hint: Option<f64>,
    field: Option<&dyn MacroField>,
    surface: Option<&dyn SiteSurface>,
) -> (f64, f64) {
    if let Some(s) = surface {
        if let (Ok(xq), Ok(zq)) = (meters_to_q(x), meters_to_q(z)) {
            if let Ok(sample) = s.sample(xq, zq, SurfaceLayer::Engineered) {
                return (
                    q_to_meters(sample.natural_y_q),
                    q_to_meters(sample.engineered_y_q),
                );
            }
        }
    }
    if let Some(f) = field {
        let y = f.sample_macro(x, z).elevation;
        return (y, y);
    }
    let (_, min_z, _, max_z) = bounds;
    let span_z = (max_z - min_z).max(1.0);
    // In Godot right-handed space, -Z is North (uphill toward Acropolis).
    let north_t = ((max_z - z) / span_z).clamp(0.0, 1.0);
    let slope_y =
        block.elevation_band_m[0] + north_t * (block.elevation_band_m[1] - block.elevation_band_m[0]);
    let y = if let Some(sy) = street_y_hint {
        0.5 * (slope_y + sy)
    } else {
        slope_y
    };
    (y, y)
}

fn axis_to_yaw_deg(outward_xz: [f64; 2]) -> f64 {
    let mut deg = outward_xz[0].atan2(outward_xz[1]).to_degrees();
    if deg < 0.0 {
        deg += 360.0;
    }
    if (deg - 360.0).abs() <= 1e-6 {
        0.0
    } else {
        deg
    }
}

fn canonicalize_ridge_dir(dir: [f64; 2]) -> [f64; 2] {
    let len = (dir[0] * dir[0] + dir[1] * dir[1]).sqrt().max(1e-9);
    let mut ux = dir[0] / len;
    let mut uz = dir[1] / len;
    if ux < -1e-6 || (ux.abs() <= 1e-6 && uz < 0.0) {
        ux = -ux;
        uz = -uz;
    }
    [ux, uz]
}

fn obb_inside_polygon(obb: &Obb2D, poly: &[[f64; 2]], tol: f64) -> bool {
    if !point_in_polygon_xz(obb.center[0], obb.center[1], poly) {
        return false;
    }
    for &c in &obb.corners {
        if !point_in_polygon_xz(c[0], c[1], poly) {
            if tol <= 0.0 {
                return false;
            }
            let d = point_to_poly_edges_dist(c, poly);
            if d > tol {
                return false;
            }
        }
    }
    true
}

fn obb_overlaps_any(obb: &Obb2D, others: &[Obb2D]) -> bool {
    others.iter().any(|o| obb.overlaps(o, OBB_OVERLAP_EPS_M))
}

fn obb_encroaches_any_street(obb: &Obb2D, street_geoms: &[StreetPolyline2D]) -> bool {
    for sg in street_geoms {
        let min_d = sg.min_center_dist_to_obb(obb);
        if min_d < 0.5 * sg.width_m - 1e-3 {
            return true;
        }
    }
    false
}

fn obb_intrudes_protected(
    obb: &Obb2D,
    floor_y: f64,
    ridge_y: f64,
    volumes: &[ProtectedVolume],
) -> bool {
    for vol in volumes {
        let pad = vol.clearance_m.max(0.0);
        if ridge_y < vol.min_y - pad - 1e-6 || floor_y - 0.5 > vol.max_y + pad + 1e-6 {
            continue;
        }
        if vol.geometry.contains_xz(obb.center[0], obb.center[1], pad) {
            return true;
        }
        for &c in &obb.corners {
            if vol.geometry.contains_xz(c[0], c[1], pad) {
                return true;
            }
        }
        for i in 0..4 {
            let a = obb.corners[i];
            let b = obb.corners[(i + 1) % 4];
            let m = [0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1])];
            if vol.geometry.contains_xz(m[0], m[1], pad) {
                return true;
            }
        }
    }
    false
}

fn min_sightline_clearance_for_obb(
    obb: &Obb2D,
    corridors: &[VisualCorridorV06Spec],
) -> Option<f64> {
    if corridors.is_empty() {
        return None;
    }
    let mut min_hc: Option<f64> = None;
    let pts = [
        obb.center,
        obb.corners[0],
        obb.corners[1],
        obb.corners[2],
        obb.corners[3],
    ];
    for p in pts {
        for corr in corridors {
            if let Some(hc) = visual_corridor_v06_clearance_at_xz(p[0], p[1], corr) {
                min_hc = Some(match min_hc {
                    None => hc,
                    Some(prev) => prev.min(hc),
                });
            }
        }
    }
    min_hc
}

fn nearest_street_for_point(
    pt: [f64; 2],
    street_geoms: &[StreetPolyline2D],
) -> Option<(String, f64, i8)> {
    let mut best: Option<(f64, String, i8)> = None;
    for sg in street_geoms {
        let (ed, _, _, side, _, _) = sg.project_point(pt);
        let side_sign = if side >= 0.0 { 1 } else { -1 };
        let better = match &best {
            None => true,
            Some((bd, bid, _)) => ed < bd - 1e-6 || ((ed - bd).abs() <= 1e-6 && sg.id < *bid),
        };
        if better {
            best = Some((ed, sg.id.clone(), side_sign));
        }
    }
    best.map(|(d, id, s)| (id, d, s))
}

fn estimate_max_unassigned_void_m2(
    poly: &[[f64; 2]],
    obbs: &[Obb2D],
    courtyard_area_m2: f64,
    block_area_m2: f64,
) -> f64 {
    let built_area: f64 = obbs.iter().map(|o| 4.0 * o.half_u * o.half_v).sum();
    let remaining = (block_area_m2 - built_area - courtyard_area_m2).max(0.0);
    if remaining <= 1.0 {
        return 0.0;
    }
    // Check largest connected open component on a 4 m grid (conservative void detector).
    let (min_x, min_z, max_x, max_z) = poly_bounds_xz(poly);
    let step = 4.0_f64;
    let nx = (((max_x - min_x) / step).ceil() as usize).clamp(1, 48);
    let nz = (((max_z - min_z) / step).ceil() as usize).clamp(1, 48);
    let cell_area = ((max_x - min_x) / (nx as f64)) * ((max_z - min_z) / (nz as f64));

    let mut open = vec![false; nx * nz];
    for iz in 0..nz {
        let z = min_z + (iz as f64 + 0.5) * ((max_z - min_z) / (nz as f64));
        for ix in 0..nx {
            let x = min_x + (ix as f64 + 0.5) * ((max_x - min_x) / (nx as f64));
            if point_in_polygon_xz(x, z, poly)
                && !obbs.iter().any(|o| o.contains_point([x, z], 0.25))
            {
                open[iz * nx + ix] = true;
            }
        }
    }

    let mut visited = vec![false; nx * nz];
    let mut max_comp_area = 0.0_f64;
    let mut stack = Vec::new();
    for start in 0..(nx * nz) {
        if !open[start] || visited[start] {
            continue;
        }
        visited[start] = true;
        stack.push(start);
        let mut count = 0usize;
        while let Some(u) = stack.pop() {
            count += 1;
            let ux = u % nx;
            let uz = u / nx;
            let nbrs = [
                (ux.wrapping_sub(1), uz),
                (ux + 1, uz),
                (ux, uz.wrapping_sub(1)),
                (ux, uz + 1),
            ];
            for (vx, vz) in nbrs {
                if vx < nx && vz < nz {
                    let v = vz * nx + vx;
                    if open[v] && !visited[v] {
                        visited[v] = true;
                        stack.push(v);
                    }
                }
            }
        }
        max_comp_area = max_comp_area.max((count as f64) * cell_area);
    }

    // Planned courtyard pocket is NOT an unassigned bare void.
    (max_comp_area - courtyard_area_m2).max(0.0)
}

fn poly_bounds_xz(poly: &[[f64; 2]]) -> (f64, f64, f64, f64) {
    let mut min_x = f64::INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for p in poly {
        min_x = min_x.min(p[0]);
        min_z = min_z.min(p[1]);
        max_x = max_x.max(p[0]);
        max_z = max_z.max(p[1]);
    }
    (min_x, min_z, max_x, max_z)
}

fn point_to_poly_edges_dist(pt: [f64; 2], poly: &[[f64; 2]]) -> f64 {
    let mut min_d = f64::INFINITY;
    let n = poly.len();
    for i in 0..n {
        let d = point_to_segment_distance_2d(pt, poly[i], poly[(i + 1) % n]);
        min_d = min_d.min(d);
    }
    min_d
}

fn point_to_obb_distance(pt: [f64; 2], obb: &Obb2D) -> f64 {
    let rx = pt[0] - obb.center[0];
    let rz = pt[1] - obb.center[1];
    let u = rx * obb.axis_u[0] + rz * obb.axis_u[1];
    let v = rx * obb.axis_v[0] + rz * obb.axis_v[1];
    let du = (u.abs() - obb.half_u).max(0.0);
    let dv = (v.abs() - obb.half_v).max(0.0);
    (du * du + dv * dv).sqrt()
}

fn segment_to_obb_distance(a: [f64; 2], b: [f64; 2], obb: &Obb2D) -> f64 {
    if obb.contains_point(a, 0.0) || obb.contains_point(b, 0.0) {
        return 0.0;
    }
    let mut min_d = point_to_obb_distance(a, obb).min(point_to_obb_distance(b, obb));
    for i in 0..4 {
        let c1 = obb.corners[i];
        let c2 = obb.corners[(i + 1) % 4];
        min_d = min_d.min(segment_to_segment_distance(a, b, c1, c2));
        if min_d <= 1e-9 {
            return 0.0;
        }
    }
    min_d
}

fn segment_to_segment_distance(a1: [f64; 2], a2: [f64; 2], b1: [f64; 2], b2: [f64; 2]) -> f64 {
    if segments_intersect_2d(a1, a2, b1, b2) {
        return 0.0;
    }
    point_to_segment_distance_2d(a1, b1, b2)
        .min(point_to_segment_distance_2d(a2, b1, b2))
        .min(point_to_segment_distance_2d(b1, a1, a2))
        .min(point_to_segment_distance_2d(b2, a1, a2))
}

fn segments_intersect_2d(a1: [f64; 2], a2: [f64; 2], b1: [f64; 2], b2: [f64; 2]) -> bool {
    let orient = |p: [f64; 2], q: [f64; 2], r: [f64; 2]| -> f64 {
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    };
    let on_seg = |p: [f64; 2], q: [f64; 2], r: [f64; 2]| -> bool {
        let eps = 1e-9;
        r[0] >= p[0].min(q[0]) - eps
            && r[0] <= p[0].max(q[0]) + eps
            && r[1] >= p[1].min(q[1]) - eps
            && r[1] <= p[1].max(q[1]) + eps
    };
    let eps = 1e-9;
    let o1 = orient(a1, a2, b1);
    let o2 = orient(a1, a2, b2);
    let o3 = orient(b1, b2, a1);
    let o4 = orient(b1, b2, a2);
    if (o1 > eps && o2 < -eps || o1 < -eps && o2 > eps)
        && (o3 > eps && o4 < -eps || o3 < -eps && o4 > eps)
    {
        return true;
    }
    if o1.abs() <= eps && on_seg(a1, a2, b1) {
        return true;
    }
    if o2.abs() <= eps && on_seg(a1, a2, b2) {
        return true;
    }
    if o3.abs() <= eps && on_seg(b1, b2, a1) {
        return true;
    }
    if o4.abs() <= eps && on_seg(b1, b2, a2) {
        return true;
    }
    false
}

fn merge_intervals_len_f64(spans: &mut [(f64, f64)]) -> f64 {
    if spans.is_empty() {
        return 0.0;
    }
    spans.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.total_cmp(&b.1)));
    let mut covered = 0.0;
    let mut cur_a = spans[0].0;
    let mut cur_b = spans[0].1;
    for &(a, b) in spans.iter().skip(1) {
        if a <= cur_b + 1e-6 {
            cur_b = cur_b.max(b);
        } else {
            covered += (cur_b - cur_a).max(0.0);
            cur_a = a;
            cur_b = b;
        }
    }
    covered += (cur_b - cur_a).max(0.0);
    covered
}

fn dist_2d(a: [f64; 2], b: [f64; 2]) -> f64 {
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    (dx * dx + dz * dz).sqrt()
}
