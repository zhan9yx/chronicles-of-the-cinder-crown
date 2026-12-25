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

// ===========================================================================
// Wave 5 Package V5-07: Urban Streetwall & Continuous Building Frontage Solver
// ===========================================================================

use crate::urban_grammar::district_profile::{
    DistrictArchetype, FrontageCoverageTier, V5_DOORWAY_APRON_CLEARANCE_M,
    V5_MAX_CONSECUTIVE_IDENTICAL_FACADES, V5_MAX_UNPLANNED_FRONTAGE_GAP_M,
    archetype_for_district_key, classify_frontage_tier, streetwall_policy_for,
};
use crate::urban_grammar::street_grammar::{
    BuildableFrontageSpan, FrontageExclusionKind, FrontageExclusionZone,
    StreetEdgeExtractionResult, StreetFrontageEdgeInput, V5_DEFAULT_MIN_BUILDABLE_SPAN_M,
    extract_buildable_frontage_spans,
};

/// Schema version for V5-07 continuous streetwall frontage solutions.
pub const V5_STREETWALL_SCHEMA_VERSION: u32 = 1;

/// Pure-data side-wall join plane contract (`joinEdges[]`) from building sidecars.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JoinEdgeSpec {
    /// Local wall side (`"left"`, `"right"`, `"rear"`, `"corner_left"`, `"corner_right"`).
    pub side: String,
    /// Local lateral offset from asset origin along facade axis (m).
    #[serde(default)]
    pub offset_m: f64,
    /// Mating party-wall height in meters.
    #[serde(default)]
    pub height_m: f64,
    /// Join articulation profile (`"party_wall"`, `"arcade_pier"`, `"stepped_gable"`, `"chamfer_corner"`).
    #[serde(default)]
    pub profile: String,
}

/// Pure-data entrance socket contract (`entranceSockets[]`) from building sidecars.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EntranceSocketSpec {
    pub id: String,
    /// Local-space `[x, y, z]` threshold position in meters.
    #[serde(rename = "localPositionM")]
    pub local_position_m: [f64; 3],
    /// Local-space outward `[nx, nz]` doorway normal facing the street/apron.
    #[serde(default = "default_local_front_xz", rename = "localNormalXZ")]
    pub local_normal_xz: [f64; 2],
    /// Clear doorway width in meters (default `1.6 m`).
    #[serde(default = "default_door_width_m")]
    pub width_m: f64,
    /// Clear apron depth in front of the doorway (default `1.6 m`).
    #[serde(default = "default_door_clearance_m")]
    pub clearance_depth_m: f64,
}

/// Pure-data wall surface binding contract (`wallSurfaceBindings[]`) passed through to V5-13.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WallSurfaceBindingSpec {
    /// Architectural facade zone (`"plinth"`, `"ground_shopfront"`, `"upper_wall"`, `"gable"`, `"rear_wall"`).
    pub zone: String,
    /// Wall surface kit identifier consumed by V5-13 wall texture array.
    pub surface_kit_id: String,
    /// Projection mode (`"wall_uv"` or `"wall_triplanar"`).
    #[serde(default = "default_wall_uv_mode")]
    pub uv_mode: String,
}

/// Pure-data fixture socket contract (`fixtureSockets[]`) passed through to V5-08 / V5-14.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FixtureSocketSpec {
    pub id: String,
    /// Functional fixture role (`"wall_lantern"`, `"shop_sign"`, `"awning_bracket"`, `"banner"`).
    pub role: String,
    #[serde(rename = "localPositionM")]
    pub local_position_m: [f64; 3],
    #[serde(default = "default_local_front_xz", rename = "localNormalXZ")]
    pub local_normal_xz: [f64; 2],
}

/// Optional pure-data building sidecar contract (Astra Wave 5 Plan Section 4.2).
///
/// Consumed by V5-07 with graceful fallback to measured `AssetEnvelopeSpec::real_bounds_m`
/// whenever a sidecar or individual field is absent.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BuildingFrontageSidecar {
    pub asset_id: String,
    /// Optional explicit facade archetype tag for anti-repetition (defaults to normalized asset family).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub facade_archetype: Option<String>,
    /// True when this asset is a modular streetwall connector (`pack_streetwall_connectors`).
    #[serde(default)]
    pub is_connector_kit: bool,
    /// True when this asset articulates dual frontages at a street corner.
    #[serde(default)]
    pub is_corner_building: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub frontage_width_m: Option<f64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub depth_m: Option<f64>,
    #[serde(default)]
    pub storey_heights_m: Vec<f64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub street_normal: Option<[f64; 3]>,
    #[serde(default)]
    pub join_edges: Vec<JoinEdgeSpec>,
    #[serde(default)]
    pub entrance_sockets: Vec<EntranceSocketSpec>,
    #[serde(default)]
    pub foundation_footprint: Vec<[f64; 2]>,
    #[serde(default)]
    pub wall_surface_bindings: Vec<WallSurfaceBindingSpec>,
    #[serde(default)]
    pub fixture_sockets: Vec<FixtureSocketSpec>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub awning_clearance_m: Option<f64>,
}

fn default_local_front_xz() -> [f64; 2] {
    [0.0, 1.0]
}
fn default_door_width_m() -> f64 {
    1.6
}
fn default_door_clearance_m() -> f64 {
    V5_DOORWAY_APRON_CLEARANCE_M
}
fn default_wall_uv_mode() -> String {
    "wall_uv".to_string()
}

/// Architectural role of a placed V5-07 streetwall piece.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StreetwallPlacementRole {
    /// Dual-frontage corner building articulating an intersection turn.
    CornerTurnBuilding,
    /// Primary streetwall building facing a commercial avenue or urban street.
    PrimaryStreetwallBuilding,
    /// Modular streetwall connector bay (`pack_streetwall_connectors`), never a flat stretched slab.
    ModularConnectorBay,
    /// Overhead arch or skybridge spanning a planned pedestrian alley (`>= 3.2 m` clear headroom).
    AlleyBridgeArch,
    /// Secondary building flanking a pedestrian alley or rear service depth (`alley_depth_layer = 1`).
    SecondaryAlleyBuilding,
    /// Rear courtyard wing closing back-lot visibility behind primary streetwalls.
    RearCourtyardWing,
}

/// World-space party-wall / connector mating seam derived from `joinEdges[]` or OBB sides.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WorldJoinEdge {
    pub side: String,
    pub world_midpoint_xyz: [f64; 3],
    pub height_m: f64,
    pub profile: String,
}

/// World-space wall fixture socket transformed from sidecar `fixtureSockets[]`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WorldFixtureSocket {
    pub id: String,
    pub role: String,
    pub world_position_xyz: [f64; 3],
    pub world_normal_xz: [f64; 2],
}

/// Explicit 3D facade & massing coverage proof for each placed streetwall structure.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FacadeCoverageFlags {
    pub front_facade: bool,
    pub left_side_facade: bool,
    pub right_side_facade: bool,
    pub rear_facade: bool,
    pub roof_silhouette: bool,
    pub dual_frontage_corner: bool,
    pub alley_depth_layer: u8,
}

/// Planned narrow pedestrian / service alley carved deterministically along long streetwall spans.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlannedAlleySpec {
    pub alley_id: String,
    pub span_id: String,
    pub street_id: String,
    pub s_start_m: f64,
    pub s_end_m: f64,
    pub width_m: f64,
    pub depth_m: f64,
    pub entry_center_xz: [f64; 2],
    pub inward_dir_xz: [f64; 2],
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub bridge_asset_id: Option<String>,
    pub bridge_clearance_m: f64,
}

/// Complete world-space placement record emitted by [`solve_streetwall_frontages`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StreetwallPlacement {
    pub placement_id: String,
    pub span_id: String,
    pub street_id: String,
    pub district_id: String,
    pub archetype: DistrictArchetype,
    pub asset_id: String,
    pub facade_archetype: String,
    pub role: StreetwallPlacementRole,
    #[serde(rename = "centerXZ")]
    pub center_xz: [f64; 2],
    #[serde(rename = "footprintXZ")]
    pub footprint_xz: Vec<[f64; 2]>,
    #[serde(rename = "foundationFootprintXZ")]
    pub foundation_footprint_xz: Vec<[f64; 2]>,
    pub floor_y_m: f64,
    pub eave_y_m: f64,
    pub ridge_y_m: f64,
    pub storeys: u8,
    pub storey_heights_m: Vec<f64>,
    pub yaw_deg: f64,
    pub uniform_scale: f64,
    pub catalog_bounds_m: [f64; 3],
    pub frontage_width_m: f64,
    pub depth_m: f64,
    pub s_start_m: f64,
    pub s_end_m: f64,
    pub side: i8,
    #[serde(rename = "streetNormalXZ")]
    pub street_normal_xz: [f64; 2],
    #[serde(default, skip_serializing_if = "Option::is_none", rename = "secondaryStreetNormalXZ")]
    pub secondary_street_normal_xz: Option<[f64; 2]>,
    pub facade_coverage: FacadeCoverageFlags,
    #[serde(rename = "entranceWorldXYZ")]
    pub entrance_world_xyz: Vec<[f64; 3]>,
    pub join_edges_world: Vec<WorldJoinEdge>,
    pub wall_surface_bindings: Vec<WallSurfaceBindingSpec>,
    pub fixture_sockets_world: Vec<WorldFixtureSocket>,
    pub awning_clearance_m: f64,
    pub used_sidecar: bool,
    pub sidecar_fields_consumed: Vec<String>,
}

/// Per-span honest quantitative frontage coverage, gap, and rhythm report.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpanCoverageMetric {
    pub span_id: String,
    pub street_id: String,
    pub district_id: String,
    pub tier: FrontageCoverageTier,
    pub side: i8,
    pub buildable_length_m: f64,
    pub covered_length_m: f64,
    pub coverage_01: f64,
    pub max_unplanned_gap_m: f64,
    pub max_consecutive_identical: usize,
    pub placement_count: usize,
    pub corner_articulated: bool,
}

