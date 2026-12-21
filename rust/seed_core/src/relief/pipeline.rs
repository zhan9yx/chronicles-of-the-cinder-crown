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

use std::collections::{BTreeMap, HashMap, VecDeque};
use std::sync::{Arc, RwLock};
use std::time::Instant;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::columns::{
    TerrainEditOp, build_columns_with_context, edit_intrudes_protected, parse_relief_site_plan_v05,
};
use super::density::{ArchFeatureSpec, DensityContext, SeaCaveSpec, build_density_context};
use super::foundation::{
    MacroFieldSurfaceQuery, PlinthGeometrySpec, solve_all_plinths_with_geometry,
};
use super::mesher::{NeighborColumns, mesh_tile, pack_surface_material_channels};
use super::orography::OrographyField;
use super::parcels::solve_parcels;
use super::retaining::{RetainingWallDetail, build_retaining_runs_with_details};
use super::stitch::{TileEdge, stitch_lod_border};
use super::streets::solve_streets;
use super::surface::{make_mesher_material_callback, sample_surface};
use super::types::{
    BuildingBindingSpec, ColumnTile, HabitatZoneSpec, LegacyTerraceCut, LithologyId, MacroField,
    MeshPacket, ParcelSolution, PlinthKind, PlinthSolution, ProtectedVolume, ReliefError,
    ReliefMaterialId, ReliefSitePlan, RetainingWallRun, Sha256, SolidSpan, StreetGraph, StreetKind,
    SurfaceHit, SurfaceQuery, TerrainRevision, ViewCorridorSpec, digest_to_hex,
    point_to_segment_distance_2d,
};
use super::watershed::{MACRO_WATERSHED_SIZE_M, MacroWatershed, solve_macro_watershed};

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
    tile_x: i32,
    tile_z: i32,
    lod: u8,
    neighbor_lods: [u8; 4],
}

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
    city: Arc<CitySolution>,
    city_json_cached: String,
    macro_watersheds: RwLock<BTreeMap<(i32, i32), Arc<MacroWatershed>>>,
    edit_state: RwLock<EditState>,
    column_cache: RwLock<BTreeMap<(i32, i32, u8), Arc<ColumnTile>>>,
    mesh_cache: RwLock<BTreeMap<MeshCacheKey, Arc<MeshPacket>>>,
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
        plan.validate()?;
        let canonical_plan = normalize_v05_preset_foundation_rules(&plan.canonicalized());
        canonical_plan.validate()?;

        let initial_revision = canonical_plan.make_revision(0, 1);

        // 1. Macro Orography (`WP-050-D`).
        let field = OrographyField::new(seed, canonical_plan.clone());

        // 2. Macro Watershed covering the plan bounds (`WP-050-E`, 1024 m x 1024 m @ 8 m).
        let mut macro_map: BTreeMap<(i32, i32), Arc<MacroWatershed>> = BTreeMap::new();
        let min_mtx = (canonical_plan.bounds_xz[0] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let max_mtx = (canonical_plan.bounds_xz[2] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let min_mtz = (canonical_plan.bounds_xz[1] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        let max_mtz = (canonical_plan.bounds_xz[3] / MACRO_WATERSHED_SIZE_M).floor() as i32;
        for mtz in min_mtz..=max_mtz {
            for mtx in min_mtx..=max_mtx {
                let ws = solve_macro_watershed(mtx, mtz, &[], &field, &canonical_plan);
                macro_map.insert((mtx, mtz), Arc::new(ws));
            }
        }

        // 3. Climbing streets, stairs, and multi-layer bridges (`WP-050-G`).
        let streets = solve_streets(&canonical_plan, &field);

        // 4. Micro-terraced hillside parcels (`WP-050-F`).
        let parcels = solve_parcels(&canonical_plan, &field, &streets);

        // 5. Adaptive rotated-footprint masonry plinths & retaining walls (`WP-050-K`).
        let macro_query =
            MacroFieldSurfaceQuery::with_protected_volumes(&field, &canonical_plan.protected_volumes);
        let plinth_pairs = solve_all_plinths_with_geometry(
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

        // 6. 3D geological density context: cliffs, overhangs, arches, sea caves (`WP-050-I`).
        let density_ctx = build_density_context(seed, &canonical_plan, Some(&streets));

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
        let city_json_cached =
            serde_json::to_string(&city).map_err(|err| ReliefError::JsonError {
                reason: err.to_string(),
            })?;

        Ok(Self {
            seed,
            plan: canonical_plan,
            field,
            density_ctx,
            city: Arc::new(city),
            city_json_cached,
            macro_watersheds: RwLock::new(macro_map),
            edit_state: RwLock::new(EditState {
                revision: initial_revision,
                edits: Vec::new(),
            }),
            column_cache: RwLock::new(BTreeMap::new()),
            mesh_cache: RwLock::new(BTreeMap::new()),
        })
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

    /// Return the pre-serialized deterministic JSON payload of [`CitySolution`].
    #[inline]
    pub fn city_solution_json(&self) -> &str {
        &self.city_json_cached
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
        let solved = Arc::new(solve_macro_watershed(mtx, mtz, &[], &self.field, &self.plan));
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
        {
            0
        } else {
            1
        }
    }

    /// Build or fetch a cached multi-span [`ColumnTile`] at `(tile_x, tile_z, lod)` for the live revision.
    pub fn get_column_tile(&self, tile_x: i32, tile_z: i32, lod: u8) -> Arc<ColumnTile> {
        let (rev, edits) = self.snapshot_edit_state();
        self.get_or_build_column_tile(tile_x, tile_z, lod.min(MAX_TILE_LOD), rev, &edits)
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

        let key = MeshCacheKey {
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
        let center = self.get_or_build_column_tile(tile_x, tile_z, clamped_lod, rev, &edits);
        let west_same = self.get_or_build_column_tile(tile_x - 1, tile_z, clamped_lod, rev, &edits);
        let east_same = self.get_or_build_column_tile(tile_x + 1, tile_z, clamped_lod, rev, &edits);
        let north_same = self.get_or_build_column_tile(tile_x, tile_z - 1, clamped_lod, rev, &edits);
        let south_same = self.get_or_build_column_tile(tile_x, tile_z + 1, clamped_lod, rev, &edits);

        let neighbors = NeighborColumns::cardinal(
            Some(west_same.as_ref()),
            Some(east_same.as_ref()),
            Some(north_same.as_ref()),
            Some(south_same.as_ref()),
        );

        // 2. Semantic triplanar material callback backed by Orography + MacroWatershed (`WP-050-L`).
        let tile_center_x = (f64::from(tile_x) + 0.5) * TILE_SPAN_M;
        let tile_center_z = (f64::from(tile_z) + 0.5) * TILE_SPAN_M;
        let macro_ws = self.macro_watershed_for_world(tile_center_x, tile_center_z);
        let mat_cb = make_mesher_material_callback(&self.field, Some(&macro_ws.tile));

        // 3. Greedy multi-span meshing + single-source-of-truth collider emission (`WP-050-J`).
        let mut packet = mesh_tile(center.as_ref(), clamped_lod, &neighbors, Some(&mat_cb));

        // 4. Cross-LOD border stitching on every cardinal edge facing a strictly coarser neighbor.
        let edge_specs = [
            (TileEdge::West, tile_x - 1, tile_z, resolved_nbrs[0]),
            (TileEdge::East, tile_x + 1, tile_z, resolved_nbrs[1]),
            (TileEdge::North, tile_x, tile_z - 1, resolved_nbrs[2]),
            (TileEdge::South, tile_x, tile_z + 1, resolved_nbrs[3]),
        ];
        for (edge, nx, nz, nbr_lod) in edge_specs {
            if nbr_lod > clamped_lod {
                let coarse_nbr = self.get_or_build_column_tile(nx, nz, nbr_lod, rev, &edits);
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
        let (tx, tz) = world_xz_to_tile(x, z);
        let lod = self.canonical_support_lod(tx, tz);
        let tile = self.get_column_tile(tx, tz, lod);
        tile.support_below(x, y, z, max_drop_m, clearance_m)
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
            col_cache.retain(|&(tx, tz, _), _| {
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
        build_adaptive_horizon_ring_mesh(
            &self.field,
            &self.plan,
            self.revision(),
            ring_idx.clamp(1, 3),
            camera_pos,
            options,
        )
    }

    // -----------------------------------------------------------------------
    // Internal Cache Helpers
    // -----------------------------------------------------------------------

    fn snapshot_edit_state(&self) -> (TerrainRevision, Vec<TerrainEditOp>) {
        let guard = self.edit_state.read().expect("edit_state lock poisoned");
        (guard.revision, guard.edits.clone())
    }

    fn get_or_build_column_tile(
        &self,
        tile_x: i32,
        tile_z: i32,
        lod: u8,
        rev: TerrainRevision,
        edits: &[TerrainEditOp],
    ) -> Arc<ColumnTile> {
        let key = (tile_x, tile_z, lod);
        if let Some(cached) = self
            .column_cache
            .read()
            .expect("column_cache lock poisoned")
            .get(&key)
            .filter(|t| t.revision == rev)
            .cloned()
        {
            return cached;
        }

        let (cell_size_m, cells_per_side) = lod_grid_params(lod);
        let tile_center_x = (f64::from(tile_x) + 0.5) * TILE_SPAN_M;
        let tile_center_z = (f64::from(tile_z) + 0.5) * TILE_SPAN_M;
        let macro_ws = self.macro_watershed_for_world(tile_center_x, tile_center_z);

        let tile = Arc::new(build_columns_with_context(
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
        ));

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
            cache.insert(key, Arc::clone(&tile));
        }

        tile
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
        let (tx, tz) = world_xz_to_tile(x, z);
        let lod = self.canonical_support_lod(tx, tz);
        let tile = self.get_column_tile(tx, tz, lod);
        tile.highest_walkable(x, z)
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        if !x.is_finite() || !z.is_finite() {
            return Vec::new();
        }
        let (tx, tz) = world_xz_to_tile(x, z);
        let lod = self.canonical_support_lod(tx, tz);
        let tile = self.get_column_tile(tx, tz, lod);
        tile.spans_at(x, z)
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        if !x.is_finite() || !y.is_finite() || !z.is_finite() {
            return false;
        }
        if self.plan.is_point_protected(x, y, z) {
            return true;
        }
        let (tx, tz) = world_xz_to_tile(x, z);
        let lod = self.canonical_support_lod(tx, tz);
        let tile = self.get_column_tile(tx, tz, lod);
        tile.is_protected(x, y, z)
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

/// Authoritative built outer Capital terraces from `capital_site_plan.json` (excluding open seabed & wilderness),
/// ensuring Horizon Rings 1-2 NEVER poke green terrain triangles through vertical grey stone city walls.
const CAPITAL_OUTER_TERRACE_FOOTPRINTS: &[([f64; 4], f64)] = &[
    ([-460.0, -64.0, 460.0, 24.0], 0.0),      // t0_seawall_apron
    ([-660.0, -260.0, -460.0, -40.0], 0.0),   // t0_west_locks_quay
    ([-460.0, -265.0, -140.0, -64.0], 2.0),   // t0_west_wharf_deck
    ([140.0, -265.0, 460.0, -64.0], 2.0),     // t0_east_quay_deck
    ([300.0, -92.0, 430.0, -8.0], 4.0),       // t0_east_bastion_pad
    ([-220.0, -520.0, 780.0, -296.0], 12.0),  // t1_port_market_terrace
    ([-620.0, -660.0, -280.0, -600.0], 38.0), // t2_lower_aqueduct_bank
    ([-700.0, -740.0, -570.0, -640.0], 44.0), // t2_west_cliff_forge
    ([-610.0, -930.0, -260.0, -830.0], 50.0), // t2_upper_aqueduct_bank
    ([-210.0, -800.0, 80.0, -520.0], 42.0),   // t2_guild_terrace_west
    ([80.0, -800.0, 480.0, -520.0], 44.0),    // t2_spine_switchback_deck
    ([480.0, -780.0, 780.0, -520.0], 40.0),   // t2_east_cove_terrace
    ([60.0, -1020.0, 720.0, -800.0], 78.0),   // t3_inner_rampart_terrace
    ([-220.0, -1060.0, 60.0, -820.0], 86.0),  // t3_merchant_crescent_deck
    ([120.0, -1220.0, 470.0, -1030.0], 136.0), // t4_acropolis_civic_plaza
    ([260.0, -1360.0, 440.0, -1220.0], 148.0), // t5_high_reservoir_deck
    ([470.0, -1280.0, 660.0, -1090.0], 152.0), // t5_eastern_keep_bailey
];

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

    let is_capital_world = plan.region_id == "hydromill_mountain_pilot"
        || plan.base_plan.contains("capital_site_plan");
    if ring_idx <= 2 && is_capital_world {
        let pad_m = if ring_idx == 1 { 6.0 } else { 8.0 };
        for &(raw, top_y) in CAPITAL_OUTER_TERRACE_FOOTPRINTS {
            out.push(HorizonTerraceExclusion {
                raw_bounds: raw,
                padded_bounds: [
                    raw[0] - pad_m,
                    raw[1] - pad_m,
                    raw[2] + pad_m,
                    raw[3] + pad_m,
                ],
                top_y_m: Some(top_y),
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
/// ZERO horizontal contour striping — natural multi-scale granite/slate crags + slope-aware high snowcaps).
fn pure_horizon_albedo(
    wx: f64,
    wz: f64,
    normal: [f32; 3],
    weights: [f32; 4],
    lithology: LithologyId,
    wetness: f32,
    y_m: f32,
) -> ([f32; 4], f32) {
    // Channel layout from `surface.rs`:
    // [0] grass_turf, [1] rock_strata, [2] damp_earth_moss, [3] cobble_sand_snow
    let grass_rgb = if y_m > 120.0 {
        [0.32_f32, 0.40, 0.23]
    } else {
        [0.27_f32, 0.44, 0.21]
    };
    let rock_rgb = match lithology {
        LithologyId::Granite => [0.51, 0.53, 0.57],
        LithologyId::Basalt => [0.27, 0.29, 0.33],
        LithologyId::Sandstone => [0.62, 0.52, 0.40],
        LithologyId::Shale => [0.39, 0.41, 0.46],
        LithologyId::Scree => [0.46, 0.45, 0.44],
        LithologyId::CoastalCliff => [0.54, 0.52, 0.48],
        LithologyId::Alluvium => [0.43, 0.39, 0.33],
        LithologyId::Limestone => [0.56, 0.55, 0.51],
    };
    let moss_earth_rgb = [0.23_f32, 0.33, 0.19];

    // Multi-scale non-periodic rocky crag variation (rotated axes, strictly ZERO periodic sin(y) bands).
    let rx = wx * 0.81915 - wz * 0.57358;
    let rz = wx * 0.57358 + wz * 0.81915;
    let crag_coarse = horizon_vnoise(wx + 41.0, wz - 73.0, 145.0) as f32;
    let crag_mid = horizon_vnoise(rx + f64::from(y_m) * 0.22, rz - f64::from(y_m) * 0.18, 46.0) as f32;
    let crag_mix = (0.58 * crag_coarse + 0.42 * crag_mid).clamp(0.0, 1.0);

    // Slope-aware high-altitude alpine snowcap starting cleanly at y >= 260 m (modulated by ridge & north aspect).
    let north_aspect = (-normal[2]).clamp(0.0, 1.0);
    let steep_w = 1.0 - horizon_smoothstep(0.50, 0.86, f64::from(normal[1])) as f32;
    let ridge_jitter = (crag_coarse - 0.5) * 32.0 + (crag_mid - 0.5) * 16.0;
    let eff_snowline = 260.0 - north_aspect * 28.0 + steep_w * 72.0 + ridge_jitter;
    let snow_w = (horizon_smoothstep(
        f64::from(eff_snowline - 22.0),
        f64::from(eff_snowline + 48.0),
        f64::from(y_m),
    ) * horizon_smoothstep(0.40, 0.72, f64::from(normal[1]))) as f32;

    let special_rgb = if y_m <= 5.5 {
        // Coastal sand/shingle.
        [0.72_f32, 0.66, 0.54]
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

    // Blend sloped granite/slate grey-blue crag rock on high mountain walls (y > 110 m).
    let alpine_rock_w =
        steep_w * (horizon_smoothstep(105.0, 220.0, f64::from(y_m)) as f32) * 0.52;
    let slate_r = 0.40 + 0.19 * crag_mix;
    let slate_g = 0.43 + 0.18 * crag_mix;
    let slate_b = 0.48 + 0.17 * crag_mix;
    r = r * (1.0 - alpine_rock_w) + slate_r * alpine_rock_w;
    g = g * (1.0 - alpine_rock_w) + slate_g * alpine_rock_w;
    b = b * (1.0 - alpine_rock_w) + slate_b * alpine_rock_w;

    // Subtle organic surface variation across ridges & valleys.
    let var_mul = 0.93 + 0.14 * crag_mix;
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

    // Active city exclusion rectangles covering BOTH the pilot box AND all built outer Capital terraces
    // on Rings 1-2 so zero green Horizon triangles ever poke through outer grey stone city walls.
    let excl_rects = build_horizon_exclusions(plan, options, ring_idx);

    let screen_h = options.screen_height_px.clamp(360.0, 4320.0);
    let fov_y_rad = options.fov_y_deg.clamp(25.0, 120.0).to_radians();
    let proj_scale = screen_h / (2.0 * (0.5 * fov_y_rad).tan());
    let err_thresh = options.error_threshold_px.clamp(0.4, 12.0);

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
            if straddles_excl && step > excl_refine_step {
                split = true;
            } else if straddles_hole && step > spec.base_land_step_m * 4.0 {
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

                    // Depth-progressive screen-space error threshold keeps total Ring 1-3 geometry
                    // inside the <= 120k triangle budget while preserving sharp 2 m / 4-8 m / 12-24 m
                    // cliffs, ridges, peaks, and coastlines where silhouette curvature matters most.
                    let level_thresh = match k.depth {
                        0 => err_thresh * 0.65,
                        1 => err_thresh * 1.25,
                        2 => err_thresh * 2.20,
                        _ => err_thresh * 3.80,
                    };

                    if e_px > level_thresh {
                        split = true;
                    } else if crosses_coast && step > spec.base_land_step_m * 2.0 {
                        split = true;
                    } else if is_steep_cliff && step > spec.base_land_step_m && e_px > level_thresh * 0.65 {
                        split = true;
                    } else if is_high_peak && step > spec.min_step_m * 2.0 {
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

        // Use ring-constant finite-difference baseline `fine_step` so vertex normals, semantic
        // weights, and un-fogged albedo are strictly invariant to quadtree depth and camera distance
        // (zero normal popping when recentering, zero distance-dependent vertex fog baking).
        let nd = fine_step.clamp(1.0, 12.0);
        let _ = normal_step_m;
        let h_w = field.sample_elevation_only(wx - nd, wz);
        let h_e = field.sample_elevation_only(wx + nd, wz);
        let h_n = field.sample_elevation_only(wx, wz - nd);
        let h_s = field.sample_elevation_only(wx, wz + nd);
        let nx = -((h_e - h_w) / (2.0 * nd)) as f32;
        let nz = -((h_s - h_n) / (2.0 * nd)) as f32;
        let nlen = (nx * nx + 1.0 + nz * nz).sqrt();
        let normal = [nx / nlen, 1.0 / nlen, nz / nlen];

        let base_mat = if y_m >= 260.0 && normal[1] > 0.58 {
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
        let (col, snow_w) =
            pure_horizon_albedo(wx, wz, normal, c1, surf.lithology, surf.wetness, y_m as f32);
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
            let diag_a = (y00 - y11).abs();
            let diag_b = (y10 - y01).abs();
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
