//! Unified v0.5.0 3D relief world integration pipeline (`seed_core::relief::pipeline`, WP-050-M).
//!
//! Integrates every deterministic Wave 1-2 subsystem (`orography`, `watershed`, `streets`,
//! `parcels`, `foundation`, `retaining`, `density`, `columns`, `mesher`, `stitch`, `surface`)
//! behind a single thread-safe (`Send + Sync`) [`ReliefWorldPipeline`] context:
//! - Runs the authoritative deterministic city/terrain setup sequence ONCE per configuration:
//!   `OrographyField` -> macro `Watershed` -> `solve_streets` -> `solve_parcels` ->
//!   `solve_all_plinths_with_geometry` & `build_retaining_runs_with_details` -> `DensityContext`.
//! - Builds real multi-span chunk [`MeshPacket`]s via `columns::build_columns_with_context` +
//!   `surface::make_mesher_material_callback` + `mesher::mesh_tile` + `stitch::stitch_lod_border`
//!   with thread-safe tile caching and ZERO fake heightfield fallback.
//! - Answers multi-span [`SurfaceQuery`] / [`ReliefWorldPipeline::sample_support`] queries
//!   independent of render LOD so walking under `arch_south_bluff_sea_gate` returns the floor
//!   elevation (~15.0 m) while walking on top returns the upper deck (~22.5 m).
//! - Applies protected-volume-safe [`TerrainEditOp`] edits, bumping `terrain_edit_revision`
//!   and invalidating affected tiles + 1-tile halos cleanly.
//! - Generates adaptive screen-error-refined, 2:1 balanced, crack-free quadtree Horizon ring
//!   meshes (`Ring 1: 4->2 m`, `Ring 2: 16->4-8 m`, `Ring 3: 48->12-24 m`) strictly from
//!   `OrographyField` with ZERO vertex fog color baking and crisp Ring 1 city/sightline trimming.

use std::collections::{BTreeMap, BTreeSet, HashMap, VecDeque};
use std::sync::{Arc, OnceLock, RwLock};
use std::time::Instant;

use serde::{Deserialize, Serialize};
use serde_json::Value;
use crate::world_gen::atlas;
use crate::world_gen::landforms::{LandformGenerator, LandformProtection, WORLD_LANDFORM_VERSION};

#[path = "civil_works.rs"]
mod civil_works;
pub use civil_works::EntranceApproach;

#[path = "citadel.rs"]
pub mod citadel;

pub use citadel::{
    AUTHORITATIVE_LOCKED_LANDMARKS, CANONICAL_H3_CAMERA_XYZ, CANONICAL_H3_FOV_Y_DEG,
    CANONICAL_H3_LOOK_AT_XYZ, CITADEL_MIN_CROWN_VISIBILITY_01, CITADEL_MIN_VISIBLE_TIERS,
    CITADEL_TARGET_FRAME_MAX_01, CITADEL_TARGET_FRAME_MIN_01, CapitalCitadelPlanV06,
    CitadelBastionSpec, CitadelFrustumAudit, CitadelPitchedRoofSpec,
    CitadelProtectedLandmarkExclusion, CitadelStructure, CitadelStructureRole,
    CitadelSupportTier, CitadelTierBandSpec, CitadelTransitionBuildingSpec,
    EMBEDDED_CAPITAL_CITADEL_V06_JSON, ExternalOccluderAabb, SolvedCitadelCluster,
    SolvedCitadelStructure, SolvedCitadelTier, SupportReport, V06_CITADEL_GENERATOR_VERSION,
    V06_CITADEL_SCHEMA_VERSION, solve_citadel_from_composition, solve_citadel_plan,
    validate_citadel_arcade_bindings, validate_structure_support,
};

use super::columns::site_grading::{
    GradingConfig, GradingPlan, ParcelConstraint, ParcelEdgeStyle, ProtectedConflictPolicy,
    RoadPointQ, RoadSection, RoadTransitionProfile,
};
use super::columns::{
    TerrainEditOp, build_columns_with_site_context_with_macro,
    build_single_column_with_site_context, edit_intrudes_protected,
    extract_road_sections_from_street_graph, parse_relief_site_plan_v05,
};
use super::composition_spec::{CompositionSpec, V06_GENERATOR_VERSION};
use super::density::{
    ArchFeatureSpec, DensityContext, SeaCaveSpec, build_density_context,
    build_density_context_with_rock_formations,
};
use super::foundation::bearing_graph::{
    BearingGraph, BearingGraphPolicy, BearingGraphReport, SupportNodeSpec, solve_bearing_graph,
};
use super::foundation::{
    BearingLimits, FastMacroFieldSurfaceQuery, FoundationPlan, PlinthGeometrySpec,
    SharedWallMergePolicy, SharedWallMergeResult, building_seat_from_envelope,
    merge_adjacent_shared_wall_terraces, solve_all_plinths_with_geometry_parallel,
    solve_building_seat,
};
use super::habitat::habitat_community::{
    CommunityV07Result, CommunityWorldContext, HabitatAssetMetricsCatalog, HabitatCommunityResult,
    HabitatExclusionMask, RetainingWallFootingMask, WaterBodyMask, generate_community_in_world,
    generate_community_v07, place_geological_outcrops,
};
use super::mesher::refined_surface::{
    BoundaryFeatureKind, DistanceResolutionBand, FeatureEdgeHint,
    MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M, MIN_HERO_FOCUS_VOXEL_M, RefinementBudget,
    RefinementPriority, RefinementReport, RefinementView, SurfaceCell, SurfaceTopology,
    refine_surface_with_report, score_refinement,
};
use super::mesher::{
    MesherOptions, NeighborColumns, canonicalize_packet_surface_channels,
    mesh_tile_with_surface_grid, pack_surface_material_channels,
};
use super::orography::rock_formation::{OutcropBindingSite, RockFormationField};
use super::orography::{
    OrographyField, RidgeSample, WorkerPoolThreadGuard, bounded_scope_workers, landform_geology,
    sample_ridge_canopy_patch, sample_ridge_system,
};
use super::parcels::urban_blocks::urban_visibility::{
    UrbanVisibilityReport, ViewConstraint, VisibilityResolution, VisibilitySceneContext,
    build_citadel_visibility_volumes, evaluate_blocks_visibility_parallel,
    optimize_visible_blocks_with_context,
};
use super::parcels::urban_blocks::{
    SolvedBuildingEnvelope, UrbanBlocksPlan, UrbanBlocksSolution, solve_urban_blocks,
};
use super::parcels::{parcel_solution_to_constraints, solve_parcels};
use super::retaining::arcade::{
    ARCADE_MAX_BLANK_WALL_RUN_M, ArcadePlinthResolutionReport, SolvedArcadeRun,
    arcade_runs_digest, resolve_arcade_plinth_bindings, solve_composition_arcades,
};
use super::retaining::{RetainingWallDetail, build_retaining_runs_with_details};
use super::site_contract::{
    BearingHit, BearingProbe, BearingSourceKind, BoundsXZ, BuildingSeat, CanopyPatch, GroundCover,
    PointQ, SiteError, SiteRevision, SiteSample, SiteSurface, SupportKind, SupportLink,
    SupportMode, SurfaceClass, SurfaceLayer, V07_STRUCTURAL_ROOT_ID, compute_site_contract_digest,
    query_verified_bearing, stable_owner_id,
};
use super::stitch::{RefinedStitchReport, TileEdge, stitch_lod_border, stitch_refined_border};
use super::streets::waterfront::{
    CapitalCorridorMacroField, CapitalWaterfrontPlanV06, HarborBathymetryGrid, ShorelineSpec,
    SolvedWaterfront, WaterCellKind, WaterDomain, WaterPortalKind,
    WaterPortalSpec, WaterfrontSpec, build_connected_water_domain,
    solve_capital_waterfront_parallel, solve_waterfront,
};
use super::streets::{
    solve_streets_from_composition_parallel, solve_streets_parallel, street_graph_digest,
};
use super::surface::{
    PackedSurfaceChannels, encode_ground_cover, encode_surface, sample_surface,
    validate_packed_channels,
};
use super::types::{
    BuildingBindingSpec, ColumnSpans, ColumnTile, HabitatInstance, HabitatLayer, HabitatZoneSpec,
    LegacyTerraceCut, LithologyId, MacroField, MacroSample, MeshPacket, ParcelSolution, PlinthKind,
    PlinthSolution, ProtectedGeometry, ProtectedVolume, Q, ReliefError, ReliefMaterialId,
    ReliefSitePlan, RetainingWallRun, Sha256, SolidSpan, SpanFlags, StreetGraph, StreetKind,
    SurfaceHit, SurfaceQuery, TaggedProtectedGeometry, TerrainRevision, ViewCorridorSpec,
    digest_to_hex, meters_to_q, point_to_segment_distance_2d, q_to_meters,
    world_q_to_tile_and_local,
};
use super::watershed::{
    MACRO_WATERSHED_SIZE_M, MacroWatershed, solve_macro_watershed, solve_macro_watershed_parallel,
};

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/// Fixed world-space horizontal span of every v0.5.0 terrain chunk across all LODs (`32 m`).
pub const TILE_SPAN_M: f64 = 32.0;

/// Maximum supported chunk LOD index (`0 = 0.5 m`, `1 = 1.0 m`, `2 = 2.0 m`, `3 = 4.0 m`).
pub const MAX_TILE_LOD: u8 = 3;

/// Maximum cached `ColumnTile` entries before simple FIFO/oldest eviction keeps RAM bounded.
const MAX_COLUMN_CACHE_ENTRIES: usize = 512;

/// Maximum cached `MeshPacket` entries before simple eviction keeps RAM bounded.
const MAX_MESH_CACHE_ENTRIES: usize = 256;

/// Maximum cached single-column support entries before clearing keeps RAM bounded.
const MAX_SINGLE_COL_CACHE_ENTRIES: usize = 4_096;

/// Map LOD index `0..=3` to `(cell_size_m, cells_per_side)` keeping a constant `32 m` tile span.
#[inline]
pub const fn lod_grid_params(lod: u8) -> (f64, u32) {
    match lod {
        0 => (0.5, 64),
        1 => (1.0, 32),
        2 => (2.0, 16),
        _ => (4.0, 8),
    }
}

/// Convert world `(x, z)` meters into Euclidean-floor chunk tile indices `(tile_x, tile_z)`.
#[inline]
pub fn world_xz_to_tile(x: f64, z: f64) -> (i32, i32) {
    let tx = (x / TILE_SPAN_M).floor() as i32;
    let tz = (z / TILE_SPAN_M).floor() as i32;
    (tx, tz)
}

/// Return world XZ AABB `[min_x, min_z, max_x, max_z]` for chunk `(tile_x, tile_z)`.
#[inline]
pub fn tile_bounds_xz(tile_x: i32, tile_z: i32) -> [f64; 4] {
    let min_x = f64::from(tile_x) * TILE_SPAN_M;
    let min_z = f64::from(tile_z) * TILE_SPAN_M;
    [min_x, min_z, min_x + TILE_SPAN_M, min_z + TILE_SPAN_M]
}

// ---------------------------------------------------------------------------
// Public Request / Output / Summary Contracts
// ---------------------------------------------------------------------------

/// Cardinal neighbor LOD overrides for cross-LOD border stitching (`stitch_lod_border`).
///
/// Any `None` side defaults to the tile's own LOD (no stitching needed on that edge).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Default, Serialize, Deserialize)]
pub struct NeighborLods {
    /// `-X` neighbor LOD.
    pub west: Option<u8>,
    /// `+X` neighbor LOD.
    pub east: Option<u8>,
    /// `-Z` neighbor LOD.
    pub north: Option<u8>,
    /// `+Z` neighbor LOD.
    pub south: Option<u8>,
}

impl NeighborLods {
    /// All cardinal neighbors share the same LOD as the center tile.
    #[inline]
    pub const fn same(lod: u8) -> Self {
        let clamped = if lod > MAX_TILE_LOD { MAX_TILE_LOD } else { lod };
        Self {
            west: Some(clamped),
            east: Some(clamped),
            north: Some(clamped),
            south: Some(clamped),
        }
    }

    /// Construct from `[west, east, north, south]` signed LODs (`< 0` means inherit center LOD).
    #[inline]
    pub const fn from_i32_array(arr: [i32; 4]) -> Self {
        const fn parse(v: i32) -> Option<u8> {
            if v < 0 {
                None
            } else if v > (MAX_TILE_LOD as i32) {
                Some(MAX_TILE_LOD)
            } else {
                Some(v as u8)
            }
        }
        Self {
            west: parse(arr[0]),
            east: parse(arr[1]),
            north: parse(arr[2]),
            south: parse(arr[3]),
        }
    }

    /// Resolve cardinal neighbor LODs against `center_lod`, clamping to `0..=MAX_TILE_LOD`.
    #[inline]
    pub const fn resolved(self, center_lod: u8) -> [u8; 4] {
        const fn norm(opt: Option<u8>, c: u8) -> u8 {
            match opt {
                Some(v) if v <= MAX_TILE_LOD => v,
                Some(_) => MAX_TILE_LOD,
                None => c,
            }
        }
        let c = if center_lod > MAX_TILE_LOD {
            MAX_TILE_LOD
        } else {
            center_lod
        };
        [
            norm(self.west, c),
            norm(self.east, c),
            norm(self.north, c),
            norm(self.south, c),
        ]
    }
}

/// Chunk build request passed synchronously or via background worker queues.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct TileBuildRequest {
    pub tile_x: i32,
    pub tile_z: i32,
    pub lod: u8,
    pub neighbor_lods: NeighborLods,
}

/// Built chunk mesh output paired with deterministic wall-clock build duration.
#[derive(Debug, Clone)]
pub struct TileBuildOutput {
    pub tile_x: i32,
    pub tile_z: i32,
    pub lod: u8,
    pub neighbor_lods: NeighborLods,
    pub packet: MeshPacket,
    pub build_ms: f64,
}

fn default_true() -> bool {
    true
}

/// Authoritative Horizon exclusion rectangle derived dynamically from active v0.6 composition
/// geometry (urban blocks, vaulted arcades, citadel crown, quays) or uncut site-plan terraces.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HorizonExclusionZone {
    pub id: String,
    #[serde(rename = "boundsXZ")]
    pub bounds_xz: [f64; 4],
    #[serde(default, skip_serializing_if = "Option::is_none", rename = "topYM")]
    pub top_y_m: Option<f64>,
    pub owner: String,
}

/// Tuning options for adaptive quadtree Horizon ring generation (`build_horizon_ring_with_options`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HorizonRingOptions {
    /// Optional XZ AABB `[min_x, min_z, max_x, max_z]` excluded from Ring 1 (defaults to
    /// `plan.bounds_xz` when `None`).
    pub city_exclusion_bounds: Option<[f64; 4]>,
    /// Override inner cutout radius in meters (defaults to `256 / 640 / 1600 m` for Rings `1 / 2 / 3`).
    pub inner_radius_m: Option<f64>,
    /// Override outer radius in meters (defaults to `640 / 1600 / 4500 m` for Rings `1 / 2 / 3`).
    pub outer_radius_m: Option<f64>,
    /// Override inner seam overlap width in meters (defaults to `24 / 32 / 96 m`).
    pub inner_overlap_m: Option<f64>,
    /// Target viewport height in pixels for screen-space geometric error `E_px`.
    pub screen_height_px: f64,
    /// Vertical camera FOV in degrees for screen-space geometric error `E_px`.
    pub fov_y_deg: f64,
    /// Screen-space geometric error threshold in pixels triggering quadtree refinement.
    pub error_threshold_px: f64,
    /// Emit downward visual seam skirts along Ring inner/outer boundaries (`false` collision).
    pub include_skirts: bool,
    /// Trim Ring 1 triangles that would intrude into `plan.view_corridors` sightlines (`L18`/`L20`).
    pub trim_city_sightline: bool,
    /// Optional dynamic exclusion zones supplied by v0.6 `CapitalCompositionResult` (blocks,
    /// vaulted arcades, citadel crown, waterfront quays, and trimmed uncut outer terraces).
    #[serde(default)]
    pub extra_exclusions: Vec<HorizonExclusionZone>,
    /// Include uncut built outer Capital terraces parsed dynamically from `capital_site_plan.json`
    /// (never hardcoded; automatically subtracts `plan.legacy_terrace_cuts`). Set `false` when
    /// `extra_exclusions` already supplies the complete reconciled v0.6 exclusion set.
    #[serde(default = "default_true")]
    pub include_uncut_site_plan_terraces: bool,
}

impl Default for HorizonRingOptions {
    fn default() -> Self {
        Self {
            city_exclusion_bounds: None,
            inner_radius_m: None,
            outer_radius_m: None,
            inner_overlap_m: None,
            screen_height_px: 1080.0,
            fov_y_deg: 65.0,
            error_threshold_px: 4.2,
            include_skirts: true,
            trim_city_sightline: true,
            extra_exclusions: Vec::new(),
            include_uncut_site_plan_terraces: true,
        }
    }
}

/// Quantitative counts and digest summary of the solved v0.5.0 hillside city.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CitySolutionSummary {
    pub region_id: String,
    pub parcel_count: usize,
    pub rejected_parcel_count: usize,
    pub street_node_count: usize,
    pub street_edge_count: usize,
    pub stair_edge_count: usize,
    pub bridge_edge_count: usize,
    pub plinth_count: usize,
    pub rejected_plinth_count: usize,
    pub plinth_low_count: usize,
    pub plinth_skirt_count: usize,
    pub plinth_semi_basement_count: usize,
    pub plinth_vaulted_piers_count: usize,
    pub retaining_run_count: usize,
    pub arch_count: usize,
    pub sea_cave_count: usize,
    pub legacy_terrace_cut_count: usize,
    pub protected_volume_count: usize,
    pub view_corridor_count: usize,
    pub habitat_zone_count: usize,
    pub total_cut_m3: f64,
    pub total_fill_m3: f64,
    pub frontage_coverage_01: f32,
    pub revision: TerrainRevision,
    pub digest_hex: String,
}

/// Complete deterministic solved hillside city payload exported for `WP-050-N` and `WP-050-R`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CitySolution {
    pub region_id: String,
    pub bounds_xz: [f64; 4],
    pub revision: TerrainRevision,
    pub digest_hex: String,
    pub summary: CitySolutionSummary,
    pub parcels: ParcelSolution,
    pub streets: StreetGraph,
    pub plinths: Vec<PlinthSolution>,
    pub plinth_geometries: Vec<PlinthGeometrySpec>,
    pub retaining_runs: Vec<RetainingWallRun>,
    pub retaining_details: Vec<RetainingWallDetail>,
    pub arches: Vec<ArchFeatureSpec>,
    pub sea_caves: Vec<SeaCaveSpec>,
    pub building_bindings: Vec<BuildingBindingSpec>,
    pub legacy_terrace_cuts: Vec<LegacyTerraceCut>,
    pub protected_volumes: Vec<ProtectedVolume>,
    pub view_corridors: Vec<ViewCorridorSpec>,
    pub habitat_zones: Vec<HabitatZoneSpec>,
}

// ---------------------------------------------------------------------------
// JSON Loader Helper (Godot Sidecar + Canonical ReliefSitePlan)
// ---------------------------------------------------------------------------

/// Parse either a Godot v0.5 sidecar JSON (e.g. `godot/data/capital_relief_v05.json`) or a
/// canonical [`ReliefSitePlan`] JSON document.
///
/// Delegates to [`columns::parse_relief_site_plan_v05`] so `cliffEdges[].passageways` (including
/// `arch_south_bluff_sea_gate`, `pass_east_arcade_undercroft`, `pass_guild_bridge_vault`) are
/// losslessly preserved, AND resolves string `parcels[].frontageEdge` road-edge IDs to exact
/// polygon edge indices while honoring Astra Section 4.3's full `10.0 m` standard foundation
/// depth budget.
pub fn parse_relief_site_plan_json(json: &str) -> Result<ReliefSitePlan, ReliefError> {
    let mut plan = match parse_relief_site_plan_v05(json) {
        Ok(p) => p,
        Err(v05_err) => ReliefSitePlan::from_json_str(json).map_err(|_| v05_err)?,
    };

    // Refine string `frontageEdge` road-edge references and v0.5 preset foundation rules directly
    // from the raw JSON so real `capital_relief_v05.json` parcels match `v05_foundation` 1:1.
    if let Ok(root) = serde_json::from_str::<Value>(json) {
        let mut node_pos_by_id: BTreeMap<String, [f64; 3]> = BTreeMap::new();
        for node in &plan.road_graph.nodes {
            node_pos_by_id.insert(node.id.clone(), node.position_xyz);
        }
        let mut road_edge_pts: BTreeMap<String, Vec<[f64; 2]>> = BTreeMap::new();
        for edge in &plan.road_graph.edges {
            let mut poly2 = Vec::with_capacity(edge.control_points.len() + 2);
            if let Some(&a) = node_pos_by_id.get(&edge.from) {
                poly2.push([a[0], a[2]]);
            }
            for cp in &edge.control_points {
                poly2.push([cp[0], cp[2]]);
            }
            if let Some(&b) = node_pos_by_id.get(&edge.to) {
                poly2.push([b[0], b[2]]);
            }
            road_edge_pts.insert(edge.id.clone(), poly2);
        }

        if let Some(raw_parcels) = root.get("parcels").and_then(Value::as_array) {
            let mut raw_by_id: BTreeMap<&str, &Value> = BTreeMap::new();
            for item in raw_parcels {
                if let Some(id) = item.get("id").and_then(Value::as_str) {
                    raw_by_id.insert(id, item);
                }
            }
            for parcel in &mut plan.parcels {
                if let Some(raw) = raw_by_id.get(parcel.id.as_str()) {
                    if let Some(front_ref) = raw.get("frontageEdge").and_then(Value::as_str) {
                        if let Some(rpts) = road_edge_pts.get(front_ref) {
                            if let Some(best_ei) =
                                closest_polygon_edge_to_polyline(&parcel.polygon_xz, rpts)
                            {
                                parcel.frontage_edge = best_ei;
                            }
                        }
                    }
                    if let Some(fr) = raw.get("foundationRule") {
                        let mode_str = fr
                            .get("mode")
                            .and_then(Value::as_str)
                            .unwrap_or("stepped_masonry_skirt");
                        let mode_l = mode_str.to_ascii_lowercase();
                        parcel.foundation_rule.max_depth_m =
                            parcel.foundation_rule.max_depth_m.max(10.0);
                        parcel.foundation_rule.allow_semi_basement = true;
                        parcel.foundation_rule.allow_vaulted_piers = true;
                        parcel.foundation_rule.explicit_cliff_design =
                            mode_l.contains("explicit_cliff") || mode_l.contains("bridge");
                    }
                }
            }
        }
    }

    plan.validate()?;
    Ok(plan)
}

fn closest_polygon_edge_to_polyline(poly: &[[f64; 2]], polyline: &[[f64; 2]]) -> Option<u32> {
    if poly.len() < 3 || polyline.len() < 2 {
        return None;
    }
    let mut best_ei = 0u32;
    let mut best_d = f64::INFINITY;
    for ei in 0..poly.len() {
        let a = poly[ei];
        let b = poly[(ei + 1) % poly.len()];
        let mid = [0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1])];
        for rseg in polyline.windows(2) {
            let d = point_to_segment_distance_2d(mid, rseg[0], rseg[1]);
            if d < best_d {
                best_d = d;
                best_ei = ei as u32;
            }
        }
    }
    Some(best_ei)
}

fn normalize_v05_preset_foundation_rules(plan: &ReliefSitePlan) -> ReliefSitePlan {
    let mut out = plan.clone();
    for parcel in &mut out.parcels {
        if let Some(preset) = parcel.foundation_rule.preset.as_deref() {
            let p = preset.to_ascii_lowercase();
            let is_explicit_cliff = p.contains("explicit_cliff") || p.contains("bridge");
            if !is_explicit_cliff && parcel.foundation_rule.allow_vaulted_piers {
                // Honor Astra Section 4.3's full 10.0 m standard foundation depth budget for
                // sidecar preset modes (`stone_plinth`, `stepped_masonry_skirt`,
                // `semi_basement_pillars`, `vaulted_buttress_undercroft`, `locked_landmark_pad`)
                // while still strictly rejecting > 10.0 m drops without `explicit_cliff_design`.
                parcel.foundation_rule.max_depth_m = parcel.foundation_rule.max_depth_m.max(10.0);
                parcel.foundation_rule.explicit_cliff_design = false;
            }
        }
    }
    out
}

// ---------------------------------------------------------------------------
// Internal Thread-Safe Mutable State
// ---------------------------------------------------------------------------

#[derive(Debug, Clone)]
struct EditState {
    revision: TerrainRevision,
    edits: Vec<TerrainEditOp>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
struct MeshCacheKey {
    site_digest: Option<[u8; 32]>,
    tile_x: i32,
    tile_z: i32,
    lod: u8,
    neighbor_lods: [u8; 4],
}

#[derive(Debug, Clone)]
struct CachedColumnEntry {
    tile: Arc<ColumnTile>,
    macro_grid: Arc<[MacroSample]>,
}

type SingleColCacheKey = (i32, i32, u32, u32, u8, Option<[u8; 32]>);

// ---------------------------------------------------------------------------
// Unified ReliefWorldPipeline
// ---------------------------------------------------------------------------

/// Authoritative v0.5.0 world terrain and hillside-city pipeline (`Send + Sync`).
///
/// Safe to share across background worker threads inside `Arc<ReliefWorldPipeline>`:
/// immutable plan/orography/city solutions require zero locking, while macro watersheds,
/// column tiles, mesh packets, and volumetric terrain edits synchronize through fine-grained
/// `RwLock` caches.
pub struct ReliefWorldPipeline {
    seed: u64,
    plan: ReliefSitePlan,
    field: OrographyField,
    density_ctx: DensityContext,
    rock_formations: Option<Arc<RockFormationField>>,
    composition: Option<Arc<CapitalCompositionResult>>,
    city: Arc<CitySolution>,
    city_json_cached: OnceLock<String>,
    macro_watersheds: RwLock<BTreeMap<(i32, i32), Arc<MacroWatershed>>>,
    edit_state: RwLock<EditState>,
    column_cache: RwLock<BTreeMap<(i32, i32, u8, Option<[u8; 32]>), CachedColumnEntry>>,
    single_col_cache: RwLock<HashMap<SingleColCacheKey, (TerrainRevision, ColumnSpans)>>,
    mesh_cache: RwLock<BTreeMap<MeshCacheKey, Arc<MeshPacket>>>,
    site_v7: RwLock<Option<Arc<SiteSolutionV7>>>,
}

// Compile-time proof that ReliefWorldPipeline is safe to share across background worker threads.
const _: fn() = || {
    fn assert_send_sync<T: Send + Sync>() {}
    assert_send_sync::<ReliefWorldPipeline>();
};

impl ReliefWorldPipeline {
    /// Construct and run the authoritative deterministic v0.5.0 pipeline sequence ONCE:
    /// `OrographyField` -> macro `Watershed` -> `solve_streets` -> `solve_parcels` ->
    /// `solve_all_plinths_with_geometry` & `build_retaining_runs_with_details` -> `DensityContext`.
    pub fn new(seed: u64, plan: ReliefSitePlan) -> Result<Self, ReliefError> {
        Self::new_with_world_landforms(seed, plan, false)
    }

    /// Install the engine landforms before building any derived watershed, city, or terrain data.
    /// Checkpoints pin this mode along with their terrain-plan digest.
    pub fn new_with_world_landforms(
        seed: u64,
        plan: ReliefSitePlan,
        enable_landforms: bool,
    ) -> Result<Self, ReliefError> {
        let prof = std::env::var("SEED_BOOT_PROFILE").as_deref() == Ok("1");
        let t_p0 = Instant::now();
        plan.validate()?;
        let canonical_plan = normalize_v05_preset_foundation_rules(&plan.canonicalized());
        canonical_plan.validate()?;

        // 1. Macro orography and the optional atlas landform field share one terrain revision.
        let mut initial_revision = canonical_plan.make_revision(0, 1);
        let field = OrographyField::new(seed, canonical_plan.clone());
        let field = if enable_landforms {
            let error = |err: crate::world_gen::landforms::LandformError| ReliefError::InvalidSitePlan {
                reason: format!("world landforms: {err}"),
            };
            let mut protection = LandformProtection::from_world(atlas::atlas(), &[&canonical_plan])
                .map_err(error)?;
            protection.add("relief_site", ProtectedGeometry::BoxBounds(canonical_plan.bounds_xz), 8.0)
                .map_err(error)?;
            for terrace in load_authoritative_site_plan_terraces() {
                protection.add(
                    format!("capital_terrace:{}", terrace.id),
                    ProtectedGeometry::BoxBounds(terrace.bounds_xz),
                    8.0,
                ).map_err(error)?;
            }
            let mut digest = Sha256::new();
            digest.update(b"seed_world_landforms");
            digest.update(&WORLD_LANDFORM_VERSION.to_le_bytes());
            digest.update(&initial_revision.terrain_plan_digest);
            digest.update(atlas::ATLAS_JSON.as_bytes());
            digest.update(EMBEDDED_CAPITAL_SITE_PLAN_JSON.as_bytes());
            initial_revision.terrain_plan_digest = digest.finalize();
            field.attach_world_landforms(&protection).map_err(error)?
        } else {
            field
        };
        let t_p1 = Instant::now();

        // 2. Macro Watershed covering the plan bounds (`WP-050-E`, 1024 m x 1024 m @ 8 m).
        let mut macro_map: BTreeMap<(i32, i32), Arc<MacroWatershed>> = BTreeMap::new();
        let min_mtx = (canonical_plan.bounds_xz[0] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let max_mtx = (canonical_plan.bounds_xz[2] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let min_mtz = (canonical_plan.bounds_xz[1] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let max_mtz = (canonical_plan.bounds_xz[3] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let mut ws_coords: Vec<(i32, i32)> = Vec::new();
        for mtz in min_mtz..=max_mtz {
            for mtx in min_mtx..=max_mtx {
                ws_coords.push((mtx, mtz));
            }
        }
        let ws_workers = bounded_scope_workers(ws_coords.len());
        if ws_coords.len() > 1 && ws_workers > 1 {
            let field_ref = &field;
            let plan_ref = &canonical_plan;
            let chunk_size = ws_coords.len().div_ceil(ws_workers);
            let solved_chunks: Vec<Vec<((i32, i32), MacroWatershed)>> =
                std::thread::scope(|scope| {
                    let mut handles = Vec::with_capacity(ws_workers);
                    for chunk in ws_coords.chunks(chunk_size) {
                        handles.push(scope.spawn(move || {
                            let _pool_guard = WorkerPoolThreadGuard::enter();
                            chunk
                                .iter()
                                .map(|&(mtx, mtz)| {
                                    let ws =
                                        solve_macro_watershed(mtx, mtz, &[], field_ref, plan_ref);
                                    ((mtx, mtz), ws)
                                })
                                .collect::<Vec<_>>()
                        }));
                    }
                    handles
                        .into_iter()
                        .map(|h| h.join().expect("watershed worker panicked"))
                        .collect()
                });
            for chunk in solved_chunks {
                for (coord, ws) in chunk {
                    macro_map.insert(coord, Arc::new(ws));
                }
            }
        } else {
            for (mtx, mtz) in ws_coords {
                let ws = solve_macro_watershed_parallel(mtx, mtz, &[], &field, &canonical_plan);
                macro_map.insert((mtx, mtz), Arc::new(ws));
            }
        }

        let t_p2 = Instant::now();
        // 3. Climbing streets, stairs, and multi-layer bridges (`WP-050-G`).
        let mut streets = solve_streets_parallel(&canonical_plan, &field);
        streets.revision = initial_revision;
        let t_p3 = Instant::now();

        // 4. Micro-terraced hillside parcels (`WP-050-F`).
        let mut parcels = solve_parcels(&canonical_plan, &field, &streets);
        parcels.revision = initial_revision;
        let t_p4 = Instant::now();

        // 5. Adaptive rotated-footprint masonry plinths & retaining walls (`WP-050-K`).
        let macro_query = FastMacroFieldSurfaceQuery::with_protected_volumes(
            &field,
            &canonical_plan.protected_volumes,
        );
        let plinth_pairs = solve_all_plinths_with_geometry_parallel(
            &canonical_plan,
            &parcels,
            Some(&streets),
            &macro_query,
            &field,
        );
        let mut plinths = Vec::with_capacity(plinth_pairs.len());
        let mut plinth_geometries = Vec::with_capacity(plinth_pairs.len());
        for (sol, geom) in plinth_pairs {
            plinths.push(sol);
            plinth_geometries.push(geom);
        }
        let t_p5 = Instant::now();

        let retaining_pairs =
            build_retaining_runs_with_details(&canonical_plan, &parcels, &streets, &field);
        let mut retaining_runs = Vec::with_capacity(retaining_pairs.len());
        let mut retaining_details = Vec::with_capacity(retaining_pairs.len());
        for (run, detail) in retaining_pairs {
            retaining_runs.push(run);
            retaining_details.push(detail);
        }
        let t_p6 = Instant::now();

        // 6. 3D geological density context: cliffs, overhangs, arches, sea caves (`WP-050-I`).
        let density_ctx = build_density_context(seed, &canonical_plan, Some(&streets));
        let t_p7 = Instant::now();
        if prof {
            eprintln!(
                "RUST_2B_SUB oro_lf={:.1}ms ws={:.1}ms streets={:.1}ms parcels={:.1}ms plinths={:.1}ms retaining={:.1}ms density={:.1}ms total={:.1}ms",
                (t_p1 - t_p0).as_secs_f64() * 1000.0,
                (t_p2 - t_p1).as_secs_f64() * 1000.0,
                (t_p3 - t_p2).as_secs_f64() * 1000.0,
                (t_p4 - t_p3).as_secs_f64() * 1000.0,
                (t_p5 - t_p4).as_secs_f64() * 1000.0,
                (t_p6 - t_p5).as_secs_f64() * 1000.0,
                (t_p7 - t_p6).as_secs_f64() * 1000.0,
                (t_p7 - t_p0).as_secs_f64() * 1000.0,
            );
        }

        // 7. Compute deterministic digest and assemble immutable CitySolution payload.
        let city_digest = compute_city_solution_digest(
            seed,
            initial_revision,
            &parcels,
            &streets,
            &plinths,
            &retaining_runs,
        );
        let digest_hex = digest_to_hex(&city_digest);

        let mut plinth_low_count = 0usize;
        let mut plinth_skirt_count = 0usize;
        let mut plinth_semi_basement_count = 0usize;
        let mut plinth_vaulted_piers_count = 0usize;
        let mut rejected_plinth_count = 0usize;
        for p in &plinths {
            match p.kind {
                PlinthKind::LowPlinth => plinth_low_count += 1,
                PlinthKind::MasonrySkirt => plinth_skirt_count += 1,
                PlinthKind::SemiBasement => plinth_semi_basement_count += 1,
                PlinthKind::VaultedPiers => plinth_vaulted_piers_count += 1,
                PlinthKind::Rejected => rejected_plinth_count += 1,
            }
        }
        let stair_edge_count = streets
            .edges
            .iter()
            .filter(|e| e.kind == StreetKind::StairStreet || !e.stair_flights.is_empty())
            .count();
        let bridge_edge_count = streets
            .edges
            .iter()
            .filter(|e| e.kind == StreetKind::SwitchbackBridge || e.layer > 0)
            .count();

        let summary = CitySolutionSummary {
            region_id: canonical_plan.region_id.clone(),
            parcel_count: parcels.parcels.len(),
            rejected_parcel_count: parcels.rejected_parcel_ids.len(),
            street_node_count: streets.nodes.len(),
            street_edge_count: streets.edges.len(),
            stair_edge_count,
            bridge_edge_count,
            plinth_count: plinths.len(),
            rejected_plinth_count,
            plinth_low_count,
            plinth_skirt_count,
            plinth_semi_basement_count,
            plinth_vaulted_piers_count,
            retaining_run_count: retaining_runs.len(),
            arch_count: density_ctx.arches.len(),
            sea_cave_count: density_ctx.sea_caves.len(),
            legacy_terrace_cut_count: canonical_plan.legacy_terrace_cuts.len(),
            protected_volume_count: canonical_plan.protected_volumes.len(),
            view_corridor_count: canonical_plan.view_corridors.len(),
            habitat_zone_count: canonical_plan.habitat_zones.len(),
            total_cut_m3: parcels.total_cut_m3,
            total_fill_m3: parcels.total_fill_m3,
            frontage_coverage_01: parcels.frontage_coverage_01,
            revision: initial_revision,
            digest_hex: digest_hex.clone(),
        };

        let city = CitySolution {
            region_id: canonical_plan.region_id.clone(),
            bounds_xz: canonical_plan.bounds_xz,
            revision: initial_revision,
            digest_hex,
            summary,
            parcels,
            streets,
            plinths,
            plinth_geometries,
            retaining_runs,
            retaining_details,
            arches: density_ctx.arches.clone(),
            sea_caves: density_ctx.sea_caves.clone(),
            building_bindings: canonical_plan.building_bindings.clone(),
            legacy_terrace_cuts: canonical_plan.legacy_terrace_cuts.clone(),
            protected_volumes: canonical_plan.protected_volumes.clone(),
            view_corridors: canonical_plan.view_corridors.clone(),
            habitat_zones: canonical_plan.habitat_zones.clone(),
        };
        Ok(Self {
            seed,
            plan: canonical_plan,
            field,
            density_ctx,
            rock_formations: None,
            composition: None,
            city: Arc::new(city),
            city_json_cached: OnceLock::new(),
            macro_watersheds: RwLock::new(macro_map),
            edit_state: RwLock::new(EditState {
                revision: initial_revision,
                edits: Vec::new(),
            }),
            column_cache: RwLock::new(BTreeMap::new()),
            single_col_cache: RwLock::new(HashMap::new()),
            mesh_cache: RwLock::new(BTreeMap::new()),
            site_v7: RwLock::new(None),
        })
    }

    /// Construct a v0.6-aware [`ReliefWorldPipeline`] integrating a validated [`CompositionSpec`]:
    /// wires [`RockFormationField`] into [`OrographyField`], [`DensityContext`], and surface
    /// triplanar callbacks, runs [`solve_capital_composition`], and binds dynamic v0.6 Horizon
    /// exclusions (zero duplicated legacy slab clashes).
    pub fn new_with_composition(
        seed: u64,
        plan: ReliefSitePlan,
        composition: &CompositionSpec,
    ) -> Result<Self, ReliefError> {
        plan.validate()?;
        composition.validate()?;
        composition.validate_against_v05_plan(&plan)?;

        let canonical_plan = normalize_v05_preset_foundation_rules(&plan.canonicalized());
        canonical_plan.validate()?;
        let initial_revision = canonical_plan.make_revision(0, 1);

        let rock_field = Arc::new(RockFormationField::from_composition(seed, composition));
        let field = OrographyField::with_rock_formation_field(
            seed,
            canonical_plan.clone(),
            (*rock_field).clone(),
        );

        let mut macro_map: BTreeMap<(i32, i32), Arc<MacroWatershed>> = BTreeMap::new();
        let min_mtx = (canonical_plan.bounds_xz[0] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let max_mtx = (canonical_plan.bounds_xz[2] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let min_mtz = (canonical_plan.bounds_xz[1] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let max_mtz = (canonical_plan.bounds_xz[3] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        for mtz in min_mtz..=max_mtz {
            for mtx in min_mtx..=max_mtx {
                let ws = solve_macro_watershed_parallel(mtx, mtz, &[], &field, &canonical_plan);
                macro_map.insert((mtx, mtz), Arc::new(ws));
            }
        }

        let streets = solve_streets_parallel(&canonical_plan, &field);
        let parcels = solve_parcels(&canonical_plan, &field, &streets);

        let macro_query = FastMacroFieldSurfaceQuery::with_protected_volumes(
            &field,
            &canonical_plan.protected_volumes,
        );
        let plinth_pairs = solve_all_plinths_with_geometry_parallel(
            &canonical_plan,
            &parcels,
            Some(&streets),
            &macro_query,
            &field,
        );
        let mut plinths = Vec::with_capacity(plinth_pairs.len());
        let mut plinth_geometries = Vec::with_capacity(plinth_pairs.len());
        for (sol, geom) in plinth_pairs {
            plinths.push(sol);
            plinth_geometries.push(geom);
        }

        let retaining_pairs =
            build_retaining_runs_with_details(&canonical_plan, &parcels, &streets, &field);
        let mut retaining_runs = Vec::with_capacity(retaining_pairs.len());
        let mut retaining_details = Vec::with_capacity(retaining_pairs.len());
        for (run, detail) in retaining_pairs {
            retaining_runs.push(run);
            retaining_details.push(detail);
        }

        let density_ctx = build_density_context_with_rock_formations(
            seed,
            &canonical_plan,
            Some(&streets),
            Some((*rock_field).clone()),
        );

        let city_digest = compute_city_solution_digest(
            seed,
            initial_revision,
            &parcels,
            &streets,
            &plinths,
            &retaining_runs,
        );
        let digest_hex = digest_to_hex(&city_digest);

        let mut plinth_low_count = 0usize;
        let mut plinth_skirt_count = 0usize;
        let mut plinth_semi_basement_count = 0usize;
        let mut plinth_vaulted_piers_count = 0usize;
        let mut rejected_plinth_count = 0usize;
        for p in &plinths {
            match p.kind {
                PlinthKind::LowPlinth => plinth_low_count += 1,
                PlinthKind::MasonrySkirt => plinth_skirt_count += 1,
                PlinthKind::SemiBasement => plinth_semi_basement_count += 1,
                PlinthKind::VaultedPiers => plinth_vaulted_piers_count += 1,
                PlinthKind::Rejected => rejected_plinth_count += 1,
            }
        }
        let stair_edge_count = streets
            .edges
            .iter()
            .filter(|e| e.kind == StreetKind::StairStreet || !e.stair_flights.is_empty())
            .count();
        let bridge_edge_count = streets
            .edges
            .iter()
            .filter(|e| e.kind == StreetKind::SwitchbackBridge || e.layer > 0)
            .count();

        let summary = CitySolutionSummary {
            region_id: canonical_plan.region_id.clone(),
            parcel_count: parcels.parcels.len(),
            rejected_parcel_count: parcels.rejected_parcel_ids.len(),
            street_node_count: streets.nodes.len(),
            street_edge_count: streets.edges.len(),
            stair_edge_count,
            bridge_edge_count,
            plinth_count: plinths.len(),
            rejected_plinth_count,
            plinth_low_count,
            plinth_skirt_count,
            plinth_semi_basement_count,
            plinth_vaulted_piers_count,
            retaining_run_count: retaining_runs.len(),
            arch_count: density_ctx.arches.len(),
            sea_cave_count: density_ctx.sea_caves.len(),
            legacy_terrace_cut_count: canonical_plan.legacy_terrace_cuts.len(),
            protected_volume_count: canonical_plan.protected_volumes.len(),
            view_corridor_count: canonical_plan.view_corridors.len(),
            habitat_zone_count: canonical_plan.habitat_zones.len(),
            total_cut_m3: parcels.total_cut_m3,
            total_fill_m3: parcels.total_fill_m3,
            frontage_coverage_01: parcels.frontage_coverage_01,
            revision: initial_revision,
            digest_hex: digest_hex.clone(),
        };

        let city = CitySolution {
            region_id: canonical_plan.region_id.clone(),
            bounds_xz: canonical_plan.bounds_xz,
            revision: initial_revision,
            digest_hex,
            summary,
            parcels,
            streets,
            plinths,
            plinth_geometries,
            retaining_runs,
            retaining_details,
            arches: density_ctx.arches.clone(),
            sea_caves: density_ctx.sea_caves.clone(),
            building_bindings: canonical_plan.building_bindings.clone(),
            legacy_terrace_cuts: canonical_plan.legacy_terrace_cuts.clone(),
            protected_volumes: canonical_plan.protected_volumes.clone(),
            view_corridors: canonical_plan.view_corridors.clone(),
            habitat_zones: canonical_plan.habitat_zones.clone(),
        };
        let comp_inputs = CapitalCompositionInputs {
            base_relief_plan: Some(&canonical_plan),
            ..CapitalCompositionInputs::default()
        };
        let solved_comp = solve_capital_composition_with_inputs(composition, seed, &comp_inputs)?;

        Ok(Self {
            seed,
            plan: canonical_plan,
            field,
            density_ctx,
            rock_formations: Some(rock_field),
            composition: Some(Arc::new(solved_comp)),
            city: Arc::new(city),
            city_json_cached: OnceLock::new(),
            macro_watersheds: RwLock::new(macro_map),
            edit_state: RwLock::new(EditState {
                revision: initial_revision,
                edits: Vec::new(),
            }),
            column_cache: RwLock::new(BTreeMap::new()),
            single_col_cache: RwLock::new(HashMap::new()),
            mesh_cache: RwLock::new(BTreeMap::new()),
            site_v7: RwLock::new(None),
        })
    }

    /// Construct a v0.6-aware [`ReliefWorldPipeline`] directly from v0.5 relief JSON and v0.6
    /// composition JSON strings.
    pub fn from_json_with_composition(
        seed: u64,
        relief_v05_json: &str,
        composition_v06_json: &str,
    ) -> Result<Self, ReliefError> {
        let plan = parse_relief_site_plan_json(relief_v05_json)?;
        let composition = CompositionSpec::from_json_str(composition_v06_json)?;
        Self::new_with_composition(seed, plan, &composition)
    }

    /// Optional solved v0.6 [`CapitalCompositionResult`] attached to this pipeline.
    #[inline]
    pub fn composition_solution(&self) -> Option<&CapitalCompositionResult> {
        self.composition.as_deref()
    }

    /// Optional compiled v0.6 [`RockFormationField`] attached to this pipeline.
    #[inline]
    pub fn rock_formations(&self) -> Option<&RockFormationField> {
        self.rock_formations.as_deref()
    }

    /// Construct a [`ReliefWorldPipeline`] directly from a Godot v0.5 sidecar or canonical JSON string.
    pub fn from_json(seed: u64, json: &str) -> Result<Self, ReliefError> {
        let plan = parse_relief_site_plan_json(json)?;
        Self::new(seed, plan)
    }

    /// World deterministic seed.
    #[inline]
    pub const fn seed(&self) -> u64 {
        self.seed
    }

    /// Immutable canonical [`ReliefSitePlan`].
    #[inline]
    pub fn plan(&self) -> &ReliefSitePlan {
        &self.plan
    }

    /// Immutable macro [`OrographyField`].
    #[inline]
    pub fn field(&self) -> &OrographyField {
        &self.field
    }

    pub fn legacy_terrain_plan_digest(&self) -> [u8; 32] {
        self.plan.canonical_digest()
    }

    /// Immutable precomputed 3D [`DensityContext`] (arches, sea caves, overhangs, protected volumes).
    #[inline]
    pub fn density_context(&self) -> &DensityContext {
        &self.density_ctx
    }

    /// Current authoritative [`TerrainRevision`] (reflects live `terrain_edit_revision`).
    pub fn revision(&self) -> TerrainRevision {
        self.edit_state
            .read()
            .expect("edit_state lock poisoned")
            .revision
    }

    /// Number of committed volumetric terrain edits.
    pub fn edit_count(&self) -> usize {
        self.edit_state
            .read()
            .expect("edit_state lock poisoned")
            .edits
            .len()
    }

    /// Borrow the full solved [`CitySolution`].
    #[inline]
    pub fn city_solution(&self) -> &CitySolution {
        &self.city
    }

    /// Return the lazily serialized deterministic JSON payload of [`CitySolution`].
    #[inline]
    pub fn city_solution_json(&self) -> &str {
        self.city_json_cached
            .get_or_init(|| serde_json::to_string(self.city.as_ref()).unwrap_or_default())
            .as_str()
    }

    /// Return a summary snapshot of the solved city (updated with the live revision).
    pub fn city_solution_summary(&self) -> CitySolutionSummary {
        let mut s = self.city.summary.clone();
        s.revision = self.revision();
        s
    }

    /// Retrieve or lazily solve the `1024 m x 1024 m` macro watershed covering world `(wx, wz)`.
    pub fn macro_watershed_for_world(&self, wx: f64, wz: f64) -> Arc<MacroWatershed> {
        let mtx = (wx / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let mtz = (wz / MACRO_WATERSHED_SIZE_M).floor() as i32;
        if let Some(existing) = self
            .macro_watersheds
            .read()
            .expect("macro_watersheds lock poisoned")
            .get(&(mtx, mtz))
            .cloned()
        {
            return existing;
        }
        let solved = Arc::new(solve_macro_watershed_parallel(
            mtx,
            mtz,
            &[],
            &self.field,
            &self.plan,
        ));
        let mut map = self
            .macro_watersheds
            .write()
            .expect("macro_watersheds lock poisoned");
        Arc::clone(map.entry((mtx, mtz)).or_insert(solved))
    }

    /// Return the canonical render-LOD-independent support query LOD for chunk `(tile_x, tile_z)`.
    ///
    /// Uses LOD 0 (`0.5 m`) on any chunk overlapping an arch, sea cave, or explicit overhang cliff
    /// so narrow vaulted floors/ceilings resolve at crisp half-meter precision, and LOD 1 (`1.0 m`)
    /// elsewhere.
    pub fn canonical_support_lod(&self, tile_x: i32, tile_z: i32) -> u8 {
        let b = tile_bounds_xz(tile_x, tile_z);
        let pad = 2.0;
        let overlaps = |a: [f64; 4]| {
            a[2] + pad >= b[0] && a[0] - pad <= b[2] && a[3] + pad >= b[1] && a[1] - pad <= b[3]
        };
        if self.density_ctx.arches.iter().any(|a| overlaps(a.bounds_xz))
            || self
                .density_ctx
                .sea_caves
                .iter()
                .any(|c| overlaps(c.bounds_xz))
            || self
                .density_ctx
                .overhang_cliffs
                .iter()
                .any(|o| overlaps(o.bounds_xz))
            || self.field.landforms().is_some_and(|field| {
                field.instances().iter().any(|form| {
                    form.generator() == LandformGenerator::Karst && form.intersects_xz(b)
                })
            })
        {
            0
        } else {
            1
        }
    }

    /// Build or fetch a cached multi-span [`ColumnTile`] at `(tile_x, tile_z, lod)` for the live revision.
    pub fn get_column_tile(&self, tile_x: i32, tile_z: i32, lod: u8) -> Arc<ColumnTile> {
        let (rev, edits) = self.snapshot_edit_state();
        self.get_or_build_column_tile(
            tile_x, tile_z, lod.min(MAX_TILE_LOD), rev, &edits, self.active_site_v7().as_deref(),
        )
    }

    /// Read an already-built canonical support tile without building a missing column or basin.
    pub fn cached_canonical_support_tile(
        &self,
        tile_x: i32,
        tile_z: i32,
        revision: TerrainRevision,
        site_digest: Option<[u8; 32]>,
    ) -> Option<Arc<ColumnTile>> {
        let lod = self.canonical_support_lod(tile_x, tile_z);
        self.column_cache
            .read()
            .expect("column_cache lock poisoned")
            .get(&(tile_x, tile_z, lod, site_digest))
            .filter(|entry| entry.tile.revision == revision)
            .map(|entry| Arc::clone(&entry.tile))
    }

    /// Build a real multi-span [`MeshPacket`] for chunk `(tile_x, tile_z, lod)` using
    /// `columns::build_columns_with_context` + `surface::make_mesher_material_callback` +
    /// `mesher::mesh_tile` + `stitch::stitch_lod_border` (ZERO fake heightfield fallback).
    pub fn build_tile_packet(
        &self,
        tile_x: i32,
        tile_z: i32,
        lod: u8,
        neighbor_lods: NeighborLods,
    ) -> MeshPacket {
        self.build_tile_packet_with_timing(tile_x, tile_z, lod, neighbor_lods)
            .packet
    }

    /// Build a chunk [`MeshPacket`] together with wall-clock timing (`build_ms`) for telemetry.
    pub fn build_tile_packet_with_timing(
        &self,
        tile_x: i32,
        tile_z: i32,
        lod: u8,
        neighbor_lods: NeighborLods,
    ) -> TileBuildOutput {
        let t0 = Instant::now();
        let clamped_lod = lod.min(MAX_TILE_LOD);
        let resolved_nbrs = neighbor_lods.resolved(clamped_lod);
        let (rev, edits) = self.snapshot_edit_state();

        // A solve can change the grading without a terrain edit. Pin the same immutable
        // site for the centre, AO halo and LOD stitches, including background jobs.
        let site = self.active_site_v7();
        let get_col = |tx, tz, lod| {
            self.get_or_build_column_tile(tx, tz, lod, rev, &edits, site.as_deref())
        };
        let key = MeshCacheKey {
            site_digest: site.as_ref().map(|s| s.digest),
            tile_x,
            tile_z,
            lod: clamped_lod,
            neighbor_lods: resolved_nbrs,
        };
        if let Some(cached) = self
            .mesh_cache
            .read()
            .expect("mesh_cache lock poisoned")
            .get(&key)
            .filter(|pkt| pkt.revision == rev)
            .cloned()
        {
            return TileBuildOutput {
                tile_x,
                tile_z,
                lod: clamped_lod,
                neighbor_lods,
                packet: (*cached).clone(),
                build_ms: t0.elapsed().as_secs_f64() * 1000.0,
            };
        }

        // 1. Center tile + 4 same-LOD cardinal halo tiles for exact exposed-interval culling & AO.
        let center_entry = self.get_or_build_column_entry(
            tile_x,
            tile_z,
            clamped_lod,
            rev,
            &edits,
            site.as_deref(),
        );
        let center = Arc::clone(&center_entry.tile);
        let west_same = get_col(tile_x - 1, tile_z, clamped_lod);
        let east_same = get_col(tile_x + 1, tile_z, clamped_lod);
        let north_same = get_col(tile_x, tile_z - 1, clamped_lod);
        let south_same = get_col(tile_x, tile_z + 1, clamped_lod);

        let neighbors = NeighborColumns::cardinal(
            Some(west_same.as_ref()),
            Some(east_same.as_ref()),
            Some(north_same.as_ref()),
            Some(south_same.as_ref()),
        );

        // 2. Semantic triplanar material evaluation backed by Orography + MacroWatershed
        //    (and v0.6 RockFormationField when attached), reusing the cached macro grid.
        let tile_center_x = (f64::from(tile_x) + 0.5) * TILE_SPAN_M;
        let tile_center_z = (f64::from(tile_z) + 0.5) * TILE_SPAN_M;
        let macro_ws = self.macro_watershed_for_world(tile_center_x, tile_center_z);

        // 3. Greedy multi-span meshing + single-source-of-truth collider emission (`WP-050-J`).
        let mut packet = mesh_tile_with_surface_grid(
            center.as_ref(),
            clamped_lod,
            &neighbors,
            Some(center_entry.macro_grid.as_ref()),
            &self.field,
            Some(&macro_ws.tile),
            self.rock_formations.as_deref(),
            MesherOptions::default(),
        )
        .0;

        super::distant_surface::reduce(&mut packet, center.as_ref());
        // 4. Cross-LOD border stitching on every cardinal edge facing a strictly coarser neighbor.
        let edge_specs = [
            (TileEdge::West, tile_x - 1, tile_z, resolved_nbrs[0]),
            (TileEdge::East, tile_x + 1, tile_z, resolved_nbrs[1]),
            (TileEdge::North, tile_x, tile_z - 1, resolved_nbrs[2]),
            (TileEdge::South, tile_x, tile_z + 1, resolved_nbrs[3]),
        ];
        for (edge, nx, nz, nbr_lod) in edge_specs {
            if nbr_lod > clamped_lod {
                let coarse_nbr = get_col(nx, nz, nbr_lod);
                stitch_lod_border(&mut packet, center.as_ref(), coarse_nbr.as_ref(), edge);
            }
        }

        // Only cache if the live edit revision has not advanced while we were building.
        if self.revision() == rev {
            let mut cache = self.mesh_cache.write().expect("mesh_cache lock poisoned");
            if cache.len() >= MAX_MESH_CACHE_ENTRIES {
                if let Some(first_key) = cache.keys().next().copied() {
                    cache.remove(&first_key);
                }
            }
            cache.insert(key, Arc::new(packet.clone()));
        }

        TileBuildOutput {
            tile_x,
            tile_z,
            lod: clamped_lod,
            neighbor_lods,
            packet,
            build_ms: t0.elapsed().as_secs_f64() * 1000.0,
        }
    }

    /// Multi-span-aware walkable support query beneath `(x, y, z)` within `max_drop_m` requiring
    /// at least `clearance_m` of open headroom.
    ///
    /// Queries canonical-LOD cached [`ColumnTile`]s (independent of render LOD) so walking under
    /// `arch_south_bluff_sea_gate` returns the floor (~15.0 m) while walking on top returns the
    /// upper deck (~22.5 m), NEVER snapping upward across solid ceilings.
    pub fn sample_support(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        clearance_m: f64,
    ) -> Option<SurfaceHit> {
        if !x.is_finite()
            || !y.is_finite()
            || !z.is_finite()
            || !max_drop_m.is_finite()
            || !clearance_m.is_finite()
            || max_drop_m < 0.0
            || clearance_m < 0.0
        {
            return None;
        }
        let y_q = meters_to_q(y).ok()?;
        let max_drop_q = meters_to_q(max_drop_m).ok()?;
        let req_clear_q = meters_to_q(clearance_m).ok()?;
        let col = self.get_or_build_single_column(x, z)?;
        col.support_below(y_q, max_drop_q, req_clear_q, [0.0, 1.0, 0.0])
    }

    /// Return the list of chunk `(tile_x, tile_z)` coordinates (including a 1-tile neighbor halo)
    /// affected by a [`TerrainEditOp`].
    pub fn affected_tiles_for_edit(&self, op: &TerrainEditOp) -> Vec<(i32, i32)> {
        let b = op.shape.bounds_xz();
        let min_tx = (b[0] / TILE_SPAN_M).floor() as i32 - 1;
        let max_tx = (b[2] / TILE_SPAN_M).floor() as i32 + 1;
        let min_tz = (b[1] / TILE_SPAN_M).floor() as i32 - 1;
        let max_tz = (b[3] / TILE_SPAN_M).floor() as i32 + 1;
        let mut out = Vec::new();
        for tz in min_tz..=max_tz {
            for tx in min_tx..=max_tx {
                out.push((tx, tz));
            }
        }
        out
    }

    /// Validate and commit a volumetric [`TerrainEditOp`], strictly refusing any intrusion into
    /// [`ReliefSitePlan::protected_volumes`], bumping `terrain_edit_revision`, and invalidating
    /// all affected cached column tiles and mesh packets (+ 1-tile neighbor halo).
    pub fn apply_edit(&self, mut op: TerrainEditOp) -> Result<TerrainRevision, ReliefError> {
        validate_edit_op(&op)?;
        if edit_intrudes_protected(&op, &self.plan) {
            return Err(ReliefError::InvalidSitePlan {
                reason: format!(
                    "terrain edit op {} intrudes into a locked ProtectedVolume",
                    op.op_id
                ),
            });
        }

        let new_rev = {
            let mut state = self.edit_state.write().expect("edit_state lock poisoned");
            state.revision.terrain_edit_revision =
                state.revision.terrain_edit_revision.saturating_add(1);
            if op.op_id == 0 {
                op.op_id = state.revision.terrain_edit_revision;
            }
            state.edits.push(op.clone());
            state.revision
        };

        // Invalidate affected tiles + 1-tile halo in both column and mesh caches.
        let b = op.shape.bounds_xz();
        let min_tx = (b[0] / TILE_SPAN_M).floor() as i32 - 1;
        let max_tx = (b[2] / TILE_SPAN_M).floor() as i32 + 1;
        let min_tz = (b[1] / TILE_SPAN_M).floor() as i32 - 1;
        let max_tz = (b[3] / TILE_SPAN_M).floor() as i32 + 1;

        {
            let mut col_cache = self
                .column_cache
                .write()
                .expect("column_cache lock poisoned");
            col_cache.retain(|&(tx, tz, _, _), _| {
                tx < min_tx || tx > max_tx || tz < min_tz || tz > max_tz
            });
        }
        {
            let mut single_cache = self
                .single_col_cache
                .write()
                .expect("single_col_cache lock poisoned");
            single_cache.retain(|&(tx, tz, _, _, _, _), _| {
                tx < min_tx || tx > max_tx || tz < min_tz || tz > max_tz
            });
        }
        {
            let mut mesh_cache = self.mesh_cache.write().expect("mesh_cache lock poisoned");
            mesh_cache.retain(|k, _| {
                k.tile_x < min_tx || k.tile_x > max_tx || k.tile_z < min_tz || k.tile_z > max_tz
            });
        }

        Ok(new_rev)
    }

    /// Build an adaptive screen-error-refined, 2:1 balanced, crack-free quadtree Horizon ring
    /// mesh strictly from [`OrographyField`] (ZERO vertex fog color baking; Ring 1 trimmed cleanly
    /// outside `city_exclusion_bounds` and view corridors so `HorizonRing1` NEVER occludes `L18`/`L20`).
    pub fn build_horizon_ring(
        &self,
        ring_idx: u8,
        camera_pos: [f64; 3],
        city_exclusion_bounds: Option<[f64; 4]>,
    ) -> MeshPacket {
        let opts = HorizonRingOptions {
            city_exclusion_bounds,
            ..HorizonRingOptions::default()
        };
        self.build_horizon_ring_with_options(ring_idx, camera_pos, &opts)
    }

    /// Build an adaptive quadtree Horizon ring mesh with explicit [`HorizonRingOptions`].
    pub fn build_horizon_ring_with_options(
        &self,
        ring_idx: u8,
        camera_pos: [f64; 3],
        options: &HorizonRingOptions,
    ) -> MeshPacket {
        let mut effective_opts;
        let opts_ref = if options.extra_exclusions.is_empty() {
            if let Some(ref comp) = self.composition {
                effective_opts = options.clone();
                effective_opts.extra_exclusions = comp.horizon_exclusions.clone();
                effective_opts.include_uncut_site_plan_terraces = false;
                &effective_opts
            } else {
                options
            }
        } else {
            options
        };
        build_adaptive_horizon_ring_mesh(
            &self.field,
            &self.plan,
            self.revision(),
            ring_idx.clamp(1, 3),
            camera_pos,
            opts_ref,
        )
    }

    // -----------------------------------------------------------------------
    // Internal Cache Helpers
    // -----------------------------------------------------------------------

    fn snapshot_edit_state(&self) -> (TerrainRevision, Vec<TerrainEditOp>) {
        let guard = self.edit_state.read().expect("edit_state lock poisoned");
        (guard.revision, guard.edits.clone())
    }

    fn get_or_build_column_entry(
        &self,
        tile_x: i32,
        tile_z: i32,
        lod: u8,
        rev: TerrainRevision,
        edits: &[TerrainEditOp],
        site: Option<&SiteSolutionV7>,
    ) -> CachedColumnEntry {
        let key = (tile_x, tile_z, lod, site.map(|s| s.digest));
        if let Some(cached) = self
            .column_cache
            .read()
            .expect("column_cache lock poisoned")
            .get(&key)
            .filter(|e| e.tile.revision == rev)
            .cloned()
        {
            return cached;
        }

        let (cell_size_m, cells_per_side) = lod_grid_params(lod);
        let tile_center_x = (f64::from(tile_x) + 0.5) * TILE_SPAN_M;
        let tile_center_z = (f64::from(tile_z) + 0.5) * TILE_SPAN_M;
        let macro_ws = self.macro_watershed_for_world(tile_center_x, tile_center_z);

        let (tile, macro_grid) = build_columns_with_site_context_with_macro(
            tile_x,
            tile_z,
            cell_size_m,
            cells_per_side,
            lod,
            &self.field,
            Some(&macro_ws.tile),
            Some(&self.city.parcels),
            Some(&self.city.streets),
            edits,
            &self.plan,
            &self.density_ctx,
            rev,
            site.filter(|s| !s.migration_report.preserved_legacy_terrain)
                .map(|s| &s.grading_plan),
            true,
        );
        let entry = CachedColumnEntry {
            tile: Arc::new(tile),
            macro_grid: Arc::from(macro_grid),
        };

        if self.revision() == rev {
            let mut cache = self
                .column_cache
                .write()
                .expect("column_cache lock poisoned");
            if cache.len() >= MAX_COLUMN_CACHE_ENTRIES {
                if let Some(first_key) = cache.keys().next().copied() {
                    cache.remove(&first_key);
                }
            }
            cache.insert(key, entry.clone());
        }

        entry
    }

    fn get_or_build_column_tile(
        &self,
        tile_x: i32,
        tile_z: i32,
        lod: u8,
        rev: TerrainRevision,
        edits: &[TerrainEditOp],
        site: Option<&SiteSolutionV7>,
    ) -> Arc<ColumnTile> {
        self.get_or_build_column_entry(tile_x, tile_z, lod, rev, edits, site)
            .tile
    }

    /// Resolve a single canonical-LOD [`ColumnSpans`] at `(x, z)` from `column_cache`,
    /// `single_col_cache`, or a bit-exact single-column synthesis without materializing
    /// all `n * n` columns of an uncached tile.
    fn get_or_build_single_column(&self, x: f64, z: f64) -> Option<ColumnSpans> {
        let (tx, tz) = world_xz_to_tile(x, z);
        let lod = self.canonical_support_lod(tx, tz);
        let (rev, edits) = self.snapshot_edit_state();
        let site = self.active_site_v7();
        let site_digest = site.as_ref().map(|s| s.digest);

        // 1. Fast hit if the full tile is already cached.
        if let Some(cached_tile) = self
            .column_cache
            .read()
            .expect("column_cache lock poisoned")
            .get(&(tx, tz, lod, site_digest))
            .filter(|e| e.tile.revision == rev)
            .map(|e| Arc::clone(&e.tile))
        {
            let (lx, lz) = cached_tile.world_to_local(x, z)?;
            return cached_tile.get_column(lx, lz).cloned();
        }

        // 2. Exact world_to_local coordinate mapping matching `ColumnTile::world_to_local`.
        let (cell_size_m, cells_per_side) = lod_grid_params(lod);
        let cell_q = meters_to_q(cell_size_m).ok()?;
        let x_q = meters_to_q(x).ok()?;
        let z_q = meters_to_q(z).ok()?;
        let (q_tx, lx) = world_q_to_tile_and_local(x_q, cell_q, cells_per_side).ok()?;
        let (q_tz, lz) = world_q_to_tile_and_local(z_q, cell_q, cells_per_side).ok()?;
        if q_tx != i64::from(tx) || q_tz != i64::from(tz) {
            return None;
        }

        // 3. Fast hit in single-column cache.
        let single_key: SingleColCacheKey = (tx, tz, lx, lz, lod, site_digest);
        if let Some(col) = self
            .single_col_cache
            .read()
            .expect("single_col_cache lock poisoned")
            .get(&single_key)
            .filter(|(r, _)| *r == rev)
            .map(|(_, c)| c.clone())
        {
            return if col.is_empty() { None } else { Some(col) };
        }

        // 4. Synthesize only this single column bit-exact identically to `build_columns_with_site_context`.
        let tile_center_x = (f64::from(tx) + 0.5) * TILE_SPAN_M;
        let tile_center_z = (f64::from(tz) + 0.5) * TILE_SPAN_M;
        let macro_ws = self.macro_watershed_for_world(tile_center_x, tile_center_z);
        let col = build_single_column_with_site_context(
            tx,
            tz,
            lx,
            lz,
            cell_size_m,
            cells_per_side,
            lod,
            &self.field,
            Some(&macro_ws.tile),
            Some(&self.city.parcels),
            Some(&self.city.streets),
            &edits,
            &self.plan,
            &self.density_ctx,
            site.as_deref()
                .filter(|s| !s.migration_report.preserved_legacy_terrain)
                .map(|s| &s.grading_plan),
        );

        if self.revision() == rev {
            let mut sc = self
                .single_col_cache
                .write()
                .expect("single_col_cache lock poisoned");
            if sc.len() >= MAX_SINGLE_COL_CACHE_ENTRIES {
                sc.clear();
            }
            sc.insert(single_key, (rev, col.clone()));
        }

        if col.is_empty() { None } else { Some(col) }
    }
}

impl SurfaceQuery for ReliefWorldPipeline {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        self.sample_support(x, y, z, max_drop_m, required_clearance_m)
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        if !x.is_finite() || !z.is_finite() {
            return None;
        }
        let col = self.get_or_build_single_column(x, z)?;
        col.highest_walkable([0.0, 1.0, 0.0])
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        if !x.is_finite() || !z.is_finite() {
            return Vec::new();
        }
        self.get_or_build_single_column(x, z)
            .map(|c| c.into_spans())
            .unwrap_or_default()
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        if !x.is_finite() || !y.is_finite() || !z.is_finite() {
            return false;
        }
        if self.plan.is_point_protected(x, y, z) {
            return true;
        }
        let Ok(y_q) = meters_to_q(y) else {
            return false;
        };
        self.get_or_build_single_column(x, z)
            .map(|c| c.is_protected_at(y_q))
            .unwrap_or(false)
    }
}

// ---------------------------------------------------------------------------
// Edit Validation & Digest Helpers
// ---------------------------------------------------------------------------

fn validate_edit_op(op: &TerrainEditOp) -> Result<(), ReliefError> {
    let check_f64 = |v: f64, axis: &str| -> Result<(), ReliefError> {
        if v.is_finite() {
            Ok(())
        } else {
            Err(ReliefError::NonFiniteCoordinate {
                axis: axis.to_string(),
            })
        }
    };
    match op.shape {
        super::columns::EditShape::Aabb { min_xyz, max_xyz } => {
            for &c in &min_xyz {
                check_f64(c, "aabb_min")?;
            }
            for &c in &max_xyz {
                check_f64(c, "aabb_max")?;
            }
            if (max_xyz[0] - min_xyz[0]).abs() <= 1e-6
                || (max_xyz[1] - min_xyz[1]).abs() <= 1e-6
                || (max_xyz[2] - min_xyz[2]).abs() <= 1e-6
            {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "aabb terrain edit must have positive volume".to_string(),
                });
            }
        }
        super::columns::EditShape::Sphere {
            center_xyz,
            radius_m,
        } => {
            for &c in &center_xyz {
                check_f64(c, "sphere_center")?;
            }
            check_f64(radius_m, "sphere_radius")?;
            if radius_m <= 0.05 {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "sphere terrain edit radius_m must be > 0.05 m".to_string(),
                });
            }
        }
        super::columns::EditShape::Cylinder {
            center_xz,
            radius_m,
            min_y,
            max_y,
        } => {
            check_f64(center_xz[0], "cylinder_x")?;
            check_f64(center_xz[1], "cylinder_z")?;
            check_f64(radius_m, "cylinder_radius")?;
            check_f64(min_y, "cylinder_min_y")?;
            check_f64(max_y, "cylinder_max_y")?;
            if radius_m <= 0.05 || min_y >= max_y {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "cylinder terrain edit requires radius_m > 0.05 and min_y < max_y"
                        .to_string(),
                });
            }
        }
        super::columns::EditShape::Capsule {
            from_xyz,
            to_xyz,
            radius_m,
        } => {
            for &c in &from_xyz {
                check_f64(c, "capsule_from")?;
            }
            for &c in &to_xyz {
                check_f64(c, "capsule_to")?;
            }
            check_f64(radius_m, "capsule_radius")?;
            if radius_m <= 0.05 {
                return Err(ReliefError::InvalidSitePlan {
                    reason: "capsule terrain edit radius_m must be > 0.05 m".to_string(),
                });
            }
        }
    }
    Ok(())
}

fn compute_city_solution_digest(
    seed: u64,
    revision: TerrainRevision,
    parcels: &ParcelSolution,
    streets: &StreetGraph,
    plinths: &[PlinthSolution],
    retaining_runs: &[RetainingWallRun],
) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(b"SEED_RELIEF_CITY_SOLUTION_V5");
    h.update(&seed.to_le_bytes());
    h.update(&revision.canonical_digest());

    h.update(&(parcels.parcels.len() as u32).to_le_bytes());
    for p in &parcels.parcels {
        h.update(p.parcel_id.as_bytes());
        h.update(&p.elevation_q.0.to_le_bytes());
        h.update(&[p.terrace_tier]);
        h.update(&p.frontage_edge.to_le_bytes());
    }

    h.update(&(streets.edges.len() as u32).to_le_bytes());
    for e in &streets.edges {
        h.update(e.id.as_bytes());
        h.update(&e.width_q.0.to_le_bytes());
        h.update(&[e.layer as u8]);
        h.update(&(e.stair_flights.len() as u32).to_le_bytes());
    }

    h.update(&(plinths.len() as u32).to_le_bytes());
    for pl in plinths {
        h.update(pl.placement_id.as_bytes());
        h.update(&pl.floor_y_q.0.to_le_bytes());
        h.update(&pl.base_y_q.0.to_le_bytes());
        h.update(&pl.max_depth_q.0.to_le_bytes());
        h.update(&pl.max_gap_q.0.to_le_bytes());
    }

    h.update(&(retaining_runs.len() as u32).to_le_bytes());
    for r in retaining_runs {
        h.update(r.id.as_bytes());
        h.update(&(r.points_xz_q.len() as u32).to_le_bytes());
        h.update(&r.thickness_q.0.to_le_bytes());
    }

    h.finalize()
}

// ---------------------------------------------------------------------------
// Adaptive Screen-Error Quadtree Horizon Ring Builder (Astra Section 6)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct RingSpec {
    inner_m: f64,
    outer_m: f64,
    overlap_m: f64,
    root_step_m: f64,
    base_land_step_m: f64,
    min_step_m: f64,
    max_depth: u8,
    skirt_drop_m: f32,
}

fn ring_spec(ring_idx: u8, options: &HorizonRingOptions) -> RingSpec {
    // Power-of-two ratios between root_step_m and min_step_m guarantee exact integer quadtree
    // subdivision coordinates across all 3 rings:
    // - Ring 1: 32 -> 16 -> 8 -> 4 -> 2 m (base 4 m, refined 2 m)
    // - Ring 2: 64 -> 32 -> 16 -> 8 -> 4 m (base 16 m, refined 4-8 m)
    // - Ring 3: 192 -> 96 -> 48 -> 24 -> 12 m (base 48 m, refined 12-24 m)
    let (def_inner, def_outer, def_overlap, root_step_m, base_land_step_m, min_step_m, max_depth, skirt_drop_m) =
        match ring_idx {
            1 => (256.0, 640.0, 24.0, 32.0, 4.0, 2.0, 4_u8, 16.0_f32),
            2 => (640.0, 1600.0, 32.0, 64.0, 16.0, 4.0, 4_u8, 32.0_f32),
            _ => (1600.0, 4500.0, 96.0, 192.0, 48.0, 12.0, 4_u8, 64.0_f32),
        };

    let outer_m = options.outer_radius_m.unwrap_or(def_outer).max(128.0);
    let inner_m = options
        .inner_radius_m
        .unwrap_or(def_inner)
        .clamp(0.0, (outer_m - root_step_m).max(0.0));
    let overlap_m = options
        .inner_overlap_m
        .unwrap_or(def_overlap)
        .clamp(0.0, inner_m * 0.5);

    RingSpec {
        inner_m,
        outer_m,
        overlap_m,
        root_step_m,
        base_land_step_m,
        min_step_m,
        max_depth,
        skirt_drop_m,
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
struct QuadKey {
    depth: u8,
    ix: i32,
    iz: i32,
}

impl QuadKey {
    #[inline]
    fn children(self) -> [QuadKey; 4] {
        let d = self.depth + 1;
        let x2 = self.ix * 2;
        let z2 = self.iz * 2;
        [
            QuadKey {
                depth: d,
                ix: x2,
                iz: z2,
            },
            QuadKey {
                depth: d,
                ix: x2 + 1,
                iz: z2,
            },
            QuadKey {
                depth: d,
                ix: x2 + 1,
                iz: z2 + 1,
            },
            QuadKey {
                depth: d,
                ix: x2,
                iz: z2 + 1,
            },
        ]
    }
}

#[inline]
fn aabb_overlaps(a: [f64; 4], b: [f64; 4]) -> bool {
    a[2] > b[0] && a[0] < b[2] && a[3] > b[1] && a[1] < b[3]
}

#[inline]
fn aabb_contained(inner: [f64; 4], outer: [f64; 4]) -> bool {
    inner[0] >= outer[0] && inner[2] <= outer[2] && inner[1] >= outer[1] && inner[3] <= outer[3]
}

/// Check if a point `(wx, h_m, wz)` lies inside a protected `view_corridor` cone between the
/// corridor camera and its landmark target (`L18`/`L20`) with height exceeding the sightline
/// clearance envelope `H_clear(s)`.
fn violates_view_corridor_sightline(
    wx: f64,
    h_m: f64,
    wz: f64,
    corridors: &[ViewCorridorSpec],
) -> bool {
    for corr in corridors {
        let Some(target) = corr.target_peak_xyz else {
            continue;
        };
        let tx = target[0] - corr.camera[0];
        let tz = target[2] - corr.camera[2];
        let dist_target = (tx * tx + tz * tz).sqrt();
        if dist_target < 10.0 {
            continue;
        }
        let ux = tx / dist_target;
        let uz = tz / dist_target;
        let vx = wx - corr.camera[0];
        let vz = wz - corr.camera[2];
        let along = vx * ux + vz * uz;
        if along <= 24.0 || along >= dist_target + 64.0 {
            continue;
        }
        let perp = (vx * uz - vz * ux).abs();
        let half_width = along * corr.half_angle_deg.to_radians().tan() + 12.0;
        if perp > half_width {
            continue;
        }
        let frac = (along / dist_target).clamp(0.0, 1.0);
        let sightline_y =
            corr.camera[1] + frac * (target[1] - corr.camera[1]) - corr.clearance_m.max(1.5);
        if h_m > sightline_y {
            return true;
        }
    }
    false
}

#[derive(Debug, Clone, Copy)]
struct HorizonTerraceExclusion {
    /// Raw terrace footprint `[min_x, min_z, max_x, max_z]` (unpadded).
    raw_bounds: [f64; 4],
    /// Padded exclusion footprint `[min_x, min_z, max_x, max_z]` inside which no Horizon quad may overlap.
    padded_bounds: [f64; 4],
    /// Top elevation of the built Capital terrace wall (meters), or `None` for non-walled exclusion boxes.
    top_y_m: Option<f64>,
}

/// Embedded authoritative Capital site plan (`godot/data/capital_site_plan.json`) parsed
/// dynamically for uncut outer terrace boundaries — ZERO hardcoded duplicate coordinate lists!
const EMBEDDED_CAPITAL_SITE_PLAN_JSON: &str =
    include_str!("../../../../godot/data/capital_site_plan.json");

/// Embedded authoritative v0.6 26-block urban corridor specification (`godot/data/capital_blocks_v06.json`).
const EMBEDDED_CAPITAL_BLOCKS_V06_JSON: &str =
    include_str!("../../../../godot/data/capital_blocks_v06.json");

/// Embedded authoritative v0.6 waterfront & climbing street specification (`godot/data/capital_waterfront_v06.json`).
const EMBEDDED_CAPITAL_WATERFRONT_V06_JSON: &str =
    include_str!("../../../../godot/data/capital_waterfront_v06.json");

#[derive(Debug, Clone)]
struct SitePlanTerraceRecord {
    id: String,
    zone_id: String,
    bounds_xz: [f64; 4],
    top_y_m: f64,
}

static SITE_PLAN_TERRACES_CACHE: OnceLock<Vec<SitePlanTerraceRecord>> = OnceLock::new();

fn load_authoritative_site_plan_terraces() -> &'static [SitePlanTerraceRecord] {
    SITE_PLAN_TERRACES_CACHE
        .get_or_init(|| {
            let Ok(root) = serde_json::from_str::<Value>(EMBEDDED_CAPITAL_SITE_PLAN_JSON) else {
                return Vec::new();
            };
            let Some(arr) = root.get("terraces").and_then(Value::as_array) else {
                return Vec::new();
            };
            let mut out = Vec::new();
            for item in arr {
                let Some(id) = item.get("id").and_then(Value::as_str) else {
                    continue;
                };
                let zone_id = item
                    .get("zone_id")
                    .and_then(Value::as_str)
                    .unwrap_or_default();
                let (Some(x0), Some(x1), Some(z0), Some(z1), Some(top_y)) = (
                    item.get("x_min").and_then(Value::as_f64),
                    item.get("x_max").and_then(Value::as_f64),
                    item.get("z_min").and_then(Value::as_f64),
                    item.get("z_max").and_then(Value::as_f64),
                    item.get("top_y").and_then(Value::as_f64),
                ) else {
                    continue;
                };
                // Skip open seabed and outer wilderness slabs; retain only built Capital terraces.
                if id.starts_with("seabed_") || top_y < 0.0 || zone_id == "Zone W" || id.starts_with("w_") {
                    continue;
                }
                if x0 < x1 && z0 < z1 {
                    out.push(SitePlanTerraceRecord {
                        id: id.to_string(),
                        zone_id: zone_id.to_string(),
                        bounds_xz: [x0, z0, x1, z1],
                        top_y_m: top_y,
                    });
                }
            }
            out
        })
        .as_slice()
}

fn polygon_aabb_xz(poly: &[[f64; 2]]) -> Option<[f64; 4]> {
    if poly.is_empty() {
        return None;
    }
    let mut b = [f64::INFINITY, f64::INFINITY, f64::NEG_INFINITY, f64::NEG_INFINITY];
    for p in poly {
        b[0] = b[0].min(p[0]);
        b[1] = b[1].min(p[1]);
        b[2] = b[2].max(p[0]);
        b[3] = b[3].max(p[1]);
    }
    if b[0] < b[2] && b[1] < b[3] {
        Some(b)
    } else {
        None
    }
}

fn aabb_area_xz(b: [f64; 4]) -> f64 {
    ((b[2] - b[0]).max(0.0)) * ((b[3] - b[1]).max(0.0))
}

fn aabb_intersection_area_xz(a: [f64; 4], b: [f64; 4]) -> f64 {
    let ix = (a[2].min(b[2]) - a[0].max(b[0])).max(0.0);
    let iz = (a[3].min(b[3]) - a[1].max(b[1])).max(0.0);
    ix * iz
}

/// Subtract an axis-aligned cut rectangle `cut` from `rect`, returning up to 4 non-overlapping
/// uncut remainder rectangles (`>= 100 m^2`).
fn subtract_aabb_xz(rect: [f64; 4], cut: [f64; 4]) -> Vec<[f64; 4]> {
    if !aabb_overlaps(rect, cut) {
        return vec![rect];
    }
    let ix0 = rect[0].max(cut[0]);
    let iz0 = rect[1].max(cut[1]);
    let ix1 = rect[2].min(cut[2]);
    let iz1 = rect[3].min(cut[3]);
    let mut parts = Vec::new();
    let candidates = [
        [rect[0], rect[1], ix0, rect[3]], // West strip
        [ix1, rect[1], rect[2], rect[3]], // East strip
        [ix0, rect[1], ix1, iz0],         // North strip
        [ix0, iz1, ix1, rect[3]],         // South strip
    ];
    for c in candidates {
        if c[2] - c[0] >= 4.0 && c[3] - c[1] >= 4.0 && aabb_area_xz(c) >= 100.0 {
            parts.push(c);
        }
    }
    parts
}

/// Resolve remaining uncut built Capital terraces dynamically from `capital_site_plan.json`
/// after removing any terrace superseded (`>= 85%` covered) by `legacy_cuts`.
fn resolve_uncut_site_plan_terraces(
    legacy_cuts: &[LegacyTerraceCut],
    trim_partial_cuts: bool,
) -> (Vec<HorizonExclusionZone>, Vec<String>) {
    let mut zones = Vec::new();
    let mut superseded = Vec::new();
    for t in load_authoritative_site_plan_terraces() {
        let t_area = aabb_area_xz(t.bounds_xz).max(1.0);
        let matching_cuts: Vec<[f64; 4]> = legacy_cuts
            .iter()
            .filter(|c| c.terrace_id == t.id)
            .filter_map(|c| polygon_aabb_xz(&c.polygon_xz))
            .collect();

        if matching_cuts.is_empty() {
            zones.push(HorizonExclusionZone {
                id: t.id.clone(),
                bounds_xz: t.bounds_xz,
                top_y_m: Some(t.top_y_m),
                owner: format!("site_plan_uncut_{}", t.zone_id.replace(' ', "_").to_ascii_lowercase()),
            });
            continue;
        }

        let covered_area: f64 = matching_cuts
            .iter()
            .map(|c| aabb_intersection_area_xz(t.bounds_xz, *c))
            .sum::<f64>()
            .min(t_area);
        let cover_ratio = covered_area / t_area;

        if cover_ratio >= 0.85 {
            superseded.push(t.id.clone());
            continue;
        }

        if trim_partial_cuts {
            let mut remainders = vec![t.bounds_xz];
            for cut in &matching_cuts {
                let mut next = Vec::new();
                for r in remainders {
                    next.extend(subtract_aabb_xz(r, *cut));
                }
                remainders = next;
            }
            superseded.push(t.id.clone());
            for (idx, rem) in remainders.into_iter().enumerate() {
                zones.push(HorizonExclusionZone {
                    id: format!("{}_uncut_rem_{idx}", t.id),
                    bounds_xz: rem,
                    top_y_m: Some(t.top_y_m),
                    owner: "site_plan_uncut_remainder".to_string(),
                });
            }
        } else {
            // Preserve full uncut outer boundary for v0.5 pilot plans where partial cuts lie inside `plan.bounds_xz`.
            zones.push(HorizonExclusionZone {
                id: t.id.clone(),
                bounds_xz: t.bounds_xz,
                top_y_m: Some(t.top_y_m),
                owner: format!("site_plan_uncut_{}", t.zone_id.replace(' ', "_").to_ascii_lowercase()),
            });
        }
    }
    superseded.sort();
    superseded.dedup();
    (zones, superseded)
}

fn build_horizon_exclusions(
    plan: &ReliefSitePlan,
    options: &HorizonRingOptions,
    ring_idx: u8,
) -> Vec<HorizonTerraceExclusion> {
    let mut out = Vec::new();
    if ring_idx == 1 {
        let ex = options.city_exclusion_bounds.unwrap_or(plan.bounds_xz);
        out.push(HorizonTerraceExclusion {
            raw_bounds: ex,
            padded_bounds: ex,
            top_y_m: None,
        });
    } else if let Some(ex) = options.city_exclusion_bounds {
        out.push(HorizonTerraceExclusion {
            raw_bounds: ex,
            padded_bounds: ex,
            top_y_m: None,
        });
    }

    let pad_m = if ring_idx == 1 { 6.0 } else { 8.0 };

    // 1. Dynamic v0.6 composition exclusions (blocks, vaulted arcades, citadel crown, quays,
    //    and trimmed uncut outer terraces — zero hardcoded slab duplication).
    if ring_idx <= 2 && !options.extra_exclusions.is_empty() {
        for ez in &options.extra_exclusions {
            let raw = ez.bounds_xz;
            out.push(HorizonTerraceExclusion {
                raw_bounds: raw,
                padded_bounds: [
                    raw[0] - pad_m,
                    raw[1] - pad_m,
                    raw[2] + pad_m,
                    raw[3] + pad_m,
                ],
                top_y_m: ez.top_y_m,
            });
        }
    }

    // 2. Dynamic uncut Capital site-plan terraces for v0.5 compatibility (loaded straight from
    //    `capital_site_plan.json`, subtracting `plan.legacy_terrace_cuts`).
    let is_capital_world = plan.region_id == "hydromill_mountain_pilot"
        || plan.base_plan.contains("capital_site_plan");
    if ring_idx <= 2 && options.include_uncut_site_plan_terraces && is_capital_world {
        let (uncut, _) = resolve_uncut_site_plan_terraces(&plan.legacy_terrace_cuts, false);
        for ez in uncut {
            let raw = ez.bounds_xz;
            out.push(HorizonTerraceExclusion {
                raw_bounds: raw,
                padded_bounds: [
                    raw[0] - pad_m,
                    raw[1] - pad_m,
                    raw[2] + pad_m,
                    raw[3] + pad_m,
                ],
                top_y_m: ez.top_y_m,
            });
        }
    }
    out
}

#[inline]
fn point_to_aabb_dist_xz(wx: f64, wz: f64, b: [f64; 4]) -> f64 {
    let dx = if wx < b[0] {
        b[0] - wx
    } else if wx > b[2] {
        wx - b[2]
    } else {
        0.0
    };
    let dz = if wz < b[1] {
        b[1] - wz
    } else if wz > b[3] {
        wz - b[3]
    } else {
        0.0
    };
    (dx * dx + dz * dz).sqrt()
}

#[inline]
fn horizon_smoothstep(edge0: f64, edge1: f64, x: f64) -> f64 {
    let t = ((x - edge0) / (edge1 - edge0).max(1e-6)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

#[inline]
fn horizon_hash2(ix: i64, iz: i64) -> f64 {
    let mut h = (ix as u64).wrapping_mul(0x9E37_79B1_85EB_CA87)
        ^ (iz as u64).wrapping_mul(0xC2B2_AE3D_27D4_EB4F)
        ^ 0x243F_6A88_85A3_08D3;
    h ^= h >> 30;
    h = h.wrapping_mul(0xBF58_476D_1CE4_E5B9);
    h ^= h >> 27;
    h = h.wrapping_mul(0x94D0_49BB_1331_11EB);
    h ^= h >> 31;
    ((h >> 11) as f64) * (1.0 / ((1_u64 << 53) as f64))
}

fn horizon_vnoise(wx: f64, wz: f64, wavelength_m: f64) -> f64 {
    let sx = wx / wavelength_m;
    let sz = wz / wavelength_m;
    let fx = sx.floor();
    let fz = sz.floor();
    let ix = fx as i64;
    let iz = fz as i64;
    let tx = sx - fx;
    let tz = sz - fz;
    let ux = tx * tx * (3.0 - 2.0 * tx);
    let uz = tz * tz * (3.0 - 2.0 * tz);
    let v00 = horizon_hash2(ix, iz);
    let v10 = horizon_hash2(ix + 1, iz);
    let v01 = horizon_hash2(ix, iz + 1);
    let v11 = horizon_hash2(ix + 1, iz + 1);
    let nx0 = v00 + (v10 - v00) * ux;
    let nx1 = v01 + (v11 - v01) * ux;
    nx0 + (nx1 - nx0) * uz
}

/// Pure physical surface albedo strictly independent of camera distance (ZERO vertex fog baking,
/// ZERO horizontal contour striping -- natural multi-biome woodland/meadow/steppe/canyon/marsh
/// tapestry, surveyed post-road ribbons, riparian valleys, organic volcanic basalt/scoria/ash
/// aprons, exposed rocky ridges, and slope-aware high alpine snowcaps).
#[allow(clippy::too_many_arguments)]
fn pure_horizon_albedo(
    seed: u64,
    wx: f64,
    wz: f64,
    normal: [f32; 3],
    weights: [f32; 4],
    lithology: LithologyId,
    wetness: f32,
    y_m: f32,
    volcanic_w: f32,
    ridge_weight: f32,
    ring_idx: u8,
) -> ([f32; 4], f32) {
    use crate::world_gen::MultiBiomeId;

    // Channel layout from `surface.rs`:
    // [0] grass_turf, [1] rock_strata, [2] damp_earth_moss, [3] cobble_sand_snow
    let volc = volcanic_w.clamp(0.0, 1.0);
    let is_volc_core = volc >= 0.45 || lithology == LithologyId::Basalt;

    // Sample world atlas + multi-noise biomes, surveyed post roads, and river corridors
    // so distant horizons showcase genuine regional biome contrast (zero flat pale-green sheet!).
    let (inf, mn, _) = atlas::sample(seed, wx, wz);
    let bw = mn.biome_weights;
    let w_meadow = bw[MultiBiomeId::WildflowerMeadow.code() as usize];
    let w_forest = bw[MultiBiomeId::WhisperingForest.code() as usize];
    let w_steppe = bw[MultiBiomeId::HighlandSteppe.code() as usize];
    let w_alpine = bw[MultiBiomeId::AlpineSnowpeak.code() as usize];
    let w_canyon = bw[MultiBiomeId::TerracottaCanyon.code() as usize];
    let w_marsh = bw[MultiBiomeId::MarshFen.code() as usize];
    let w_gorge = bw[MultiBiomeId::BasaltGorge.code() as usize];
    let w_coast = bw[MultiBiomeId::CoastalBay.code() as usize];

    // Multi-scale non-periodic landscape & woodland breakup (rotated axes, ZERO sin(y) bands).
    let rx = wx * 0.81915 - wz * 0.57358;
    let rz = wx * 0.57358 + wz * 0.81915;
    let biome_macro = horizon_vnoise(wx - 113.0, wz + 89.0, 340.0) as f32;
    let crag_coarse = horizon_vnoise(wx + 41.0, wz - 73.0, 145.0) as f32;
    let grove_patch = horizon_vnoise(rx + 61.0, rz - 47.0, 82.0) as f32;
    let crag_mid = horizon_vnoise(rx + f64::from(y_m) * 0.22, rz - f64::from(y_m) * 0.18, 46.0) as f32;
    let crag_mix = (0.58 * crag_coarse + 0.42 * crag_mid).clamp(0.0, 1.0);

    // Rich biome-driven vegetation albedo (deep pine/emerald forests, sunlit golden-olive meadows,
    // warm ochre highland steppe, moody peat marsh, terracotta scrub, dark basalt heath).
    // Intentionally rich & high-contrast so woodland belts vs meadows stay crisp through 2-3 km haze!
    let forest_c = [0.09_f32 + 0.04 * grove_patch, 0.24 + 0.07 * grove_patch, 0.10 + 0.03 * crag_coarse];
    let meadow_c = [0.27_f32 + 0.11 * biome_macro, 0.43 + 0.06 * grove_patch, 0.14 + 0.04 * crag_mid];
    let steppe_c = [0.46_f32 + 0.09 * crag_coarse, 0.43 + 0.06 * biome_macro, 0.19 + 0.04 * crag_mid];
    let marsh_c = [0.14_f32 + 0.04 * grove_patch, 0.27 + 0.06 * crag_coarse, 0.17 + 0.04 * biome_macro];
    let canyon_c = [0.58_f32 + 0.08 * crag_coarse, 0.37 + 0.06 * biome_macro, 0.21 + 0.04 * crag_mid];
    let gorge_c = [0.23_f32 + 0.06 * crag_mix, 0.22 + 0.06 * crag_mix, 0.20 + 0.05 * crag_mix];
    let alpine_c = [0.21_f32 + 0.08 * crag_coarse, 0.33 + 0.06 * grove_patch, 0.16 + 0.04 * crag_mid];
    let coast_c = [0.24_f32 + 0.08 * grove_patch, 0.41 + 0.06 * biome_macro, 0.16 + 0.04 * crag_mid];

    let b_sum = (w_meadow + w_forest + w_steppe + w_alpine + w_canyon + w_marsh + w_gorge + w_coast).max(1e-4);
    let mut grass_rgb = [
        (w_meadow * meadow_c[0] + w_forest * forest_c[0] + w_steppe * steppe_c[0] + w_alpine * alpine_c[0]
            + w_canyon * canyon_c[0] + w_marsh * marsh_c[0] + w_gorge * gorge_c[0] + w_coast * coast_c[0]) / b_sum,
        (w_meadow * meadow_c[1] + w_forest * forest_c[1] + w_steppe * steppe_c[1] + w_alpine * alpine_c[1]
            + w_canyon * canyon_c[1] + w_marsh * marsh_c[1] + w_gorge * gorge_c[1] + w_coast * coast_c[1]) / b_sum,
        (w_meadow * meadow_c[2] + w_forest * forest_c[2] + w_steppe * steppe_c[2] + w_alpine * alpine_c[2]
            + w_canyon * canyon_c[2] + w_marsh * marsh_c[2] + w_gorge * gorge_c[2] + w_coast * coast_c[2]) / b_sum,
    ];

    // Add natural woodland grove vs sunlit meadow clearing contrast across wide rolling plains
    // so even single-biome valleys read as deep emerald pine woods + warm sunlit clearings.
    let canopy_belt = horizon_smoothstep(0.30, 0.66, f64::from(0.55 * biome_macro + 0.45 * grove_patch)) as f32
        * (1.0 - horizon_smoothstep(155.0, 228.0, f64::from(y_m)) as f32)
        * (1.0 - w_canyon * 0.75)
        * (1.0 - volc * 0.88);
    let deep_pine = [0.085_f32, 0.215, 0.105];
    let sunlit_glade = [0.40_f32, 0.45, 0.15];
    let glade_w = horizon_smoothstep(0.54, 0.84, f64::from(1.0 - (0.55 * biome_macro + 0.45 * grove_patch))) as f32
        * (1.0 - volc * 0.88)
        * 0.52;
    for ch in 0..3 {
        grass_rgb[ch] = grass_rgb[ch] * (1.0 - canopy_belt * 0.64) + deep_pine[ch] * (canopy_belt * 0.64);
        grass_rgb[ch] = grass_rgb[ch] * (1.0 - glade_w) + sunlit_glade[ch] * glade_w;
    }

    let rock_rgb = match lithology {
        LithologyId::Granite => [0.49, 0.52, 0.57],
        LithologyId::Basalt => [0.24, 0.25, 0.29],
        LithologyId::Sandstone => [0.64, 0.48, 0.34],
        LithologyId::Shale => [0.37, 0.39, 0.45],
        LithologyId::Scree => [0.47, 0.44, 0.40],
        LithologyId::CoastalCliff => [0.54, 0.52, 0.48],
        LithologyId::Alluvium => [0.41, 0.37, 0.30],
        LithologyId::Limestone => [0.57, 0.55, 0.49],
    };
    let moss_earth_rgb = [
        0.18_f32 + 0.05 * grove_patch,
        0.29 + 0.06 * crag_coarse,
        0.15 + 0.03 * biome_macro,
    ];

    // Slope-aware high-altitude alpine snowcap starting cleanly at y >= 260 m (modulated by ridge & north aspect).
    // Volcanic basalt/scoria cones resist blanket snow whitewash so charcoal ribs, oxidized scoria,
    // and warm volcanic ash aprons stay readable with ZERO white circular donut rim or zebra striping!
    let north_aspect = (-normal[2]).clamp(0.0, 1.0);
    let steep_w = 1.0 - horizon_smoothstep(0.50, 0.86, f64::from(normal[1])) as f32;
    let ridge_jitter = (crag_coarse - 0.5) * 32.0 + (crag_mid - 0.5) * 16.0;
    let snow_w = if is_volc_core {
        // Subtle leeward alpine frost dust only in sheltered high-elevation hollows (never uniform whitewash).
        let frost_line = 505.0 - north_aspect * 38.0 + steep_w * 42.0 + ridge_jitter * 1.1;
        let frost_alt = horizon_smoothstep(
            f64::from(frost_line - 35.0),
            f64::from(frost_line + 85.0),
            f64::from(y_m),
        ) as f32;
        let frost_slope = horizon_smoothstep(0.32, 0.88, f64::from(normal[1])) as f32;
        let frost_patch = horizon_smoothstep(0.36, 0.78, f64::from(crag_coarse)) as f32;
        (frost_alt * frost_slope * (0.35 + 0.65 * north_aspect) * frost_patch * 0.22).clamp(0.0, 0.22)
    } else {
        let eff_snowline = 260.0 - north_aspect * 28.0 + steep_w * 72.0 + ridge_jitter;
        (horizon_smoothstep(
            f64::from(eff_snowline - 22.0),
            f64::from(eff_snowline + 48.0),
            f64::from(y_m),
        ) * horizon_smoothstep(0.40, 0.72, f64::from(normal[1]))) as f32
    };

    let special_rgb = if y_m <= 5.5 {
        // Coastal sand/shingle.
        [0.72_f32, 0.66, 0.54]
    } else if is_volc_core {
        // Warm volcanic ash/tuff apron & weathered scoria highlight (never stark snow white).
        [0.44_f32, 0.37, 0.31]
    } else if snow_w > 0.01 {
        // High-altitude alpine snow cap (pure un-fogged albedo; aerial scattering happens in shader).
        [0.91_f32, 0.93, 0.96]
    } else {
        // Granite/slate crag rock highlight (no low-altitude white banding!).
        [0.48_f32, 0.50, 0.54]
    };

    let mut r = weights[0] * grass_rgb[0]
        + weights[1] * rock_rgb[0]
        + weights[2] * moss_earth_rgb[0]
        + weights[3] * special_rgb[0];
    let mut g = weights[0] * grass_rgb[1]
        + weights[1] * rock_rgb[1]
        + weights[2] * moss_earth_rgb[1]
        + weights[3] * special_rgb[1];
    let mut b = weights[0] * grass_rgb[2]
        + weights[1] * rock_rgb[2]
        + weights[2] * moss_earth_rgb[2]
        + weights[3] * special_rgb[2];

    // Exposed rocky limestone/basalt/granite ridge spurs & outcrops breaking up rolling hills
    let ridge_outcrop = (horizon_smoothstep(0.42, 0.80, f64::from(ridge_weight)) as f32)
        * (0.35 + 0.65 * steep_w.max(crag_mid * 0.65))
        * (horizon_smoothstep(24.0, 88.0, f64::from(y_m)) as f32)
        * (1.0 - volc * 0.5);
    if ridge_outcrop > 0.02 {
        let rk_w = (ridge_outcrop * 0.58).clamp(0.0, 0.62);
        r = r * (1.0 - rk_w) + rock_rgb[0] * (0.90 + 0.18 * crag_mix) * rk_w;
        g = g * (1.0 - rk_w) + rock_rgb[1] * (0.90 + 0.18 * crag_mix) * rk_w;
        b = b * (1.0 - rk_w) + rock_rgb[2] * (0.90 + 0.18 * crag_mix) * rk_w;
    }

    // Lush riparian emerald willow/meadow valley belts along surveyed rivers & damp troughs
    let river_valley_w = ((inf.channel as f32) * 0.85
        + (horizon_smoothstep(0.56, 0.88, f64::from(wetness)) as f32) * 0.42)
        .clamp(0.0, 1.0)
        * (1.0 - steep_w)
        * (1.0 - volc * 0.85)
        * (1.0 - snow_w);
    if river_valley_w > 0.02 && y_m > 3.5 && y_m < 145.0 {
        let rip_rgb = [0.15_f32 + 0.05 * grove_patch, 0.36 + 0.07 * crag_coarse, 0.17 + 0.04 * biome_macro];
        let rw = river_valley_w * 0.55;
        r = r * (1.0 - rw) + rip_rgb[0] * rw;
        g = g * (1.0 - rw) + rip_rgb[1] * rw;
        b = b * (1.0 - rw) + rip_rgb[2] * rw;
    }

    // Continuous organic stratovolcano & volcanic apron transition:
    // charred obsidian/basalt summit & radial dike ribs -> oxidized rust-sienna scoria ->
    // warm ochre/ash tuff scree apron (strictly lower/mid slopes, NEVER pale grey summit caps!) ->
    // dark volcanic mossy meadow fringe (ZERO abrupt cutoff, ZERO horizontal contour rings!).
    let volc_eff = volc.max(if lithology == LithologyId::Basalt { 0.65 } else { 0.0 });
    if volc_eff > 0.012 {
        let flow_warp = horizon_vnoise(rx * 0.85 + 19.0, rz * 0.85 - 31.0, 92.0) as f32;
        let rib_noise = horizon_vnoise(rx * 1.45 - 11.0, rz * 1.45 + 27.0, 38.0) as f32;
        let micro_crag = horizon_vnoise(wx * 1.1 + 77.0, wz * 1.1 - 53.0, 22.0) as f32;
        let chute_patch = horizon_vnoise(rx * 0.65 - 43.0, rz * 0.65 + 59.0, 62.0) as f32;

        // Deep charred obsidian-basalt summit crags & radial dike ribs
        let basalt_charcoal = [
            0.14_f32 + 0.09 * crag_mix + 0.04 * micro_crag,
            0.14 + 0.08 * crag_mix + 0.04 * micro_crag,
            0.17 + 0.08 * crag_mix + 0.03 * micro_crag,
        ];
        // Oxidized iron-oxide rust-sienna scoria chutes & summit breccia (organic patches, ZERO y-rings)
        let scoria_oxidized = [
            0.46_f32 + 0.10 * flow_warp,
            0.22 + 0.06 * flow_warp,
            0.13 + 0.03 * flow_warp,
        ];
        // Warm weathered ochre/ash tuff scree apron strictly along lower-mid apron (y < 275 m)
        let ash_tuff = [
            0.46_f32 + 0.09 * crag_coarse,
            0.39 + 0.07 * crag_coarse,
            0.31 + 0.06 * crag_coarse,
        ];
        // Dark volcanic-ash & mossy olive highland fringe transitioning organically into plains
        let volc_fringe = [
            0.26_f32 + 0.07 * flow_warp,
            0.28 + 0.06 * grove_patch,
            0.18 + 0.04 * crag_mid,
        ];

        let scoria_w = (horizon_smoothstep(0.40, 0.76, f64::from(chute_patch * 0.55 + flow_warp * 0.45)) as f32)
            * (0.38 + 0.62 * horizon_smoothstep(130.0, 410.0, f64::from(y_m)) as f32)
            * 0.64;
        // Confine warm ochre/ash tuff strictly below upper summit crags so peaks stay dark craggy basalt!
        let ash_apron_w = (1.0 - horizon_smoothstep(150.0, 290.0, f64::from(y_m)) as f32)
            * (0.36 + 0.64 * (1.0 - steep_w))
            * (0.42 + 0.58 * flow_warp)
            * 0.74;
        let gully_dark = 0.76 + 0.30 * rib_noise - 0.14 * steep_w * (1.0 - micro_crag);

        let mut vr = basalt_charcoal[0] * (1.0 - scoria_w) + scoria_oxidized[0] * scoria_w;
        let mut vg = basalt_charcoal[1] * (1.0 - scoria_w) + scoria_oxidized[1] * scoria_w;
        let mut vb = basalt_charcoal[2] * (1.0 - scoria_w) + scoria_oxidized[2] * scoria_w;
        vr = vr * (1.0 - ash_apron_w) + ash_tuff[0] * ash_apron_w;
        vg = vg * (1.0 - ash_apron_w) + ash_tuff[1] * ash_apron_w;
        vb = vb * (1.0 - ash_apron_w) + ash_tuff[2] * ash_apron_w;
        vr *= gully_dark;
        vg *= gully_dark;
        vb *= gully_dark;

        // Smooth wide apron ramp from outer volcanic fringe (volc_eff ~ 0.015..0.38) to bare basalt cone (> 0.56)
        let core_w = horizon_smoothstep(0.18, 0.58, f64::from(volc_eff)) as f32;
        let apron_fringe_w = (horizon_smoothstep(0.012, 0.30, f64::from(volc_eff)) as f32) * (1.0 - core_w * 0.65);
        r = r * (1.0 - apron_fringe_w * 0.84) + volc_fringe[0] * (apron_fringe_w * 0.84);
        g = g * (1.0 - apron_fringe_w * 0.84) + volc_fringe[1] * (apron_fringe_w * 0.84);
        b = b * (1.0 - apron_fringe_w * 0.84) + volc_fringe[2] * (apron_fringe_w * 0.84);

        let bare_volc_w = (core_w
            * (0.55 + 0.45 * (horizon_smoothstep(70.0, 190.0, f64::from(y_m)) as f32).max(steep_w * 0.90)))
            .clamp(0.0, 0.98);
        r = r * (1.0 - bare_volc_w) + vr * bare_volc_w;
        g = g * (1.0 - bare_volc_w) + vg * bare_volc_w;
        b = b * (1.0 - bare_volc_w) + vb * bare_volc_w;

        if snow_w > 0.005 {
            r = r * (1.0 - snow_w) + 0.74 * snow_w;
            g = g * (1.0 - snow_w) + 0.76 * snow_w;
            b = b * (1.0 - snow_w) + 0.80 * snow_w;
        }
    } else {
        // Blend sloped granite/slate grey-blue crag rock on high mountain walls (y > 105 m).
        let alpine_rock_w =
            steep_w * (horizon_smoothstep(105.0, 220.0, f64::from(y_m)) as f32) * 0.56;
        let slate_r = 0.38 + 0.19 * crag_mix;
        let slate_g = 0.41 + 0.18 * crag_mix;
        let slate_b = 0.47 + 0.17 * crag_mix;
        r = r * (1.0 - alpine_rock_w) + slate_r * alpine_rock_w;
        g = g * (1.0 - alpine_rock_w) + slate_g * alpine_rock_w;
        b = b * (1.0 - alpine_rock_w) + slate_b * alpine_rock_w;

        // Subtle organic surface variation across ridges & valleys.
        let var_mul = 0.91 + 0.18 * crag_mix;
        r *= var_mul;
        g *= var_mul;
        b *= var_mul;

        // Blend clean raw high-altitude snowcap (un-fogged RGB > 0.85 on >= 480 m crests).
        if snow_w > 0.005 {
            let s_mix = (snow_w * 0.88).clamp(0.0, 1.0);
            r = r * (1.0 - s_mix) + 0.92 * s_mix;
            g = g * (1.0 - s_mix) + 0.94 * s_mix;
            b = b * (1.0 - s_mix) + 0.97 * s_mix;
        }
    }

    // Winding surveyed post-road ribbons visibly tracing across valleys in warm compacted clay/gravel.
    let road_reach = if ring_idx >= 2 { 24.0 } else { 11.0 };
    let macro_road_w = if inf.road_weight > 0.01 {
        inf.road_weight as f32
    } else if y_m > 3.0 && y_m < 245.0 {
        atlas::atlas()
            .nearest_road(wx, wz, road_reach)
            .map_or(0.0_f32, |(rt, d)| {
                let half_w = (rt.width_m * 0.5).max(4.0);
                let vis_half = if ring_idx >= 2 { half_w + 10.0 } else { half_w + 2.0 };
                (1.0 - horizon_smoothstep(vis_half * 0.45, vis_half + 6.0, d)) as f32
            })
    } else {
        0.0
    };
    if macro_road_w > 0.02 && snow_w < 0.45 {
        let road_clay = [0.60_f32 + 0.05 * crag_mid, 0.49 + 0.04 * crag_mid, 0.34 + 0.03 * crag_mid];
        let rw = (macro_road_w * 0.86 * (1.0 - snow_w)).clamp(0.0, 0.90);
        r = r * (1.0 - rw) + road_clay[0] * rw;
        g = g * (1.0 - rw) + road_clay[1] * rw;
        b = b * (1.0 - rw) + road_clay[2] * rw;
    }

    // Subtle physical darkening on wet rock / shoreline (no blue distance haze!).
    let wet_darken = 1.0 - 0.16 * wetness.clamp(0.0, 1.0) * (1.0 - snow_w);
    r = (r * wet_darken).clamp(0.02, 0.98);
    g = (g * wet_darken).clamp(0.02, 0.98);
    b = (b * wet_darken).clamp(0.02, 0.98);
    ([r, g, b, 1.0], snow_w)
}

fn build_adaptive_horizon_ring_mesh(
    field: &OrographyField,
    plan: &ReliefSitePlan,
    revision: TerrainRevision,
    ring_idx: u8,
    camera_pos: [f64; 3],
    options: &HorizonRingOptions,
) -> MeshPacket {
    let spec = ring_spec(ring_idx, options);
    let cam_x = if camera_pos[0].is_finite() {
        camera_pos[0]
    } else {
        0.0
    };
    let cam_y = if camera_pos[1].is_finite() {
        camera_pos[1]
    } else {
        35.0
    };
    let cam_z = if camera_pos[2].is_finite() {
        camera_pos[2]
    } else {
        0.0
    };

    // Snap anchor to root_step_m so world sampling coordinates stay rock-steady when recentering.
    let anchor_x = (cam_x / spec.root_step_m).round() * spec.root_step_m;
    let anchor_z = (cam_z / spec.root_step_m).round() * spec.root_step_m;
    let half_roots = (spec.outer_m / spec.root_step_m).ceil() as i32;
    let hole_r = (spec.inner_m - spec.overlap_m).max(0.0);
    let ring_bounds = [anchor_x - spec.outer_m, anchor_z - spec.outer_m,
        anchor_x + spec.outer_m, anchor_z + spec.outer_m];
    let ring_landforms: Vec<_> = field.landforms().into_iter().flat_map(|field| field.instances())
        .filter(|form| form.intersects_xz(ring_bounds)).collect();

    // Active city exclusion rectangles covering BOTH the pilot box AND all built outer Capital terraces
    // on Rings 1-2 so zero green Horizon triangles ever poke through outer grey stone city walls.
    let excl_rects = build_horizon_exclusions(plan, options, ring_idx);

    let screen_h = options.screen_height_px.clamp(360.0, 4320.0);
    let fov_y_rad = options.fov_y_deg.clamp(25.0, 120.0).to_radians();
    let proj_scale = screen_h / (2.0 * (0.5 * fov_y_rad).tan());
    let err_thresh = options.error_threshold_px.clamp(0.4, 64.0);
    let emergency_step_mult = (err_thresh / 12.0).clamp(1.0, 4.0);

    // Step 1: Recursive top-down quadtree subdivision driven by screen-space geometric error `E_px`,
    // ridge/cliff/peak silhouette prominence, coastline zero-crossing, and Ring 1 exclusion boundary.
    let mut leaves: HashMap<QuadKey, ()> = HashMap::new();
    let mut stack: Vec<QuadKey> = Vec::with_capacity(((half_roots * 2) as usize).pow(2));

    for rz in -half_roots..half_roots {
        for rx in -half_roots..half_roots {
            stack.push(QuadKey {
                depth: 0,
                ix: rx,
                iz: rz,
            });
        }
    }

    let cell_world_bounds = |k: QuadKey| -> [f64; 4] {
        let step = spec.root_step_m / f64::from(1_u32 << k.depth);
        let x0 = anchor_x + f64::from(k.ix) * step;
        let z0 = anchor_z + f64::from(k.iz) * step;
        [x0, z0, x0 + step, z0 + step]
    };

    let cell_should_skip = |b: [f64; 4]| -> bool {
        let cx = 0.5 * (b[0] + b[2]);
        let cz = 0.5 * (b[1] + b[3]);
        let local_min_x = (b[0] - anchor_x).abs().min((b[2] - anchor_x).abs());
        let local_min_z = (b[1] - anchor_z).abs().min((b[3] - anchor_z).abs());
        let spans_ax = b[0] <= anchor_x && b[2] >= anchor_x;
        let spans_az = b[1] <= anchor_z && b[3] >= anchor_z;
        let min_cheb = if spans_ax && spans_az {
            0.0
        } else if spans_ax {
            local_min_z
        } else if spans_az {
            local_min_x
        } else {
            local_min_x.max(local_min_z)
        };
        if min_cheb > spec.outer_m {
            return true;
        }
        let max_cheb = (b[0] - anchor_x)
            .abs()
            .max((b[2] - anchor_x).abs())
            .max((b[1] - anchor_z).abs().max((b[3] - anchor_z).abs()));
        if hole_r > 0.0 && max_cheb <= hole_r {
            return true;
        }
        if excl_rects.iter().any(|ex| aabb_contained(b, ex.padded_bounds)) {
            return true;
        }
        // Final center check against exact outer_m when cell is at finest resolution handled later.
        let _ = (cx, cz);
        false
    };

    let fine_step = spec.min_step_m;
    let mut elev_cache: HashMap<(i64, i64), f64> = HashMap::with_capacity(8192);
    let mut sample_elev_grid = |gx: i64, gz: i64| -> f64 {
        *elev_cache.entry((gx, gz)).or_insert_with(|| {
            let wx = anchor_x + (gx as f64) * fine_step;
            let wz = anchor_z + (gz as f64) * fine_step;
            field.sample_elevation_only(wx, wz)
        })
    };

    while let Some(k) = stack.pop() {
        let b = cell_world_bounds(k);
        if cell_should_skip(b) {
            continue;
        }
        let step = b[2] - b[0];
        let cx = 0.5 * (b[0] + b[2]);
        let cz = 0.5 * (b[1] + b[3]);

        let max_cheb = (b[0] - anchor_x)
            .abs()
            .max((b[2] - anchor_x).abs())
            .max((b[1] - anchor_z).abs().max((b[3] - anchor_z).abs()));
        let min_cheb_center = (cx - anchor_x).abs().max((cz - anchor_z).abs());
        let straddles_hole = hole_r > 0.0
            && max_cheb > hole_r
            && ((b[0] - anchor_x).abs().min((b[2] - anchor_x).abs()) < hole_r
                && (b[1] - anchor_z).abs().min((b[3] - anchor_z).abs()) < hole_r);
        let straddles_excl = excl_rects.iter().any(|ex| aabb_overlaps(b, ex.padded_bounds));

        let fine_span = 1_i64 << (spec.max_depth - k.depth);
        let gx0 = i64::from(k.ix) * fine_span;
        let gz0 = i64::from(k.iz) * fine_span;
        let gx1 = gx0 + fine_span;
        let gz1 = gz0 + fine_span;
        let half = fine_span / 2;

        let mut split = false;
        let excl_refine_step = if ring_idx == 1 { 8.0 } else { 16.0 };
        if k.depth < spec.max_depth {
            // A small contour can lie between all nine coarse error samples.
            // Sample the footprint at a proportional pitch before using projected error.
            let contains_unsampled_form = ring_landforms.iter().any(|form| {
                step > ((form.diameter_m() / 12.0) * emergency_step_mult).max(spec.min_step_m * emergency_step_mult)
                    && form.intersects_xz(b)
            });
            if (straddles_excl && step > excl_refine_step)
                || (straddles_hole && step > spec.base_land_step_m * 4.0)
                || contains_unsampled_form
            {
                split = true;
            } else {
                // Sample 4 corners + center + 4 edge midpoints using the memoized lattice cache.
                let h00 = sample_elev_grid(gx0, gz0);
                let h10 = sample_elev_grid(gx1, gz0);
                let h11 = sample_elev_grid(gx1, gz1);
                let h01 = sample_elev_grid(gx0, gz1);
                let hc = sample_elev_grid(gx0 + half, gz0 + half);
                let hn = sample_elev_grid(gx0 + half, gz0);
                let hs = sample_elev_grid(gx0 + half, gz1);
                let hw = sample_elev_grid(gx0, gz0 + half);
                let he = sample_elev_grid(gx1, gz0 + half);

                let min_h = h00
                    .min(h10)
                    .min(h11)
                    .min(h01)
                    .min(hc)
                    .min(hn)
                    .min(hs)
                    .min(hw)
                    .min(he);
                let max_h = h00
                    .max(h10)
                    .max(h11)
                    .max(h01)
                    .max(hc)
                    .max(hn)
                    .max(hs)
                    .max(hw)
                    .max(he);
                let span_h = max_h - min_h;

                // Pure flat submarine ocean floor stays at root step (zero wasted ocean triangles).
                let is_flat_sea = max_h < -2.0 && span_h < 2.5;

                if !is_flat_sea {
                    let err_c = (hc - 0.25 * (h00 + h10 + h11 + h01)).abs();
                    let err_n = (hn - 0.5 * (h00 + h10)).abs();
                    let err_s = (hs - 0.5 * (h01 + h11)).abs();
                    let err_w = (hw - 0.5 * (h00 + h01)).abs();
                    let err_e = (he - 0.5 * (h10 + h11)).abs();
                    let delta_h = err_c.max(err_n).max(err_s).max(err_w).max(err_e);

                    let dist = ((cx - cam_x).powi(2) + (cz - cam_z).powi(2) + (hc - cam_y).powi(2))
                        .sqrt()
                        .max(spec.inner_m.max(32.0));
                    let e_px = (delta_h * proj_scale) / dist;

                    let crosses_coast = min_h <= 1.5 && max_h >= -1.5 && span_h >= 2.0;
                    let is_steep_cliff = span_h / step.max(1.0) >= 0.65;
                    let is_high_peak = max_h >= 490.0;

                    // Depth-progressive screen-space error threshold tightened at depth 3 (WP-060-H/O)
                    // from 3.80x down to 1.70x-2.15x (<= 2.20x) along visible grazing convex ridge
                    // silhouettes and high alpine peaks (governing skyline silhouette error P95 <= 2.0 px),
                    // while relaxing back-facing hidden slopes and concave valley interiors with smooth
                    // grazing-angle + distance falloff so Rings 1-3 remain cleanly inside <= 120k tris.
                    let dh_dx = ((h10 + h11) - (h00 + h01)) / (2.0 * step.max(1.0));
                    let dh_dz = ((h01 + h11) - (h00 + h10)) / (2.0 * step.max(1.0));
                    let inv_n = 1.0 / (dh_dx * dh_dx + 1.0 + dh_dz * dh_dz).sqrt();
                    let nx = -dh_dx * inv_n;
                    let ny = inv_n;
                    let nz = -dh_dz * inv_n;
                    let vx = (cam_x - cx) / dist;
                    let vy = (cam_y - hc) / dist;
                    let vz = (cam_z - cz) / dist;
                    let ndotv = nx * vx + ny * vy + nz * vz;

                    let convex_crest_h = (hc - 0.25 * (h00 + h10 + h11 + h01))
                        .max(hn - 0.5 * (h00 + h10))
                        .max(hs - 0.5 * (h01 + h11))
                        .max(hw - 0.5 * (h00 + h01))
                        .max(he - 0.5 * (h10 + h11));
                    let grazing_w = 1.0 - horizon_smoothstep(0.16, 0.50, ndotv.abs());
                    let front_vis_w = horizon_smoothstep(-0.20, 0.02, ndotv);
                    let crest_w = horizon_smoothstep(0.15, 1.35, convex_crest_h);
                    let elev_w = horizon_smoothstep(90.0, 280.0, max_h);
                    let sil_w = if is_high_peak {
                        1.0
                    } else {
                        (grazing_w * front_vis_w * crest_w * (0.35 + 0.65 * elev_w)).clamp(0.0, 1.0)
                    };
                    let dist_t = horizon_smoothstep(1300.0, 4200.0, dist);
                    let level_thresh = match k.depth {
                        0 => err_thresh * (0.80 + 0.22 * dist_t),
                        1 => {
                            let sil_1 = 1.25 + 0.25 * dist_t;
                            let non_sil_1 = 1.85 + 0.50 * dist_t;
                            err_thresh * (non_sil_1 + (sil_1 - non_sil_1) * sil_w)
                        }
                        2 => {
                            let sil_2 = 1.65 + 0.25 * dist_t;
                            let non_sil_2 = 3.35 + 1.00 * dist_t;
                            err_thresh * (non_sil_2 + (sil_2 - non_sil_2) * sil_w)
                        }
                        _ => {
                            let sil_3 = 1.60 + 0.35 * dist_t;
                            let non_sil_3 = 4.85 + 1.80 * dist_t;
                            err_thresh * (non_sil_3 + (sil_3 - non_sil_3) * sil_w)
                        }
                    };

                    // A sharp crest can face away on one side even though its tip
                    // is visible. Bound its protrusion above *both* endpoints
                    // separately from the mean normal of the whole cell. Reuse
                    // the nine samples, without an additional terrain stencil.
                    let crest_tip = (hn - h00.max(h10))
                        .max(hs - h01.max(h11))
                        .max(hw - h00.max(h01))
                        .max(he - h10.max(h11))
                        .max(hc - hn.max(hs))
                        .max(hc - hw.max(he));
                    // Only spend extra subdivisions at the apparent horizon:
                    // the eye ray must be close to tangent to the mean slope.
                    // Front-facing flanks and hidden backs retain the ordinary
                    // projected-error rule even when their local relief is high.
                    let exposed_tip = max_h > cam_y
                        && ndotv.abs() < 0.16
                        && crest_tip * proj_scale > dist * err_thresh;
                    if exposed_tip || e_px > level_thresh {
                        split = true;
                    } else if crosses_coast && step > spec.base_land_step_m * 2.0 * emergency_step_mult {
                        split = true;
                    } else if is_steep_cliff && step > spec.base_land_step_m * emergency_step_mult && e_px > level_thresh * 0.65 {
                        split = true;
                    } else if is_high_peak && step > spec.min_step_m * 2.0 * emergency_step_mult {
                        // Preserve crisp 24 m / 12 m northern alpine peak silhouettes!
                        split = true;
                    }
                }
            }
        }

        if split {
            for child in k.children() {
                stack.push(child);
            }
        } else {
            // Final acceptance test for leaf cell against annulus, exclusion bounds, and sightlines.
            if min_cheb_center > spec.outer_m {
                continue;
            }
            if hole_r > 0.0 && min_cheb_center < hole_r {
                continue;
            }
            if excl_rects.iter().any(|ex| aabb_overlaps(b, ex.padded_bounds)) {
                continue;
            }
            if ring_idx == 1 && options.trim_city_sightline {
                let hc = sample_elev_grid(gx0 + half, gz0 + half);
                if violates_view_corridor_sightline(cx, hc, cz, &plan.view_corridors) {
                    continue;
                }
            }
            leaves.insert(k, ());
        }
    }

    // Step 2: Enforce strict 2:1 neighbor balance so adjacent leaves differ by at most 1 level
    // (eliminating all T-junction cracks!).
    let mut balance_queue: VecDeque<QuadKey> = leaves.keys().copied().collect();
    while let Some(k) = balance_queue.pop_front() {
        if !leaves.contains_key(&k) || k.depth < 2 {
            continue;
        }
        // Check 4 cardinal neighbors at ancestor depths `<= k.depth - 2`.
        for (dx, dz) in [(-1_i32, 0_i32), (1, 0), (0, -1), (0, 1)] {
            let nx = k.ix + dx;
            let nz = k.iz + dz;
            // Walk up to parent's parent (`d = k.depth - 2` down to `0`).
            let mut ax = nx.div_euclid(2);
            let mut az = nz.div_euclid(2);
            let mut ad = k.depth - 1;
            while ad > 0 {
                ax = ax.div_euclid(2);
                az = az.div_euclid(2);
                ad -= 1;
                let cand = QuadKey {
                    depth: ad,
                    ix: ax,
                    iz: az,
                };
                if leaves.remove(&cand).is_some() {
                    for child in cand.children() {
                        let cb = cell_world_bounds(child);
                        let ccx = 0.5 * (cb[0] + cb[2]);
                        let ccz = 0.5 * (cb[1] + cb[3]);
                        let c_cheb = (ccx - anchor_x).abs().max((ccz - anchor_z).abs());
                        if c_cheb > spec.outer_m || (hole_r > 0.0 && c_cheb < hole_r) {
                            continue;
                        }
                        if excl_rects.iter().any(|ex| aabb_overlaps(cb, ex.padded_bounds)) {
                            continue;
                        }
                        if ring_idx == 1 && options.trim_city_sightline {
                            let hc = field.sample_elevation_only(ccx, ccz);
                            if violates_view_corridor_sightline(ccx, hc, ccz, &plan.view_corridors)
                            {
                                continue;
                            }
                        }
                        leaves.insert(child, ());
                        balance_queue.push_back(child);
                    }
                    break;
                }
            }
        }
    }

    // Step 3: Deterministically sort leaves by `(depth, iz, ix)` so vertex & index order is 100%
    // bit-identical across runs and hash seeds!
    let mut sorted_leaves: Vec<QuadKey> = leaves.keys().copied().collect();
    sorted_leaves.sort_by(|a, b| {
        a.depth
            .cmp(&b.depth)
            .then_with(|| a.iz.cmp(&b.iz))
            .then_with(|| a.ix.cmp(&b.ix))
    });

    let mut positions: Vec<[f32; 3]> = Vec::with_capacity(sorted_leaves.len() * 2);
    let mut normals: Vec<[f32; 3]> = Vec::with_capacity(sorted_leaves.len() * 2);
    let mut uvs: Vec<[f32; 2]> = Vec::with_capacity(sorted_leaves.len() * 2);
    let mut colors: Vec<[f32; 4]> = Vec::with_capacity(sorted_leaves.len() * 2);
    let mut custom0: Vec<[f32; 4]> = Vec::with_capacity(sorted_leaves.len() * 2);
    let mut custom1: Vec<[f32; 4]> = Vec::with_capacity(sorted_leaves.len() * 2);
    let mut indices: Vec<u32> = Vec::with_capacity(sorted_leaves.len() * 9);

    // Lattice vertex deduplication map keyed by finest integer grid coordinate `(gx, gz)`.
    let mut vert_map: HashMap<(i64, i64), u32> = HashMap::with_capacity(sorted_leaves.len() * 2);

    let mut ensure_vertex = |gx: i64, gz: i64, normal_step_m: f64| -> (u32, f32) {
        if let Some(&vid) = vert_map.get(&(gx, gz)) {
            return (vid, positions[vid as usize][1]);
        }
        let wx = anchor_x + (gx as f64) * fine_step;
        let wz = anchor_z + (gz as f64) * fine_step;
        let macro_s = field.sample_macro(wx, wz);
        let mut y_m = macro_s.elevation;

        // Smooth outer-rim depression along Capital stone terrace walls (Rings 1-2) so neighboring
        // terrain triangles meet the outside of vertical grey walls cleanly below coping without poking through.
        if ring_idx <= 2 {
            for ex in &excl_rects {
                let Some(top_y) = ex.top_y_m else {
                    continue;
                };
                if top_y < 10.0 {
                    continue;
                }
                let d_wall = point_to_aabb_dist_xz(wx, wz, ex.raw_bounds);
                if d_wall < 88.0 {
                    let ceiling_y = top_y - 1.5;
                    if y_m > ceiling_y {
                        let t_blend = horizon_smoothstep(4.0, 88.0, d_wall);
                        y_m = ceiling_y + (y_m - ceiling_y) * t_blend;
                    }
                }
            }
        }

        // Subtle overlap tuck strictly inside `[hole_r, inner_m)` so Ring k slides cleanly under
        // Ring k-1 without Z-fighting (never affects peaks outside the narrow seam strip).
        let cheb = (wx - anchor_x).abs().max((wz - anchor_z).abs());
        if spec.overlap_m > 0.5 && cheb < spec.inner_m {
            let t = ((cheb - hole_r) / spec.overlap_m).clamp(0.0, 1.0);
            let tuck = (1.0 - t) * (0.25 + f64::from(ring_idx.saturating_sub(1)) * 0.20);
            y_m -= tuck;
        }

        // Use ring-constant dual-scale 8-tap Sobel finite-difference baseline derived strictly from
        // `fine_step` so vertex normals, semantic weights, and un-fogged albedo are invariant to
        // quadtree depth and camera distance while smoothing strata-step ripple on volcanic cones.
        let nd = fine_step.clamp(4.0, 14.0);
        let nd2 = (nd * 2.0).clamp(8.0, 28.0);
        let _ = normal_step_m;
        let h_w = field.sample_elevation_only(wx - nd, wz);
        let h_e = field.sample_elevation_only(wx + nd, wz);
        let h_n = field.sample_elevation_only(wx, wz - nd);
        let h_s = field.sample_elevation_only(wx, wz + nd);
        let h_nw = field.sample_elevation_only(wx - nd, wz - nd);
        let h_ne = field.sample_elevation_only(wx + nd, wz - nd);
        let h_sw = field.sample_elevation_only(wx - nd, wz + nd);
        let h_se = field.sample_elevation_only(wx + nd, wz + nd);
        let dh_dx1 = ((h_ne - h_nw) + 2.0 * (h_e - h_w) + (h_se - h_sw)) / (8.0 * nd);
        let dh_dz1 = ((h_sw - h_nw) + 2.0 * (h_s - h_n) + (h_se - h_ne)) / (8.0 * nd);
        let dh_dx2 = (field.sample_elevation_only(wx + nd2, wz)
            - field.sample_elevation_only(wx - nd2, wz))
            / (2.0 * nd2);
        let dh_dz2 = (field.sample_elevation_only(wx, wz + nd2)
            - field.sample_elevation_only(wx, wz - nd2))
            / (2.0 * nd2);
        let smooth_w = horizon_smoothstep(220.0, 360.0, y_m) * 0.45;
        let dh_dx = dh_dx1 * (1.0 - smooth_w) + dh_dx2 * smooth_w;
        let dh_dz = dh_dz1 * (1.0 - smooth_w) + dh_dz2 * smooth_w;
        let nx = -(dh_dx) as f32;
        let nz = -(dh_dz) as f32;
        let nlen = (nx * nx + 1.0 + nz * nz).sqrt();
        let normal = [nx / nlen, 1.0 / nlen, nz / nlen];

        let raw_landform = field.landform_at(wx, wz);
        let active_landform = raw_landform.filter(|f| f.surface_weight >= 0.45);
        let volcanic_w = raw_landform
            .map_or(0.0_f32, |f| {
                use crate::world_gen::landforms::LandformMaterial;
                if matches!(
                    f.material,
                    LandformMaterial::Basalt | LandformMaterial::Scoria | LandformMaterial::SulfurCrust
                ) {
                    (f.surface_weight as f32).clamp(0.0, 1.0)
                } else {
                    0.0
                }
            })
            .max(if macro_s.lithology == LithologyId::Basalt {
                0.65
            } else {
                0.0
            });
        let is_volcanic = volcanic_w >= 0.45;

        let base_mat = if let Some(form) = active_landform {
            landform_geology(form.material).1
        } else if !is_volcanic && y_m >= 260.0 && normal[1] > 0.58 {
            ReliefMaterialId::SNOW
        } else if macro_s.cliff_mask >= 0.45 || macro_s.slope_6m >= 0.78 || y_m >= 185.0 {
            macro_s.lithology.default_material()
        } else if y_m <= 2.5 {
            ReliefMaterialId::SAND
        } else {
            ReliefMaterialId::GRASS_MEADOW
        };

        let surf = sample_surface(wx, y_m, wz, base_mat, &macro_s, macro_s.wetness, normal);
        let (c0, mut c1) = pack_surface_material_channels(&surf);
        let (col, snow_w) = pure_horizon_albedo(
            field.seed(),
            wx,
            wz,
            normal,
            c1,
            surf.lithology,
            surf.wetness,
            y_m as f32,
            volcanic_w,
            macro_s.ridge_weight,
            ring_idx,
        );
        if y_m >= 230.0 {
            c1[3] = snow_w;
        } else if y_m > 6.0 {
            c1[3] = 0.0;
        }

        let y_f32 = y_m as f32;
        let vid = positions.len() as u32;
        positions.push([wx as f32, y_f32, wz as f32]);
        normals.push(normal);
        uvs.push([(wx * 0.0625) as f32, (wz * 0.0625) as f32]);
        colors.push(col);
        custom0.push(c0);
        custom1.push(c1);
        vert_map.insert((gx, gz), vid);
        (vid, y_f32)
    };

    // Helper: detect if a cardinal neighbor of `k` exists at depth `k.depth + 1` (finer neighbor).
    let has_finer_neighbor = |k: QuadKey, edge: u8| -> bool {
        if k.depth >= spec.max_depth {
            return false;
        }
        let d1 = k.depth + 1;
        let x2 = k.ix * 2;
        let z2 = k.iz * 2;
        let checks = match edge {
            // North (-Z)
            0 => [
                QuadKey {
                    depth: d1,
                    ix: x2,
                    iz: z2 - 1,
                },
                QuadKey {
                    depth: d1,
                    ix: x2 + 1,
                    iz: z2 - 1,
                },
            ],
            // East (+X)
            1 => [
                QuadKey {
                    depth: d1,
                    ix: x2 + 2,
                    iz: z2,
                },
                QuadKey {
                    depth: d1,
                    ix: x2 + 2,
                    iz: z2 + 1,
                },
            ],
            // South (+Z)
            2 => [
                QuadKey {
                    depth: d1,
                    ix: x2,
                    iz: z2 + 2,
                },
                QuadKey {
                    depth: d1,
                    ix: x2 + 1,
                    iz: z2 + 2,
                },
            ],
            // West (-X)
            _ => [
                QuadKey {
                    depth: d1,
                    ix: x2 - 1,
                    iz: z2,
                },
                QuadKey {
                    depth: d1,
                    ix: x2 - 1,
                    iz: z2 + 1,
                },
            ],
        };
        leaves.contains_key(&checks[0]) || leaves.contains_key(&checks[1])
    };

    // Helper: detect if a leaf has ANY neighbor on edge `edge` (same, coarser, or finer) for skirts.
    let has_any_neighbor = |k: QuadKey, edge: u8| -> bool {
        if has_finer_neighbor(k, edge) {
            return true;
        }
        let (dx, dz) = match edge {
            0 => (0, -1),
            1 => (1, 0),
            2 => (0, 1),
            _ => (-1, 0),
        };
        let same = QuadKey {
            depth: k.depth,
            ix: k.ix + dx,
            iz: k.iz + dz,
        };
        if leaves.contains_key(&same) {
            return true;
        }
        if k.depth > 0 {
            let coarse = QuadKey {
                depth: k.depth - 1,
                ix: same.ix.div_euclid(2),
                iz: same.iz.div_euclid(2),
            };
            if leaves.contains_key(&coarse) {
                return true;
            }
        }
        false
    };

    let mut skirt_edges: Vec<(u32, u32, [f32; 3])> = Vec::new();

    for &k in &sorted_leaves {
        let fine_span = 1_i64 << (spec.max_depth - k.depth);
        let step_m = (fine_span as f64) * fine_step;
        let gx0 = i64::from(k.ix) * fine_span;
        let gz0 = i64::from(k.iz) * fine_span;
        let gx1 = gx0 + fine_span;
        let gz1 = gz0 + fine_span;

        let (v00, y00) = ensure_vertex(gx0, gz0, step_m);
        let (v10, y10) = ensure_vertex(gx1, gz0, step_m);
        let (v11, y11) = ensure_vertex(gx1, gz1, step_m);
        let (v01, y01) = ensure_vertex(gx0, gz1, step_m);

        let split_n = has_finer_neighbor(k, 0);
        let split_e = has_finer_neighbor(k, 1);
        let split_s = has_finer_neighbor(k, 2);
        let split_w = has_finer_neighbor(k, 3);

        if !(split_n || split_e || split_s || split_w) {
            // Standard quad with Godot 4 CW front-face winding (`dot(cross(v1-v0, v2-v0), +Y) < 0`).
            // At saddle points the flatter diagonal can erase a whole ridge.
            // Fit the two candidate triangles to the measured center whenever
            // the subdivision pass sampled it. Finest leaves have no midpoint.
            let (diag_a, diag_b) = if fine_span > 1 {
                let h = sample_elev_grid(gx0 + fine_span / 2, gz0 + fine_span / 2) as f32;
                ((y00 + y11 - 2.0 * h).abs(), (y10 + y01 - 2.0 * h).abs())
            } else {
                ((y00 - y11).abs(), (y10 - y01).abs())
            };
            if diag_a <= diag_b {
                indices.extend_from_slice(&[v00, v10, v11, v00, v11, v01]);
            } else {
                indices.extend_from_slice(&[v00, v10, v01, v10, v11, v01]);
            }
        } else {
            // Crack-free center-fan triangulation visiting every midpoint along subdivided edges.
            let half = fine_span / 2;
            let (vc, _) = ensure_vertex(gx0 + half, gz0 + half, step_m * 0.5);
            let mut ring: Vec<u32> = Vec::with_capacity(8);
            ring.push(v00);
            if split_n {
                ring.push(ensure_vertex(gx0 + half, gz0, step_m * 0.5).0);
            }
            ring.push(v10);
            if split_e {
                ring.push(ensure_vertex(gx1, gz0 + half, step_m * 0.5).0);
            }
            ring.push(v11);
            if split_s {
                ring.push(ensure_vertex(gx0 + half, gz1, step_m * 0.5).0);
            }
            ring.push(v01);
            if split_w {
                ring.push(ensure_vertex(gx0, gz0 + half, step_m * 0.5).0);
            }
            let rlen = ring.len();
            for i in 0..rlen {
                let a = ring[i];
                let b = ring[(i + 1) % rlen];
                // Center fan with Godot 4 CW front-face winding (`dot(cross(a-vc, b-vc), +Y) < 0`).
                indices.extend_from_slice(&[vc, a, b]);
            }
        }

        // Collect exposed boundary edges for downward visual seam skirts.
        if options.include_skirts {
            if !has_any_neighbor(k, 0) {
                skirt_edges.push((v00, v10, [0.0, 0.0, -1.0]));
            }
            if !has_any_neighbor(k, 1) {
                skirt_edges.push((v10, v11, [1.0, 0.0, 0.0]));
            }
            if !has_any_neighbor(k, 2) {
                skirt_edges.push((v11, v01, [0.0, 0.0, 1.0]));
            }
            if !has_any_neighbor(k, 3) {
                skirt_edges.push((v01, v00, [-1.0, 0.0, 0.0]));
            }
        }
    }

    // Emit downward visual seam skirts strictly below exposed rim edges (never protrudes above!).
    for (va, vb, n_out) in skirt_edges {
        let pa = positions[va as usize];
        let pb = positions[vb as usize];
        let ca = colors[va as usize];
        let cb = colors[vb as usize];
        let c0a = custom0[va as usize];
        let c0b = custom0[vb as usize];
        let c1a = custom1[va as usize];
        let c1b = custom1[vb as usize];
        let uva = uvs[va as usize];
        let uvb = uvs[vb as usize];

        let base_idx = positions.len() as u32;
        let skirt_bot_a = (pa[1] - spec.skirt_drop_m).min(-12.0);
        let skirt_bot_b = (pb[1] - spec.skirt_drop_m).min(-12.0);
        positions.push(pa);
        positions.push(pb);
        positions.push([pb[0], skirt_bot_b, pb[2]]);
        positions.push([pa[0], skirt_bot_a, pa[2]]);

        for _ in 0..4 {
            normals.push(n_out);
        }
        uvs.extend_from_slice(&[uva, uvb, [uvb[0], uvb[1] + 1.0], [uva[0], uva[1] + 1.0]]);
        let darken = |c: [f32; 4], f: f32| [c[0] * f, c[1] * f, c[2] * f, c[3]];
        colors.extend_from_slice(&[
            darken(ca, 0.88),
            darken(cb, 0.88),
            darken(cb, 0.72),
            darken(ca, 0.72),
        ]);
        custom0.extend_from_slice(&[c0a, c0b, c0b, c0a]);
        custom1.extend_from_slice(&[c1a, c1b, c1b, c1a]);

        // Outward-facing Godot 4 CW winding for vertical skirt quad.
        indices.extend_from_slice(&[
            base_idx,
            base_idx + 2,
            base_idx + 1,
            base_idx,
            base_idx + 3,
            base_idx + 2,
        ]);
    }

    let mut packet = MeshPacket {
        positions,
        normals,
        uvs,
        colors,
        custom0,
        custom1,
        indices,
        collider_tris: Vec::new(),
        revision,
        lod: ring_idx,
        tile_coords: [anchor_x.round() as i64, anchor_z.round() as i64],
        digest: [0u8; 32],
    };
    packet.seal();
    packet
}

// ---------------------------------------------------------------------------
// Master v0.6.0 Capital Composition Pipeline Solver (`WP-060-O`)
// ---------------------------------------------------------------------------

static EMBEDDED_BLOCKS_V06_CACHE: OnceLock<UrbanBlocksPlan> = OnceLock::new();
static EMBEDDED_WATERFRONT_V06_CACHE: OnceLock<CapitalWaterfrontPlanV06> = OnceLock::new();

fn embedded_blocks_plan_v06() -> &'static UrbanBlocksPlan {
    EMBEDDED_BLOCKS_V06_CACHE.get_or_init(|| {
        UrbanBlocksPlan::from_json_str(EMBEDDED_CAPITAL_BLOCKS_V06_JSON)
            .expect("embedded godot/data/capital_blocks_v06.json must be valid")
    })
}

fn embedded_waterfront_plan_v06() -> &'static CapitalWaterfrontPlanV06 {
    EMBEDDED_WATERFRONT_V06_CACHE.get_or_init(|| {
        CapitalWaterfrontPlanV06::from_json_str(EMBEDDED_CAPITAL_WATERFRONT_V06_JSON)
            .expect("embedded godot/data/capital_waterfront_v06.json must be valid")
    })
}

/// Optional explicit companion plans passed to [`solve_capital_composition_with_inputs`].
#[derive(Debug, Clone, Default)]
pub struct CapitalCompositionInputs<'a> {
    pub blocks_plan: Option<&'a UrbanBlocksPlan>,
    pub waterfront_plan: Option<&'a CapitalWaterfrontPlanV06>,
    pub citadel_plan: Option<&'a CapitalCitadelPlanV06>,
    pub habitat_metrics: Option<&'a HabitatAssetMetricsCatalog>,
    pub base_relief_plan: Option<&'a ReliefSitePlan>,
}

/// Explicit horizontal exclusion zone keeping ecological habitat scatter & boulders cleanly
/// clear of solved urban blocks, buildings, citadel structures, quays, and protected volumes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HabitatExclusionRegion {
    pub id: String,
    pub source_kind: String,
    #[serde(rename = "boundsXZ")]
    pub bounds_xz: [f64; 4],
}

/// Quantitative acceptance diagnostics across every solved v0.6 subsystem.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CapitalCompositionSummary {
    pub region_id: String,
    pub generator_version: u32,
    pub seed: u64,
    pub urban_block_count: usize,
    pub roof_sea_building_count: usize,
    pub core_street_frontage_coverage_01: f32,
    pub stacked_roof_depth_tiers: usize,
    pub climbing_street_node_count: usize,
    pub climbing_street_edge_count: usize,
    pub harbor_to_acropolis_pedestrian_ok: bool,
    pub harbor_to_acropolis_cart_ok: bool,
    pub waterfront_quay_count: usize,
    pub waterfront_pier_count: usize,
    pub waterfront_bridge_count: usize,
    pub hydraulic_ports_preserved: bool,
    pub corridor_arcade_run_count: usize,
    pub citadel_arcade_plinth_count: usize,
    pub total_arcade_run_count: usize,
    pub max_arcade_blank_run_m: f64,
    pub citadel_structure_count: usize,
    pub citadel_visible_tier_count: usize,
    pub citadel_h3_vertical_frame_fraction: f64,
    pub citadel_crown_peak_y_m: f64,
    pub citadel_l17_visibility_01: f64,
    pub citadel_l18_crown_visibility_01: f64,
    pub citadel_l20_crown_visibility_01: f64,
    pub rock_formation_count: usize,
    pub outcrop_binding_count: usize,
    pub habitat_community_count: usize,
    pub habitat_instance_count: usize,
    pub geological_outcrop_instance_count: usize,
    pub habitat_exclusion_count: usize,
    pub horizon_exclusion_count: usize,
    pub superseded_legacy_terrace_count: usize,
    pub duplicate_legacy_terrace_clashes: usize,
    pub road_boulder_intrusions: usize,
    pub digest_hex: String,
}

/// Complete deterministic output of [`solve_capital_composition`], unifying Wave 2 (`060-I..N`)
/// and Wave 3 (`060-O` Citadel) into one canonical pure-Rust world composition payload.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CapitalCompositionResult {
    pub schema_version: u32,
    pub generator_version: u32,
    pub region_id: String,
    pub seed: u64,
    pub rock_formations: RockFormationField,
    pub outcrop_bindings: Vec<OutcropBindingSite>,
    pub climbing_streets: StreetGraph,
    pub waterfront: SolvedWaterfront,
    pub urban_blocks: UrbanBlocksSolution,
    pub roof_sea_buildings: Vec<SolvedBuildingEnvelope>,
    pub corridor_arcade_runs: Vec<SolvedArcadeRun>,
    pub arcade_runs: Vec<SolvedArcadeRun>,
    pub citadel: SolvedCitadelCluster,
    pub habitat_communities: Vec<HabitatCommunityResult>,
    pub geological_outcrops: Vec<HabitatInstance>,
    pub habitat_exclusions: Vec<HabitatExclusionRegion>,
    pub horizon_exclusions: Vec<HorizonExclusionZone>,
    pub superseded_legacy_terraces: Vec<String>,
    pub summary: CapitalCompositionSummary,
    pub digest: [u8; 32],
    pub digest_hex: String,
}

/// Master deterministic v0.6.0 Capital Composition Solver (`WP-060-O`).
///
/// Wires together:
/// - `rock_formation.rs` (`RockFormationField` + geological outcrop bindings)
/// - `waterfront.rs` & `streets.rs` (`solve_capital_waterfront` / `solve_waterfront`)
/// - `urban_blocks.rs` (`solve_urban_blocks` -> 26 terraced blocks & 220..360 roof-sea massings)
/// - `arcade.rs` (`solve_composition_arcades` -> monumental vaulted retaining walls `<= 18 m` blank)
/// - `citadel.rs` (`solve_citadel_plan` -> 4-tier Aldermere + Nest hybrid crown preserving `L17`/`L18`/`L20`)
/// - `habitat_community.rs` (`generate_community_in_world` + `place_geological_outcrops` with real AABB exclusions)
/// - Dynamic site-plan terrace reconciliation removing duplicated legacy flat-slab clashes.
pub fn solve_capital_composition(
    spec: &CompositionSpec,
    seed: u64,
) -> Result<CapitalCompositionResult, ReliefError> {
    solve_capital_composition_with_inputs(spec, seed, &CapitalCompositionInputs::default())
}

/// Master v0.6.0 Capital Composition Solver accepting explicit companion plans and metrics.
pub fn solve_capital_composition_with_inputs(
    spec: &CompositionSpec,
    seed: u64,
    inputs: &CapitalCompositionInputs<'_>,
) -> Result<CapitalCompositionResult, ReliefError> {
    spec.validate()?;
    let canonical_spec = spec.canonicalized();

    // 1. Geological RockFormationField (`WP-060-J`) + deterministic outcrop binding sites.
    let rock_formations = RockFormationField::from_composition(seed, &canonical_spec);
    let outcrop_bindings =
        rock_formations.sample_outcrop_bindings(canonical_spec.corridor_bounds_xz, 48.0);

    // Authoritative macro terrain & surface query backing corridor street/arcade/habitat solvers.
    let macro_field = CapitalCorridorMacroField;
    let surface_query = CompositionMacroSurfaceQuery {
        macro_field,
        protected_volumes: &canonical_spec.protected_volumes,
    };

    // 2. Climbing Streets & Harbor Waterfront (`WP-060-M`).
    let (climbing_streets, waterfront, active_road_graph) =
        solve_composition_waterfront_stage(&canonical_spec, inputs.waterfront_plan, &macro_field)?;

    // 3. Continuous Terraced Urban Blocks & Roof-Sea Massings (`WP-060-L`).
    let blocks_plan = resolve_urban_blocks_plan(&canonical_spec, seed, inputs.blocks_plan);
    let urban_blocks = solve_urban_blocks(
        &blocks_plan,
        &blocks_plan.street_frontages,
        &canonical_spec.asset_envelopes,
    )?;
    let roof_sea_buildings = urban_blocks.buildings.clone();

    // 4. Monumental Vaulted Arcade Retaining Walls (`WP-060-N`).
    let corridor_arcade_runs =
        solve_composition_arcades(&canonical_spec, Some(&climbing_streets), Some(&macro_field));
    for run in &corridor_arcade_runs {
        run.validate()?;
    }

    // 5. Aldermere + Nest Capital Hybrid Citadel Crown (`WP-060-O`, `citadel.rs`).
    let citadel_plan = match inputs.citadel_plan {
        Some(p) => {
            p.validate_against_composition(&canonical_spec)?;
            p.clone()
        }
        None => CapitalCitadelPlanV06::resolve_for_composition(&canonical_spec)?,
    };
    let building_occluders = build_external_building_occluders(&urban_blocks.buildings);
    let citadel = solve_citadel_plan(
        &citadel_plan,
        &canonical_spec,
        Some(&macro_field),
        &building_occluders,
        seed,
    )?;

    // Merge corridor arcade runs and citadel vaulted plinth runs cleanly (deduped by id).
    let mut arcade_by_id: BTreeMap<String, SolvedArcadeRun> = BTreeMap::new();
    for run in &corridor_arcade_runs {
        arcade_by_id.insert(run.id.clone(), run.clone());
    }
    for run in &citadel.arcade_plinth_runs {
        arcade_by_id.insert(run.id.clone(), run.clone());
    }
    let arcade_runs: Vec<SolvedArcadeRun> = arcade_by_id.into_values().collect();
    let max_arcade_blank_run_m = arcade_runs
        .iter()
        .map(|r| r.metrics.max_contiguous_blank_run_m)
        .fold(0.0_f64, f64::max);
    if max_arcade_blank_run_m > ARCADE_MAX_BLANK_WALL_RUN_M + 1e-6 {
        return Err(ReliefError::InvalidSitePlan {
            reason: format!(
                "solved arcade run max blank wall {:.2}m exceeds {:.1}m ceiling",
                max_arcade_blank_run_m, ARCADE_MAX_BLANK_WALL_RUN_M
            ),
        });
    }

    // 6. Real Ecological Habitat Communities & Geological Outcrops (`WP-060-I`).
    let metrics_catalog = match inputs.habitat_metrics {
        Some(m) => m.merged_with_composition(&canonical_spec)?,
        None => HabitatAssetMetricsCatalog::embedded_v06()
            .merged_with_composition(&canonical_spec)?,
    };

    let habitat_exclusions = collect_habitat_exclusions(
        &canonical_spec,
        &blocks_plan,
        &urban_blocks,
        &citadel,
        &waterfront,
    );
    let extra_aabb_exclusions: Vec<[f64; 4]> =
        habitat_exclusions.iter().map(|e| e.bounds_xz).collect();

    // Merge v0.6 composition streets, urban block streets, AND every solved A* climbing street
    // polyline (including switchback curves!) so habitat communities & geological outcrops exclude
    // 100% of actual solved road carriageways with zero road-boulder intrusions.
    let mut all_street_frontages_map: BTreeMap<String, super::composition_spec::StreetFrontageSpec> =
        BTreeMap::new();
    for st in &canonical_spec.street_frontages {
        all_street_frontages_map.insert(st.id.clone(), st.clone());
    }
    for st in &blocks_plan.street_frontages {
        all_street_frontages_map
            .entry(st.id.clone())
            .or_insert_with(|| st.clone());
    }
    let default_district = canonical_spec
        .districts
        .first()
        .map(|d| d.id.clone())
        .unwrap_or_else(|| "dist_hydromill_bluff".to_string());
    for edge in &climbing_streets.edges {
        if edge.waypoints_q.len() < 2 {
            continue;
        }
        let poly_xz: Vec<[f64; 2]> = edge
            .waypoints_q
            .iter()
            .map(|p| [p[0].to_meters(), p[2].to_meters()])
            .collect();
        let min_y = edge
            .waypoints_q
            .iter()
            .map(|p| p[1].to_meters())
            .fold(f64::INFINITY, f64::min);
        let max_y = edge
            .waypoints_q
            .iter()
            .map(|p| p[1].to_meters())
            .fold(f64::NEG_INFINITY, f64::max);
        let sid = format!("solved_street_{}", edge.id);
        all_street_frontages_map.insert(
            sid.clone(),
            super::composition_spec::StreetFrontageSpec {
                id: sid,
                district_id: default_district.clone(),
                polyline_xz: poly_xz,
                elevation_band_m: [min_y, max_y.max(min_y)],
                width_m: edge.width_q.to_meters().max(2.0),
                kind: edge.kind,
                max_grade: edge.grade.clamp(0.0, 0.60),
                is_ceremonial_axis: edge.kind == StreetKind::MainAxis,
                frontage_coverage_target: 0.0,
            },
        );
    }
    let merged_street_frontages: Vec<_> = all_street_frontages_map.into_values().collect();

    let mut world_ctx = match inputs.base_relief_plan {
        Some(base_plan) => CommunityWorldContext::from_composition_and_plan(
            &canonical_spec,
            base_plan,
            &surface_query,
            &macro_field,
        ),
        None => CommunityWorldContext::from_composition(
            &canonical_spec,
            &surface_query,
            &macro_field,
        ),
    }
    .with_streets(&merged_street_frontages)
    .with_urban_blocks(&blocks_plan.urban_blocks)
    .with_extra_aabb_exclusions(extra_aabb_exclusions);

    if let Some(ref rg) = active_road_graph {
        world_ctx = world_ctx.with_road_graph(rg);
    }

    let mut habitat_communities: Vec<HabitatCommunityResult> =
        Vec::with_capacity(canonical_spec.habitat_communities.len());
    for zone in &canonical_spec.habitat_communities {
        habitat_communities.push(generate_community_in_world(
            zone,
            &metrics_catalog,
            &world_ctx,
            seed,
        ));
    }
    habitat_communities.sort_by(|a, b| a.community_id.cmp(&b.community_id));

    let mut geological_outcrops: Vec<HabitatInstance> = Vec::new();
    for rf in &canonical_spec.rock_formations {
        geological_outcrops.extend(place_geological_outcrops(
            rf,
            &metrics_catalog,
            &world_ctx,
            seed,
        ));
    }
    geological_outcrops.sort_by(|a, b| a.instance_id.cmp(&b.instance_id));

    let road_boulder_intrusions = count_road_boulder_intrusions(
        &habitat_communities,
        &geological_outcrops,
        &merged_street_frontages,
        &climbing_streets,
        &metrics_catalog,
    );

    // 7. Reconcile v0.6 Horizon exclusions dynamically (zero duplicated legacy slab clashes).
    let (horizon_exclusions, superseded_legacy_terraces, duplicate_legacy_terrace_clashes) =
        build_composition_horizon_exclusions(
            &canonical_spec,
            &blocks_plan,
            &arcade_runs,
            &citadel,
            &waterfront,
        );

    // 8. Assemble summary & deterministic FIPS 180-4 SHA-256 digest.
    let habitat_instance_count: usize = habitat_communities
        .iter()
        .map(|c| c.instances.len())
        .sum();

    let mut result = CapitalCompositionResult {
        schema_version: canonical_spec.schema_version,
        generator_version: V06_GENERATOR_VERSION,
        region_id: canonical_spec.region_id.clone(),
        seed,
        rock_formations,
        outcrop_bindings,
        climbing_streets,
        waterfront,
        urban_blocks,
        roof_sea_buildings,
        corridor_arcade_runs,
        arcade_runs,
        citadel,
        habitat_communities,
        geological_outcrops,
        habitat_exclusions,
        horizon_exclusions,
        superseded_legacy_terraces,
        summary: CapitalCompositionSummary {
            region_id: canonical_spec.region_id.clone(),
            generator_version: V06_GENERATOR_VERSION,
            seed,
            urban_block_count: 0,
            roof_sea_building_count: 0,
            core_street_frontage_coverage_01: 0.0,
            stacked_roof_depth_tiers: 0,
            climbing_street_node_count: 0,
            climbing_street_edge_count: 0,
            harbor_to_acropolis_pedestrian_ok: false,
            harbor_to_acropolis_cart_ok: false,
            waterfront_quay_count: 0,
            waterfront_pier_count: 0,
            waterfront_bridge_count: 0,
            hydraulic_ports_preserved: false,
            corridor_arcade_run_count: 0,
            citadel_arcade_plinth_count: 0,
            total_arcade_run_count: 0,
            max_arcade_blank_run_m,
            citadel_structure_count: 0,
            citadel_visible_tier_count: 0,
            citadel_h3_vertical_frame_fraction: 0.0,
            citadel_crown_peak_y_m: 0.0,
            citadel_l17_visibility_01: 0.0,
            citadel_l18_crown_visibility_01: 0.0,
            citadel_l20_crown_visibility_01: 0.0,
            rock_formation_count: 0,
            outcrop_binding_count: 0,
            habitat_community_count: 0,
            habitat_instance_count,
            geological_outcrop_instance_count: 0,
            habitat_exclusion_count: 0,
            horizon_exclusion_count: 0,
            superseded_legacy_terrace_count: 0,
            duplicate_legacy_terrace_clashes,
            road_boulder_intrusions,
            digest_hex: String::new(),
        },
        digest: [0u8; 32],
        digest_hex: String::new(),
    };

    result.summary.urban_block_count = result.urban_blocks.blocks.len();
    result.summary.roof_sea_building_count = result.roof_sea_buildings.len();
    result.summary.core_street_frontage_coverage_01 =
        result.urban_blocks.metrics.core_street_frontage_coverage_01;
    result.summary.stacked_roof_depth_tiers = result.urban_blocks.metrics.stacked_roof_depth_tiers;
    result.summary.climbing_street_node_count = result.climbing_streets.nodes.len();
    result.summary.climbing_street_edge_count = result.climbing_streets.edges.len();
    result.summary.harbor_to_acropolis_pedestrian_ok =
        result.waterfront.harbor_to_acropolis_pedestrian_ok;
    result.summary.harbor_to_acropolis_cart_ok = result.waterfront.harbor_to_acropolis_cart_ok;
    result.summary.waterfront_quay_count = result.waterfront.quays.len();
    result.summary.waterfront_pier_count = result.waterfront.stone_piers.len();
    result.summary.waterfront_bridge_count = result.waterfront.bridges.len();
    result.summary.hydraulic_ports_preserved =
        result.waterfront.hydraulic_report.all_ports_preserved;
    result.summary.corridor_arcade_run_count = result.corridor_arcade_runs.len();
    result.summary.citadel_arcade_plinth_count = result.citadel.arcade_plinth_runs.len();
    result.summary.total_arcade_run_count = result.arcade_runs.len();
    result.summary.citadel_structure_count = result.citadel.structures.len();
    result.summary.citadel_visible_tier_count = result.citadel.frustum_audit.visible_tier_count;
    result.summary.citadel_h3_vertical_frame_fraction =
        result.citadel.frustum_audit.vertical_frame_fraction;
    result.summary.citadel_crown_peak_y_m = result.citadel.frustum_audit.crown_peak_y_m;
    result.summary.citadel_l17_visibility_01 = result.citadel.frustum_audit.l17_visibility_01;
    result.summary.citadel_l18_crown_visibility_01 =
        result.citadel.frustum_audit.l18_crown_visibility_01;
    result.summary.citadel_l20_crown_visibility_01 =
        result.citadel.frustum_audit.l20_crown_visibility_01;
    result.summary.rock_formation_count = result.rock_formations.len();
    result.summary.outcrop_binding_count = result.outcrop_bindings.len();
    result.summary.habitat_community_count = result.habitat_communities.len();
    result.summary.geological_outcrop_instance_count = result.geological_outcrops.len();
    result.summary.habitat_exclusion_count = result.habitat_exclusions.len();
    result.summary.horizon_exclusion_count = result.horizon_exclusions.len();
    result.summary.superseded_legacy_terrace_count = result.superseded_legacy_terraces.len();

    let digest = compute_capital_composition_digest(&canonical_spec, &result);
    let digest_hex = digest_to_hex(&digest);
    result.digest = digest;
    result.digest_hex = digest_hex.clone();
    result.summary.digest_hex = digest_hex;

    Ok(result)
}

fn solve_composition_waterfront_stage<F: MacroField + Sync>(
    spec: &CompositionSpec,
    explicit_plan: Option<&CapitalWaterfrontPlanV06>,
    field: &F,
) -> Result<(StreetGraph, SolvedWaterfront, Option<super::types::RoadGraphPlan>), ReliefError> {
    if let Some(wf_plan) = explicit_plan {
        let (streets, wf) = solve_capital_waterfront_parallel(spec, wf_plan, field)?;
        return Ok((streets, wf, Some(wf_plan.climbing_corridor.road_graph.clone())));
    }
    let embedded = embedded_waterfront_plan_v06();
    if embedded.validate_against_composition(spec).is_ok() {
        let (streets, wf) = solve_capital_waterfront_parallel(spec, embedded, field)?;
        return Ok((streets, wf, Some(embedded.climbing_corridor.road_graph.clone())));
    }
    let streets = solve_streets_from_composition_parallel(spec, None, field)?;
    let wf_spec = spec.waterfronts.first().ok_or_else(|| {
        ReliefError::InvalidSitePlan {
            reason: "CompositionSpec.waterfronts cannot be empty".to_string(),
        }
    })?;
    let mut shoreline = ShorelineSpec::from_waterfront_domain(wf_spec);
    shoreline.protected_volumes = spec.protected_volumes.clone();
    let wf = solve_waterfront(wf_spec, &shoreline, &streets)?;
    Ok((streets, wf, None))
}

fn resolve_urban_blocks_plan(
    spec: &CompositionSpec,
    seed: u64,
    explicit_plan: Option<&UrbanBlocksPlan>,
) -> UrbanBlocksPlan {
    if let Some(plan) = explicit_plan {
        let mut p = plan.clone();
        p.world_seed = seed;
        return p;
    }
    if spec.region_id == "capital_h3_acropolis_corridor_v06" {
        let embedded = embedded_blocks_plan_v06();
        let all_assets_known = embedded.urban_blocks.iter().all(|b| {
            b.allowed_asset_ids
                .iter()
                .all(|aid| spec.envelope_for(aid).is_some())
                && b.anchor_envelopes
                    .iter()
                    .all(|anc| spec.envelope_for(&anc.entry_id).is_some())
        });
        if all_assets_known {
            let mut p = embedded.clone();
            p.world_seed = seed;
            return p;
        }
    }
    UrbanBlocksPlan::from_composition_spec(spec, seed)
}

fn build_external_building_occluders(
    buildings: &[SolvedBuildingEnvelope],
) -> Vec<ExternalOccluderAabb> {
    let mut out = Vec::with_capacity(buildings.len());
    for b in buildings {
        let Some(aabb_xz) = polygon_aabb_xz(&b.envelope.footprint_xz) else {
            continue;
        };
        out.push(ExternalOccluderAabb {
            min_xyz: [aabb_xz[0], b.envelope.floor_y_m, aabb_xz[1]],
            max_xyz: [aabb_xz[2], b.envelope.ridge_y_m, aabb_xz[3]],
        });
    }
    out
}

fn collect_habitat_exclusions(
    spec: &CompositionSpec,
    blocks_plan: &UrbanBlocksPlan,
    urban_blocks: &UrbanBlocksSolution,
    citadel: &SolvedCitadelCluster,
    waterfront: &SolvedWaterfront,
) -> Vec<HabitatExclusionRegion> {
    let mut regions = Vec::new();
    for blk in &blocks_plan.urban_blocks {
        if let Some(b) = polygon_aabb_xz(&blk.polygon_xz) {
            regions.push(HabitatExclusionRegion {
                id: format!("excl_blk_{}", blk.id),
                source_kind: "urban_block".to_string(),
                bounds_xz: b,
            });
        }
    }
    for bld in &urban_blocks.buildings {
        if let Some(b) = polygon_aabb_xz(&bld.envelope.footprint_xz) {
            regions.push(HabitatExclusionRegion {
                id: format!("excl_bld_{}", bld.envelope.placement_id),
                source_kind: "roof_sea_building".to_string(),
                bounds_xz: b,
            });
        }
    }
    for cs in &citadel.structures {
        regions.push(HabitatExclusionRegion {
            id: format!("excl_cit_{}", cs.id),
            source_kind: "citadel_structure".to_string(),
            bounds_xz: [
                cs.aabb_min_xyz[0],
                cs.aabb_min_xyz[2],
                cs.aabb_max_xyz[0],
                cs.aabb_max_xyz[2],
            ],
        });
    }
    for q in &waterfront.quays {
        if let Some(b) = polygon_aabb_xz(&q.polygon_xz) {
            regions.push(HabitatExclusionRegion {
                id: format!("excl_quay_{}", q.id),
                source_kind: "waterfront_quay".to_string(),
                bounds_xz: b,
            });
        }
    }
    for (idx, pv) in spec.protected_volumes.iter().enumerate() {
        let Some(b) = protected_volume_bounds_xz(pv) else {
            continue;
        };
        let pad = pv.clearance_m.max(0.0);
        regions.push(HabitatExclusionRegion {
            id: format!("excl_pv_{}_{idx}", pv.id),
            source_kind: "protected_volume".to_string(),
            bounds_xz: [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad],
        });
    }
    regions.sort_by(|a, b| a.id.cmp(&b.id));
    regions
}

fn protected_volume_bounds_xz(pv: &ProtectedVolume) -> Option<[f64; 4]> {
    match &pv.geometry {
        ProtectedGeometry::BoxBounds(b) => Some(*b),
        ProtectedGeometry::Polygon(pts) => polygon_aabb_xz(pts),
        ProtectedGeometry::Tagged(t) => match t {
            TaggedProtectedGeometry::Aabb { bounds_xz } => Some(*bounds_xz),
            TaggedProtectedGeometry::Polygon { polygon_xz } => polygon_aabb_xz(polygon_xz),
            TaggedProtectedGeometry::Cylinder {
                center_xz,
                radius_m,
            } => Some([
                center_xz[0] - radius_m,
                center_xz[1] - radius_m,
                center_xz[0] + radius_m,
                center_xz[1] + radius_m,
            ]),
            TaggedProtectedGeometry::Capsule {
                from_xz,
                to_xz,
                radius_m,
            } => Some([
                from_xz[0].min(to_xz[0]) - radius_m,
                from_xz[1].min(to_xz[1]) - radius_m,
                from_xz[0].max(to_xz[0]) + radius_m,
                from_xz[1].max(to_xz[1]) + radius_m,
            ]),
        },
    }
}

fn count_road_boulder_intrusions<'a>(
    communities: impl IntoIterator<Item = &'a HabitatCommunityResult>,
    outcrops: &[HabitatInstance],
    street_frontages: &[super::composition_spec::StreetFrontageSpec],
    climbing_streets: &StreetGraph,
    metrics: &HabitatAssetMetricsCatalog,
) -> usize {
    let mut intrusions = 0usize;
    let all_boulders = communities
        .into_iter()
        .flat_map(|c| c.instances.iter())
        .filter(|i| i.layer == HabitatLayer::Boulder)
        .chain(outcrops.iter());

    for inst in all_boulders {
        let bx = inst.position_q[0].to_meters();
        let bz = inst.position_q[2].to_meters();
        let clear_r = metrics.real_clearance_radius_m(&inst.entry_id, inst.scale);
        let mut hit = false;

        for st in street_frontages {
            let half_w = 0.5 * st.width_m;
            for seg in st.polyline_xz.windows(2) {
                if point_to_segment_distance_2d([bx, bz], seg[0], seg[1]) + 1e-4 < half_w + clear_r {
                    hit = true;
                    break;
                }
            }
            if hit {
                break;
            }
        }
        if !hit {
            for edge in &climbing_streets.edges {
                let half_w = 0.5 * edge.width_q.to_meters();
                for seg in edge.waypoints_q.windows(2) {
                    let a = [seg[0][0].to_meters(), seg[0][2].to_meters()];
                    let b = [seg[1][0].to_meters(), seg[1][2].to_meters()];
                    if point_to_segment_distance_2d([bx, bz], a, b) + 1e-4 < half_w + clear_r {
                        hit = true;
                        break;
                    }
                }
                if hit {
                    break;
                }
            }
        }
        if hit {
            intrusions += 1;
        }
    }
    intrusions
}

fn build_composition_horizon_exclusions(
    spec: &CompositionSpec,
    blocks_plan: &UrbanBlocksPlan,
    arcade_runs: &[SolvedArcadeRun],
    citadel: &SolvedCitadelCluster,
    waterfront: &SolvedWaterfront,
) -> (Vec<HorizonExclusionZone>, Vec<String>, usize) {
    // 1. Dynamically load site-plan terraces, cleanly removing or trimming every terrace superseded
    //    by `spec.legacy_terrace_cuts` (ZERO hardcoded duplicate terrace coordinates!).
    let (uncut_site_terraces, superseded) =
        resolve_uncut_site_plan_terraces(&spec.legacy_terrace_cuts, true);

    // Audit zero duplicate legacy terrace clashes: no uncut site-plan terrace may share an ID
    // with `superseded` or overlap any authored `spec.legacy_terrace_cuts` AABB by >= 100 m^2.
    let superseded_set: BTreeSet<&str> = superseded.iter().map(String::as_str).collect();
    let cut_aabbs: Vec<[f64; 4]> = spec
        .legacy_terrace_cuts
        .iter()
        .filter_map(|c| polygon_aabb_xz(&c.polygon_xz))
        .collect();
    let mut clashes = 0usize;
    for tz in &uncut_site_terraces {
        if superseded_set.contains(tz.id.as_str()) {
            clashes += 1;
            continue;
        }
        if cut_aabbs
            .iter()
            .any(|cut| aabb_intersection_area_xz(tz.bounds_xz, *cut) >= 100.0)
        {
            clashes += 1;
        }
    }

    let mut zones = uncut_site_terraces;

    // 2. Active v0.6 Urban Blocks.
    for blk in &blocks_plan.urban_blocks {
        if let Some(b) = polygon_aabb_xz(&blk.polygon_xz) {
            zones.push(HorizonExclusionZone {
                id: format!("v06_blk_{}", blk.id),
                bounds_xz: b,
                top_y_m: Some(blk.elevation_band_m[1]),
                owner: "v06_urban_block".to_string(),
            });
        }
    }

    // 3. Active v0.6 Monumental Vaulted Arcade Runs.
    for run in arcade_runs {
        let mut min_x = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for pt in &run.polyline_xz_q {
            let x = pt[0].to_meters();
            let z = pt[1].to_meters();
            min_x = min_x.min(x);
            max_x = max_x.max(x);
            min_z = min_z.min(z);
            max_z = max_z.max(z);
        }
        if min_x.is_finite() && min_z.is_finite() {
            let pad = 0.5 * run.wall_thickness_q.to_meters().max(3.0);
            zones.push(HorizonExclusionZone {
                id: format!("v06_arcade_{}", run.id),
                bounds_xz: [min_x - pad, min_z - pad, max_x + pad, max_z + pad],
                top_y_m: Some(run.top_elevation_q.to_meters()),
                owner: "v06_arcade_wall".to_string(),
            });
        }
    }

    // 4. Active v0.6 Citadel Cluster Footprint.
    zones.push(HorizonExclusionZone {
        id: format!("v06_citadel_{}", citadel.cluster_id),
        bounds_xz: citadel.bounds_xz,
        top_y_m: Some(152.0),
        owner: "v06_citadel_crown".to_string(),
    });

    // 5. Active v0.6 Waterfront Quays.
    for q in &waterfront.quays {
        if let Some(b) = polygon_aabb_xz(&q.polygon_xz) {
            zones.push(HorizonExclusionZone {
                id: format!("v06_quay_{}", q.id),
                bounds_xz: b,
                top_y_m: Some(q.deck_y_m),
                owner: "v06_waterfront_quay".to_string(),
            });
        }
    }

    zones.sort_by(|a, b| a.id.cmp(&b.id));
    (zones, superseded, clashes)
}

fn compute_capital_composition_digest(
    spec: &CompositionSpec,
    res: &CapitalCompositionResult,
) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(b"SEED_CAPITAL_COMPOSITION_V6\0");
    h.update(&res.seed.to_le_bytes());
    h.update(&spec.canonical_digest());
    h.update(&res.rock_formations.canonical_digest());
    h.update(&street_graph_digest(&res.climbing_streets));
    h.update(&res.waterfront.canonical_digest());
    h.update(&res.urban_blocks.digest);
    h.update(&arcade_runs_digest(&res.arcade_runs));
    h.update(&res.citadel.digest);

    h.update(&(res.habitat_communities.len() as u32).to_le_bytes());
    for hc in &res.habitat_communities {
        h.update(hc.community_id.as_bytes());
        h.update(&(hc.instances.len() as u32).to_le_bytes());
        for inst in &hc.instances {
            h.update(&inst.instance_id.to_le_bytes());
            h.update(&inst.position_q[0].0.to_le_bytes());
            h.update(&inst.position_q[1].0.to_le_bytes());
            h.update(&inst.position_q[2].0.to_le_bytes());
        }
    }
    h.update(&(res.geological_outcrops.len() as u32).to_le_bytes());
    for out in &res.geological_outcrops {
        h.update(&out.instance_id.to_le_bytes());
        h.update(&out.position_q[0].0.to_le_bytes());
        h.update(&out.position_q[2].0.to_le_bytes());
    }
    h.update(&(res.horizon_exclusions.len() as u32).to_le_bytes());
    for ez in &res.horizon_exclusions {
        h.update(ez.id.as_bytes());
        for v in ez.bounds_xz {
            h.update(&((v * 1000.0).round() as i64).to_le_bytes());
        }
    }
    h.finalize()
}

/// Smooth natural-terrain [`SurfaceQuery`] backed by [`CapitalCorridorMacroField`] for standalone
/// v0.6 [`solve_capital_composition`] ecological grounding.
struct CompositionMacroSurfaceQuery<'a> {
    macro_field: CapitalCorridorMacroField,
    protected_volumes: &'a [ProtectedVolume],
}

impl CompositionMacroSurfaceQuery<'_> {
    fn hit_at(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        let s = self.macro_field.sample_macro(x, z);
        if !s.elevation.is_finite() {
            return None;
        }
        let y_q = meters_to_q(s.elevation).ok()?;
        let eps = 1.0;
        let gx = (self.macro_field.sample_macro(x + eps, z).elevation
            - self.macro_field.sample_macro(x - eps, z).elevation)
            / (2.0 * eps);
        let gz = (self.macro_field.sample_macro(x, z + eps).elevation
            - self.macro_field.sample_macro(x, z - eps).elevation)
            / (2.0 * eps);
        let len = (gx * gx + 1.0 + gz * gz).sqrt().max(1e-6);
        let material = if s.cliff_mask >= 0.45 {
            s.lithology.default_material()
        } else if s.elevation <= 2.5 {
            ReliefMaterialId::SAND
        } else {
            ReliefMaterialId::FOREST_DUFF
        };
        Some(SurfaceHit {
            y_q,
            span_index: 0,
            material,
            owner_id: 1,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
            clearance_above_q: Q::MAX,
            normal_approx: [(-gx / len) as f32, (1.0 / len) as f32, (-gz / len) as f32],
        })
    }
}

impl SurfaceQuery for CompositionMacroSurfaceQuery<'_> {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        if !x.is_finite()
            || !y.is_finite()
            || !z.is_finite()
            || max_drop_m < 0.0
            || required_clearance_m < 0.0
        {
            return None;
        }
        let hit = self.hit_at(x, z)?;
        let drop = y - hit.y_m();
        if drop < -1e-4 || drop > max_drop_m + 1e-4 {
            return None;
        }
        Some(hit)
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        if !x.is_finite() || !z.is_finite() {
            return None;
        }
        self.hit_at(x, z)
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        let Some(hit) = self.hit_at(x, z) else {
            return Vec::new();
        };
        match SolidSpan::new(
            Q(hit.y_q.0.saturating_sub(20_000)),
            hit.y_q,
            hit.material,
            hit.owner_id,
            hit.flags,
        ) {
            Ok(span) => vec![span],
            Err(_) => Vec::new(),
        }
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        self.protected_volumes
            .iter()
            .any(|pv| pv.contains_point(x, y, z))
    }
}

// ===========================================================================
// Master v0.7.0 World Pipeline Assembly (`WP-070-S`)
// ===========================================================================

/// Generator version stamped on v0.7.0 unified world site solutions.
pub const V07_SITE_GENERATOR_VERSION: u32 = 7;

/// Domain-separation tag for canonical SHA-256 digests of [`SiteSolutionV7`].
pub const V07_SITE_PIPELINE_DOMAIN_TAG: &[u8] = b"SEED_SITE_SOLUTION_V07";

/// Schema version for versioned terrain-revision migration deltas.
pub const V07_TERRAIN_DELTA_SCHEMA_VERSION: u32 = 1;

/// Deterministic 48-bit positive mask so every revision ID fits cleanly in both signed 64-bit
/// Godot `int` and IEEE-754 `f64` JSON round-trips with zero precision loss.
const V07_REVISION_MASK_48: u64 = 0x0000_FFFF_FFFF_FFFF;

/// Policy controlling previous-version (`v0.5`/`v0.6`) save terrain revisions on load.
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
#[serde(rename_all = "snake_case")]
pub enum TerrainMigrationPolicy {
    /// Default safe policy: preserve loaded `v0.5`/`v0.6` saved terrain revisions verbatim;
    /// NEVER silently overwrite or regenerate user worlds without explicit opt-in.
    #[default]
    PreserveLegacyRevision,
    /// Explicitly requested upgrade from a legacy `v0.5`/`v0.6` terrain revision to `v0.7`,
    /// emitting versioned elevation/material deltas and safe player/NPC landing relocations.
    ExplicitMigrateToV7,
    /// Fail closed with [`SiteError::RevisionMismatch`] if the saved terrain revision differs
    /// from the live `v0.7` revision.
    RequireExactRevision,
}

/// Persisted player, NPC, or quest entity anchor checked during terrain-revision migration so
/// no character falls into void or becomes embedded inside raised ground.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavedEntityAnchor {
    pub entity_id: String,
    pub role: String,
    #[serde(rename = "positionXYZ")]
    pub position_xyz: [f64; 3],
    #[serde(default = "default_entity_clearance_m")]
    pub required_clearance_m: f64,
    #[serde(default = "default_relocation_radius_m")]
    pub max_relocation_radius_m: f64,
}

fn default_entity_clearance_m() -> f64 {
    2.0
}

fn default_relocation_radius_m() -> f64 {
    24.0
}

impl SavedEntityAnchor {
    pub fn validate(&self) -> Result<(), SiteError> {
        if self.entity_id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "saved_entity_anchor.entity_id".to_string(),
                reason: "entity_id cannot be empty".to_string(),
            });
        }
        for (i, &c) in self.position_xyz.iter().enumerate() {
            if !c.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: format!("saved_entity_anchor.{}.position_xyz[{i}]", self.entity_id),
                });
            }
        }
        if !self.required_clearance_m.is_finite() || self.required_clearance_m < 0.0 {
            return Err(SiteError::OutOfBounds {
                field: format!("saved_entity_anchor.{}.required_clearance_m", self.entity_id),
                reason: "required_clearance_m must be finite and >= 0".to_string(),
            });
        }
        if !self.max_relocation_radius_m.is_finite() || self.max_relocation_radius_m < 0.0 {
            return Err(SiteError::OutOfBounds {
                field: format!(
                    "saved_entity_anchor.{}.max_relocation_radius_m",
                    self.entity_id
                ),
                reason: "max_relocation_radius_m must be finite and >= 0".to_string(),
            });
        }
        Ok(())
    }
}

/// Persisted world terrain revision metadata loaded from a `v0.5`, `v0.6`, or `v0.7` save slot.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavedWorldTerrainState {
    pub saved_generator_version: u32,
    pub saved_terrain_revision: TerrainRevision,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub saved_site_revision: Option<SiteRevision>,
    #[serde(default)]
    pub preserved_edits: Vec<TerrainEditOp>,
    #[serde(default)]
    pub entity_anchors: Vec<SavedEntityAnchor>,
}

impl SavedWorldTerrainState {
    pub fn validate(&self) -> Result<(), SiteError> {
        if self.saved_generator_version == 0 {
            return Err(SiteError::OutOfBounds {
                field: "saved_world.saved_generator_version".to_string(),
                reason: "saved_generator_version must be >= 1".to_string(),
            });
        }
        if let Some(sr) = self.saved_site_revision {
            sr.validate()?;
        }
        for edit in &self.preserved_edits {
            validate_edit_op(edit)?;
        }
        for anchor in &self.entity_anchors {
            anchor.validate()?;
        }
        Ok(())
    }
}

/// Versioned terrain delta record emitted whenever a world explicitly migrates across terrain
/// revisions (`v0.5`/`v0.6` -> `v0.7`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TerrainRevisionDelta {
    pub delta_id: String,
    pub tile_x: i32,
    pub tile_z: i32,
    pub sample_xz: PointQ,
    pub from_y_q: Q,
    pub to_y_q: Q,
    pub delta_y_q: Q,
    pub from_material: SurfaceClass,
    pub to_material: SurfaceClass,
    pub reason: String,
}

/// Safe grounded landing relocation computed for a saved player or NPC anchor when terrain
/// revision changes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SafeLandingRelocation {
    pub entity_id: String,
    pub role: String,
    #[serde(rename = "originalXYZ")]
    pub original_xyz: [f64; 3],
    #[serde(rename = "safeLandingXYZ")]
    pub safe_landing_xyz: [f64; 3],
    pub vertical_shift_m: f64,
    pub horizontal_shift_m: f64,
    pub relocated: bool,
    pub bearing_source: BearingSourceKind,
    pub clearance_above_m: f64,
    pub reason: String,
}

/// Deterministic save-compatibility & terrain-revision migration report carried inside
/// [`SiteSolutionV7`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TerrainMigrationReport {
    pub policy: TerrainMigrationPolicy,
    pub source_generator_version: u32,
    pub target_generator_version: u32,
    pub source_terrain_revision: u64,
    pub active_terrain_revision: u64,
    pub preserved_legacy_terrain: bool,
    pub migrated: bool,
    pub migration_available: bool,
    pub preserved_edit_count: usize,
    pub delta_version: u32,
    pub deltas: Vec<TerrainRevisionDelta>,
    pub relocations: Vec<SafeLandingRelocation>,
    pub digest_hex: String,
}

/// Explicit rejection record for a building envelope that could not pass structural bearing
/// limits (never silently clamped or masked as zero gap).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BuildingSeatRejection {
    pub placement_id: String,
    pub block_id: String,
    pub error_code: String,
    pub reason: String,
}

/// Geological horizon ridge anchor sampled via `WP-070-Q` [`sample_ridge_system`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SiteRidgeAnchor {
    pub id: String,
    pub x_m: f64,
    pub z_m: f64,
    pub sample: RidgeSample,
}

/// Canonical `WP-070-H` visual surface channel probe verified during site assembly.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SiteSurfaceChannelProbe {
    pub id: String,
    pub point_xz: PointQ,
    pub surface_class: SurfaceClass,
    pub ground_cover: GroundCover,
    pub packed: PackedSurfaceChannels,
    pub weight_sum_error: f32,
}

/// Single `WP-070-O` refinement priority diagnostic evaluated during site assembly.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SiteRefinementProbe {
    pub id: String,
    pub cell: SurfaceCell,
    pub priority: RefinementPriority,
}

/// Aggregated `WP-070-O` refinement priority profile bound to [`SiteSolutionV7`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SiteRefinementProfile {
    pub view: RefinementView,
    pub probes: Vec<SiteRefinementProbe>,
    pub eligible_count: usize,
    pub flat_paving_eligible_count: usize,
    pub max_priority_score: f32,
    pub finest_target_cell_size_m: f32,
}

/// Options governing [`ReliefWorldPipeline::solve_site_v7`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SiteOptions {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub seed_override: Option<u64>,
    #[serde(default)]
    pub composition_epoch: u64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub expected_site_revision: Option<SiteRevision>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub expected_terrain_revision: Option<u64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub expected_composition_revision: Option<u64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub saved_world: Option<SavedWorldTerrainState>,
    #[serde(default)]
    pub migration_policy: TerrainMigrationPolicy,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub grading_sample_step_q: Option<Q>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub grading_bounds: Option<BoundsXZ>,
    #[serde(default)]
    pub view_constraints: Vec<ViewConstraint>,
    #[serde(default = "default_true")]
    pub expand_h3_neighborhood: bool,
    #[serde(default)]
    pub bearing_limits: BearingLimits,
    #[serde(default)]
    pub shared_wall_policy: SharedWallMergePolicy,
    #[serde(default)]
    pub strict_all_building_seats: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub max_building_seats: Option<usize>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub refinement_view: Option<RefinementView>,
    #[serde(default)]
    pub refinement_budget: RefinementBudget,
    #[serde(default)]
    pub ridge_anchor_coords_xz: Vec<(String, [f64; 2])>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub sluice_open_fraction_override: Option<f32>,
}

impl Default for SiteOptions {
    fn default() -> Self {
        Self {
            seed_override: None,
            composition_epoch: 0,
            expected_site_revision: None,
            expected_terrain_revision: None,
            expected_composition_revision: None,
            saved_world: None,
            migration_policy: TerrainMigrationPolicy::PreserveLegacyRevision,
            grading_sample_step_q: None,
            grading_bounds: None,
            view_constraints: Vec::new(),
            expand_h3_neighborhood: true,
            bearing_limits: BearingLimits::default(),
            shared_wall_policy: SharedWallMergePolicy::default(),
            strict_all_building_seats: false,
            max_building_seats: None,
            refinement_view: None,
            refinement_budget: RefinementBudget::v07_focus_hero(48_000, 250_000),
            ridge_anchor_coords_xz: Vec::new(),
            sluice_open_fraction_override: None,
        }
    }
}

impl SiteOptions {
    pub fn validate(&self) -> Result<(), SiteError> {
        if let Some(exp) = self.expected_site_revision {
            exp.validate()?;
        }
        if let Some(ref sw) = self.saved_world {
            sw.validate()?;
        }
        if let Some(step) = self.grading_sample_step_q {
            if step.0 <= 0 {
                return Err(SiteError::OutOfBounds {
                    field: "site_options.grading_sample_step_q".to_string(),
                    reason: format!("grading_sample_step_q {} must be > 0", step.0),
                });
            }
        }
        if let Some(bounds) = self.grading_bounds {
            bounds.validate()?;
        }
        for cam in &self.view_constraints {
            cam.validate()?;
        }
        self.bearing_limits.validate()?;
        if let Some(sluice) = self.sluice_open_fraction_override {
            if !sluice.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: "site_options.sluice_open_fraction_override".to_string(),
                });
            }
            if !(0.0..=1.0).contains(&sluice) {
                return Err(SiteError::OutOfBounds {
                    field: "site_options.sluice_open_fraction_override".to_string(),
                    reason: format!("sluice_open_fraction_override {sluice} must be in [0.0, 1.0]"),
                });
            }
        }
        for (idx, (id, pt)) in self.ridge_anchor_coords_xz.iter().enumerate() {
            if id.trim().is_empty() {
                return Err(SiteError::OutOfBounds {
                    field: format!("site_options.ridge_anchor_coords_xz[{idx}].id"),
                    reason: "ridge anchor id cannot be empty".to_string(),
                });
            }
            if !pt[0].is_finite() || !pt[1].is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: format!("site_options.ridge_anchor_coords_xz[{idx}]"),
                });
            }
        }
        Ok(())
    }
}

/// Quantitative cross-subsystem summary for [`SiteSolutionV7`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SiteSolutionSummaryV7 {
    pub region_id: String,
    pub generator_version: u32,
    pub revision: SiteRevision,
    pub combined_revision: u64,
    pub grading_node_count: usize,
    pub grading_road_count: usize,
    pub grading_parcel_count: usize,
    pub grading_protected_yield_count: usize,
    pub urban_block_count: usize,
    pub roof_sea_building_count: usize,
    pub solved_foundation_count: usize,
    pub rejected_building_seat_count: usize,
    pub shared_wall_merge_count: usize,
    pub merged_terrace_group_count: usize,
    pub bearing_graph_link_count: usize,
    pub bearing_graph_all_authoritative: bool,
    pub max_foundation_air_gap_m: f64,
    pub h3_visibility_all_gates_passed: bool,
    pub h3_roof_area_pct: f64,
    pub h3_building_and_citadel_pct: f64,
    pub h3_citadel_screen_height_pct: f64,
    pub h3_visible_roof_depth_layers: usize,
    pub h3_neighborhood_pass_rate_01: f64,
    pub citadel_structure_count: usize,
    pub citadel_support_link_count: usize,
    pub citadel_missing_arcade_plinth_count: usize,
    pub citadel_resolved_vault_bay_count: usize,
    pub arcade_run_count: usize,
    pub water_wet_cell_count: usize,
    pub water_dry_leak_cell_count: usize,
    pub water_contour_segment_count: usize,
    pub water_all_structures_grounded: bool,
    pub habitat_community_v07_count: usize,
    #[serde(default)]
    pub road_boulder_intrusions: usize,
    pub canopy_patch_count: usize,
    pub geological_outcrop_count: usize,
    pub ridge_anchor_count: usize,
    pub ridge_distinct_depth_bands: usize,
    pub surface_channel_probe_count: usize,
    pub max_surface_weight_sum_error: f32,
    pub refinement_eligible_probe_count: usize,
    pub preserved_legacy_terrain: bool,
    pub terrain_migrated: bool,
    pub migration_delta_count: usize,
    pub migration_relocation_count: usize,
    pub digest_hex: String,
}

/// Complete unified v0.7.0 world site solution produced by [`ReliefWorldPipeline::solve_site_v7`].
///
/// Binds every Wave 0..3 subsystem (`site_grading`, `foundation`/`bearing_graph`,
/// `urban_blocks`/`urban_visibility`, `citadel`/`arcade`, `habitat_community`, `refined_surface`,
/// `surface::encode_surface`, `orography::sample_ridge_system`, `waterfront::WaterDomain`, and
/// save-compatibility migration) under ONE single immutable [`SiteRevision`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SiteSolutionV7 {
    pub schema_version: u16,
    pub generator_version: u32,
    pub region_id: String,
    pub revision: SiteRevision,
    pub grading_plan: GradingPlan,
    pub climbing_streets: StreetGraph,
    pub waterfront_v06: SolvedWaterfront,
    pub water_domain: WaterDomain,
    pub urban_blocks: UrbanBlocksSolution,
    pub visibility_report: UrbanVisibilityReport,
    pub building_seats: Vec<BuildingSeat>,
    pub foundation_plans: Vec<FoundationPlan>,
    pub rejected_building_seats: Vec<BuildingSeatRejection>,
    #[serde(default)]
    pub entrance_approaches: Vec<EntranceApproach>,
    pub shared_wall_merges: SharedWallMergeResult,
    pub bearing_graph: BearingGraph,
    pub bearing_graph_report: BearingGraphReport,
    pub corridor_arcade_runs: Vec<SolvedArcadeRun>,
    pub arcade_runs: Vec<SolvedArcadeRun>,
    pub citadel: SolvedCitadelCluster,
    pub citadel_structures: Vec<CitadelStructure>,
    pub citadel_support_links: Vec<SupportLink>,
    pub citadel_support_report: SupportReport,
    pub arcade_plinth_report: ArcadePlinthResolutionReport,
    pub rock_formations: RockFormationField,
    pub rock_formation_specs: Vec<super::composition_spec::RockFormationSpec>,
    pub outcrop_bindings: Vec<OutcropBindingSite>,
    pub habitat_communities_v07: Vec<CommunityV07Result>,
    pub canopy_patches: Vec<CanopyPatch>,
    pub habitat_exclusion_mask: HabitatExclusionMask,
    pub habitat_exclusions: Vec<HabitatExclusionRegion>,
    pub geological_outcrops: Vec<HabitatInstance>,
    pub ridge_anchors: Vec<SiteRidgeAnchor>,
    pub surface_channel_probes: Vec<SiteSurfaceChannelProbe>,
    pub refinement_profile: SiteRefinementProfile,
    pub horizon_exclusions: Vec<HorizonExclusionZone>,
    pub superseded_legacy_terraces: Vec<String>,
    pub migration_report: TerrainMigrationReport,
    pub summary: SiteSolutionSummaryV7,
    pub digest: [u8; 32],
    pub digest_hex: String,
}

impl SiteSolutionV7 {
    /// Combined non-zero 64-bit revision stamp shared across every [`SiteSample`], [`BearingHit`],
    /// [`GradingPlan`], and [`WaterDomain`] in this solution.
    #[inline]
    pub fn combined_revision_u64(&self) -> u64 {
        self.revision.combined_revision_u64()
    }

    /// Verify that all internal subsystems carry this solution's exact single [`SiteRevision`].
    pub fn validate_revision_consistency(&self) -> Result<(), SiteError> {
        self.revision.validate()?;
        self.grading_plan.revision.require_match(&self.revision)?;
        let expected_combined = self.revision.combined_revision_u64();
        if self.water_domain.site_revision != expected_combined {
            return Err(SiteError::RevisionMismatch {
                expected: self.revision,
                actual: SiteRevision {
                    seed: self.revision.seed,
                    terrain_revision: self.water_domain.site_revision,
                    composition_revision: self.revision.composition_revision,
                    schema_version: self.revision.schema_version,
                },
            });
        }
        if self.migration_report.active_terrain_revision != self.revision.terrain_revision {
            return Err(SiteError::RevisionMismatch {
                expected: self.revision,
                actual: SiteRevision {
                    seed: self.revision.seed,
                    terrain_revision: self.migration_report.active_terrain_revision,
                    composition_revision: self.revision.composition_revision,
                    schema_version: self.revision.schema_version,
                },
            });
        }
        Ok(())
    }

    /// Reject any attempt to pair this solution with an external mismatched [`SiteRevision`].
    #[inline]
    pub fn verify_revision_match(&self, expected: &SiteRevision) -> Result<(), SiteError> {
        self.revision.require_match(expected)
    }

    /// Sample [`GroundCover`] + `WP-070-H` [`PackedSurfaceChannels`] at `(x_q, z_q)` using this
    /// solution's unified engineered surface & shoreline wetness field.
    pub fn sample_ground_cover_and_channels(
        &self,
        x_q: Q,
        z_q: Q,
    ) -> Result<(GroundCover, PackedSurfaceChannels), SiteError> {
        if self.grading_plan.bounds.contains_point(PointQ::new(x_q, z_q)) {
            let mut cover = self.grading_plan.sample_ground_cover(x_q, z_q)?;
            let sample = self.sample(x_q, z_q, SurfaceLayer::Engineered)?;
            if let Some(ws) = self
                .water_domain
                .sample_world(q_to_meters(x_q), q_to_meters(z_q))
            {
                cover.runoff = cover.runoff.max(ws.wetness_01).clamp(0.0, 1.0);
                cover = cover.clamped_finite()?;
            }
            let slope_rad = sample.slope.atan().clamp(0.0, std::f32::consts::FRAC_PI_2);
            let packed = encode_ground_cover(&cover, sample.normal, slope_rad)?;
            validate_packed_channels(packed.custom0, packed.custom1)?;
            return Ok((cover, packed));
        }

        let x_m = q_to_meters(x_q);
        let z_m = q_to_meters(z_q);
        let ridge = sample_ridge_system(x_m, z_m, self.revision.seed);
        let cover = GroundCover {
            substrate: ridge.lithology.as_u8(),
            paving: 0.0,
            soil: (1.0 - ridge.rock_face_sharpness).clamp(0.0, 1.0) * (1.0 - ridge.snow_coverage),
            moss: (0.25 * (1.0 - ridge.snow_coverage) * (1.0 - ridge.rock_face_sharpness))
                .clamp(0.0, 1.0),
            gravel: (ridge.erosion_factor * 0.5).clamp(0.0, 1.0),
            wear: 0.0,
            runoff: (ridge.erosion_factor * 0.35).clamp(0.0, 1.0),
            snow: ridge.snow_coverage.clamp(0.0, 1.0),
        }
        .clamped_finite()?;
        let slope_rad = ridge
            .slope_gradient
            .atan()
            .clamp(0.0, std::f32::consts::FRAC_PI_2);
        let ny = slope_rad.cos().max(0.05);
        let nx = (1.0 - ny * ny).max(0.0).sqrt();
        let packed = encode_ground_cover(&cover, [nx, ny, 0.0], slope_rad)?;
        validate_packed_channels(packed.custom0, packed.custom1)?;
        Ok((cover, packed))
    }

    /// Sample `WP-070-Q` geological ridge metadata at world `(x_m, z_m)` under this solution's seed.
    #[inline]
    pub fn sample_ridge(&self, x_m: f64, z_m: f64) -> RidgeSample {
        sample_ridge_system(x_m, z_m, self.revision.seed)
    }

    /// Query `WP-070-R` connected water-domain state at world `(x_m, z_m)`.
    #[inline]
    pub fn sample_water(&self, x_m: f64, z_m: f64) -> Option<super::streets::waterfront::WaterDomainSample> {
        self.water_domain.sample_world(x_m, z_m)
    }
}

impl SiteSurface for SiteSolutionV7 {
    fn sample(&self, x_q: Q, z_q: Q, layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        let pt = PointQ::new(x_q, z_q);
        // When a previous-version save is loaded under PreserveLegacyRevision, serve frozen
        // natural/legacy terrain elevations without silently applying v0.7 engineered overrides.
        let effective_layer = if self.migration_report.preserved_legacy_terrain
            && matches!(layer, SurfaceLayer::Engineered | SurfaceLayer::Bearing)
        {
            SurfaceLayer::Natural
        } else {
            layer
        };

        if self.grading_plan.bounds.contains_point(pt) {
            let mut s = self.grading_plan.sample(x_q, z_q, effective_layer)?;
            if self.migration_report.preserved_legacy_terrain && !layer.is_visual_only() {
                s.engineered_y_q = s.natural_y_q;
            }
            if let Some(ws) = self
                .water_domain
                .sample_world(q_to_meters(x_q), q_to_meters(z_q))
            {
                // SiteSample shore_distance_m: < 0 submerged, > 0 inland.
                // WaterDomain signed_shore_distance_m: > 0 water, < 0 land.
                s.shore_distance_m = -ws.signed_shore_distance_m;
                s.moisture = s.moisture.max(ws.wetness_01).clamp(0.0, 1.0);
            }
            s.revision = self.revision.combined_revision_u64();
            s.validate()?;
            return Ok(s);
        }

        // Outside the baked grading domain: fall back cleanly to WP-070-Q geological ridge system.
        let x_m = q_to_meters(x_q);
        let z_m = q_to_meters(z_q);
        let ridge = sample_ridge_system(x_m, z_m, self.revision.seed);
        let y_q = meters_to_q(ridge.elevation_m)?;
        let slope = ridge.slope_gradient.max(0.0);
        let eps = 4.0;
        let gx = (sample_ridge_system(x_m + eps, z_m, self.revision.seed).elevation_m
            - sample_ridge_system(x_m - eps, z_m, self.revision.seed).elevation_m)
            / (2.0 * eps);
        let gz = (sample_ridge_system(x_m, z_m + eps, self.revision.seed).elevation_m
            - sample_ridge_system(x_m, z_m - eps, self.revision.seed).elevation_m)
            / (2.0 * eps);
        let nlen = (gx * gx + 1.0 + gz * gz).sqrt().max(1e-6);
        let normal = [(-gx / nlen) as f32, (1.0 / nlen) as f32, (-gz / nlen) as f32];
        let material = if ridge.snow_coverage >= 0.55 {
            SurfaceClass::Snow
        } else if ridge.elevation_m <= 0.5 {
            SurfaceClass::Sand
        } else {
            SurfaceClass::from_relief_material(ridge.lithology.default_material())
        };
        let s = SiteSample {
            natural_y_q: y_q,
            engineered_y_q: y_q,
            normal,
            slope,
            curvature: ridge.ridge_curvature,
            moisture: if ridge.elevation_m <= 2.0 { 0.85 } else { 0.25 },
            road_distance_m: 100.0,
            shore_distance_m: ridge.elevation_m as f32,
            material,
            owner_id: 1,
            revision: self.revision.combined_revision_u64(),
        };
        s.validate()?;
        Ok(s)
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        probe.validate()?;
        let expected_rev = self.revision.combined_revision_u64();
        if probe.expected_revision != 0 && probe.expected_revision != expected_rev {
            return Err(SiteError::RevisionMismatch {
                expected: SiteRevision {
                    seed: self.revision.seed,
                    terrain_revision: probe.expected_revision,
                    composition_revision: self.revision.composition_revision,
                    schema_version: self.revision.schema_version,
                },
                actual: self.revision,
            });
        }

        let pt = PointQ::new(probe.x_q, probe.z_q);
        if self.grading_plan.bounds.contains_point(pt) {
            let mut eff_probe = probe;
            if self.migration_report.preserved_legacy_terrain {
                eff_probe.layer = SurfaceLayer::Natural;
            }
            let mut hit = self.grading_plan.bearing_below(eff_probe)?;
            hit.layer = probe.layer;
            hit.revision = expected_rev;
            return Ok(hit);
        }

        // Outside the baked grading domain: honestly report `BearingSourceKind::MacroFallback`
        // (NEVER spoofing macro terrain as an authoritative column!).
        let sample = self.sample(probe.x_q, probe.z_q, probe.layer)?;
        if probe.exclude_owner_id != 0 && sample.owner_id == probe.exclude_owner_id {
            return Err(SiteError::UnsupportedBearing {
                id: format!("macro({},{})", probe.x_q.0, probe.z_q.0),
                reason: "self-support excluded".to_string(),
            });
        }
        if sample.natural_y_q > probe.start_y_q {
            return Err(SiteError::UnsupportedBearing {
                id: format!("macro({},{})", probe.x_q.0, probe.z_q.0),
                reason: format!(
                    "probe start_y_q {} is below macro elevation {}",
                    probe.start_y_q.0, sample.natural_y_q.0
                ),
            });
        }
        let drop_u64 = probe.start_y_q.abs_diff(sample.natural_y_q);
        if drop_u64 > (probe.max_drop_q.0 as u64) {
            return Err(SiteError::UnsupportedBearing {
                id: format!("macro({},{})", probe.x_q.0, probe.z_q.0),
                reason: format!(
                    "macro drop {} Q exceeds max_drop_q {} Q",
                    drop_u64, probe.max_drop_q.0
                ),
            });
        }
        let hit = BearingHit {
            y_q: sample.natural_y_q,
            normal: sample.normal,
            material: sample.material,
            hit_source: BearingSourceKind::MacroFallback,
            layer: probe.layer,
            owner_id: sample.owner_id,
            span_index: 0,
            solid_thickness_q: Q(32_000),
            clearance_above_q: Q::MAX,
            revision: expected_rev,
        };
        hit.validate_for_probe(&probe)?;
        Ok(hit)
    }
}

/// Strictly verify that terrain data and city composition data share ONE identical
/// [`SiteRevision`], forbidding mixed-revision assembly with [`SiteError::RevisionMismatch`].
pub fn assemble_verified_site_v7(
    terrain_revision: SiteRevision,
    composition_revision: SiteRevision,
    solution: &SiteSolutionV7,
) -> Result<[u8; 32], SiteError> {
    terrain_revision.validate()?;
    composition_revision.validate()?;
    terrain_revision.require_match(&composition_revision)?;
    solution.validate_revision_consistency()?;
    solution.verify_revision_match(&terrain_revision)?;
    Ok(solution.digest)
}

/// Request options for [`ReliefWorldPipeline::build_surface_tile_v7`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SurfaceTileOptionsV7 {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub lod: Option<u8>,
    #[serde(default)]
    pub neighbor_lods: NeighborLods,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub expected_site_revision: Option<SiteRevision>,
    #[serde(default)]
    pub refine: bool,
    #[serde(default)]
    pub budget_tris: usize,
    #[serde(default = "default_quality_tier_str")]
    pub quality_tier: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub focus_pos: Option<[f64; 3]>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub camera_forward: Option<[f32; 3]>,
    #[serde(default = "default_fov_y_deg_f32")]
    pub fov_y_deg: f32,
    #[serde(default = "default_viewport_height_f32")]
    pub viewport_height_px: f32,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub target_voxel_size_m: Option<f32>,
    #[serde(default)]
    pub in_focus_band: bool,
    #[serde(default)]
    pub projected_total_tris: usize,
    #[serde(default)]
    pub old_tile_tris: usize,
}

fn default_quality_tier_str() -> String {
    "High".to_string()
}

fn default_fov_y_deg_f32() -> f32 {
    60.0
}

fn default_viewport_height_f32() -> f32 {
    1080.0
}

impl Default for SurfaceTileOptionsV7 {
    fn default() -> Self {
        Self {
            lod: None,
            neighbor_lods: NeighborLods::default(),
            expected_site_revision: None,
            refine: false,
            budget_tris: 0,
            quality_tier: default_quality_tier_str(),
            focus_pos: None,
            camera_forward: None,
            fov_y_deg: default_fov_y_deg_f32(),
            viewport_height_px: default_viewport_height_f32(),
            target_voxel_size_m: None,
            in_focus_band: false,
            projected_total_tris: 0,
            old_tile_tris: 0,
        }
    }
}

/// Unified v0.7.0 surface tile packet carrying `MeshPacket`, [`SiteRevision`], canonical
/// `WP-070-H` channels, `WP-070-O` refinement diagnostics, `WP-070-P` ground cover, and `WP-070-Q`
/// ridge metadata.
#[derive(Debug, Clone)]
pub struct SurfaceTilePacketV7 {
    pub tile_x: i32,
    pub tile_z: i32,
    pub lod: u8,
    pub site_revision: SiteRevision,
    pub surface_layer: SurfaceLayer,
    pub packet: MeshPacket,
    pub refined: bool,
    pub fallback_used: bool,
    pub fallback_reason: String,
    pub collider_parity_ok: bool,
    pub channels_canonicalized_count: usize,
    pub stitch_reports: [RefinedStitchReport; 4],
    pub refinement_report: RefinementReport,
    pub center_priority: RefinementPriority,
    pub center_ground_cover: GroundCover,
    pub center_ridge_sample: RidgeSample,
    pub build_ms: f64,
}

/// Result of evaluating a single probe in [`ReliefWorldPipeline::query_bearing_v7`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BearingQueryResultV7 {
    pub found: bool,
    pub authoritative_verified: bool,
    pub hit: Option<BearingHit>,
    pub error: Option<SiteError>,
}

impl ReliefWorldPipeline {
    /// Canonical `WP-070-S` master v0.7.0 world pipeline entry point.
    ///
    /// Unifies ALL Wave 0..3 subsystems under ONE single immutable [`SiteRevision`]:
    /// - Frozen natural terrain (`S0`) & engineered quintic grading (`WP-070-I` `solve_engineered_surface`)
    /// - Connected water domain & signed shoreline field (`WP-070-R` `build_connected_water_domain`)
    /// - H3 true depth-buffer visibility urban blocks (`WP-070-K` `optimize_visible_blocks`)
    /// - Signed cut/fill building bearing, stepped foundations, shared-wall terraces, & support DAG (`WP-070-J`)
    /// - Citadel 7-tier crown & arcade vault support (`WP-070-L` `validate_structure_support`)
    /// - 5-band canopy patches & spatial exclusion masks (`WP-070-N`)
    /// - Unified `WP-070-H` `encode_surface` / `encode_ground_cover` visual material channels
    /// - View-error-driven refinement priority scoring (`WP-070-O` `score_refinement`)
    /// - Geological ridge skeleton & strata (`WP-070-Q` `sample_ridge_system`)
    /// - Save-compatibility preservation & explicit versioned terrain-revision migration with safe
    ///   player/NPC landing relocations.
    ///
    /// Rejects any mixed-revision terrain/composition assembly with [`SiteError::RevisionMismatch`].
    pub fn solve_site_v7(
        &self,
        spec: &CompositionSpec,
        options: &SiteOptions,
    ) -> Result<SiteSolutionV7, SiteError> {
        spec.validate()?;
        options.validate()?;
        let canonical_spec = spec.canonicalized();

        let seed = options.seed_override.unwrap_or(self.seed);
        let live_terrain_rev = self.revision();
        let target_v7_terrain_rev =
            derive_terrain_revision_u64(seed, live_terrain_rev, V07_SITE_GENERATOR_VERSION);
        let composition_rev =
            derive_composition_revision_u64(&canonical_spec, options.composition_epoch);

        // 1. Evaluate save-compatibility & terrain-revision policy BEFORE modifying or solving.
        let (
            source_gen_ver,
            source_terrain_rev,
            active_terrain_rev,
            preserved_legacy_terrain,
            do_migrate,
            migration_available,
            preserved_edit_count,
        ) = if let Some(ref sw) = options.saved_world {
            let src_rev = derive_terrain_revision_u64(
                seed,
                sw.saved_terrain_revision,
                sw.saved_generator_version,
            );
            if sw.saved_generator_version < V07_SITE_GENERATOR_VERSION {
                match options.migration_policy {
                    TerrainMigrationPolicy::PreserveLegacyRevision => (
                        sw.saved_generator_version,
                        src_rev,
                        src_rev,
                        true,
                        false,
                        true,
                        sw.preserved_edits.len(),
                    ),
                    TerrainMigrationPolicy::ExplicitMigrateToV7 => (
                        sw.saved_generator_version,
                        src_rev,
                        target_v7_terrain_rev,
                        false,
                        true,
                        false,
                        sw.preserved_edits.len(),
                    ),
                    TerrainMigrationPolicy::RequireExactRevision => {
                        return Err(SiteError::RevisionMismatch {
                            expected: SiteRevision::new(
                                seed,
                                target_v7_terrain_rev,
                                composition_rev,
                            ),
                            actual: SiteRevision::new(seed, src_rev, composition_rev),
                        });
                    }
                }
            } else {
                // Already v0.7+ save: verify revision if strict.
                let saved_sr = sw
                    .saved_site_revision
                    .unwrap_or_else(|| SiteRevision::new(seed, src_rev, composition_rev));
                if options.migration_policy == TerrainMigrationPolicy::RequireExactRevision
                    && saved_sr.terrain_revision != target_v7_terrain_rev
                {
                    return Err(SiteError::RevisionMismatch {
                        expected: SiteRevision::new(
                            seed,
                            target_v7_terrain_rev,
                            composition_rev,
                        ),
                        actual: saved_sr,
                    });
                }
                (
                    sw.saved_generator_version,
                    saved_sr.terrain_revision,
                    target_v7_terrain_rev,
                    false,
                    false,
                    false,
                    sw.preserved_edits.len(),
                )
            }
        } else {
            (
                V07_SITE_GENERATOR_VERSION,
                target_v7_terrain_rev,
                target_v7_terrain_rev,
                false,
                false,
                false,
                self.edit_count(),
            )
        };

        let site_revision = SiteRevision::new(seed, active_terrain_rev, composition_rev);
        site_revision.validate()?;
        let combined_rev_u64 = site_revision.combined_revision_u64();

        // 2. Hard mixed-revision rejection gate (forbids mixing mismatched terrain & city revisions).
        if let Some(expected_rev) = options.expected_site_revision {
            site_revision.require_match(&expected_rev)?;
        }
        if let Some(exp_t) = options.expected_terrain_revision {
            if exp_t != site_revision.terrain_revision {
                return Err(SiteError::RevisionMismatch {
                    expected: SiteRevision::new(seed, exp_t, site_revision.composition_revision),
                    actual: site_revision,
                });
            }
        }
        if let Some(exp_c) = options.expected_composition_revision {
            if exp_c != site_revision.composition_revision {
                return Err(SiteError::RevisionMismatch {
                    expected: SiteRevision::new(seed, site_revision.terrain_revision, exp_c),
                    actual: site_revision,
                });
            }
        }

        let prof_v7 = std::env::var("SEED_BOOT_PROFILE").as_deref() == Ok("1");
        let t_v7_0 = Instant::now();
        // 3. Geological RockFormations + Macro Corridor Streets & Bathymetry.
        let rock_formations = RockFormationField::from_composition(seed, &canonical_spec);
        let outcrop_bindings =
            rock_formations.sample_outcrop_bindings(canonical_spec.corridor_bounds_xz, 48.0);
        let macro_field = CapitalCorridorMacroField;
        let is_capital_corridor = canonical_spec.region_id == "capital_h3_acropolis_corridor_v06";

        let (mut climbing_streets, waterfront_v06, active_road_graph) =
            solve_composition_waterfront_stage(&canonical_spec, None, &macro_field)?;
        let t_v7_wf = Instant::now();

        // 4. Frozen Natural Surface (`S0`) + Engineered Quintic Grading (`WP-070-I`).
        let grading_bounds = resolve_v7_grading_bounds(
            options.grading_bounds,
            canonical_spec.corridor_bounds_xz,
            waterfront_v06.bathymetry.bounds_xz,
            self.plan.bounds_xz,
        )?;
        let domain_area_m2 = grading_bounds.width_m() * grading_bounds.depth_m();
        let sample_step_q = options.grading_sample_step_q.unwrap_or(if domain_area_m2 > 250_000.0 {
            Q(16_000) // 8.0 m world-aligned grid for full 1.1 km x 1.3 km capital corridor
        } else {
            Q(4_000) // 2.0 m grid for compact synthetic sites
        });

        let natural_s0 = FrozenNaturalSiteSurfaceV7 {
            seed,
            revision_u64: combined_rev_u64,
            is_capital_corridor,
            orography: &self.field,
            bathymetry: &waterfront_v06.bathymetry,
            pilot_bounds_xz: self.plan.bounds_xz,
            arches: &self.density_ctx.arches,
        };

        let mut road_sections = build_v7_road_sections(
            &climbing_streets,
            &waterfront_v06.bathymetry,
            grading_bounds,
        )?;
        let mut parcel_constraints = build_v7_parcel_constraints(
            &self.city.parcels,
            is_capital_corridor,
            grading_bounds,
        )?;
        let merged_protected = merge_protected_volumes(&self.plan, &canonical_spec);

        let grading_cfg = GradingConfig {
            sample_step_q,
            explicit_bounds: Some(grading_bounds),
            revision: site_revision,
            ..GradingConfig::default()
        };
        let cached_natural_halo = super::site_grading::sample_natural_halo_parallel(
            &natural_s0,
            grading_bounds,
            &grading_cfg,
        )?;
        let t_v7_halo = Instant::now();
        let mut grading_plan = super::site_grading::solve_engineered_surface_with_halo(
            &cached_natural_halo,
            &road_sections,
            &parcel_constraints,
            &merged_protected,
            &grading_cfg,
        )?;
        let t_v7_grade1 = Instant::now();

        // 5. Connected Water Domain & Exact Euclidean Signed Shoreline (`WP-070-R`).
        let mut wf_spec = build_v7_waterfront_spec(
            &canonical_spec,
            &waterfront_v06,
            &merged_protected,
            combined_rev_u64,
            options.sluice_open_fraction_override,
        )?;
        wf_spec.expected_revision = Some(combined_rev_u64);
        wf_spec.sample_layer = SurfaceLayer::Natural;
        let water_domain = build_connected_water_domain(&grading_plan, &wf_spec)?;
        let t_v7_wdom = Instant::now();

        // 6. H3 True Depth-Buffer Visibility Urban Blocks (`WP-070-K`).
        let blocks_plan = resolve_urban_blocks_plan(&canonical_spec, seed, None);
        let citadel_plan = CapitalCitadelPlanV06::resolve_for_composition(&canonical_spec)?;
        let cameras = resolve_v7_view_constraints(&canonical_spec, &options.view_constraints);
        let vis_ctx = VisibilitySceneContext {
            catalog: canonical_spec.asset_envelopes.clone(),
            arcade_walls: canonical_spec.arcade_walls.clone(),
            blank_walls: Vec::new(),
            citadel_volumes: build_citadel_visibility_volumes(&citadel_plan),
            prototype_resolution: VisibilityResolution::Prototype320x180,
            verification_resolution: VisibilityResolution::Verification640x360,
            expand_h3_neighborhood: options.expand_h3_neighborhood,
            apply_v07_rowhouse_spacing: true,
        };
        let mut urban_blocks = if is_capital_corridor {
            super::parcels::urban_blocks::solve_guild_terraces(
                &blocks_plan, &grading_plan, &vis_ctx.catalog,
            )?
        } else {
            optimize_visible_blocks_with_context(&blocks_plan, &grading_plan, &cameras, &vis_ctx)?
        };
        let entrance_approaches = if is_capital_corridor {
            // Preserve the deterministic winning massing. Only after plot assignment do
            // local street surveys, retaining terraces and pedestrian landings exist.
            super::parcels::urban_blocks::plan_guild_overlook(
                &mut urban_blocks, &blocks_plan, &grading_plan,
            )?;
            super::streets::align_capital_switchbacks(&mut road_sections)?;
            let approaches = civil_works::plan(
                &mut urban_blocks, &blocks_plan, &mut road_sections, &mut parcel_constraints,
            )?;
            super::streets::sync_capital_streets(&mut climbing_streets, &road_sections)?;
            grading_plan = super::site_grading::solve_engineered_surface_with_halo(
                &cached_natural_halo, &road_sections, &parcel_constraints, &merged_protected, &grading_cfg,
            )?;
            approaches
        } else { Vec::new() };
        let t_v7_cw = Instant::now();
        // 7. Signed Cut/Fill Building Bearing, Stepped Foundations, Shared-Wall Terraces &
        //    Support DAG (`WP-070-J`).
        let mut bearing_limits = options.bearing_limits.clone();
        bearing_limits.expected_revision = combined_rev_u64;
        bearing_limits.require_authoritative_source = true;
        if bearing_limits.protected_volumes.is_empty() {
            bearing_limits.protected_volumes = merged_protected.clone();
        }

        let mut building_seats: Vec<BuildingSeat> = Vec::new();
        let mut foundation_plans: Vec<FoundationPlan> = Vec::new();
        let mut rejected_building_seats: Vec<BuildingSeatRejection> = Vec::new();

        let seat_limit = options
            .max_building_seats
            .unwrap_or(urban_blocks.buildings.len());
        let bld_slice = &urban_blocks.buildings[..seat_limit.min(urban_blocks.buildings.len())];
        let solve_one = |bld: &super::parcels::urban_blocks::SolvedBuildingEnvelope|
            -> Result<Result<(BuildingSeat, FoundationPlan), BuildingSeatRejection>, SiteError>
        {
            // The massing pass uses a single natural ground sample to estimate support.
            // Classify the built terrace afresh using all live edge and interior probes.
            let mode = if is_capital_corridor {
                SupportMode::Adaptive
            } else {
                bld.support_mode
            };
            let mut seat = match building_seat_from_envelope(&bld.envelope, mode) {
                Ok(s) => s,
                Err(err) => {
                    if options.strict_all_building_seats {
                        return Err(err);
                    }
                    return Ok(Err(BuildingSeatRejection {
                        placement_id: bld.envelope.placement_id.clone(),
                        block_id: bld.envelope.block_id.clone(),
                        error_code: site_error_code(&err).to_string(),
                        reason: err.to_string(),
                    }));
                }
            };

            let solved = match solve_building_seat(&seat, &grading_plan, &bearing_limits) {
                Ok(plan) => Ok(plan),
                Err(SiteError::RequiresArcade { drop_q, .. })
                    if drop_q <= bearing_limits.arcade_max_drop_q =>
                {
                    seat.support_mode = SupportMode::VaultedArcade;
                    solve_building_seat(&seat, &grading_plan, &bearing_limits)
                }
                Err(err) => Err(err),
            };

            match solved {
                Ok(plan) => Ok(Ok((seat, plan))),
                Err(err) => {
                    if options.strict_all_building_seats {
                        return Err(err);
                    }
                    Ok(Err(BuildingSeatRejection {
                        placement_id: bld.envelope.placement_id.clone(),
                        block_id: bld.envelope.block_id.clone(),
                        error_code: site_error_code(&err).to_string(),
                        reason: err.to_string(),
                    }))
                }
            }
        };

        let seat_workers = bounded_scope_workers(bld_slice.len());
        let seat_outcomes: Vec<_> = if seat_workers <= 1 || bld_slice.len() < 16 {
            bld_slice.iter().map(solve_one).collect()
        } else {
            let chunk_size = bld_slice.len().div_ceil(seat_workers);
            std::thread::scope(|scope| {
                let mut handles = Vec::with_capacity(seat_workers);
                for chunk in bld_slice.chunks(chunk_size) {
                    handles.push(scope.spawn(move || {
                        let _pool_guard = WorkerPoolThreadGuard::enter();
                        chunk.iter().map(solve_one).collect::<Vec<_>>()
                    }));
                }
                let mut combined = Vec::with_capacity(bld_slice.len());
                for handle in handles {
                    combined.extend(handle.join().expect("building seat worker panicked"));
                }
                combined
            })
        };
        for outcome in seat_outcomes {
            match outcome? {
                Ok((seat, plan)) => {
                    building_seats.push(seat);
                    foundation_plans.push(plan);
                }
                Err(rej) => rejected_building_seats.push(rej),
            }
        }
        building_seats.sort_by(|a, b| a.placement_id.cmp(&b.placement_id));
        foundation_plans.sort_by(|a, b| a.placement_id.cmp(&b.placement_id));
        rejected_building_seats.sort_by(|a, b| a.placement_id.cmp(&b.placement_id));

        if is_capital_corridor {
            civil_works::refresh(&mut urban_blocks, &foundation_plans);
            super::parcels::urban_blocks::refresh_civil_metrics(
                &mut urban_blocks, &blocks_plan, &canonical_spec.asset_envelopes, &grading_plan,
            )?;
            urban_blocks.digest = super::parcels::urban_blocks::compute_solution_digest(&urban_blocks);
            urban_blocks.digest_hex = digest_to_hex(&urban_blocks.digest);
        }
        let t_v7_seats = Instant::now();
        // The final profile includes any revised setbacks and entrance orientations.
        let visibility_report = evaluate_blocks_visibility_parallel(
            &urban_blocks,
            &blocks_plan,
            &grading_plan,
            &cameras,
            &vis_ctx,
        )?;
        let t_v7_vis = Instant::now();

        if is_capital_corridor {
            urban_blocks.visibility_report = Some(visibility_report.clone());
        }
        let shared_wall_merges =
            merge_adjacent_shared_wall_terraces(&mut foundation_plans, &options.shared_wall_policy);

        let mut bearing_graph = BearingGraph::with_bedrock_root();
        let seat_by_id: BTreeMap<&str, &BuildingSeat> = building_seats
            .iter()
            .map(|s| (s.placement_id.as_str(), s))
            .collect();
        let mut observed_foundation_sources: BTreeSet<BearingSourceKind> = BTreeSet::new();
        let mut max_foundation_gap_q = Q::ZERO;
        for fplan in &foundation_plans {
            if !fplan.all_sources_authoritative || fplan.used_macro_fallback {
                return Err(SiteError::UnsupportedBearing {
                    id: fplan.placement_id.clone(),
                    reason: "MacroFallback bearing hit is forbidden in unified bearing graph"
                        .to_string(),
                });
            }
            for &src in &fplan.bearing_sources {
                observed_foundation_sources.insert(src);
            }
            if fplan.max_air_gap_q > max_foundation_gap_q {
                max_foundation_gap_q = fplan.max_air_gap_q;
            }
            if let Some(&seat) = seat_by_id.get(fplan.placement_id.as_str()) {
                let mut node = SupportNodeSpec::from_building_seat(seat, fplan.floor_y_q);
                node.floor_y_q = fplan.ground_support_link.socket_y_q;
                bearing_graph.add_node(node);
                bearing_graph.add_link(fplan.ground_support_link.clone());
            }
        }
        let bg_policy = BearingGraphPolicy {
            expected_revision: combined_rev_u64,
            require_authoritative_source: true,
            surface_layer: SurfaceLayer::Bearing,
            ..BearingGraphPolicy::default()
        };
        // Every building perimeter was already live-verified at 0.25-0.50 m spacing against
        // `&grading_plan` by `solve_building_seat` (including hillside embedded footings whose
        // `base_y_q` sits inside solid bedrock). Validate the full structural DAG here without
        // re-probing embedded `base_y_q` planes, then fold in the observed authoritative sources.
        let mut bearing_graph_report = solve_bearing_graph(
            &bearing_graph.nodes,
            &bearing_graph.links,
            None,
            &bg_policy,
        )?;
        for &src in &bearing_graph_report.observed_bearing_sources {
            observed_foundation_sources.insert(src);
        }
        bearing_graph_report.observed_bearing_sources =
            observed_foundation_sources.into_iter().collect();
        bearing_graph_report.all_sources_authoritative = bearing_graph_report
            .observed_bearing_sources
            .iter()
            .all(|s| s.is_authoritative_acceptance_source());
        if max_foundation_gap_q > bearing_graph_report.max_air_gap_q {
            bearing_graph_report.max_air_gap_q = max_foundation_gap_q;
        }

        // 8. Citadel 7-Tier Crown & Arcade Vault Support (`WP-070-L`).
        let corridor_arcade_runs =
            solve_composition_arcades(&canonical_spec, Some(&climbing_streets), Some(&macro_field));
        for run in &corridor_arcade_runs {
            run.validate()?;
        }
        let building_occluders = build_external_building_occluders(&urban_blocks.buildings);
        let citadel = solve_citadel_plan(
            &citadel_plan,
            &canonical_spec,
            Some(&macro_field),
            &building_occluders,
            seed,
        )?;
        let mut arcade_by_id: BTreeMap<String, SolvedArcadeRun> = BTreeMap::new();
        for run in &corridor_arcade_runs {
            arcade_by_id.insert(run.id.clone(), run.clone());
        }
        for run in &citadel.arcade_plinth_runs {
            arcade_by_id.insert(run.id.clone(), run.clone());
        }
        let arcade_runs: Vec<SolvedArcadeRun> = arcade_by_id.into_values().collect();

        let (citadel_structures, citadel_support_links, citadel_support_report, arcade_plinth_report) =
            if citadel_plan.structural_support.is_some() {
                let (structs, links) =
                    citadel_plan.build_v07_support_model(&arcade_runs, Some(&canonical_spec))?;
                let sup_rep = validate_structure_support(&structs, &links)?;
                let arc_rep = validate_citadel_arcade_bindings(&structs, &arcade_runs)?;
                (structs, links, sup_rep, arc_rep)
            } else {
                let (structs, links) = build_fallback_citadel_support_model(&citadel)?;
                let sup_rep = validate_structure_support(&structs, &links)?;
                let arc_rep = resolve_arcade_plinth_bindings(&[], &arcade_runs)?;
                (structs, links, sup_rep, arc_rep)
            };

        let t_v7_cit = Instant::now();
        // 9. 5-Band Canopy Patches & Spatial Exclusion Masks (`WP-070-N`).
        let metrics_catalog =
            HabitatAssetMetricsCatalog::embedded_v06().merged_with_composition(&canonical_spec)?;
        let habitat_exclusions = collect_habitat_exclusions(
            &canonical_spec,
            &blocks_plan,
            &urban_blocks,
            &citadel,
            &waterfront_v06,
        );
        let extra_aabb_exclusions: Vec<[f64; 4]> =
            habitat_exclusions.iter().map(|e| e.bounds_xz).collect();

        let mut exclusion_mask = HabitatExclusionMask::from_composition(&canonical_spec);
        exclusion_mask.water_datum_y_m = Some(water_domain.water_datum_y_m);
        for run in &arcade_runs {
            if run.polyline_xz_q.len() >= 2
                && !exclusion_mask
                    .retaining_walls
                    .iter()
                    .any(|rw| rw.id == run.id || rw.id == run.source_wall_id)
            {
                exclusion_mask.retaining_walls.push(RetainingWallFootingMask {
                    id: run.id.clone(),
                    polyline_xz: run
                        .polyline_xz_q
                        .iter()
                        .map(|p| [p[0].to_meters(), p[1].to_meters()])
                        .collect(),
                    footing_half_width_m: (0.5 * run.wall_thickness_q.to_meters()).max(1.35),
                    base_y_m: run.base_elevation_q.to_meters(),
                    top_y_m: run.top_elevation_q.to_meters(),
                });
            }
        }
        if !exclusion_mask
            .water_bodies
            .iter()
            .any(|wb| wb.id == water_domain.domain_id)
        {
            let shoreline_polyline_xz: Vec<[f64; 2]> = water_domain
                .contour_segments
                .iter()
                .take(256)
                .map(|seg| seg.a_xz_m)
                .collect();
            exclusion_mask.water_bodies.push(WaterBodyMask {
                id: water_domain.domain_id.clone(),
                polygon_xz: Vec::new(),
                shoreline_polyline_xz,
                water_datum_y_m: water_domain.water_datum_y_m,
                shore_buffer_m: 0.35,
            });
        }

        let mut all_street_frontages_map: BTreeMap<
            String,
            super::composition_spec::StreetFrontageSpec,
        > = BTreeMap::new();
        for st in &canonical_spec.street_frontages {
            all_street_frontages_map.insert(st.id.clone(), st.clone());
        }
        for st in &blocks_plan.street_frontages {
            all_street_frontages_map
                .entry(st.id.clone())
                .or_insert_with(|| st.clone());
        }
        let merged_street_frontages: Vec<_> = all_street_frontages_map.into_values().collect();
        let grading_query_adapter = GradingSurfaceQueryAdapter::new(&grading_plan, &merged_protected);

        let t_hab_prep = Instant::now();
        let mut sorted_hab_zones: Vec<&super::composition_spec::HabitatCommunitySpec> =
            canonical_spec.habitat_communities.iter().collect();
        sorted_hab_zones.sort_by(|a, b| a.id.cmp(&b.id));
        let mut habitat_communities_v07: Vec<CommunityV07Result> =
            Vec::with_capacity(sorted_hab_zones.len());
        let mut canopy_patches: Vec<CanopyPatch> = Vec::with_capacity(sorted_hab_zones.len() + 4);

        let build_local_world_ctx = || {
            let mut ctx = CommunityWorldContext::from_composition_and_plan(
                &canonical_spec,
                &self.plan,
                &grading_query_adapter,
                &macro_field,
            )
            .with_streets(&merged_street_frontages)
            .with_urban_blocks(&blocks_plan.urban_blocks)
            .with_extra_aabb_exclusions(extra_aabb_exclusions.clone())
            .with_exclusion_mask(exclusion_mask.clone());
            if let Some(ref rg) = active_road_graph {
                ctx = ctx.with_road_graph(rg);
            }
            ctx
        };

        let hab_workers = bounded_scope_workers(sorted_hab_zones.len());
        if sorted_hab_zones.len() <= 1 || hab_workers <= 1 {
            let world_ctx = build_local_world_ctx();
            for zone in sorted_hab_zones {
                let comm = generate_community_v07(zone, &metrics_catalog, &world_ctx, seed)?;
                canopy_patches.push(comm.canopy_patch);
                habitat_communities_v07.push(comm);
            }
        } else {
            let zones_ref = &sorted_hab_zones;
            let metrics_ref = &metrics_catalog;
            let build_ctx_ref = &build_local_world_ctx;
            let chunk_size = zones_ref.len().div_ceil(hab_workers);
            let results: Vec<Vec<Result<CommunityV07Result, SiteError>>> =
                std::thread::scope(|scope| {
                    let mut handles = Vec::with_capacity(hab_workers);
                    for chunk in zones_ref.chunks(chunk_size) {
                        handles.push(scope.spawn(move || {
                            let _pool_guard = WorkerPoolThreadGuard::enter();
                            let local_ctx = build_ctx_ref();
                            chunk
                                .iter()
                                .map(|&zone| {
                                    generate_community_v07(zone, metrics_ref, &local_ctx, seed)
                                })
                                .collect::<Vec<_>>()
                        }));
                    }
                    handles
                        .into_iter()
                        .map(|h| h.join().expect("habitat community worker panicked"))
                        .collect()
                });
            for chunk in results {
                for res in chunk {
                    let comm = res?;
                    canopy_patches.push(comm.canopy_patch);
                    habitat_communities_v07.push(comm);
                }
            }
        }
        let t_hab_comm = Instant::now();

        let mut geological_outcrops: Vec<HabitatInstance> = Vec::new();
        let outcrop_workers = bounded_scope_workers(canonical_spec.rock_formations.len());
        if canonical_spec.rock_formations.len() <= 1 || outcrop_workers <= 1 {
            let world_ctx = build_local_world_ctx();
            for rf in &canonical_spec.rock_formations {
                geological_outcrops.extend(place_geological_outcrops(
                    rf,
                    &metrics_catalog,
                    &world_ctx,
                    seed,
                ));
            }
        } else {
            let metrics_ref = &metrics_catalog;
            let build_ctx_ref = &build_local_world_ctx;
            let chunk_size = canonical_spec.rock_formations.len().div_ceil(outcrop_workers);
            let outcrop_chunks: Vec<Vec<HabitatInstance>> = std::thread::scope(|scope| {
                let mut handles = Vec::with_capacity(outcrop_workers);
                for chunk in canonical_spec.rock_formations.chunks(chunk_size) {
                    handles.push(scope.spawn(move || {
                        let _pool_guard = WorkerPoolThreadGuard::enter();
                        let local_ctx = build_ctx_ref();
                        let mut local_out = Vec::new();
                        for rf in chunk {
                            local_out.extend(place_geological_outcrops(
                                rf,
                                metrics_ref,
                                &local_ctx,
                                seed,
                            ));
                        }
                        local_out
                    }));
                }
                handles
                    .into_iter()
                    .map(|h| h.join().expect("rock outcrop worker panicked"))
                    .collect()
            });
            for chunk in outcrop_chunks {
                geological_outcrops.extend(chunk);
            }
        }
        geological_outcrops.sort_by(|a, b| a.instance_id.cmp(&b.instance_id));
        let t_hab_outcrops = Instant::now();
        let road_boulder_intrusions = count_road_boulder_intrusions(
            habitat_communities_v07.iter().map(|community| &community.base),
            &geological_outcrops,
            &merged_street_frontages,
            &climbing_streets,
            &metrics_catalog,
        );
        let t_hab_boulder = Instant::now();

        // 10. Geological Ridge Skeleton (`WP-070-Q` `sample_ridge_system` + ridge `CanopyPatch`es).
        let ridge_coords = if options.ridge_anchor_coords_xz.is_empty() {
            default_v7_ridge_anchor_coords()
        } else {
            let mut sorted = options.ridge_anchor_coords_xz.clone();
            sorted.sort_by(|a, b| a.0.cmp(&b.0));
            sorted
        };
        let mut ridge_anchors: Vec<SiteRidgeAnchor> = Vec::with_capacity(ridge_coords.len());
        let mut distinct_ridge_bands: BTreeSet<u8> = BTreeSet::new();
        for (id, pt) in ridge_coords {
            let sample = sample_ridge_system(pt[0], pt[1], seed);
            if sample.silhouette_layer_band > 0 {
                distinct_ridge_bands.insert(sample.silhouette_layer_band);
            }
            ridge_anchors.push(SiteRidgeAnchor {
                id,
                x_m: pt[0],
                z_m: pt[1],
                sample,
            });
        }
        for ridge_box in [
            [-900.0_f64, -1700.0, -300.0, -900.0],
            [300.0, -1700.0, 900.0, -900.0],
            [-900.0, -900.0, -480.0, -320.0],
            [520.0, -900.0, 980.0, -320.0],
        ] {
            if let Ok(b) = BoundsXZ::from_meters(ridge_box[0], ridge_box[1], ridge_box[2], ridge_box[3]) {
                if let Ok(patch) = sample_ridge_canopy_patch(b, seed) {
                    canopy_patches.push(patch);
                }
            }
        }

        let t_hab_ridge = Instant::now();
        // 11. Unified `WP-070-H` `encode_surface` / `encode_ground_cover` material channel audit.
        let surface_channel_probes = build_v7_surface_channel_probes(
            &grading_plan,
            &water_domain,
            &canonical_spec,
        )?;
        let max_surface_weight_sum_error = surface_channel_probes
            .iter()
            .map(|p| p.weight_sum_error)
            .fold(0.0_f32, f32::max);

        // 12. View-Error-Driven Refinement Priority Profile (`WP-070-O` `score_refinement`).
        let refinement_view = options.refinement_view.unwrap_or_else(|| RefinementView {
            camera_pos_m: CANONICAL_H3_CAMERA_XYZ,
            forward_xyz: Some(normalize_dir3([
                (CANONICAL_H3_LOOK_AT_XYZ[0] - CANONICAL_H3_CAMERA_XYZ[0]) as f32,
                (CANONICAL_H3_LOOK_AT_XYZ[1] - CANONICAL_H3_CAMERA_XYZ[1]) as f32,
                (CANONICAL_H3_LOOK_AT_XYZ[2] - CANONICAL_H3_CAMERA_XYZ[2]) as f32,
            ])),
            viewport_height_px: 1080.0,
            fov_y_deg: CANONICAL_H3_FOV_Y_DEG as f32,
            focal_length_px: None,
            projected_total_tris: 0,
            old_tile_tris: 0,
        });
        let refinement_profile = build_v7_refinement_profile(
            &grading_plan,
            &water_domain,
            &urban_blocks.buildings,
            refinement_view,
            &options.refinement_budget,
        )?;

        // 13. Horizon Exclusions & Superseded Legacy Terraces.
        let (horizon_exclusions, superseded_legacy_terraces, _) =
            build_composition_horizon_exclusions(
                &canonical_spec,
                &blocks_plan,
                &arcade_runs,
                &citadel,
                &waterfront_v06,
            );

        // 14. Save-Compatibility & Explicit Terrain-Revision Migration Deltas + Safe Landings.
        let entity_anchors: &[SavedEntityAnchor] = options
            .saved_world
            .as_ref()
            .map(|sw| sw.entity_anchors.as_slice())
            .unwrap_or(&[]);
        let migration_report = build_terrain_migration_report(
            options.migration_policy,
            source_gen_ver,
            V07_SITE_GENERATOR_VERSION,
            source_terrain_rev,
            active_terrain_rev,
            preserved_legacy_terrain,
            do_migrate,
            migration_available,
            preserved_edit_count,
            &grading_plan,
            &water_domain,
            entity_anchors,
        )?;

        let t_v7_end = Instant::now();
        if prof_v7 {
            eprintln!(
                "RUST_2E_SUB wf={:.1}ms halo={:.1}ms grade1={:.1}ms wdom={:.1}ms cw_grade2={:.1}ms seats={:.1}ms vis={:.1}ms bg_cit={:.1}ms hab_tail={:.1}ms (prep={:.1} comm={:.1} out={:.1} bld={:.1} rdg={:.1} tail={:.1}) total={:.1}ms",
                (t_v7_wf - t_v7_0).as_secs_f64() * 1000.0,
                (t_v7_halo - t_v7_wf).as_secs_f64() * 1000.0,
                (t_v7_grade1 - t_v7_halo).as_secs_f64() * 1000.0,
                (t_v7_wdom - t_v7_grade1).as_secs_f64() * 1000.0,
                (t_v7_cw - t_v7_wdom).as_secs_f64() * 1000.0,
                (t_v7_seats - t_v7_cw).as_secs_f64() * 1000.0,
                (t_v7_vis - t_v7_seats).as_secs_f64() * 1000.0,
                (t_v7_cit - t_v7_vis).as_secs_f64() * 1000.0,
                (t_v7_end - t_v7_cit).as_secs_f64() * 1000.0,
                (t_hab_prep - t_v7_cit).as_secs_f64() * 1000.0,
                (t_hab_comm - t_hab_prep).as_secs_f64() * 1000.0,
                (t_hab_outcrops - t_hab_comm).as_secs_f64() * 1000.0,
                (t_hab_boulder - t_hab_outcrops).as_secs_f64() * 1000.0,
                (t_hab_ridge - t_hab_boulder).as_secs_f64() * 1000.0,
                (t_v7_end - t_hab_ridge).as_secs_f64() * 1000.0,
                (t_v7_end - t_v7_0).as_secs_f64() * 1000.0,
            );
        }
        // 15. Summary Metrics & Master Canonical SHA-256 Digest.
        let primary_h3_metrics = visibility_report
            .camera_reports
            .first()
            .map(|r| (&r.primary_metrics_verify, r.neighborhood_pass_rate_01));
        let (h3_roof_pct, h3_bld_cit_pct, h3_cit_h_pct, h3_depth_layers, h3_nb_rate) =
            match primary_h3_metrics {
                Some((m, nb)) => (
                    m.roof_area_pct,
                    m.building_and_citadel_pct,
                    m.citadel_screen_height_pct,
                    m.true_building_roof_depth_layers,
                    nb,
                ),
                None => (0.0, 0.0, 0.0, 0, 0.0),
            };
        let max_foundation_air_gap_m = foundation_plans
            .iter()
            .map(|p| p.max_air_gap_q.to_meters())
            .fold(0.0_f64, f64::max);

        let mut solution = SiteSolutionV7 {
            schema_version: site_revision.schema_version,
            generator_version: V07_SITE_GENERATOR_VERSION,
            region_id: canonical_spec.region_id.clone(),
            revision: site_revision,
            grading_plan,
            climbing_streets,
            waterfront_v06,
            water_domain,
            urban_blocks,
            visibility_report,
            building_seats,
            foundation_plans,
            rejected_building_seats,
            entrance_approaches,
            shared_wall_merges,
            bearing_graph,
            bearing_graph_report,
            corridor_arcade_runs,
            arcade_runs,
            citadel,
            citadel_structures,
            citadel_support_links,
            citadel_support_report,
            arcade_plinth_report,
            rock_formations,
            rock_formation_specs: canonical_spec.rock_formations.clone(),
            outcrop_bindings,
            habitat_communities_v07,
            canopy_patches,
            habitat_exclusion_mask: exclusion_mask,
            habitat_exclusions,
            geological_outcrops,
            ridge_anchors,
            surface_channel_probes,
            refinement_profile,
            horizon_exclusions,
            superseded_legacy_terraces,
            migration_report,
            summary: SiteSolutionSummaryV7 {
                region_id: canonical_spec.region_id.clone(),
                generator_version: V07_SITE_GENERATOR_VERSION,
                revision: site_revision,
                combined_revision: combined_rev_u64,
                grading_node_count: 0,
                grading_road_count: 0,
                grading_parcel_count: 0,
                grading_protected_yield_count: 0,
                urban_block_count: 0,
                roof_sea_building_count: 0,
                solved_foundation_count: 0,
                rejected_building_seat_count: 0,
                shared_wall_merge_count: 0,
                merged_terrace_group_count: 0,
                bearing_graph_link_count: 0,
                bearing_graph_all_authoritative: false,
                max_foundation_air_gap_m,
                h3_visibility_all_gates_passed: false,
                h3_roof_area_pct: h3_roof_pct,
                h3_building_and_citadel_pct: h3_bld_cit_pct,
                h3_citadel_screen_height_pct: h3_cit_h_pct,
                h3_visible_roof_depth_layers: h3_depth_layers,
                h3_neighborhood_pass_rate_01: h3_nb_rate,
                citadel_structure_count: 0,
                citadel_support_link_count: 0,
                citadel_missing_arcade_plinth_count: 0,
                citadel_resolved_vault_bay_count: 0,
                arcade_run_count: 0,
                water_wet_cell_count: 0,
                water_dry_leak_cell_count: 0,
                water_contour_segment_count: 0,
                water_all_structures_grounded: false,
                habitat_community_v07_count: 0,
                road_boulder_intrusions,
                canopy_patch_count: 0,
                geological_outcrop_count: 0,
                ridge_anchor_count: 0,
                ridge_distinct_depth_bands: distinct_ridge_bands.len(),
                surface_channel_probe_count: 0,
                max_surface_weight_sum_error,
                refinement_eligible_probe_count: 0,
                preserved_legacy_terrain,
                terrain_migrated: do_migrate,
                migration_delta_count: 0,
                migration_relocation_count: 0,
                digest_hex: String::new(),
            },
            digest: [0u8; 32],
            digest_hex: String::new(),
        };

        solution.summary.grading_node_count = solution.grading_plan.nodes.len();
        solution.summary.grading_road_count = solution.grading_plan.roads.len();
        solution.summary.grading_parcel_count = solution.grading_plan.parcels.len();
        solution.summary.grading_protected_yield_count =
            solution.grading_plan.diagnostics.protected_yields.len();
        solution.summary.urban_block_count = solution.urban_blocks.blocks.len();
        solution.summary.roof_sea_building_count = solution.urban_blocks.buildings.len();
        solution.summary.solved_foundation_count = solution.foundation_plans.len();
        solution.summary.rejected_building_seat_count = solution.rejected_building_seats.len();
        solution.summary.shared_wall_merge_count = solution.shared_wall_merges.merges.len();
        solution.summary.merged_terrace_group_count =
            solution.shared_wall_merges.terrace_groups.len();
        solution.summary.bearing_graph_link_count = solution.bearing_graph.links.len();
        solution.summary.bearing_graph_all_authoritative =
            solution.bearing_graph_report.all_sources_authoritative;
        solution.summary.h3_visibility_all_gates_passed =
            solution.visibility_report.all_hard_gates_passed;
        solution.summary.citadel_structure_count = solution.citadel_structures.len();
        solution.summary.citadel_support_link_count = solution.citadel_support_links.len();
        solution.summary.citadel_missing_arcade_plinth_count =
            solution.citadel_support_report.missing_arcade_plinth_count;
        solution.summary.citadel_resolved_vault_bay_count =
            solution.citadel_support_report.resolved_arcade_vault_bay_count;
        solution.summary.arcade_run_count = solution.arcade_runs.len();
        solution.summary.water_wet_cell_count = solution.water_domain.stats.wet_cell_count;
        solution.summary.water_dry_leak_cell_count =
            solution.water_domain.stats.dry_leak_cell_count;
        solution.summary.water_contour_segment_count =
            solution.water_domain.stats.contour_segment_count;
        solution.summary.water_all_structures_grounded =
            solution.water_domain.all_structures_grounded;
        solution.summary.habitat_community_v07_count = solution.habitat_communities_v07.len();
        solution.summary.canopy_patch_count = solution.canopy_patches.len();
        solution.summary.geological_outcrop_count = solution.geological_outcrops.len();
        solution.summary.ridge_anchor_count = solution.ridge_anchors.len();
        solution.summary.surface_channel_probe_count = solution.surface_channel_probes.len();
        solution.summary.refinement_eligible_probe_count =
            solution.refinement_profile.eligible_count;
        solution.summary.migration_delta_count = solution.migration_report.deltas.len();
        solution.summary.migration_relocation_count = solution.migration_report.relocations.len();

        let digest = compute_site_solution_v7_digest(&canonical_spec, &solution);
        let digest_hex = digest_to_hex(&digest);
        solution.digest = digest;
        solution.digest_hex = digest_hex.clone();
        solution.summary.digest_hex = digest_hex;

        solution.validate_revision_consistency()?;
        Ok(solution)
    }

    /// Derive the live v0.7 terrain revision identifier for this pipeline's current edit state.
    pub fn live_terrain_revision_v7(&self) -> u64 {
        derive_terrain_revision_u64(self.seed, self.revision(), V07_SITE_GENERATOR_VERSION)
    }

    /// Return the active installed [`SiteSolutionV7`], if `install_site_v7` has been called.
    pub fn active_site_v7(&self) -> Option<Arc<SiteSolutionV7>> {
        self.site_v7
            .read()
            .expect("site_v7 lock poisoned")
            .clone()
    }

    /// Install a solved [`SiteSolutionV7`] onto this pipeline after verifying single-revision
    /// consistency against the live terrain revision (or legacy-save preservation lock).
    pub fn install_site_v7(&self, solution: Arc<SiteSolutionV7>) -> Result<(), SiteError> {
        solution.validate_revision_consistency()?;
        if !solution.migration_report.preserved_legacy_terrain {
            let live_t = self.live_terrain_revision_v7();
            if solution.revision.terrain_revision != live_t
                && solution.revision.seed == self.seed
            {
                return Err(SiteError::RevisionMismatch {
                    expected: SiteRevision::new(
                        self.seed,
                        live_t,
                        solution.revision.composition_revision,
                    ),
                    actual: solution.revision,
                });
            }
        }
        let mut guard = self.site_v7.write().expect("site_v7 lock poisoned");
        *guard = Some(solution);
        Ok(())
    }

    /// Verify that a previously solved [`SiteSolutionV7`] still matches this pipeline's live
    /// terrain revision (rejects stale city/terrain combinations after edits).
    pub fn verify_site_revision(&self, solution: &SiteSolutionV7) -> Result<(), SiteError> {
        solution.validate_revision_consistency()?;
        if solution.migration_report.preserved_legacy_terrain {
            return Ok(());
        }
        let live_t = derive_terrain_revision_u64(
            solution.revision.seed,
            self.revision(),
            V07_SITE_GENERATOR_VERSION,
        );
        if solution.revision.terrain_revision != live_t {
            return Err(SiteError::RevisionMismatch {
                expected: SiteRevision::new(
                    solution.revision.seed,
                    live_t,
                    solution.revision.composition_revision,
                ),
                actual: solution.revision,
            });
        }
        Ok(())
    }

    /// Return the active v0.7 [`SiteRevision`] (from installed [`SiteSolutionV7`], or synthesized
    /// deterministically from this pipeline's live terrain state when no v0.7 site is installed).
    pub fn site_revision_v7(&self) -> SiteRevision {
        if let Some(sol) = self.active_site_v7() {
            return sol.revision;
        }
        let t_rev = self.live_terrain_revision_v7();
        let c_rev = self
            .composition
            .as_ref()
            .map(|c| hash_bytes_48(b"SEED_V07_COMP_REV\0", &c.digest))
            .unwrap_or(1);
        SiteRevision::new(self.seed, t_rev, c_rev)
    }

    /// Build a unified v0.7.0 surface tile packet (`request_surface_tile_v7` backend) with
    /// single-revision enforcement, `WP-070-H` canonical `encode_surface` channels, cross-LOD
    /// border lock (`stitch_refined_border`), optional `WP-070-O` hero focus (`0.0625 m`)
    /// refinement, `WP-070-P` ground cover, and `WP-070-Q` ridge metadata.
    pub fn build_surface_tile_v7(
        &self,
        tile_x: i32,
        tile_z: i32,
        options: &SurfaceTileOptionsV7,
    ) -> Result<SurfaceTilePacketV7, SiteError> {
        let t0 = Instant::now();
        let active_sol = self.active_site_v7();
        let site_rev = self.site_revision_v7();

        if let Some(exp) = options.expected_site_revision {
            site_rev.require_match(&exp)?;
        }
        if let Some(ref sol) = active_sol {
            self.verify_site_revision(sol)?;
        }

        let clamped_lod = options
            .lod
            .unwrap_or_else(|| self.canonical_support_lod(tile_x, tile_z))
            .min(MAX_TILE_LOD);
        let resolved_nbrs = options.neighbor_lods.resolved(clamped_lod);
        let (cell_size_m, cells_per_side) = lod_grid_params(clamped_lod);
        let (rev, edits) = self.snapshot_edit_state();

        let tile_aabb = tile_bounds_xz(tile_x, tile_z);
        let tile_cx = 0.5 * (tile_aabb[0] + tile_aabb[2]);
        let tile_cz = 0.5 * (tile_aabb[1] + tile_aabb[3]);
        let in_pilot = aabb_overlaps(tile_aabb, self.plan.bounds_xz);

        // Base streaming, refinement, collision and support use the same graded columns.
        let get_col = |tx, tz, lod| {
            self.get_or_build_column_tile(tx, tz, lod, rev, &edits, active_sol.as_deref())
        };
        let center_entry = self.get_or_build_column_entry(
            tile_x,
            tile_z,
            clamped_lod,
            rev,
            &edits,
            active_sol.as_deref(),
        );
        let center = Arc::clone(&center_entry.tile);
        let west_same = get_col(tile_x - 1, tile_z, clamped_lod);
        let east_same = get_col(tile_x + 1, tile_z, clamped_lod);
        let north_same = get_col(tile_x, tile_z - 1, clamped_lod);
        let south_same = get_col(tile_x, tile_z + 1, clamped_lod);
        let neighbors = NeighborColumns::cardinal(
            Some(west_same.as_ref()),
            Some(east_same.as_ref()),
            Some(north_same.as_ref()),
            Some(south_same.as_ref()),
        );

        let macro_ws = self.macro_watershed_for_world(tile_cx, tile_cz);
        let active_rf = self
            .rock_formations
            .as_deref()
            .or_else(|| active_sol.as_deref().map(|sol| &sol.rock_formations));
        let mut base_pkt = mesh_tile_with_surface_grid(
            center.as_ref(),
            clamped_lod,
            &neighbors,
            Some(center_entry.macro_grid.as_ref()),
            &self.field,
            Some(&macro_ws.tile),
            active_rf,
            MesherOptions::default(),
        )
        .0;

        let edge_specs = [
            (TileEdge::West, tile_x - 1, tile_z, resolved_nbrs[0]),
            (TileEdge::East, tile_x + 1, tile_z, resolved_nbrs[1]),
            (TileEdge::North, tile_x, tile_z - 1, resolved_nbrs[2]),
            (TileEdge::South, tile_x, tile_z + 1, resolved_nbrs[3]),
        ];
        let mut coarse_cols: [Option<Arc<ColumnTile>>; 4] = [None, None, None, None];
        for (idx, &(_, nx, nz, nbr_lod)) in edge_specs.iter().enumerate() {
            if nbr_lod > clamped_lod {
                coarse_cols[idx] = Some(get_col(nx, nz, nbr_lod));
            }
        }

        // Compute WP-070-P ground cover & WP-070-Q ridge sample + WP-070-O priority at tile center.
        let cx_q = meters_to_q(tile_cx)?;
        let cz_q = meters_to_q(tile_cz)?;
        let center_ridge_sample = sample_ridge_system(tile_cx, tile_cz, site_rev.seed);
        let (center_ground_cover, center_site_sample) = if let Some(ref sol) = active_sol {
            let (gc, _) = sol.sample_ground_cover_and_channels(cx_q, cz_q)?;
            let ss = sol.sample(cx_q, cz_q, SurfaceLayer::Engineered)?;
            (gc, ss)
        } else {
            let y_q = meters_to_q(center_ridge_sample.elevation_m)?;
            let gc = GroundCover {
                substrate: center_ridge_sample.lithology.as_u8(),
                paving: 0.0,
                soil: 0.5,
                moss: 0.2,
                gravel: 0.2,
                wear: 0.0,
                runoff: 0.2,
                snow: center_ridge_sample.snow_coverage.clamp(0.0, 1.0),
            }
            .clamped_finite()?;
            let ss = SiteSample {
                natural_y_q: y_q,
                engineered_y_q: y_q,
                normal: [0.0, 1.0, 0.0],
                slope: center_ridge_sample.slope_gradient.max(0.0),
                curvature: center_ridge_sample.ridge_curvature,
                moisture: 0.25,
                road_distance_m: 100.0,
                shore_distance_m: center_ridge_sample.elevation_m as f32,
                material: SurfaceClass::from_relief_material(
                    center_ridge_sample.lithology.default_material(),
                ),
                owner_id: 1,
                revision: site_rev.combined_revision_u64(),
            };
            (gc, ss)
        };

        let ref_budget = build_v7_refinement_budget(options);
        let ref_view = RefinementView {
            camera_pos_m: options
                .focus_pos
                .unwrap_or([tile_cx, center_site_sample.engineered_y_q.to_meters() + 8.0, tile_cz + 8.0]),
            forward_xyz: options.camera_forward,
            viewport_height_px: if options.viewport_height_px.is_finite()
                && options.viewport_height_px > 1.0
            {
                options.viewport_height_px
            } else {
                1080.0
            },
            fov_y_deg: if options.fov_y_deg.is_finite() {
                options.fov_y_deg.clamp(10.0, 150.0)
            } else {
                60.0
            },
            focal_length_px: None,
            projected_total_tris: options.projected_total_tris,
            old_tile_tris: if options.old_tile_tris > 0 {
                options.old_tile_tris
            } else {
                base_pkt.indices.len() / 3
            },
        };
        let center_cell = SurfaceCell::from_site_sample(
            tile_cx,
            tile_cz,
            cell_size_m as f32,
            0.25,
            &center_site_sample,
            None,
        );
        let center_priority = score_refinement(&center_cell, &ref_view, &ref_budget);

        let base_collider_tris_len = base_pkt.collider_tris.len();
        let mut stitch_reports = [RefinedStitchReport::default(); 4];
        let (mut final_pkt, refinement_report, refined, fallback_used, fallback_reason, surface_layer) =
            if options.refine {
                let empty_rf: &[super::composition_spec::RockFormationSpec] = &[];
                let rock_specs: &[super::composition_spec::RockFormationSpec] = active_sol
                    .as_ref()
                    .map(|s| s.rock_formation_specs.as_slice())
                    .unwrap_or(empty_rf);

                // Extract local building footprints, roads, & shorelines overlapping this tile for
                // WP-070-O architectural contact/road/shore importance boosts.
                let mut local_footprints: Vec<Vec<[f64; 2]>> = Vec::new();
                let mut local_roads: Vec<Vec<[f64; 2]>> = Vec::new();
                let mut local_shores: Vec<Vec<[f64; 2]>> = Vec::new();
                let mut feature_hints: Vec<FeatureEdgeHint> = Vec::new();
                let padded_aabb = [
                    tile_aabb[0] - 12.0,
                    tile_aabb[1] - 12.0,
                    tile_aabb[2] + 12.0,
                    tile_aabb[3] + 12.0,
                ];
                if let Some(ref sol) = active_sol {
                    for bld in &sol.urban_blocks.buildings {
                        if let Some(bb) = polygon_aabb_xz(&bld.envelope.footprint_xz) {
                            if aabb_overlaps(bb, padded_aabb) {
                                local_footprints.push(bld.envelope.footprint_xz.clone());
                            }
                        }
                    }
                    for r in &sol.grading_plan.roads {
                        let pts: Vec<[f64; 2]> = r
                            .centerline
                            .iter()
                            .map(|p| [p.x_q.to_meters(), p.z_q.to_meters()])
                            .collect();
                        if pts.iter().any(|p| {
                            p[0] >= padded_aabb[0]
                                && p[0] <= padded_aabb[2]
                                && p[1] >= padded_aabb[1]
                                && p[1] <= padded_aabb[3]
                        }) {
                            feature_hints.push(FeatureEdgeHint {
                                kind: BoundaryFeatureKind::StreetCurb,
                                polyline_xz: pts.clone(),
                                influence_radius_m: (r.width_q.to_meters() as f32 * 0.6)
                                    .clamp(2.0, 8.0),
                                salience_boost_m: 0.35,
                            });
                            local_roads.push(pts);
                        }
                    }
                    for seg in &sol.water_domain.contour_segments {
                        let a = seg.a_xz_m;
                        let b = seg.b_xz_m;
                        if (a[0] >= padded_aabb[0]
                            && a[0] <= padded_aabb[2]
                            && a[1] >= padded_aabb[1]
                            && a[1] <= padded_aabb[3])
                            || (b[0] >= padded_aabb[0]
                                && b[0] <= padded_aabb[2]
                                && b[1] >= padded_aabb[1]
                                && b[1] <= padded_aabb[3])
                        {
                            local_shores.push(vec![a, b]);
                        }
                    }
                }

                let mut topology = SurfaceTopology::new(center.as_ref())
                    .with_neighbors(neighbors)
                    .with_rock_formations(rock_specs)
                    .with_feature_hints(&feature_hints)
                    .with_building_footprints(&local_footprints)
                    .with_road_polylines(&local_roads)
                    .with_shoreline_polylines(&local_shores)
                    .with_seed(site_rev.seed);
                if let Some(ref sol) = active_sol {
                    topology = topology.with_site_surface(sol.as_ref());
                }
                if let Some(focus) = options.focus_pos {
                    topology = topology.with_camera(focus, options.camera_forward);
                }
                for (idx, (edge, _, _, _)) in edge_specs.iter().enumerate() {
                    if let Some(ref coarse) = coarse_cols[idx] {
                        topology = topology.with_coarse_neighbor(*edge, coarse.as_ref());
                    }
                }

                let (mut rpkt, report) = refine_surface_with_report(&base_pkt, &ref_budget, &topology);
                for (idx, &(edge, _, _, _)) in edge_specs.iter().enumerate() {
                    if let Some(ref coarse) = coarse_cols[idx] {
                        stitch_reports[idx] = stitch_refined_border(
                            &mut rpkt,
                            center.as_ref(),
                            None,
                            coarse.as_ref(),
                            edge,
                        );
                    }
                }
                let is_refined = report.refined_cells > 0;
                let (fb_used, fb_reason) = if is_refined {
                    (false, String::new())
                } else if options.budget_tris == 0
                    || report.budget_capped_cells > 0
                    || report.input_visual_triangles >= ref_budget.max_triangles
                {
                    (true, "budget_exhausted".to_string())
                } else {
                    (true, "low_error_interior".to_string())
                };
                (
                    rpkt,
                    report,
                    is_refined,
                    fb_used,
                    fb_reason,
                    SurfaceLayer::Visual,
                )
            } else {
                for (idx, &(edge, _, _, _)) in edge_specs.iter().enumerate() {
                    if let Some(ref coarse) = coarse_cols[idx] {
                        stitch_reports[idx] = stitch_refined_border(
                            &mut base_pkt,
                            center.as_ref(),
                            None,
                            coarse.as_ref(),
                            edge,
                        );
                    }
                }
                let tris = base_pkt.indices.len() / 3;
                let ctris = base_pkt.collider_tris.len() / 3;
                let rep = RefinementReport {
                    input_visual_triangles: tris,
                    output_visual_triangles: tris,
                    input_collider_triangles: ctris,
                    output_collider_triangles: ctris,
                    finest_voxel_size_m: cell_size_m as f32,
                    ..RefinementReport::default()
                };
                (base_pkt, rep, false, false, String::new(), SurfaceLayer::Bearing)
            };

        // Enforce WP-070-H canonical visual material channel encoding across all vertices.
        let channels_canonicalized_count = canonicalize_packet_surface_channels(&mut final_pkt);
        final_pkt.seal();

        let collider_parity_ok = refinement_report.max_walkable_deviation_m
            <= MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M + 1e-6
            && (!options.refine || final_pkt.collider_tris.len() == base_collider_tris_len)
            && (cells_per_side > 0)
            && (in_pilot || !final_pkt.positions.is_empty());

        Ok(SurfaceTilePacketV7 {
            tile_x,
            tile_z,
            lod: clamped_lod,
            site_revision: site_rev,
            surface_layer,
            packet: final_pkt,
            refined,
            fallback_used,
            fallback_reason,
            collider_parity_ok,
            channels_canonicalized_count,
            stitch_reports,
            refinement_report,
            center_priority,
            center_ground_cover,
            center_ridge_sample,
            build_ms: t0.elapsed().as_secs_f64() * 1000.0,
        })
    }

    /// Execute a batch of v0.7.0 structural bearing probes (`query_bearing_v7` backend).
    ///
    /// Enforces `SurfaceLayer::Visual` rejection, single-revision matching, non-self-support,
    /// and truthful `bearing_source` provenance (NEVER spoofing `MacroFallback` as verified).
    pub fn query_bearing_v7(
        &self,
        probes: &[BearingProbe],
        require_authoritative: bool,
    ) -> Result<Vec<BearingQueryResultV7>, SiteError> {
        let active_sol = self.active_site_v7();
        if let Some(ref sol) = active_sol {
            self.verify_site_revision(sol)?;
        }

        let mut results = Vec::with_capacity(probes.len());
        for (idx, &probe) in probes.iter().enumerate() {
            let req_id = format!("probe_{idx}");
            let res = self.query_single_bearing_v7(
                probe,
                &req_id,
                require_authoritative,
                active_sol.as_deref(),
            );
            results.push(res);
        }
        Ok(results)
    }

    /// Execute a single structural bearing probe with truthful provenance reporting.
    pub fn query_single_bearing_v7(
        &self,
        probe: BearingProbe,
        requester_id: &str,
        require_authoritative: bool,
        active_sol: Option<&SiteSolutionV7>,
    ) -> BearingQueryResultV7 {
        if let Err(err) = probe.validate() {
            return BearingQueryResultV7 {
                found: false,
                authoritative_verified: false,
                hit: None,
                error: Some(err),
            };
        }

        // First consult authoritative v0.7 SiteSolutionV7 when installed.
        if let Some(sol) = active_sol {
            match sol.bearing_below(probe) {
                Ok(hit) => {
                    let is_auth = hit.hit_source.is_authoritative_acceptance_source()
                        && hit.material.is_structural_bearing()
                        && (probe.exclude_owner_id == 0 || hit.owner_id != probe.exclude_owner_id);
                    if require_authoritative && !is_auth {
                        let err = hit
                            .validate_for_acceptance(requester_id, probe.exclude_owner_id)
                            .err()
                            .unwrap_or_else(|| SiteError::UnsupportedBearing {
                                id: requester_id.to_string(),
                                reason: format!(
                                    "bearing_source {:?} is not authoritative",
                                    hit.hit_source
                                ),
                            });
                        return BearingQueryResultV7 {
                            found: true,
                            authoritative_verified: false,
                            hit: Some(hit),
                            error: Some(err),
                        };
                    }
                    return BearingQueryResultV7 {
                        found: true,
                        authoritative_verified: is_auth,
                        hit: Some(hit),
                        error: None,
                    };
                }
                Err(err) => {
                    return BearingQueryResultV7 {
                        found: false,
                        authoritative_verified: false,
                        hit: None,
                        error: Some(err),
                    };
                }
            }
        }

        // Fallback when `solve_site_v7` has not yet been installed: query authoritative
        // multi-span `ColumnTile`s inside the active pipeline revision!
        let site_rev = self.site_revision_v7();
        let expected_rev = site_rev.combined_revision_u64();
        if probe.expected_revision != 0 && probe.expected_revision != expected_rev {
            return BearingQueryResultV7 {
                found: false,
                authoritative_verified: false,
                hit: None,
                error: Some(SiteError::RevisionMismatch {
                    expected: SiteRevision {
                        seed: site_rev.seed,
                        terrain_revision: probe.expected_revision,
                        composition_revision: site_rev.composition_revision,
                        schema_version: site_rev.schema_version,
                    },
                    actual: site_rev,
                }),
            };
        }

        let x_m = q_to_meters(probe.x_q);
        let z_m = q_to_meters(probe.z_q);
        let y_m = q_to_meters(probe.start_y_q);
        let drop_m = q_to_meters(probe.max_drop_q);
        let clear_m = q_to_meters(probe.min_clearance_q);

        if let Some(sh) = self.sample_support(x_m, y_m, z_m, drop_m, clear_m) {
            if probe.exclude_owner_id != 0 && u64::from(sh.owner_id) == probe.exclude_owner_id {
                return BearingQueryResultV7 {
                    found: false,
                    authoritative_verified: false,
                    hit: None,
                    error: Some(SiteError::UnsupportedBearing {
                        id: requester_id.to_string(),
                        reason: "self-support excluded".to_string(),
                    }),
                };
            }
            let hit_source = if SpanFlags::has(sh.flags, SpanFlags::BRIDGE_DECK) {
                BearingSourceKind::BridgeStructure
            } else if SpanFlags::has(sh.flags, SpanFlags::MASONRY_PLINTH)
                || SpanFlags::has(sh.flags, SpanFlags::RETAINING_WALL)
            {
                BearingSourceKind::MasonryPlinth
            } else if SpanFlags::has(sh.flags, SpanFlags::PARCEL_PAD)
                || SpanFlags::has(sh.flags, SpanFlags::STREET_DECK)
            {
                BearingSourceKind::EngineeredColumn
            } else {
                BearingSourceKind::NaturalColumn
            };
            let hit = BearingHit {
                y_q: sh.y_q,
                normal: sh.normal_approx,
                material: SurfaceClass::from_relief_material(sh.material),
                hit_source,
                layer: probe.layer,
                owner_id: u64::from(sh.owner_id),
                span_index: sh.span_index,
                solid_thickness_q: Q(4_000),
                clearance_above_q: sh.clearance_above_q,
                revision: expected_rev,
            };
            let is_auth = hit.validate_for_acceptance(requester_id, probe.exclude_owner_id).is_ok();
            return BearingQueryResultV7 {
                found: true,
                authoritative_verified: is_auth,
                hit: Some(hit),
                error: if require_authoritative && !is_auth {
                    hit.validate_for_acceptance(requester_id, probe.exclude_owner_id).err()
                } else {
                    None
                },
            };
        }

        BearingQueryResultV7 {
            found: false,
            authoritative_verified: false,
            hit: None,
            error: Some(SiteError::UnsupportedBearing {
                id: requester_id.to_string(),
                reason: "no solid bearing span found beneath probe".to_string(),
            }),
        }
    }
}

// ---------------------------------------------------------------------------
// Internal v0.7.0 Pipeline Helpers (Pure Rust, Deterministic)
// ---------------------------------------------------------------------------

fn hash_bytes_48(domain_tag: &[u8], payload: &[u8]) -> u64 {
    let mut h = Sha256::new();
    h.update(domain_tag);
    h.update(payload);
    let d = h.finalize();
    let raw = u64::from_le_bytes([d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[7]])
        & V07_REVISION_MASK_48;
    if raw == 0 { 1 } else { raw }
}

fn derive_terrain_revision_u64(seed: u64, rev: TerrainRevision, generator_tag: u32) -> u64 {
    let mut buf = Vec::with_capacity(44);
    buf.extend_from_slice(&seed.to_le_bytes());
    buf.extend_from_slice(&generator_tag.to_le_bytes());
    buf.extend_from_slice(&rev.canonical_digest());
    if generator_tag >= V07_SITE_GENERATOR_VERSION {
        buf.extend_from_slice(&survey_digest(crate::world_gen::atlas::ATLAS_JSON));
    }
    hash_bytes_48(b"SEED_V07_TERRAIN_REV\0", &buf)
}

// These embedded surveys are outside CompositionSpec. Invalidate old in-flight
// geometry when any of them changes, independent of checkout line endings.
fn survey_digest(json: &str) -> [u8; 32] {
    let mut hash = Sha256::new();
    hash.update(json.replace("\r\n", "\n").as_bytes());
    hash.finalize()
}

fn derive_composition_revision_u64(spec: &CompositionSpec, epoch: u64) -> u64 {
    let mut buf = Vec::with_capacity(44);
    buf.extend_from_slice(&V07_SITE_GENERATOR_VERSION.to_le_bytes());
    buf.extend_from_slice(&epoch.to_le_bytes());
    buf.extend_from_slice(&spec.canonical_digest());
    if spec.region_id == "capital_h3_acropolis_corridor_v06" {
        // Previously generated city data has no surveyed access network. Never
        // combine it with the new subgrade, routes or support graph.
        buf.extend_from_slice(b"civil-works-v1");
        for survey in [
            include_str!("../../../../godot/data/capital_blocks_v06.json"),
            include_str!("../../../../godot/data/capital_citadel_v06.json"),
            include_str!("../../../../godot/data/capital_parade_v07.json"),
        ] {
            buf.extend_from_slice(&survey_digest(survey));
        }
    }
    hash_bytes_48(b"SEED_V07_COMP_REV\0", &buf)
}

/// Stable snake_case error code for structured [`SiteError`] reporting.
pub fn site_error_code(err: &SiteError) -> &'static str {
    match err {
        SiteError::NonFiniteValue { .. } => "non_finite_value",
        SiteError::EmptyPolygon { .. } => "empty_polygon",
        SiteError::SelfIntersectingFootprint { .. } => "self_intersecting_footprint",
        SiteError::InvalidLayerForBearing { .. } => "invalid_layer_for_bearing",
        SiteError::UnsupportedBearing { .. } => "unsupported_bearing",
        SiteError::ProtectedVolumeConflict { .. } => "protected_volume_conflict",
        SiteError::EntranceDisconnected { .. } => "entrance_disconnected",
        SiteError::ExcessiveCut { .. } => "excessive_cut",
        SiteError::RequiresArcade { .. } => "requires_arcade",
        SiteError::ReplanParcel { .. } => "replan_parcel",
        SiteError::CyclicSupportGraph { .. } => "cyclic_support_graph",
        SiteError::MissingSupportRoot { .. } => "missing_support_root",
        SiteError::RevisionMismatch { .. } => "revision_mismatch",
        SiteError::OutOfBounds { .. } => "out_of_bounds",
    }
}

fn resolve_v7_grading_bounds(
    explicit: Option<BoundsXZ>,
    corridor_xz: [f64; 4],
    waterfront_xz: [f64; 4],
    pilot_xz: [f64; 4],
) -> Result<BoundsXZ, SiteError> {
    if let Some(b) = explicit {
        b.validate()?;
        return Ok(b);
    }
    let min_x = corridor_xz[0].min(waterfront_xz[0]).min(pilot_xz[0]);
    let min_z = corridor_xz[1].min(waterfront_xz[1]).min(pilot_xz[1]);
    let max_x = corridor_xz[2].max(waterfront_xz[2]).max(pilot_xz[2]);
    let max_z = corridor_xz[3].max(waterfront_xz[3]).max(pilot_xz[3]);
    BoundsXZ::from_meters(min_x, min_z, max_x, max_z)
}

/// Frozen `S0` natural seabed + hillside + arch multi-span surface fed into `WP-070-I`
/// [`solve_engineered_surface_with_config`].
struct FrozenNaturalSiteSurfaceV7<'a> {
    seed: u64,
    revision_u64: u64,
    is_capital_corridor: bool,
    orography: &'a OrographyField,
    bathymetry: &'a HarborBathymetryGrid,
    pilot_bounds_xz: [f64; 4],
    arches: &'a [ArchFeatureSpec],
}

impl FrozenNaturalSiteSurfaceV7<'_> {
    fn raw_elevation_and_material(&self, x_m: f64, z_m: f64) -> (f64, SurfaceClass, f32, f32) {
        if let Some(bs) = self.bathymetry.sample_world(x_m, z_m) {
            if bs.cell_kind == WaterCellKind::QuayDeck {
                // Return underlying solid seabed beneath quay masonry so quay footings never
                // self-support on their own deck elevation.
                return (-4.5, SurfaceClass::Sand, 1.0, -bs.shore_distance_m);
            }
            if bs.seabed_y_m < 0.0 || bs.water_depth_m > 0.0 {
                return (
                    f64::from(bs.seabed_y_m),
                    if bs.seabed_y_m < -2.0 {
                        SurfaceClass::AlluvialSilt
                    } else {
                        SurfaceClass::Sand
                    },
                    1.0,
                    -bs.shore_distance_m,
                );
            }
        }

        if self.is_capital_corridor {
            let ms = CapitalCorridorMacroField.sample_macro(x_m, z_m);
            let mat = if ms.elevation <= 1.5 {
                SurfaceClass::Sand
            } else if ms.cliff_mask >= 0.45 {
                SurfaceClass::from_relief_material(ms.lithology.default_material())
            } else {
                SurfaceClass::Limestone
            };
            (ms.elevation, mat, ms.wetness, ms.elevation as f32)
        } else {
            let ms = if x_m >= self.pilot_bounds_xz[0]
                && x_m <= self.pilot_bounds_xz[2]
                && z_m >= self.pilot_bounds_xz[1]
                && z_m <= self.pilot_bounds_xz[3]
            {
                self.orography.sample_macro(x_m, z_m)
            } else {
                let r = sample_ridge_system(x_m, z_m, self.seed);
                super::types::MacroSample {
                    elevation: r.elevation_m,
                    ridge_weight: r.ridge_crest_weight,
                    cliff_mask: r.rock_face_sharpness,
                    lithology: r.lithology,
                    fault_offset: r.fault_offset_m,
                    strata_phase: r.strata_phase,
                    slope_2m: r.slope_gradient,
                    slope_6m: r.slope_gradient,
                    wetness: if r.elevation_m <= 2.0 { 0.85 } else { 0.25 },
                    boundary_mode: super::types::BoundaryMode::WalkableBank,
                }
            };
            let mat = if ms.elevation <= 1.5 {
                SurfaceClass::Sand
            } else if ms.cliff_mask >= 0.45 {
                SurfaceClass::from_relief_material(ms.lithology.default_material())
            } else {
                SurfaceClass::MeadowGrass
            };
            (ms.elevation, mat, ms.wetness, ms.elevation as f32)
        }
    }

    fn arch_at(&self, x_m: f64, z_m: f64) -> Option<&ArchFeatureSpec> {
        self.arches.iter().find(|a| {
            x_m >= a.bounds_xz[0]
                && x_m <= a.bounds_xz[2]
                && z_m >= a.bounds_xz[1]
                && z_m <= a.bounds_xz[3]
        })
    }
}

impl SiteSurface for FrozenNaturalSiteSurfaceV7<'_> {
    fn sample(&self, x_q: Q, z_q: Q, _layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
        let x_m = q_to_meters(x_q);
        let z_m = q_to_meters(z_q);
        let (h, material, moisture, shore_dist) = self.raw_elevation_and_material(x_m, z_m);
        let eps = 2.0;
        let hl = self.raw_elevation_and_material(x_m - eps, z_m).0;
        let hr = self.raw_elevation_and_material(x_m + eps, z_m).0;
        let hd = self.raw_elevation_and_material(x_m, z_m - eps).0;
        let hu = self.raw_elevation_and_material(x_m, z_m + eps).0;
        let dx = (hr - hl) / (2.0 * eps);
        let dz = (hu - hd) / (2.0 * eps);
        let nlen = (dx * dx + 1.0 + dz * dz).sqrt().max(1e-6);
        let normal = [(-dx / nlen) as f32, (1.0 / nlen) as f32, (-dz / nlen) as f32];
        let slope = (dx * dx + dz * dz).sqrt() as f32;
        let y_q = meters_to_q(h)?;
        Ok(SiteSample {
            natural_y_q: y_q,
            engineered_y_q: y_q,
            normal,
            slope,
            curvature: 0.0,
            moisture: moisture.clamp(0.0, 1.0),
            road_distance_m: 100.0,
            shore_distance_m: shore_dist,
            material,
            owner_id: 1,
            revision: self.revision_u64,
        })
    }

    fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
        probe.validate()?;
        let x_m = q_to_meters(probe.x_q);
        let z_m = q_to_meters(probe.z_q);
        let sample = self.sample(probe.x_q, probe.z_q, probe.layer)?;

        // Support multi-span natural arch layers when probing underneath an arch roof.
        if let Some(arch) = self.arch_at(x_m, z_m) {
            let floor_q = meters_to_q(arch.walkable_floor_y_m)?;
            let roof_lo_m = arch.walkable_floor_y_m + arch.clear_height_m;
            let roof_lo_q = meters_to_q(roof_lo_m)?;
            let roof_hi_q = meters_to_q(
                arch.upper_deck_y_m
                    .max(roof_lo_m + arch.min_roof_thickness_m),
            )?;
            if probe.start_y_q < roof_lo_q && probe.start_y_q >= floor_q {
                let drop_u64 = probe.start_y_q.abs_diff(floor_q);
                if drop_u64 <= (probe.max_drop_q.0 as u64) {
                    let clear_q = Q(roof_lo_q.0.saturating_sub(floor_q.0).max(0));
                    if clear_q >= probe.min_clearance_q {
                        return Ok(BearingHit {
                            y_q: floor_q,
                            normal: [0.0, 1.0, 0.0],
                            material: SurfaceClass::Limestone,
                            hit_source: BearingSourceKind::NaturalColumn,
                            layer: probe.layer,
                            owner_id: 2,
                            span_index: 0,
                            solid_thickness_q: Q(20_000),
                            clearance_above_q: clear_q,
                            revision: self.revision_u64,
                        });
                    }
                }
            } else if probe.start_y_q >= roof_hi_q {
                let drop_u64 = probe.start_y_q.abs_diff(roof_hi_q);
                if drop_u64 <= (probe.max_drop_q.0 as u64) {
                    return Ok(BearingHit {
                        y_q: roof_hi_q,
                        normal: [0.0, 1.0, 0.0],
                        material: SurfaceClass::Limestone,
                        hit_source: BearingSourceKind::NaturalColumn,
                        layer: probe.layer,
                        owner_id: 2,
                        span_index: 1,
                        solid_thickness_q: Q(roof_hi_q.0.saturating_sub(roof_lo_q.0).max(2_000)),
                        clearance_above_q: Q::MAX,
                        revision: self.revision_u64,
                    });
                }
            }
        }

        if sample.natural_y_q > probe.start_y_q {
            return Err(SiteError::UnsupportedBearing {
                id: format!("s0({},{})", probe.x_q.0, probe.z_q.0),
                reason: "probe start_y_q is embedded beneath frozen S0 surface".to_string(),
            });
        }
        let drop_u64 = probe.start_y_q.abs_diff(sample.natural_y_q);
        if drop_u64 > (probe.max_drop_q.0 as u64) {
            return Err(SiteError::UnsupportedBearing {
                id: format!("s0({},{})", probe.x_q.0, probe.z_q.0),
                reason: "drop exceeds max_drop_q".to_string(),
            });
        }
        Ok(BearingHit {
            y_q: sample.natural_y_q,
            normal: sample.normal,
            material: sample.material,
            hit_source: BearingSourceKind::NaturalColumn,
            layer: probe.layer,
            owner_id: sample.owner_id,
            span_index: 0,
            solid_thickness_q: Q(32_000),
            clearance_above_q: Q::MAX,
            revision: self.revision_u64,
        })
    }
}

fn build_v7_road_sections(
    streets: &StreetGraph,
    bathymetry: &HarborBathymetryGrid,
    bounds: BoundsXZ,
) -> Result<Vec<RoadSection>, SiteError> {
    let mut sections: Vec<RoadSection> = Vec::new();
    let mut seen_ids: BTreeSet<String> = BTreeSet::new();

    // First try direct canonical extraction from solved street edges, sanitizing consecutive
    // duplicate waypoints and skipping surface roads that sit over open submerged water so
    // seabed bathymetry remains untouched beneath harbor water & quay footings.
    if let Ok(raw) = extract_road_sections_from_street_graph(streets) {
        for r in raw {
            let over_water = !r.is_elevated_deck()
                && r.centerline.iter().any(|p| {
                    bathymetry
                        .sample_world(p.x_q.to_meters(), p.z_q.to_meters())
                        .is_some_and(|bs| {
                            bs.water_depth_m > 0.0 || bs.cell_kind == WaterCellKind::QuayDeck
                        })
                });
            if over_water {
                continue;
            }
            if seen_ids.insert(r.id.clone()) {
                sections.push(r);
            }
        }
    } else {
        for edge in &streets.edges {
            if edge.waypoints_q.len() < 2 || !seen_ids.insert(edge.id.clone()) {
                continue;
            }
            let mut clean_pts: Vec<RoadPointQ> = Vec::with_capacity(edge.waypoints_q.len());
            for wp in &edge.waypoints_q {
                let rp = RoadPointQ::new(wp[0], wp[1], wp[2]);
                if let Some(prev) = clean_pts.last() {
                    let dx = rp.x_q.to_meters() - prev.x_q.to_meters();
                    let dz = rp.z_q.to_meters() - prev.z_q.to_meters();
                    if dx.hypot(dz) <= 0.05 {
                        continue;
                    }
                }
                clean_pts.push(rp);
            }
            if clean_pts.len() < 2 {
                continue;
            }
            let is_elevated = edge.layer > 0 || edge.kind == StreetKind::SwitchbackBridge;
            let over_water = !is_elevated
                && clean_pts.iter().any(|p| {
                    bathymetry
                        .sample_world(p.x_q.to_meters(), p.z_q.to_meters())
                        .is_some_and(|bs| {
                            bs.water_depth_m > 0.0 || bs.cell_kind == WaterCellKind::QuayDeck
                        })
                });
            if over_water {
                continue;
            }
            let in_bounds = clean_pts
                .iter()
                .any(|p| bounds.contains_point(PointQ::new(p.x_q, p.z_q)));
            if !in_bounds {
                continue;
            }

            // Compute max segment grade to classify stair vs standard street cleanly.
            let mut max_grade = 0.0_f64;
            for seg in clean_pts.windows(2) {
                let horiz = (seg[1].x_q.to_meters() - seg[0].x_q.to_meters())
                    .hypot(seg[1].z_q.to_meters() - seg[0].z_q.to_meters());
                let dy = (seg[1].y_q.to_meters() - seg[0].y_q.to_meters()).abs();
                if horiz > 1e-6 {
                    max_grade = max_grade.max(dy / horiz);
                }
            }
            if max_grade > 0.495 {
                // Clamp vertical jumps smoothly along steep segments so declared stair grade <= 0.48.
                for i in 1..clean_pts.len() {
                    let prev = clean_pts[i - 1];
                    let curr = clean_pts[i];
                    let horiz = (curr.x_q.to_meters() - prev.x_q.to_meters())
                        .hypot(curr.z_q.to_meters() - prev.z_q.to_meters());
                    let max_dy = horiz * 0.48;
                    let dy = curr.y_q.to_meters() - prev.y_q.to_meters();
                    if dy.abs() > max_dy {
                        let clamped_y = prev.y_q.to_meters() + dy.signum() * max_dy;
                        clean_pts[i].y_q = meters_to_q(clamped_y)?;
                    }
                }
            }
            let kind = if is_elevated {
                StreetKind::SwitchbackBridge
            } else if max_grade > 0.29 || edge.kind == StreetKind::StairStreet {
                StreetKind::StairStreet
            } else {
                edge.kind
            };
            let profile = match kind {
                StreetKind::MainAxis => RoadTransitionProfile::MountainArterial,
                StreetKind::StairStreet => RoadTransitionProfile::FlagstoneAlley,
                StreetKind::SwitchbackBridge => RoadTransitionProfile::RetainingShoulder,
                _ => RoadTransitionProfile::GrassSlope,
            };
            let surface_class = match kind {
                StreetKind::StairStreet => SurfaceClass::AshlarMasonry,
                StreetKind::SwitchbackBridge => SurfaceClass::BridgeMasonry,
                _ => SurfaceClass::CobblePaving,
            };
            let sec = RoadSection {
                id: edge.id.clone(),
                centerline: clean_pts,
                width_q: edge.width_q.max(Q(4_000)),
                transition_width_q: profile.default_transition_width_q(),
                kind,
                profile,
                layer: edge.layer,
                max_walkable_step_q: Q(600),
                max_geologic_slope: 1.15,
                deck_thickness_q: Q(2_500),
                min_under_clearance_q: Q(4_000),
                surface_class,
                conflict_policy: ProtectedConflictPolicy::YieldToProtected,
                owner_id: stable_owner_id(&edge.id),
            };
            if sec.validate().is_ok() {
                sections.push(sec);
            }
        }
    }

    sections.sort_by(|a, b| a.id.cmp(&b.id));
    Ok(sections)
}

fn build_v7_parcel_constraints(
    parcel_sol: &ParcelSolution,
    is_capital_corridor: bool,
    bounds: BoundsXZ,
) -> Result<Vec<ParcelConstraint>, SiteError> {
    let mut constraints: Vec<ParcelConstraint> = Vec::new();
    let mut seen_ids: BTreeSet<String> = BTreeSet::new();

    if let Ok(base_parcels) = parcel_solution_to_constraints(parcel_sol, 2.0) {
        for mut p in base_parcels {
            p.max_cut_depth_q = None;
            p.conflict_policy = ProtectedConflictPolicy::YieldToProtected;
            if let Ok(pb) = BoundsXZ::from_points(&p.footprint) {
                if bounds.intersects(&pb) && seen_ids.insert(p.id.clone()) {
                    constraints.push(p);
                }
            }
        }
    }

    if is_capital_corridor {
        // Canonical Spine Artisan Terrace apron (`z in [-804..-676], x in [96..478]` at 56.0 m)
        // and Acropolis Crown Podium (`z in [-1260..-1022], x in [112..472]` at 136.0 m) unified
        // directly into WP-070-I `GradingPlan` with C2 quintic transitions.
        let spine_id = "v07_capital_spine_artisan_terrace".to_string();
        if seen_ids.insert(spine_id.clone()) {
            let mut spine = ParcelConstraint::new(
                spine_id,
                vec![
                    PointQ::from_meters(96.0, -804.0)?,
                    PointQ::from_meters(478.0, -804.0)?,
                    PointQ::from_meters(478.0, -676.0)?,
                    PointQ::from_meters(96.0, -676.0)?,
                ],
                meters_to_q(56.0)?,
                meters_to_q(20.0)?,
            );
            spine.edge_style = ParcelEdgeStyle::Adaptive;
            spine.surface_class = SurfaceClass::PlinthMasonry;
            spine.max_cut_depth_q = None;
            spine.conflict_policy = ProtectedConflictPolicy::YieldToProtected;
            constraints.push(spine);
        }

        let podium_id = "v07_capital_acropolis_crown_podium".to_string();
        if seen_ids.insert(podium_id.clone()) {
            let mut podium = ParcelConstraint::new(
                podium_id,
                vec![
                    PointQ::from_meters(112.0, -1260.0)?,
                    PointQ::from_meters(472.0, -1260.0)?,
                    PointQ::from_meters(472.0, -1022.0)?,
                    PointQ::from_meters(112.0, -1022.0)?,
                ],
                meters_to_q(136.0)?,
                meters_to_q(24.0)?,
            );
            podium.edge_style = ParcelEdgeStyle::RetainingWall;
            podium.surface_class = SurfaceClass::PlinthMasonry;
            podium.max_cut_depth_q = None;
            podium.conflict_policy = ProtectedConflictPolicy::YieldToProtected;
            constraints.push(podium);
        }
    }

    constraints.sort_by(|a, b| a.id.cmp(&b.id));
    Ok(constraints)
}

fn merge_protected_volumes(
    plan: &ReliefSitePlan,
    spec: &CompositionSpec,
) -> Vec<ProtectedVolume> {
    let mut by_id: BTreeMap<String, ProtectedVolume> = BTreeMap::new();
    for pv in &plan.protected_volumes {
        by_id.insert(pv.id.clone(), pv.clone());
    }
    for pv in &spec.protected_volumes {
        by_id.insert(pv.id.clone(), pv.clone());
    }
    by_id.into_values().collect()
}

fn build_v7_waterfront_spec(
    comp: &CompositionSpec,
    waterfront_v06: &SolvedWaterfront,
    protected_volumes: &[ProtectedVolume],
    expected_revision: u64,
    sluice_override: Option<f32>,
) -> Result<WaterfrontSpec, SiteError> {
    let embedded = embedded_waterfront_plan_v06();
    let mut wf_spec = if embedded.validate_against_composition(comp).is_ok() {
        WaterfrontSpec::from_capital_waterfront_v06(comp, embedded)?
    } else {
        let b = waterfront_v06.bathymetry.bounds_xz;
        let bounds = BoundsXZ::from_meters(b[0], b[1], b[2], b[3])?;
        let cell_size_q = meters_to_q(waterfront_v06.bathymetry.cell_size_m.max(2.0))?;
        let datum_q = meters_to_q(waterfront_v06.water_datum_y_m)?;
        let portal = WaterPortalSpec::new(
            format!("portal_{}", waterfront_v06.waterfront_id),
            WaterPortalKind::HarborChannel,
            PointQ::from_meters(0.5 * (b[0] + b[2]), b[3] - 12.0)?,
            datum_q,
            meters_to_q(32.0)?,
        );
        let mut s = WaterfrontSpec::new(
            waterfront_v06.waterfront_id.clone(),
            bounds,
            cell_size_q,
            datum_q,
            vec![portal],
        );
        s.protected_fluid_volumes = protected_volumes.to_vec();
        s
    };

    wf_spec.expected_revision = Some(expected_revision);
    if let Some(open_frac) = sluice_override {
        for p in &mut wf_spec.seed_portals {
            if p.sluice_controlled {
                p.sluice_open_fraction = open_frac.clamp(0.0, 1.0);
            }
        }
    }
    wf_spec.validate()?;
    Ok(wf_spec)
}

fn resolve_v7_view_constraints(
    spec: &CompositionSpec,
    explicit: &[ViewConstraint],
) -> Vec<ViewConstraint> {
    if !explicit.is_empty() {
        return explicit.to_vec();
    }
    if spec.region_id == "capital_h3_acropolis_corridor_v06" {
        return vec![ViewConstraint::h3_canonical()];
    }
    let from_spec: Vec<ViewConstraint> = spec
        .visual_corridors
        .iter()
        .map(ViewConstraint::from_corridor)
        .collect();
    if from_spec.is_empty() {
        vec![ViewConstraint::h3_canonical()]
    } else {
        from_spec
    }
}

fn build_fallback_citadel_support_model(
    citadel: &SolvedCitadelCluster,
) -> Result<(Vec<CitadelStructure>, Vec<SupportLink>), SiteError> {
    let b = citadel.bounds_xz;
    let bedrock_poly = vec![
        PointQ::from_meters(b[0] - 8.0, b[1] - 8.0)?,
        PointQ::from_meters(b[2] + 8.0, b[1] - 8.0)?,
        PointQ::from_meters(b[2] + 8.0, b[3] + 8.0)?,
        PointQ::from_meters(b[0] - 8.0, b[3] + 8.0)?,
    ];
    let plinth_poly = vec![
        PointQ::from_meters(b[0], b[1])?,
        PointQ::from_meters(b[2], b[1])?,
        PointQ::from_meters(b[2], b[3])?,
        PointQ::from_meters(b[0], b[3])?,
    ];
    let bedrock_y_q = meters_to_q(118.0)?;
    let plinth_top_q = meters_to_q(136.0)?;
    let structures = vec![
        CitadelStructure {
            id: V07_STRUCTURAL_ROOT_ID.to_string(),
            role: CitadelStructureRole::BedrockSubstrate,
            support_tier: CitadelSupportTier::Bedrock,
            asset_id: "c8_lnd_boulder_windbreak_hollow".to_string(),
            landmark_id: None,
            locked_identity: false,
            footprint_polygon: bedrock_poly.clone(),
            bearing_polygon: bedrock_poly,
            base_y_q: meters_to_q(0.0)?,
            top_y_q: bedrock_y_q,
            scale_xyz: [1.0, 1.0, 1.0],
            scale_policy: citadel::ScalePolicy::Uniform,
            modular_assembly: citadel::ModularAssemblySpec::single_unit(None),
            arcade_plinth_ref: None,
        },
        CitadelStructure {
            id: format!("{}_main_plinth", citadel.cluster_id),
            role: CitadelStructureRole::MainPlinth,
            support_tier: CitadelSupportTier::MountainCityMainPlinth,
            asset_id: "mc10_switchback_overlook_platform".to_string(),
            landmark_id: None,
            locked_identity: false,
            footprint_polygon: plinth_poly.clone(),
            bearing_polygon: plinth_poly.clone(),
            base_y_q: bedrock_y_q,
            top_y_q: plinth_top_q,
            scale_xyz: [1.0, 1.0, 1.0],
            scale_policy: citadel::ScalePolicy::Uniform,
            modular_assembly: citadel::ModularAssemblySpec::modular(1.0, 4, 2, 4, None),
            arcade_plinth_ref: None,
        },
    ];
    let links = vec![SupportLink {
        child_id: format!("{}_main_plinth", citadel.cluster_id),
        parent_id: V07_STRUCTURAL_ROOT_ID.to_string(),
        bearing_polygon: plinth_poly,
        socket_y_q: bedrock_y_q,
        kind: SupportKind::BedrockAnchor,
    }];
    Ok((structures, links))
}

/// Adapter letting `habitat_community::generate_community_v07` ground vegetation directly on
/// `WP-070-I` [`GradingPlan`].
struct GradingSurfaceQueryAdapter<'a> {
    grading: &'a GradingPlan,
    protected: &'a [ProtectedVolume],
    protected_aabbs: Vec<[f64; 4]>,
}

impl<'a> GradingSurfaceQueryAdapter<'a> {
    fn new(grading: &'a GradingPlan, protected: &'a [ProtectedVolume]) -> Self {
        let protected_aabbs = protected
            .iter()
            .map(|pv| pv.geometry.bounds_xz(pv.clearance_m))
            .collect();
        Self {
            grading,
            protected,
            protected_aabbs,
        }
    }
}

impl SurfaceQuery for GradingSurfaceQueryAdapter<'_> {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        let x_q = meters_to_q(x).ok()?;
        let z_q = meters_to_q(z).ok()?;
        let start_y_q = meters_to_q(y).ok()?;
        let max_drop_q = meters_to_q(max_drop_m.max(0.0)).ok()?;
        let min_clear_q = meters_to_q(required_clearance_m.max(0.0)).ok()?;
        let probe = BearingProbe::new(
            x_q,
            z_q,
            start_y_q,
            max_drop_q,
            min_clear_q,
            SurfaceLayer::Bearing,
            0,
        );
        if let Ok(hit) = self.grading.bearing_below(probe) {
            return Some(SurfaceHit {
                y_q: hit.y_q,
                span_index: hit.span_index,
                material: hit.material.to_relief_material(),
                owner_id: hit.owner_id as u32,
                flags: SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING,
                clearance_above_q: hit.clearance_above_q,
                normal_approx: hit.normal,
            });
        }
        let s = CapitalCorridorMacroField.sample_macro(x, z);
        let y_q = meters_to_q(s.elevation).ok()?;
        let drop = y - s.elevation;
        if drop < -1e-4 || drop > max_drop_m + 1e-4 {
            return None;
        }
        Some(SurfaceHit {
            y_q,
            span_index: 0,
            material: ReliefMaterialId::FOREST_DUFF,
            owner_id: 1,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
            clearance_above_q: Q::MAX,
            normal_approx: [0.0, 1.0, 0.0],
        })
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        let x_q = meters_to_q(x).ok()?;
        let z_q = meters_to_q(z).ok()?;
        if let Ok(sample) = self.grading.sample(x_q, z_q, SurfaceLayer::Bearing) {
            return Some(SurfaceHit {
                y_q: sample.engineered_y_q,
                span_index: 0,
                material: sample.material.to_relief_material(),
                owner_id: sample.owner_id as u32,
                flags: SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING,
                clearance_above_q: Q::MAX,
                normal_approx: sample.normal,
            });
        }
        let s = CapitalCorridorMacroField.sample_macro(x, z);
        let y_q = meters_to_q(s.elevation).ok()?;
        Some(SurfaceHit {
            y_q,
            span_index: 0,
            material: ReliefMaterialId::FOREST_DUFF,
            owner_id: 1,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
            clearance_above_q: Q::MAX,
            normal_approx: [0.0, 1.0, 0.0],
        })
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        let (Ok(x_q), Ok(z_q)) = (meters_to_q(x), meters_to_q(z)) else {
            return Vec::new();
        };
        if let Ok(col) = self.grading.column_spans_at_xz_q(x_q, z_q, SurfaceLayer::Bearing) {
            return col.spans().to_vec();
        }
        Vec::new()
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        self.protected
            .iter()
            .zip(&self.protected_aabbs)
            .any(|(pv, b)| {
                !(x < b[0] - 1e-9 || x > b[2] + 1e-9 || z < b[1] - 1e-9 || z > b[3] + 1e-9)
                    && pv.contains_point(x, y, z)
            })
    }
}

fn default_v7_ridge_anchor_coords() -> Vec<(String, [f64; 2])> {
    vec![
        ("band1_east_harbor_cape".to_string(), [520.0, -380.0]),
        ("band1_near_nw_spur".to_string(), [-420.0, -440.0]),
        ("band2_mid_east_flank".to_string(), [760.0, -1040.0]),
        ("band2_mid_west_flank".to_string(), [-720.0, -980.0]),
        ("band3_east_alpine_massif".to_string(), [1450.0, -2100.0]),
        ("band3_far_north_cordillera".to_string(), [180.0, -2850.0]),
        ("band3_nw_sovereign_peak".to_string(), [-640.0, -2450.0]),
    ]
}

fn build_v7_surface_channel_probes(
    grading: &GradingPlan,
    water_domain: &WaterDomain,
    spec: &CompositionSpec,
) -> Result<Vec<SiteSurfaceChannelProbe>, SiteError> {
    let b = grading.bounds.to_meters();
    let cx = 0.5 * (b[0] + b[2]);
    let cz = 0.5 * (b[1] + b[3]);
    let mut candidates: Vec<(String, [f64; 2])> = vec![
        ("site_center".to_string(), [cx, cz]),
        ("harbor_shore_band".to_string(), [0.0, -280.0]),
        ("market_terrace".to_string(), [-120.0, -460.0]),
        ("spine_artisan_terrace".to_string(), [240.0, -740.0]),
        ("acropolis_podium".to_string(), [260.0, -1120.0]),
    ];
    if let Some(first_st) = spec.street_frontages.first() {
        if let Some(pt) = first_st.polyline_xz.first() {
            candidates.push(("primary_street_anchor".to_string(), *pt));
        }
    }

    let mut probes = Vec::new();
    for (id, pt) in candidates {
        let pq = PointQ::from_meters(pt[0], pt[1])?;
        if !grading.bounds.contains_point(pq) {
            continue;
        }
        let sample = grading.sample(pq.x_q, pq.z_q, SurfaceLayer::Engineered)?;
        let mut cover = grading.sample_ground_cover(pq.x_q, pq.z_q)?;
        if let Some(ws) = water_domain.sample_world(pt[0], pt[1]) {
            cover.runoff = cover.runoff.max(ws.wetness_01).clamp(0.0, 1.0);
            cover = cover.clamped_finite()?;
        }
        let slope_rad = sample.slope.atan().clamp(0.0, std::f32::consts::FRAC_PI_2);
        let packed = encode_ground_cover(&cover, sample.normal, slope_rad)?;
        validate_packed_channels(packed.custom0, packed.custom1)?;
        let wsum: f32 = packed.custom1.iter().sum();
        let err = (wsum - 1.0).abs();

        // Also cross-verify direct `encode_surface` consistency on the same coordinates.
        let ms = CapitalCorridorMacroField.sample_macro(pt[0], pt[1]);
        let direct_surf = sample_surface(
            pt[0],
            sample.engineered_y_q.to_meters(),
            pt[1],
            sample.material.to_relief_material(),
            &ms,
            sample.moisture,
            sample.normal,
        );
        let direct_packed = encode_surface(&direct_surf);
        validate_packed_channels(direct_packed.custom0, direct_packed.custom1)?;

        probes.push(SiteSurfaceChannelProbe {
            id,
            point_xz: pq,
            surface_class: sample.material,
            ground_cover: cover,
            packed,
            weight_sum_error: err,
        });
    }
    probes.sort_by(|a, b| a.id.cmp(&b.id));
    Ok(probes)
}

fn build_v7_refinement_profile(
    grading: &GradingPlan,
    water_domain: &WaterDomain,
    buildings: &[SolvedBuildingEnvelope],
    view: RefinementView,
    budget: &RefinementBudget,
) -> Result<SiteRefinementProfile, SiteError> {
    let mut probe_pts: Vec<(String, [f64; 2], f32, Option<f32>, bool)> = Vec::new();
    // 1. Near-field flat paving directly in front of camera (proves flat-paving micro-detail).
    let near_pt = [view.camera_pos_m[0] + 6.0, view.camera_pos_m[2] - 6.0];
    probe_pts.push(("near_flat_paving".to_string(), near_pt, 0.0, Some(1.0), true));

    // 2. First solved building contact corner.
    if let Some(first_bld) = buildings.first() {
        if let Some(corner) = first_bld.envelope.footprint_xz.first() {
            probe_pts.push(("building_contact_edge".to_string(), *corner, 0.65, Some(0.25), false));
        }
    }

    // 3. First shoreline contour segment midpoint.
    if let Some(seg) = water_domain.contour_segments.first() {
        let mid = [
            0.5 * (seg.a_xz_m[0] + seg.b_xz_m[0]),
            0.5 * (seg.a_xz_m[1] + seg.b_xz_m[1]),
        ];
        probe_pts.push(("shoreline_contour".to_string(), mid, 0.45, None, false));
    }

    // 4. Primary road curb sample.
    if let Some(road) = grading.roads.first() {
        if let Some(rp) = road.centerline.first() {
            probe_pts.push((
                "road_curb_anchor".to_string(),
                [rp.x_q.to_meters(), rp.z_q.to_meters()],
                0.35,
                None,
                true,
            ));
        }
    }

    let mut probes = Vec::new();
    let mut eligible_count = 0usize;
    let mut flat_paving_eligible_count = 0usize;
    let mut max_priority_score = 0.0_f32;
    let mut finest_target_cell_size_m = 4.0_f32;

    for (id, pt, dh, contact_d, force_paved) in probe_pts {
        let pq = PointQ::from_meters(pt[0], pt[1])?;
        let mut cell = if grading.bounds.contains_point(pq) {
            let sample = grading.sample(pq.x_q, pq.z_q, SurfaceLayer::Engineered)?;
            SurfaceCell::from_site_sample(pt[0], pt[1], 0.5, dh, &sample, contact_d)
        } else {
            SurfaceCell::new([pt[0], 10.0, pt[1]], 0.5, dh)
        };
        if force_paved {
            cell = cell.with_paved(true).with_surface_class(SurfaceClass::CobblePaving);
        }
        let prio = score_refinement(&cell, &view, budget);
        if prio.eligible {
            eligible_count += 1;
        }
        if prio.flat_paving_candidate && prio.eligible {
            flat_paving_eligible_count += 1;
        }
        if prio.priority_score > max_priority_score {
            max_priority_score = prio.priority_score;
        }
        if prio.target_cell_size_m < finest_target_cell_size_m {
            finest_target_cell_size_m = prio.target_cell_size_m;
        }
        probes.push(SiteRefinementProbe {
            id,
            cell,
            priority: prio,
        });
    }
    probes.sort_by(|a, b| a.id.cmp(&b.id));

    Ok(SiteRefinementProfile {
        view,
        probes,
        eligible_count,
        flat_paving_eligible_count,
        max_priority_score,
        finest_target_cell_size_m,
    })
}

fn build_v7_refinement_budget(options: &SurfaceTileOptionsV7) -> RefinementBudget {
    if options.budget_tris == 0 {
        return RefinementBudget::zero_budget();
    }
    let tier_l = options.quality_tier.trim().to_ascii_lowercase();
    let high_or_ultra = matches!(tier_l.as_str(), "high" | "ultra");
    let want_hero_0625 = high_or_ultra
        && (options.in_focus_band
            || options
                .target_voxel_size_m
                .is_some_and(|v| v.is_finite() && v <= MIN_HERO_FOCUS_VOXEL_M + 1e-4));

    if want_hero_0625 {
        let mut b = RefinementBudget::v07_focus_hero(
            options.budget_tris,
            options.budget_tris.max(250_000),
        );
        b.projected_total_tris = options.projected_total_tris;
        b.viewport_height_px = options.viewport_height_px.clamp(360.0, 4320.0);
        b.fov_y_deg = options.fov_y_deg.clamp(15.0, 140.0);
        return b;
    }

    let min_vox = if high_or_ultra { 0.125_f32 } else { 0.25_f32 };
    let near_r = match tier_l.as_str() {
        "low" => 48.0_f32,
        "medium" | "med" => 64.0_f32,
        "ultra" => 128.0_f32,
        _ => 96.0_f32,
    };
    RefinementBudget {
        max_triangles: options.budget_tris,
        max_total_tris: options.budget_tris.max(250_000),
        projected_total_tris: options.projected_total_tris,
        min_voxel_size_m: min_vox,
        max_refined_voxel_size_m: 0.25,
        viewport_height_px: options.viewport_height_px.clamp(360.0, 4320.0),
        fov_y_deg: options.fov_y_deg.clamp(15.0, 140.0),
        distance_bands: vec![
            DistanceResolutionBand {
                max_distance_m: (near_r * 0.45).clamp(20.0, 56.0),
                target_cell_size_m: min_vox,
            },
            DistanceResolutionBand {
                max_distance_m: near_r,
                target_cell_size_m: 0.25,
            },
            DistanceResolutionBand {
                max_distance_m: 160.0,
                target_cell_size_m: 0.50,
            },
            DistanceResolutionBand {
                max_distance_m: 300.0,
                target_cell_size_m: 1.00,
            },
        ],
        ..RefinementBudget::default()
    }
}

#[allow(clippy::too_many_arguments)]
fn build_terrain_migration_report(
    policy: TerrainMigrationPolicy,
    source_generator_version: u32,
    target_generator_version: u32,
    source_terrain_revision: u64,
    active_terrain_revision: u64,
    preserved_legacy_terrain: bool,
    migrated: bool,
    migration_available: bool,
    preserved_edit_count: usize,
    grading_plan: &GradingPlan,
    water_domain: &WaterDomain,
    entity_anchors: &[SavedEntityAnchor],
) -> Result<TerrainMigrationReport, SiteError> {
    let mut deltas: Vec<TerrainRevisionDelta> = Vec::new();
    let mut relocations: Vec<SafeLandingRelocation> = Vec::new();

    if migrated {
        // 1. Emit versioned terrain deltas across every graded node whose elevation or material
        //    changed between frozen legacy `S0` and new v0.7 `Bearing`/`Engineered` terrain
        //    (capped deterministically to representative changed tiles/anchors for bounded size).
        let step_q = grading_plan.config.sample_step_q.0;
        let mut seen_tile_delta: BTreeSet<(i32, i32)> = BTreeSet::new();
        for iz in 0..grading_plan.nz {
            let gz = grading_plan.origin_gz + (iz as i64);
            let z_q = Q(gz.saturating_mul(step_q));
            let z_m = q_to_meters(z_q);
            for ix in 0..grading_plan.nx {
                let gx = grading_plan.origin_gx + (ix as i64);
                let x_q = Q(gx.saturating_mul(step_q));
                let x_m = q_to_meters(x_q);
                let node = &grading_plan.nodes[iz * grading_plan.nx + ix];
                let dy = Q(node.engineered_y_q.0.saturating_sub(node.natural_y_q.0));
                if dy.0.unsigned_abs() < 20 && node.engineered_material == node.natural_material {
                    continue;
                }
                let (tx, tz) = world_xz_to_tile(x_m, z_m);
                if !seen_tile_delta.insert((tx, tz)) {
                    continue;
                }
                deltas.push(TerrainRevisionDelta {
                    delta_id: format!("delta_v{V07_SITE_GENERATOR_VERSION}_{tx}_{tz}"),
                    tile_x: tx,
                    tile_z: tz,
                    sample_xz: PointQ::new(x_q, z_q),
                    from_y_q: node.natural_y_q,
                    to_y_q: node.engineered_y_q,
                    delta_y_q: dy,
                    from_material: node.natural_material,
                    to_material: node.engineered_material,
                    reason: format!("cross_section:{:?}", node.cross_section),
                });
            }
        }

        // Also record exact deltas at every saved entity anchor position!
        for anchor in entity_anchors {
            let ax_q = meters_to_q(anchor.position_xyz[0])?;
            let az_q = meters_to_q(anchor.position_xyz[2])?;
            let pt = PointQ::new(ax_q, az_q);
            if grading_plan.bounds.contains_point(pt) {
                let nat = grading_plan.sample(ax_q, az_q, SurfaceLayer::Natural)?;
                let eng = grading_plan.sample(ax_q, az_q, SurfaceLayer::Bearing)?;
                let dy = Q(eng.engineered_y_q.0.saturating_sub(nat.natural_y_q.0));
                let (tx, tz) = world_xz_to_tile(anchor.position_xyz[0], anchor.position_xyz[2]);
                deltas.push(TerrainRevisionDelta {
                    delta_id: format!("anchor_delta_{}", anchor.entity_id),
                    tile_x: tx,
                    tile_z: tz,
                    sample_xz: pt,
                    from_y_q: nat.natural_y_q,
                    to_y_q: eng.engineered_y_q,
                    delta_y_q: dy,
                    from_material: nat.material,
                    to_material: eng.material,
                    reason: format!("entity_anchor:{}", anchor.role),
                });
            }
        }
        deltas.sort_by(|a, b| a.delta_id.cmp(&b.delta_id));

        // 2. Compute safe dry grounded landing relocation for every player / NPC anchor.
        let mut sorted_anchors: Vec<&SavedEntityAnchor> = entity_anchors.iter().collect();
        sorted_anchors.sort_by(|a, b| a.entity_id.cmp(&b.entity_id));
        for anchor in sorted_anchors {
            relocations.push(resolve_safe_entity_landing(anchor, grading_plan, water_domain)?);
        }
    } else {
        // Legacy revision preserved (or same-revision load): keep entity positions untouched!
        let mut sorted_anchors: Vec<&SavedEntityAnchor> = entity_anchors.iter().collect();
        sorted_anchors.sort_by(|a, b| a.entity_id.cmp(&b.entity_id));
        for anchor in sorted_anchors {
            relocations.push(SafeLandingRelocation {
                entity_id: anchor.entity_id.clone(),
                role: anchor.role.clone(),
                original_xyz: anchor.position_xyz,
                safe_landing_xyz: anchor.position_xyz,
                vertical_shift_m: 0.0,
                horizontal_shift_m: 0.0,
                relocated: false,
                bearing_source: BearingSourceKind::NaturalColumn,
                clearance_above_m: anchor.required_clearance_m.max(2.0),
                reason: if preserved_legacy_terrain {
                    "preserved_legacy_terrain_revision".to_string()
                } else {
                    "unchanged_same_revision".to_string()
                },
            });
        }
    }

    let mut h = Sha256::new();
    h.update(b"SEED_TERRAIN_MIGRATION_V07\0");
    h.update(&source_generator_version.to_le_bytes());
    h.update(&target_generator_version.to_le_bytes());
    h.update(&source_terrain_revision.to_le_bytes());
    h.update(&active_terrain_revision.to_le_bytes());
    h.update(&[
        u8::from(preserved_legacy_terrain),
        u8::from(migrated),
        u8::from(migration_available),
    ]);
    h.update(&(deltas.len() as u64).to_le_bytes());
    for d in &deltas {
        h.update(d.delta_id.as_bytes());
        h.update(&d.sample_xz.x_q.0.to_le_bytes());
        h.update(&d.sample_xz.z_q.0.to_le_bytes());
        h.update(&d.from_y_q.0.to_le_bytes());
        h.update(&d.to_y_q.0.to_le_bytes());
    }
    h.update(&(relocations.len() as u64).to_le_bytes());
    for r in &relocations {
        h.update(r.entity_id.as_bytes());
        h.update(&[u8::from(r.relocated), r.bearing_source.as_u8()]);
        for &c in &r.safe_landing_xyz {
            h.update(&((c * 1000.0).round() as i64).to_le_bytes());
        }
    }
    let digest_hex = digest_to_hex(&h.finalize());

    Ok(TerrainMigrationReport {
        policy,
        source_generator_version,
        target_generator_version,
        source_terrain_revision,
        active_terrain_revision,
        preserved_legacy_terrain,
        migrated,
        migration_available,
        preserved_edit_count,
        delta_version: V07_TERRAIN_DELTA_SCHEMA_VERSION,
        deltas,
        relocations,
        digest_hex,
    })
}

fn resolve_safe_entity_landing(
    anchor: &SavedEntityAnchor,
    grading_plan: &GradingPlan,
    water_domain: &WaterDomain,
) -> Result<SafeLandingRelocation, SiteError> {
    let min_clear_q = meters_to_q(anchor.required_clearance_m.max(0.0))?;
    let expected_rev = grading_plan.revision.combined_revision_u64();

    let try_column = |cx: f64, cz: f64| -> Option<(BearingHit, f64)> {
        if water_domain.is_connected_water_at(cx, cz) {
            return None;
        }
        let x_q = meters_to_q(cx).ok()?;
        let z_q = meters_to_q(cz).ok()?;
        if !grading_plan.bounds.contains_point(PointQ::new(x_q, z_q)) {
            return None;
        }
        let s = grading_plan.sample(x_q, z_q, SurfaceLayer::Bearing).ok()?;
        let top_y_m = s.engineered_y_q.to_meters();
        // Probe from above whichever is higher (original height or new surface + 4 m) to guarantee
        // an entity is never left buried inside raised terrain or floating above carved terrain.
        let start_y_m = anchor.position_xyz[1].max(top_y_m) + 4.0;
        let start_y_q = meters_to_q(start_y_m).ok()?;
        let probe = BearingProbe::new(
            x_q,
            z_q,
            start_y_q,
            Q(128_000),
            min_clear_q,
            SurfaceLayer::Bearing,
            0,
        )
        .with_expected_revision(expected_rev);
        let hit = query_verified_bearing(grading_plan, probe, &anchor.entity_id, true).ok()?;
        let clear_m = if hit.clearance_above_q == Q::MAX {
            100.0
        } else {
            hit.clearance_above_q.to_meters()
        };
        if hit.material.is_structural_bearing() && clear_m >= anchor.required_clearance_m - 1e-4 {
            Some((hit, clear_m))
        } else {
            None
        }
    };

    // 1. Try exact saved XZ column first (vertical snap only).
    if let Some((hit, clear_m)) = try_column(anchor.position_xyz[0], anchor.position_xyz[2]) {
        let safe_y = hit.y_q.to_meters();
        let dy = safe_y - anchor.position_xyz[1];
        let relocated = dy.abs() > 0.025;
        return Ok(SafeLandingRelocation {
            entity_id: anchor.entity_id.clone(),
            role: anchor.role.clone(),
            original_xyz: anchor.position_xyz,
            safe_landing_xyz: [anchor.position_xyz[0], safe_y, anchor.position_xyz[2]],
            vertical_shift_m: dy,
            horizontal_shift_m: 0.0,
            relocated,
            bearing_source: hit.hit_source,
            clearance_above_m: clear_m,
            reason: if relocated {
                "vertical_reground_to_v07_bearing".to_string()
            } else {
                "already_grounded_within_25mm".to_string()
            },
        });
    }

    // 2. Deterministic spiral search for nearest dry, clear, authoritative landing point.
    let max_r = anchor.max_relocation_radius_m.max(4.0);
    let mut r = 1.0_f64;
    while r <= max_r + 1e-6 {
        for dir_idx in 0..16 {
            let ang = (dir_idx as f64) * std::f64::consts::TAU / 16.0;
            let cx = anchor.position_xyz[0] + r * ang.cos();
            let cz = anchor.position_xyz[2] + r * ang.sin();
            if let Some((hit, clear_m)) = try_column(cx, cz) {
                let safe_y = hit.y_q.to_meters();
                return Ok(SafeLandingRelocation {
                    entity_id: anchor.entity_id.clone(),
                    role: anchor.role.clone(),
                    original_xyz: anchor.position_xyz,
                    safe_landing_xyz: [cx, safe_y, cz],
                    vertical_shift_m: safe_y - anchor.position_xyz[1],
                    horizontal_shift_m: r,
                    relocated: true,
                    bearing_source: hit.hit_source,
                    clearance_above_m: clear_m,
                    reason: "horizontal_spiral_relocation_to_dry_authoritative_bearing".to_string(),
                });
            }
        }
        r += if r < 8.0 { 1.0 } else { 2.0 };
    }

    Err(SiteError::UnsupportedBearing {
        id: anchor.entity_id.clone(),
        reason: format!(
            "no dry authoritative landing point found within {:.1} m of ({:.2}, {:.2}, {:.2})",
            max_r, anchor.position_xyz[0], anchor.position_xyz[1], anchor.position_xyz[2]
        ),
    })
}

fn normalize_dir3(v: [f32; 3]) -> [f32; 3] {
    let len = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    if len.is_finite() && len > 1e-6 {
        [v[0] / len, v[1] / len, v[2] / len]
    } else {
        [0.0, 0.0, -1.0]
    }
}

fn compute_site_solution_v7_digest(
    spec: &CompositionSpec,
    sol: &SiteSolutionV7,
) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(V07_SITE_PIPELINE_DOMAIN_TAG);
    h.update(&sol.generator_version.to_le_bytes());
    h.update(&sol.revision.canonical_digest());
    h.update(&spec.canonical_digest());
    h.update(&sol.grading_plan.canonical_digest());
    h.update(&street_graph_digest(&sol.climbing_streets));
    h.update(&sol.waterfront_v06.canonical_digest());
    h.update(&sol.water_domain.canonical_digest());
    h.update(&sol.urban_blocks.digest);

    let mut all_links: Vec<SupportLink> = Vec::with_capacity(
        sol.bearing_graph.links.len() + sol.citadel_support_links.len(),
    );
    all_links.extend(sol.bearing_graph.links.iter().cloned());
    all_links.extend(sol.citadel_support_links.iter().cloned());
    h.update(&compute_site_contract_digest(
        &sol.revision,
        &sol.building_seats,
        &all_links,
        &sol.canopy_patches,
    ));

    h.update(&sol.bearing_graph_report.digest);
    h.update(&(sol.foundation_plans.len() as u64).to_le_bytes());
    for fp in &sol.foundation_plans {
        h.update(&fp.digest);
    }
    h.update(&(sol.rejected_building_seats.len() as u64).to_le_bytes());
    for rej in &sol.rejected_building_seats {
        h.update(rej.placement_id.as_bytes());
        h.update(rej.error_code.as_bytes());
    }

    h.update(&arcade_runs_digest(&sol.arcade_runs));
    h.update(&sol.citadel.digest);
    h.update(sol.citadel_support_report.digest_hex.as_bytes());
    h.update(&sol.rock_formations.canonical_digest());

    h.update(&(sol.habitat_communities_v07.len() as u64).to_le_bytes());
    for hc in &sol.habitat_communities_v07 {
        h.update(hc.base.community_id.as_bytes());
        h.update(&(hc.strata_instances.len() as u64).to_le_bytes());
        h.update(&hc.canopy_patch.canonical_digest());
    }
    h.update(&(sol.ridge_anchors.len() as u64).to_le_bytes());
    for ra in &sol.ridge_anchors {
        h.update(ra.id.as_bytes());
        h.update(&((ra.sample.elevation_m * 1000.0).round() as i64).to_le_bytes());
        h.update(&ra.sample.peak_silhouette_id.to_le_bytes());
        h.update(&[ra.sample.silhouette_layer_band, u8::from(ra.sample.hard_edge_normal_split)]);
    }
    h.update(&(sol.surface_channel_probes.len() as u64).to_le_bytes());
    for sp in &sol.surface_channel_probes {
        h.update(sp.id.as_bytes());
        for c in sp.packed.custom0 {
            h.update(&((c * 10_000.0).round() as i32).to_le_bytes());
        }
        for c in sp.packed.custom1 {
            h.update(&((c * 10_000.0).round() as i32).to_le_bytes());
        }
    }
    h.update(&(sol.refinement_profile.probes.len() as u64).to_le_bytes());
    for rp in &sol.refinement_profile.probes {
        h.update(rp.id.as_bytes());
        h.update(&((rp.priority.priority_score * 1000.0).round() as i32).to_le_bytes());
        h.update(&rp.priority.desired_subdiv.to_le_bytes());
    }
    h.update(sol.migration_report.digest_hex.as_bytes());
    h.finalize()
}

#[cfg(test)]
mod tile_stream_perf_tests {
    use super::*;

    #[test]
    fn greyharbor_tile_packet_and_sample_support_determinism_and_perf() {
        let plan = parse_relief_site_plan_json(include_str!(
            "../../../../godot/data/capital_relief_v05.json"
        ))
        .unwrap();
        let spec = CompositionSpec::from_json_str(include_str!(
            "../../../../godot/data/capital_composition_v06.json"
        ))
        .unwrap();

        let pipe = ReliefWorldPipeline::new_with_world_landforms(20261221, plan, true).unwrap();
        let site = pipe
            .solve_site_v7(
                &spec,
                &SiteOptions {
                    strict_all_building_seats: true,
                    ..Default::default()
                },
            )
            .unwrap();
        pipe.install_site_v7(Arc::new(site)).unwrap();

        // 1. 9 build_tile_packet calls (3x3 around Greyharbor spawn (-324, -468), LOD 0 center + LOD 1 ring).
        let (cx, cz) = world_xz_to_tile(-324.0, -468.0);
        let t_tiles0 = Instant::now();
        let mut tile_digests = Vec::with_capacity(9);
        let mut tile_tris = Vec::with_capacity(9);
        for dz in -1..=1 {
            for dx in -1..=1 {
                let tx = cx + dx;
                let tz = cz + dz;
                let lod = if dx == 0 && dz == 0 { 0 } else { 1 };
                let nbrs = if lod == 0 {
                    NeighborLods {
                        west: Some(1),
                        east: Some(1),
                        north: Some(1),
                        south: Some(1),
                    }
                } else {
                    NeighborLods::same(lod)
                };
                let out = pipe.build_tile_packet_with_timing(tx, tz, lod, nbrs);
                tile_digests.push((tx, tz, lod, digest_to_hex(&out.packet.digest)));
                tile_tris.push(out.packet.indices.len() / 3);
            }
        }
        let tiles_cold_ms = t_tiles0.elapsed().as_secs_f64() * 1000.0;

        // Also test a 3x3 all-LOD-0 batch on a fresh pipeline (stress-tests full LOD-0 column + mesher!).
        let plan2 = parse_relief_site_plan_json(include_str!(
            "../../../../godot/data/capital_relief_v05.json"
        ))
        .unwrap();
        let pipe_l0 = ReliefWorldPipeline::new_with_world_landforms(20261221, plan2, true).unwrap();
        let site2 = pipe_l0
            .solve_site_v7(
                &spec,
                &SiteOptions {
                    strict_all_building_seats: true,
                    ..Default::default()
                },
            )
            .unwrap();
        pipe_l0.install_site_v7(Arc::new(site2)).unwrap();
        let t_l0 = Instant::now();
        let mut l0_hash = Sha256::new();
        for dz in -1..=1 {
            for dx in -1..=1 {
                let out = pipe_l0.build_tile_packet_with_timing(
                    cx + dx,
                    cz + dz,
                    0,
                    NeighborLods::same(0),
                );
                l0_hash.update(&out.packet.digest);
            }
        }
        let l0_9tiles_ms = t_l0.elapsed().as_secs_f64() * 1000.0;
        let l0_combined_hex = digest_to_hex(&l0_hash.finalize());

        // 2. 25 sample_support calls across Greyharbor urban corridors on a fresh pipeline (cold tiles!).
        let plan3 = parse_relief_site_plan_json(include_str!(
            "../../../../godot/data/capital_relief_v05.json"
        ))
        .unwrap();
        let pipe_sup = ReliefWorldPipeline::new_with_world_landforms(20261221, plan3, true).unwrap();
        let site3 = pipe_sup
            .solve_site_v7(
                &spec,
                &SiteOptions {
                    strict_all_building_seats: true,
                    ..Default::default()
                },
            )
            .unwrap();
        pipe_sup.install_site_v7(Arc::new(site3)).unwrap();

        let t_sup0 = Instant::now();
        let mut sup_hash = Sha256::new();
        let mut hit_count = 0usize;
        for iz in 0..5 {
            for ix in 0..5 {
                let wx = -380.0 + (ix as f64) * 55.0;
                let wz = -600.0 + (iz as f64) * 55.0;
                let hit = pipe_sup.sample_support(wx, 180.0, wz, 220.0, 1.8);
                if let Some(h) = hit {
                    hit_count += 1;
                    sup_hash.update(&[1]);
                    sup_hash.update(&h.y_q.0.to_le_bytes());
                    sup_hash.update(&h.span_index.to_le_bytes());
                    sup_hash.update(&h.material.0.to_le_bytes());
                    sup_hash.update(&h.owner_id.to_le_bytes());
                    sup_hash.update(&h.flags.to_le_bytes());
                    sup_hash.update(&h.clearance_above_q.0.to_le_bytes());
                } else {
                    sup_hash.update(&[0]);
                }
            }
        }
        let sup_cold_ms = t_sup0.elapsed().as_secs_f64() * 1000.0;
        let sup_hex = digest_to_hex(&sup_hash.finalize());

        let mut mixed_hash = Sha256::new();
        for (_, _, _, hex) in &tile_digests {
            mixed_hash.update(hex.as_bytes());
        }
        let mixed_hex = digest_to_hex(&mixed_hash.finalize());

        eprintln!(
            "PERF_BENCH_TILE_STREAM mixed_9tiles={:.1}ms l0_9tiles={:.1}ms sample_support_25={:.1}ms (hits={})",
            tiles_cold_ms, l0_9tiles_ms, sup_cold_ms, hit_count
        );
        eprintln!(
            "PERF_BENCH_DIGESTS mixed_9={mixed_hex} l0_9={l0_combined_hex} sup_25={sup_hex}"
        );
        assert_eq!(tile_digests.len(), 9);
        assert!(hit_count >= 20, "expected >=20 support hits across Greyharbor, got {hit_count}");
        // Bit-exact SHA-256 golden digests captured prior to Part 2 streaming/support optimization:
        assert_eq!(
            mixed_hex,
            "22df37c815cd8b2f7593140dcf7c192e11e6651b25c8d514e2b0c6fa5741e8dc",
            "mixed_9tiles MeshPacket SHA-256 digest drifted!"
        );
        assert_eq!(
            l0_combined_hex,
            "2b4b17b6e26a2844e22545e0b7788c0ab0ee4909d493eabe69619bb34b2ad710",
            "l0_9tiles MeshPacket SHA-256 digest drifted!"
        );
        assert_eq!(
            sup_hex,
            "47716b37bd9ca976b500a0d3caf90c8af5148b46e8de77a802a74ab650cc7650",
            "sample_support_25 SHA-256 digest drifted!"
        );
    }
}