/// Quantitative V5-07 hard acceptance audit across all solved streetwalls.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StreetwallMetrics {
    pub span_count: usize,
    pub placement_count: usize,
    pub primary_building_count: usize,
    pub corner_building_count: usize,
    pub connector_kit_count: usize,
    pub alley_bridge_count: usize,
    pub alley_depth_building_count: usize,
    pub planned_alley_count: usize,
    pub commercial_buildable_length_m: f64,
    pub commercial_covered_length_m: f64,
    pub commercial_buildable_coverage_01: f64,
    pub general_urban_buildable_length_m: f64,
    pub general_urban_covered_length_m: f64,
    pub general_urban_buildable_coverage_01: f64,
    pub overall_buildable_coverage_01: f64,
    pub max_unplanned_gap_m: f64,
    pub max_consecutive_identical_archetypes: usize,
    pub doorway_obstruction_count: usize,
    pub carriageway_encroachment_count: usize,
    pub sidewalk_encroachment_count: usize,
    pub building_overlap_count: usize,
    pub non_uniform_scale_violations: usize,
    pub flat_slab_gap_plug_count: usize,
    pub distinct_eave_heights_count: usize,
    pub eave_height_range_m: f64,
    pub eave_height_stddev_m: f64,
    pub sidecar_consumed_count: usize,
    pub catalog_fallback_count: usize,
    pub all_hard_gates_passed: bool,
    pub per_span_metrics: Vec<SpanCoverageMetric>,
}

/// Input bundle for [`solve_streetwall_frontages`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StreetwallSolveInput {
    pub world_seed: u64,
    pub region_id: String,
    pub streets: Vec<StreetFrontageEdgeInput>,
    #[serde(default)]
    pub exclusions: Vec<FrontageExclusionZone>,
    pub catalog: Vec<AssetEnvelopeSpec>,
    #[serde(default)]
    pub sidecars: Vec<BuildingFrontageSidecar>,
    #[serde(default)]
    pub protected_volumes: Vec<ProtectedVolume>,
    #[serde(default)]
    pub visual_corridors: Vec<VisualCorridorV06Spec>,
    #[serde(default)]
    pub existing_building_obbs: Vec<Vec<[f64; 2]>>,
    #[serde(default = "default_min_buildable_span_m")]
    pub min_buildable_span_m: f64,
    #[serde(default = "default_true_flag")]
    pub enable_alley_depth: bool,
}

fn default_min_buildable_span_m() -> f64 {
    V5_DEFAULT_MIN_BUILDABLE_SPAN_M
}
fn default_true_flag() -> bool {
    true
}

/// Complete deterministic output of [`solve_streetwall_frontages`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StreetwallSolution {
    pub schema_version: u32,
    pub world_seed: u64,
    pub region_id: String,
    pub extraction: StreetEdgeExtractionResult,
    pub placements: Vec<StreetwallPlacement>,
    pub planned_alleys: Vec<PlannedAlleySpec>,
    pub metrics: StreetwallMetrics,
    pub digest: [u8; 32],
    pub digest_hex: String,
}

/// Canonical measured [`AssetEnvelopeSpec`] entries for `pack_streetwall_connectors` sourced
/// verbatim from `godot/data/full_catalog_registry.json` (`world_glb`, reviewed).
pub fn default_v5_streetwall_connector_envelopes() -> Vec<AssetEnvelopeSpec> {
    let specs: [(&str, [f64; 3]); 18] = [
        ("sw_conn_shopfront_bay_striped_awning", [4.0, 3.75, 2.0]),
        ("sw_conn_shopfront_bay_arched_glass", [4.0, 4.125, 1.75]),
        ("sw_conn_shopfront_bay_artisan_shutter", [3.875, 4.0625, 1.9376]),
        ("sw_conn_shopfront_bay_guild_counter", [3.875, 4.0625, 1.6876]),
        ("sw_conn_arcade_bay_limestone_3m", [4.0, 5.4375, 1.75]),
        ("sw_conn_arcade_harbor_basalt_vault", [4.0, 4.4375, 2.0]),
        ("sw_conn_arcade_timber_overhang_bay", [4.0, 7.6875, 2.0]),
        ("sw_conn_arcade_corner_pier_chamfer", [4.125, 5.4375, 4.125]),
        ("sw_conn_corner_turret_plinth_cap", [4.0626, 9.4375, 4.0626]),
        ("sw_conn_stepped_gable_party_wall", [4.25, 9.1875, 1.375]),
        ("sw_conn_blind_infill_wall_niche", [4.0, 7.8125, 1.25]),
        ("sw_conn_highcity_colonnade_link", [4.75, 5.1875, 3.25]),
        ("sw_conn_highcity_grand_stair_landing", [4.5, 3.3125, 4.75]),
        ("sw_conn_harbor_warehouse_loading_bay", [4.75, 6.0, 3.5]),
        ("sw_conn_harbor_seawall_buttress_segment", [6.0, 3.875, 2.6876]),
        ("sw_conn_alley_arch_bridge_single", [6.5, 5.5, 2.25]),
        ("sw_conn_alley_timber_skybridge", [7.0, 6.6875, 2.75]),
        ("sw_conn_courtyard_gate_iron_arch", [6.5, 5.4375, 1.6876]),
    ];
    specs
        .into_iter()
        .map(|(id, bounds)| {
            let r = 0.5 * bounds[0].hypot(bounds[2]);
            AssetEnvelopeSpec {
                asset_id: id.to_string(),
                real_bounds_m: bounds,
                footprint_radius_m: r,
                clearance_radius_m: r,
                category: AssetCategory::ArcadeModule,
                season_tags: vec!["all_seasons".to_string()],
                lod_distances_m: [45.0, 140.0, 420.0],
                allow_street_scatter: false,
            }
        })
        .collect()
}

#[derive(Debug, Clone)]
struct ResolvedStreetwallAsset {
    asset_id: String,
    facade_archetype: String,
    is_connector_kit: bool,
    is_alley_bridge: bool,
    is_corner_capable: bool,
    frontage_w: f64,
    depth_d: f64,
    total_height_m: f64,
    eave_height_m: f64,
    storeys: u8,
    storey_heights_m: Vec<f64>,
    raw_bounds_m: [f64; 3],
    local_front_yaw_offset_deg: f64,
    join_edges: Vec<JoinEdgeSpec>,
    entrance_sockets: Vec<EntranceSocketSpec>,
    foundation_footprint: Vec<[f64; 2]>,
    wall_surface_bindings: Vec<WallSurfaceBindingSpec>,
    fixture_sockets: Vec<FixtureSocketSpec>,
    awning_clearance_m: f64,
    used_sidecar: bool,
    sidecar_fields_consumed: Vec<String>,
}

impl ResolvedStreetwallAsset {
    fn from_catalog_and_sidecar(
        env: &AssetEnvelopeSpec,
        sidecar: Option<&BuildingFrontageSidecar>,
    ) -> Self {
        let [cw, ch, cd] = env.real_bounds_m;
        let mut consumed = Vec::new();
        let mut used_sidecar = false;

        let frontage_w = sidecar
            .and_then(|s| s.frontage_width_m)
            .filter(|v| v.is_finite() && *v > 0.5)
            .map(|v| {
                used_sidecar = true;
                consumed.push("frontageWidthM".to_string());
                v
            })
            .unwrap_or(cw);
        let depth_d = sidecar
            .and_then(|s| s.depth_m)
            .filter(|v| v.is_finite() && *v > 0.5)
            .map(|v| {
                used_sidecar = true;
                consumed.push("depthM".to_string());
                v
            })
            .unwrap_or(cd);

        let (storey_heights_m, eave_height_m, storeys) = if let Some(sc) = sidecar {
            if !sc.storey_heights_m.is_empty()
                && sc.storey_heights_m.iter().all(|h| h.is_finite() && *h > 0.5)
            {
                used_sidecar = true;
                consumed.push("storeyHeightsM".to_string());
                let sum_h: f64 = sc.storey_heights_m.iter().sum();
                let st_cnt = sc.storey_heights_m.len().clamp(1, 6) as u8;
                (sc.storey_heights_m.clone(), sum_h.min(ch * 0.92), st_cnt)
            } else {
                let st_cnt = infer_storeys(ch, [1, 5]);
                let eave = ch * 0.68;
                let per = eave / f64::from(st_cnt.max(1));
                (vec![per; usize::from(st_cnt.max(1))], eave, st_cnt)
            }
        } else {
            let st_cnt = infer_storeys(ch, [1, 5]);
            let eave = ch * 0.68;
            let per = eave / f64::from(st_cnt.max(1));
            (vec![per; usize::from(st_cnt.max(1))], eave, st_cnt)
        };

        let local_front_yaw_offset_deg = if let Some(sn) = sidecar.and_then(|s| s.street_normal) {
            let len = sn[0].hypot(sn[2]);
            if len > 1e-4 {
                used_sidecar = true;
                consumed.push("streetNormal".to_string());
                // Local angle relative to canonical +Z front; subtract when aligning to street normal.
                (sn[0] / len).atan2(sn[2] / len).to_degrees()
            } else {
                0.0
            }
        } else {
            0.0
        };

        let join_edges = if let Some(sc) = sidecar.filter(|s| !s.join_edges.is_empty()) {
            used_sidecar = true;
            consumed.push("joinEdges".to_string());
            sc.join_edges.clone()
        } else {
            vec![
                JoinEdgeSpec {
                    side: "left".to_string(),
                    offset_m: -0.5 * frontage_w,
                    height_m: eave_height_m,
                    profile: "party_wall".to_string(),
                },
                JoinEdgeSpec {
                    side: "right".to_string(),
                    offset_m: 0.5 * frontage_w,
                    height_m: eave_height_m,
                    profile: "party_wall".to_string(),
                },
            ]
        };

        let is_connector_kit = sidecar.map(|s| s.is_connector_kit).unwrap_or(false)
            || env.category == AssetCategory::ArcadeModule
            || env.asset_id.starts_with("sw_conn_");
        let is_alley_bridge = env.asset_id.contains("alley_arch_bridge")
            || env.asset_id.contains("skybridge")
            || env.asset_id.contains("courtyard_gate");
        let is_corner_capable = sidecar.map(|s| s.is_corner_building).unwrap_or(false)
            || env.asset_id.contains("corner")
            || env.asset_id.contains("customs")
            || env.asset_id.contains("tavern")
            || env.asset_id.contains("market")
            || env.asset_id.contains("rotunda")
            || env.asset_id.contains("guildhall")
            || env.asset_id.contains("inn")
            || env.category == AssetCategory::Commercial
            || env.category == AssetCategory::Civic;

        let entrance_sockets = if let Some(sc) = sidecar.filter(|s| !s.entrance_sockets.is_empty()) {
            used_sidecar = true;
            consumed.push("entranceSockets".to_string());
            sc.entrance_sockets.clone()
        } else if is_connector_kit && !env.asset_id.contains("shopfront") {
            Vec::new()
        } else {
            vec![EntranceSocketSpec {
                id: "front_door".to_string(),
                local_position_m: [0.0, 0.0, 0.5 * depth_d],
                local_normal_xz: [0.0, 1.0],
                width_m: 1.6,
                clearance_depth_m: V5_DOORWAY_APRON_CLEARANCE_M,
            }]
        };

        let foundation_footprint =
            if let Some(sc) = sidecar.filter(|s| s.foundation_footprint.len() >= 3) {
                used_sidecar = true;
                consumed.push("foundationFootprint".to_string());
                sc.foundation_footprint.clone()
            } else {
                let hw = 0.5 * frontage_w;
                let hd = 0.5 * depth_d;
                vec![[-hw, hd], [hw, hd], [hw, -hd], [-hw, -hd]]
            };

        let wall_surface_bindings =
            if let Some(sc) = sidecar.filter(|s| !s.wall_surface_bindings.is_empty()) {
                used_sidecar = true;
                consumed.push("wallSurfaceBindings".to_string());
                sc.wall_surface_bindings.clone()
            } else {
                Vec::new()
            };

        let fixture_sockets = if let Some(sc) = sidecar.filter(|s| !s.fixture_sockets.is_empty()) {
            used_sidecar = true;
            consumed.push("fixtureSockets".to_string());
            sc.fixture_sockets.clone()
        } else {
            Vec::new()
        };

        let awning_clearance_m = sidecar
            .and_then(|s| s.awning_clearance_m)
            .filter(|v| v.is_finite() && *v > 0.0)
            .map(|v| {
                used_sidecar = true;
                consumed.push("awningClearanceM".to_string());
                v
            })
            .unwrap_or_else(|| {
                if env.asset_id.contains("arcade") || env.asset_id.contains("shopfront") {
                    2.75
                } else {
                    2.4
                }
            });

        let facade_archetype = sidecar
            .and_then(|s| s.facade_archetype.clone())
            .filter(|s| !s.trim().is_empty())
            .unwrap_or_else(|| env.asset_id.clone());

        Self {
            asset_id: env.asset_id.clone(),
            facade_archetype,
            is_connector_kit,
            is_alley_bridge,
            is_corner_capable,
            frontage_w,
            depth_d,
            total_height_m: ch,
            eave_height_m,
            storeys,
            storey_heights_m,
            raw_bounds_m: env.real_bounds_m,
            local_front_yaw_offset_deg,
            join_edges,
            entrance_sockets,
            foundation_footprint,
            wall_surface_bindings,
            fixture_sockets,
            awning_clearance_m,
            used_sidecar,
            sidecar_fields_consumed: consumed,
        }
    }
}

