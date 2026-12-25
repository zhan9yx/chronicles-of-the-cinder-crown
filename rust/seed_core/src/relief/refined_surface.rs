//! Adaptive near-field `0.0625-0.25 m` hard-edged voxel surface refinement mesher (`WP-060-K`,
//! upgraded in `WP-070-O` for view-error priority scoring, flat paving micro-detail, seating/road/
//! shoreline weighting, `<= 16 mm` walkable visual parity, and strict net triangle delta budgeting).
//!
//! Bridges the scale discontinuity between `0.25-1.0 m` multi-span terrain columns and `0.0625 m`
//! sculpted architecture / foliage by selectively refining high-priority near-field features
//! (cliff edges, building seating contacts, street curbs, shorelines, terrace steps, rock ledges,
//! and bounded near-field flat paved/plaza zones) down to `0.0625-0.25 m` hard-edged voxel facets
//! while keeping distant terrain and generic flat interiors greedy-merged.
//!
//! Core guarantees:
//! - Canonical v0.7 screen-space / architectural priority scoring (Astra Plan Section 5.3):
//!   `E_px = f_y * effective_delta_h / max(d, 1)`
//!   `P = E_px * (1 + 2 * C_edge + 1.5 * C_contact + C_road + C_shore)`
//!   exposed via [`score_refinement`].
//! - Bounded near-field flat paved/plaza micro-detail candidates (flagstone courses, curbs,
//!   drainage channels, worn stone edges) using global world-coordinate deterministic hashing.
//! - Hard-edged voxel aesthetic: every refined facet preserves flat axis-aligned normals and crisp
//!   90-degree voxel ledges/notches/curbstone steps (never smoothed into marching-cubes clay).
//! - Strict topological watertightness: conforming perimeter fans at refined/unrefined cell
//!   transitions, unified multi-cell cliff relief runs with 3-rule closure (front, ledge/soffit,
//!   cheek walls), exact border locking for `stitch.rs`, and spatial-hashed T-junction sealing.
//! - Authoritative walkable integrity: preserves `collider_tris` bit-for-bit from authoritative
//!   multi-span columns, clamps all walkable visual top relief strictly within `<= 16 mm` (`0.016 m`),
//!   never intrudes downward into arch/bridge headroom, and leaves protected/water-channel beds exact.
//! - Canonical `WP-070-H` surface channel encoding: all generated, inherited, fallback, and
//!   T-junction-interpolated vertices route through `surface::encode_surface` /
//!   `surface::canonicalize_packed_channels`.
//! - Deterministic strict net triangle delta budget compliance:
//!   `projected_total - old_tile_tris + new_tile_tris <= budget.max_total_tris`
//!   with graceful subdivision degradation (`0.0625 -> 0.125 -> 0.25 m`) and zero triangle truncation.

use std::cmp::Ordering;
use std::collections::{BTreeMap, HashMap};

use serde::{Deserialize, Serialize};

use super::super::composition_spec::RockFormationSpec;
use super::super::site_contract::{
    SiteSample, SiteSurface, SurfaceClass, SurfaceLayer, V07_WALKABLE_VISUAL_ERROR_MAX_Q,
};
use super::super::stitch::{TileEdge, stitch_lod_border};
use super::super::surface::{
    canonicalize_packed_channels, default_surface_sample, encode_surface,
};
use super::super::types::{
    ColumnSpans, ColumnTile, MeshPacket, Q, ReliefMaterialId, SolidSpan, SpanFlags,
    SurfaceMaterialSample, meters_to_q, point_in_polygon_xz,
};
use super::{AO_LEVEL_FACTOR, NeighborColumns, material_base_rgb};

/// Authoritative v0.7.0 hard safety ceiling on vertical deviation between refined visual walkable
/// surfaces and the authoritative walkable collision surface (`16 mm = 0.016 m = 32 Q`).
pub const V07_MAX_WALKABLE_VISUAL_DEVIATION_M: f32 =
    (V07_WALKABLE_VISUAL_ERROR_MAX_Q.0 as f32) * 0.0005;

/// Hard safety ceiling on vertical deviation between refined visual walkable surfaces and the
/// authoritative walkable collision surface (`16 mm = 0.016 m`, matching `V07_WALKABLE_VISUAL_ERROR_MAX_Q`).
pub const MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M: f32 = V07_MAX_WALKABLE_VISUAL_DEVIATION_M;

/// Finest supported hero focus-band voxel refinement edge length (`0.0625 m`, 1/16 m architecture grid).
pub const MIN_HERO_FOCUS_VOXEL_M: f32 = 0.0625;

/// Default near-field voxel refinement edge length (`0.125 m`, backward-compatible default).
pub const MIN_NEAR_FIELD_VOXEL_M: f32 = 0.125;

/// Upper bound of the near-field hero refinement band (`0.25 m`).
pub const MAX_NEAR_FIELD_VOXEL_M: f32 = 0.25;

/// Default screen-space error threshold in pixels aligned with Astra v0.6/v0.7 (`P95 <= 2 px`).
pub const DEFAULT_ERROR_THRESHOLD_PX: f32 = 2.0;

/// Default global projected triangle ceiling aligned with `WP-070-D` (`250_000` triangles).
pub const DEFAULT_MAX_TOTAL_TRIS: usize = 250_000;

/// Default maximum distance in meters where completely flat paved/plaza cells qualify for bounded
/// micro-detail refinement (flagstones, drainage channels, worn stone edges).
pub const DEFAULT_FLAT_PAVING_MAX_DISTANCE_M: f32 = 24.0;

/// Default virtual micro-relief height amplitude (`12 mm <= 16 mm`) used to score flat paved/plaza
/// micro-detail cells so they receive bounded non-zero priority rather than scoring zero.
pub const DEFAULT_FLAT_PAVING_VIRTUAL_DELTA_H_M: f32 = 0.012;

/// Minimum screen-space error threshold in pixels for bounded flat paving micro-detail candidates.
const FLAT_PAVING_MIN_SCREEN_ERROR_PX: f32 = 0.25;

/// Safety margin subtracted from `V07_MAX_WALKABLE_VISUAL_DEVIATION_M` (`0.5 mm`) so single-precision
/// `y_auth + dy` arithmetic stays strictly `<= 16 mm` (`0.016 m`) even at high world elevations.
const WALKABLE_F32_HEADROOM_M: f32 = 0.0005;

const DEGEN_AREA_SQ_EPS: f32 = 1e-10;
const MICRO_STEP_EPS: f32 = 1e-3;
const SEMANTIC_QUANT_STEPS: f32 = 16.0;
const MAX_CLIFF_STRATA_ROWS: usize = 16;

// ---------------------------------------------------------------------------
// Public Contracts: Distance Bands, Budget, Feature Kind, Topology & Report
// ---------------------------------------------------------------------------

/// Distance-tiered target cell resolution band matching Astra v0.6 Section 4.2.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct DistanceResolutionBand {
    /// Maximum distance from the observer/focus point in meters for this band.
    pub max_distance_m: f32,
    /// Target sub-voxel edge resolution in meters (e.g. `0.125`, `0.25`, `0.5`, `1.0`).
    pub target_cell_size_m: f32,
}

/// Deterministic screen-error parameters and strict net triangle delta budget for
/// [`score_refinement`] and [`refine_surface`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RefinementBudget {
    /// Hard upper bound on total visual triangles in the returned [`MeshPacket`].
    /// If the input packet already exceeds this ceiling, refinement adds `0` triangles
    /// and returns the packet safely intact.
    pub max_triangles: usize,
    /// Optional cap on additional visual triangles added strictly by refinement.
    pub max_added_triangles: Option<usize>,
    /// Global projected triangle ceiling across all resident/staged tiles (`WP-070-O`).
    /// Replacement tiles strictly enforce:
    /// `projected_total - old_tile_tris + new_tile_tris <= max_total_tris`.
    pub max_total_tris: usize,
    /// Current global projected triangle total prior to replacing this tile (`0` defaults to
    /// local tile accounting bounded by `min(max_triangles, max_total_tris)`).
    pub projected_total_tris: usize,
    /// Minimum permitted sub-voxel edge size in meters (clamped to `>= 0.0625 m`).
    pub min_voxel_size_m: f32,
    /// Maximum sub-voxel size targeted in the near-field hero band (default `0.25 m`).
    pub max_refined_voxel_size_m: f32,
    /// Screen-space error threshold in pixels above which boundary cells qualify for refinement.
    pub error_threshold_px: f32,
    /// Viewport height in pixels used to compute focal length `f_y`.
    pub viewport_height_px: f32,
    /// Vertical field of view in degrees used to compute focal length `f_y`.
    pub fov_y_deg: f32,
    /// Weight `w_h` on local elevation step `Delta_h`.
    pub weight_height_step: f32,
    /// Weight `w_c` on local curvature term `kappa * s^2`.
    pub weight_curvature: f32,
    /// Weight `w_s` on silhouette / cliff-rim / curb error `e_silhouette`.
    pub weight_silhouette: f32,
    /// Maximum vertical offset allowed on walkable top surfaces in meters.
    /// Hard-clamped internally strictly `<= 0.016 m` (`16 mm`, `V07_MAX_WALKABLE_VISUAL_DEVIATION_M`).
    pub max_walkable_deviation_m: f32,
    /// Maximum horizontal inward voxel relief depth on vertical cliff/rock/curb walls in meters.
    pub max_cliff_relief_depth_m: f32,
    /// Ordered distance bands mapping camera distance to target sub-voxel size.
    pub distance_bands: Vec<DistanceResolutionBand>,
    /// Minimum distance clamp `d_min` in meters for legacy `evaluate_surface_error_field` scaling.
    pub min_distance_clamp_m: f32,
    /// Enable crisp hard-edged walkable edge micro-faceting (curb copings, terrace nosing, cliff rims)
    /// strictly within `<= 16 mm`.
    pub refine_walkable_edges: bool,
    /// Enable crisp hard-edged `0.0625-0.25 m` geological strata & masonry relief on vertical faces.
    pub refine_cliff_faces: bool,
    /// Enable crisp hard-edged `0.0625-0.25 m` underside vault/overhang ledge articulation (strictly upward).
    pub refine_rock_ledges: bool,
    /// Enable bounded near-field micro-detail refinement on completely flat paved/plaza zones
    /// (flagstones, curbs, drainage channels, worn stone edges) strictly within `<= 16 mm`.
    pub refine_flat_paving: bool,
    /// Maximum observer distance in meters within which completely flat paved/plaza cells qualify
    /// for bounded micro-detail refinement (default `24.0 m`).
    pub flat_paving_max_distance_m: f32,
    /// Virtual micro-relief amplitude in meters (`<= 0.016 m`) for flat paved/plaza scoring.
    pub flat_paving_virtual_delta_h_m: f32,
    /// Maximum fraction `[0.0, 1.0]` of available tile refinement budget reserved/capped for flat
    /// paved micro-detail when competing with structural cliff/seating/curb/shore cells (default `0.35`).
    pub flat_paving_budget_share: f32,
}

impl Default for RefinementBudget {
    fn default() -> Self {
        Self {
            max_triangles: 48_000,
            max_added_triangles: None,
            max_total_tris: DEFAULT_MAX_TOTAL_TRIS,
            projected_total_tris: 0,
            min_voxel_size_m: MIN_NEAR_FIELD_VOXEL_M,
            max_refined_voxel_size_m: MAX_NEAR_FIELD_VOXEL_M,
            error_threshold_px: DEFAULT_ERROR_THRESHOLD_PX,
            viewport_height_px: 1080.0,
            fov_y_deg: 60.0,
            weight_height_step: 0.45,
            weight_curvature: 0.65,
            weight_silhouette: 0.85,
            max_walkable_deviation_m: V07_MAX_WALKABLE_VISUAL_DEVIATION_M,
            max_cliff_relief_depth_m: 0.25,
            distance_bands: vec![
                DistanceResolutionBand {
                    max_distance_m: 20.0,
                    target_cell_size_m: 0.125,
                },
                DistanceResolutionBand {
                    max_distance_m: 55.0,
                    target_cell_size_m: 0.25,
                },
                DistanceResolutionBand {
                    max_distance_m: 140.0,
                    target_cell_size_m: 0.50,
                },
                DistanceResolutionBand {
                    max_distance_m: 300.0,
                    target_cell_size_m: 1.00,
                },
            ],
            min_distance_clamp_m: 2.0,
            refine_walkable_edges: true,
            refine_cliff_faces: true,
            refine_rock_ledges: true,
            refine_flat_paving: true,
            flat_paving_max_distance_m: DEFAULT_FLAT_PAVING_MAX_DISTANCE_M,
            flat_paving_virtual_delta_h_m: DEFAULT_FLAT_PAVING_VIRTUAL_DELTA_H_M,
            flat_paving_budget_share: 0.35,
        }
    }
}

impl RefinementBudget {
    /// Construct a near-field hero refinement budget with an explicit per-tile triangle ceiling.
    pub fn near_field_hero(max_triangles: usize) -> Self {
        Self {
            max_triangles,
            max_total_tris: max_triangles.max(DEFAULT_MAX_TOTAL_TRIS),
            ..Self::default()
        }
    }

    /// Construct a v0.7 multi-scale focus budget aligned with Astra Plan Section 5.3:
    /// `0-12 m -> 0.0625 m`, `12-40 m -> 0.125 m`, `40-100 m -> 0.25 m`, `100-300 m -> 0.50 m`.
    pub fn v07_focus_hero(max_tile_tris: usize, max_total_tris: usize) -> Self {
        Self {
            max_triangles: max_tile_tris,
            max_total_tris,
            min_voxel_size_m: MIN_HERO_FOCUS_VOXEL_M,
            max_refined_voxel_size_m: MAX_NEAR_FIELD_VOXEL_M,
            max_walkable_deviation_m: V07_MAX_WALKABLE_VISUAL_DEVIATION_M,
            distance_bands: vec![
                DistanceResolutionBand {
                    max_distance_m: 12.0,
                    target_cell_size_m: 0.0625,
                },
                DistanceResolutionBand {
                    max_distance_m: 40.0,
                    target_cell_size_m: 0.125,
                },
                DistanceResolutionBand {
                    max_distance_m: 100.0,
                    target_cell_size_m: 0.25,
                },
                DistanceResolutionBand {
                    max_distance_m: 300.0,
                    target_cell_size_m: 0.50,
                },
            ],
            min_distance_clamp_m: 1.0,
            ..Self::default()
        }
    }

    /// Attach explicit global projected triangle accounting for strict net-delta enforcement:
    /// `projected_total - old_tile_tris + new_tile_tris <= max_total_tris`.
    pub fn with_net_delta_budget(
        mut self,
        max_total_tris: usize,
        projected_total_tris: usize,
    ) -> Self {
        self.max_total_tris = max_total_tris;
        self.projected_total_tris = projected_total_tris;
        self
    }

    /// Construct a strict zero-addition budget that must leave the input packet unmodified.
    pub fn zero_budget() -> Self {
        Self {
            max_triangles: 0,
            max_added_triangles: Some(0),
            max_total_tris: 0,
            projected_total_tris: 0,
            ..Self::default()
        }
    }

    /// Compute the strict upper bound on `new_tile_tris` for replacing a tile of `old_tile_tris`
    /// under BOTH per-tile caps (`max_triangles`, `max_added_triangles`) AND global net triangle
    /// delta accounting:
    /// `projected_total - old_tile_tris + new_tile_tris <= self.max_total_tris`.
    pub fn effective_max_tile_tris(
        &self,
        old_tile_tris: usize,
        projected_total_tris: usize,
    ) -> usize {
        if self.max_triangles == 0 || self.max_total_tris == 0 {
            return 0;
        }
        let added_cap = self.max_added_triangles.unwrap_or(usize::MAX);
        let local_cap = self
            .max_triangles
            .min(old_tile_tris.saturating_add(added_cap));
        let other_tiles_tris = projected_total_tris.saturating_sub(old_tile_tris);
        let net_global_cap = self.max_total_tris.saturating_sub(other_tiles_tris);
        local_cap.min(net_global_cap)
    }

    /// Compute sanitized vertical pixel focal length `f_y = H / (2 * tan(fov_y / 2))`.
    pub fn focal_length_px(&self) -> f32 {
        let vh = if self.viewport_height_px.is_finite() && self.viewport_height_px > 1.0 {
            self.viewport_height_px
        } else {
            1080.0
        };
        let fov = if self.fov_y_deg.is_finite() {
            self.fov_y_deg.clamp(10.0, 150.0)
        } else {
            60.0
        };
        let half_tan = (fov.to_radians() * 0.5).tan().max(1e-4);
        vh / (2.0 * half_tan)
    }

    /// Resolve the sanitized target voxel size in meters for a given distance `dist_m`.
    pub fn target_cell_size_for_distance(&self, dist_m: f32) -> Option<f32> {
        if !dist_m.is_finite() || dist_m < 0.0 {
            return None;
        }
        let min_v = self.effective_min_voxel_size_m();
        let mut best: Option<(f32, f32)> = None;
        for band in &self.distance_bands {
            if !band.max_distance_m.is_finite()
                || !band.target_cell_size_m.is_finite()
                || band.max_distance_m <= 0.0
                || band.target_cell_size_m <= 0.0
            {
                continue;
            }
            if dist_m <= band.max_distance_m {
                let replace = match best {
                    None => true,
                    Some((prev_d, _)) => band.max_distance_m < prev_d,
                };
                if replace {
                    best = Some((band.max_distance_m, band.target_cell_size_m.max(min_v)));
                }
            }
        }
        best.map(|(_, target)| target)
    }

    /// Sanitized minimum voxel size floor, clamped to `>= MIN_HERO_FOCUS_VOXEL_M` (`0.0625 m`).
    #[inline]
    pub fn effective_min_voxel_size_m(&self) -> f32 {
        if self.min_voxel_size_m.is_finite() {
            self.min_voxel_size_m.max(MIN_HERO_FOCUS_VOXEL_M)
        } else {
            MIN_NEAR_FIELD_VOXEL_M
        }
    }

    /// Hard-clamped walkable vertical deviation ceiling, strictly `<= 0.016 m` (`16 mm`) with
    /// single-precision headroom so `|(y_auth + dy) - y_auth| <= 0.016 m` at any elevation.
    #[inline]
    pub fn effective_max_walkable_deviation_m(&self) -> f32 {
        if !self.max_walkable_deviation_m.is_finite() {
            return 0.0;
        }
        self.max_walkable_deviation_m
            .clamp(0.0, V07_MAX_WALKABLE_VISUAL_DEVIATION_M - WALKABLE_F32_HEADROOM_M)
    }

    #[inline]
    fn effective_error_threshold_px(&self) -> f32 {
        if self.error_threshold_px.is_finite() && self.error_threshold_px > 0.0 {
            self.error_threshold_px
        } else {
            DEFAULT_ERROR_THRESHOLD_PX
        }
    }

    #[inline]
    fn effective_min_distance_m(&self) -> f32 {
        if self.min_distance_clamp_m.is_finite() && self.min_distance_clamp_m >= 1.0 {
            self.min_distance_clamp_m
        } else {
            1.0
        }
    }

    #[inline]
    fn effective_weights(&self) -> (f32, f32, f32) {
        let wh = if self.weight_height_step.is_finite() && self.weight_height_step >= 0.0 {
            self.weight_height_step
        } else {
            0.45
        };
        let wc = if self.weight_curvature.is_finite() && self.weight_curvature >= 0.0 {
            self.weight_curvature
        } else {
            0.65
        };
        let ws = if self.weight_silhouette.is_finite() && self.weight_silhouette >= 0.0 {
            self.weight_silhouette
        } else {
            0.85
        };
        (wh, wc, ws)
    }

    #[inline]
    fn effective_max_cliff_depth_m(&self) -> f32 {
        if self.max_cliff_relief_depth_m.is_finite() && self.max_cliff_relief_depth_m >= 0.0 {
            self.max_cliff_relief_depth_m.clamp(0.0, 0.375)
        } else {
            0.25
        }
    }

    #[inline]
    fn effective_flat_paving_max_distance_m(&self) -> f32 {
        if self.flat_paving_max_distance_m.is_finite() && self.flat_paving_max_distance_m > 0.0 {
            self.flat_paving_max_distance_m.clamp(1.0, 64.0)
        } else {
            DEFAULT_FLAT_PAVING_MAX_DISTANCE_M
        }
    }

    #[inline]
    fn effective_flat_paving_virtual_delta_h_m(&self) -> f32 {
        if self.flat_paving_virtual_delta_h_m.is_finite()
            && self.flat_paving_virtual_delta_h_m > 0.0
        {
            self.flat_paving_virtual_delta_h_m
                .clamp(0.002, V07_MAX_WALKABLE_VISUAL_DEVIATION_M)
        } else {
            DEFAULT_FLAT_PAVING_VIRTUAL_DELTA_H_M
        }
    }

    #[inline]
    fn effective_flat_paving_budget_share(&self) -> f32 {
        if self.flat_paving_budget_share.is_finite() {
            self.flat_paving_budget_share.clamp(0.05, 1.0)
        } else {
            0.35
        }
    }
}

/// Classification of near-field geometric and architectural features targeted by `WP-060-K`/`WP-070-O`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BoundaryFeatureKind {
    /// Low-error flat natural interior; left unrefined as greedy-merged quads.
    FlatInterior,
    /// Steep vertical cliff rim or cliff wall (`Delta_h >= 0.75 m`).
    CliffEdge,
    /// Intermediate terrace or stair step (`0.125 m <= Delta_h < 0.75 m`).
    TerraceStep,
    /// Street deck, stair tread, parcel pad, or masonry-to-ground curb boundary.
    StreetCurb,
    /// Rock overhang, natural arch lip, or exposed lithology fracture bench.
    RockLedge,
    /// Near-field flat paved/plaza stone interior eligible for bounded micro-detail
    /// (flagstones, mortar seams, drainage channels, worn stone edges <= 16 mm).
    FlatPavingDetail,
    /// Building foundation footprint / masonry plinth contact collar (`C_contact`).
    BuildingSeating,
    /// Coastal, harbor, or riparian shoreline transition edge (`C_shore`).
    ShorelineEdge,
}

// ---------------------------------------------------------------------------
// Canonical v0.7.0 Priority Scoring Contracts (`WP-070-O`, Astra Plan §5.3)
// ---------------------------------------------------------------------------

/// Geometric and architectural importance descriptor for a single surface cell evaluated by
/// [`score_refinement`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct SurfaceCell {
    /// World-space center `[x, y, z]` of this surface cell in meters.
    pub world_pos_m: [f64; 3],
    /// Current coarse column cell edge length in meters (e.g. `1.0`, `0.5`, `0.25`).
    pub cell_size_m: f32,
    /// Local height discontinuity `|Delta h|` in meters across neighboring columns.
    pub delta_h_m: f32,
    /// Optional local discrete curvature term `kappa * s^2` in meters (`>= 0`).
    pub curvature_s2_m: f32,
    /// Cliff/step/silhouette edge importance `C_edge in [0, 1]`.
    pub edge_importance: f32,
    /// Building foundation seating contact importance `C_contact in [0, 1]`.
    pub contact_importance: f32,
    /// Road/curb border importance `C_road in [0, 1]`.
    pub road_importance: f32,
    /// Shoreline/waterfront importance `C_shore in [0, 1]`.
    pub shore_importance: f32,
    /// Unified semantic surface material classification (`WP-070-A`).
    pub surface_class: SurfaceClass,
    /// True iff this cell carries a walkable surface (enforces `<= 16 mm` visual error).
    pub walkable: bool,
    /// True iff this cell lies inside a locked protected/hydro volume (`0 mm` displacement).
    pub protected: bool,
    /// True iff this cell is architectural paving/plaza eligible for bounded micro-detail even
    /// when `delta_h_m == 0`.
    pub is_paved: bool,
    /// Optional signed horizontal distance in meters to nearest road edge (`<= 0` inside roadbed).
    pub road_distance_m: Option<f32>,
    /// Optional signed horizontal distance in meters to nearest shoreline.
    pub shore_distance_m: Option<f32>,
}