/// Solve continuous multi-building streetwalls along a street network with buildable-edge
/// extraction, optional pure-data building sidecars, corner-turn articulation, varied eaves,
/// secondary alley depth, and strict zero-obstruction / zero-encroachment guarantees.
pub fn solve_streetwall_frontages(
    input: &StreetwallSolveInput,
) -> Result<StreetwallSolution, ReliefError> {
    if input.streets.is_empty() {
        return Err(invalid_blocks("StreetwallSolveInput requires >= 1 street"));
    }
    if input.catalog.is_empty() {
        return Err(invalid_blocks("StreetwallSolveInput requires >= 1 catalog asset"));
    }

    // 1. Build canonical catalog & sidecar maps (order-invariant).
    let mut sidecar_map: BTreeMap<&str, &BuildingFrontageSidecar> = BTreeMap::new();
    for sc in &input.sidecars {
        sidecar_map.insert(sc.asset_id.as_str(), sc);
    }

    let mut env_map: BTreeMap<String, AssetEnvelopeSpec> = BTreeMap::new();
    for env in &input.catalog {
        env.validate()?;
        env_map.insert(env.asset_id.clone(), env.clone());
    }
    // Augment with verified `pack_streetwall_connectors` envelopes if caller did not supply them,
    // so narrow remainders are always closed by real modular connector bays rather than flat slabs.
    for conn in default_v5_streetwall_connector_envelopes() {
        env_map.entry(conn.asset_id.clone()).or_insert(conn);
    }

    let mut resolved_assets: BTreeMap<String, ResolvedStreetwallAsset> = BTreeMap::new();
    for (aid, env) in &env_map {
        let is_architectural = matches!(
            env.category,
            AssetCategory::Residential
                | AssetCategory::Commercial
                | AssetCategory::Civic
                | AssetCategory::ArcadeModule
                | AssetCategory::CitadelStructure
        ) || aid.starts_with("sw_conn_");
        if !is_architectural {
            continue;
        }
        let sc = sidecar_map.get(aid.as_str()).copied();
        let asset = ResolvedStreetwallAsset::from_catalog_and_sidecar(env, sc);
        if asset.frontage_w <= 18.5 && asset.depth_d <= 18.5 && asset.total_height_m <= 22.0 {
            resolved_assets.insert(aid.clone(), asset);
        }
    }
    if resolved_assets.is_empty() {
        return Err(invalid_blocks(
            "no architectural building or streetwall connector assets found in catalog",
        ));
    }

    // 2. Extract clean buildable street-edge spans (carving intersections, doorways, civic axes, waterfronts).
    let extraction = extract_buildable_frontage_spans(
        &input.streets,
        &input.exclusions,
        input.min_buildable_span_m,
    );

    // Prepare street clearance geometry for hard carriageway + sidewalk no-encroachment checks.
    struct StreetClearanceGeom {
        pts: Vec<[f64; 2]>,
        sidewalk_outer_m: f64,
    }
    let street_clearances: Vec<StreetClearanceGeom> = input
        .streets
        .iter()
        .filter(|s| s.polyline_xz.len() >= 2)
        .map(|s| StreetClearanceGeom {
            pts: s.polyline_xz.clone(),
            sidewalk_outer_m: s.sidewalk_outer_offset_m.max(s.carriageway_half_width_m),
        })
        .collect();

    // Collect explicit external doorway/gate points to guarantee zero doorway obstruction.
    let mut external_doorways: Vec<([f64; 2], f64)> = Vec::new();
    for excl in &input.exclusions {
        if excl.kind == FrontageExclusionKind::DoorwayOrGate {
            external_doorways.push((
                excl.position_xz,
                excl.half_extent_m.max(V5_DOORWAY_APRON_CLEARANCE_M),
            ));
        }
    }

    // Initialize obstacle OBB list from existing authored buildings.
    let mut placed_obbs: Vec<Obb2D> = input
        .existing_building_obbs
        .iter()
        .filter_map(|poly| Obb2D::from_quad(poly))
        .collect();
    let mut placed_doorways: Vec<([f64; 2], f64)> = external_doorways.clone();
    let mut placements: Vec<StreetwallPlacement> = Vec::new();
    let mut planned_alleys: Vec<PlannedAlleySpec> = Vec::new();

    // Order spans deterministically: commercial main streets first, then longer spans, then span_id.
    let mut span_indices: Vec<usize> = (0..extraction.spans.len()).collect();
    span_indices.sort_by(|&a, &b| {
        let sa = &extraction.spans[a];
        let sb = &extraction.spans[b];
        sb.is_commercial_main_street
            .cmp(&sa.is_commercial_main_street)
            .then_with(|| sb.length_m.total_cmp(&sa.length_m))
            .then_with(|| sa.span_id.cmp(&sb.span_id))
    });

    let mut global_seq = 0usize;

    let obb_clears_streets = |obb: &Obb2D| -> bool {
        for sc in &street_clearances {
            let mut min_d = f64::INFINITY;
            for seg in sc.pts.windows(2) {
                min_d = min_d.min(segment_to_obb_distance(seg[0], seg[1], obb));
            }
            if min_d < sc.sidewalk_outer_m - 1e-3 {
                return false;
            }
        }
        true
    };

    let obb_clears_doorways = |obb: &Obb2D, doorways: &[([f64; 2], f64)]| -> bool {
        for &(door_xz, clear_r) in doorways {
            if point_to_obb_distance(door_xz, obb) < clear_r - 1e-3 {
                return false;
            }
        }
        true
    };

    // 3. PASS 1: Pack ALL primary streetwalls, corner buildings, and modular connectors across
    //    every extracted buildable span BEFORE placing secondary alley / rear courtyard wings
    //    (so rear wings behind one street can never steal primary frontage of an intersecting street!).
    struct DeferredRearPass {
        span_idx: usize,
        span_hash: u64,
        span_alleys: Vec<PlannedAlleySpec>,
        had_primary: bool,
    }
    let mut deferred_rear_passes: Vec<DeferredRearPass> = Vec::with_capacity(span_indices.len());

    for &sp_idx in &span_indices {
        let span = &extraction.spans[sp_idx];
        let policy = streetwall_policy_for(span.archetype);
        let span_hash = deterministic_block_hash(
            input.world_seed,
            &input.region_id,
            &span.span_id,
            V5_STREETWALL_SCHEMA_VERSION,
        );

        let (corner_pool, main_pool, conn_pool, bridge_pool, _alley_pool) =
            build_span_asset_pools(&resolved_assets, &policy, span.available_depth_m);
        if main_pool.is_empty() && conn_pool.is_empty() {
            continue;
        }

        // Detect pre-occupied intervals along this span covered by intersecting corner buildings
        // placed on earlier spans (true wrap-around dual-frontage corner sharing!).
        let mut pre_occ: Vec<(f64, f64, String, f64)> = Vec::new();
        for p in &placements {
            if let Some(obb) = Obb2D::from_quad(&p.footprint_xz) {
                if let Some((a, b)) = project_obb_onto_span(&obb, span, 2.75) {
                    pre_occ.push((a, b, p.facade_archetype.clone(), p.eave_y_m));
                }
            }
        }
        pre_occ.sort_by(|x, y| x.0.total_cmp(&y.0));

        // Build free sub-intervals inside `[0.0, span.length_m]`.
        let mut free_subs: Vec<(f64, f64, Option<String>, Option<f64>)> = Vec::new();
        let mut cur_free = 0.0_f64;
        let mut prev_arch: Option<String> = None;
        let mut prev_eave: Option<f64> = None;
        for (oa, ob, o_arch, o_eave) in &pre_occ {
            if *oa > cur_free + 0.25 {
                free_subs.push((cur_free, *oa, prev_arch.clone(), prev_eave));
            }
            if *ob > cur_free {
                cur_free = *ob;
                prev_arch = Some(o_arch.clone());
                prev_eave = Some(*o_eave);
            }
        }
        if span.length_m > cur_free + 0.25 {
            free_subs.push((cur_free, span.length_m, prev_arch, prev_eave));
        }

        let min_main_w = main_pool
            .iter()
            .map(|a| a.frontage_w)
            .fold(f64::INFINITY, f64::min);
        let min_conn_w = conn_pool
            .iter()
            .map(|a| a.frontage_w)
            .fold(f64::INFINITY, f64::min);

        let mut span_alleys: Vec<PlannedAlleySpec> = Vec::new();
        let mut primary_span_placements: Vec<usize> = Vec::new();

        for (sub_i, (sub_start, sub_end, init_arch, init_eave)) in
            free_subs.into_iter().enumerate()
        {
            let mut cur_u = sub_start;
            let mut end_u = sub_end;
            let mut recent_archs: Vec<String> = Vec::new();
            if let Some(a) = init_arch {
                recent_archs.push(a);
            }
            let mut last_eave = init_eave;

            // 3a. If the high end (`sub_end`) is an intersection corner and span is long enough,
            //     anchor a CornerTurnBuilding flush at `end_u` first so BOTH corners articulate cleanly.
            let has_end_corner =
                span.corner_end.is_some() && (span.length_m - end_u).abs() <= 0.5 && (end_u - cur_u) >= 20.0;
            if has_end_corner && !corner_pool.is_empty() {
                let c_shift = ((span_hash as usize) + sub_i * 7 + 3) % corner_pool.len();
                for k in 0..corner_pool.len() {
                    let cand = corner_pool[(c_shift + k) % corner_pool.len()];
                    if cand.frontage_w > (end_u - cur_u) - 8.0 || cand.depth_d > span.available_depth_m {
                        continue;
                    }
                    let u0 = end_u - cand.frontage_w;
                    if let Some((pl, obb, new_doors)) = try_build_streetwall_placement(
                        span,
                        cand,
                        u0,
                        0.0,
                        StreetwallPlacementRole::CornerTurnBuilding,
                        span.corner_end.as_ref().map(|c| c.secondary_normal_xz),
                        0,
                        &placed_obbs,
                        &placed_doorways,
                        &obb_clears_streets,
                        &obb_clears_doorways,
                        &input.protected_volumes,
                        &input.visual_corridors,
                        &mut global_seq,
                    ) {
                        placed_obbs.push(obb);
                        placed_doorways.extend(new_doors);
                        primary_span_placements.push(placements.len());
                        placements.push(pl);
                        end_u = u0;
                        break;
                    }
                }
            }

            // 3b. Sweep deterministically from `cur_u` to `end_u` with gap-closure lookahead,
            //     strict anti-repetition (`<= 2` consecutive), varied eave rhythm, and planned alleys.
            let mut continuous_run_m = 0.0_f64;
            let mut slot_idx = 0usize;
            let mut guard = 0usize;
            let alley_w = 0.5 * (policy.planned_alley_width_range_m[0] + policy.planned_alley_width_range_m[1]);

            while cur_u + min_conn_w.min(min_main_w) <= end_u + 1e-4 && guard < 96 {
                guard += 1;
                let rem = end_u - cur_u;

                // Insert planned narrow pedestrian stair-alley on long continuous runs (> 42-48 m),
                // strictly <= 3.8 m wide so unplanned gaps stay well under 5.0 m!
                let want_planned_alley = input.enable_alley_depth
                    && continuous_run_m >= policy.planned_alley_cadence_m
                    && rem >= alley_w + min_main_w.min(10.0) + 4.0
                    && span.available_depth_m >= 16.0;
                if want_planned_alley {
                    let a_start = cur_u;
                    let a_end = cur_u + alley_w;
                    let a_mid = 0.5 * (a_start + a_end);
                    let entry_xz = [
                        span.build_line_start_xz[0] + span.tangent_xz[0] * a_mid,
                        span.build_line_start_xz[1] + span.tangent_xz[1] * a_mid,
                    ];
                    let alley_id = format!("{}_alley_{:02}", span.span_id, span_alleys.len());
                    let bridge_asset = if !bridge_pool.is_empty() && (span_hash.wrapping_add(slot_idx as u64) % 2 == 0) {
                        Some(bridge_pool[(span_hash as usize + slot_idx) % bridge_pool.len()])
                    } else {
                        None
                    };
                    let mut placed_bridge_id: Option<String> = None;
                    if let Some(br_cand) = bridge_asset {
                        // Overhead arch bridge sits at floor_y + 3.4 m (>= 3.4 m clear walk headroom!).
                        let frac = (a_mid / span.length_m.max(1e-4)).clamp(0.0, 1.0);
                        let fy = quantize_elev_m(
                            span.floor_y_start_m + frac * (span.floor_y_end_m - span.floor_y_start_m) + 3.4,
                        );
                        let cx = entry_xz[0] + span.inward_lot_normal_xz[0] * (0.5 * br_cand.depth_d + 0.25);
                        let cz = entry_xz[1] + span.inward_lot_normal_xz[1] * (0.5 * br_cand.depth_d + 0.25);
                        let br_obb = Obb2D::new(
                            [cx, cz],
                            span.tangent_xz,
                            span.inward_lot_normal_xz,
                            br_cand.frontage_w.min(alley_w + 1.2),
                            br_cand.depth_d,
                        );
                        if obb_clears_streets(&br_obb)
                            && !obb_intrudes_protected(
                                &br_obb,
                                fy,
                                fy + br_cand.total_height_m,
                                &input.protected_volumes,
                            )
                        {
                            global_seq += 1;
                            let yaw_deg = (axis_to_yaw_deg(span.street_outward_normal_xz)
                                - br_cand.local_front_yaw_offset_deg)
                                .rem_euclid(360.0);
                            placed_bridge_id = Some(br_cand.asset_id.clone());
                            placements.push(StreetwallPlacement {
                                placement_id: format!("v5_{}_br{:03}", span.span_id, global_seq),
                                span_id: span.span_id.clone(),
                                street_id: span.street_id.clone(),
                                district_id: span.district_id.clone(),
                                archetype: span.archetype,
                                asset_id: br_cand.asset_id.clone(),
                                facade_archetype: br_cand.facade_archetype.clone(),
                                role: StreetwallPlacementRole::AlleyBridgeArch,
                                center_xz: [cx, cz],
                                footprint_xz: br_obb.corners.to_vec(),
                                foundation_footprint_xz: br_obb.corners.to_vec(),
                                floor_y_m: fy,
                                eave_y_m: fy + br_cand.eave_height_m,
                                ridge_y_m: fy + br_cand.total_height_m,
                                storeys: 1,
                                storey_heights_m: vec![br_cand.eave_height_m],
                                yaw_deg,
                                uniform_scale: 1.0,
                                catalog_bounds_m: br_cand.raw_bounds_m,
                                frontage_width_m: br_cand.frontage_w,
                                depth_m: br_cand.depth_d,
                                s_start_m: a_start,
                                s_end_m: a_end,
                                side: span.side,
                                street_normal_xz: span.street_outward_normal_xz,
                                secondary_street_normal_xz: None,
                                facade_coverage: FacadeCoverageFlags {
                                    front_facade: true,
                                    left_side_facade: true,
                                    right_side_facade: true,
                                    rear_facade: true,
                                    roof_silhouette: true,
                                    dual_frontage_corner: false,
                                    alley_depth_layer: 0,
                                },
                                entrance_world_xyz: Vec::new(),
                                join_edges_world: Vec::new(),
                                wall_surface_bindings: br_cand.wall_surface_bindings.clone(),
                                fixture_sockets_world: Vec::new(),
                                awning_clearance_m: 3.4,
                                used_sidecar: br_cand.used_sidecar,
                                sidecar_fields_consumed: br_cand.sidecar_fields_consumed.clone(),
                            });
                        }
                    }

                    span_alleys.push(PlannedAlleySpec {
                        alley_id,
                        span_id: span.span_id.clone(),
                        street_id: span.street_id.clone(),
                        s_start_m: a_start,
                        s_end_m: a_end,
                        width_m: alley_w,
                        depth_m: policy.secondary_alley_depth_m.min(span.available_depth_m),
                        entry_center_xz: entry_xz,
                        inward_dir_xz: span.inward_lot_normal_xz,
                        bridge_asset_id: placed_bridge_id,
                        bridge_clearance_m: 3.4,
                    });
                    cur_u = a_end;
                    continuous_run_m = 0.0;
                    continue;
                }

                let is_start_corner =
                    slot_idx == 0 && span.corner_start.is_some() && cur_u <= 0.5 && !corner_pool.is_empty();

                // Build ranked candidate list combining anti-repetition, eave variation, and gap-closure lookahead.
                let use_connectors_only = rem < min_main_w - 1e-4;
                let source_candidates: Vec<(&ResolvedStreetwallAsset, StreetwallPlacementRole)> =
                    if is_start_corner {
                        let mut v: Vec<_> = corner_pool
                            .iter()
                            .map(|&a| (a, StreetwallPlacementRole::CornerTurnBuilding))
                            .collect();
                        v.extend(
                            main_pool
                                .iter()
                                .map(|&a| (a, StreetwallPlacementRole::PrimaryStreetwallBuilding)),
                        );
                        v
                    } else if use_connectors_only {
                        conn_pool
                            .iter()
                            .map(|&a| (a, StreetwallPlacementRole::ModularConnectorBay))
                            .collect()
                    } else {
                        let mut v: Vec<_> = main_pool
                            .iter()
                            .map(|&a| (a, StreetwallPlacementRole::PrimaryStreetwallBuilding))
                            .collect();
                        v.extend(
                            conn_pool
                                .iter()
                                .map(|&a| (a, StreetwallPlacementRole::ModularConnectorBay)),
                        );
                        v
                    };

                // Score every fitting candidate deterministically.
                let mut scored: Vec<(f64, usize, &ResolvedStreetwallAsset, StreetwallPlacementRole)> =
                    Vec::new();
                for (ci, (cand, role)) in source_candidates.into_iter().enumerate() {
                    if cand.frontage_w > rem + 0.05 || cand.depth_d > span.available_depth_m + 0.05 {
                        continue;
                    }
                    // Hard anti-repetition rule: NEVER allow > 2 consecutive identical facade archetypes!
                    let consecutive_match = count_trailing_same(&recent_archs, &cand.facade_archetype);
                    if consecutive_match >= V5_MAX_CONSECUTIVE_IDENTICAL_FACADES {
                        continue;
                    }
                    let leftover = (rem - cand.frontage_w).max(0.0);
                    let mut score = 0.0_f64;

                    // 1. Prefer mature buildings for main runs; reserve modular connectors for tight gaps / articulation.
                    if role == StreetwallPlacementRole::CornerTurnBuilding {
                        score += 18.0;
                    } else if role == StreetwallPlacementRole::PrimaryStreetwallBuilding {
                        score += 12.0;
                    } else {
                        // Modular connector bay: ideal when remaining < 12m or closing a gap that would otherwise exceed 5m!
                        score += if rem < min_main_w + 4.5 { 11.0 } else { 3.5 };
                    }

                    // 2. Gap-closure lookahead: avoid leaving an awkward unfillable gap > 4.5 m!
                    if leftover <= 0.35 {
                        score += 10.0; // exact flush fit!
                    } else if leftover <= 3.6 {
                        score += 5.5; // well below 5.0 m max gap
                    } else if leftover >= min_conn_w && leftover <= 4.9 {
                        score += 7.0; // cleanly closed by 1 modular connector bay
                    } else if leftover >= min_main_w {
                        score += 6.5; // cleanly continues with another full building
                    } else if leftover >= min_conn_w {
                        score += 5.5; // cleanly closed by 1-2 connectors
                    } else {
                        score -= 8.0; // avoid awkward ~3.6..3.87m dead sliver if better fit exists
                    }

                    // 3. Anti-repetition variety bonus: prefer alternating even after 1 repeat.
                    if consecutive_match == 0 {
                        score += 5.0;
                    } else {
                        score -= 3.0;
                    }

                    // 4. Eave height variation bonus for varied medieval skyline!
                    let cand_eave_rel = cand.eave_height_m;
                    if let Some(prev_e) = last_eave {
                        let frac = ((cur_u + 0.5 * cand.frontage_w) / span.length_m.max(1e-4))
                            .clamp(0.0, 1.0);
                        let est_floor = span.floor_y_start_m
                            + frac * (span.floor_y_end_m - span.floor_y_start_m);
                        let de = ((est_floor + cand_eave_rel) - prev_e).abs();
                        if de >= policy.preferred_eave_step_m {
                            score += 4.5 + de.min(3.5) * 0.6;
                        } else if de < 0.25 {
                            score -= 2.5;
                        }
                    }

                    // 5. Deterministic tie-break diversity jitter seeded by span + slot + asset.
                    let jitter_h = deterministic_block_hash(
                        span_hash,
                        &cand.asset_id,
                        &format!("{sub_i}_{slot_idx}"),
                        1,
                    );
                    score += ((jitter_h % 1000) as f64) * 0.0025;

                    scored.push((score, ci, cand, role));
                }

                // Sort descending by score, deterministic tiebreak by asset_id.
                scored.sort_by(|a, b| {
                    b.0.total_cmp(&a.0)
                        .then_with(|| a.2.asset_id.cmp(&b.2.asset_id))
                        .then_with(|| a.1.cmp(&b.1))
                });

                let mut placed_ok = false;
                for (_sc, _ci, cand, role) in scored {
                    let sec_norm = if role == StreetwallPlacementRole::CornerTurnBuilding {
                        span.corner_start.as_ref().map(|c| c.secondary_normal_xz)
                    } else {
                        None
                    };
                    if let Some((pl, obb, new_doors)) = try_build_streetwall_placement(
                        span,
                        cand,
                        cur_u,
                        0.0,
                        role,
                        sec_norm,
                        0,
                        &placed_obbs,
                        &placed_doorways,
                        &obb_clears_streets,
                        &obb_clears_doorways,
                        &input.protected_volumes,
                        &input.visual_corridors,
                        &mut global_seq,
                    ) {
                        recent_archs.push(pl.facade_archetype.clone());
                        last_eave = Some(pl.eave_y_m);
                        cur_u += cand.frontage_w;
                        continuous_run_m += cand.frontage_w;
                        slot_idx += 1;
                        placed_obbs.push(obb);
                        placed_doorways.extend(new_doors);
                        primary_span_placements.push(placements.len());
                        placements.push(pl);
                        placed_ok = true;
                        break;
                    }
                }

                if !placed_ok {
                    // Advance past a localized obstacle (e.g. angled cross-street corner or protected volume)
                    // in small 1.0 m steps without leaving large unplanned jumps.
                    cur_u += 1.0;
                    continuous_run_m = 0.0;
                }
            }
        }

        // Queue secondary alley depth & rear courtyard wings for Pass 2 (after ALL primary spans finish).
        deferred_rear_passes.push(DeferredRearPass {
            span_idx: sp_idx,
            span_hash,
            span_alleys: span_alleys.clone(),
            had_primary: !primary_span_placements.is_empty(),
        });
        planned_alleys.extend(span_alleys);
    }

    // 3B. PASS 1B: Modular streetwall connector gap-closure pass for any residual unplanned gap > 4.2 m
    //     (using real shallow-depth `pack_streetwall_connectors` bays, never flat stretched slabs!).
    for &sp_idx in &span_indices {
        let span = &extraction.spans[sp_idx];
        let tier = classify_frontage_tier(span.archetype, span.is_commercial_main_street);
        if tier == FrontageCoverageTier::RuralOutskirts {
            continue;
        }
        let policy = streetwall_policy_for(span.archetype);
        let (_corner_pool, _main_pool, conn_pool, _bridge_pool, _alley_pool) =
            build_span_asset_pools(&resolved_assets, &policy, span.available_depth_m);
        if conn_pool.is_empty() {
            continue;
        }
        let mut occupied: Vec<(f64, f64, String)> = Vec::new();
        for p in &placements {
            if matches!(
                p.role,
                StreetwallPlacementRole::AlleyBridgeArch
                    | StreetwallPlacementRole::SecondaryAlleyBuilding
                    | StreetwallPlacementRole::RearCourtyardWing
            ) {
                continue;
            }
            if let Some(obb) = Obb2D::from_quad(&p.footprint_xz) {
                if let Some((a, b)) = project_obb_onto_span(&obb, span, 2.75) {
                    occupied.push((a, b, p.facade_archetype.clone()));
                }
            }
        }
        for al in &planned_alleys {
            if al.span_id == span.span_id {
                occupied.push((al.s_start_m, al.s_end_m, String::new()));
            }
        }
        occupied.sort_by(|x, y| x.0.total_cmp(&y.0).then_with(|| x.1.total_cmp(&y.1)));

        // Identify all uncovered gaps > 4.0 m and close with real modular connector kits.
        let mut gaps: Vec<(f64, f64, Option<String>)> = Vec::new();
        let mut cursor = 0.0_f64;
        let mut prev_arch: Option<String> = None;
        for (a, b, arch) in &occupied {
            let ca = a.clamp(0.0, span.length_m);
            let cb = b.clamp(0.0, span.length_m);
            if ca > cursor + 4.0 {
                gaps.push((cursor, ca, prev_arch.clone()));
            }
            if cb > cursor {
                cursor = cb;
                if !arch.is_empty() {
                    prev_arch = Some(arch.clone());
                }
            }
        }
        if span.length_m > cursor + 4.0 {
            gaps.push((cursor, span.length_m, prev_arch));
        }

        for (g_idx, (mut gu, g_end, init_a)) in gaps.into_iter().enumerate() {
            let mut recent: Vec<String> = init_a.into_iter().collect();
            let mut g_guard = 0usize;
            while g_end - gu >= 3.85 && g_guard < 16 {
                g_guard += 1;
                let rem = g_end - gu;
                let mut placed_conn = false;
                for k in 0..conn_pool.len() {
                    let cand = conn_pool[(g_idx + g_guard + k) % conn_pool.len()];
                    if cand.frontage_w > rem + 0.05 {
                        continue;
                    }
                    if count_trailing_same(&recent, &cand.facade_archetype)
                        >= V5_MAX_CONSECUTIVE_IDENTICAL_FACADES
                    {
                        continue;
                    }
                    if let Some((pl, obb, new_doors)) = try_build_streetwall_placement(
                        span,
                        cand,
                        gu,
                        0.0,
                        StreetwallPlacementRole::ModularConnectorBay,
                        None,
                        0,
                        &placed_obbs,
                        &placed_doorways,
                        &obb_clears_streets,
                        &obb_clears_doorways,
                        &input.protected_volumes,
                        &input.visual_corridors,
                        &mut global_seq,
                    ) {
                        recent.push(pl.facade_archetype.clone());
                        gu += cand.frontage_w;
                        placed_obbs.push(obb);
                        placed_doorways.extend(new_doors);
                        placements.push(pl);
                        placed_conn = true;
                        break;
                    }
                }
                if !placed_conn {
                    gu += 0.5;
                }
            }
        }
    }

    // 3C. PASS 2: Secondary Alley Depth & Rear Courtyard Wings (guaranteed never to block primary frontages!).
    if input.enable_alley_depth {
        for rear in deferred_rear_passes {
            let span = &extraction.spans[rear.span_idx];
            if span.available_depth_m < 18.0 {
                continue;
            }
            let policy = streetwall_policy_for(span.archetype);
            let (_c, _m, _k, _b, alley_pool) =
                build_span_asset_pools(&resolved_assets, &policy, span.available_depth_m);
            if alley_pool.is_empty() {
                continue;
            }
            let mut rear_stations: Vec<(f64, StreetwallPlacementRole)> = Vec::new();
            for alley in &rear.span_alleys {
                rear_stations.push((
                    (alley.s_start_m - 5.5).max(0.5),
                    StreetwallPlacementRole::SecondaryAlleyBuilding,
                ));
                rear_stations.push((
                    (alley.s_end_m + 0.5).min((span.length_m - 9.0).max(0.5)),
                    StreetwallPlacementRole::SecondaryAlleyBuilding,
                ));
            }
            if rear_stations.is_empty() && span.length_m >= 24.0 && rear.had_primary {
                let step = 16.0_f64;
                let mut u = 3.0;
                while u + 9.0 <= span.length_m - 2.0 {
                    rear_stations.push((u, StreetwallPlacementRole::RearCourtyardWing));
                    u += step;
                }
            }

            for (r_idx, (u0, role)) in rear_stations.into_iter().enumerate() {
                let a_start = (rear.span_hash as usize + r_idx * 5) % alley_pool.len();
                for k in 0..alley_pool.len() {
                    let cand = alley_pool[(a_start + k) % alley_pool.len()];
                    let inward_offset =
                        (span.available_depth_m - cand.depth_d - 0.5).clamp(11.0, 15.0);
                    if inward_offset + cand.depth_d > span.available_depth_m + 0.25 {
                        continue;
                    }
                    if let Some((pl, obb, new_doors)) = try_build_streetwall_placement(
                        span,
                        cand,
                        u0,
                        inward_offset,
                        role,
                        None,
                        1,
                        &placed_obbs,
                        &placed_doorways,
                        &obb_clears_streets,
                        &obb_clears_doorways,
                        &input.protected_volumes,
                        &input.visual_corridors,
                        &mut global_seq,
                    ) {
                        placed_obbs.push(obb);
                        placed_doorways.extend(new_doors);
                        placements.push(pl);
                        break;
                    }
                }
            }
        }
    }

    placements.sort_by(|a, b| a.placement_id.cmp(&b.placement_id));
    planned_alleys.sort_by(|a, b| a.alley_id.cmp(&b.alley_id));

    // 4. Independent honest quantitative audit & deterministic SHA-256 digest.
    let metrics = compute_streetwall_metrics(
        &extraction.spans,
        &placements,
        &planned_alleys,
        &input.streets,
        &external_doorways,
        &env_map,
    );
    let digest = compute_streetwall_digest(input.world_seed, &input.region_id, &placements);
    let digest_hex = digest_to_hex(&digest);

    Ok(StreetwallSolution {
        schema_version: V5_STREETWALL_SCHEMA_VERSION,
        world_seed: input.world_seed,
        region_id: input.region_id.clone(),
        extraction,
        placements,
        planned_alleys,
        metrics,
        digest,
        digest_hex,
    })
}

/// Bridge helper: generate V5-07 continuous streetwalls directly from an existing [`UrbanBlocksPlan`],
/// street frontages, catalog envelopes, optional pure-data sidecars, and exclusion zones without
/// mutating legacy v0.6/v0.7 `solve_urban_blocks` digests.
pub fn solve_urban_blocks_streetwalls(
    plan: &UrbanBlocksPlan,
    streets: &[StreetFrontageSpec],
    catalog: &[AssetEnvelopeSpec],
    sidecars: &[BuildingFrontageSidecar],
    exclusions: &[FrontageExclusionZone],
) -> Result<StreetwallSolution, ReliefError> {
    plan.validate_structure()?;
    let active_streets: Vec<StreetFrontageSpec> = if streets.is_empty() {
        plan.street_frontages.clone()
    } else {
        streets.to_vec()
    };
    let mut edge_inputs = Vec::with_capacity(active_streets.len());
    for st in &active_streets {
        let arch = archetype_for_district_key(&st.district_id);
        let is_comm = matches!(arch, DistrictArchetype::Market | DistrictArchetype::Harbor | DistrictArchetype::Guild)
            || st.frontage_coverage_target >= 0.82;
        let mut edge = StreetFrontageEdgeInput::from_street_grammar(
            st.id.clone(),
            st.district_id.clone(),
            arch,
            is_comm,
            st.polyline_xz.clone(),
            st.elevation_band_m,
        );
        // Honor authored street width as strict carriageway/sidewalk half-width floor.
        let half_w = 0.5 * st.width_m;
        edge.carriageway_half_width_m = edge.carriageway_half_width_m.min(half_w).max(2.0);
        edge.sidewalk_outer_offset_m = half_w.max(edge.carriageway_half_width_m + 1.0);
        edge.frontage_setback_m = 0.35;
        edge_inputs.push(edge);
    }

    let input = StreetwallSolveInput {
        world_seed: plan.world_seed,
        region_id: plan.region_id.clone(),
        streets: edge_inputs,
        exclusions: exclusions.to_vec(),
        catalog: catalog.to_vec(),
        sidecars: sidecars.to_vec(),
        protected_volumes: plan.protected_volumes.clone(),
        visual_corridors: plan.visual_corridors.clone(),
        existing_building_obbs: Vec::new(),
        min_buildable_span_m: V5_DEFAULT_MIN_BUILDABLE_SPAN_M,
        enable_alley_depth: true,
    };
    solve_streetwall_frontages(&input)
}