impl Default for SurfaceCell {
    fn default() -> Self {
        Self {
            world_pos_m: [0.0, 0.0, 0.0],
            cell_size_m: 0.5,
            delta_h_m: 0.0,
            curvature_s2_m: 0.0,
            edge_importance: 0.0,
            contact_importance: 0.0,
            road_importance: 0.0,
            shore_importance: 0.0,
            surface_class: SurfaceClass::MeadowGrass,
            walkable: true,
            protected: false,
            is_paved: false,
            road_distance_m: None,
            shore_distance_m: None,
        }
    }
}

impl SurfaceCell {
    /// Construct a [`SurfaceCell`] at `world_pos_m` with coarse spacing `cell_size_m` and height
    /// discontinuity `delta_h_m`.
    pub fn new(world_pos_m: [f64; 3], cell_size_m: f32, delta_h_m: f32) -> Self {
        Self {
            world_pos_m,
            cell_size_m,
            delta_h_m,
            ..Self::default()
        }
    }

    /// Construct a [`SurfaceCell`] directly from a `WP-070-A` / `WP-070-I` [`SiteSample`],
    /// deriving `C_edge`, `C_contact`, `C_road`, `C_shore`, and paving eligibility deterministically.
    pub fn from_site_sample(
        world_x_m: f64,
        world_z_m: f64,
        cell_size_m: f32,
        delta_h_m: f32,
        sample: &SiteSample,
        building_contact_dist_m: Option<f32>,
    ) -> Self {
        let dh = if delta_h_m.is_finite() {
            delta_h_m.abs()
        } else {
            0.0
        };
        let slope = if sample.slope.is_finite() {
            sample.slope.max(0.0)
        } else {
            0.0
        };
        let c_edge = if dh >= 0.75 || slope >= 1.0 {
            1.0
        } else if dh >= 0.125 || slope >= 0.45 {
            (0.45 + 0.55 * (dh / 0.75).clamp(0.0, 1.0)).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let c_contact = building_contact_dist_m
            .map(contact_importance_from_distance)
            .unwrap_or(0.0);
        let c_road = road_importance_from_distance(sample.road_distance_m);
        let c_shore = shore_importance_from_distance(sample.shore_distance_m);
        let is_paved = is_paved_surface_class(sample.material);
        let walkable = sample.material != SurfaceClass::WaterSurface && slope < 1.35;

        Self {
            world_pos_m: [world_x_m, sample.engineered_y_q.to_meters(), world_z_m],
            cell_size_m,
            delta_h_m: dh,
            curvature_s2_m: if sample.curvature.is_finite() {
                (sample.curvature.abs() * cell_size_m * cell_size_m).min(4.0)
            } else {
                0.0
            },
            edge_importance: c_edge,
            contact_importance: c_contact,
            road_importance: c_road,
            shore_importance: c_shore,
            surface_class: sample.material,
            walkable,
            protected: false,
            is_paved,
            road_distance_m: Some(sample.road_distance_m),
            shore_distance_m: Some(sample.shore_distance_m),
        }
    }

    #[inline]
    pub fn with_importance(
        mut self,
        c_edge: f32,
        c_contact: f32,
        c_road: f32,
        c_shore: f32,
    ) -> Self {
        self.edge_importance = c_edge;
        self.contact_importance = c_contact;
        self.road_importance = c_road;
        self.shore_importance = c_shore;
        self
    }

    #[inline]
    pub fn with_surface_class(mut self, class: SurfaceClass) -> Self {
        self.surface_class = class;
        self.is_paved = self.is_paved || is_paved_surface_class(class);
        self
    }

    #[inline]
    pub fn with_paved(mut self, is_paved: bool) -> Self {
        self.is_paved = is_paved;
        self
    }
}

/// Observer view and global triangle budget context passed to [`score_refinement`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct RefinementView {
    /// World-space observer eye position `[x, y, z]` in meters.
    pub camera_pos_m: [f64; 3],
    /// Optional unit look direction `[dx, dy, dz]` for gentle view-alignment emphasis.
    pub forward_xyz: Option<[f32; 3]>,
    /// Viewport height in pixels (used when `focal_length_px` is `None`).
    pub viewport_height_px: f32,
    /// Vertical FOV in degrees (used when `focal_length_px` is `None`).
    pub fov_y_deg: f32,
    /// Optional explicit vertical pixel focal length `f_y` (overrides `viewport_height_px`/`fov_y_deg`).
    pub focal_length_px: Option<f32>,
    /// Current resident + staged global triangle total prior to replacing this tile (`projected_total`).
    pub projected_total_tris: usize,
    /// Triangle count of the existing coarse tile being replaced (`old_tile_tris`).
    pub old_tile_tris: usize,
}

impl Default for RefinementView {
    fn default() -> Self {
        Self {
            camera_pos_m: [0.0, 2.0, 0.0],
            forward_xyz: None,
            viewport_height_px: 1080.0,
            fov_y_deg: 60.0,
            focal_length_px: None,
            projected_total_tris: 0,
            old_tile_tris: 0,
        }
    }
}

impl RefinementView {
    /// Construct a [`RefinementView`] from a [`RefinementCamera`] and [`RefinementBudget`].
    pub fn from_camera(camera: RefinementCamera, budget: &RefinementBudget) -> Self {
        Self {
            camera_pos_m: camera.position_xyz,
            forward_xyz: camera.forward_xyz,
            viewport_height_px: budget.viewport_height_px,
            fov_y_deg: budget.fov_y_deg,
            focal_length_px: None,
            projected_total_tris: budget.projected_total_tris,
            old_tile_tris: 0,
        }
    }

    /// Attach resident global triangle context `(projected_total_tris, old_tile_tris)` for strict
    /// net triangle delta budget checking.
    #[inline]
    pub const fn with_budget_context(
        mut self,
        projected_total_tris: usize,
        old_tile_tris: usize,
    ) -> Self {
        self.projected_total_tris = projected_total_tris;
        self.old_tile_tris = old_tile_tris;
        self
    }

    /// Compute sanitized vertical pixel focal length `f_y = H / (2 * tan(fov_y / 2))`.
    pub fn effective_focal_length_px(&self, budget: &RefinementBudget) -> f32 {
        if let Some(fy) = self.focal_length_px {
            if fy.is_finite() && fy > 1.0 {
                return fy;
            }
        }
        let vh = if self.viewport_height_px.is_finite() && self.viewport_height_px > 1.0 {
            self.viewport_height_px
        } else {
            return budget.focal_length_px();
        };
        let fov = if self.fov_y_deg.is_finite() {
            self.fov_y_deg.clamp(10.0, 150.0)
        } else {
            return budget.focal_length_px();
        };
        let half_tan = (fov.to_radians() * 0.5).tan().max(1e-4);
        vh / (2.0 * half_tan)
    }
}

/// Deterministic screen-space and architectural priority output returned by [`score_refinement`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct RefinementPriority {
    /// Euclidean 3D distance `d` in meters from camera to cell center.
    pub distance_m: f32,
    /// Base projected screen-space error `E_px = f_y * effective_delta_h / max(d, 1)`.
    pub screen_error_px: f32,
    /// Architectural & topographic multiplier `1 + 2*C_edge + 1.5*C_contact + C_road + C_shore`.
    pub importance_multiplier: f32,
    /// Final priority score `P = E_px * importance_multiplier * view_weight`.
    pub priority_score: f32,
    /// Recommended target sub-voxel edge length in meters (e.g. `0.0625`, `0.125`, `0.25`, `0.5`).
    pub target_cell_size_m: f32,
    /// Recommended power-of-two subdivision factor (`1`, `2`, `4`, `8`) fitting within budget.
    pub desired_subdiv: u32,
    /// Estimated additional visual triangles required to refine this cell at `desired_subdiv`.
    pub estimated_added_tris: usize,
    /// Remaining net global triangle headroom `max_tile_tris - old_tile_tris`.
    pub remaining_net_budget_tris: usize,
    /// Hard vertical deviation cap enforced for this cell (`<= 0.016 m` if walkable, `0.0` if protected).
    pub max_allowed_deviation_m: f32,
    /// True iff this cell is a flat paved/plaza micro-detail candidate (`delta_h_m == 0`).
    pub flat_paving_candidate: bool,
    /// True iff `desired_subdiv > 1` fits strictly within the net triangle delta budget.
    pub budget_allowed: bool,
    /// True iff this cell qualifies for refinement (meets error or flat-paving criteria AND budget).
    pub eligible: bool,
}

impl RefinementPriority {
    /// Deterministic descending priority comparison (higher `priority_score` first).
    #[inline]
    pub fn cmp_descending(&self, other: &Self) -> Ordering {
        other
            .priority_score
            .total_cmp(&self.priority_score)
            .then_with(|| other.screen_error_px.total_cmp(&self.screen_error_px))
            .then_with(|| self.distance_m.total_cmp(&other.distance_m))
    }
}

/// Canonical v0.7.0 screen-space and architectural refinement priority scorer (Astra Plan §5.3,
/// `WP-070-O`).
///
/// Computes:
/// - `E_px = f_y * effective_delta_h / max(d, 1)`
/// - `P = E_px * (1 + 2 * C_edge + 1.5 * C_contact + C_road + C_shore)`
/// - Bounded non-zero micro-detail eligibility for near-field flat paved/plaza cells (`delta_h == 0`)
/// - Strict net triangle delta budget headroom under
///   `projected_total - old_tile_tris + new_tile_tris <= budget.max_total_tris`
/// - Hard `<= 16 mm` (`0.016 m`) walkable visual deviation cap.
pub fn score_refinement(
    cell: &SurfaceCell,
    view: &RefinementView,
    budget: &RefinementBudget,
) -> RefinementPriority {
    let cs = if cell.cell_size_m.is_finite() && cell.cell_size_m > 1e-4 {
        cell.cell_size_m
    } else {
        0.5
    };
    let pos_valid = cell.world_pos_m.iter().all(|c| c.is_finite())
        && view.camera_pos_m.iter().all(|c| c.is_finite());

    let effective_projected = if view.projected_total_tris > 0 {
        view.projected_total_tris
    } else {
        budget.projected_total_tris
    };
    let max_tile_tris = budget.effective_max_tile_tris(view.old_tile_tris, effective_projected);
    let remaining_net_budget_tris = max_tile_tris.saturating_sub(view.old_tile_tris);

    let max_allowed_deviation_m = if cell.protected {
        0.0
    } else if cell.walkable {
        budget.effective_max_walkable_deviation_m()
    } else {
        budget.effective_max_cliff_depth_m()
    };

    if !pos_valid || cell.protected {
        return RefinementPriority {
            distance_m: if pos_valid { 0.0 } else { f32::MAX },
            screen_error_px: 0.0,
            importance_multiplier: 1.0,
            priority_score: 0.0,
            target_cell_size_m: cs,
            desired_subdiv: 1,
            estimated_added_tris: 0,
            remaining_net_budget_tris,
            max_allowed_deviation_m,
            flat_paving_candidate: false,
            budget_allowed: false,
            eligible: false,
        };
    }

    let dx = cell.world_pos_m[0] - view.camera_pos_m[0];
    let dy = cell.world_pos_m[1] - view.camera_pos_m[1];
    let dz = cell.world_pos_m[2] - view.camera_pos_m[2];
    let raw_dist = (dx * dx + dy * dy + dz * dz).sqrt() as f32;
    let dist_m = if raw_dist.is_finite() {
        raw_dist
    } else {
        f32::MAX
    };
    let denom_d = dist_m.max(1.0);
    let fy = view.effective_focal_length_px(budget);

    let c_edge = sanitize_unit_f32(cell.edge_importance);
    let c_contact = sanitize_unit_f32(cell.contact_importance);
    let c_road = sanitize_unit_f32(cell.road_importance).max(
        cell.road_distance_m
            .map(road_importance_from_distance)
            .unwrap_or(0.0),
    );
    let c_shore = sanitize_unit_f32(cell.shore_importance).max(
        cell.shore_distance_m
            .map(shore_importance_from_distance)
            .unwrap_or(0.0),
    );

    // Exact Astra Plan §5.3 importance weighting:
    //   1 + 2 * C_edge + 1.5 * C_contact + C_road + C_shore
    let importance_multiplier = 1.0 + 2.0 * c_edge + 1.5 * c_contact + c_road + c_shore;

    let raw_dh = if cell.delta_h_m.is_finite() {
        cell.delta_h_m.abs()
    } else {
        0.0
    };
    let raw_curv = if cell.curvature_s2_m.is_finite() && cell.curvature_s2_m > 0.0 {
        cell.curvature_s2_m.min(4.0)
    } else {
        0.0
    };
    let (_, wc, _) = budget.effective_weights();
    let geom_delta_h = raw_dh + wc * raw_curv;

    let is_paved = cell.is_paved || is_paved_surface_class(cell.surface_class);
    let in_flat_detail_band = dist_m <= budget.effective_flat_paving_max_distance_m();
    let flat_paving_candidate =
        geom_delta_h <= 1e-6 && is_paved && budget.refine_flat_paving && in_flat_detail_band;
    let max_border_c = c_contact.max(c_road).max(c_shore);
    let flat_border_candidate =
        geom_delta_h <= 1e-6 && !flat_paving_candidate && max_border_c > 0.0 && in_flat_detail_band;

    let effective_delta_h = if geom_delta_h > 1e-6 {
        geom_delta_h
    } else if flat_paving_candidate {
        budget.effective_flat_paving_virtual_delta_h_m()
    } else if flat_border_candidate {
        budget.effective_flat_paving_virtual_delta_h_m() * max_border_c
    } else {
        0.0
    };

    let screen_error_px = if effective_delta_h > 0.0 && denom_d.is_finite() {
        ((fy * effective_delta_h) / denom_d).max(0.0)
    } else {
        0.0
    };

    let view_weight = if let Some(fwd) = view.forward_xyz {
        let flen = (fwd[0] * fwd[0] + fwd[1] * fwd[1] + fwd[2] * fwd[2]).sqrt();
        if flen.is_finite() && flen > 1e-4 && dist_m > 1e-3 && dist_m.is_finite() {
            let inv_d = 1.0 / dist_m;
            let to_cell = [
                (dx as f32) * inv_d,
                (dy as f32) * inv_d,
                (dz as f32) * inv_d,
            ];
            let cos_ang = ((to_cell[0] * fwd[0] + to_cell[1] * fwd[1] + to_cell[2] * fwd[2]) / flen)
                .clamp(-1.0, 1.0);
            if cos_ang > 0.0 {
                1.0 + 0.20 * cos_ang
            } else {
                0.85
            }
        } else {
            1.0
        }
    } else {
        1.0
    };

    let priority_score = (screen_error_px * importance_multiplier * view_weight).max(0.0);

    let target_cs = budget
        .target_cell_size_for_distance(dist_m)
        .unwrap_or(cs)
        .min(cs);
    let mut desired_subdiv = if target_cs < cs - 1e-4 {
        desired_power_of_two_subdiv(cs, target_cs, budget.effective_min_voxel_size_m())
    } else {
        1
    };

    // Bound flat paved/plaza micro-detail subdivision to <= 4x per cell so flat plazas get crisp
    // flagstone/drainage geometry without unbounded triangle blow-up.
    if flat_paving_candidate || flat_border_candidate {
        desired_subdiv = desired_subdiv.min(4);
    }

    // Check error threshold eligibility.
    let meets_error = if flat_paving_candidate || flat_border_candidate {
        priority_score >= FLAT_PAVING_MIN_SCREEN_ERROR_PX
    } else {
        priority_score >= budget.effective_error_threshold_px()
    };

    if !meets_error || desired_subdiv <= 1 {
        return RefinementPriority {
            distance_m: dist_m,
            screen_error_px,
            importance_multiplier,
            priority_score,
            target_cell_size_m: cs,
            desired_subdiv: 1,
            estimated_added_tris: 0,
            remaining_net_budget_tris,
            max_allowed_deviation_m,
            flat_paving_candidate,
            budget_allowed: remaining_net_budget_tris > 0,
            eligible: false,
        };
    }

    // Gracefully downgrade subdivision factor until estimated added triangles fit strictly within
    // `remaining_net_budget_tris`.
    let mut chosen_k = desired_subdiv;
    let mut est_added = estimate_single_cell_tris(chosen_k, !flat_paving_candidate && budget.refine_cliff_faces);
    while chosen_k > 1 && est_added > remaining_net_budget_tris {
        chosen_k /= 2;
        est_added = estimate_single_cell_tris(chosen_k, !flat_paving_candidate && budget.refine_cliff_faces);
    }

    let budget_allowed = chosen_k > 1 && est_added <= remaining_net_budget_tris;
    let final_target_cs = if budget_allowed {
        cs / (chosen_k as f32)
    } else {
        cs
    };

    RefinementPriority {
        distance_m: dist_m,
        screen_error_px,
        importance_multiplier,
        priority_score,
        target_cell_size_m: final_target_cs,
        desired_subdiv: if budget_allowed { chosen_k } else { 1 },
        estimated_added_tris: if budget_allowed { est_added } else { 0 },
        remaining_net_budget_tris,
        max_allowed_deviation_m,
        flat_paving_candidate,
        budget_allowed,
        eligible: budget_allowed,
    }
}

#[inline]
fn sanitize_unit_f32(v: f32) -> f32 {
    if v.is_finite() { v.clamp(0.0, 1.0) } else { 0.0 }
}

#[inline]
fn contact_importance_from_distance(dist_m: f32) -> f32 {
    if !dist_m.is_finite() || dist_m < 0.0 {
        return 0.0;
    }
    if dist_m <= 0.75 {
        1.0
    } else if dist_m >= 3.0 {
        0.0
    } else {
        1.0 - (dist_m - 0.75) / 2.25
    }
}

#[inline]
fn road_importance_from_distance(signed_dist_m: f32) -> f32 {
    if !signed_dist_m.is_finite() {
        return 0.0;
    }
    let abs_d = signed_dist_m.abs();
    if abs_d <= 1.0 {
        1.0
    } else if signed_dist_m < -1.0 {
        // Interior paved carriageway still has moderate road importance.
        0.55
    } else if abs_d >= 3.5 {
        0.0
    } else {
        1.0 - (abs_d - 1.0) / 2.5
    }
}

#[inline]
fn shore_importance_from_distance(signed_dist_m: f32) -> f32 {
    if !signed_dist_m.is_finite() {
        return 0.0;
    }
    let abs_d = signed_dist_m.abs();
    if abs_d <= 1.5 {
        1.0
    } else if abs_d >= 5.5 {
        0.0
    } else {
        1.0 - (abs_d - 1.5) / 4.0
    }
}

#[inline]
fn is_paved_surface_class(class: SurfaceClass) -> bool {
    matches!(
        class,
        SurfaceClass::CobblePaving
            | SurfaceClass::AshlarMasonry
            | SurfaceClass::BridgeMasonry
            | SurfaceClass::PlinthMasonry
            | SurfaceClass::RetainingMasonry
            | SurfaceClass::TimberDeck
    )
}

#[inline]
fn estimate_single_cell_tris(k: u32, include_wall: bool) -> usize {
    if k <= 1 {
        return 0;
    }
    let ku = k as usize;
    let top_tris = ku * ku * 2 + ku * 8;
    let wall_tris = if include_wall { ku * 12 } else { 0 };
    top_tris + wall_tris + 16
}

/// Observer camera pose used to compute Astra's distance-scaled screen-space error `E`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct RefinementCamera {
    /// World-space observer position `[x, y, z]` in meters.
    pub position_xyz: [f64; 3],
    /// Optional unit look direction `[dx, dy, dz]` for view-grazing silhouette emphasis.
    pub forward_xyz: Option<[f32; 3]>,
}

/// Optional world-space polyline hint emphasizing curbs, cliff rims, or building seams.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FeatureEdgeHint {
    pub kind: BoundaryFeatureKind,
    pub polyline_xz: Vec<[f64; 2]>,
    /// Influence radius around the polyline in meters.
    pub influence_radius_m: f32,
    /// Additional silhouette salience error contribution in meters.
    pub salience_boost_m: f32,
}

/// Authoritative multi-span topology and geological context passed to [`refine_surface`].
pub struct SurfaceTopology<'a> {
    /// Authoritative center [`ColumnTile`] corresponding to `packet`.
    pub columns: &'a ColumnTile,
    /// Borrowed cardinal/diagonal neighbor tiles for seamless culling, AO, and slope estimation.
    pub neighbors: NeighborColumns<'a>,
    /// Optional coarser LOD cardinal neighbors `[west, east, north, south]` to stitch automatically
    /// after refinement so cross-LOD seams stay watertight.
    pub coarse_neighbors: [Option<&'a ColumnTile>; 4],
    /// Optional observer camera. When `None`, defaults to a near-field hero observer `10 m` from
    /// the tile center so offline near-field refinement works deterministically out of the box.
    pub camera: Option<RefinementCamera>,
    /// Optional geological [`RockFormationSpec`] units driving strata & joint-aligned rock faceting.
    pub rock_formations: &'a [RockFormationSpec],
    /// Optional street curb / cliff rim / building-seam / shoreline polylines boosting local priority.
    pub feature_hints: &'a [FeatureEdgeHint],
    /// Optional unified `WP-070-A` / `WP-070-I` [`SiteSurface`] supplying `road_distance_m`,
    /// `shore_distance_m`, and `SurfaceClass` directly to [`score_refinement`].
    pub site_surface: Option<&'a dyn SiteSurface>,
    /// Optional building foundation footprint polygons in world XZ meters boosting `C_contact`
    /// along foundation seating perimeters.
    pub building_footprints_xz: &'a [Vec<[f64; 2]>],
    /// Optional road curb/edge polylines in world XZ meters boosting `C_road`.
    pub road_polylines_xz: &'a [Vec<[f64; 2]>],
    /// Optional shoreline/waterfront polylines in world XZ meters boosting `C_shore`.
    pub shoreline_polylines_xz: &'a [Vec<[f64; 2]>],
    /// Optional material callback matching `mesher::mesh_tile` for sub-voxel semantic sampling.
    pub material_fn: Option<&'a dyn Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample>,
    /// Lock outer tile perimeter heights and border wall planes to exact authoritative span bounds
    /// so adjacent tiles and `stitch.rs` mate with zero cracks (default `true`).
    pub lock_tile_borders: bool,
    /// Deterministic world seed mixed into geological strata and ashlar joint hashing.
    pub seed: u64,
}

impl<'a> SurfaceTopology<'a> {
    /// Construct a default near-field [`SurfaceTopology`] bound to `columns`.
    pub fn new(columns: &'a ColumnTile) -> Self {
        Self {
            columns,
            neighbors: NeighborColumns::none(),
            coarse_neighbors: [None; 4],
            camera: None,
            rock_formations: &[],
            feature_hints: &[],
            site_surface: None,
            building_footprints_xz: &[],
            road_polylines_xz: &[],
            shoreline_polylines_xz: &[],
            material_fn: None,
            lock_tile_borders: true,
            seed: 0,
        }
    }

    /// Attach borrowed same-LOD or halo [`NeighborColumns`].
    pub fn with_neighbors(mut self, neighbors: NeighborColumns<'a>) -> Self {
        self.neighbors = neighbors;
        self
    }

    /// Register a coarser neighbor tile on `edge` for automatic post-refinement LOD border stitching.
    pub fn with_coarse_neighbor(mut self, edge: TileEdge, coarse: &'a ColumnTile) -> Self {
        self.coarse_neighbors[edge_index(edge)] = Some(coarse);
        self
    }

    /// Attach an observer [`RefinementCamera`] in world coordinates.
    pub fn with_camera(mut self, position_xyz: [f64; 3], forward_xyz: Option<[f32; 3]>) -> Self {
        self.camera = Some(RefinementCamera {
            position_xyz,
            forward_xyz,
        });
        self
    }