#[allow(clippy::type_complexity)]
fn build_span_asset_pools<'a>(
    resolved: &'a BTreeMap<String, ResolvedStreetwallAsset>,
    policy: &crate::urban_grammar::district_profile::StreetwallDistrictPolicy,
    available_depth_m: f64,
) -> (
    Vec<&'a ResolvedStreetwallAsset>,
    Vec<&'a ResolvedStreetwallAsset>,
    Vec<&'a ResolvedStreetwallAsset>,
    Vec<&'a ResolvedStreetwallAsset>,
    Vec<&'a ResolvedStreetwallAsset>,
) {
    let mut corner_pool = Vec::new();
    let mut main_pool = Vec::new();
    let mut conn_pool = Vec::new();
    let mut bridge_pool = Vec::new();
    let mut alley_pool = Vec::new();

    let mut seen_corner = BTreeSet::new();
    let mut seen_main = BTreeSet::new();
    let mut seen_conn = BTreeSet::new();
    let mut seen_bridge = BTreeSet::new();

    // Prioritize district-preferred catalog IDs first so district character is unmistakably preserved.
    for &id in policy.preferred_corner_buildings {
        if let Some(a) = resolved.get(id) {
            if !a.is_connector_kit && a.depth_d <= available_depth_m + 0.05 && seen_corner.insert(id) {
                corner_pool.push(a);
            }
        }
    }
    for &id in policy.preferred_main_buildings {
        if let Some(a) = resolved.get(id) {
            if !a.is_connector_kit && a.depth_d <= available_depth_m + 0.05 && seen_main.insert(id) {
                main_pool.push(a);
            }
        }
    }
    for &id in policy.preferred_connector_kits {
        if let Some(a) = resolved.get(id) {
            if !a.is_alley_bridge && a.depth_d <= available_depth_m + 0.05 && seen_conn.insert(id) {
                conn_pool.push(a);
            }
        }
    }
    for &id in policy.preferred_alley_bridges {
        if let Some(a) = resolved.get(id) {
            if seen_bridge.insert(id) {
                bridge_pool.push(a);
            }
        }
    }

    // Supplement with all remaining matching architectural assets in catalog (sorted deterministically).
    for a in resolved.values() {
        if a.depth_d > available_depth_m + 0.05 {
            continue;
        }
        if a.is_alley_bridge {
            if seen_bridge.insert(a.asset_id.as_str()) {
                bridge_pool.push(a);
            }
        } else if a.is_connector_kit {
            if seen_conn.insert(a.asset_id.as_str()) {
                conn_pool.push(a);
            }
        } else {
            if seen_main.insert(a.asset_id.as_str()) {
                main_pool.push(a);
            }
            if a.is_corner_capable && seen_corner.insert(a.asset_id.as_str()) {
                corner_pool.push(a);
            }
            if a.depth_d <= 11.5 && a.frontage_w <= 13.5 {
                alley_pool.push(a);
            }
        }
    }

    if corner_pool.is_empty() {
        corner_pool = main_pool.clone();
    }
    if alley_pool.is_empty() {
        alley_pool = main_pool.clone();
    }
    (corner_pool, main_pool, conn_pool, bridge_pool, alley_pool)
}