    /// Attach geological [`RockFormationSpec`] units.
    pub fn with_rock_formations(mut self, formations: &'a [RockFormationSpec]) -> Self {
        self.rock_formations = formations;
        self
    }

    /// Attach curb / cliff / building-seam / shoreline [`FeatureEdgeHint`] polylines.
    pub fn with_feature_hints(mut self, hints: &'a [FeatureEdgeHint]) -> Self {
        self.feature_hints = hints;
        self
    }

    /// Attach a unified `WP-070-A` / `WP-070-I` [`SiteSurface`] for road, shore, and surface-class scoring.
    pub fn with_site_surface(mut self, surface: &'a dyn SiteSurface) -> Self {
        self.site_surface = Some(surface);
        self
    }

    /// Attach building foundation footprint polygons in world XZ meters boosting `C_contact`.
    pub fn with_building_footprints(mut self, footprints: &'a [Vec<[f64; 2]>]) -> Self {
        self.building_footprints_xz = footprints;
        self
    }

    /// Attach road edge/centerline polylines in world XZ meters boosting `C_road`.
    pub fn with_road_polylines(mut self, roads: &'a [Vec<[f64; 2]>]) -> Self {
        self.road_polylines_xz = roads;
        self
    }

    /// Attach shoreline polylines in world XZ meters boosting `C_shore`.
    pub fn with_shoreline_polylines(mut self, shores: &'a [Vec<[f64; 2]>]) -> Self {
        self.shoreline_polylines_xz = shores;
        self
    }

    /// Attach an explicit sub-voxel surface material callback.
    pub fn with_material_fn(
        mut self,
        material_fn: &'a dyn Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample,
    ) -> Self {
        self.material_fn = Some(material_fn);
        self
    }

    /// Set the deterministic seed for geological strata and joint micro-faceting.
    pub fn with_seed(mut self, seed: u64) -> Self {
        self.seed = seed;
        self
    }
}

/// Diagnostic screen-space error sample for a single tile cell `(lx, lz)`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct CellErrorSample {
    pub lx: u32,
    pub lz: u32,
    pub kind: BoundaryFeatureKind,
    pub distance_m: f32,
    pub delta_h_m: f32,
    pub curvature_s2_m: f32,
    pub silhouette_error_m: f32,
    pub screen_error_px: f32,
    pub desired_subdiv: u32,
}

/// Detailed deterministic telemetry produced by [`refine_surface_with_report`].
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct RefinementReport {
    pub input_visual_triangles: usize,
    pub output_visual_triangles: usize,
    pub input_collider_triangles: usize,
    pub output_collider_triangles: usize,
    pub evaluated_cells: usize,
    pub candidate_high_error_cells: usize,
    pub refined_cells: usize,
    pub refined_cliff_cells: usize,
    pub refined_terrace_cells: usize,
    pub refined_curb_cells: usize,
    pub refined_ledge_cells: usize,
    pub refined_flat_paving_cells: usize,
    pub refined_seating_cells: usize,
    pub refined_shore_cells: usize,
    pub skipped_flat_cells: usize,
    pub budget_capped_cells: usize,
    pub downgraded_cells: usize,
    pub finest_voxel_size_m: f32,
    pub max_screen_error_before_px: f32,
    pub p95_screen_error_before_px: f32,
    pub max_screen_error_after_px: f32,
    pub p95_screen_error_after_px: f32,
    pub max_walkable_deviation_m: f32,
    pub emitted_refined_top_quads: usize,
    pub emitted_refined_wall_quads: usize,
    pub emitted_step_riser_quads: usize,
    pub sealed_t_junction_splits: usize,
    pub stitched_edges: u8,
    pub net_triangle_delta: isize,
    pub projected_total_tris_after: usize,
}

// ---------------------------------------------------------------------------
// Public Entry Points
// ---------------------------------------------------------------------------

/// Adaptively refine high-error near-field cliff edges, terrace steps, street curbs, and rock
/// ledges in `packet` down to `0.125-0.25 m` crisp hard-edged voxel facets under `budget` and
/// `topology`, returning a watertight, digest-sealed [`MeshPacket`].
pub fn refine_surface(
    packet: &MeshPacket,
    budget: &RefinementBudget,
    topology: &SurfaceTopology<'_>,
) -> MeshPacket {
    refine_surface_with_report(packet, budget, topology).0
}

/// Adaptively refine `packet` and return both the refined [`MeshPacket`] and [`RefinementReport`].
pub fn refine_surface_with_report(
    packet: &MeshPacket,
    budget: &RefinementBudget,
    topology: &SurfaceTopology<'_>,
) -> (MeshPacket, RefinementReport) {
    let input_vis_tris = packet.indices.len() / 3;
    let input_col_tris = packet.collider_tris.len() / 3;

    let mut report = RefinementReport {
        input_visual_triangles: input_vis_tris,
        output_visual_triangles: input_vis_tris,
        input_collider_triangles: input_col_tris,
        output_collider_triangles: input_col_tris,
        finest_voxel_size_m: topology.columns.cell_size_m.max(0.0),
        ..RefinementReport::default()
    };

    let tile = topology.columns;
    if tile.tile_cells == 0 || tile.columns.is_empty() || packet.indices.is_empty() {
        let mut out = packet.clone();
        out.seal();
        return (out, report);
    }

    let n = tile.tile_cells;
    let cs = tile.cell_size_m;
    let cell_count = (n as usize) * (n as usize);

    // Evaluate Astra Section 5.3 priority & screen-error field across all cells via `score_refinement`.
    let error_samples = evaluate_surface_error_field(budget, topology);
    let mut cell_kind = vec![BoundaryFeatureKind::FlatInterior; cell_count];
    let mut cell_desired_subdiv = vec![1u32; cell_count];
    let mut cell_error_before = vec![0.0f32; cell_count];
    let mut error_before_nonzero: Vec<f32> = Vec::with_capacity(error_samples.len());
    let mut candidates: Vec<CellErrorSample> = Vec::new();
    let base_err_threshold = budget.effective_error_threshold_px();

    for sample in &error_samples {
        let idx = (sample.lz as usize) * (n as usize) + (sample.lx as usize);
        cell_kind[idx] = sample.kind;
        cell_desired_subdiv[idx] = sample.desired_subdiv;
        cell_error_before[idx] = sample.screen_error_px;
        report.evaluated_cells += 1;

        if sample.kind == BoundaryFeatureKind::FlatInterior {
            report.skipped_flat_cells += 1;
        } else {
            error_before_nonzero.push(sample.screen_error_px);
            report.max_screen_error_before_px =
                report.max_screen_error_before_px.max(sample.screen_error_px);
            let min_err = if matches!(
                sample.kind,
                BoundaryFeatureKind::FlatPavingDetail
                    | BoundaryFeatureKind::BuildingSeating
                    | BoundaryFeatureKind::ShorelineEdge
            ) && sample.delta_h_m <= 1e-4
            {
                FLAT_PAVING_MIN_SCREEN_ERROR_PX
            } else {
                base_err_threshold
            };
            if sample.desired_subdiv > 1 && sample.screen_error_px >= min_err {
                candidates.push(*sample);
            }
        }
    }
    report.candidate_high_error_cells = candidates.len();
    report.p95_screen_error_before_px = percentile_95(&mut error_before_nonzero);

    // Determine effective hard triangle ceiling honoring BOTH per-tile caps AND global net
    // triangle delta accounting:
    //   projected_total - old_tile_tris + new_tile_tris <= budget.max_total_tris
    let added_cap = budget.max_added_triangles.unwrap_or(usize::MAX);
    let max_output_tris = budget.effective_max_tile_tris(input_vis_tris, budget.projected_total_tris);
    let projected_other_tris = budget.projected_total_tris.saturating_sub(input_vis_tris);

    if candidates.is_empty()
        || budget.max_triangles == 0
        || budget.max_total_tris == 0
        || added_cap == 0
        || input_vis_tris >= max_output_tris
    {
        report.budget_capped_cells = candidates.len();
        report.max_screen_error_after_px = report.max_screen_error_before_px;
        report.p95_screen_error_after_px = report.p95_screen_error_before_px;
        let mut out = packet.clone();
        report.stitched_edges = apply_topology_coarse_stitches(&mut out, topology);
        report.output_visual_triangles = out.indices.len() / 3;
        report.output_collider_triangles = out.collider_tris.len() / 3;
        report.net_triangle_delta =
            report.output_visual_triangles as isize - input_vis_tris as isize;
        report.projected_total_tris_after =
            projected_other_tris.saturating_add(report.output_visual_triangles);
        out.seal();
        return (out, report);
    }

    // Deterministic priority ranking: highest v0.7 priority score first, tie-broken by (lz, lx).
    candidates.sort_by(|a, b| {
        b.screen_error_px
            .total_cmp(&a.screen_error_px)
            .then_with(|| a.lz.cmp(&b.lz))
            .then_with(|| a.lx.cmp(&b.lx))
    });

    // Build an initial conservative budget allocation per candidate cell.
    // Flat paved/plaza micro-detail cells receive a bounded share when competing with structural
    // cliff/seating/road/shore cells, or the full available tile budget on pure flat plazas.
    let mut cell_subdiv = vec![1u32; cell_count];
    let mut selected_order: Vec<(usize, u32)> = Vec::with_capacity(candidates.len());
    let available_added = max_output_tris.saturating_sub(input_vis_tris);
    let has_structural = candidates
        .iter()
        .any(|c| c.kind != BoundaryFeatureKind::FlatPavingDetail);
    let flat_paving_cap = if has_structural {
        ((available_added as f32) * budget.effective_flat_paving_budget_share()).round() as usize
    } else {
        available_added
    };
    let mut est_added = 0usize;
    let mut est_flat_paving_added = 0usize;

    for cand in &candidates {
        let idx = (cand.lz as usize) * (n as usize) + (cand.lx as usize);
        let is_flat_paving = cand.kind == BoundaryFeatureKind::FlatPavingDetail;
        let mut chosen_k = cand.desired_subdiv;
        let mut chosen_cost = estimate_cell_added_tris(tile, cand.lx, cand.lz, chosen_k, budget);

        while chosen_k > 1
            && (est_added.saturating_add(chosen_cost) > available_added
                || (is_flat_paving
                    && est_flat_paving_added.saturating_add(chosen_cost) > flat_paving_cap))
        {
            chosen_k /= 2;
            chosen_cost = estimate_cell_added_tris(tile, cand.lx, cand.lz, chosen_k, budget);
        }

        if chosen_k > 1
            && est_added.saturating_add(chosen_cost) <= available_added
            && (!is_flat_paving
                || est_flat_paving_added.saturating_add(chosen_cost) <= flat_paving_cap)
        {
            cell_subdiv[idx] = chosen_k;
            est_added = est_added.saturating_add(chosen_cost);
            if is_flat_paving {
                est_flat_paving_added = est_flat_paving_added.saturating_add(chosen_cost);
            }
            selected_order.push((idx, chosen_k));
        }
    }

    if selected_order.is_empty() {
        report.budget_capped_cells = candidates.len();
        report.max_screen_error_after_px = report.max_screen_error_before_px;
        report.p95_screen_error_after_px = report.p95_screen_error_before_px;
        let mut out = packet.clone();
        report.stitched_edges = apply_topology_coarse_stitches(&mut out, topology);
        report.output_visual_triangles = out.indices.len() / 3;
        report.output_collider_triangles = out.collider_tris.len() / 3;
        report.net_triangle_delta =
            report.output_visual_triangles as isize - input_vis_tris as isize;
        report.projected_total_tris_after =
            projected_other_tris.saturating_add(report.output_visual_triangles);
        out.seal();
        return (out, report);
    }

    // Extract inherited per-face semantic channels from `packet` when `topology.material_fn` is None.
    let inherited_materials = if topology.material_fn.is_none() {
        Some(InheritedMaterialLookup::from_packet(packet, tile))
    } else {
        None
    };

    // Build the watertight refined mesh (including coarse-neighbor stitches!). If exact triangle
    // count exceeds `max_output_tris` due to greedy-merge breaks, T-junction splits, or border
    // stitches, deterministically peel back lowest-priority cells until `output_tris <= max_output_tris`
    // (NEVER truncating individual triangles!).
    let mut final_build: Option<(RefinedBuildOutput, u8)> = None;
    let mut active_count = selected_order.len();

    for _attempt in 0..16 {
        let mut build = build_refined_mesh_packet(
            packet,
            budget,
            topology,
            &cell_subdiv,
            &cell_kind,
            inherited_materials.as_ref(),
        );
        let stitched_edges = apply_topology_coarse_stitches(&mut build.packet, topology);
        let tri_count = build.packet.indices.len() / 3;
        if tri_count <= max_output_tris {
            final_build = Some((build, stitched_edges));
            break;
        }
        if active_count == 0 {
            break;
        }

        // Compute deterministic scale-back ratio and peel lowest-priority cells.
        let excess = tri_count.saturating_sub(max_output_tris);
        let added_actual = tri_count.saturating_sub(input_vis_tris).max(1);
        let drop_frac = (excess as f64 / added_actual as f64).clamp(0.12, 0.90);
        let drop_n = ((active_count as f64) * drop_frac).ceil() as usize;
        let drop_n = drop_n.max(1).min(active_count);
        let new_active = active_count - drop_n;

        // First try halving subdivision of the tail if we only need a modest trim.
        let mut downgraded_any = false;
        if drop_frac < 0.35 {
            for &(idx, _) in &selected_order[new_active..active_count] {
                if cell_subdiv[idx] > 2 {
                    cell_subdiv[idx] /= 2;
                    downgraded_any = true;
                }
            }
        }
        if !downgraded_any {
            for &(idx, _) in &selected_order[new_active..active_count] {
                cell_subdiv[idx] = 1;
            }
            active_count = new_active;
            if active_count == 0 {
                break;
            }
        }
    }

    let Some((mut build, stitched_edges)) = final_build else {
        // Fallback if even minimal refinement exceeded an ultra-tight budget: return intact input.
        report.budget_capped_cells = candidates.len();
        report.max_screen_error_after_px = report.max_screen_error_before_px;
        report.p95_screen_error_after_px = report.p95_screen_error_before_px;
        let mut out = packet.clone();
        report.stitched_edges = apply_topology_coarse_stitches(&mut out, topology);
        report.output_visual_triangles = out.indices.len() / 3;
        report.output_collider_triangles = out.collider_tris.len() / 3;
        report.net_triangle_delta =
            report.output_visual_triangles as isize - input_vis_tris as isize;
        report.projected_total_tris_after =
            projected_other_tris.saturating_add(report.output_visual_triangles);
        out.seal();
        return (out, report);
    };

    report.stitched_edges = stitched_edges;
    build.packet.seal();

    // Populate post-refinement metrics & error reduction telemetry.
    let mut finest_m = cs;
    let mut error_after_nonzero: Vec<f32> = Vec::with_capacity(error_samples.len());
    for sample in &error_samples {
        let idx = (sample.lz as usize) * (n as usize) + (sample.lx as usize);
        let k = cell_subdiv[idx];
        if k > 1 {
            report.refined_cells += 1;
            finest_m = finest_m.min(cs / (k as f32));
            if k < sample.desired_subdiv {
                report.downgraded_cells += 1;
            }
            match sample.kind {
                BoundaryFeatureKind::CliffEdge => report.refined_cliff_cells += 1,
                BoundaryFeatureKind::TerraceStep => report.refined_terrace_cells += 1,
                BoundaryFeatureKind::StreetCurb => report.refined_curb_cells += 1,
                BoundaryFeatureKind::RockLedge => report.refined_ledge_cells += 1,
                BoundaryFeatureKind::FlatPavingDetail => report.refined_flat_paving_cells += 1,
                BoundaryFeatureKind::BuildingSeating => report.refined_seating_cells += 1,
                BoundaryFeatureKind::ShorelineEdge => report.refined_shore_cells += 1,
                BoundaryFeatureKind::FlatInterior => {}
            }
        } else if sample.kind != BoundaryFeatureKind::FlatInterior && sample.desired_subdiv > 1 {
            let min_err = if matches!(
                sample.kind,
                BoundaryFeatureKind::FlatPavingDetail
                    | BoundaryFeatureKind::BuildingSeating
                    | BoundaryFeatureKind::ShorelineEdge
            ) && sample.delta_h_m <= 1e-4
            {
                FLAT_PAVING_MIN_SCREEN_ERROR_PX
            } else {
                base_err_threshold
            };
            if sample.screen_error_px >= min_err {
                report.budget_capped_cells += 1;
            }
        }

        if sample.kind != BoundaryFeatureKind::FlatInterior {
            let post_err = compute_post_refinement_screen_error(sample, k, budget);
            report.max_screen_error_after_px = report.max_screen_error_after_px.max(post_err);
            error_after_nonzero.push(post_err);
        }
    }

    report.finest_voxel_size_m = finest_m;
    report.p95_screen_error_after_px = percentile_95(&mut error_after_nonzero);
    report.output_visual_triangles = build.packet.indices.len() / 3;
    report.output_collider_triangles = build.packet.collider_tris.len() / 3;
    report.max_walkable_deviation_m = build.max_walkable_deviation_m;
    report.emitted_refined_top_quads = build.refined_top_quads;
    report.emitted_refined_wall_quads = build.refined_wall_quads;
    report.emitted_step_riser_quads = build.step_riser_quads;
    report.sealed_t_junction_splits = build.t_junction_splits;
    report.net_triangle_delta = report.output_visual_triangles as isize - input_vis_tris as isize;
    report.projected_total_tris_after =
        projected_other_tris.saturating_add(report.output_visual_triangles);

    (build.packet, report)
}