#[allow(clippy::too_many_arguments)]
fn try_build_streetwall_placement<FS, FD>(
    span: &BuildableFrontageSpan,
    cand: &ResolvedStreetwallAsset,
    u_start: f64,
    extra_inward_m: f64,
    role: StreetwallPlacementRole,
    secondary_normal_xz: Option<[f64; 2]>,
    alley_depth_layer: u8,
    placed_obbs: &[Obb2D],
    placed_doorways: &[([f64; 2], f64)],
    obb_clears_streets: &FS,
    obb_clears_doorways: &FD,
    protected_volumes: &[ProtectedVolume],
    visual_corridors: &[VisualCorridorV06Spec],
    global_seq: &mut usize,
) -> Option<(StreetwallPlacement, Obb2D, Vec<([f64; 2], f64)>)>
where
    FS: Fn(&Obb2D) -> bool,
    FD: Fn(&Obb2D, &[([f64; 2], f64)]) -> bool,
{
    let center_u = u_start + 0.5 * cand.frontage_w;
    let center_v = extra_inward_m + 0.5 * cand.depth_d;
    let cx = span.build_line_start_xz[0]
        + span.tangent_xz[0] * center_u
        + span.inward_lot_normal_xz[0] * center_v;
    let cz = span.build_line_start_xz[1]
        + span.tangent_xz[1] * center_u
        + span.inward_lot_normal_xz[1] * center_v;

    let obb = Obb2D::new(
        [cx, cz],
        span.tangent_xz,
        span.inward_lot_normal_xz,
        cand.frontage_w,
        cand.depth_d,
    );

    // Hard collision & encroachment gates
    if obb_overlaps_any(&obb, placed_obbs) {
        return None;
    }
    if !obb_clears_streets(&obb) {
        return None;
    }
    if !obb_clears_doorways(&obb, placed_doorways) {
        return None;
    }

    let frac = (center_u / span.length_m.max(1e-4)).clamp(0.0, 1.0);
    let mut floor_y = quantize_elev_m(
        span.floor_y_start_m + frac * (span.floor_y_end_m - span.floor_y_start_m),
    );
    if let Some(hc) = min_sightline_clearance_for_obb(&obb, visual_corridors) {
        if floor_y + cand.total_height_m > hc {
            let max_fy = quantize_elev_m_floor(hc - cand.total_height_m);
            if max_fy >= floor_y - 3.0 {
                floor_y = max_fy;
            } else {
                return None;
            }
        }
    }
    let ridge_y = floor_y + cand.total_height_m;
    let eave_y = floor_y + cand.eave_height_m;
    if obb_intrudes_protected(&obb, floor_y, ridge_y, protected_volumes) {
        return None;
    }

    // Transform local entrance sockets to world coordinates and verify none are blocked by existing OBBs.
    let mut entrance_world_xyz = Vec::with_capacity(cand.entrance_sockets.len());
    let mut new_doors = Vec::with_capacity(cand.entrance_sockets.len());
    for es in &cand.entrance_sockets {
        // Local +X runs along span tangent; local +Z runs along street outward normal (-inward_lot_normal).
        let wx = cx
            + span.tangent_xz[0] * es.local_position_m[0]
            + span.street_outward_normal_xz[0] * es.local_position_m[2];
        let wz = cz
            + span.tangent_xz[1] * es.local_position_m[0]
            + span.street_outward_normal_xz[1] * es.local_position_m[2];
        let wy = floor_y + es.local_position_m[1];
        // Apron probe point 0.8 m outward from doorstep must not lie inside any placed building.
        let apron_x = wx + span.street_outward_normal_xz[0] * 0.85;
        let apron_z = wz + span.street_outward_normal_xz[1] * 0.85;
        for existing in placed_obbs {
            if point_to_obb_distance([apron_x, apron_z], existing) < 0.75 {
                return None;
            }
        }
        entrance_world_xyz.push([wx, wy, wz]);
        new_doors.push((
            [apron_x, apron_z],
            es.clearance_depth_m.max(V5_DOORWAY_APRON_CLEARANCE_M) * 0.5,
        ));
    }

    let foundation_footprint_xz: Vec<[f64; 2]> = cand
        .foundation_footprint
        .iter()
        .map(|&[lx, lz]| {
            [
                cx + span.tangent_xz[0] * lx + span.street_outward_normal_xz[0] * lz,
                cz + span.tangent_xz[1] * lx + span.street_outward_normal_xz[1] * lz,
            ]
        })
        .collect();

    let join_edges_world: Vec<WorldJoinEdge> = cand
        .join_edges
        .iter()
        .map(|je| {
            let wx = cx + span.tangent_xz[0] * je.offset_m;
            let wz = cz + span.tangent_xz[1] * je.offset_m;
            WorldJoinEdge {
                side: je.side.clone(),
                world_midpoint_xyz: [wx, floor_y + 0.5 * je.height_m, wz],
                height_m: je.height_m,
                profile: je.profile.clone(),
            }
        })
        .collect();

    let fixture_sockets_world: Vec<WorldFixtureSocket> = cand
        .fixture_sockets
        .iter()
        .map(|fs| {
            let wx = cx
                + span.tangent_xz[0] * fs.local_position_m[0]
                + span.street_outward_normal_xz[0] * fs.local_position_m[2];
            let wz = cz
                + span.tangent_xz[1] * fs.local_position_m[0]
                + span.street_outward_normal_xz[1] * fs.local_position_m[2];
            let nwx = span.tangent_xz[0] * fs.local_normal_xz[0]
                + span.street_outward_normal_xz[0] * fs.local_normal_xz[1];
            let nwz = span.tangent_xz[1] * fs.local_normal_xz[0]
                + span.street_outward_normal_xz[1] * fs.local_normal_xz[1];
            let nlen = nwx.hypot(nwz).max(1e-6);
            WorldFixtureSocket {
                id: fs.id.clone(),
                role: fs.role.clone(),
                world_position_xyz: [wx, floor_y + fs.local_position_m[1], wz],
                world_normal_xz: [nwx / nlen, nwz / nlen],
            }
        })
        .collect();

    *global_seq += 1;
    let yaw_deg = (axis_to_yaw_deg(span.street_outward_normal_xz) - cand.local_front_yaw_offset_deg)
        .rem_euclid(360.0);

    let placement = StreetwallPlacement {
        placement_id: format!("v5_{}_p{:04}", span.span_id, *global_seq),
        span_id: span.span_id.clone(),
        street_id: span.street_id.clone(),
        district_id: span.district_id.clone(),
        archetype: span.archetype,
        asset_id: cand.asset_id.clone(),
        facade_archetype: cand.facade_archetype.clone(),
        role,
        center_xz: [cx, cz],
        footprint_xz: obb.corners.to_vec(),
        foundation_footprint_xz,
        floor_y_m: floor_y,
        eave_y_m: eave_y,
        ridge_y_m: ridge_y,
        storeys: cand.storeys,
        storey_heights_m: cand.storey_heights_m.clone(),
        yaw_deg,
        uniform_scale: 1.0,
        catalog_bounds_m: cand.raw_bounds_m,
        frontage_width_m: cand.frontage_w,
        depth_m: cand.depth_d,
        s_start_m: u_start,
        s_end_m: u_start + cand.frontage_w,
        side: span.side,
        street_normal_xz: span.street_outward_normal_xz,
        secondary_street_normal_xz: secondary_normal_xz,
        facade_coverage: FacadeCoverageFlags {
            front_facade: true,
            left_side_facade: true,
            right_side_facade: true,
            rear_facade: true,
            roof_silhouette: true,
            dual_frontage_corner: role == StreetwallPlacementRole::CornerTurnBuilding
                && secondary_normal_xz.is_some(),
            alley_depth_layer,
        },
        entrance_world_xyz,
        join_edges_world,
        wall_surface_bindings: cand.wall_surface_bindings.clone(),
        fixture_sockets_world,
        awning_clearance_m: cand.awning_clearance_m,
        used_sidecar: cand.used_sidecar,
        sidecar_fields_consumed: cand.sidecar_fields_consumed.clone(),
    };

    Some((placement, obb, new_doors))
}

fn project_obb_onto_span(
    obb: &Obb2D,
    span: &BuildableFrontageSpan,
    max_facade_setback_m: f64,
) -> Option<(f64, f64)> {
    let rx = obb.center[0] - span.build_line_start_xz[0];
    let rz = obb.center[1] - span.build_line_start_xz[1];
    let perp = rx * span.inward_lot_normal_xz[0] + rz * span.inward_lot_normal_xz[1];
    let half_perp = obb.half_u
        * (obb.axis_u[0] * span.inward_lot_normal_xz[0]
            + obb.axis_u[1] * span.inward_lot_normal_xz[1])
            .abs()
        + obb.half_v
            * (obb.axis_v[0] * span.inward_lot_normal_xz[0]
                + obb.axis_v[1] * span.inward_lot_normal_xz[1])
                .abs();
    let front_gap = perp - half_perp;
    if front_gap < -0.5 || front_gap > max_facade_setback_m {
        return None;
    }
    let along = rx * span.tangent_xz[0] + rz * span.tangent_xz[1];
    let half_along = obb.half_u
        * (obb.axis_u[0] * span.tangent_xz[0] + obb.axis_u[1] * span.tangent_xz[1]).abs()
        + obb.half_v
            * (obb.axis_v[0] * span.tangent_xz[0] + obb.axis_v[1] * span.tangent_xz[1]).abs();
    let a = (along - half_along).clamp(0.0, span.length_m);
    let b = (along + half_along).clamp(0.0, span.length_m);
    if b > a + 0.1 {
        Some((a, b))
    } else {
        None
    }
}

fn count_trailing_same(history: &[String], candidate: &str) -> usize {
    let mut cnt = 0usize;
    for prev in history.iter().rev() {
        if prev == candidate {
            cnt += 1;
        } else {
            break;
        }
    }
    cnt
}