/// Evaluate Astra v0.6 Section 4.2's screen-space error function across every populated cell of
/// `topology.columns`:
/// `E = (f_y / d) * (w_h * Delta_h + w_c * kappa * s^2 + w_s * e_silhouette)`.
pub fn evaluate_surface_error_field(
    budget: &RefinementBudget,
    topology: &SurfaceTopology<'_>,
) -> Vec<CellErrorSample> {
    let tile = topology.columns;
    let n = tile.tile_cells;
    if n == 0 || tile.columns.is_empty() {
        return Vec::new();
    }

    let cs = tile.cell_size_m;
    let cs_f64 = f64::from(cs);
    let (ox_q, oz_q) = tile.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let origin_x_m = ox_q.to_meters();
    let origin_z_m = oz_q.to_meters();
    let tile_span_m = f64::from(n) * cs_f64;

    let empty_col = ColumnSpans::new();
    let halo = RefineHalo {
        tile,
        neighbors: &topology.neighbors,
        n,
        origin_x_m,
        origin_z_m,
        cs_f64,
        empty: &empty_col,
    };

    // Default near-field canonical observer sits 10 m south of the tile center if none supplied.
    let cam = topology.camera.unwrap_or(RefinementCamera {
        position_xyz: [
            origin_x_m + 0.5 * tile_span_m,
            estimate_tile_median_y(tile) + 6.0,
            origin_z_m + 0.5 * tile_span_m + 10.0,
        ],
        forward_xyz: None,
    });
    let cam_pos = [
        sanitize_f64(cam.position_xyz[0], origin_x_m),
        sanitize_f64(cam.position_xyz[1], 0.0),
        sanitize_f64(cam.position_xyz[2], origin_z_m),
    ];

    let view = RefinementView {
        camera_pos_m: cam_pos,
        forward_xyz: cam.forward_xyz,
        viewport_height_px: budget.viewport_height_px,
        fov_y_deg: budget.fov_y_deg,
        focal_length_px: None,
        projected_total_tris: 0,
        old_tile_tris: 0,
    };
    let score_budget = RefinementBudget {
        max_triangles: usize::MAX,
        max_added_triangles: None,
        max_total_tris: usize::MAX,
        projected_total_tris: 0,
        ..budget.clone()
    };

    let d_min = budget.effective_min_distance_m();
    let (_, _, ws) = budget.effective_weights();

    let mut out = Vec::with_capacity(tile.columns.len());

    for lz in 0..n {
        for lx in 0..n {
            let Some(col) = tile.get_column(lx, lz) else {
                continue;
            };
            let spans = col.spans();
            if spans.is_empty() {
                continue;
            }

            let wx = origin_x_m + (f64::from(lx) + 0.5) * cs_f64;
            let wz = origin_z_m + (f64::from(lz) + 0.5) * cs_f64;
            let ix = lx as i32;
            let iz = lz as i32;

            // Representative surface Y closest to camera Y (handles multi-span arches/bridges).
            let rep_span = spans
                .iter()
                .min_by(|a, b| {
                    (a.hi_q.to_meters() - cam_pos[1])
                        .abs()
                        .total_cmp(&(b.hi_q.to_meters() - cam_pos[1]).abs())
                })
                .copied()
                .unwrap_or(spans[spans.len() - 1]);
            let rep_y = rep_span.hi_q.to_meters();

            let dx = wx - cam_pos[0];
            let dy = rep_y - cam_pos[1];
            let dz = wz - cam_pos[2];
            let raw_dist = (dx * dx + dy * dy + dz * dz).sqrt() as f32;
            let dist_m = if raw_dist.is_finite() {
                raw_dist.max(d_min)
            } else {
                10_000.0
            };

            // Analyze geometric discontinuities across all exposed spans in this column.
            let mut max_delta_h = 0.0f32;
            let mut max_curv_s2 = 0.0f32;
            let mut max_sil_err = 0.0f32;
            let mut has_cliff_drop = false;
            let mut has_terrace_step = false;
            let mut has_curb_edge = false;
            let mut has_rock_ledge = false;
            let mut has_seating_contact = false;
            let mut has_shore_edge = false;
            let mut is_paved_cell = false;
            let mut is_protected_cell = false;

            let mut max_exposed_wall_h = 0.0f32;
            for dir in SideDir::ALL {
                let (odx, odz) = dir.offset();
                if let Some(nbr) = halo.cardinal_neighbor(ix + odx, iz + odz) {
                    for exp in col.exposed_face_intervals(nbr) {
                        let h = (exp.hi_q.to_meters() - exp.lo_q.to_meters()) as f32;
                        if h > max_exposed_wall_h {
                            max_exposed_wall_h = h;
                        }
                    }
                }
            }
            if max_exposed_wall_h >= 0.75 {
                has_cliff_drop = true;
            } else if max_exposed_wall_h >= 0.125 {
                has_terrace_step = true;
            }

            for (s_idx, span) in spans.iter().enumerate() {
                if col.clearance_above(s_idx) == Q::ZERO {
                    continue;
                }
                if SpanFlags::has(span.flags, SpanFlags::PROTECTED)
                    || SpanFlags::has(span.flags, SpanFlags::WATER_CHANNEL)
                {
                    is_protected_cell = true;
                }
                let y_c = span.hi_q.to_meters() as f32;
                let is_urban_curb_span = is_curb_or_street_span(span);
                let is_rock_ledge_span = is_rock_or_overhang_span(span, s_idx > 0);
                let is_shore_span = is_shore_material_or_flag(span);
                if is_paved_span(span) {
                    is_paved_cell = true;
                }

                // Sample same-layer heights of the 4 cardinal neighbors.
                let mut nbr_ys = [y_c; 4];
                let mut mat_or_flag_change = false;
                let mut shore_neighbor_change = false;
                let mut local_step_max = 0.0f32;
                for (ni, dir) in SideDir::ALL.iter().enumerate() {
                    let (odx, odz) = dir.offset();
                    if let Some(nbr) = halo.cardinal_neighbor(ix + odx, iz + odz) {
                        if let Some((ny, nspan)) = nearest_exposed_top_span(nbr, span.hi_q) {
                            let ny_f = ny.to_meters() as f32;
                            nbr_ys[ni] = ny_f;
                            let step = (y_c - ny_f).abs();
                            local_step_max = local_step_max.max(step);
                            if nspan.material != span.material
                                || is_curb_or_street_span(&nspan) != is_urban_curb_span
                            {
                                mat_or_flag_change = true;
                            }
                            if is_shore_material_or_flag(&nspan) != is_shore_span {
                                shore_neighbor_change = true;
                            }
                        } else {
                            // Neighbor is empty air -> strong cliff drop!
                            let drop_h = (span.hi_q.to_meters() - span.lo_q.to_meters()) as f32;
                            nbr_ys[ni] = y_c - drop_h;
                            local_step_max = local_step_max.max(drop_h);
                            has_cliff_drop = true;
                        }
                    }
                }

                // Soft-compress extreme cliffs above 6 m so normal 1-4 m cliffs still compete fairly.
                let eff_dh = if local_step_max <= 6.0 {
                    local_step_max
                } else {
                    6.0 + 0.15 * (local_step_max - 6.0)
                };
                max_delta_h = max_delta_h.max(eff_dh);

                // Discrete Laplacian curvature term `kappa * s^2`.
                let laplacian = (4.0 * y_c - (nbr_ys[0] + nbr_ys[1] + nbr_ys[2] + nbr_ys[3])).abs()
                    * 0.25;
                max_curv_s2 = max_curv_s2.max(laplacian.min(4.0));

                // Silhouette / structural boundary error contribution.
                let mut sil = 0.0f32;
                if local_step_max >= 0.75 || max_exposed_wall_h >= 0.75 {
                    sil += 0.55 * cs;
                    has_cliff_drop = true;
                } else if local_step_max >= 0.125 {
                    sil += 0.32 * cs;
                    has_terrace_step = true;
                }
                if is_urban_curb_span && (local_step_max >= 0.08 || mat_or_flag_change) {
                    sil += 0.45 * cs;
                    has_curb_edge = true;
                }
                if is_rock_ledge_span
                    && (s_idx > 0
                        || SpanFlags::has(span.flags, SpanFlags::OVERHANG_ROOF)
                        || SpanFlags::has(span.flags, SpanFlags::ARCH_PILLAR)
                        || local_step_max >= 0.35
                        || max_exposed_wall_h >= 0.35)
                {
                    sil += 0.48 * cs;
                    has_rock_ledge = true;
                }
                if shore_neighbor_change {
                    sil += 0.36 * cs;
                    has_shore_edge = true;
                }
                if mat_or_flag_change && local_step_max < 0.08 {
                    // Pure flat material seam (e.g., cobble road flush with meadow edge).
                    sil += if is_urban_curb_span { 0.28 * cs } else { 0.0 };
                }

                max_sil_err = max_sil_err.max(sil);
            }

            // Geological RockFormationSpec salience boost on exposed cliff/rock cells.
            if (has_cliff_drop || has_rock_ledge || max_exposed_wall_h >= 0.35)
                && !topology.rock_formations.is_empty()
            {
                for rf in topology.rock_formations {
                    if point_in_polygon_xz(wx, wz, &rf.polygon_xz) {
                        max_sil_err += 0.22 * cs * rf.erosion_strength.clamp(0.1, 1.0);
                        has_rock_ledge = true;
                        break;
                    }
                }
            }

            // Architectural priority factors `C_edge`, `C_contact`, `C_road`, `C_shore` in `[0, 1]`.
            let mut c_edge = if has_cliff_drop || has_rock_ledge {
                1.0_f32
            } else if has_terrace_step {
                0.65_f32
            } else {
                0.0_f32
            };
            let mut c_contact = 0.0_f32;
            let mut c_road = if has_curb_edge { 1.0_f32 } else { 0.0_f32 };
            let mut c_shore = if has_shore_edge { 1.0_f32 } else { 0.0_f32 };
            let mut road_distance_m: Option<f32> = None;
            let mut shore_distance_m: Option<f32> = None;
            let mut surface_class = SurfaceClass::from_relief_material(rep_span.material);

            // Optional unified `WP-070-A` / `WP-070-I` SiteSurface enrichment.
            if let Some(site) = topology.site_surface {
                if let (Ok(xq), Ok(zq)) = (meters_to_q(wx), meters_to_q(wz)) {
                    if let Ok(s) = site.sample(xq, zq, SurfaceLayer::Engineered) {
                        surface_class = s.material;
                        if is_paved_surface_class(s.material) {
                            is_paved_cell = true;
                        }
                        road_distance_m = Some(s.road_distance_m);
                        shore_distance_m = Some(s.shore_distance_m);
                        let r_imp = road_importance_from_distance(s.road_distance_m);
                        if r_imp > 0.5 {
                            c_road = c_road.max(r_imp);
                            if s.road_distance_m.abs() <= 1.0 {
                                has_curb_edge = true;
                            }
                        }
                        let sh_imp = shore_importance_from_distance(s.shore_distance_m);
                        if sh_imp > 0.35 {
                            c_shore = c_shore.max(sh_imp);
                            has_shore_edge = true;
                        }
                    }
                }
            }

            // Building foundation seating perimeter polygons (`C_contact`).
            for footprint in topology.building_footprints_xz {
                let d_perim = distance_to_closed_polygon_edges_xz(wx, wz, footprint) as f32;
                let imp = contact_importance_from_distance(d_perim);
                if imp > c_contact {
                    c_contact = imp;
                }
                if imp >= 0.45 {
                    has_seating_contact = true;
                    max_sil_err += 0.32 * cs * imp;
                }
            }

            // Explicit road polylines (`C_road`).
            for road_poly in topology.road_polylines_xz {
                let d_road = distance_to_polyline_xz(wx, wz, road_poly) as f32;
                let imp = road_importance_from_distance(d_road);
                if imp > c_road {
                    c_road = imp;
                }
                if imp >= 0.55 {
                    has_curb_edge = true;
                    max_sil_err += 0.25 * cs * imp;
                }
            }

            // Explicit shoreline polylines (`C_shore`).
            for shore_poly in topology.shoreline_polylines_xz {
                let d_shore = distance_to_polyline_xz(wx, wz, shore_poly) as f32;
                let imp = shore_importance_from_distance(d_shore);
                if imp > c_shore {
                    c_shore = imp;
                }
                if imp >= 0.45 {
                    has_shore_edge = true;
                    max_sil_err += 0.28 * cs * imp;
                }
            }

            // External FeatureEdgeHint polylines (curbs, cliff rims, building seams, shorelines).
            let mut hint_kind: Option<BoundaryFeatureKind> = None;
            for hint in topology.feature_hints {
                let rad = hint.influence_radius_m.max(0.25);
                if distance_to_polyline_xz(wx, wz, &hint.polyline_xz) <= f64::from(rad) {
                    let boost = if hint.salience_boost_m.is_finite() && hint.salience_boost_m > 0.0
                    {
                        hint.salience_boost_m
                    } else {
                        0.35 * cs
                    };
                    max_sil_err += boost;
                    hint_kind = Some(hint.kind);
                    match hint.kind {
                        BoundaryFeatureKind::CliffEdge | BoundaryFeatureKind::RockLedge => {
                            c_edge = c_edge.max(0.90);
                        }
                        BoundaryFeatureKind::BuildingSeating => {
                            c_contact = 1.0;
                            has_seating_contact = true;
                        }
                        BoundaryFeatureKind::StreetCurb => {
                            c_road = 1.0;
                            has_curb_edge = true;
                        }
                        BoundaryFeatureKind::ShorelineEdge => {
                            c_shore = 1.0;
                            has_shore_edge = true;
                        }
                        BoundaryFeatureKind::FlatPavingDetail => {
                            is_paved_cell = true;
                        }
                        BoundaryFeatureKind::TerraceStep => {
                            c_edge = c_edge.max(0.65);
                        }
                        BoundaryFeatureKind::FlatInterior => {}
                    }
                }
            }

            let in_flat_detail_band =
                raw_dist.is_finite() && raw_dist <= budget.effective_flat_paving_max_distance_m();
            let flat_paving_eligible = !is_protected_cell
                && is_paved_cell
                && budget.refine_flat_paving
                && in_flat_detail_band;

            let kind = if let Some(hk) = hint_kind {
                hk
            } else if has_seating_contact {
                BoundaryFeatureKind::BuildingSeating
            } else if has_curb_edge {
                BoundaryFeatureKind::StreetCurb
            } else if has_shore_edge {
                BoundaryFeatureKind::ShorelineEdge
            } else if has_rock_ledge && !has_cliff_drop {
                BoundaryFeatureKind::RockLedge
            } else if has_cliff_drop {
                if has_rock_ledge && max_exposed_wall_h < 1.5 {
                    BoundaryFeatureKind::RockLedge
                } else {
                    BoundaryFeatureKind::CliffEdge
                }
            } else if has_terrace_step {
                BoundaryFeatureKind::TerraceStep
            } else if flat_paving_eligible {
                BoundaryFeatureKind::FlatPavingDetail
            } else {
                BoundaryFeatureKind::FlatInterior
            };

            // Route cell scoring through canonical `score_refinement` (Astra Plan §5.3).
            let effective_geom_dh = if kind == BoundaryFeatureKind::FlatPavingDetail
                && max_delta_h <= 1e-4
                && max_sil_err <= 1e-4
            {
                0.0
            } else {
                max_delta_h + ws * max_sil_err
            };
            let surface_cell = SurfaceCell {
                world_pos_m: [wx, rep_y, wz],
                cell_size_m: cs,
                delta_h_m: effective_geom_dh,
                curvature_s2_m: max_curv_s2,
                edge_importance: c_edge,
                contact_importance: c_contact,
                road_importance: c_road,
                shore_importance: c_shore,
                surface_class,
                walkable: rep_span.is_walkable(),
                protected: is_protected_cell,
                is_paved: is_paved_cell,
                road_distance_m,
                shore_distance_m,
            };
            let priority = score_refinement(&surface_cell, &view, &score_budget);

            let screen_error_px = if kind == BoundaryFeatureKind::FlatInterior {
                0.0
            } else {
                priority.priority_score
            };
            let desired_subdiv = if kind == BoundaryFeatureKind::FlatInterior {
                1
            } else {
                priority.desired_subdiv
            };

            out.push(CellErrorSample {
                lx,
                lz,
                kind,
                distance_m: dist_m,
                delta_h_m: max_delta_h,
                curvature_s2_m: max_curv_s2,
                silhouette_error_m: max_sil_err,
                screen_error_px,
                desired_subdiv,
            });
        }
    }

    out
}

/// Measure the maximum vertical deviation (in meters) between upward-facing (`+Y`) walkable
/// visual triangles in `packet` and the authoritative [`ColumnTile`] walkable span tops.
///
/// Ignores microscopic non-walkable rock strata notches tucked beneath an overhanging solid roof
/// (headroom `< 1.5 m`) so cliff-face geological strata shelves are not misclassified as walkable
/// decks.
pub fn measure_max_walkable_deviation_m(packet: &MeshPacket, columns: &ColumnTile) -> f32 {
    if columns.tile_cells == 0 || packet.indices.is_empty() {
        return 0.0;
    }
    let cs = columns.cell_size_m;
    let n = columns.tile_cells;
    let mut max_dev = 0.0f32;

    for tri in packet.indices.chunks_exact(3) {
        let i0 = tri[0] as usize;
        let i1 = tri[1] as usize;
        let i2 = tri[2] as usize;
        let n0 = packet.normals[i0];
        if n0[1] <= 0.5 {
            continue;
        }
        let p0 = packet.positions[i0];
        let p1 = packet.positions[i1];
        let p2 = packet.positions[i2];
        let cx = (p0[0] + p1[0] + p2[0]) / 3.0;
        let cy = (p0[1] + p1[1] + p2[1]) / 3.0;
        let cz = (p0[2] + p1[2] + p2[2]) / 3.0;

        let lx = (cx / cs).floor() as i64;
        let lz = (cz / cs).floor() as i64;
        if lx < 0 || lz < 0 || lx >= i64::from(n) || lz >= i64::from(n) {
            continue;
        }
        let Some(col) = columns.get_column(lx as u32, lz as u32) else {
            continue;
        };

        // Skip recessed cliff-wall strata notches lying strictly inside the solid height interval
        // of an authoritative span (significantly below its walkable top).
        let is_internal_cliff_notch = col.spans().iter().any(|s| {
            let lo = s.lo_q.to_meters_f32();
            let hi = s.hi_q.to_meters_f32();
            cy > lo + 0.05 && cy < hi - 0.05
        });
        if is_internal_cliff_notch {
            continue;
        }

        // Compare against nearest authoritative exposed walkable span top.
        let mut best_diff: Option<f32> = None;
        for (s_idx, span) in col.spans().iter().enumerate() {
            if col.clearance_above(s_idx) == Q::ZERO || !span.is_walkable() {
                continue;
            }
            let diff = (cy - span.hi_q.to_meters_f32()).abs();
            best_diff = Some(best_diff.map_or(diff, |prev| prev.min(diff)));
        }
        if let Some(diff) = best_diff {
            max_dev = max_dev.max(diff);
        }
    }

    max_dev
}

/// Count exact T-junctions in `packet`: vertices that lie strictly in the interior of another
/// triangle's edge within `1e-4 m`. A watertight conforming mesh returns `0`.
pub fn count_mesh_t_junctions(packet: &MeshPacket) -> usize {
    if packet.indices.len() < 3 {
        return 0;
    }
    let unique_verts = collect_unique_quantized_positions(&packet.positions);
    let spatial = SpatialPointIndex::build(&unique_verts, 0.5);
    let mut count = 0usize;
    let mut candidates = Vec::new();

    for tri in packet.indices.chunks_exact(3) {
        let pts = [
            packet.positions[tri[0] as usize],
            packet.positions[tri[1] as usize],
            packet.positions[tri[2] as usize],
        ];
        for e in 0..3 {
            let a = pts[e];
            let b = pts[(e + 1) % 3];
            candidates.clear();
            spatial.query_segment_aabb(a, b, 2e-4, &mut candidates);
            for &vid in &candidates {
                let v = unique_verts[vid];
                if point_strictly_on_segment(v, a, b, 1e-4).is_some() {
                    count += 1;
                }
            }
        }
    }
    count
}

// ---------------------------------------------------------------------------
// Core Watertight Hard-Edged Refinement Mesher Implementation
// ---------------------------------------------------------------------------

struct RefinedBuildOutput {
    packet: MeshPacket,
    max_walkable_deviation_m: f32,
    refined_top_quads: usize,
    refined_wall_quads: usize,
    step_riser_quads: usize,
    t_junction_splits: usize,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
enum SideDir {
    West,
    East,
    North,
    South,
}

impl SideDir {
    const ALL: [Self; 4] = [Self::West, Self::East, Self::North, Self::South];

    #[inline]
    const fn offset(self) -> (i32, i32) {
        match self {
            Self::West => (-1, 0),
            Self::East => (1, 0),
            Self::North => (0, -1),
            Self::South => (0, 1),
        }
    }

    #[inline]
    const fn opposite(self) -> Self {
        match self {
            Self::West => Self::East,
            Self::East => Self::West,
            Self::North => Self::South,
            Self::South => Self::North,
        }
    }

    #[inline]
    const fn normal(self) -> [f32; 3] {
        match self {
            Self::West => [-1.0, 0.0, 0.0],
            Self::East => [1.0, 0.0, 0.0],
            Self::North => [0.0, 0.0, -1.0],
            Self::South => [0.0, 0.0, 1.0],
        }
    }

    #[inline]
    const fn tangent_v0_to_v1(self) -> (i32, i32) {
        match self {
            Self::West => (0, 1),
            Self::East => (0, -1),
            Self::North => (-1, 0),
            Self::South => (1, 0),
        }
    }
}

#[derive(Clone, Copy)]
struct FullVert {
    pos: [f32; 3],
    norm: [f32; 3],
    uv: [f32; 2],
    color: [f32; 4],
    custom0: [f32; 4],
    custom1: [f32; 4],
}

impl FullVert {
    #[inline]
    fn lerp(a: Self, b: Self, t: f32) -> Self {
        let u = 1.0 - t;
        let raw_c0 = [
            a.custom0[0] * u + b.custom0[0] * t,
            a.custom0[1] * u + b.custom0[1] * t,
            a.custom0[2] * u + b.custom0[2] * t,
            a.custom0[3] * u + b.custom0[3] * t,
        ];
        let raw_c1 = [
            a.custom1[0] * u + b.custom1[0] * t,
            a.custom1[1] * u + b.custom1[1] * t,
            a.custom1[2] * u + b.custom1[2] * t,
            a.custom1[3] * u + b.custom1[3] * t,
        ];
        let (custom0, custom1) = canonicalize_packed_channels(raw_c0, raw_c1).as_tuple();
        Self {
            pos: [
                a.pos[0] * u + b.pos[0] * t,
                a.pos[1] * u + b.pos[1] * t,
                a.pos[2] * u + b.pos[2] * t,
            ],
            // Preserve flat hard-edged normal verbatim (never blend across creases).
            norm: a.norm,
            uv: [a.uv[0] * u + b.uv[0] * t, a.uv[1] * u + b.uv[1] * t],
            color: [
                a.color[0] * u + b.color[0] * t,
                a.color[1] * u + b.color[1] * t,
                a.color[2] * u + b.color[2] * t,
                a.color[3] * u + b.color[3] * t,
            ],
            custom0,
            custom1,
        }
    }
}

struct RefinedBuilder {
    tris: Vec<[FullVert; 3]>,
}

impl RefinedBuilder {
    fn with_capacity(tri_cap: usize) -> Self {
        Self {
            tris: Vec::with_capacity(tri_cap),
        }
    }