fn compute_streetwall_metrics(
    spans: &[BuildableFrontageSpan],
    placements: &[StreetwallPlacement],
    planned_alleys: &[PlannedAlleySpec],
    streets: &[StreetFrontageEdgeInput],
    external_doorways: &[([f64; 2], f64)],
    catalog_map: &BTreeMap<String, AssetEnvelopeSpec>,
) -> StreetwallMetrics {
    let mut primary_building_count = 0usize;
    let mut corner_building_count = 0usize;
    let mut connector_kit_count = 0usize;
    let mut alley_bridge_count = 0usize;
    let mut alley_depth_building_count = 0usize;
    let mut non_uniform_scale_violations = 0usize;
    let mut flat_slab_gap_plug_count = 0usize;
    let mut sidecar_consumed_count = 0usize;
    let mut catalog_fallback_count = 0usize;

    let mut ground_obbs: Vec<(usize, Obb2D)> = Vec::new();
    let mut carriageway_encroachment_count = 0usize;
    let mut sidewalk_encroachment_count = 0usize;
    let mut doorway_obstruction_count = 0usize;

    let mut eave_heights: Vec<f64> = Vec::new();
    let mut distinct_eave_bins: BTreeSet<i64> = BTreeSet::new();

    for (idx, p) in placements.iter().enumerate() {
        match p.role {
            StreetwallPlacementRole::CornerTurnBuilding => corner_building_count += 1,
            StreetwallPlacementRole::PrimaryStreetwallBuilding => primary_building_count += 1,
            StreetwallPlacementRole::ModularConnectorBay => connector_kit_count += 1,
            StreetwallPlacementRole::AlleyBridgeArch => alley_bridge_count += 1,
            StreetwallPlacementRole::SecondaryAlleyBuilding
            | StreetwallPlacementRole::RearCourtyardWing => alley_depth_building_count += 1,
        }
        if p.used_sidecar {
            sidecar_consumed_count += 1;
        } else {
            catalog_fallback_count += 1;
        }
        if (p.uniform_scale - 1.0).abs() > 1e-6 {
            non_uniform_scale_violations += 1;
        }
        if !catalog_map.contains_key(&p.asset_id) || p.asset_id.contains("flat_slab") || p.asset_id.contains("box_plug") {
            flat_slab_gap_plug_count += 1;
        }
        if !matches!(p.role, StreetwallPlacementRole::AlleyBridgeArch) {
            let rel_eave = (p.eave_y_m - p.floor_y_m).max(0.0);
            eave_heights.push(rel_eave);
            distinct_eave_bins.insert((rel_eave * 4.0).round() as i64);
        }

        if let Some(obb) = Obb2D::from_quad(&p.footprint_xz) {
            if p.role != StreetwallPlacementRole::AlleyBridgeArch {
                ground_obbs.push((idx, obb));
            }
            for st in streets {
                let mut min_d = f64::INFINITY;
                for seg in st.polyline_xz.windows(2) {
                    min_d = min_d.min(segment_to_obb_distance(seg[0], seg[1], &obb));
                }
                if min_d < st.carriageway_half_width_m - 1e-3 {
                    carriageway_encroachment_count += 1;
                }
                if min_d < st.sidewalk_outer_offset_m - 1e-3 {
                    sidewalk_encroachment_count += 1;
                }
            }
            if p.role != StreetwallPlacementRole::AlleyBridgeArch {
                for &(door_xz, clear_r) in external_doorways {
                    if point_to_obb_distance(door_xz, &obb) < clear_r - 1e-2 {
                        doorway_obstruction_count += 1;
                    }
                }
            }
        }
    }

    // Verify zero pairwise OBB overlap among ground-level placements AND zero self-doorway blockage.
    let mut building_overlap_count = 0usize;
    for i in 0..ground_obbs.len() {
        let (pi, obb_i) = ground_obbs[i];
        for &(pj, obb_j) in ground_obbs.iter().skip(i + 1) {
            if obb_i.overlaps(&obb_j, OBB_OVERLAP_EPS_M) {
                building_overlap_count += 1;
            }
            // Check building pi's doorways against building pj's footprint.
            for &dw in &placements[pi].entrance_world_xyz {
                let probe = [
                    dw[0] + placements[pi].street_normal_xz[0] * 0.85,
                    dw[2] + placements[pi].street_normal_xz[1] * 0.85,
                ];
                if point_to_obb_distance(probe, &obb_j) < 0.70 {
                    doorway_obstruction_count += 1;
                }
            }
            for &dw in &placements[pj].entrance_world_xyz {
                let probe = [
                    dw[0] + placements[pj].street_normal_xz[0] * 0.85,
                    dw[2] + placements[pj].street_normal_xz[1] * 0.85,
                ];
                if point_to_obb_distance(probe, &obb_i) < 0.70 {
                    doorway_obstruction_count += 1;
                }
            }
        }
    }

    // Per-span honest coverage, unplanned gap measurement, and consecutive archetype cap.
    let mut per_span_metrics = Vec::with_capacity(spans.len());
    let mut comm_avail = 0.0_f64;
    let mut comm_cov = 0.0_f64;
    let mut urb_avail = 0.0_f64;
    let mut urb_cov = 0.0_f64;
    let mut overall_avail = 0.0_f64;
    let mut overall_cov = 0.0_f64;
    let mut max_unplanned_gap_m = 0.0_f64;
    let mut max_consecutive_identical_archetypes = 0usize;

    for span in spans {
        let tier = classify_frontage_tier(span.archetype, span.is_commercial_main_street);
        let mut raw_intervals: Vec<(f64, f64, String, bool)> = Vec::new();
        let mut corner_articulated = false;

        for p in placements {
            if matches!(
                p.role,
                StreetwallPlacementRole::AlleyBridgeArch
                    | StreetwallPlacementRole::SecondaryAlleyBuilding
                    | StreetwallPlacementRole::RearCourtyardWing
            ) {
                continue;
            }
            if let Some(obb) = Obb2D::from_quad(&p.footprint_xz) {
                if let Some((a, b)) = project_obb_onto_span(&obb, span, 2.75) {
                    if p.facade_coverage.dual_frontage_corner {
                        corner_articulated = true;
                    }
                    raw_intervals.push((a, b, p.facade_archetype.clone(), true));
                }
            }
        }

        // Order along span to evaluate consecutive identical facade archetypes.
        raw_intervals.sort_by(|x, y| x.0.total_cmp(&y.0).then_with(|| x.1.total_cmp(&y.1)));
        let mut span_max_consec = 0usize;
        let mut cur_consec = 0usize;
        let mut prev_arch: Option<&str> = None;
        for (_, _, arch, _) in &raw_intervals {
            if prev_arch == Some(arch.as_str()) {
                cur_consec += 1;
            } else {
                cur_consec = 1;
                prev_arch = Some(arch.as_str());
            }
            span_max_consec = span_max_consec.max(cur_consec);
        }
        max_consecutive_identical_archetypes =
            max_consecutive_identical_archetypes.max(span_max_consec);

        let mut cov_spans: Vec<(f64, f64)> = raw_intervals.iter().map(|r| (r.0, r.1)).collect();
        let covered_m = merge_intervals_len_f64(&mut cov_spans).min(span.length_m);

        // Compute longest UNPLANNED gap along `[0, span.length_m]` (planned alleys are planned openings!).
        let mut occupied_or_planned: Vec<(f64, f64)> =
            raw_intervals.iter().map(|r| (r.0, r.1)).collect();
        for alley in planned_alleys {
            if alley.span_id == span.span_id {
                occupied_or_planned.push((alley.s_start_m, alley.s_end_m));
            }
        }
        let span_max_gap = compute_max_uncovered_gap_m(span.length_m, &mut occupied_or_planned);
        if tier != FrontageCoverageTier::RuralOutskirts {
            max_unplanned_gap_m = max_unplanned_gap_m.max(span_max_gap);
        }

        let cov_01 = (covered_m / span.length_m.max(1e-6)).clamp(0.0, 1.0);
        overall_avail += span.length_m;
        overall_cov += covered_m;
        match tier {
            FrontageCoverageTier::CommercialMainStreet => {
                comm_avail += span.length_m;
                comm_cov += covered_m;
            }
            FrontageCoverageTier::GeneralUrban => {
                urb_avail += span.length_m;
                urb_cov += covered_m;
            }
            FrontageCoverageTier::RuralOutskirts => {}
        }

        per_span_metrics.push(SpanCoverageMetric {
            span_id: span.span_id.clone(),
            street_id: span.street_id.clone(),
            district_id: span.district_id.clone(),
            tier,
            side: span.side,
            buildable_length_m: span.length_m,
            covered_length_m: covered_m,
            coverage_01: cov_01,
            max_unplanned_gap_m: span_max_gap,
            max_consecutive_identical: span_max_consec,
            placement_count: raw_intervals.len(),
            corner_articulated,
        });
    }

    let commercial_buildable_coverage_01 = if comm_avail > 1e-6 {
        (comm_cov / comm_avail).clamp(0.0, 1.0)
    } else {
        1.0
    };
    let general_urban_buildable_coverage_01 = if urb_avail > 1e-6 {
        (urb_cov / urb_avail).clamp(0.0, 1.0)
    } else {
        1.0
    };
    let overall_buildable_coverage_01 = if overall_avail > 1e-6 {
        (overall_cov / overall_avail).clamp(0.0, 1.0)
    } else {
        0.0
    };

    let (eave_height_range_m, eave_height_stddev_m) = if eave_heights.is_empty() {
        (0.0, 0.0)
    } else {
        let min_e = eave_heights.iter().copied().fold(f64::INFINITY, f64::min);
        let max_e = eave_heights.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        let mean = eave_heights.iter().sum::<f64>() / (eave_heights.len() as f64);
        let var = eave_heights
            .iter()
            .map(|e| (e - mean) * (e - mean))
            .sum::<f64>()
            / (eave_heights.len() as f64);
        (max_e - min_e, var.sqrt())
    };

    let comm_ok = comm_avail <= 1e-6
        || commercial_buildable_coverage_01 >= FrontageCoverageTier::CommercialMainStreet.min_coverage_01();
    let urban_ok = urb_avail <= 1e-6
        || general_urban_buildable_coverage_01 >= FrontageCoverageTier::GeneralUrban.min_coverage_01();
    let all_hard_gates_passed = comm_ok
        && urban_ok
        && max_unplanned_gap_m <= V5_MAX_UNPLANNED_FRONTAGE_GAP_M + 1e-6
        && max_consecutive_identical_archetypes <= V5_MAX_CONSECUTIVE_IDENTICAL_FACADES
        && doorway_obstruction_count == 0
        && carriageway_encroachment_count == 0
        && sidewalk_encroachment_count == 0
        && building_overlap_count == 0
        && non_uniform_scale_violations == 0
        && flat_slab_gap_plug_count == 0;

    StreetwallMetrics {
        span_count: spans.len(),
        placement_count: placements.len(),
        primary_building_count,
        corner_building_count,
        connector_kit_count,
        alley_bridge_count,
        alley_depth_building_count,
        planned_alley_count: planned_alleys.len(),
        commercial_buildable_length_m: comm_avail,
        commercial_covered_length_m: comm_cov,
        commercial_buildable_coverage_01,
        general_urban_buildable_length_m: urb_avail,
        general_urban_covered_length_m: urb_cov,
        general_urban_buildable_coverage_01,
        overall_buildable_coverage_01,
        max_unplanned_gap_m,
        max_consecutive_identical_archetypes,
        doorway_obstruction_count,
        carriageway_encroachment_count,
        sidewalk_encroachment_count,
        building_overlap_count,
        non_uniform_scale_violations,
        flat_slab_gap_plug_count,
        distinct_eave_heights_count: distinct_eave_bins.len(),
        eave_height_range_m,
        eave_height_stddev_m,
        sidecar_consumed_count,
        catalog_fallback_count,
        all_hard_gates_passed,
        per_span_metrics,
    }
}

fn compute_max_uncovered_gap_m(span_len: f64, intervals: &mut [(f64, f64)]) -> f64 {
    if span_len <= 1e-6 {
        return 0.0;
    }
    if intervals.is_empty() {
        return span_len;
    }
    intervals.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.total_cmp(&b.1)));
    let mut max_gap = 0.0_f64;
    let mut cursor = 0.0_f64;
    for &(a, b) in intervals.iter() {
        let ca = a.clamp(0.0, span_len);
        let cb = b.clamp(0.0, span_len);
        if ca > cursor {
            max_gap = max_gap.max(ca - cursor);
        }
        if cb > cursor {
            cursor = cb;
        }
    }
    if span_len > cursor {
        max_gap = max_gap.max(span_len - cursor);
    }
    max_gap
}

fn compute_streetwall_digest(
    world_seed: u64,
    region_id: &str,
    placements: &[StreetwallPlacement],
) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(b"SEED_V5_07_STREETWALL_FRONTAGE\0");
    h.update(&V5_STREETWALL_SCHEMA_VERSION.to_le_bytes());
    h.update(&world_seed.to_le_bytes());
    h.update(&(region_id.len() as u32).to_le_bytes());
    h.update(region_id.as_bytes());
    h.update(&(placements.len() as u64).to_le_bytes());

    let hash_f64 = |h: &mut Sha256, v: f64| {
        let bits = if v == 0.0 { 0.0_f64.to_bits() } else { v.to_bits() };
        h.update(&bits.to_le_bytes());
    };

    for p in placements {
        h.update(&(p.placement_id.len() as u32).to_le_bytes());
        h.update(p.placement_id.as_bytes());
        h.update(&(p.asset_id.len() as u32).to_le_bytes());
        h.update(p.asset_id.as_bytes());
        hash_f64(&mut h, p.center_xz[0]);
        hash_f64(&mut h, p.center_xz[1]);
        hash_f64(&mut h, p.floor_y_m);
        hash_f64(&mut h, p.eave_y_m);
        hash_f64(&mut h, p.ridge_y_m);
        hash_f64(&mut h, p.yaw_deg);
        hash_f64(&mut h, p.uniform_scale);
        hash_f64(&mut h, p.frontage_width_m);
        hash_f64(&mut h, p.depth_m);
        h.update(&[p.storeys, p.facade_coverage.alley_depth_layer]);
    }
    h.finalize()
}