    #[inline]
    fn push_tri(&mut self, v0: FullVert, v1: FullVert, v2: FullVert) {
        if let Some(geom_n) = compute_cw_normal(v0.pos, v1.pos, v2.pos) {
            if dot3(geom_n, v0.norm) > 0.0 {
                self.tris.push([v0, v1, v2]);
            } else {
                // Ensure strict Godot CW front-face orientation even under tiny numeric edge cases.
                self.tris.push([v0, v2, v1]);
            }
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn push_quad(
        &mut self,
        verts: [[f32; 3]; 4],
        normal: [f32; 3],
        uvs: [[f32; 2]; 4],
        base_rgb: [f32; 3],
        ao_vals: [f32; 4],
        custom0: [f32; 4],
        custom1: [f32; 4],
    ) {
        let mk = |i: usize| {
            let ao = ao_vals[i].clamp(0.0, 1.0);
            FullVert {
                pos: verts[i],
                norm: normal,
                uv: uvs[i],
                color: [base_rgb[0] * ao, base_rgb[1] * ao, base_rgb[2] * ao, ao],
                custom0,
                custom1,
            }
        };
        let v0 = mk(0);
        let v1 = mk(1);
        let v2 = mk(2);
        let v3 = mk(3);

        let flip_diag = (ao_vals[0] + ao_vals[2]) + 1e-4 < (ao_vals[1] + ao_vals[3]);
        if flip_diag {
            self.push_tri(v0, v1, v3);
            self.push_tri(v1, v2, v3);
        } else {
            self.push_tri(v0, v1, v2);
            self.push_tri(v0, v2, v3);
        }
    }

    /// Emit a canonical horizontal `+Y` or `-Y` voxel quad spanning `[x0, x1] x [z0, z1]` at `y`.
    #[allow(clippy::too_many_arguments)]
    fn push_horiz_quad(
        &mut self,
        x0: f32,
        x1: f32,
        z0: f32,
        z1: f32,
        y: f32,
        is_top: bool,
        base_rgb: [f32; 3],
        ao_vals: [f32; 4],
        custom0: [f32; 4],
        custom1: [f32; 4],
    ) {
        if (x1 - x0) <= 1e-4 || (z1 - z0) <= 1e-4 {
            return;
        }
        let normal = if is_top {
            [0.0, 1.0, 0.0]
        } else {
            [0.0, -1.0, 0.0]
        };
        let (verts, uvs) = if is_top {
            (
                [
                    [x0, y, z0],
                    [x1, y, z0],
                    [x1, y, z1],
                    [x0, y, z1],
                ],
                [[x0, z0], [x1, z0], [x1, z1], [x0, z1]],
            )
        } else {
            (
                [
                    [x0, y, z0],
                    [x0, y, z1],
                    [x1, y, z1],
                    [x1, y, z0],
                ],
                [[x0, z0], [x0, z1], [x1, z1], [x1, z0]],
            )
        };
        self.push_quad(verts, normal, uvs, base_rgb, ao_vals, custom0, custom1);
    }

    /// Emit a canonical vertical `±X / ±Z` voxel quad on `plane_coord` spanning `[r0, r1] x [y_lo, y_hi]`.
    #[allow(clippy::too_many_arguments)]
    fn push_side_quad(
        &mut self,
        dir: SideDir,
        plane_coord: f32,
        r0: f32,
        r1: f32,
        y_lo: f32,
        y_hi: f32,
        base_rgb: [f32; 3],
        ao_vals: [f32; 4],
        custom0: [f32; 4],
        custom1: [f32; 4],
    ) {
        if (r1 - r0) <= 1e-4 || (y_hi - y_lo) <= 1e-4 {
            return;
        }
        let normal = dir.normal();
        let (verts, uvs) = match dir {
            SideDir::West => (
                [
                    [plane_coord, y_hi, r0],
                    [plane_coord, y_hi, r1],
                    [plane_coord, y_lo, r1],
                    [plane_coord, y_lo, r0],
                ],
                [[r0, y_hi], [r1, y_hi], [r1, y_lo], [r0, y_lo]],
            ),
            SideDir::East => (
                [
                    [plane_coord, y_hi, r1],
                    [plane_coord, y_hi, r0],
                    [plane_coord, y_lo, r0],
                    [plane_coord, y_lo, r1],
                ],
                [[r1, y_hi], [r0, y_hi], [r0, y_lo], [r1, y_lo]],
            ),
            SideDir::North => (
                [
                    [r1, y_hi, plane_coord],
                    [r0, y_hi, plane_coord],
                    [r0, y_lo, plane_coord],
                    [r1, y_lo, plane_coord],
                ],
                [[r1, y_hi], [r0, y_hi], [r0, y_lo], [r1, y_lo]],
            ),
            SideDir::South => (
                [
                    [r0, y_hi, plane_coord],
                    [r1, y_hi, plane_coord],
                    [r1, y_lo, plane_coord],
                    [r0, y_lo, plane_coord],
                ],
                [[r0, y_hi], [r1, y_hi], [r1, y_lo], [r0, y_lo]],
            ),
        };
        self.push_quad(verts, normal, uvs, base_rgb, ao_vals, custom0, custom1);
    }

    /// Emit a watertight conforming perimeter fan for an unrefined horizontal cell `[x0, x1] x [z0, z1]`
    /// whose 4 sides `[north, east, south, west]` each have `>= 1` subdivisions matching adjacent refined cells.
    #[allow(clippy::too_many_arguments)]
    fn push_conforming_horiz_fan(
        &mut self,
        x0: f32,
        x1: f32,
        z0: f32,
        z1: f32,
        y: f32,
        is_top: bool,
        edge_divs: [u32; 4], // [north(z0), east(x1), south(z1), west(x0)]
        base_rgb: [f32; 3],
        ao_vals: [f32; 4], // top order: [NW, NE, SE, SW]; bot order: [NW, SW, SE, NE]
        custom0: [f32; 4],
        custom1: [f32; 4],
    ) {
        let normal = if is_top {
            [0.0, 1.0, 0.0]
        } else {
            [0.0, -1.0, 0.0]
        };
        let (ao_nw, ao_ne, ao_se, ao_sw) = if is_top {
            (ao_vals[0], ao_vals[1], ao_vals[2], ao_vals[3])
        } else {
            (ao_vals[0], ao_vals[3], ao_vals[2], ao_vals[1])
        };
        let eval_ao = |u: f32, v: f32| -> f32 {
            let top = ao_nw * (1.0 - u) + ao_ne * u;
            let bot = ao_sw * (1.0 - u) + ao_se * u;
            (top * (1.0 - v) + bot * v).clamp(0.0, 1.0)
        };
        let mk = |u: f32, v: f32| -> FullVert {
            let x = x0 + (x1 - x0) * u;
            let z = z0 + (z1 - z0) * v;
            let ao = eval_ao(u, v);
            FullVert {
                pos: [x, y, z],
                norm: normal,
                uv: [x, z],
                color: [base_rgb[0] * ao, base_rgb[1] * ao, base_rgb[2] * ao, ao],
                custom0,
                custom1,
            }
        };

        let center = mk(0.5, 0.5);
        let mut ring: Vec<FullVert> = Vec::with_capacity(
            (edge_divs[0] + edge_divs[1] + edge_divs[2] + edge_divs[3]) as usize,
        );

        // Walk CW when viewed from +Y: North (0->1, 0), East (1, 0->1), South (1->0, 1), West (0, 1->0).
        let n_div = edge_divs[0].max(1);
        for i in 0..n_div {
            ring.push(mk(i as f32 / n_div as f32, 0.0));
        }
        let e_div = edge_divs[1].max(1);
        for i in 0..e_div {
            ring.push(mk(1.0, i as f32 / e_div as f32));
        }
        let s_div = edge_divs[2].max(1);
        for i in 0..s_div {
            ring.push(mk(1.0 - i as f32 / s_div as f32, 1.0));
        }
        let w_div = edge_divs[3].max(1);
        for i in 0..w_div {
            ring.push(mk(0.0, 1.0 - i as f32 / w_div as f32));
        }

        let rlen = ring.len();
        for i in 0..rlen {
            let a = ring[i];
            let b = ring[(i + 1) % rlen];
            if is_top {
                self.push_tri(center, a, b);
            } else {
                self.push_tri(center, b, a);
            }
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct MergeKey {
    material: u16,
    ao: [u8; 4],
    c0_q: [u8; 4],
    c1_q: [u8; 4],
}

impl MergeKey {
    fn new(material: ReliefMaterialId, ao: [u8; 4], custom0: [f32; 4], custom1: [f32; 4]) -> Self {
        let q4 = |v: [f32; 4]| -> [u8; 4] {
            [
                (v[0].clamp(0.0, 1.0) * SEMANTIC_QUANT_STEPS).round() as u8,
                (v[1].clamp(0.0, 1.0) * SEMANTIC_QUANT_STEPS).round() as u8,
                (v[2].clamp(0.0, 1.0) * SEMANTIC_QUANT_STEPS).round() as u8,
                (v[3].clamp(0.0, 1.0) * SEMANTIC_QUANT_STEPS).round() as u8,
            ]
        };
        Self {
            material: material.0,
            ao,
            c0_q: q4(custom0),
            c1_q: q4(custom1),
        }
    }

    #[inline]
    const fn ao_const_along_x(self, is_top: bool) -> bool {
        if is_top {
            self.ao[0] == self.ao[1] && self.ao[3] == self.ao[2]
        } else {
            self.ao[0] == self.ao[3] && self.ao[1] == self.ao[2]
        }
    }

    #[inline]
    const fn ao_const_along_z(self, is_top: bool) -> bool {
        if is_top {
            self.ao[0] == self.ao[3] && self.ao[1] == self.ao[2]
        } else {
            self.ao[0] == self.ao[1] && self.ao[3] == self.ao[2]
        }
    }

    #[inline]
    const fn ao_const_along_side_run(self) -> bool {
        self.ao[0] == self.ao[1] && self.ao[3] == self.ao[2]
    }
}

#[derive(Clone, Copy)]
struct HorizCell {
    key: MergeKey,
    material: ReliefMaterialId,
    flags: u32,
    ao_vals: [f32; 4],
    custom0: [f32; 4],
    custom1: [f32; 4],
}

#[derive(Clone, Copy)]
struct SideCell {
    key: MergeKey,
    material: ReliefMaterialId,
    flags: u32,
    ao_vals: [f32; 4],
    custom0: [f32; 4],
    custom1: [f32; 4],
    owner_lx: u32,
    owner_lz: u32,
}

fn build_refined_mesh_packet(
    input_packet: &MeshPacket,
    budget: &RefinementBudget,
    topology: &SurfaceTopology<'_>,
    cell_subdiv: &[u32],
    cell_kind: &[BoundaryFeatureKind],
    inherited_materials: Option<&InheritedMaterialLookup>,
) -> RefinedBuildOutput {
    let tile = topology.columns;
    let n = tile.tile_cells;
    let nu = n as usize;
    let cs = tile.cell_size_m;
    let cs_f64 = f64::from(cs);
    let cell_q = tile.cell_size_q().unwrap_or(Q(2_000));
    let (ox_q, oz_q) = tile.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let origin_x_m = ox_q.to_meters();
    let origin_z_m = oz_q.to_meters();
    let ao_probe_q = Q(cell_q.0.max(500));

    let empty_col = ColumnSpans::new();
    let halo = RefineHalo {
        tile,
        neighbors: &topology.neighbors,
        n,
        origin_x_m,
        origin_z_m,
        cs_f64,
        empty: &empty_col,
    };

    let mut top_slices: BTreeMap<i64, Vec<Option<HorizCell>>> = BTreeMap::new();
    let mut bot_slices: BTreeMap<i64, Vec<Option<HorizCell>>> = BTreeMap::new();
    let mut side_slices: BTreeMap<(SideDir, u32, i64, i64), Vec<Option<SideCell>>> = BTreeMap::new();

    // Track per-cell exposed side directions so opposite-face thin pillars stay self-intersection free.
    let mut exposed_dir_mask = vec![0u8; nu * nu];
    // Track per-cell max wall subdivision touching `(y_raw, edge)` for zero-T-junction horizontal edges.
    let slice_len = nu * nu;

    for lz in 0..n {
        for lx in 0..n {
            let Some(col) = tile.get_column(lx, lz) else {
                continue;
            };
            let spans = col.spans();
            if spans.is_empty() {
                continue;
            }
            let wx = origin_x_m + (f64::from(lx) + 0.5) * cs_f64;
            let wz = origin_z_m + (f64::from(lz) + 0.5) * cs_f64;
            let ix = lx as i32;
            let iz = lz as i32;
            let idx = (lz as usize) * nu + (lx as usize);

            for (s_idx, span) in spans.iter().enumerate() {
                let clearance_above = col.clearance_above(s_idx);
                if clearance_above > Q::ZERO {
                    let y_m = span.hi_q.to_meters();
                    let macro_slope = halo.estimate_local_slope(ix, iz, span.hi_q);
                    let (custom0, custom1) = resolve_face_channels(
                        topology.material_fn,
                        inherited_materials,
                        wx,
                        y_m,
                        wz,
                        lx,
                        lz,
                        span.hi_q.0,
                        0, // +Y
                        span.material,
                        [0.0, 1.0, 0.0],
                        macro_slope,
                    );
                    let (ao_levels, ao_vals) =
                        compute_top_ao(&halo, ix, iz, span.hi_q, ao_probe_q, clearance_above);
                    let key = MergeKey::new(span.material, ao_levels, custom0, custom1);
                    let slice = top_slices
                        .entry(span.hi_q.0)
                        .or_insert_with(|| vec![None; slice_len]);
                    slice[idx] = Some(HorizCell {
                        key,
                        material: span.material,
                        flags: span.flags,
                        ao_vals,
                        custom0,
                        custom1,
                    });
                }

                let underside_exposed = if s_idx > 0 {
                    span.lo_q > spans[s_idx - 1].hi_q
                } else {
                    is_bottom_span_underside_exposed(&halo, ix, iz, span)
                };
                if underside_exposed {
                    let y_m = span.lo_q.to_meters();
                    let (custom0, custom1) = resolve_face_channels(
                        topology.material_fn,
                        inherited_materials,
                        wx,
                        y_m,
                        wz,
                        lx,
                        lz,
                        span.lo_q.0,
                        1, // -Y
                        span.material,
                        [0.0, -1.0, 0.0],
                        0.0,
                    );
                    let (ao_levels, ao_vals) = compute_bottom_ao(&halo, ix, iz, span.lo_q, ao_probe_q);
                    let key = MergeKey::new(span.material, ao_levels, custom0, custom1);
                    let slice = bot_slices
                        .entry(span.lo_q.0)
                        .or_insert_with(|| vec![None; slice_len]);
                    slice[idx] = Some(HorizCell {
                        key,
                        material: span.material,
                        flags: span.flags,
                        ao_vals,
                        custom0,
                        custom1,
                    });
                }
            }

            for (di, dir) in SideDir::ALL.iter().enumerate() {
                let (dx, dz) = dir.offset();
                let Some(nbr_col) = halo.cardinal_neighbor(ix + dx, iz + dz) else {
                    continue;
                };
                let exposed = col.exposed_face_intervals(nbr_col);
                if exposed.is_empty() {
                    continue;
                }
                exposed_dir_mask[idx] |= 1u8 << di;
                let normal = dir.normal();
                let (plane_idx, run_idx) = match dir {
                    SideDir::West => (lx, lz),
                    SideDir::East => (lx + 1, lz),
                    SideDir::North => (lz, lx),
                    SideDir::South => (lz + 1, lx),
                };

                for exp in exposed {
                    let y_mid_m = 0.5 * (exp.lo_q.to_meters() + exp.hi_q.to_meters());
                    let (custom0, custom1) = resolve_face_channels(
                        topology.material_fn,
                        inherited_materials,
                        wx,
                        y_mid_m,
                        wz,
                        lx,
                        lz,
                        exp.hi_q.0,
                        2 + di as u8,
                        exp.material,
                        normal,
                        std::f32::consts::FRAC_PI_2,
                    );
                    let (ao_levels, ao_vals) =
                        compute_side_ao(&halo, ix, iz, *dir, exp.lo_q, exp.hi_q, ao_probe_q);
                    let key = MergeKey::new(exp.material, ao_levels, custom0, custom1);
                    let row = side_slices
                        .entry((*dir, plane_idx, exp.lo_q.0, exp.hi_q.0))
                        .or_insert_with(|| vec![None; nu]);
                    let flags = span_flags_covering_interval(col, exp.lo_q, exp.hi_q);
                    row[run_idx as usize] = Some(SideCell {
                        key,
                        material: exp.material,
                        flags,
                        ao_vals,
                        custom0,
                        custom1,
                        owner_lx: lx,
                        owner_lz: lz,
                    });
                }
            }
        }
    }

    let mut builder = RefinedBuilder::with_capacity(input_packet.indices.len() / 3 + 512);
    let mut max_walkable_dev = 0.0f32;
    let mut refined_top_quads = 0usize;
    let mut refined_wall_quads = 0usize;
    let mut step_riser_quads = 0usize;

    let max_dev = budget.effective_max_walkable_deviation_m();

    // 1. Emit +Y horizontal top slices (refined cells with <= 0.02 m hard-edged voxel micro-relief,
    //    unrefined neighbors with conforming perimeter fans, distant flat interiors greedy-merged).
    for (&y_raw, slice) in &top_slices {
        let y_auth = Q(y_raw).to_meters_f32();
        let (r_quads, riser_q, slice_max_dev) = emit_refined_horizontal_slice(
            &mut builder,
            slice,
            &halo,
            y_raw,
            y_auth,
            true,
            cell_subdiv,
            cell_kind,
            budget,
            topology,
            max_dev,
        );
        refined_top_quads += r_quads;
        step_riser_quads += riser_q;
        max_walkable_dev = max_walkable_dev.max(slice_max_dev);
    }

    // 2. Emit -Y underside ceiling slices (strictly upward vault micro-steps preserving arch/bridge clearance).
    for (&y_raw, slice) in &bot_slices {
        let y_auth = Q(y_raw).to_meters_f32();
        let (r_quads, riser_q, _) = emit_refined_horizontal_slice(
            &mut builder,
            slice,
            &halo,
            y_raw,
            y_auth,
            false,
            cell_subdiv,
            cell_kind,
            budget,
            topology,
            max_dev,
        );
        refined_top_quads += r_quads;
        step_riser_quads += riser_q;
    }

    // 3. Emit ±X / ±Z vertical cliff walls, terrace risers, street curbs & rock ledges.
    for (&(dir, plane_idx, lo_raw, hi_raw), row) in &side_slices {
        let y_lo = Q(lo_raw).to_meters_f32();
        let y_hi = Q(hi_raw).to_meters_f32();
        let is_outer_border = plane_idx == 0 || plane_idx == n;
        let wall_q = emit_refined_side_row(
            &mut builder,
            row,
            dir,
            plane_idx,
            cs,
            origin_x_m,
            origin_z_m,
            y_lo,
            y_hi,
            is_outer_border,
            cell_subdiv,
            cell_kind,
            &exposed_dir_mask,
            n,
            budget,
            topology,
        );
        refined_wall_quads += wall_q;
    }

    // 4. Universal spatial-hashed conforming T-junction sealing pass (guarantees 0 T-junctions
    //    across mixed 0.125/0.25/0.5/1.0 m multi-span edges without moving any vertex!).
    let t_junction_splits = seal_interior_t_junctions(&mut builder.tris);

    // 5. Pack buffers and preserve authoritative `collider_tris` bit-for-bit!
    let vcount = builder.tris.len() * 3;
    let mut positions = Vec::with_capacity(vcount);
    let mut normals = Vec::with_capacity(vcount);
    let mut uvs = Vec::with_capacity(vcount);
    let mut colors = Vec::with_capacity(vcount);
    let mut custom0 = Vec::with_capacity(vcount);
    let mut custom1 = Vec::with_capacity(vcount);
    let mut indices = Vec::with_capacity(vcount);

    for tri in builder.tris {
        let base = positions.len() as u32;
        for v in tri {
            positions.push(v.pos);
            normals.push(v.norm);
            uvs.push(v.uv);
            colors.push(v.color);
            custom0.push(v.custom0);
            custom1.push(v.custom1);
        }
        indices.push(base);
        indices.push(base + 1);
        indices.push(base + 2);
    }

    let mut packet = MeshPacket {
        positions,
        normals,
        uvs,
        colors,
        custom0,
        custom1,
        indices,
        collider_tris: input_packet.collider_tris.clone(),
        revision: input_packet.revision,
        lod: input_packet.lod,
        tile_coords: input_packet.tile_coords,
        digest: [0u8; 32],
    };
    packet.seal();

    RefinedBuildOutput {
        packet,
        max_walkable_deviation_m: max_walkable_dev,
        refined_top_quads,
        refined_wall_quads,
        step_riser_quads,
        t_junction_splits,
    }
}

// ---------------------------------------------------------------------------
// Horizontal (+Y / -Y) Adaptive Refinement & Conforming Transition Emitter
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn emit_refined_horizontal_slice(
    builder: &mut RefinedBuilder,
    slice: &[Option<HorizCell>],
    halo: &RefineHalo<'_>,
    y_raw: i64,
    y_auth: f32,
    is_top: bool,
    cell_subdiv: &[u32],
    cell_kind: &[BoundaryFeatureKind],
    budget: &RefinementBudget,
    topology: &SurfaceTopology<'_>,
    max_dev: f32,
) -> (usize, usize, f32) {
    let n = halo.n;
    let nu = n as usize;
    let cs = halo.tile.cell_size_m;
    let normal = if is_top {
        [0.0, 1.0, 0.0]
    } else {
        [0.0, -1.0, 0.0]
    };

    // Precompute per-cell refined sub-voxel elevation offsets `dy` so adjacent refined cells can
    // close exact height differences across cell boundaries without duplicate or missing risers.
    let mut cell_dy_grids: Vec<Option<Vec<f32>>> = vec![None; nu * nu];
    let mut max_observed_dev = 0.0f32;

    for lz in 0..nu {
        for lx in 0..nu {
            let idx = lz * nu + lx;
            let Some(cell) = slice[idx] else {
                continue;
            };
            let k = cell_subdiv[idx];
            if k <= 1 {
                continue;
            }
            let grid = compute_cell_sub_dy_grid(
                halo,
                lx as u32,
                lz as u32,
                y_raw,
                is_top,
                cell,
                k,
                cell_kind[idx],
                budget,
                topology,
                max_dev,
            );
            for &d in &grid {
                max_observed_dev = max_observed_dev.max(d.abs());
            }
            cell_dy_grids[idx] = Some(grid);
        }
    }

    // Identify which unrefined cells touch a refined neighbor (requiring a conforming fan rather
    // than 2D greedy merging across the refined edge).
    let mut needs_fan = vec![false; nu * nu];
    let mut fan_divs = vec![[1u32; 4]; nu * nu]; // [North, East, South, West]
    for lz in 0..nu {
        for lx in 0..nu {
            let idx = lz * nu + lx;
            if slice[idx].is_none() || cell_subdiv[idx] > 1 {
                continue;
            }
            let north_k = if lz > 0 {
                neighbor_edge_div(slice, cell_subdiv, lx, lz - 1, nu)
            } else {
                1
            };
            let east_k = if lx + 1 < nu {
                neighbor_edge_div(slice, cell_subdiv, lx + 1, lz, nu)
            } else {
                1
            };
            let south_k = if lz + 1 < nu {
                neighbor_edge_div(slice, cell_subdiv, lx, lz + 1, nu)
            } else {
                1
            };
            let west_k = if lx > 0 {
                neighbor_edge_div(slice, cell_subdiv, lx - 1, lz, nu)
            } else {
                1
            };
            if north_k > 1 || east_k > 1 || south_k > 1 || west_k > 1 {
                needs_fan[idx] = true;
                fan_divs[idx] = [north_k, east_k, south_k, west_k];
            }
        }
    }

    // A. Emit unrefined flat interior cells via lossless 2D greedy quad merging.
    let mut visited = vec![false; nu * nu];
    for z0 in 0..nu {
        for x0 in 0..nu {
            let start_idx = z0 * nu + x0;
            if visited[start_idx] || cell_subdiv[start_idx] > 1 || needs_fan[start_idx] {
                continue;
            }
            let Some(cell) = slice[start_idx] else {
                continue;
            };

            let mut w = 1usize;
            let mut h = 1usize;
            if cell.key.ao_const_along_x(is_top) {
                while x0 + w < nu {
                    let idx = z0 * nu + (x0 + w);
                    if visited[idx] || cell_subdiv[idx] > 1 || needs_fan[idx] {
                        break;
                    }
                    if let Some(next) = slice[idx] {
                        if next.key == cell.key {
                            w += 1;
                            continue;
                        }
                    }
                    break;
                }
            }
            if cell.key.ao_const_along_z(is_top) {
                'grow_z: while z0 + h < nu {
                    for dx in 0..w {
                        let idx = (z0 + h) * nu + (x0 + dx);
                        if visited[idx] || cell_subdiv[idx] > 1 || needs_fan[idx] {
                            break 'grow_z;
                        }
                        match slice[idx] {
                            Some(next) if next.key == cell.key => {}
                            _ => break 'grow_z,
                        }
                    }
                    h += 1;
                }
            }

            for dz in 0..h {
                for dx in 0..w {
                    visited[(z0 + dz) * nu + (x0 + dx)] = true;
                }
            }

            let rgb = material_base_rgb(cell.material, normal);
            builder.push_horiz_quad(
                (x0 as f32) * cs,
                ((x0 + w) as f32) * cs,
                (z0 as f32) * cs,
                ((z0 + h) as f32) * cs,
                y_auth,
                is_top,
                rgb,
                cell.ao_vals,
                cell.custom0,
                cell.custom1,
            );
        }
    }

    // B. Emit unrefined transition cells bordering refined cells as zero-T-junction conforming fans.
    for lz in 0..nu {
        for lx in 0..nu {
            let idx = lz * nu + lx;
            if !needs_fan[idx] {
                continue;
            }
            let Some(cell) = slice[idx] else {
                continue;
            };
            let rgb = material_base_rgb(cell.material, normal);
            builder.push_conforming_horiz_fan(
                (lx as f32) * cs,
                ((lx + 1) as f32) * cs,
                (lz as f32) * cs,
                ((lz + 1) as f32) * cs,
                y_auth,
                is_top,
                fan_divs[idx],
                rgb,
                cell.ao_vals,
                cell.custom0,
                cell.custom1,
            );
        }
    }

    // C. Emit refined cells (`k in {2, 4, 8}`, `0.125-0.25 m` sub-voxels) + exact micro-riser closures.
    let mut refined_quads = 0usize;
    let mut riser_quads = 0usize;

    for lz in 0..nu {
        for lx in 0..nu {
            let idx = lz * nu + lx;
            let Some(cell) = slice[idx] else {
                continue;
            };
            let k = cell_subdiv[idx] as usize;
            if k <= 1 {
                continue;
            }
            let Some(dy_grid) = cell_dy_grids[idx].as_ref() else {
                continue;
            };

            let sub_s = cs / (k as f32);
            let cx0 = (lx as f32) * cs;
            let cz0 = (lz as f32) * cs;
            let base_rgb = material_base_rgb(cell.material, normal);

            // Emit crisp hard-edged sub-voxel horizontal facets.
            // Sub-cells with identical `dy` inside the same cell can merge in 1D along X where
            // adjacent Z rows don't introduce perpendicular steps, preserving sharp 0.125-0.25 m edges.
            let mut sub_visited = vec![false; k * k];
            for sz in 0..k {
                for sx in 0..k {
                    let sidx = sz * k + sx;
                    if sub_visited[sidx] {
                        continue;
                    }
                    let dy = dy_grid[sidx];
                    // Only merge consecutive flat zero-offset interior sub-cells that don't touch a
                    // cell boundary with a finer neighbor.
                    let can_merge = dy.abs() <= 1e-6 && sz > 0 && sz + 1 < k;
                    let mut run = 1usize;
                    if can_merge {
                        while sx + run < k - 1 {
                            let nidx = sz * k + (sx + run);
                            if !sub_visited[nidx] && dy_grid[nidx].abs() <= 1e-6 {
                                run += 1;
                            } else {
                                break;
                            }
                        }
                    }
                    for dx in 0..run {
                        sub_visited[sz * k + (sx + dx)] = true;
                    }

                    let px0 = cx0 + (sx as f32) * sub_s;
                    let px1 = cx0 + ((sx + run) as f32) * sub_s;
                    let pz0 = cz0 + (sz as f32) * sub_s;
                    let pz1 = cz0 + ((sz + 1) as f32) * sub_s;
                    let y = y_auth + dy;

                    // Interpolate cell AO + add subtle crevice darkening on recessed micro-voxels.
                    let u0 = (sx as f32) / (k as f32);
                    let u1 = ((sx + run) as f32) / (k as f32);
                    let v0 = (sz as f32) / (k as f32);
                    let v1 = ((sz + 1) as f32) / (k as f32);
                    let micro_ao_mul = if dy < -1e-4 {
                        0.91
                    } else if dy > 1e-4 {
                        1.0
                    } else {
                        0.98
                    };
                    let sub_ao = interpolate_horiz_ao(cell.ao_vals, is_top, u0, u1, v0, v1, micro_ao_mul);

                    let (c0, c1) = if let Some(mat_fn) = topology.material_fn {
                        let swx = halo.origin_x_m + f64::from(0.5 * (px0 + px1));
                        let swz = halo.origin_z_m + f64::from(0.5 * (pz0 + pz1));
                        let sample = mat_fn(swx, f64::from(y), swz, cell.material);
                        encode_surface(&sample).as_tuple()
                    } else {
                        (cell.custom0, cell.custom1)
                    };

                    builder.push_horiz_quad(
                        px0, px1, pz0, pz1, y, is_top, base_rgb, sub_ao, c0, c1,
                    );
                    refined_quads += 1;
                }
            }

            // Emit watertight vertical micro-riser quads wherever adjacent sub-cells differ in `dy`
            // (both inside this cell AND across all 4 cell perimeter boundaries).
            for sz in 0..k {
                for sx in 0..k {
                    let dy_self = dy_grid[sz * k + sx];
                    let y_self = y_auth + dy_self;
                    let px0 = cx0 + (sx as f32) * sub_s;
                    let px1 = cx0 + ((sx + 1) as f32) * sub_s;
                    let pz0 = cz0 + (sz as f32) * sub_s;
                    let pz1 = cz0 + ((sz + 1) as f32) * sub_s;

                    for dir in SideDir::ALL {
                        let (plane_coord, r0, r1) = match dir {
                            SideDir::West => (px0, pz0, pz1),
                            SideDir::East => (px1, pz0, pz1),
                            SideDir::North => (pz0, px0, px1),
                            SideDir::South => (pz1, px0, px1),
                        };

                        let nbr_dy = lookup_sub_neighbor_dy(
                            lx,
                            lz,
                            sx,
                            sz,
                            k,
                            dir,
                            nu,
                            slice,
                            cell_subdiv,
                            &cell_dy_grids,
                        );
                        let y_nbr = y_auth + nbr_dy;

                        // Emit crisp vertical step closure strictly once from the protruding side.
                        if is_top {
                            if y_self > y_nbr + MICRO_STEP_EPS {
                                let riser_rgb = material_base_rgb(cell.material, dir.normal());
                                builder.push_side_quad(
                                    dir,
                                    plane_coord,
                                    r0,
                                    r1,
                                    y_nbr,
                                    y_self,
                                    riser_rgb,
                                    [0.92, 0.92, 0.78, 0.78],
                                    cell.custom0,
                                    cell.custom1,
                                );
                                riser_quads += 1;
                            } else if y_self < y_nbr - MICRO_STEP_EPS
                                && !neighbor_has_same_slice_cell(lx, lz, sx, sz, k, dir, nu, slice)
                            {
                                // Recessed toe next to a rising wall (neighbor is not in this slice):
                                // close [y_self, y_auth] facing inward from the rising wall toward `self`.
                                let opp = dir.opposite();
                                let riser_rgb = material_base_rgb(cell.material, opp.normal());
                                builder.push_side_quad(
                                    opp,
                                    plane_coord,
                                    r0,
                                    r1,
                                    y_self,
                                    y_nbr,
                                    riser_rgb,
                                    [0.84, 0.84, 0.72, 0.72],
                                    cell.custom0,
                                    cell.custom1,
                                );
                                riser_quads += 1;
                            }
                        } else {
                            // Underside (-Y): upward micro-recess (`y_self > y_nbr`) opens a crisp
                            // vault cheek facing inward (`dir.opposite()`) from the recess perimeter.
                            if y_self > y_nbr + MICRO_STEP_EPS {
                                let opp = dir.opposite();
                                let riser_rgb = material_base_rgb(cell.material, opp.normal());
                                builder.push_side_quad(
                                    opp,
                                    plane_coord,
                                    r0,
                                    r1,
                                    y_nbr,
                                    y_self,
                                    riser_rgb,
                                    [0.74, 0.74, 0.64, 0.64],
                                    cell.custom0,
                                    cell.custom1,
                                );
                                riser_quads += 1;
                            }
                        }
                    }
                }
            }
        }
    }

    (refined_quads, riser_quads, max_observed_dev)
}

#[inline]
fn neighbor_edge_div(
    slice: &[Option<HorizCell>],
    cell_subdiv: &[u32],
    nx: usize,
    nz: usize,
    nu: usize,
) -> u32 {
    let nidx = nz * nu + nx;
    if slice[nidx].is_some() {
        cell_subdiv[nidx].max(1)
    } else {
        // Adjacent cell at a different elevation may still emit a refined cliff wall sharing our edge!
        cell_subdiv[nidx].max(1)
    }
}

#[allow(clippy::too_many_arguments)]
fn lookup_sub_neighbor_dy(
    lx: usize,
    lz: usize,
    sx: usize,
    sz: usize,
    k: usize,
    dir: SideDir,
    nu: usize,
    slice: &[Option<HorizCell>],
    cell_subdiv: &[u32],
    cell_dy_grids: &[Option<Vec<f32>>],
) -> f32 {
    let (dx, dz) = dir.offset();
    let nsx = sx as i32 + dx;
    let nsz = sz as i32 + dz;
    if nsx >= 0 && nsx < k as i32 && nsz >= 0 && nsz < k as i32 {
        let idx = lz * nu + lx;
        return cell_dy_grids[idx]
            .as_ref()
            .map(|g| g[(nsz as usize) * k + (nsx as usize)])
            .unwrap_or(0.0);
    }

    // Crossing into adjacent tile cell `(nlx, nlz)`.
    let nlx = lx as i32 + dx;
    let nlz = lz as i32 + dz;
    if nlx < 0 || nlx >= nu as i32 || nlz < 0 || nlz >= nu as i32 {
        return 0.0;
    }
    let nidx = (nlz as usize) * nu + (nlx as usize);
    if slice[nidx].is_none() {
        return 0.0;
    }
    let nk = cell_subdiv[nidx] as usize;
    if nk <= 1 {
        return 0.0;
    }
    let Some(ngrid) = cell_dy_grids[nidx].as_ref() else {
        return 0.0;
    };
    let map_axis = |pos: usize, src_k: usize, dst_k: usize| -> usize {
        ((pos * dst_k) / src_k).min(dst_k - 1)
    };
    let (target_sx, target_sz) = match dir {
        SideDir::West => (nk - 1, map_axis(sz, k, nk)),
        SideDir::East => (0, map_axis(sz, k, nk)),
        SideDir::North => (map_axis(sx, k, nk), nk - 1),
        SideDir::South => (map_axis(sx, k, nk), 0),
    };
    ngrid[target_sz * nk + target_sx]
}

#[allow(clippy::too_many_arguments)]
fn neighbor_has_same_slice_cell(
    lx: usize,
    lz: usize,
    sx: usize,
    sz: usize,
    k: usize,
    dir: SideDir,
    nu: usize,
    slice: &[Option<HorizCell>],
) -> bool {
    let (dx, dz) = dir.offset();
    let nsx = sx as i32 + dx;
    let nsz = sz as i32 + dz;
    if nsx >= 0 && nsx < k as i32 && nsz >= 0 && nsz < k as i32 {
        return true;
    }
    let nlx = lx as i32 + dx;
    let nlz = lz as i32 + dz;
    if nlx < 0 || nlx >= nu as i32 || nlz < 0 || nlz >= nu as i32 {
        return false;
    }
    slice[(nlz as usize) * nu + (nlx as usize)].is_some()
}

/// Compute crisp quantized hard-edged voxel micro-steps `dy` (strictly `|dy| <= max_dev <= 0.018 m`)
/// for a refined cell's `k x k` top or underside grid.
#[allow(clippy::too_many_arguments)]
fn compute_cell_sub_dy_grid(
    halo: &RefineHalo<'_>,
    lx: u32,
    lz: u32,
    y_raw: i64,
    is_top: bool,
    cell: HorizCell,
    k: u32,
    kind: BoundaryFeatureKind,
    budget: &RefinementBudget,
    topology: &SurfaceTopology<'_>,
    max_dev: f32,
) -> Vec<f32> {
    let ku = k as usize;
    let mut grid = vec![0.0f32; ku * ku];

    if max_dev <= 1e-4 {
        return grid;
    }
    if is_top && !budget.refine_walkable_edges {
        return grid;
    }
    if !is_top && !budget.refine_rock_ledges {
        return grid;
    }
    // Never displace protected volumes or hydro water-channel beds vertically.
    if SpanFlags::has(cell.flags, SpanFlags::PROTECTED)
        || SpanFlags::has(cell.flags, SpanFlags::WATER_CHANNEL)
    {
        return grid;
    }

    let n = halo.n;
    let ix = lx as i32;
    let iz = lz as i32;
    let y_q = Q(y_raw);
    let y_m = y_q.to_meters() as f32;

    // Classify the 4 cardinal boundaries around `(lx, lz)` relative to `y_raw`.
    // Bit order: 0=West, 1=East, 2=North, 3=South.
    let mut drop_mask = 0u8;
    let mut rise_mask = 0u8;
    let mut seam_mask = 0u8;
    for (di, dir) in SideDir::ALL.iter().enumerate() {
        let (dx, dz) = dir.offset();
        if let Some(nbr) = halo.cardinal_neighbor(ix + dx, iz + dz) {
            if let Some((ny, nspan)) = nearest_exposed_top_span(nbr, y_q) {
                let diff = y_m - (ny.to_meters() as f32);
                if diff > 0.08 {
                    drop_mask |= 1u8 << di;
                } else if diff < -0.08 {
                    rise_mask |= 1u8 << di;
                } else if nspan.material != cell.material
                    || is_curb_or_street_span_flags(nspan.flags, nspan.material)
                        != is_curb_or_street_span_flags(cell.flags, cell.material)
                {
                    seam_mask |= 1u8 << di;
                }
            } else {
                drop_mask |= 1u8 << di;
            }
        }
    }

    let border_lock_w = topology.lock_tile_borders && lx == 0;
    let border_lock_e = topology.lock_tile_borders && lx + 1 == n;
    let border_lock_n = topology.lock_tile_borders && lz == 0;
    let border_lock_s = topology.lock_tile_borders && lz + 1 == n;

    let origin_sub_x = (halo.origin_x_m / (halo.cs_f64 / f64::from(k))).round() as i64;
    let origin_sub_z = (halo.origin_z_m / (halo.cs_f64 / f64::from(k))).round() as i64;

    // Discrete crisp voxel micro-step quanta strictly bounded <= max_dev <= 16 mm.
    let q_full = max_dev;
    let q_three_quarter = (max_dev * 0.75).max(0.004).min(max_dev);
    let q_half = (max_dev * 0.5).max(0.004).min(max_dev);
    let q_quarter = (max_dev * 0.25).max(0.002).min(q_half);

    for sz in 0..ku {
        for sx in 0..ku {
            let touches_w = sx == 0;
            let touches_e = sx + 1 == ku;
            let touches_n = sz == 0;
            let touches_s = sz + 1 == ku;

            // Lock tile outer perimeter vertices to exact `y_auth` for zero-crack cross-tile mating.
            if (border_lock_w && touches_w)
                || (border_lock_e && touches_e)
                || (border_lock_n && touches_n)
                || (border_lock_s && touches_s)
            {
                grid[sz * ku + sx] = 0.0;
                continue;
            }

            let on_drop = (touches_w && (drop_mask & 1 != 0))
                || (touches_e && (drop_mask & 2 != 0))
                || (touches_n && (drop_mask & 4 != 0))
                || (touches_s && (drop_mask & 8 != 0));
            let on_rise = (touches_w && (rise_mask & 1 != 0))
                || (touches_e && (rise_mask & 2 != 0))
                || (touches_n && (rise_mask & 4 != 0))
                || (touches_s && (rise_mask & 8 != 0));
            let on_seam = (touches_w && (seam_mask & 1 != 0))
                || (touches_e && (seam_mask & 2 != 0))
                || (touches_n && (seam_mask & 4 != 0))
                || (touches_s && (seam_mask & 8 != 0));

            // Global world-coordinate sub-voxel indices (shared across tile boundaries, zero per-tile RNG).
            let gsx = origin_sub_x + i64::from(lx * k) + (sx as i64);
            let gsz = origin_sub_z + i64::from(lz * k) + (sz as i64);
            let h = hash_u64(gsx, gsz, y_raw, topology.seed);

            if !is_top {
                // Underside (-Y) arch/overhang soffit: step ONLY upward (`>= 0`) into the solid
                // roof so open tunnel/bridge headroom is NEVER reduced.
                let dy = if (h & 3) == 0 {
                    q_full
                } else if (h & 3) == 1 {
                    q_half
                } else {
                    0.0
                };
                grid[sz * ku + sx] = dy;
                continue;
            }

            let mut dy = match kind {
                BoundaryFeatureKind::StreetCurb => {
                    if on_drop || on_seam {
                        // Crisp dressed-stone curbstone coping lip with rhythmic ashlar variation.
                        if (h & 3) == 0 {
                            q_three_quarter
                        } else {
                            q_full
                        }
                    } else if on_rise {
                        // Crisp roadside gutter channel.
                        -q_three_quarter
                    } else {
                        0.0
                    }
                }
                BoundaryFeatureKind::FlatPavingDetail => {
                    // Millimeter-scale architectural flagstones, mortar seams, and drainage grooves
                    // driven purely by global world coordinates `(gsx, gsz)` and `topology.seed`.
                    let course_row = gsz.div_euclid(4);
                    let z_in_course = gsz.rem_euclid(4);
                    let stagger = (course_row & 1) * 2;
                    let x_in_flag = (gsx + stagger).rem_euclid(4);
                    let is_drainage_channel = gsx.rem_euclid(16) == 0 && z_in_course != 0;
                    let is_mortar_joint = z_in_course == 0 || x_in_flag == 0;

                    if on_rise || is_drainage_channel {
                        // Shallow paved drainage channel (`<= 12 mm`).
                        -q_three_quarter
                    } else if on_drop || on_seam {
                        // Crisp dressed paving border stone lip.
                        q_half
                    } else if is_mortar_joint {
                        // Recessed flagstone mortar seam (`<= 8 mm`).
                        -q_half
                    } else if (h % 5) == 0 {
                        // Subtle worn stone crown relief (`<= 4 mm`).
                        q_quarter
                    } else {
                        0.0
                    }
                }
                BoundaryFeatureKind::BuildingSeating => {
                    if on_rise || on_seam {
                        // Foundation drip gutter / plinth apron seating seam (`<= 12 mm`).
                        -q_half
                    } else if on_drop {
                        // Raised threshold plinth lip (`<= 12 mm`).
                        q_three_quarter
                    } else if (h & 3) == 0 {
                        q_quarter
                    } else {
                        0.0
                    }
                }
                BoundaryFeatureKind::ShorelineEdge => {
                    if on_drop {
                        // Stepped wet-stone quay / shoreline coping rim (`<= 12 mm`).
                        if (h & 1) == 0 { q_three_quarter } else { q_half }
                    } else if on_rise {
                        -q_half
                    } else if (h % 3) == 0 {
                        -q_quarter
                    } else {
                        0.0
                    }
                }
                BoundaryFeatureKind::TerraceStep => {
                    if on_drop {
                        // Crisp terrace/stair tread nosing lip.
                        q_three_quarter
                    } else if on_rise {
                        -q_half
                    } else if (h & 7) == 0 {
                        q_half
                    } else {
                        0.0
                    }
                }
                BoundaryFeatureKind::CliffEdge | BoundaryFeatureKind::RockLedge => {
                    // Unsupported-needle cap guard: if this rock column drops on 3+ sides or on
                    // opposite sides (thin 1-cell spire / knife-edge rim crest), keep the cap flush
                    // instead of popping an extra upward needle lip.
                    let is_thin_spire = drop_mask.count_ones() >= 3
                        || (drop_mask & 0b0011) == 0b0011
                        || (drop_mask & 0b1100) == 0b1100;
                    if on_drop {
                        if is_thin_spire {
                            0.0
                        } else {
                            // Stratified cliff-rim rock lip (`>= 0` so it seals cleanly onto the cliff wall).
                            match h % 3 {
                                0 => q_full,
                                1 => q_half,
                                _ => 0.0,
                            }
                        }
                    } else if on_rise {
                        // Recessed cliff-foot crevice (`<= 0` so it seals cleanly against the rising wall).
                        if (h & 1) == 0 { -q_half } else { 0.0 }
                    } else if is_thin_spire {
                        0.0
                    } else {
                        // Second-ring weathered rock bench facets strictly within `<= max_dev`.
                        match h % 5 {
                            0 => q_half,
                            1 => -q_half,
                            _ => 0.0,
                        }
                    }
                }
                BoundaryFeatureKind::FlatInterior => 0.0,
            };

            // Enforce sign safety on drop/rise edges so top micro-risers meet walls seamlessly.
            if on_drop && dy < 0.0 {
                dy = 0.0;
            }
            if on_rise && dy > 0.0 {
                dy = 0.0;
            }
            grid[sz * ku + sx] = dy.clamp(-max_dev, max_dev);
        }
    }

    grid
}

// ---------------------------------------------------------------------------
// Vertical (±X / ±Z) Cliff, Terrace, Curb & Rock-Ledge Voxel Relief Emitter
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn emit_refined_side_row(
    builder: &mut RefinedBuilder,
    row: &[Option<SideCell>],
    dir: SideDir,
    plane_idx: u32,
    cs: f32,
    origin_x_m: f64,
    origin_z_m: f64,
    y_lo: f32,
    y_hi: f32,
    is_outer_border: bool,
    cell_subdiv: &[u32],
    cell_kind: &[BoundaryFeatureKind],
    exposed_dir_mask: &[u8],
    n: u32,
    budget: &RefinementBudget,
    topology: &SurfaceTopology<'_>,
) -> usize {
    let nu_cells = row.len();
    let normal = dir.normal();
    let plane_coord = (plane_idx as f32) * cs;
    let wall_h = y_hi - y_lo;
    if wall_h <= 1e-4 {
        return 0;
    }

    let opp_bit = match dir.opposite() {
        SideDir::West => 1u8 << 0,
        SideDir::East => 1u8 << 1,
        SideDir::North => 1u8 << 2,
        SideDir::South => 1u8 << 3,
    };

    let mut quads_emitted = 0usize;
    let mut i = 0usize;

    while i < nu_cells {
        let Some(first_cell) = row[i] else {
            i += 1;
            continue;
        };
        let first_idx = (first_cell.owner_lz as usize) * (n as usize) + (first_cell.owner_lx as usize);
        let first_k = cell_subdiv[first_idx];

        let allow_3d_relief = budget.refine_cliff_faces
            && first_k > 1
            && !(is_outer_border && topology.lock_tile_borders)
            && wall_h >= 0.18
            && !SpanFlags::has(first_cell.flags, SpanFlags::PROTECTED)
            && !SpanFlags::has(first_cell.flags, SpanFlags::WATER_CHANNEL);

        if !allow_3d_relief {
            // Standard lossless 1D horizontal greedy run for unrefined or border-locked walls.
            let mut run = 1usize;
            if first_cell.key.ao_const_along_side_run() {
                while i + run < nu_cells {
                    if let Some(next) = row[i + run] {
                        let next_idx =
                            (next.owner_lz as usize) * (n as usize) + (next.owner_lx as usize);
                        let next_relief = budget.refine_cliff_faces
                            && cell_subdiv[next_idx] > 1
                            && !(is_outer_border && topology.lock_tile_borders)
                            && wall_h >= 0.18
                            && !SpanFlags::has(next.flags, SpanFlags::PROTECTED)
                            && !SpanFlags::has(next.flags, SpanFlags::WATER_CHANNEL);
                        if !next_relief && next.key == first_cell.key {
                            run += 1;
                            continue;
                        }
                    }
                    break;
                }
            }
            let r0 = (i as f32) * cs;
            let r1 = ((i + run) as f32) * cs;
            let rgb = material_base_rgb(first_cell.material, normal);
            builder.push_side_quad(
                dir,
                plane_coord,
                r0,
                r1,
                y_lo,
                y_hi,
                rgb,
                first_cell.ao_vals,
                first_cell.custom0,
                first_cell.custom1,
            );
            quads_emitted += 1;
            i += run;
            continue;
        }

        // Gather a maximal contiguous run of refined cells sharing the same `k` so geological
        // strata courses & ashlar joints flow continuously across adjacent columns with zero seams!
        let mut run_cells = 1usize;
        while i + run_cells < nu_cells {
            if let Some(next) = row[i + run_cells] {
                let next_idx = (next.owner_lz as usize) * (n as usize) + (next.owner_lx as usize);
                let next_relief = cell_subdiv[next_idx] == first_k
                    && !SpanFlags::has(next.flags, SpanFlags::PROTECTED)
                    && !SpanFlags::has(next.flags, SpanFlags::WATER_CHANNEL);
                if next_relief {
                    run_cells += 1;
                    continue;
                }
            }
            break;
        }

        let k = first_k as usize;
        let sub_u = cs / (k as f32);
        let total_nu = run_cells * k;
        let target_sub_y = if wall_h / sub_u > MAX_CLIFF_STRATA_ROWS as f32 {
            (wall_h / MAX_CLIFF_STRATA_ROWS as f32).max(sub_u)
        } else {
            sub_u
        };
        let ny = ((wall_h / target_sub_y).round() as usize).clamp(2, MAX_CLIFF_STRATA_ROWS);

        let mut ys = Vec::with_capacity(ny + 1);
        for iy in 0..=ny {
            if iy == 0 {
                ys.push(y_lo);
            } else if iy == ny {
                ys.push(y_hi);
            } else {
                ys.push(y_lo + (iy as f32 / ny as f32) * wall_h);
            }
        }

        // Compute quantized inward voxel depth `depths[iy * total_nu + iu] >= 0.0`.
        let mut depths = vec![0.0f32; total_nu * ny];
        let mut col_cells: Vec<SideCell> = Vec::with_capacity(total_nu);
        for ci in 0..run_cells {
            let sc = row[i + ci].expect("contiguous refined run cell");
            for _ in 0..k {
                col_cells.push(sc);
            }
        }

        let max_depth_cfg = budget.effective_max_cliff_depth_m();
        let (u_neg_dir, u_pos_dir) = match dir {
            SideDir::West | SideDir::East => (SideDir::North, SideDir::South),
            SideDir::North | SideDir::South => (SideDir::West, SideDir::East),
        };
        let dir_bit = |d: SideDir| -> u8 {
            match d {
                SideDir::West => 1u8 << 0,
                SideDir::East => 1u8 << 1,
                SideDir::North => 1u8 << 2,
                SideDir::South => 1u8 << 3,
            }
        };
        let u_neg_bit = dir_bit(u_neg_dir);
        let u_pos_bit = dir_bit(u_pos_dir);

        for iu in 0..total_nu {
            let sc = col_cells[iu];
            let cidx = (sc.owner_lz as usize) * (n as usize) + (sc.owner_lx as usize);
            let kind = cell_kind[cidx];
            let opp_exposed = (exposed_dir_mask[cidx] & opp_bit) != 0;

            // Keep exposed convex corners flush (solid rock/masonry quoins, zero paper-thin fins)
            // and keep outer tile-border sub-columns flush so interior cliff notches never carve
            // an open pocket through a tile perimeter seam!
            let is_convex_start = iu == 0 && (exposed_dir_mask[cidx] & u_neg_bit) != 0;
            let is_convex_end = iu + 1 == total_nu && (exposed_dir_mask[cidx] & u_pos_bit) != 0;
            let touches_tile_start = topology.lock_tile_borders && i == 0 && iu == 0;
            let touches_tile_end =
                topology.lock_tile_borders && i + run_cells == nu_cells && iu + 1 == total_nu;
            if is_convex_start || is_convex_end || touches_tile_start || touches_tile_end {
                continue;
            }

            let exposed_faces = exposed_dir_mask[cidx].count_ones();
            // Unsupported-needle wall guard: never carve inward into opposite faces of a 1-cell
            // isolated spire/tooth (`exposed_faces >= 3`), preventing pinched fragile needles.
            if exposed_faces >= 3 && opp_exposed {
                continue;
            }
            let mut safe_max_d = max_depth_cfg.min(0.35 * cs);
            if opp_exposed {
                safe_max_d = safe_max_d.min(0.25 * cs);
            }
            if exposed_faces >= 3 {
                safe_max_d = safe_max_d.min(0.125 * cs);
            }
            let d_step = sub_u.min(safe_max_d);
            if d_step <= 1e-3 {
                continue;
            }

            let u_local_mid = (i as f32) * cs + (iu as f32 + 0.5) * sub_u;
            let (wx, wz) = match dir {
                SideDir::West | SideDir::East => (
                    origin_x_m + f64::from(plane_coord),
                    origin_z_m + f64::from(u_local_mid),
                ),
                SideDir::North | SideDir::South => (
                    origin_x_m + f64::from(u_local_mid),
                    origin_z_m + f64::from(plane_coord),
                ),
            };
            let matched_rf = topology
                .rock_formations
                .iter()
                .find(|rf| point_in_polygon_xz(wx, wz, &rf.polygon_xz));

            let is_masonry = is_curb_or_street_span_flags(sc.flags, sc.material)
                || matches!(
                    kind,
                    BoundaryFeatureKind::StreetCurb
                        | BoundaryFeatureKind::FlatPavingDetail
                        | BoundaryFeatureKind::BuildingSeating
                );

            for iy in 0..ny {
                // Keep base ground-contact course anchored flush at `plane_coord` (`depth = 0`)
                // so cliffs and curbs never develop hollow undercut slots at floor level.
                // Also keep the top cap course of 3-side-exposed buttresses flush to avoid needles.
                if iy == 0 || (exposed_faces >= 3 && iy + 1 == ny) {
                    depths[iy * total_nu + iu] = 0.0;
                    continue;
                }
                let y_mid = 0.5 * (ys[iy] + ys[iy + 1]);
                let raw_d = eval_wall_voxel_depth(
                    wx,
                    f64::from(y_mid),
                    wz,
                    iy,
                    ny,
                    sc.material,
                    is_masonry,
                    d_step,
                    safe_max_d,
                    matched_rf,
                    topology.seed,
                );
                depths[iy * total_nu + iu] = raw_d.clamp(0.0, safe_max_d);
            }
        }

        // Emit the 3-rule watertight hard-edged voxel relief surface!
        let r_base = (i as f32) * cs;
        let inward_sign = match dir {
            SideDir::West | SideDir::North => 1.0f32,
            SideDir::East | SideDir::South => -1.0f32,
        };

        // Rule 1: Front faces (+n) with lossless horizontal run merging across equal-depth runs.
        for iy in 0..ny {
            let ya = ys[iy];
            let yb = ys[iy + 1];
            let mut iu = 0usize;
            while iu < total_nu {
                let d = depths[iy * total_nu + iu];
                let sc = col_cells[iu];
                let mut run = 1usize;
                while iu + run < total_nu {
                    let nd = depths[iy * total_nu + (iu + run)];
                    let nsc = col_cells[iu + run];
                    if (nd - d).abs() <= 1e-5 && nsc.key == sc.key {
                        run += 1;
                    } else {
                        break;
                    }
                }
                let ra = r_base + (iu as f32) * sub_u;
                let rb = r_base + ((iu + run) as f32) * sub_u;
                let face_plane = plane_coord + inward_sign * d;
                let rgb = material_base_rgb(sc.material, normal);
                // Recessed strata courses get crisp contact crevice darkening.
                let depth_ao_mul = if d > 1e-4 { 0.84 } else { 1.0 };
                let ao = [
                    (sc.ao_vals[0] * depth_ao_mul).clamp(0.35, 1.0),
                    (sc.ao_vals[1] * depth_ao_mul).clamp(0.35, 1.0),
                    (sc.ao_vals[2] * depth_ao_mul).clamp(0.35, 1.0),
                    (sc.ao_vals[3] * depth_ao_mul).clamp(0.35, 1.0),
                ];
                builder.push_side_quad(
                    dir,
                    face_plane,
                    ra,
                    rb,
                    ya,
                    yb,
                    rgb,
                    ao,
                    sc.custom0,
                    sc.custom1,
                );
                quads_emitted += 1;
                iu += run;
            }
        }

        // Rule 2: Horizontal rock ledge (+Y) & overhang soffit (-Y) step faces between rows
        // (including iy == 0 against d_below = 0.0 and iy == ny against d_above = 0.0).
        for iy_boundary in 0..=ny {
            let y_b = ys[iy_boundary];
            let mut iu = 0usize;
            while iu < total_nu {
                let d_below = if iy_boundary == 0 {
                    0.0
                } else {
                    depths[(iy_boundary - 1) * total_nu + iu]
                };
                let d_above = if iy_boundary == ny {
                    0.0
                } else {
                    depths[iy_boundary * total_nu + iu]
                };
                if (d_above - d_below).abs() <= 1e-4 {
                    iu += 1;
                    continue;
                }
                let sc = col_cells[iu];
                let mut run = 1usize;
                while iu + run < total_nu {
                    let nb = if iy_boundary == 0 {
                        0.0
                    } else {
                        depths[(iy_boundary - 1) * total_nu + (iu + run)]
                    };
                    let na = if iy_boundary == ny {
                        0.0
                    } else {
                        depths[iy_boundary * total_nu + (iu + run)]
                    };
                    if (nb - d_below).abs() <= 1e-5
                        && (na - d_above).abs() <= 1e-5
                        && col_cells[iu + run].material == sc.material
                    {
                        run += 1;
                    } else {
                        break;
                    }
                }

                let is_ledge_top = d_above > d_below;
                let d_lo = d_below.min(d_above);
                let d_hi = d_below.max(d_above);
                let p_a = plane_coord + inward_sign * d_lo;
                let p_b = plane_coord + inward_sign * d_hi;
                let p_min = p_a.min(p_b);
                let p_max = p_a.max(p_b);
                let ra = r_base + (iu as f32) * sub_u;
                let rb = r_base + ((iu + run) as f32) * sub_u;

                let (x0, x1, z0, z1) = match dir {
                    SideDir::West | SideDir::East => (p_min, p_max, ra, rb),
                    SideDir::North | SideDir::South => (ra, rb, p_min, p_max),
                };
                let step_norm = if is_ledge_top {
                    [0.0, 1.0, 0.0]
                } else {
                    [0.0, -1.0, 0.0]
                };
                let rgb = material_base_rgb(sc.material, step_norm);
                let ao = if is_ledge_top {
                    [0.92, 0.92, 0.84, 0.84]
                } else {
                    [0.72, 0.72, 0.66, 0.66]
                };
                builder.push_horiz_quad(
                    x0,
                    x1,
                    z0,
                    z1,
                    y_b,
                    is_ledge_top,
                    rgb,
                    ao,
                    sc.custom0,
                    sc.custom1,
                );
                quads_emitted += 1;
                iu += run;
            }
        }

        // Rule 3: Vertical ±u cheek/return faces wherever depth steps horizontally
        // (including iu == 0 against d_left = 0.0 and iu == total_nu against d_right = 0.0).
        for iu_boundary in 0..=total_nu {
            let u_b = r_base + (iu_boundary as f32) * sub_u;
            for iy in 0..ny {
                let d_left = if iu_boundary == 0 {
                    0.0
                } else {
                    depths[iy * total_nu + (iu_boundary - 1)]
                };
                let d_right = if iu_boundary == total_nu {
                    0.0
                } else {
                    depths[iy * total_nu + iu_boundary]
                };
                if (d_right - d_left).abs() <= 1e-4 {
                    continue;
                }
                let sc = if iu_boundary > 0 {
                    col_cells[iu_boundary - 1]
                } else {
                    col_cells[0]
                };
                // If left block protrudes further (smaller depth), cheek faces +u; otherwise -u.
                let cheek_dir = if d_right > d_left {
                    u_pos_dir
                } else {
                    u_neg_dir
                };
                let d_lo = d_left.min(d_right);
                let d_hi = d_left.max(d_right);
                let p_a = plane_coord + inward_sign * d_lo;
                let p_b = plane_coord + inward_sign * d_hi;
                let p_min = p_a.min(p_b);
                let p_max = p_a.max(p_b);
                let rgb = material_base_rgb(sc.material, cheek_dir.normal());
                builder.push_side_quad(
                    cheek_dir,
                    u_b,
                    p_min,
                    p_max,
                    ys[iy],
                    ys[iy + 1],
                    rgb,
                    [0.86, 0.80, 0.76, 0.82],
                    sc.custom0,
                    sc.custom1,
                );
                quads_emitted += 1;
            }
        }

        i += run_cells;
    }

    quads_emitted
}

/// Evaluate deterministic quantized hard-edged voxel depth on a vertical cliff/rock/curb face.
#[allow(clippy::too_many_arguments)]
fn eval_wall_voxel_depth(
    wx: f64,
    wy: f64,
    wz: f64,
    iy: usize,
    ny: usize,
    material: ReliefMaterialId,
    is_masonry: bool,
    d_step: f32,
    safe_max_d: f32,
    rock_formation: Option<&RockFormationSpec>,
    seed: u64,
) -> f32 {
    let max_levels = ((safe_max_d / d_step).floor() as u32).clamp(1, 2);

    if is_masonry {
        // Crisp running-bond dressed stone / curbstone profile:
        // top course sits flush as coping (or recesses when ny == 2 so y_hi forms a curb lip).
        if ny == 2 {
            // 2-course curb / low terrace step: upper course steps slightly inward beneath the
            // overhanging top coping edge, articulated in crisp ashlar joints.
            let joint = (((wx + wz) * 2.0).floor() as i64).rem_euclid(4);
            return if joint == 0 { 0.0 } else { d_step };
        }
        if iy + 1 == ny {
            // Top coping course sits flush.
            return 0.0;
        }
        // Running-bond ashlar recess pattern on intermediate courses.
        let shift = if iy % 2 == 0 { 0.0 } else { 0.25 };
        let block = (((wx + wz) * 2.0 + shift).floor() as i64) ^ (iy as i64);
        let h = hash_u64(block, iy as i64, 71, seed);
        return if (h % 3) != 0 { d_step } else { 0.0 };
    }

    // Geological cliff / rock ledge profile aligned with RockFormationSpec when available.
    if let Some(rf) = rock_formation {
        let bn = rf.bedding_normal();
        let bed_t = rf.bedding_interval_m.max(0.25);
        let bed_coord = (bn[0] * wx + bn[1] * wy + bn[2] * wz) / bed_t;
        let bed_phase = bed_coord.rem_euclid(1.0);
        let bed_idx = bed_coord.floor() as i64;

        let j_ang = rf.joint_azimuths_deg[0].to_radians();
        let j_space = rf.joint_spacing_m[0].max(0.5);
        let joint_coord = (wx * j_ang.cos() + wz * j_ang.sin()) / j_space;
        let joint_phase = joint_coord.rem_euclid(1.0);
        let joint_idx = joint_coord.floor() as i64;

        let erosion = f64::from(rf.erosion_strength.clamp(0.15, 1.0));
        let h = hash_u64(bed_idx, joint_idx, 137, seed);

        // Hard bedding cap stays flush (0); softer shale/weathered interbed notches inward;
        // fracture joint line adds an extra discrete notch step.
        let mut level = if bed_phase < 0.35 {
            0u32
        } else if bed_phase < 0.72 {
            if (h & 1) == 0 || erosion > 0.55 { 1 } else { 0 }
        } else {
            1
        };
        if joint_phase < 0.16 && erosion > 0.30 {
            level = (level + 1).min(max_levels);
        }
        return (level as f32) * d_step;
    }

    // Lithology-driven default geological strata + joint pattern.
    let (bed_period_m, joint_period_m) = match material {
        ReliefMaterialId::SHALE => (0.375, 0.75),
        ReliefMaterialId::SANDSTONE => (0.625, 1.25),
        ReliefMaterialId::BASALT => (1.00, 0.50),
        ReliefMaterialId::GRANITE => (1.25, 1.00),
        _ => (0.75, 1.00), // Limestone / natural cliff default
    };

    let bed_coord = (wy + 0.08 * (wx * 0.35).sin() + 0.08 * (wz * 0.35).cos()) / bed_period_m;
    let bed_idx = bed_coord.floor() as i64;
    let bed_phase = bed_coord.rem_euclid(1.0);
    let joint_idx = ((wx * 0.8 + wz * 0.6) / joint_period_m).floor() as i64;
    let h = hash_u64(bed_idx, joint_idx, iy as i64, seed);

    let level = if bed_phase < 0.32 {
        0u32
    } else if bed_phase < 0.70 {
        if (h % 3) != 0 { 1 } else { 0 }
    } else if max_levels >= 2 && (h % 4) == 0 {
        2
    } else {
        1
    };
    (level.min(max_levels) as f32) * d_step
}

// ---------------------------------------------------------------------------
// Spatial-Hashed Conforming T-Junction Sealing Pass
// ---------------------------------------------------------------------------

/// Split any triangle edge that strictly contains another mesh vertex in its interior, preserving
/// exact flat normals, Godot CW winding, and attributes. Guarantees zero T-junctions.
fn seal_interior_t_junctions(tris: &mut Vec<[FullVert; 3]>) -> usize {
    if tris.is_empty() {
        return 0;
    }

    let mut all_positions: Vec<[f32; 3]> = Vec::with_capacity(tris.len() * 3);
    for t in tris.iter() {
        all_positions.push(t[0].pos);
        all_positions.push(t[1].pos);
        all_positions.push(t[2].pos);
    }
    let unique_verts = collect_unique_quantized_positions(&all_positions);
    let spatial = SpatialPointIndex::build(&unique_verts, 0.5);

    let mut total_splits = 0usize;
    let mut work: Vec<[FullVert; 3]> = std::mem::take(tris);
    let mut next_work: Vec<[FullVert; 3]> = Vec::with_capacity(work.len() + 256);
    let mut candidates: Vec<usize> = Vec::new();
    let mut edge_hits: Vec<(f32, [f32; 3])> = Vec::new();

    // Split ALL collinear interior points along one edge in a single fan step per pass,
    // guaranteeing complete T-junction elimination even on long 32-cell greedy-merged edges
    // within at most 3-6 passes.
    for _pass in 0..16 {
        let mut splits_this_pass = 0usize;
        next_work.clear();

        for tri in work.drain(..) {
            let mut chosen_edge: Option<(usize, Vec<(f32, [f32; 3])>)> = None;

            for edge_idx in 0..3 {
                let a = tri[edge_idx].pos;
                let b = tri[(edge_idx + 1) % 3].pos;
                candidates.clear();
                edge_hits.clear();
                spatial.query_segment_aabb(a, b, 2e-4, &mut candidates);
                for &vid in &candidates {
                    let v = unique_verts[vid];
                    if let Some(t) = point_strictly_on_segment(v, a, b, 1e-4) {
                        edge_hits.push((t, v));
                    }
                }
                if !edge_hits.is_empty() {
                    edge_hits.sort_by(|x, y| x.0.total_cmp(&y.0));
                    edge_hits.dedup_by(|x, y| (x.0 - y.0).abs() <= 1e-4);
                    // Prefer the edge with the most interior vertices to resolve long runs first.
                    let take = match &chosen_edge {
                        None => true,
                        Some((_, prev)) => edge_hits.len() > prev.len(),
                    };
                    if take {
                        chosen_edge = Some((edge_idx, edge_hits.clone()));
                    }
                }
            }

            if let Some((e, pts)) = chosen_edge {
                let i0 = e;
                let i1 = (e + 1) % 3;
                let i2 = (e + 2) % 3;
                let mut chain: Vec<FullVert> = Vec::with_capacity(pts.len() + 2);
                chain.push(tri[i0]);
                for (t, exact_pos) in pts {
                    let mut mid = FullVert::lerp(tri[i0], tri[i1], t);
                    mid.pos = exact_pos;
                    chain.push(mid);
                }
                chain.push(tri[i1]);

                let mut sub_tris: Vec<[FullVert; 3]> = Vec::with_capacity(chain.len() - 1);
                let mut all_valid = true;
                for seg in chain.windows(2) {
                    let sub = [seg[0], seg[1], tri[i2]];
                    if compute_cw_normal(sub[0].pos, sub[1].pos, sub[2].pos).is_some() {
                        sub_tris.push(sub);
                    } else {
                        all_valid = false;
                        break;
                    }
                }
                if all_valid && sub_tris.len() >= 2 {
                    splits_this_pass += sub_tris.len() - 1;
                    total_splits += sub_tris.len() - 1;
                    next_work.extend(sub_tris);
                    continue;
                }
            }

            next_work.push(tri);
        }

        std::mem::swap(&mut work, &mut next_work);
        if splits_this_pass == 0 {
            break;
        }
    }

    *tris = work;
    total_splits
}

struct SpatialPointIndex {
    cell_size: f32,
    buckets: HashMap<(i32, i32, i32), Vec<usize>>,
}

impl SpatialPointIndex {
    fn build(points: &[[f32; 3]], cell_size: f32) -> Self {
        let inv = 1.0 / cell_size.max(1e-3);
        let mut buckets: HashMap<(i32, i32, i32), Vec<usize>> =
            HashMap::with_capacity(points.len());
        for (i, p) in points.iter().enumerate() {
            let key = (
                (p[0] * inv).floor() as i32,
                (p[1] * inv).floor() as i32,
                (p[2] * inv).floor() as i32,
            );
            buckets.entry(key).or_default().push(i);
        }
        Self { cell_size, buckets }
    }

    fn query_segment_aabb(&self, a: [f32; 3], b: [f32; 3], pad: f32, out: &mut Vec<usize>) {
        let inv = 1.0 / self.cell_size.max(1e-3);
        let min_x = ((a[0].min(b[0]) - pad) * inv).floor() as i32;
        let max_x = ((a[0].max(b[0]) + pad) * inv).floor() as i32;
        let min_y = ((a[1].min(b[1]) - pad) * inv).floor() as i32;
        let max_y = ((a[1].max(b[1]) + pad) * inv).floor() as i32;
        let min_z = ((a[2].min(b[2]) - pad) * inv).floor() as i32;
        let max_z = ((a[2].max(b[2]) + pad) * inv).floor() as i32;

        for gx in min_x..=max_x {
            for gy in min_y..=max_y {
                for gz in min_z..=max_z {
                    if let Some(ids) = self.buckets.get(&(gx, gy, gz)) {
                        out.extend_from_slice(ids);
                    }
                }
            }
        }
    }
}

fn collect_unique_quantized_positions(positions: &[[f32; 3]]) -> Vec<[f32; 3]> {
    let mut map: BTreeMap<(i64, i64, i64), [f32; 3]> = BTreeMap::new();
    for &p in positions {
        let key = (
            (f64::from(p[0]) * 10_000.0).round() as i64,
            (f64::from(p[1]) * 10_000.0).round() as i64,
            (f64::from(p[2]) * 10_000.0).round() as i64,
        );
        map.entry(key).or_insert(p);
    }
    map.into_values().collect()
}

/// Return `Some(t)` with `t in (0, 1)` if `p` lies strictly on the open interior of segment `[a, b]`
/// within tolerance `tol`.
#[inline]
fn point_strictly_on_segment(p: [f32; 3], a: [f32; 3], b: [f32; 3], tol: f32) -> Option<f32> {
    let ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    let len_sq = dot3(ab, ab);
    if len_sq <= 1e-8 {
        return None;
    }
    let ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
    let t = dot3(ap, ab) / len_sq;
    let margin = (tol / len_sq.sqrt()).clamp(1e-4, 0.05);
    if t <= margin || t >= 1.0 - margin {
        return None;
    }
    let proj = [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t];
    let dx = p[0] - proj[0];
    let dy = p[1] - proj[1];
    let dz = p[2] - proj[2];
    if dx * dx + dy * dy + dz * dz <= tol * tol {
        Some(t)
    } else {
        None
    }
}

// ---------------------------------------------------------------------------
// Inherited Material Lookup, Halo Probing, AO & Budget Estimation Helpers
// ---------------------------------------------------------------------------

struct InheritedMaterialLookup {
    by_plane: HashMap<(u32, u32, i64, u8), ([f32; 4], [f32; 4])>,
    by_cell_dir: HashMap<(u32, u32, u8), ([f32; 4], [f32; 4])>,
}

impl InheritedMaterialLookup {
    fn from_packet(packet: &MeshPacket, tile: &ColumnTile) -> Self {
        let mut by_plane = HashMap::new();
        let mut by_cell_dir = HashMap::new();
        let cs = tile.cell_size_m;
        let n = tile.tile_cells as i64;
        if cs <= 0.0 || n <= 0 {
            return Self {
                by_plane,
                by_cell_dir,
            };
        }

        for tri in packet.indices.chunks_exact(3) {
            let i0 = tri[0] as usize;
            let p0 = packet.positions[i0];
            let p1 = packet.positions[tri[1] as usize];
            let p2 = packet.positions[tri[2] as usize];
            let norm = packet.normals[i0];
            let dir_tag = normal_to_dir_tag(norm);
            let c0 = packet.custom0[i0];
            let c1 = packet.custom1[i0];

            let min_x = p0[0].min(p1[0]).min(p2[0]);
            let max_x = p0[0].max(p1[0]).max(p2[0]);
            let min_z = p0[2].min(p1[2]).min(p2[2]);
            let max_z = p0[2].max(p1[2]).max(p2[2]);
            let cy = (p0[1] + p1[1] + p2[1]) / 3.0;
            let y_q_approx = (f64::from(cy) * 2_000.0).round() as i64;

            // Populate every cell covered by a greedy-merged quad (nudging vertical side faces
            // slightly inward toward the owning solid column).
            let (lx0, lx1, lz0, lz1) = if norm[1].abs() > 0.5 {
                let x0 = ((min_x / cs).floor() as i64).clamp(0, n - 1) as u32;
                let x1 = (((max_x - 1e-4) / cs).floor() as i64).clamp(0, n - 1) as u32;
                let z0 = ((min_z / cs).floor() as i64).clamp(0, n - 1) as u32;
                let z1 = (((max_z - 1e-4) / cs).floor() as i64).clamp(0, n - 1) as u32;
                (x0, x1.max(x0), z0, z1.max(z0))
            } else {
                let sx0 = min_x - norm[0] * 0.05 * cs;
                let sx1 = max_x - norm[0] * 0.05 * cs;
                let sz0 = min_z - norm[2] * 0.05 * cs;
                let sz1 = max_z - norm[2] * 0.05 * cs;
                let x0 = ((sx0.min(sx1) / cs).floor() as i64).clamp(0, n - 1) as u32;
                let x1 = (((sx0.max(sx1) - 1e-4) / cs).floor() as i64).clamp(0, n - 1) as u32;
                let z0 = ((sz0.min(sz1) / cs).floor() as i64).clamp(0, n - 1) as u32;
                let z1 = (((sz0.max(sz1) - 1e-4) / cs).floor() as i64).clamp(0, n - 1) as u32;
                (x0, x1.max(x0), z0, z1.max(z0))
            };

            for lz in lz0..=lz1 {
                for lx in lx0..=lx1 {
                    by_plane.entry((lx, lz, y_q_approx, dir_tag)).or_insert((c0, c1));
                    by_cell_dir.entry((lx, lz, dir_tag)).or_insert((c0, c1));
                }
            }
        }

        Self {
            by_plane,
            by_cell_dir,
        }
    }

    fn get(&self, lx: u32, lz: u32, y_raw: i64, dir_tag: u8) -> Option<([f32; 4], [f32; 4])> {
        self.by_plane
            .get(&(lx, lz, y_raw, dir_tag))
            .copied()
            .or_else(|| self.by_cell_dir.get(&(lx, lz, dir_tag)).copied())
    }
}

#[allow(clippy::too_many_arguments)]
fn resolve_face_channels(
    material_fn: Option<&dyn Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample>,
    inherited: Option<&InheritedMaterialLookup>,
    wx: f64,
    wy: f64,
    wz: f64,
    lx: u32,
    lz: u32,
    y_raw: i64,
    dir_tag: u8,
    material: ReliefMaterialId,
    face_normal: [f32; 3],
    macro_slope_rad: f32,
) -> ([f32; 4], [f32; 4]) {
    if let Some(f) = material_fn {
        let sample = f(wx, wy, wz, material);
        return encode_surface(&sample).as_tuple();
    }
    if let Some(lookup) = inherited {
        if let Some((c0, c1)) = lookup.get(lx, lz, y_raw, dir_tag) {
            return canonicalize_packed_channels(c0, c1).as_tuple();
        }
    }
    let sample = default_surface_sample(material, face_normal, macro_slope_rad);
    encode_surface(&sample).as_tuple()
}

#[inline]
fn normal_to_dir_tag(n: [f32; 3]) -> u8 {
    if n[1] > 0.5 {
        0
    } else if n[1] < -0.5 {
        1
    } else if n[0] < -0.5 {
        2
    } else if n[0] > 0.5 {
        3
    } else if n[2] < -0.5 {
        4
    } else {
        5
    }
}

struct RefineHalo<'a> {
    tile: &'a ColumnTile,
    neighbors: &'a NeighborColumns<'a>,
    n: u32,
    origin_x_m: f64,
    origin_z_m: f64,
    cs_f64: f64,
    empty: &'a ColumnSpans,
}

impl<'a> RefineHalo<'a> {
    fn cardinal_neighbor(&self, ix: i32, iz: i32) -> Option<&'a ColumnSpans> {
        let ni = self.n as i32;
        if ix >= 0 && ix < ni && iz >= 0 && iz < ni {
            return Some(
                self.tile
                    .get_column(ix as u32, iz as u32)
                    .unwrap_or(self.empty),
            );
        }
        let nbr_tile = self.select_neighbor_tile(ix, iz)?;
        Some(self.sample_neighbor_tile(nbr_tile, ix, iz))
    }

    fn select_neighbor_tile(&self, ix: i32, iz: i32) -> Option<&'a ColumnTile> {
        let ni = self.n as i32;
        match (ix < 0, ix >= ni, iz < 0, iz >= ni) {
            (true, false, false, false) => self.neighbors.west,
            (false, true, false, false) => self.neighbors.east,
            (false, false, true, false) => self.neighbors.north,
            (false, false, false, true) => self.neighbors.south,
            (true, false, true, false) => self.neighbors.north_west,
            (false, true, true, false) => self.neighbors.north_east,
            (true, false, false, true) => self.neighbors.south_west,
            (false, true, false, true) => self.neighbors.south_east,
            _ => None,
        }
    }

    fn sample_neighbor_tile(&self, nbr: &'a ColumnTile, ix: i32, iz: i32) -> &'a ColumnSpans {
        let ni = self.n as i32;
        if nbr.tile_cells == self.n && (nbr.cell_size_m - self.tile.cell_size_m).abs() <= 1e-6 {
            let nlx = ix.rem_euclid(ni) as u32;
            let nlz = iz.rem_euclid(ni) as u32;
            return nbr.get_column(nlx, nlz).unwrap_or(self.empty);
        }
        let wx = self.origin_x_m + (f64::from(ix) + 0.5) * self.cs_f64;
        let wz = self.origin_z_m + (f64::from(iz) + 0.5) * self.cs_f64;
        if let Some((nlx, nlz)) = nbr.world_to_local(wx, wz) {
            return nbr.get_column(nlx, nlz).unwrap_or(self.empty);
        }
        let fine_span = f64::from(self.n) * self.cs_f64;
        let nbr_n = nbr.tile_cells.max(1);
        let u_to_idx = |coord: i32| -> u32 {
            let u = ((f64::from(coord) + 0.5) * self.cs_f64 / fine_span).clamp(0.0, 0.999_999);
            ((u * f64::from(nbr_n)).floor() as u32).min(nbr_n - 1)
        };
        let nlx = if ix < 0 {
            nbr_n - 1
        } else if ix >= ni {
            0
        } else {
            u_to_idx(ix)
        };
        let nlz = if iz < 0 {
            nbr_n - 1
        } else if iz >= ni {
            0
        } else {
            u_to_idx(iz)
        };
        nbr.get_column(nlx, nlz).unwrap_or(self.empty)
    }

    #[inline]
    fn has_solid_in_range(&self, ix: i32, iz: i32, lo_q: Q, hi_q: Q) -> bool {
        if lo_q >= hi_q {
            return false;
        }
        let Some(col) = self.cardinal_neighbor(ix, iz) else {
            return false;
        };
        col.spans().iter().any(|s| s.lo_q < hi_q && s.hi_q > lo_q)
    }

    fn estimate_local_slope(&self, ix: i32, iz: i32, y_q: Q) -> f32 {
        let probe_h = |px: i32, pz: i32| -> Option<f64> {
            let col = self.cardinal_neighbor(px, pz)?;
            let mut best: Option<(u64, Q)> = None;
            for (idx, span) in col.spans().iter().enumerate() {
                if col.clearance_above(idx) == Q::ZERO {
                    continue;
                }
                let diff = span.hi_q.abs_diff(y_q);
                if diff <= 7_000 && best.map(|(b, _)| diff < b).unwrap_or(true) {
                    best = Some((diff, span.hi_q));
                }
            }
            best.map(|(_, q)| q.to_meters())
        };
        let y_c = y_q.to_meters();
        let h_w = probe_h(ix - 1, iz).unwrap_or(y_c);
        let h_e = probe_h(ix + 1, iz).unwrap_or(y_c);
        let h_n = probe_h(ix, iz - 1).unwrap_or(y_c);
        let h_s = probe_h(ix, iz + 1).unwrap_or(y_c);
        let span = 2.0 * self.cs_f64;
        let gx = (h_e - h_w) / span;
        let gz = (h_s - h_n) / span;
        ((gx * gx + gz * gz).sqrt().atan() as f32).clamp(0.0, std::f32::consts::FRAC_PI_2)
    }
}

fn is_bottom_span_underside_exposed(
    halo: &RefineHalo<'_>,
    ix: i32,
    iz: i32,
    span: &SolidSpan,
) -> bool {
    if SpanFlags::has(span.flags, SpanFlags::BRIDGE_DECK)
        || SpanFlags::has(span.flags, SpanFlags::OVERHANG_ROOF)
    {
        return true;
    }
    let below_lo = Q(span.lo_q.0.saturating_sub(250));
    let below_hi = span.lo_q;
    for dir in SideDir::ALL {
        let (dx, dz) = dir.offset();
        let Some(nbr) = halo.cardinal_neighbor(ix + dx, iz + dz) else {
            continue;
        };
        let nbr_has_solid_below = nbr
            .spans()
            .iter()
            .any(|s| s.lo_q < below_hi && s.hi_q > below_lo);
        if !nbr_has_solid_below {
            let nbr_lowest = nbr.spans().first().map(|s| s.lo_q);
            if nbr.is_empty() || nbr_lowest.map(|l| l < span.lo_q).unwrap_or(false) {
                return true;
            }
        }
    }
    false
}

fn compute_top_ao(
    halo: &RefineHalo<'_>,
    ix: i32,
    iz: i32,
    y_q: Q,
    ao_probe_q: Q,
    clearance_above: Q,
) -> ([u8; 4], [f32; 4]) {
    const CORNERS: [(i32, i32); 4] = [(-1, -1), (1, -1), (1, 1), (-1, 1)];
    let lo = Q(y_q.0.saturating_add(1));
    let hi = Q(y_q.0.saturating_add(ao_probe_q.0));
    let roof_atten = if clearance_above == Q::MAX {
        1.0_f32
    } else {
        let clear_m = clearance_above.to_meters_f32();
        if clear_m >= 8.0 {
            1.0
        } else {
            (0.76 + 0.24 * (clear_m / 8.0).clamp(0.0, 1.0)).clamp(0.76, 1.0)
        }
    };
    let roof_bucket: u8 = if roof_atten < 0.96 { 1 } else { 0 };
    let mut levels = [0u8; 4];
    let mut vals = [1.0f32; 4];
    for (i, &(sx, sz)) in CORNERS.iter().enumerate() {
        let s1 = halo.has_solid_in_range(ix + sx, iz, lo, hi);
        let s2 = halo.has_solid_in_range(ix, iz + sz, lo, hi);
        let c = halo.has_solid_in_range(ix + sx, iz + sz, lo, hi);
        let occ = if s1 && s2 {
            3u8
        } else {
            (s1 as u8) + (s2 as u8) + (c as u8)
        };
        levels[i] = occ | (roof_bucket << 2);
        vals[i] = (AO_LEVEL_FACTOR[occ as usize] * roof_atten).clamp(0.35, 1.0);
    }
    (levels, vals)
}

fn compute_bottom_ao(
    halo: &RefineHalo<'_>,
    ix: i32,
    iz: i32,
    y_q: Q,
    ao_probe_q: Q,
) -> ([u8; 4], [f32; 4]) {
    const CORNERS: [(i32, i32); 4] = [(-1, -1), (-1, 1), (1, 1), (1, -1)];
    const UNDERSIDE_SKY_BASE: f32 = 0.86;
    let lo = Q(y_q.0.saturating_sub(ao_probe_q.0));
    let hi = y_q;
    let mut levels = [0u8; 4];
    let mut vals = [UNDERSIDE_SKY_BASE; 4];
    for (i, &(sx, sz)) in CORNERS.iter().enumerate() {
        let s1 = halo.has_solid_in_range(ix + sx, iz, lo, hi);
        let s2 = halo.has_solid_in_range(ix, iz + sz, lo, hi);
        let c = halo.has_solid_in_range(ix + sx, iz + sz, lo, hi);
        let occ = if s1 && s2 {
            3u8
        } else {
            (s1 as u8) + (s2 as u8) + (c as u8)
        };
        levels[i] = occ;
        vals[i] = (AO_LEVEL_FACTOR[occ as usize] * UNDERSIDE_SKY_BASE).clamp(0.35, 1.0);
    }
    (levels, vals)
}

fn compute_side_ao(
    halo: &RefineHalo<'_>,
    ix: i32,
    iz: i32,
    dir: SideDir,
    lo_q: Q,
    hi_q: Q,
    ao_probe_q: Q,
) -> ([u8; 4], [f32; 4]) {
    let (dnx, dnz) = dir.offset();
    let (tx, tz) = dir.tangent_v0_to_v1();
    let fx = ix + dnx;
    let fz = iz + dnz;
    let top_lo = hi_q;
    let top_hi = Q(hi_q.0.saturating_add(ao_probe_q.0));
    let bot_lo = Q(lo_q.0.saturating_sub(ao_probe_q.0));
    let bot_hi = Q(lo_q.0.saturating_add(1));
    let wall_top_band_lo = Q(hi_q.0.saturating_sub(ao_probe_q.0)).max(lo_q);
    let wall_bot_band_hi = Q(lo_q.0.saturating_add(ao_probe_q.0)).min(hi_q);

    let overhang_front = halo.has_solid_in_range(fx, fz, top_lo, top_hi);
    let ground_front = halo.has_solid_in_range(fx, fz, bot_lo, bot_hi);
    let side_start_top = halo.has_solid_in_range(fx - tx, fz - tz, wall_top_band_lo, hi_q);
    let side_end_top = halo.has_solid_in_range(fx + tx, fz + tz, wall_top_band_lo, hi_q);
    let side_start_bot = halo.has_solid_in_range(fx - tx, fz - tz, lo_q, wall_bot_band_hi);
    let side_end_bot = halo.has_solid_in_range(fx + tx, fz + tz, lo_q, wall_bot_band_hi);
    let corner_start_top = halo.has_solid_in_range(fx - tx, fz - tz, top_lo, top_hi);
    let corner_end_top = halo.has_solid_in_range(fx + tx, fz + tz, top_lo, top_hi);
    let corner_start_bot = halo.has_solid_in_range(fx - tx, fz - tz, bot_lo, bot_hi);
    let corner_end_bot = halo.has_solid_in_range(fx + tx, fz + tz, bot_lo, bot_hi);

    let eval = |s1: bool, s2: bool, c: bool| -> u8 {
        if s1 && s2 {
            3
        } else {
            (s1 as u8) + (s2 as u8) + (c as u8)
        }
    };
    let levels = [
        eval(overhang_front, side_start_top, corner_start_top),
        eval(overhang_front, side_end_top, corner_end_top),
        eval(ground_front, side_end_bot, corner_end_bot),
        eval(ground_front, side_start_bot, corner_start_bot),
    ];
    let vals = [
        AO_LEVEL_FACTOR[levels[0] as usize],
        AO_LEVEL_FACTOR[levels[1] as usize],
        AO_LEVEL_FACTOR[levels[2] as usize],
        AO_LEVEL_FACTOR[levels[3] as usize],
    ];
    (levels, vals)
}

fn interpolate_horiz_ao(
    ao_vals: [f32; 4],
    is_top: bool,
    u0: f32,
    u1: f32,
    v0: f32,
    v1: f32,
    mul: f32,
) -> [f32; 4] {
    let (nw, ne, se, sw) = if is_top {
        (ao_vals[0], ao_vals[1], ao_vals[2], ao_vals[3])
    } else {
        (ao_vals[0], ao_vals[3], ao_vals[2], ao_vals[1])
    };
    let sample = |u: f32, v: f32| -> f32 {
        let t = nw * (1.0 - u) + ne * u;
        let b = sw * (1.0 - u) + se * u;
        ((t * (1.0 - v) + b * v) * mul).clamp(0.35, 1.0)
    };
    if is_top {
        [
            sample(u0, v0),
            sample(u1, v0),
            sample(u1, v1),
            sample(u0, v1),
        ]
    } else {
        [
            sample(u0, v0),
            sample(u0, v1),
            sample(u1, v1),
            sample(u1, v0),
        ]
    }
}

fn apply_topology_coarse_stitches(packet: &mut MeshPacket, topology: &SurfaceTopology<'_>) -> u8 {
    let edges = [
        TileEdge::West,
        TileEdge::East,
        TileEdge::North,
        TileEdge::South,
    ];
    let mut count = 0u8;
    for (idx, edge) in edges.into_iter().enumerate() {
        if let Some(coarse) = topology.coarse_neighbors[idx] {
            stitch_lod_border(packet, topology.columns, coarse, edge);
            count += 1;
        }
    }
    count
}

fn estimate_cell_added_tris(
    tile: &ColumnTile,
    lx: u32,
    lz: u32,
    k: u32,
    budget: &RefinementBudget,
) -> usize {
    if k <= 1 {
        return 0;
    }
    let ku = k as usize;
    let layer_count = tile.get_column(lx, lz).map(|c| c.len()).unwrap_or(1).max(1);
    let top_tris = (ku * ku * 2 + ku * 8) * layer_count;
    let wall_tris = if budget.refine_cliff_faces {
        ku * 12
    } else {
        0
    };
    // Include modest allowance for adjacent unrefined conforming fan & greedy-split overhead.
    top_tris + wall_tris + 16
}

fn compute_post_refinement_screen_error(
    sample: &CellErrorSample,
    k: u32,
    budget: &RefinementBudget,
) -> f32 {
    if k <= 1 {
        return sample.screen_error_px;
    }
    let kf = k as f32;
    let fy = budget.focal_length_px();
    let (wh, wc, ws) = budget.effective_weights();
    // Subdividing a boundary cell by factor `k` reduces linear boundary step & silhouette
    // discretization error by `1/k` and quadratic curvature error `kappa * s^2` by `1/k^2`.
    let residual_world = wh * (sample.delta_h_m / kf)
        + wc * (sample.curvature_s2_m / (kf * kf))
        + ws * (sample.silhouette_error_m / kf);
    let base_scaled = (fy / sample.distance_m.max(budget.effective_min_distance_m())) * residual_world;
    base_scaled.min(sample.screen_error_px / kf)
}

fn desired_power_of_two_subdiv(cell_size_m: f32, target_cs_m: f32, min_voxel_m: f32) -> u32 {
    let min_v = if min_voxel_m.is_finite() {
        min_voxel_m.max(MIN_HERO_FOCUS_VOXEL_M)
    } else {
        MIN_NEAR_FIELD_VOXEL_M
    };
    let clamped_target = target_cs_m.max(min_v);
    if cell_size_m <= clamped_target + 1e-4 {
        return 1;
    }
    let ratio = (cell_size_m / clamped_target).round() as u32;
    let mut k = 1u32;
    while k < 8 && k < ratio && (cell_size_m / ((k * 2) as f32)) >= min_v - 1e-4 {
        k *= 2;
    }
    k
}

fn nearest_exposed_top_span(col: &ColumnSpans, ref_y_q: Q) -> Option<(Q, SolidSpan)> {
    let mut best: Option<(u64, Q, SolidSpan)> = None;
    for (idx, &span) in col.spans().iter().enumerate() {
        if col.clearance_above(idx) == Q::ZERO {
            continue;
        }
        let diff = span.hi_q.abs_diff(ref_y_q);
        if best.map(|(b, _, _)| diff < b).unwrap_or(true) {
            best = Some((diff, span.hi_q, span));
        }
    }
    best.map(|(_, q, s)| (q, s))
}

fn span_flags_covering_interval(col: &ColumnSpans, lo_q: Q, hi_q: Q) -> u32 {
    let mid = Q(lo_q.0 + (hi_q.0 - lo_q.0) / 2);
    for span in col.spans() {
        if span.lo_q <= mid && span.hi_q >= mid {
            return span.flags;
        }
    }
    col.spans().last().map(|s| s.flags).unwrap_or(SpanFlags::NONE)
}

#[inline]
fn is_curb_or_street_span(span: &SolidSpan) -> bool {
    is_curb_or_street_span_flags(span.flags, span.material)
}

#[inline]
fn is_curb_or_street_span_flags(flags: u32, material: ReliefMaterialId) -> bool {
    SpanFlags::has(flags, SpanFlags::STREET_DECK)
        || SpanFlags::has(flags, SpanFlags::STAIR_STEP)
        || SpanFlags::has(flags, SpanFlags::PARCEL_PAD)
        || SpanFlags::has(flags, SpanFlags::MASONRY_PLINTH)
        || SpanFlags::has(flags, SpanFlags::RETAINING_WALL)
        || matches!(
            material,
            ReliefMaterialId::COBBLE
                | ReliefMaterialId::ASHLAR
                | ReliefMaterialId::RETAINING_MASONRY
                | ReliefMaterialId::BRIDGE_MASONRY
                | ReliefMaterialId::PLINTH_MASONRY
        )
}

#[inline]
fn is_rock_or_overhang_span(span: &SolidSpan, is_upper_layer: bool) -> bool {
    is_upper_layer
        || SpanFlags::has(span.flags, SpanFlags::OVERHANG_ROOF)
        || SpanFlags::has(span.flags, SpanFlags::ARCH_PILLAR)
        || matches!(
            span.material,
            ReliefMaterialId::LIMESTONE
                | ReliefMaterialId::BASALT
                | ReliefMaterialId::GRANITE
                | ReliefMaterialId::SHALE
                | ReliefMaterialId::SANDSTONE
                | ReliefMaterialId::MOSSY_ROCK
                | ReliefMaterialId::WET_ROCK
        )
}

fn estimate_tile_median_y(tile: &ColumnTile) -> f64 {
    let mut ys: Vec<f64> = tile
        .columns
        .values()
        .filter_map(|c| c.spans().last().map(|s| s.hi_q.to_meters()))
        .collect();
    if ys.is_empty() {
        return 0.0;
    }
    ys.sort_by(|a, b| a.total_cmp(b));
    ys[ys.len() / 2]
}

#[inline]
fn is_paved_span(span: &SolidSpan) -> bool {
    if SpanFlags::has(span.flags, SpanFlags::PROTECTED)
        || SpanFlags::has(span.flags, SpanFlags::WATER_CHANNEL)
    {
        return false;
    }
    SpanFlags::has(span.flags, SpanFlags::STREET_DECK)
        || SpanFlags::has(span.flags, SpanFlags::PARCEL_PAD)
        || SpanFlags::has(span.flags, SpanFlags::STAIR_STEP)
        || matches!(
            span.material,
            ReliefMaterialId::COBBLE
                | ReliefMaterialId::ASHLAR
                | ReliefMaterialId::BRIDGE_MASONRY
                | ReliefMaterialId::PLINTH_MASONRY
                | ReliefMaterialId::TILE
        )
}

#[inline]
fn is_shore_material_or_flag(span: &SolidSpan) -> bool {
    SpanFlags::has(span.flags, SpanFlags::WATER_CHANNEL)
        || matches!(
            span.material,
            ReliefMaterialId::SAND
                | ReliefMaterialId::ALLUVIAL_SILT
                | ReliefMaterialId::WET_ROCK
                | ReliefMaterialId::WATER_CHANNEL_STONE
        )
}

fn distance_to_closed_polygon_edges_xz(x: f64, z: f64, poly: &[[f64; 2]]) -> f64 {
    if poly.is_empty() {
        return f64::INFINITY;
    }
    if poly.len() == 1 {
        return ((x - poly[0][0]).powi(2) + (z - poly[0][1]).powi(2)).sqrt();
    }
    let mut best_sq = f64::INFINITY;
    let n = poly.len();
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        let abx = b[0] - a[0];
        let abz = b[1] - a[1];
        let len_sq = abx * abx + abz * abz;
        let t = if len_sq > 1e-12 {
            (((x - a[0]) * abx + (z - a[1]) * abz) / len_sq).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let px = a[0] + abx * t;
        let pz = a[1] + abz * t;
        let d_sq = (x - px) * (x - px) + (z - pz) * (z - pz);
        if d_sq < best_sq {
            best_sq = d_sq;
        }
    }
    best_sq.sqrt()
}

fn distance_to_polyline_xz(x: f64, z: f64, poly: &[[f64; 2]]) -> f64 {
    if poly.is_empty() {
        return f64::INFINITY;
    }
    if poly.len() == 1 {
        return ((x - poly[0][0]).powi(2) + (z - poly[0][1]).powi(2)).sqrt();
    }
    let mut best_sq = f64::INFINITY;
    for seg in poly.windows(2) {
        let ax = seg[0][0];
        let az = seg[0][1];
        let bx = seg[1][0];
        let bz = seg[1][1];
        let abx = bx - ax;
        let abz = bz - az;
        let len_sq = abx * abx + abz * abz;
        let t = if len_sq > 1e-12 {
            (((x - ax) * abx + (z - az) * abz) / len_sq).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let px = ax + abx * t;
        let pz = az + abz * t;
        let d_sq = (x - px) * (x - px) + (z - pz) * (z - pz);
        if d_sq < best_sq {
            best_sq = d_sq;
        }
    }
    best_sq.sqrt()
}

fn percentile_95(vals: &mut [f32]) -> f32 {
    if vals.is_empty() {
        return 0.0;
    }
    vals.sort_by(|a, b| a.total_cmp(b));
    let idx = (((vals.len() - 1) as f64) * 0.95).ceil() as usize;
    vals[idx.min(vals.len() - 1)]
}

#[inline]
fn edge_index(edge: TileEdge) -> usize {
    match edge {
        TileEdge::West => 0,
        TileEdge::East => 1,
        TileEdge::North => 2,
        TileEdge::South => 3,
    }
}

#[inline]
fn sanitize_f64(v: f64, fallback: f64) -> f64 {
    if v.is_finite() { v } else { fallback }
}

#[inline]
fn hash_u64(a: i64, b: i64, c: i64, seed: u64) -> u64 {
    let mut h = seed ^ 0x9e37_79b9_7f4a_7c15;
    h ^= (a as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    h = h.rotate_left(27).wrapping_mul(0x94d0_49bb_1331_11eb);
    h ^= (b as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15);
    h = h.rotate_left(31).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    h ^= (c as u64).wrapping_mul(0x94d0_49bb_1331_11eb);
    h ^ (h >> 31)
}

#[inline]
fn compute_cw_normal(v0: [f32; 3], v1: [f32; 3], v2: [f32; 3]) -> Option<[f32; 3]> {
    let e1 = [v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]];
    let e2 = [v2[0] - v0[0], v2[1] - v0[1], v2[2] - v0[2]];
    let nx = e2[1] * e1[2] - e2[2] * e1[1];
    let ny = e2[2] * e1[0] - e2[0] * e1[2];
    let nz = e2[0] * e1[1] - e2[1] * e1[0];
    let len_sq = nx * nx + ny * ny + nz * nz;
    if len_sq <= DEGEN_AREA_SQ_EPS || !len_sq.is_finite() {
        return None;
    }
    let inv = len_sq.sqrt().recip();
    Some([nx * inv, ny * inv, nz * inv])
}

#[inline]
fn dot3(a: [f32; 3], b: [f32; 3]) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
