//! v0.5.0 Multi-Span Sparse ColumnTile Builder, Protected-Volume-Safe Terrain Editing,
//! Street/Bridge Deck Layering, and Real Pilot Sidecar Loader (`seed_core::relief::columns`,
//! WP-050-I).
//!
//! Combines upstream Wave-1 deterministic solvers (`orography`, `watershed`, `parcels`,
//! `streets`) with WP-050-I's 3D geological density field (`density`) to produce normalized,
//! non-overlapping [`ColumnTile`]s at any LOD (`0.5 m` hero cliff / `1 m` near / `2 m` mid /
//! `4 m` far) ready for direct consumption by `WP-050-J` (`mesher::mesh_tile` and
//! `stitch::stitch_lod_border`) and `SurfaceQuery`.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use serde_json::Value;

#[path = "site_grading.rs"]
pub mod site_grading;

pub use site_grading::{
    CrossSectionKind, DEFAULT_GRADING_DOMAIN_PADDING_Q, DEFAULT_GRADING_SAMPLE_STEP_Q,
    DEFAULT_MAX_GEOLOGIC_SLOPE, DEFAULT_MIN_BEDROCK_THICKNESS_Q, DEFAULT_PROTECTED_FEATHER_Q,
    DEFAULT_SPIKE_THRESHOLD_Q, GradedColumnNode, GradedSpan, GradingConfig, GradingConflictRecord,
    GradingDiagnostics, GradingPlan, ParcelConstraint, ParcelEdgeStyle, ProtectedConflictPolicy,
    QUINTIC_MAX_DERIVATIVE, RoadPointQ, RoadSection, RoadTransitionProfile,
    TILE_BOUNDARY_SEAM_TOLERANCE_Q, TRANSITION_WIDTH_FLAGSTONE_ALLEY_M,
    TRANSITION_WIDTH_GRASS_SLOPE_M, TRANSITION_WIDTH_MOUNTAIN_ARTERIAL_M,
    TRANSITION_WIDTH_RETAINING_SHOULDER_M, TRANSITION_WIDTH_REVETMENT_M, TileBoundaryReport,
    blend_quintic_q, protected_volume_from_bounds_q, protected_volume_from_polygon_q,
    protected_volume_xz_distance_m, quintic_smoothstep, quintic_smoothstep_deriv,
    quintic_smoothstep_second_deriv, shared_boundary_points, solve_engineered_surface,
    solve_engineered_surface_with_config, verify_adjacent_tile_continuity,
};

use super::density::{
    ArchFeatureSpec, DEFAULT_BEDROCK_FLOOR_M, DensityContext, OWNER_NATURAL_TERRAIN,
    OWNER_PROTECTED_HYDRO, OWNER_RETAINING_WALL, PassagewayRecord, SeaCaveSpec,
    build_density_context, carve_cliff_overhangs_and_arches, encode_passageways_preset,
};
use super::orography::{
    OrographyField, WorkerPoolThreadGuard, bounded_scope_workers, is_landform_skylight,
    landform_geology,
};
use crate::world_gen::landforms::LandformSample;
use super::parcels::{GradingMaskKind, PARCEL_RETAINING_COLLAR_M, sample_parcel_grading};
use super::site_contract::{BoundsXZ, SiteError, SurfaceLayer};
use super::streets::BRIDGE_DECK_THICKNESS_Q;
use super::types::{
    BasinTile, BoundaryMode, BuildingBindingSpec, CliffEdgeSpec, CliffProfileSpec, ColumnSpans,
    ColumnTile, FoundationRuleSpec, HabitatLayerDensities, HabitatZoneSpec, LegacyTerraceCut,
    LithologyId, MIN_ARCH_CLEARANCE_Q, MIN_ARCH_ROOF_THICKNESS_Q, MacroField, MacroSample,
    PARCEL_QUANT_STEP_Q, ParcelSolution, ParcelSpec, ProtectedGeometry, ProtectedVolume, Q,
    ReliefError, ReliefMaterialId, ReliefSitePlan, RidgeSpline, RoadGraphEdgeSpec,
    RoadGraphNodeSpec, RoadGraphPlan, STAIR_RISER_Q, SolidSpan, SolvedParcel, SpanFlags,
    StreetEdge, StreetGraph, StreetKind, SurfaceQuery, TerrainRevision, V05_GENERATOR_VERSION,
    V05_SITE_PLAN_VERSION, ViewCorridorSpec, WatershedOutlet, interval_difference, meters_to_q,
    polygon_is_self_intersecting, polygon_signed_area_xz, q_to_meters, quantize_step,
};

// ---------------------------------------------------------------------------
// Terrain Edit Operations (`TerrainEditOp`)
// ---------------------------------------------------------------------------

/// Operation mode for a volumetric [`TerrainEditOp`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TerrainEditKind {
    /// Remove solid spans inside the edit shape (carve caves, quarries, trenches).
    Carve,
    /// Insert solid spans inside the edit shape (fill earth, embankments, stone piers).
    Fill,
    /// Repaint material of existing unprotected spans inside the edit shape.
    Paint,
}

/// 3D geometric primitive defining the spatial footprint of a [`TerrainEditOp`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "shape", rename_all = "snake_case")]
pub enum EditShape {
    /// Axis-aligned 3D box `[min_x, min_y, min_z]` to `[max_x, max_y, max_z]` (meters).
    Aabb {
        min_xyz: [f64; 3],
        max_xyz: [f64; 3],
    },
    /// 3D sphere centered at `center_xyz` with radius `radius_m` (meters).
    Sphere {
        center_xyz: [f64; 3],
        radius_m: f64,
    },
    /// Vertical cylinder at `center_xz` with `radius_m` spanning `[min_y, max_y]` (meters).
    Cylinder {
        center_xz: [f64; 2],
        radius_m: f64,
        min_y: f64,
        max_y: f64,
    },
    /// 3D tunnel capsule from `from_xyz` to `to_xyz` with radius `radius_m` (meters).
    Capsule {
        from_xyz: [f64; 3],
        to_xyz: [f64; 3],
        radius_m: f64,
    },
}

impl EditShape {
    /// Conservative world-space XZ bounding box `[min_x, min_z, max_x, max_z]`.
    pub fn bounds_xz(&self) -> [f64; 4] {
        match *self {
            Self::Aabb { min_xyz, max_xyz } => [
                min_xyz[0].min(max_xyz[0]),
                min_xyz[2].min(max_xyz[2]),
                min_xyz[0].max(max_xyz[0]),
                min_xyz[2].max(max_xyz[2]),
            ],
            Self::Sphere {
                center_xyz,
                radius_m,
            } => {
                let r = radius_m.max(0.0);
                [
                    center_xyz[0] - r,
                    center_xyz[2] - r,
                    center_xyz[0] + r,
                    center_xyz[2] + r,
                ]
            }
            Self::Cylinder {
                center_xz,
                radius_m,
                ..
            } => {
                let r = radius_m.max(0.0);
                [
                    center_xz[0] - r,
                    center_xz[1] - r,
                    center_xz[0] + r,
                    center_xz[1] + r,
                ]
            }
            Self::Capsule {
                from_xyz,
                to_xyz,
                radius_m,
            } => {
                let r = radius_m.max(0.0);
                [
                    from_xyz[0].min(to_xyz[0]) - r,
                    from_xyz[2].min(to_xyz[2]) - r,
                    from_xyz[0].max(to_xyz[0]) + r,
                    from_xyz[2].max(to_xyz[2]) + r,
                ]
            }
        }
    }

    /// Compute the exact vertical interval `(lo_m, hi_m)` intersected by this shape along the
    /// vertical line `(x, z)`, or `None` if `(x, z)` lies outside the shape's XZ projection.
    pub fn vertical_interval_at_xz(&self, x: f64, z: f64) -> Option<(f64, f64)> {
        match *self {
            Self::Aabb { min_xyz, max_xyz } => {
                let x0 = min_xyz[0].min(max_xyz[0]);
                let x1 = min_xyz[0].max(max_xyz[0]);
                let y0 = min_xyz[1].min(max_xyz[1]);
                let y1 = min_xyz[1].max(max_xyz[1]);
                let z0 = min_xyz[2].min(max_xyz[2]);
                let z1 = min_xyz[2].max(max_xyz[2]);
                if x >= x0 && x <= x1 && z >= z0 && z <= z1 && y0 < y1 {
                    Some((y0, y1))
                } else {
                    None
                }
            }
            Self::Sphere {
                center_xyz,
                radius_m,
            } => {
                if radius_m <= 0.0 {
                    return None;
                }
                let dx = x - center_xyz[0];
                let dz = z - center_xyz[2];
                let rem_sq = radius_m * radius_m - (dx * dx + dz * dz);
                if rem_sq <= 1e-9 {
                    return None;
                }
                let dy = rem_sq.sqrt();
                Some((center_xyz[1] - dy, center_xyz[1] + dy))
            }
            Self::Cylinder {
                center_xz,
                radius_m,
                min_y,
                max_y,
            } => {
                if radius_m <= 0.0 || min_y >= max_y {
                    return None;
                }
                let dx = x - center_xz[0];
                let dz = z - center_xz[1];
                if dx * dx + dz * dz <= radius_m * radius_m {
                    Some((min_y, max_y))
                } else {
                    None
                }
            }
            Self::Capsule {
                from_xyz,
                to_xyz,
                radius_m,
            } => {
                if radius_m <= 0.0 {
                    return None;
                }
                let vx = to_xyz[0] - from_xyz[0];
                let vy = to_xyz[1] - from_xyz[1];
                let vz = to_xyz[2] - from_xyz[2];
                let horiz_sq = vx * vx + vz * vz;
                let t = if horiz_sq <= 1e-12 {
                    0.5
                } else {
                    (((x - from_xyz[0]) * vx + (z - from_xyz[2]) * vz) / horiz_sq).clamp(0.0, 1.0)
                };
                let cx = from_xyz[0] + t * vx;
                let cy = from_xyz[1] + t * vy;
                let cz = from_xyz[2] + t * vz;
                let dx = x - cx;
                let dz = z - cz;
                let rem_sq = radius_m * radius_m - (dx * dx + dz * dz);
                if rem_sq <= 1e-9 {
                    return None;
                }
                let dy = rem_sq.sqrt();
                Some((cy - dy, cy + dy))
            }
        }
    }
}

/// Deterministic volumetric terrain edit operation respecting `ProtectedVolume` locks.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TerrainEditOp {
    pub op_id: u64,
    pub kind: TerrainEditKind,
    pub shape: EditShape,
    pub material: ReliefMaterialId,
    pub flags: u32,
    pub owner_id: u32,
}

impl TerrainEditOp {
    /// Construct a volumetric `Carve` edit over an AABB `[min_xyz, max_xyz]`.
    pub fn carve_aabb(op_id: u64, min_xyz: [f64; 3], max_xyz: [f64; 3]) -> Self {
        Self {
            op_id,
            kind: TerrainEditKind::Carve,
            shape: EditShape::Aabb { min_xyz, max_xyz },
            material: ReliefMaterialId::AIR,
            flags: SpanFlags::NONE,
            owner_id: super::density::OWNER_USER_EDIT_BASE.saturating_add(op_id as u32),
        }
    }

    /// Construct a volumetric `Carve` edit over a sphere.
    pub fn carve_sphere(op_id: u64, center_xyz: [f64; 3], radius_m: f64) -> Self {
        Self {
            op_id,
            kind: TerrainEditKind::Carve,
            shape: EditShape::Sphere {
                center_xyz,
                radius_m,
            },
            material: ReliefMaterialId::AIR,
            flags: SpanFlags::NONE,
            owner_id: super::density::OWNER_USER_EDIT_BASE.saturating_add(op_id as u32),
        }
    }

    /// Construct a volumetric `Carve` tunnel edit over a 3D capsule.
    pub fn carve_capsule(
        op_id: u64,
        from_xyz: [f64; 3],
        to_xyz: [f64; 3],
        radius_m: f64,
    ) -> Self {
        Self {
            op_id,
            kind: TerrainEditKind::Carve,
            shape: EditShape::Capsule {
                from_xyz,
                to_xyz,
                radius_m,
            },
            material: ReliefMaterialId::AIR,
            flags: SpanFlags::NONE,
            owner_id: super::density::OWNER_USER_EDIT_BASE.saturating_add(op_id as u32),
        }
    }

    /// Construct a volumetric `Fill` edit over an AABB `[min_xyz, max_xyz]`.
    pub fn fill_aabb(
        op_id: u64,
        min_xyz: [f64; 3],
        max_xyz: [f64; 3],
        material: ReliefMaterialId,
    ) -> Self {
        Self {
            op_id,
            kind: TerrainEditKind::Fill,
            shape: EditShape::Aabb { min_xyz, max_xyz },
            material,
            flags: SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING,
            owner_id: super::density::OWNER_USER_EDIT_BASE.saturating_add(op_id as u32),
        }
    }

    /// Construct a volumetric `Paint` edit over a sphere.
    pub fn paint_sphere(
        op_id: u64,
        center_xyz: [f64; 3],
        radius_m: f64,
        material: ReliefMaterialId,
    ) -> Self {
        Self {
            op_id,
            kind: TerrainEditKind::Paint,
            shape: EditShape::Sphere {
                center_xyz,
                radius_m,
            },
            material,
            flags: SpanFlags::NONE,
            owner_id: super::density::OWNER_USER_EDIT_BASE.saturating_add(op_id as u32),
        }
    }
}

/// Diagnostic summary returned by [`apply_terrain_edits_to_tile`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct TerrainEditReport {
    /// Number of tile cells successfully mutated by unprotected edit sub-intervals.
    pub applied_cells: usize,
    /// Number of cell-op intersections completely rejected due to `ProtectedVolume` or `PROTECTED` flags.
    pub rejected_protected_cells: usize,
    /// Number of cell-op intervals partially clamped around a `ProtectedVolume` boundary.
    pub clamped_cells: usize,
}

/// Pre-flight check returning `true` iff `edit` overlaps any [`ProtectedVolume`] in `plan`.
pub fn edit_intrudes_protected(edit: &TerrainEditOp, plan: &ReliefSitePlan) -> bool {
    let b = edit.shape.bounds_xz();
    let sample_steps = 8_usize;
    for iz in 0..=sample_steps {
        let tz = (iz as f64) / (sample_steps as f64);
        let z = b[1] + (b[3] - b[1]) * tz;
        for ix in 0..=sample_steps {
            let tx = (ix as f64) / (sample_steps as f64);
            let x = b[0] + (b[2] - b[0]) * tx;
            let Some((lo_y, hi_y)) = edit.shape.vertical_interval_at_xz(x, z) else {
                continue;
            };
            let mid_y = 0.5 * (lo_y + hi_y);
            for vol in &plan.protected_volumes {
                let pad = vol.clearance_m.max(0.0);
                if hi_y < vol.min_y - pad || lo_y > vol.max_y + pad {
                    continue;
                }
                if vol.contains_point(x, lo_y, z)
                    || vol.contains_point(x, mid_y, z)
                    || vol.contains_point(x, hi_y, z)
                    || vol.geometry.contains_xz(x, z, pad)
                {
                    return true;
                }
            }
        }
    }
    false
}

// ---------------------------------------------------------------------------
// Diagnostics & Acceptance Measurement Types
// ---------------------------------------------------------------------------

/// Quantitative spatial summary of a generated [`ColumnTile`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct ColumnTileStats {
    pub total_columns: usize,
    pub multi_span_columns: usize,
    pub max_spans_in_column: usize,
    pub overhang_roof_columns: usize,
    pub arch_pillar_columns: usize,
    pub cave_floor_columns: usize,
    pub bridge_deck_columns: usize,
    pub street_deck_columns: usize,
    pub parcel_pad_columns: usize,
    pub protected_columns: usize,
}

/// Compute diagnostic statistics over every column in `tile`.
pub fn analyze_column_tile(tile: &ColumnTile) -> ColumnTileStats {
    let mut stats = ColumnTileStats::default();
    for col in tile.columns.values() {
        stats.total_columns += 1;
        let len = col.len();
        if len >= 2 {
            stats.multi_span_columns += 1;
        }
        if len > stats.max_spans_in_column {
            stats.max_spans_in_column = len;
        }
        let mut has_ov = false;
        let mut has_pillar = false;
        let mut has_cave = false;
        let mut has_bridge = false;
        let mut has_street = false;
        let mut has_parcel = false;
        let mut has_prot = false;
        for s in col.spans() {
            has_ov |= SpanFlags::has(s.flags, SpanFlags::OVERHANG_ROOF);
            has_pillar |= SpanFlags::has(s.flags, SpanFlags::ARCH_PILLAR);
            has_cave |= SpanFlags::has(s.flags, SpanFlags::CAVE_FLOOR);
            has_bridge |= SpanFlags::has(s.flags, SpanFlags::BRIDGE_DECK);
            has_street |= SpanFlags::has(s.flags, SpanFlags::STREET_DECK);
            has_parcel |= SpanFlags::has(s.flags, SpanFlags::PARCEL_PAD);
            has_prot |= SpanFlags::has(s.flags, SpanFlags::PROTECTED);
        }
        stats.overhang_roof_columns += usize::from(has_ov);
        stats.arch_pillar_columns += usize::from(has_pillar);
        stats.cave_floor_columns += usize::from(has_cave);
        stats.bridge_deck_columns += usize::from(has_bridge);
        stats.street_deck_columns += usize::from(has_street);
        stats.parcel_pad_columns += usize::from(has_parcel);
        stats.protected_columns += usize::from(has_prot);
    }
    stats
}

/// Measured clearance and multi-span verification report for an [`ArchFeatureSpec`] inside a
/// [`SurfaceQuery`] world or [`ColumnTile`].
#[derive(Debug, Clone, PartialEq)]
pub struct ArchClearanceReport {
    pub arch_id: String,
    pub multi_span_cells: usize,
    pub min_clearance_q: Q,
    pub max_clearance_q: Q,
    pub min_roof_thickness_q: Q,
    pub max_roof_thickness_q: Q,
    pub measured_clear_width_m: f64,
    pub lower_floor_hit_m: Option<f64>,
    pub upper_roof_hit_m: Option<f64>,
    pub wrong_snap_up_count: usize,
}

/// Measure real multi-span clearance, width, roof thickness, and `support_below` non-snap-up
/// behavior for `arch` on any [`SurfaceQuery`] (such as a [`ColumnTile`] or [`SparseColumnWorld`]).
pub fn measure_arch_clearance(
    query: &dyn SurfaceQuery,
    arch: &ArchFeatureSpec,
    sample_step_m: f64,
) -> ArchClearanceReport {
    let step = sample_step_m.clamp(0.25, 1.0);
    let mid_idx = arch.centerline_xyz.len() / 2;
    let center = arch.centerline_xyz[mid_idx];

    // Unit tangent & perpendicular normal at arch crown center.
    let p_prev = arch.centerline_xyz[mid_idx.saturating_sub(1)];
    let p_next = arch.centerline_xyz[(mid_idx + 1).min(arch.centerline_xyz.len() - 1)];
    let tx = p_next[0] - p_prev[0];
    let tz = p_next[2] - p_prev[2];
    let tlen = (tx * tx + tz * tz).sqrt().max(1e-9);
    let ux = tx / tlen;
    let uz = tz / tlen;
    let nx = -uz;
    let nz = ux;

    let mut multi_span_cells = 0usize;
    let mut min_clear_q = Q::MAX;
    let mut max_clear_q = Q::ZERO;
    let mut min_roof_q = Q::MAX;
    let mut max_roof_q = Q::ZERO;
    let mut wrong_snap_up_count = 0usize;

    // Cross-section scan across the crown perpendicular to the tunnel axis.
    let half_scan_w = (arch.clear_width_m * 0.5 + 1.5).ceil();
    let half_scan_s = (arch.total_length_m * arch.crown_span_fraction * 0.45).max(1.0);
    let mut passable_cross_samples = 0usize;

    let nw = ((2.0 * half_scan_w) / step).round() as i32;
    for iw in 0..=nw {
        let off_w = -half_scan_w + f64::from(iw) * step;
        let wx = center[0] + nx * off_w;
        let wz = center[2] + nz * off_w;
        let spans = query.spans_at(wx, wz);
        if spans.len() >= 2 {
            let clear_q = Q(spans[1].lo_q.0.saturating_sub(spans[0].hi_q.0));
            let roof_q = spans[1].thickness_q();
            if clear_q >= MIN_ARCH_CLEARANCE_Q && roof_q >= MIN_ARCH_ROOF_THICKNESS_Q {
                passable_cross_samples += 1;
            }
        }
    }

    let ns = ((2.0 * half_scan_s) / step).round() as i32;
    let inner_hw = (arch.clear_width_m * 0.5 - 0.5).max(1.5);
    let n_inner = ((2.0 * inner_hw) / step).round() as i32;

    for is in 0..=ns {
        let off_s = -half_scan_s + f64::from(is) * step;
        for iw in 0..=n_inner {
            let off_w = -inner_hw + f64::from(iw) * step;
            let wx = center[0] + ux * off_s + nx * off_w;
            let wz = center[2] + uz * off_s + nz * off_w;
            let spans = query.spans_at(wx, wz);
            if spans.len() >= 2 {
                multi_span_cells += 1;
                let clear_q = Q(spans[1].lo_q.0.saturating_sub(spans[0].hi_q.0));
                let roof_q = spans[1].thickness_q();
                if clear_q < min_clear_q {
                    min_clear_q = clear_q;
                }
                if clear_q > max_clear_q {
                    max_clear_q = clear_q;
                }
                if roof_q < min_roof_q {
                    min_roof_q = roof_q;
                }
                if roof_q > max_roof_q {
                    max_roof_q = roof_q;
                }

                // Walk underneath at `floor + 1.5 m` and verify ZERO snap-up to upper roof!
                let probe_y = arch.walkable_floor_y_m + 1.5;
                if let Some(hit) = query.support_below(wx, probe_y, wz, 4.0, 2.0) {
                    if hit.y_m() > arch.walkable_floor_y_m + 1.0 {
                        wrong_snap_up_count += 1;
                    }
                } else {
                    wrong_snap_up_count += 1;
                }
            }
        }
    }

    let lower_floor_hit_m = query
        .support_below(center[0], arch.walkable_floor_y_m + 1.5, center[2], 4.0, 2.0)
        .map(|h| h.y_m());
    let upper_roof_hit_m = query
        .support_below(center[0], arch.upper_deck_y_m + 1.5, center[2], 4.0, 2.0)
        .map(|h| h.y_m());

    ArchClearanceReport {
        arch_id: arch.id.clone(),
        multi_span_cells,
        min_clearance_q: if multi_span_cells > 0 {
            min_clear_q
        } else {
            Q::ZERO
        },
        max_clearance_q: max_clear_q,
        min_roof_thickness_q: if multi_span_cells > 0 {
            min_roof_q
        } else {
            Q::ZERO
        },
        max_roof_thickness_q: max_roof_q,
        measured_clear_width_m: (passable_cross_samples as f64) * step,
        lower_floor_hit_m,
        upper_roof_hit_m,
        wrong_snap_up_count,
    }
}

// ---------------------------------------------------------------------------
// Primary ColumnTile Builder Entry Points (`build_columns`)
// ---------------------------------------------------------------------------

/// Build one authoritative multi-span [`ColumnTile`] at `(tile_x, tile_z)` and resolution
/// `(cell_size_m, cells_per_side, lod)` from the real v0.5.0 pipeline layers:
/// `OrographyField` + optional `BasinTile` (fluvial incision) + optional `ParcelSolution`
/// (localized cut/fill & narrow retaining collars) + optional `StreetGraph` (bridges, decks,
/// climbing roadbeds) + volumetric `TerrainEditOp`s + `ReliefSitePlan` (`ProtectedVolume` locks
/// and cliff/arch features).
///
/// Matches the WP-050-I authoritative signature verbatim.
#[allow(clippy::too_many_arguments)]
pub fn build_columns(
    tile_x: i32,
    tile_z: i32,
    cell_size_m: f64,
    cells_per_side: u32,
    lod: u8,
    field: &OrographyField,
    basin: Option<&BasinTile>,
    parcels: Option<&ParcelSolution>,
    streets: Option<&StreetGraph>,
    edits: &[TerrainEditOp],
    plan: &ReliefSitePlan,
    revision: TerrainRevision,
) -> ColumnTile {
    let ctx = build_density_context(field.seed(), plan, streets);
    build_columns_with_context(
        tile_x,
        tile_z,
        cell_size_m,
        cells_per_side,
        lod,
        field,
        basin,
        parcels,
        streets,
        edits,
        plan,
        &ctx,
        revision,
    )
}

/// Multi-tile accelerator variant accepting a precomputed [`DensityContext`].
#[allow(clippy::too_many_arguments)]
pub fn build_columns_with_context(
    tile_x: i32,
    tile_z: i32,
    cell_size_m: f64,
    cells_per_side: u32,
    lod: u8,
    field: &OrographyField,
    basin: Option<&BasinTile>,
    parcels: Option<&ParcelSolution>,
    streets: Option<&StreetGraph>,
    edits: &[TerrainEditOp],
    plan: &ReliefSitePlan,
    ctx: &DensityContext,
    revision: TerrainRevision,
) -> ColumnTile {
    build_columns_with_site_context(
        tile_x, tile_z, cell_size_m, cells_per_side, lod, field, basin, parcels, streets,
        edits, plan, ctx, revision, None,
    )
}

struct LocalProtected<'a> {
    vol: &'a ProtectedVolume,
    pad_total: f64,
    interval_q: Option<(Q, Q)>,
    canal_bed: Option<f64>,
    support_y: Option<f64>,
}

impl<'a> LocalProtected<'a> {
    fn new(vol: &'a ProtectedVolume, half_cell: f64) -> Self {
        let pad = vol.clearance_m.max(0.0);
        let interval_q = match (meters_to_q(vol.min_y - pad), meters_to_q(vol.max_y + pad)) {
            (Ok(lo_q), Ok(hi_q)) if lo_q < hi_q => Some((lo_q, hi_q)),
            _ => None,
        };
        let kind_l = vol.kind.to_ascii_lowercase();
        let (canal_bed, support_y) = if kind_l.contains("canal") || kind_l.contains("flume") {
            let bed = if (vol.min_y - 30.0).abs() <= 0.1 {
                30.5
            } else {
                vol.min_y
            };
            (Some(bed), None)
        } else if matches!(
            kind_l.as_str(),
            "player_spawn"
                | "walkway_corridor"
                | "mpm_domain"
                | "npc_station"
                | "fluid_basin"
                | "bucket_trajectory"
                | "catalog_hydro_prop"
                | "sluice_mechanism"
        ) {
            let sup = if (vol.min_y - 33.5).abs() <= 0.4 {
                34.0
            } else {
                vol.min_y
            };
            (None, Some(sup))
        } else {
            (None, None)
        };
        Self {
            vol,
            pad_total: pad + half_cell,
            interval_q,
            canal_bed,
            support_y,
        }
    }
}

struct LocalStreetEdge<'a> {
    edge: &'a StreetEdge,
    bounds_xz: [f64; 4],
    half_w: f64,
    shoulder_w: f64,
    is_elevated: bool,
    is_timber: bool,
}

impl<'a> LocalStreetEdge<'a> {
    fn new(edge: &'a StreetEdge) -> Self {
        let mut min_x = f64::INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for wp in &edge.waypoints_q {
            let x = wp[0].to_meters();
            let z = wp[2].to_meters();
            min_x = min_x.min(x);
            min_z = min_z.min(z);
            max_x = max_x.max(x);
            max_z = max_z.max(z);
        }
        let half_w = (edge.width_q.to_meters() * 0.5).max(1.5);
        let shoulder_w = match edge.kind {
            StreetKind::MainAxis => TRANSITION_WIDTH_MOUNTAIN_ARTERIAL_M,
            StreetKind::StairStreet => TRANSITION_WIDTH_FLAGSTONE_ALLEY_M,
            _ => TRANSITION_WIDTH_GRASS_SLOPE_M,
        };
        let is_elevated = edge.layer > 0 || edge.kind == StreetKind::SwitchbackBridge;
        let is_timber = edge.id.to_ascii_lowercase().contains("timber");
        Self {
            edge,
            bounds_xz: [min_x, min_z, max_x, max_z],
            half_w,
            shoulder_w,
            is_elevated,
            is_timber,
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn compute_column_at_cell(
    wx: f64,
    wz: f64,
    mut macro_s: MacroSample,
    bedrock_q: Q,
    vertical_step_m: f64,
    field: &OrographyField,
    has_local_landforms: bool,
    basin: Option<&BasinTile>,
    local_parcel_sol: Option<&ParcelSolution>,
    local_streets: &[LocalStreetEdge<'_>],
    local_protected: &[LocalProtected<'_>],
    local_arches: &[&ArchFeatureSpec],
    local_sea_caves: &[&SeaCaveSpec],
    ctx: &DensityContext,
    grading: Option<&(BoundsXZ, site_grading::TileGrading<'_>)>,
    prot_intervals_q: &mut Vec<(Q, Q)>,
) -> ColumnSpans {
    prot_intervals_q.clear();
    let mut canal_bed_y_m: Option<f64> = None;
    let mut protected_support_y_m: Option<f64> = None;

    for lp in local_protected {
        if lp.vol.geometry.contains_xz(wx, wz, lp.pad_total) {
            if let Some(iv) = lp.interval_q {
                prot_intervals_q.push(iv);
            }
            if let Some(bed) = lp.canal_bed {
                canal_bed_y_m = Some(canal_bed_y_m.map_or(bed, |c| c.min(bed)));
            } else if let Some(sup) = lp.support_y {
                protected_support_y_m = Some(protected_support_y_m.map_or(sup, |c| c.max(sup)));
            }
        }
    }
    let is_protected_cell = !prot_intervals_q.is_empty();
    let landform = if is_protected_cell || !has_local_landforms {
        None
    } else {
        field.landform_at(wx, wz)
    };

    // Test each cell, including tiles straddling the domain boundary. A coarse
    // survey cannot replace a protected mill or a carved passage's actual roof.
    let mut graded = None;
    if let Some((bounds, survey)) = grading {
        let x = meters_to_q(wx).expect("finite tile x");
        let z = meters_to_q(wz).expect("finite tile z");
        if !is_protected_cell
            && !local_arches.iter().any(|a| a.contains_bounds_xz(wx, wz))
            && !local_sea_caves.iter().any(|c| c.contains_bounds_xz(wx, wz))
            && landform.is_none()
            && bounds.contains_point(super::site_contract::PointQ::new(x, z))
        {
            let col = survey
                .bearing_column(x, z, bedrock_q)
                .expect("validated site must provide in-bounds bearing columns");
            if !ctx.needs_3d_column_sampling(wx, wz, &macro_s) {
                return col;
            }
            graded = Some(col);
        }
    }

    // 3. Apply `Watershed` (`WP-050-E`) fluvial channel incision & riparian wetness
    //    (strictly disabled inside ProtectedVolumes!).
    let mut base_h = macro_s.elevation;
    let mut in_river_bed = false;
    if !is_protected_cell {
        if let Some(bt) = basin {
            if let Some((incision_m, basin_wet)) = sample_basin_bilinear(bt, wx, wz) {
                // Authored channels have already been incised by the atlas.
                let geo = crate::world_gen::atlas::influence(wx, wz);
                let incision_m = incision_m * (1.0 - geo.dry.max(geo.channel));
                let basin_wet = basin_wet * (1.0 - geo.dry as f32);
                in_river_bed = geo.channel > 0.75;
                if incision_m > 0.05 {
                    base_h = (base_h - incision_m).max(DEFAULT_BEDROCK_FLOOR_M + 2.0);
                    in_river_bed |= incision_m >= 0.75;
                }
                if basin_wet > macro_s.wetness {
                    macro_s.wetness = basin_wet.clamp(0.0, 1.0);
                }
            }
        }
    }

    // 4. Apply `Parcels` (`WP-050-F`) localized cut/fill grading & narrow retaining collars.
    //    Unlocked parcels NEVER modify ProtectedVolumes; NaturalCliffs are NEVER flattened.
    let mut parcel_override: Option<(Q, ReliefMaterialId, u32, u32)> = None;
    if let Some(psol) = local_parcel_sol {
        if !psol.parcels.is_empty() {
            let g = sample_parcel_grading(wx, wz, psol);
            match g.kind {
                GradingMaskKind::ParcelCutFill => {
                    if let Some(target_q) = g.target_elevation_q {
                        if !is_protected_cell || g.locked {
                            // Canal bed takes precedence over the enclosing L08 bounding box.
                            if canal_bed_y_m.is_none() {
                                let mut flags = SpanFlags::WALKABLE
                                    | SpanFlags::PARCEL_PAD
                                    | SpanFlags::LOAD_BEARING;
                                if g.locked || is_protected_cell {
                                    flags |= SpanFlags::PROTECTED | SpanFlags::EDIT_LOCKED;
                                }
                                let mat = if g.locked {
                                    ReliefMaterialId::ASHLAR
                                } else {
                                    ReliefMaterialId::PLINTH_MASONRY
                                };
                                parcel_override = Some((target_q, mat, g.owner_id, flags));
                            }
                        }
                    }
                }
                GradingMaskKind::RetainingWall => {
                    if !is_protected_cell
                        && macro_s.boundary_mode != BoundaryMode::NaturalCliff
                        && macro_s.cliff_mask < 0.50
                    {
                        if let Some(target_q) = g.target_elevation_q {
                            let w = f64::from(g.blend_weight).clamp(0.0, 1.0);
                            let blended = base_h * (1.0 - w) + q_to_meters(target_q) * w;
                            base_h = blended;
                            if w >= 0.45 && g.retaining_step_m >= 1.5 {
                                let q = quantize_step(
                                    meters_to_q(blended).unwrap_or(target_q),
                                    PARCEL_QUANT_STEP_Q,
                                )
                                .unwrap_or(target_q);
                                parcel_override = Some((
                                    q,
                                    ReliefMaterialId::RETAINING_MASONRY,
                                    OWNER_RETAINING_WALL,
                                    SpanFlags::WALKABLE
                                        | SpanFlags::RETAINING_WALL
                                        | SpanFlags::LOAD_BEARING,
                                ));
                            }
                        }
                    }
                }
                _ => {}
            }
        }
    }

    // 4.5. Apply C2 quintic road-shoulder transition on unprotected, non-cliff, non-parcel
    //      single-span hillside ground so roads merge cleanly into natural slopes without
    //      isolated single-cell drop-offs or abrupt ledges.
    if !is_protected_cell
        && canal_bed_y_m.is_none()
        && protected_support_y_m.is_none()
        && parcel_override.is_none()
        && macro_s.boundary_mode != BoundaryMode::NaturalCliff
        && macro_s.cliff_mask < 0.45
        && !local_streets.is_empty()
        && !point_near_arch_or_cave_local(wx, wz, local_arches, local_sea_caves)
    {
        base_h = blend_surface_street_shoulders_local(base_h, wx, wz, local_streets);
    }

    // 5. Build column spans:
    //    - Protected canal / frozen hydro anchor -> exact watertight protected span.
    //    - Localized parcel pad -> exact 0.125 m quantized parcel pad span.
    //    - Natural terrain & 3D landforms -> `carve_cliff_overhangs_and_arches`.
    let mut col = if let Some(bed_y) = canal_bed_y_m {
        let bed_q = quantize_step(
            meters_to_q(bed_y).unwrap_or(Q(61_000)),
            PARCEL_QUANT_STEP_Q,
        )
        .unwrap_or(Q(61_000));
        SolidSpan::new(
            bedrock_q,
            bed_q,
            ReliefMaterialId::WATER_CHANNEL_STONE,
            OWNER_PROTECTED_HYDRO,
            SpanFlags::WALKABLE
                | SpanFlags::PROTECTED
                | SpanFlags::WATER_CHANNEL
                | SpanFlags::EDIT_LOCKED
                | SpanFlags::LOAD_BEARING,
        )
        .and_then(ColumnSpans::single)
        .unwrap_or_default()
    } else if let Some((pad_q, mat, owner_id, flags)) = parcel_override {
        let hi_q = pad_q.max(Q(bedrock_q.0 + 500));
        SolidSpan::new(bedrock_q, hi_q, mat, owner_id, flags)
            .and_then(ColumnSpans::single)
            .unwrap_or_default()
    } else if let Some(sup_y) = protected_support_y_m {
        let sup_q = quantize_step(
            meters_to_q(sup_y).unwrap_or(Q(68_000)),
            PARCEL_QUANT_STEP_Q,
        )
        .unwrap_or(Q(68_000));
        SolidSpan::new(
            bedrock_q,
            sup_q,
            ReliefMaterialId::COBBLE,
            OWNER_PROTECTED_HYDRO,
            SpanFlags::WALKABLE
                | SpanFlags::PROTECTED
                | SpanFlags::EDIT_LOCKED
                | SpanFlags::LOAD_BEARING,
        )
        .and_then(ColumnSpans::single)
        .unwrap_or_default()
    } else {
        let mut c = carve_cliff_overhangs_and_arches(
            wx,
            wz,
            base_h,
            &macro_s,
            ctx,
            vertical_step_m,
            prot_intervals_q,
        );
        if let Some(form) = landform {
            c = apply_landform_to_column(c, form, base_h, bedrock_q);
        }
        if in_river_bed && c.len() == 1 {
            let s = c.spans()[0];
            if !SpanFlags::has(s.flags, SpanFlags::PROTECTED) {
                let river_mat = if macro_s.slope_6m >= 0.45 {
                    ReliefMaterialId::WET_ROCK
                } else {
                    ReliefMaterialId::ALLUVIAL_SILT
                };
                if let Ok(updated) =
                    SolidSpan::new(s.lo_q, s.hi_q, river_mat, s.owner_id, s.flags)
                {
                    if let Ok(nc) = ColumnSpans::single(updated) {
                        c = nc;
                    }
                }
            }
        }
        c
    };

    // Keep actual undercuts, not the conservative bounding box of a cliff.
    if let Some(survey) = graded {
        if col.len() == 1 {
            col = survey;
        }
        return col;
    }

    // 6. Stamp street decks, stepped stairways, and elevated ravine/canal bridges.
    if !local_streets.is_empty() {
        apply_street_layers_to_column_local(
            &mut col,
            wx,
            wz,
            bedrock_q,
            local_streets,
            is_protected_cell,
            canal_bed_y_m.is_some(),
            &macro_s,
        );
    }

    col
}

/// Use the installed engineered surface in the same pass as volumetric synthesis.
/// Apply live terrain edits once, after assembling both terrain sources.
#[allow(clippy::too_many_arguments)]
pub(crate) fn build_columns_with_site_context(
    tile_x: i32,
    tile_z: i32,
    cell_size_m: f64,
    cells_per_side: u32,
    lod: u8,
    field: &OrographyField,
    basin: Option<&BasinTile>,
    parcels: Option<&ParcelSolution>,
    streets: Option<&StreetGraph>,
    edits: &[TerrainEditOp],
    plan: &ReliefSitePlan,
    ctx: &DensityContext,
    revision: TerrainRevision,
    grading: Option<&GradingPlan>,
) -> ColumnTile {
    build_columns_with_site_context_with_macro(
        tile_x,
        tile_z,
        cell_size_m,
        cells_per_side,
        lod,
        field,
        basin,
        parcels,
        streets,
        edits,
        plan,
        ctx,
        revision,
        grading,
        true,
    )
    .0
}

/// Build a [`ColumnTile`] together with its cell-centered row-major [`MacroSample`] grid
/// (`lz * cells_per_side + lx`) so downstream meshing reuses the exact halo-shared macro grid
/// with zero duplicate orography evaluation.
#[allow(clippy::too_many_arguments)]
pub(crate) fn build_columns_with_site_context_with_macro(
    tile_x: i32,
    tile_z: i32,
    cell_size_m: f64,
    cells_per_side: u32,
    lod: u8,
    field: &OrographyField,
    basin: Option<&BasinTile>,
    parcels: Option<&ParcelSolution>,
    streets: Option<&StreetGraph>,
    edits: &[TerrainEditOp],
    plan: &ReliefSitePlan,
    ctx: &DensityContext,
    revision: TerrainRevision,
    grading: Option<&GradingPlan>,
    allow_parallel: bool,
) -> (ColumnTile, Vec<MacroSample>) {
    let Ok(mut tile) = ColumnTile::new(
        i64::from(tile_x),
        i64::from(tile_z),
        cells_per_side,
        cell_size_m as f32,
        lod,
        revision,
    ) else {
        return (
            ColumnTile {
                tile_x: i64::from(tile_x),
                tile_z: i64::from(tile_z),
                tile_cells: 0,
                cell_size_m: 1.0,
                lod,
                revision,
                columns: Default::default(),
            },
            Vec::new(),
        );
    };

    let n = cells_per_side as usize;
    let origin_cx = i64::from(tile_x) * i64::from(cells_per_side);
    let origin_cz = i64::from(tile_z) * i64::from(cells_per_side);
    let tile_min_x = (origin_cx as f64) * cell_size_m;
    let tile_min_z = (origin_cz as f64) * cell_size_m;
    let tile_max_x = ((origin_cx + i64::from(cells_per_side)) as f64) * cell_size_m;
    let tile_max_z = ((origin_cz + i64::from(cells_per_side)) as f64) * cell_size_m;
    let tile_bounds = [tile_min_x, tile_min_z, tile_max_x, tile_max_z];
    let half_cell = 0.5 * cell_size_m;
    let grading_handle = grading
        .filter(|g| {
            tile_max_x >= g.bounds.min_x_q.to_meters()
                && tile_min_x <= g.bounds.max_x_q.to_meters()
                && tile_max_z >= g.bounds.min_z_q.to_meters()
                && tile_min_z <= g.bounds.max_z_q.to_meters()
        })
        .map(|g| (g.bounds, site_grading::TileGrading::new(g, tile_bounds)));

    let vertical_step_m = match lod {
        0 | 1 | 2 => 0.25,
        _ => 0.50,
    };

    // Pre-filter parcel solution to parcels overlapping this tile (+ retaining collar margin).
    let local_parcel_sol: Option<ParcelSolution> = parcels.map(|sol| {
        let pad = PARCEL_RETAINING_COLLAR_M + cell_size_m + 1.0;
        let filtered: Vec<SolvedParcel> = sol
            .parcels
            .iter()
            .filter(|p| polygon_overlaps_bounds(&p.polygon_xz, tile_bounds, pad))
            .cloned()
            .collect();
        ParcelSolution {
            revision: sol.revision,
            parcels: filtered,
            rejected_parcel_ids: Vec::new(),
            total_cut_m3: 0.0,
            total_fill_m3: 0.0,
            frontage_coverage_01: sol.frontage_coverage_01,
        }
    });

    // Pre-filter street edges overlapping this tile with precomputed AABB & lowercase flags.
    let local_streets: Vec<LocalStreetEdge<'_>> = streets
        .map(|g| {
            g.edges
                .iter()
                .filter(|e| street_edge_overlaps_bounds(e, tile_bounds, cell_size_m + 3.0))
                .map(LocalStreetEdge::new)
                .collect()
        })
        .unwrap_or_default();

    // Pre-filter protected volumes overlapping this tile with precomputed kind classification.
    let local_protected: Vec<LocalProtected<'_>> = plan
        .protected_volumes
        .iter()
        .filter(|v| protected_volume_overlaps_bounds(v, tile_bounds, half_cell + 1.0))
        .map(|v| LocalProtected::new(v, half_cell))
        .collect();

    // Pre-filter arches, sea caves, and landforms overlapping this tile.
    let local_arches: Vec<&ArchFeatureSpec> = ctx
        .arches
        .iter()
        .filter(|a| {
            a.bounds_xz[2] + 2.0 >= tile_bounds[0]
                && a.bounds_xz[0] - 2.0 <= tile_bounds[2]
                && a.bounds_xz[3] + 2.0 >= tile_bounds[1]
                && a.bounds_xz[1] - 2.0 <= tile_bounds[3]
        })
        .collect();
    let local_sea_caves: Vec<&SeaCaveSpec> = ctx
        .sea_caves
        .iter()
        .filter(|c| {
            let b_hit = c.bounds_xz[2] >= tile_bounds[0]
                && c.bounds_xz[0] <= tile_bounds[2]
                && c.bounds_xz[3] >= tile_bounds[1]
                && c.bounds_xz[1] <= tile_bounds[3];
            let r = c.depth_m + c.width_m + 2.0;
            let c_hit = c.mouth_xyz[0] + r >= tile_bounds[0]
                && c.mouth_xyz[0] - r <= tile_bounds[2]
                && c.mouth_xyz[2] + r >= tile_bounds[1]
                && c.mouth_xyz[2] - r <= tile_bounds[3];
            b_hit || c_hit
        })
        .collect();
    let has_local_landforms = field
        .landforms()
        .is_some_and(|lf| lf.instances().iter().any(|f| f.intersects_xz(tile_bounds)));

    let bedrock_q = meters_to_q(DEFAULT_BEDROCK_FLOOR_M).unwrap_or(Q(-64_000));

    // Batch-evaluate halo-shared macro samples across all n*n cells once.
    let macro_grid = field.sample_macro_grid(
        tile_min_x,
        tile_min_z,
        cell_size_m,
        cells_per_side,
        allow_parallel,
    );

    let workers = if allow_parallel && cells_per_side >= 32 {
        bounded_scope_workers(n)
    } else {
        1
    };

    let mut flat_cols: Vec<ColumnSpans> = vec![ColumnSpans::default(); n * n];
    if workers <= 1 {
        let mut prot_buf: Vec<(Q, Q)> = Vec::new();
        for lz in 0..cells_per_side {
            let gz = origin_cz + i64::from(lz);
            let wz = (gz as f64 + 0.5) * cell_size_m;
            let row_base = (lz as usize) * n;
            for lx in 0..cells_per_side {
                let gx = origin_cx + i64::from(lx);
                let wx = (gx as f64 + 0.5) * cell_size_m;
                let idx = row_base + (lx as usize);
                flat_cols[idx] = compute_column_at_cell(
                    wx,
                    wz,
                    macro_grid[idx],
                    bedrock_q,
                    vertical_step_m,
                    field,
                    has_local_landforms,
                    basin,
                    local_parcel_sol.as_ref(),
                    &local_streets,
                    &local_protected,
                    &local_arches,
                    &local_sea_caves,
                    ctx,
                    grading_handle.as_ref(),
                    &mut prot_buf,
                );
            }
        }
    } else {
        let rows_per = n.div_ceil(workers);
        let parcel_ref = local_parcel_sol.as_ref();
        let streets_ref = local_streets.as_slice();
        let prot_ref = local_protected.as_slice();
        let arches_ref = local_arches.as_slice();
        let caves_ref = local_sea_caves.as_slice();
        let grading_ref = grading_handle.as_ref();
        let macro_ref = macro_grid.as_slice();
        std::thread::scope(|s| {
            for (bi, col_chunk) in flat_cols.chunks_mut(rows_per * n).enumerate() {
                let start_lz = bi * rows_per;
                s.spawn(move || {
                    let _pool_guard = WorkerPoolThreadGuard::enter();
                    let band_rows = col_chunk.len() / n;
                    let mut prot_buf: Vec<(Q, Q)> = Vec::new();
                    for dr in 0..band_rows {
                        let lz = start_lz + dr;
                        let gz = origin_cz + (lz as i64);
                        let wz = (gz as f64 + 0.5) * cell_size_m;
                        let row_base = lz * n;
                        let out_row = &mut col_chunk[dr * n..(dr + 1) * n];
                        for lx in 0..n {
                            let gx = origin_cx + (lx as i64);
                            let wx = (gx as f64 + 0.5) * cell_size_m;
                            out_row[lx] = compute_column_at_cell(
                                wx,
                                wz,
                                macro_ref[row_base + lx],
                                bedrock_q,
                                vertical_step_m,
                                field,
                                has_local_landforms,
                                basin,
                                parcel_ref,
                                streets_ref,
                                prot_ref,
                                arches_ref,
                                caves_ref,
                                ctx,
                                grading_ref,
                                &mut prot_buf,
                            );
                        }
                    }
                });
            }
        });
    }

    // Bulk-load `BTreeMap` in strictly sorted `(lx, lz)` key order (O(N), zero tree rotations).
    let mut columns = BTreeMap::new();
    for lx in 0..n {
        for lz in 0..n {
            let col = std::mem::take(&mut flat_cols[lz * n + lx]);
            if !col.is_empty() && col.validate().is_ok() {
                columns.insert((lx as u32, lz as u32), col);
            }
        }
    }
    tile.columns = columns;

    // 7. Apply volumetric `TerrainEditOp`s strictly respecting `ProtectedVolume` locks.
    if !edits.is_empty() {
        let _ = apply_terrain_edits_to_tile(&mut tile, edits, plan);
    }

    (tile, macro_grid)
}

/// Evaluate a single column `(lx, lz)` of chunk `(tile_x, tile_z, lod)` bit-exact identically to
/// [`build_columns_with_site_context`] without building the other `n*n - 1` columns of the tile.
#[allow(clippy::too_many_arguments)]
pub(crate) fn build_single_column_with_site_context(
    tile_x: i32,
    tile_z: i32,
    lx: u32,
    lz: u32,
    cell_size_m: f64,
    cells_per_side: u32,
    lod: u8,
    field: &OrographyField,
    basin: Option<&BasinTile>,
    parcels: Option<&ParcelSolution>,
    streets: Option<&StreetGraph>,
    edits: &[TerrainEditOp],
    plan: &ReliefSitePlan,
    ctx: &DensityContext,
    grading: Option<&GradingPlan>,
) -> ColumnSpans {
    if cells_per_side == 0 || lx >= cells_per_side || lz >= cells_per_side {
        return ColumnSpans::default();
    }
    let origin_cx = i64::from(tile_x) * i64::from(cells_per_side);
    let origin_cz = i64::from(tile_z) * i64::from(cells_per_side);
    let tile_min_x = (origin_cx as f64) * cell_size_m;
    let tile_min_z = (origin_cz as f64) * cell_size_m;
    let tile_max_x = ((origin_cx + i64::from(cells_per_side)) as f64) * cell_size_m;
    let tile_max_z = ((origin_cz + i64::from(cells_per_side)) as f64) * cell_size_m;
    let tile_bounds = [tile_min_x, tile_min_z, tile_max_x, tile_max_z];
    let half_cell = 0.5 * cell_size_m;
    let vertical_step_m = match lod {
        0 | 1 | 2 => 0.25,
        _ => 0.50,
    };
    let bedrock_q = meters_to_q(DEFAULT_BEDROCK_FLOOR_M).unwrap_or(Q(-64_000));

    let gx = origin_cx + i64::from(lx);
    let gz = origin_cz + i64::from(lz);
    let wx = (gx as f64 + 0.5) * cell_size_m;
    let wz = (gz as f64 + 0.5) * cell_size_m;

    let macro_s = field.sample_macro(wx, wz);

    // Check only protected volumes covering (wx, wz) directly.
    let local_protected: Vec<LocalProtected<'_>> = plan
        .protected_volumes
        .iter()
        .filter(|v| v.geometry.contains_xz(wx, wz, v.clearance_m.max(0.0) + half_cell))
        .map(|v| LocalProtected::new(v, half_cell))
        .collect();

    let local_arches: Vec<&ArchFeatureSpec> = ctx
        .arches
        .iter()
        .filter(|a| {
            wx >= a.bounds_xz[0] - 2.0
                && wx <= a.bounds_xz[2] + 2.0
                && wz >= a.bounds_xz[1] - 2.0
                && wz <= a.bounds_xz[3] + 2.0
        })
        .collect();
    let local_sea_caves: Vec<&SeaCaveSpec> = ctx
        .sea_caves
        .iter()
        .filter(|c| {
            let r = c.depth_m + c.width_m + 2.0;
            let dx = wx - c.mouth_xyz[0];
            let dz = wz - c.mouth_xyz[2];
            c.contains_bounds_xz(wx, wz) || dx * dx + dz * dz <= r * r
        })
        .collect();

    let has_local_landforms = field.landforms().is_some();
    let grading_handle = grading
        .filter(|g| {
            tile_max_x >= g.bounds.min_x_q.to_meters()
                && tile_min_x <= g.bounds.max_x_q.to_meters()
                && tile_max_z >= g.bounds.min_z_q.to_meters()
                && tile_min_z <= g.bounds.max_z_q.to_meters()
        })
        .map(|g| (g.bounds, site_grading::TileGrading::new(g, tile_bounds)));

    // Fast path: if inside an active grading site with no protection, arch/cave, landform,
    // or 3D overhang requirement, return the exact bearing column without filtering streets/parcels!
    let mut col = if let Some((bounds, survey)) = &grading_handle {
        let is_prot = local_protected.iter().any(|lp| lp.interval_q.is_some());
        let x_q = meters_to_q(wx).expect("finite tile x");
        let z_q = meters_to_q(wz).expect("finite tile z");
        if !is_prot
            && local_arches.is_empty()
            && local_sea_caves.is_empty()
            && (!has_local_landforms || field.landform_at(wx, wz).is_none())
            && bounds.contains_point(super::site_contract::PointQ::new(x_q, z_q))
            && !ctx.needs_3d_column_sampling(wx, wz, &macro_s)
        {
            survey
                .bearing_column(x_q, z_q, bedrock_q)
                .expect("validated site must provide in-bounds bearing columns")
        } else {
            let local_parcel_sol = parcels.map(|sol| {
                let pad = PARCEL_RETAINING_COLLAR_M + cell_size_m + 1.0;
                let filtered: Vec<SolvedParcel> = sol
                    .parcels
                    .iter()
                    .filter(|p| polygon_overlaps_bounds(&p.polygon_xz, tile_bounds, pad))
                    .cloned()
                    .collect();
                ParcelSolution {
                    revision: sol.revision,
                    parcels: filtered,
                    rejected_parcel_ids: Vec::new(),
                    total_cut_m3: 0.0,
                    total_fill_m3: 0.0,
                    frontage_coverage_01: sol.frontage_coverage_01,
                }
            });
            let local_streets: Vec<LocalStreetEdge<'_>> = streets
                .map(|g| {
                    g.edges
                        .iter()
                        .filter(|e| street_edge_overlaps_bounds(e, tile_bounds, cell_size_m + 3.0))
                        .map(LocalStreetEdge::new)
                        .collect()
                })
                .unwrap_or_default();
            let mut prot_buf = Vec::new();
            compute_column_at_cell(
                wx,
                wz,
                macro_s,
                bedrock_q,
                vertical_step_m,
                field,
                has_local_landforms,
                basin,
                local_parcel_sol.as_ref(),
                &local_streets,
                &local_protected,
                &local_arches,
                &local_sea_caves,
                ctx,
                grading_handle.as_ref(),
                &mut prot_buf,
            )
        }
    } else {
        let local_parcel_sol = parcels.map(|sol| {
            let pad = PARCEL_RETAINING_COLLAR_M + cell_size_m + 1.0;
            let filtered: Vec<SolvedParcel> = sol
                .parcels
                .iter()
                .filter(|p| polygon_overlaps_bounds(&p.polygon_xz, tile_bounds, pad))
                .cloned()
                .collect();
            ParcelSolution {
                revision: sol.revision,
                parcels: filtered,
                rejected_parcel_ids: Vec::new(),
                total_cut_m3: 0.0,
                total_fill_m3: 0.0,
                frontage_coverage_01: sol.frontage_coverage_01,
            }
        });
        let local_streets: Vec<LocalStreetEdge<'_>> = streets
            .map(|g| {
                g.edges
                    .iter()
                    .filter(|e| street_edge_overlaps_bounds(e, tile_bounds, cell_size_m + 3.0))
                    .map(LocalStreetEdge::new)
                    .collect()
            })
            .unwrap_or_default();
        let mut prot_buf = Vec::new();
        compute_column_at_cell(
            wx,
            wz,
            macro_s,
            bedrock_q,
            vertical_step_m,
            field,
            has_local_landforms,
            basin,
            local_parcel_sol.as_ref(),
            &local_streets,
            &local_protected,
            &local_arches,
            &local_sea_caves,
            ctx,
            None,
            &mut prot_buf,
        )
    };

    if col.validate().is_err() {
        col = ColumnSpans::default();
    }

    if !edits.is_empty() {
        let cs = cell_size_m;
        for edit in edits {
            let eb = edit.shape.bounds_xz();
            if eb[2] < tile_bounds[0]
                || eb[0] > tile_bounds[2]
                || eb[3] < tile_bounds[1]
                || eb[1] > tile_bounds[3]
            {
                continue;
            }
            let lx0 = (((eb[0] - tile_bounds[0]) / cs).floor() as i64)
                .clamp(0, i64::from(cells_per_side) - 1) as u32;
            let lx1 = (((eb[2] - tile_bounds[0]) / cs).ceil() as i64)
                .clamp(0, i64::from(cells_per_side) - 1) as u32;
            let lz0 = (((eb[1] - tile_bounds[1]) / cs).floor() as i64)
                .clamp(0, i64::from(cells_per_side) - 1) as u32;
            let lz1 = (((eb[3] - tile_bounds[1]) / cs).ceil() as i64)
                .clamp(0, i64::from(cells_per_side) - 1) as u32;
            if lx < lx0 || lx > lx1 || lz < lz0 || lz > lz1 {
                continue;
            }
            let _ = apply_terrain_edit_to_column(&mut col, wx, wz, half_cell, edit, plan);
        }
    }

    col
}

/// Cut the continuous dissolution tube into the same column spans used for collider and
/// support queries, keeping existing protection, bearing thickness and clearance rules.
fn apply_landform_to_column(
    mut column: ColumnSpans,
    form: LandformSample<'_>,
    surface_m: f64,
    bedrock_q: Q,
) -> ColumnSpans {
    let mut edges = None;
    if let Some(cavity) = form.cavity.filter(|&cavity| !is_landform_skylight(cavity)) {
        let cave_bottom = (surface_m - cavity.floor_depth_m).max(bedrock_q.to_meters() + 1.0);
        let cave_top = surface_m - cavity.ceiling_depth_m;
        if let (Ok(lo), Ok(hi)) = (meters_to_q(cave_bottom), meters_to_q(cave_top)) {
            let natural = column.spans().iter().any(|span| {
                span.owner_id == OWNER_NATURAL_TERRAIN
                    && !SpanFlags::has(span.flags, SpanFlags::PROTECTED)
                    && lo > span.lo_q
                    && hi.0 + MIN_ARCH_ROOF_THICKNESS_Q.0 <= span.hi_q.0
            });
            if natural && hi.0 - lo.0 >= MIN_ARCH_CLEARANCE_Q.0
                && column.carve_unprotected(lo, hi).is_ok()
            {
                edges = Some((lo, hi));
            }
        }
    }

    if edges.is_none() && form.surface_weight < 0.5 {
        return column;
    }
    let material = landform_geology(form.material).1;
    let mut spans = column.into_spans();
    if form.surface_weight >= 0.5 {
        if let Some(span) = spans.last_mut().filter(|span| span.owner_id == OWNER_NATURAL_TERRAIN) {
            span.material = material;
        }
    }
    if let Some((lo, hi)) = edges {
        for span in &mut spans {
            if span.hi_q == lo {
                span.flags = (span.flags | SpanFlags::CAVE_FLOOR) & !SpanFlags::OVERHANG_ROOF;
                span.material = ReliefMaterialId::LIMESTONE;
            } else if span.lo_q == hi {
                span.flags = (span.flags | SpanFlags::OVERHANG_ROOF) & !SpanFlags::CAVE_FLOOR;
            }
        }
    }
    ColumnSpans::from_sorted_normalized(spans).expect("landform changes attributes of valid spans")
}

/// Materialize a solved v0.7.0 [`GradingPlan`] into an authoritative multi-span [`ColumnTile`]
/// at `(tile_x, tile_z)` and `(cell_size_m, cells_per_side, lod)` using `SurfaceLayer::Bearing`
/// so caves, natural rock arches, bridges, protected Hydro-Mill volumes, and C2 quintic
/// road/parcel transitions flow directly into meshing and physics collision.
pub fn build_columns_from_grading_plan(
    tile_x: i32,
    tile_z: i32,
    cell_size_m: f64,
    cells_per_side: u32,
    lod: u8,
    plan: &GradingPlan,
    revision: TerrainRevision,
) -> Result<ColumnTile, SiteError> {
    let mut tile = ColumnTile::new(
        i64::from(tile_x),
        i64::from(tile_z),
        cells_per_side,
        cell_size_m as f32,
        lod,
        revision,
    )?;

    let origin_cx = i64::from(tile_x) * i64::from(cells_per_side);
    let origin_cz = i64::from(tile_z) * i64::from(cells_per_side);

    for lz in 0..cells_per_side {
        let gz = origin_cz + i64::from(lz);
        let wz_q = meters_to_q((gz as f64 + 0.5) * cell_size_m)?;
        for lx in 0..cells_per_side {
            let gx = origin_cx + i64::from(lx);
            let wx_q = meters_to_q((gx as f64 + 0.5) * cell_size_m)?;
            let col = plan.column_spans_at_xz_q(wx_q, wz_q, SurfaceLayer::Bearing)?;
            tile.set_column(lx, lz, col)?;
        }
    }

    tile.validate()?;
    Ok(tile)
}

/// Convert all edges in a solved v0.5/v0.6 [`StreetGraph`] into canonical v0.7.0 [`RoadSection`]s.
pub fn extract_road_sections_from_street_graph(
    streets: &StreetGraph,
) -> Result<Vec<RoadSection>, SiteError> {
    let mut sections = Vec::with_capacity(streets.edges.len());
    for edge in &streets.edges {
        if edge.waypoints_q.len() < 2 {
            continue;
        }
        sections.push(RoadSection::from_street_edge(edge)?);
    }
    sections.sort_by(|a, b| a.id.cmp(&b.id));
    Ok(sections)
}

fn point_near_arch_or_cave_local(
    wx: f64,
    wz: f64,
    arches: &[&ArchFeatureSpec],
    sea_caves: &[&SeaCaveSpec],
) -> bool {
    for &arch in arches {
        let b = arch.bounds_xz;
        if wx >= b[0] - 2.0 && wx <= b[2] + 2.0 && wz >= b[1] - 2.0 && wz <= b[3] + 2.0 {
            return true;
        }
    }
    for &cave in sea_caves {
        let dx = wx - cave.mouth_xyz[0];
        let dz = wz - cave.mouth_xyz[2];
        let r = cave.depth_m + cave.width_m + 2.0;
        if dx * dx + dz * dz <= r * r {
            return true;
        }
    }
    false
}

/// Smoothly blend unprotected hillside elevation toward nearby surface street shoulders using
/// C2 quintic partition-of-unity weighting (`S(t) = 6t^5 - 15t^4 + 10t^3`).
fn blend_surface_street_shoulders_local(
    base_h: f64,
    wx: f64,
    wz: f64,
    edges: &[LocalStreetEdge<'_>],
) -> f64 {
    let mut prod_one_minus = 1.0_f64;
    let mut psi_sum = 0.0_f64;
    let mut weighted_y = 0.0_f64;

    for le in edges {
        if le.is_elevated {
            continue;
        }
        let max_r = le.half_w + le.shoulder_w;
        if wx < le.bounds_xz[0] - max_r
            || wx > le.bounds_xz[2] + max_r
            || wz < le.bounds_xz[1] - max_r
            || wz > le.bounds_xz[3] + max_r
        {
            continue;
        }
        let Some((dist, y_street_m)) = sample_street_edge_at_xz(le.edge, wx, wz) else {
            continue;
        };
        if dist <= le.half_w || dist >= max_r {
            continue;
        }
        // Only apply smooth embankment/cut shoulder when slope stays within geologic limits
        // (steeper transitions are handled by explicit retaining walls / rock cuts).
        let dh = (y_street_m - base_h).abs();
        if dh > 2.6
            || QUINTIC_MAX_DERIVATIVE * dh / le.shoulder_w > f64::from(DEFAULT_MAX_GEOLOGIC_SLOPE)
        {
            continue;
        }
        let t = ((dist - le.half_w) / le.shoulder_w).clamp(0.0, 1.0);
        let w = (1.0 - quintic_smoothstep(t)).clamp(0.0, 1.0);
        if w <= 1e-9 || w >= 1.0 - 1e-9 {
            continue;
        }
        let omw = 1.0 - w;
        let psi = w / omw;
        prod_one_minus *= omw;
        psi_sum += psi;
        weighted_y += psi * y_street_m;
    }

    if psi_sum <= 1e-18 {
        return base_h;
    }
    let alpha = (1.0 - prod_one_minus).clamp(0.0, 1.0);
    let target_y = weighted_y / psi_sum;
    base_h * (1.0 - alpha) + target_y * alpha
}

enum CellEditOutcome {
    Untouched,
    Applied { clamped: bool },
    RejectedProtected { clamped: bool },
}

fn apply_terrain_edit_to_column(
    col: &mut ColumnSpans,
    wx: f64,
    wz: f64,
    half_cell: f64,
    edit: &TerrainEditOp,
    plan: &ReliefSitePlan,
) -> CellEditOutcome {
    let Some((raw_lo_m, raw_hi_m)) = edit.shape.vertical_interval_at_xz(wx, wz) else {
        return CellEditOutcome::Untouched;
    };
    let (Ok(raw_lo_q), Ok(raw_hi_q)) = (
        meters_to_q(raw_lo_m).and_then(|q| quantize_step(q, PARCEL_QUANT_STEP_Q)),
        meters_to_q(raw_hi_m).and_then(|q| quantize_step(q, PARCEL_QUANT_STEP_Q)),
    ) else {
        return CellEditOutcome::Untouched;
    };
    if raw_lo_q >= raw_hi_q {
        return CellEditOutcome::Untouched;
    }

    // Subtract every overlapping `ProtectedVolume` interval (expanded by clearance + half_cell).
    let mut allowed = vec![(raw_lo_q, raw_hi_q)];
    let mut touched_protected = false;
    for vol in &plan.protected_volumes {
        let pad = vol.clearance_m.max(0.0);
        if !vol.geometry.contains_xz(wx, wz, pad + half_cell) {
            continue;
        }
        let (Ok(p_lo), Ok(p_hi)) = (meters_to_q(vol.min_y - pad), meters_to_q(vol.max_y + pad))
        else {
            continue;
        };
        if p_lo >= p_hi {
            continue;
        }
        let mut next = Vec::with_capacity(allowed.len() + 1);
        for seg in allowed {
            let diff = interval_difference(seg, (p_lo, p_hi));
            if diff.len() != 1 || diff[0] != seg {
                touched_protected = true;
            }
            next.extend(diff);
        }
        allowed = next;
        if allowed.is_empty() {
            break;
        }
    }

    if allowed.is_empty() {
        return CellEditOutcome::RejectedProtected { clamped: false };
    }

    let before = col.clone();
    let mut cell_blocked_by_span_flag = false;
    for (lo_q, hi_q) in allowed {
        if lo_q >= hi_q {
            continue;
        }
        let mut unlocked_segs = vec![(lo_q, hi_q)];
        for existing in col.spans() {
            if existing.is_protected() || SpanFlags::has(existing.flags, SpanFlags::EDIT_LOCKED) {
                let mut next = Vec::with_capacity(unlocked_segs.len() + 1);
                for seg in unlocked_segs {
                    let diff = interval_difference(seg, (existing.lo_q, existing.hi_q));
                    if diff.len() != 1 || diff[0] != seg {
                        cell_blocked_by_span_flag = true;
                    }
                    next.extend(diff);
                }
                unlocked_segs = next;
                if unlocked_segs.is_empty() {
                    break;
                }
            }
        }

        for (u_lo, u_hi) in unlocked_segs {
            if u_lo >= u_hi {
                continue;
            }
            match edit.kind {
                TerrainEditKind::Carve => {
                    let _ = col.carve_unprotected(u_lo, u_hi);
                }
                TerrainEditKind::Fill => {
                    let flags = (edit.flags | SpanFlags::WALKABLE)
                        & !(SpanFlags::PROTECTED | SpanFlags::EDIT_LOCKED);
                    if let Ok(span) =
                        SolidSpan::new(u_lo, u_hi, edit.material, edit.owner_id, flags)
                    {
                        let _ = col.insert_respecting_protected(span);
                    }
                }
                TerrainEditKind::Paint => {
                    paint_column_unprotected(col, u_lo, u_hi, edit.material);
                }
            }
        }
    }

    if *col != before {
        CellEditOutcome::Applied {
            clamped: touched_protected,
        }
    } else if cell_blocked_by_span_flag {
        CellEditOutcome::RejectedProtected {
            clamped: touched_protected,
        }
    } else if touched_protected {
        CellEditOutcome::Applied { clamped: true }
    } else {
        CellEditOutcome::Untouched
    }
}

/// Apply volumetric `edits` (`Carve` / `Fill` / `Paint`) to `tile` while strictly rejecting
/// or clamping any edit interval overlapping a [`ProtectedVolume`] or `SpanFlags::PROTECTED` span.
pub fn apply_terrain_edits_to_tile(
    tile: &mut ColumnTile,
    edits: &[TerrainEditOp],
    plan: &ReliefSitePlan,
) -> TerrainEditReport {
    let mut report = TerrainEditReport::default();
    if edits.is_empty() || tile.tile_cells == 0 {
        return report;
    }

    let cs = f64::from(tile.cell_size_m);
    let half_cell = 0.5 * cs;
    let origin_cx = tile.tile_x * i64::from(tile.tile_cells);
    let origin_cz = tile.tile_z * i64::from(tile.tile_cells);
    let tile_bounds = [
        (origin_cx as f64) * cs,
        (origin_cz as f64) * cs,
        ((origin_cx + i64::from(tile.tile_cells)) as f64) * cs,
        ((origin_cz + i64::from(tile.tile_cells)) as f64) * cs,
    ];

    for edit in edits {
        let eb = edit.shape.bounds_xz();
        if eb[2] < tile_bounds[0]
            || eb[0] > tile_bounds[2]
            || eb[3] < tile_bounds[1]
            || eb[1] > tile_bounds[3]
        {
            continue;
        }

        let lx0 = (((eb[0] - tile_bounds[0]) / cs).floor() as i64)
            .clamp(0, i64::from(tile.tile_cells) - 1) as u32;
        let lx1 = (((eb[2] - tile_bounds[0]) / cs).ceil() as i64)
            .clamp(0, i64::from(tile.tile_cells) - 1) as u32;
        let lz0 = (((eb[1] - tile_bounds[1]) / cs).floor() as i64)
            .clamp(0, i64::from(tile.tile_cells) - 1) as u32;
        let lz1 = (((eb[3] - tile_bounds[1]) / cs).ceil() as i64)
            .clamp(0, i64::from(tile.tile_cells) - 1) as u32;

        for lz in lz0..=lz1 {
            let wz = ((origin_cz + i64::from(lz)) as f64 + 0.5) * cs;
            for lx in lx0..=lx1 {
                let wx = ((origin_cx + i64::from(lx)) as f64 + 0.5) * cs;
                let mut col = tile.get_column(lx, lz).cloned().unwrap_or_default();
                let before_len_eq = col.clone();
                match apply_terrain_edit_to_column(&mut col, wx, wz, half_cell, edit, plan) {
                    CellEditOutcome::Untouched => {}
                    CellEditOutcome::Applied { clamped } => {
                        if clamped {
                            report.clamped_cells += 1;
                        }
                        if col != before_len_eq {
                            let _ = tile.set_column(lx, lz, col);
                            report.applied_cells += 1;
                        }
                    }
                    CellEditOutcome::RejectedProtected { clamped } => {
                        if clamped {
                            report.clamped_cells += 1;
                        }
                        report.rejected_protected_cells += 1;
                    }
                }
            }
        }
    }

    report
}

fn paint_column_unprotected(
    col: &mut ColumnSpans,
    lo_q: Q,
    hi_q: Q,
    material: ReliefMaterialId,
) {
    let mut next = Vec::with_capacity(col.len() + 2);
    for &s in col.spans() {
        if s.is_protected()
            || SpanFlags::has(s.flags, SpanFlags::EDIT_LOCKED)
            || s.hi_q <= lo_q
            || s.lo_q >= hi_q
        {
            next.push(s);
            continue;
        }
        if s.lo_q < lo_q {
            next.push(SolidSpan { hi_q: lo_q, ..s });
        }
        let mid_lo = s.lo_q.max(lo_q);
        let mid_hi = s.hi_q.min(hi_q);
        if mid_lo < mid_hi {
            next.push(SolidSpan {
                lo_q: mid_lo,
                hi_q: mid_hi,
                material,
                ..s
            });
        }
        if s.hi_q > hi_q {
            next.push(SolidSpan { lo_q: hi_q, ..s });
        }
    }
    if let Ok(updated) = ColumnSpans::from_sorted_normalized(next) {
        *col = updated;
    }
}

// ---------------------------------------------------------------------------
// Street Decks, Bridges & Watershed Helpers
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn apply_street_layers_to_column_local(
    col: &mut ColumnSpans,
    wx: f64,
    wz: f64,
    bedrock_q: Q,
    edges: &[LocalStreetEdge<'_>],
    is_protected_cell: bool,
    is_canal_cell: bool,
    macro_s: &MacroSample,
) {
    // First apply surface (layer 0) streets, then elevated (layer > 0) bridge decks so bridges
    // cleanly overlay lower streets/canals without ever fusing vertically!
    for pass_elevated in [false, true] {
        for le in edges {
            if le.is_elevated != pass_elevated {
                continue;
            }
            let half_w = le.half_w;
            if wx < le.bounds_xz[0] - half_w
                || wx > le.bounds_xz[2] + half_w
                || wz < le.bounds_xz[1] - half_w
                || wz > le.bounds_xz[3] + half_w
            {
                continue;
            }
            let edge = le.edge;
            let Some((dist, y_street_m)) = sample_street_edge_at_xz(edge, wx, wz) else {
                continue;
            };
            if dist > half_w {
                continue;
            }

            let step_q = if edge.kind == StreetKind::StairStreet {
                STAIR_RISER_Q
            } else {
                PARCEL_QUANT_STEP_Q
            };
            let deck_top_q = quantize_step(
                meters_to_q(y_street_m).unwrap_or(Q::ZERO),
                step_q,
            )
            .unwrap_or(Q::ZERO);

            let lower_top_q = col.spans().last().map(|s| s.hi_q).unwrap_or(bedrock_q);
            let gap_above_ground_m = q_to_meters(Q(deck_top_q.0.saturating_sub(lower_top_q.0)));

            // Elevated bridge/overpass deck OR road crossing a deep ravine (`>= 2.75 m` above ground):
            if le.is_elevated || gap_above_ground_m >= 2.75 {
                // If an existing multi-span arch/vault roof already sits within 0.75 m of `deck_top_q`,
                // preserve the full rock/masonry arch roof thickness and just tag it `STREET_DECK`.
                if col.len() >= 2 {
                    let top_span = col.spans()[col.len() - 1];
                    if top_span.hi_q.abs_diff(deck_top_q) <= 1_500 {
                        let mut spans = col.spans().to_vec();
                        if let Some(last) = spans.last_mut() {
                            last.flags |= SpanFlags::STREET_DECK | SpanFlags::WALKABLE;
                        }
                        if let Ok(updated) = ColumnSpans::from_sorted_normalized(spans) {
                            *col = updated;
                        }
                        continue;
                    }
                }

                // Only emit a separate floating bridge deck if vertical clearance underneath is >= 2.0 m.
                let is_timber = le.is_timber;
                let deck_thick_q = if is_timber {
                    Q(1_500) // 0.75 m timber bridge deck (leaves >= 2.75 m over 30.5 m canal!)
                } else {
                    BRIDGE_DECK_THICKNESS_Q // 1.25 m vaulted stone bridge deck
                };
                let deck_lo_q = Q(deck_top_q.0.saturating_sub(deck_thick_q.0));
                if deck_lo_q.0 >= lower_top_q.0 + 4_000 {
                    let mat = if is_timber {
                        ReliefMaterialId::TIMBER
                    } else {
                        ReliefMaterialId::BRIDGE_MASONRY
                    };
                    let mut flags = SpanFlags::WALKABLE
                        | SpanFlags::BRIDGE_DECK
                        | SpanFlags::STREET_DECK
                        | SpanFlags::LOAD_BEARING;
                    if is_protected_cell || is_canal_cell {
                        flags |= SpanFlags::PROTECTED | SpanFlags::EDIT_LOCKED;
                    }
                    if let Ok(deck_span) =
                        SolidSpan::new(deck_lo_q, deck_top_q, mat, edge.owner_id, flags)
                    {
                        let _ = col.insert_overwrite(deck_span);
                    }
                }
                continue;
            }

            // Surface (layer 0) street grading on open non-protected ground:
            // Preserve existing multi-span arch/vault ceilings & protected hydro zones!
            if is_protected_cell || is_canal_cell {
                continue;
            }
            if col.len() >= 2 {
                // Walking inside an arch/vault tunnel: tag the lower floor as `STREET_DECK`
                // without disturbing the overhead arch roof span!
                let mut spans = col.spans().to_vec();
                if spans[0].hi_q.abs_diff(deck_top_q) <= 3_000 {
                    spans[0].flags |= SpanFlags::STREET_DECK | SpanFlags::WALKABLE;
                    if edge.kind == StreetKind::StairStreet {
                        spans[0].flags |= SpanFlags::STAIR_STEP;
                    }
                    if let Ok(updated) = ColumnSpans::from_sorted_normalized(spans) {
                        *col = updated;
                    }
                }
                continue;
            }

            // Do not flatten steep natural rock cliffs outside the road's own elevation band.
            if macro_s.boundary_mode == BoundaryMode::NaturalCliff
                && (y_street_m - q_to_meters(lower_top_q)).abs() > 3.5
            {
                continue;
            }

            let existing = col.spans().first().copied();
            if existing.map(|s| s.is_protected() || SpanFlags::has(s.flags, SpanFlags::PARCEL_PAD)).unwrap_or(false) {
                continue;
            }
            let hi_q = deck_top_q.max(Q(bedrock_q.0 + 500));
            let mut flags = SpanFlags::WALKABLE | SpanFlags::STREET_DECK | SpanFlags::LOAD_BEARING;
            if edge.kind == StreetKind::StairStreet {
                flags |= SpanFlags::STAIR_STEP;
            }
            let mat = if edge.kind == StreetKind::StairStreet {
                ReliefMaterialId::ASHLAR
            } else {
                ReliefMaterialId::COBBLE
            };
            if let Ok(road_span) = SolidSpan::new(bedrock_q, hi_q, mat, edge.owner_id, flags) {
                if let Ok(updated) = ColumnSpans::single(road_span) {
                    *col = updated;
                }
            }
        }
    }
}

fn sample_street_edge_at_xz(edge: &StreetEdge, x: f64, z: f64) -> Option<(f64, f64)> {
    if edge.waypoints_q.len() < 2 {
        return None;
    }
    let mut best_d2 = f64::INFINITY;
    let mut best_y = 0.0;
    for w in edge.waypoints_q.windows(2) {
        let ax = w[0][0].to_meters();
        let ay = w[0][1].to_meters();
        let az = w[0][2].to_meters();
        let bx = w[1][0].to_meters();
        let by = w[1][1].to_meters();
        let bz = w[1][2].to_meters();
        let vx = bx - ax;
        let vz = bz - az;
        let len_sq = vx * vx + vz * vz;
        let t = if len_sq <= 1e-12 {
            0.0
        } else {
            (((x - ax) * vx + (z - az) * vz) / len_sq).clamp(0.0, 1.0)
        };
        let cx = ax + t * vx;
        let cz = az + t * vz;
        let d2 = (x - cx).powi(2) + (z - cz).powi(2);
        if d2 < best_d2 {
            best_d2 = d2;
            best_y = ay + t * (by - ay);
        }
    }
    if best_d2.is_finite() {
        Some((best_d2.sqrt(), best_y))
    } else {
        None
    }
}

/// Bilinearly sample `(channel_depth_m, wetness)` from `basin` at world `(wx, wz)`.
fn sample_basin_bilinear(basin: &BasinTile, wx: f64, wz: f64) -> Option<(f64, f32)> {
    if basin.width == 0 || basin.height == 0 || basin.cell_size_m <= 0.0 {
        return None;
    }
    let cs = f64::from(basin.cell_size_m);
    let ox = (basin.tile_x * i64::from(basin.width)) as f64;
    let oz = (basin.tile_z * i64::from(basin.height)) as f64;
    let gx = wx / cs - ox - 0.5;
    let gz = wz / cs - oz - 0.5;
    let w_max = f64::from(basin.width) - 1.0;
    let h_max = f64::from(basin.height) - 1.0;
    if gx < -0.5 || gz < -0.5 || gx > w_max + 0.5 || gz > h_max + 0.5 {
        return None;
    }
    let cx = gx.clamp(0.0, w_max);
    let cz = gz.clamp(0.0, h_max);
    let x0 = cx.floor() as u32;
    let z0 = cz.floor() as u32;
    let x1 = (x0 + 1).min(basin.width - 1);
    let z1 = (z0 + 1).min(basin.height - 1);
    let tx = cx - f64::from(x0);
    let tz = cz - f64::from(z0);

    let c00 = basin.cell_at(x0, z0)?;
    let c10 = basin.cell_at(x1, z0)?;
    let c01 = basin.cell_at(x0, z1)?;
    let c11 = basin.cell_at(x1, z1)?;

    let bilerp = |v00: f32, v10: f32, v01: f32, v11: f32| -> f64 {
        let a = f64::from(v00) + (f64::from(v10) - f64::from(v00)) * tx;
        let b = f64::from(v01) + (f64::from(v11) - f64::from(v01)) * tx;
        a + (b - a) * tz
    };

    let depth = bilerp(
        c00.channel_depth_m,
        c10.channel_depth_m,
        c01.channel_depth_m,
        c11.channel_depth_m,
    );
    let wet = bilerp(c00.wetness, c10.wetness, c01.wetness, c11.wetness) as f32;
    Some((depth.max(0.0), wet.clamp(0.0, 1.0)))
}

// ---------------------------------------------------------------------------
// Spatial Culling Helpers
// ---------------------------------------------------------------------------

fn polygon_overlaps_bounds(poly: &[[f64; 2]], bounds: [f64; 4], pad: f64) -> bool {
    if poly.is_empty() {
        return false;
    }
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
    max_x + pad >= bounds[0]
        && min_x - pad <= bounds[2]
        && max_z + pad >= bounds[1]
        && min_z - pad <= bounds[3]
}

fn street_edge_overlaps_bounds(edge: &StreetEdge, bounds: [f64; 4], pad: f64) -> bool {
    if edge.waypoints_q.is_empty() {
        return false;
    }
    let hw = edge.width_q.to_meters() * 0.5 + pad;
    let mut min_x = f64::INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for wp in &edge.waypoints_q {
        let x = wp[0].to_meters();
        let z = wp[2].to_meters();
        min_x = min_x.min(x);
        min_z = min_z.min(z);
        max_x = max_x.max(x);
        max_z = max_z.max(z);
    }
    max_x + hw >= bounds[0]
        && min_x - hw <= bounds[2]
        && max_z + hw >= bounds[1]
        && min_z - hw <= bounds[3]
}

fn protected_volume_overlaps_bounds(vol: &ProtectedVolume, bounds: [f64; 4], extra: f64) -> bool {
    let pad = vol.clearance_m.max(0.0) + extra;
    let cx = 0.5 * (bounds[0] + bounds[2]);
    let cz = 0.5 * (bounds[1] + bounds[3]);
    let diag_half =
        0.5 * ((bounds[2] - bounds[0]).powi(2) + (bounds[3] - bounds[1]).powi(2)).sqrt();
    vol.geometry.contains_xz(cx, cz, pad + diag_half)
}

// ---------------------------------------------------------------------------
// Authoritative `godot/data/capital_relief_v05.json` Loader
// ---------------------------------------------------------------------------

/// Parse a v0.5.0 relief site plan JSON string, supporting BOTH:
/// 1. Direct canonical Rust [`ReliefSitePlan`] JSON (`types.rs`), AND
/// 2. Authored Godot pilot sidecar JSON (`godot/data/capital_relief_v05.json`, WP-050-B schema),
///    preserving all `protectedVolumes`, `ridgeSplines`, `watershedOutlets`, `cliffEdges`
///    (including every passageway such as `arch_south_bluff_sea_gate`), `roadGraph`, `parcels`,
///    `buildingBindings`, `viewCorridors`, and `habitatZones` with full validation.
pub fn parse_relief_site_plan_v05(json: &str) -> Result<ReliefSitePlan, ReliefError> {
    let root: Value = serde_json::from_str(json).map_err(|e| ReliefError::JsonError {
        reason: e.to_string(),
    })?;

    // Only use the fast canonical ReliefSitePlan deserialization shortcut when the document does
    // NOT carry sidecar-only nested structures (such as `cliffEdges[].passageways` or
    // `habitatZones[].treeDensityPerHa` / object-form `speciesPool`) that must be unpacked by
    // the full sidecar parser below without silent drops.
    if !uses_v05_sidecar_extensions(&root) {
        if let Ok(direct) = ReliefSitePlan::from_json_str(json) {
            return Ok(direct);
        }
    }

    let schema_version = root
        .get("schemaVersion")
        .and_then(Value::as_u64)
        .unwrap_or(u64::from(V05_SITE_PLAN_VERSION)) as u32;
    let generator_version = root
        .get("generatorVersion")
        .and_then(Value::as_u64)
        .unwrap_or(u64::from(V05_GENERATOR_VERSION)) as u32;
    let coordinate_space = root
        .get("coordinateSpace")
        .and_then(Value::as_str)
        .unwrap_or("godot_world_m")
        .to_string();
    let base_plan = root
        .get("basePlan")
        .and_then(Value::as_str)
        .unwrap_or("res://data/capital_site_plan.json")
        .to_string();
    let region_id = root
        .get("regionId")
        .and_then(Value::as_str)
        .unwrap_or("hydromill_mountain_pilot")
        .to_string();
    let bounds_xz = parse_f64_array4(root.get("boundsXZ")).ok_or_else(|| {
        ReliefError::InvalidSitePlan {
            reason: "missing or invalid boundsXZ".to_string(),
        }
    })?;

    // 1. legacyTerraceCuts
    let mut legacy_terrace_cuts = Vec::new();
    if let Some(arr) = root.get("legacyTerraceCuts").and_then(Value::as_array) {
        for item in arr {
            let terrace_id = str_field(item, "terraceId")?;
            let replacement_owner = str_field(item, "replacementOwner")?;
            let polygon_xz = parse_vec2_array(item.get("polygonXZ"))?;
            legacy_terrace_cuts.push(LegacyTerraceCut {
                terrace_id,
                polygon_xz,
                replacement_owner,
                remove_collision: item
                    .get("removeCollision")
                    .and_then(Value::as_bool)
                    .unwrap_or(true),
                remove_scatter: item
                    .get("removeScatter")
                    .and_then(Value::as_bool)
                    .unwrap_or(true),
            });
        }
    }

    // 2. protectedVolumes
    let mut protected_volumes = Vec::new();
    if let Some(arr) = root.get("protectedVolumes").and_then(Value::as_array) {
        for item in arr {
            let id = str_field(item, "id")?;
            let kind = str_field(item, "kind")?;
            let min_y = f64_field(item, "minY")?;
            let max_y = f64_field(item, "maxY")?;
            let clearance_m = item
                .get("clearanceM")
                .and_then(Value::as_f64)
                .unwrap_or(0.5);
            let locked = item.get("locked").and_then(Value::as_bool).unwrap_or(true);
            let geom_val = item.get("geometry").ok_or_else(|| ReliefError::InvalidSitePlan {
                reason: format!("protectedVolume '{id}' missing geometry"),
            })?;
            let geometry = parse_protected_geometry_v05(&id, geom_val)?;
            protected_volumes.push(ProtectedVolume {
                id,
                kind,
                geometry,
                min_y,
                max_y,
                clearance_m,
                locked,
            });
        }
    }

    // 3. ridgeSplines
    let mut ridge_splines = Vec::new();
    if let Some(arr) = root.get("ridgeSplines").and_then(Value::as_array) {
        for item in arr {
            let id = str_field(item, "id")?;
            let points_xyz = parse_vec3_array(item.get("pointsXYZ"))?;
            let flank = parse_f64_array2(item.get("flankWidthsM")).ok_or_else(|| {
                ReliefError::InvalidSitePlan {
                    reason: format!("ridgeSpline '{id}' invalid flankWidthsM"),
                }
            })?;
            let amplitude_m = f64_field(item, "amplitudeM")?;
            let lith_str = item
                .get("lithology")
                .and_then(Value::as_str)
                .unwrap_or("limestone");
            let lithology = map_lithology_key(lith_str);
            let wavelength_m = item.get("wavelengthM").and_then(Value::as_f64);
            let fault_step_m = item.get("faultStepM").and_then(Value::as_f64);
            ridge_splines.push(RidgeSpline {
                id,
                points_xyz,
                flank_widths_m: flank,
                amplitude_m,
                lithology,
                wavelength_m,
                fault_step_m,
            });
        }
    }

    // 4. watershedOutlets
    let mut watershed_outlets = Vec::new();
    if let Some(arr) = root.get("watershedOutlets").and_then(Value::as_array) {
        for item in arr {
            let id = str_field(item, "id")?;
            let (position_xyz, headwater_xyz) = if let Some(cl) = item.get("centerlineXYZ") {
                let pts = parse_vec3_array(Some(cl))?;
                if pts.is_empty() {
                    return Err(ReliefError::InvalidSitePlan {
                        reason: format!("watershedOutlet '{id}' empty centerlineXYZ"),
                    });
                }
                let last = pts[pts.len() - 1];
                let first = pts[0];
                (last, Some(first))
            } else {
                let pos = parse_f64_array3(item.get("positionXYZ").or_else(|| item.get("posXYZ")))
                    .ok_or_else(|| ReliefError::InvalidSitePlan {
                        reason: format!("watershedOutlet '{id}' missing positionXYZ/centerlineXYZ"),
                    })?;
                let hw = parse_f64_array3(item.get("headwaterXYZ"));
                (pos, hw)
            };
            let target_elevation_m = item
                .get("downstreamTargetElevationM")
                .or_else(|| item.get("targetElevationM"))
                .and_then(Value::as_f64);
            let channel_width_m = item
                .get("channelWidthM")
                .and_then(Value::as_f64)
                .unwrap_or(6.0);
            let max_incision_m = item
                .get("maxIncisionM")
                .and_then(Value::as_f64)
                .unwrap_or(18.0);
            let is_artificial_hydro = item
                .get("isArtificialHydro")
                .and_then(Value::as_bool)
                .unwrap_or_else(|| {
                    item.get("kind")
                        .and_then(Value::as_str)
                        .map(|k| k.to_ascii_lowercase().contains("artificial"))
                        .unwrap_or(false)
                });
            watershed_outlets.push(WatershedOutlet {
                id,
                position_xyz,
                headwater_xyz,
                target_elevation_m,
                channel_width_m,
                max_incision_m,
                is_artificial_hydro,
            });
        }
    }

    // 5. cliffEdges (preserving passageways losslessly via `top_profile.preset`!)
    let mut cliff_edges = Vec::new();
    if let Some(arr) = root.get("cliffEdges").and_then(Value::as_array) {
        for item in arr {
            let id = str_field(item, "id")?;
            let polyline_xz = parse_vec2_array(item.get("polylineXZ"))?;
            let mode_str = item
                .get("mode")
                .and_then(Value::as_str)
                .unwrap_or("natural_cliff");
            let mode = match mode_str.to_ascii_lowercase().as_str() {
                "retaining_wall" => BoundaryMode::RetainingWall,
                "walkable_bank" => BoundaryMode::WalkableBank,
                _ => BoundaryMode::NaturalCliff,
            };
            let material = item
                .get("material")
                .and_then(Value::as_str)
                .unwrap_or("limestone")
                .to_string();
            let slope_avg = parse_f64_array2(item.get("slopeRangeDeg"))
                .map(|r| 0.5 * (r[0] + r[1]))
                .unwrap_or(match mode {
                    BoundaryMode::NaturalCliff => 74.0,
                    BoundaryMode::RetainingWall => 86.0,
                    BoundaryMode::WalkableBank => 18.0,
                });
            let apron_w = item
                .get("apronWidthM")
                .and_then(Value::as_f64)
                .unwrap_or(6.0);
            let min_drop = item
                .get("minVerticalDropM")
                .and_then(Value::as_f64)
                .unwrap_or(12.0);

            let top_val = item.get("topProfile");
            let toe_val = item.get("toeProfile");
            let top_elev = extract_profile_elevation(top_val);
            let toe_elev = extract_profile_elevation(toe_val);

            // Parse optional `passageways` array into lossless `PassagewayRecord`s.
            let mut records = Vec::new();
            if let Some(pass_arr) = item.get("passageways").and_then(Value::as_array) {
                for p in pass_arr {
                    let pid = str_field(p, "id")?;
                    let pkind = p
                        .get("kind")
                        .and_then(Value::as_str)
                        .unwrap_or("natural_rock_arch")
                        .to_string();
                    let cl = parse_vec3_array(p.get("centerlineXYZ"))?;
                    let cw = p
                        .get("clearWidthM")
                        .and_then(Value::as_f64)
                        .unwrap_or(5.0);
                    let ch = p
                        .get("clearHeightM")
                        .and_then(Value::as_f64)
                        .unwrap_or(4.0);
                    let roof_t = p
                        .get("minRoofThicknessM")
                        .and_then(Value::as_f64)
                        .unwrap_or(2.5);
                    let floor_y = p
                        .get("walkableFloorYM")
                        .and_then(Value::as_f64)
                        .unwrap_or_else(|| cl.first().map(|c| c[1]).unwrap_or(15.0));
                    let deck_y = p
                        .get("upperDeckYM")
                        .and_then(Value::as_f64)
                        .unwrap_or(floor_y + ch + roof_t);
                    records.push(PassagewayRecord {
                        id: pid,
                        kind: pkind,
                        centerline_xyz: cl,
                        clear_width_m: cw,
                        clear_height_m: ch,
                        min_roof_thickness_m: roof_t,
                        walkable_floor_y_m: floor_y,
                        upper_deck_y_m: deck_y,
                        material: Some(material.clone()),
                    });
                }
            }

            let top_preset = encode_passageways_preset(&records).or_else(|| {
                top_val
                    .and_then(|v| v.get("preset"))
                    .and_then(Value::as_str)
                    .map(ToOwned::to_owned)
            });

            let overhang_depth_m = if mode == BoundaryMode::NaturalCliff && records.is_empty() && min_drop >= 10.0 {
                (2.4 + (min_drop - 10.0) * 0.10).clamp(2.2, 4.5)
            } else {
                0.0
            };

            cliff_edges.push(CliffEdgeSpec {
                id,
                polyline_xz,
                mode,
                top_profile: CliffProfileSpec {
                    elevation_m: top_elev,
                    influence_width_m: apron_w,
                    slope_deg: slope_avg,
                    overhang_depth_m,
                    strata_strength: if mode == BoundaryMode::NaturalCliff {
                        0.85
                    } else {
                        0.20
                    },
                    preset: top_preset,
                },
                toe_profile: CliffProfileSpec {
                    elevation_m: toe_elev,
                    influence_width_m: toe_val
                        .and_then(|v| v.get("apronWidthM"))
                        .and_then(Value::as_f64)
                        .unwrap_or(apron_w),
                    slope_deg: 36.0,
                    overhang_depth_m: 0.0,
                    strata_strength: 0.40,
                    preset: None,
                },
                material: normalize_cliff_material_key(&material),
            });
        }
    }

    // 6. roadGraph
    let mut road_nodes = Vec::new();
    let mut road_edges = Vec::new();
    if let Some(rg) = root.get("roadGraph") {
        if let Some(nodes_arr) = rg.get("nodes").and_then(Value::as_array) {
            for item in nodes_arr {
                let id = str_field(item, "id")?;
                let pos = parse_f64_array3(item.get("positionXYZ").or_else(|| item.get("posXYZ")))
                    .ok_or_else(|| ReliefError::InvalidSitePlan {
                        reason: format!("roadGraph node '{id}' missing posXYZ"),
                    })?;
                let layer = item.get("layer").and_then(Value::as_i64).unwrap_or(0) as i8;
                let tier = item
                    .get("tier")
                    .and_then(Value::as_u64)
                    .map(|v| v as u8)
                    .unwrap_or_else(|| infer_tier_from_y(pos[1]));
                road_nodes.push(RoadGraphNodeSpec {
                    id,
                    position_xyz: pos,
                    tier,
                    layer,
                    locked: item.get("locked").and_then(Value::as_bool).unwrap_or(true),
                });
            }
        }
        if let Some(edges_arr) = rg.get("edges").and_then(Value::as_array) {
            for item in edges_arr {
                let id = str_field(item, "id")?;
                let from = str_field(item, "from")?;
                let to = str_field(item, "to")?;
                let kind_str = item
                    .get("kind")
                    .and_then(Value::as_str)
                    .unwrap_or("cobble_street");
                let kind = map_street_kind_v05(kind_str);
                let width_m = item.get("widthM").and_then(Value::as_f64).unwrap_or(6.0);
                let max_grade = item
                    .get("maxGrade")
                    .and_then(Value::as_f64)
                    .unwrap_or(0.15);
                let modes: Vec<String> = item
                    .get("modes")
                    .and_then(Value::as_array)
                    .map(|arr| {
                        arr.iter()
                            .filter_map(Value::as_str)
                            .map(ToOwned::to_owned)
                            .collect()
                    })
                    .unwrap_or_else(|| vec!["pedestrian".to_string()]);
                let control_points = item
                    .get("controlPoints")
                    .map(|v| parse_vec3_array(Some(v)))
                    .transpose()?
                    .unwrap_or_default();
                let layer = item.get("layer").and_then(Value::as_i64).unwrap_or(0) as i8;
                road_edges.push(RoadGraphEdgeSpec {
                    id,
                    from,
                    to,
                    kind,
                    width_m,
                    max_grade,
                    modes,
                    control_points,
                    layer,
                });
            }
        }
    }

    // 7. parcels
    let mut parcels = Vec::new();
    if let Some(arr) = root.get("parcels").and_then(Value::as_array) {
        for item in arr {
            let id = str_field(item, "id")?;
            let polygon_xz = parse_vec2_array(item.get("polygonXZ"))?;
            let tier = match item.get("tier") {
                Some(Value::Number(n)) => n.as_u64().unwrap_or(2) as u8,
                Some(Value::String(s)) => s
                    .chars()
                    .find(|c| c.is_ascii_digit())
                    .and_then(|c| c.to_digit(10))
                    .unwrap_or(2) as u8,
                _ => 2,
            };
            let height_range_m = parse_f64_array2(item.get("heightRangeM")).ok_or_else(|| {
                ReliefError::InvalidSitePlan {
                    reason: format!("parcel '{id}' missing heightRangeM"),
                }
            })?;
            let frontage_edge = match item.get("frontageEdge") {
                Some(Value::Number(n)) => {
                    (n.as_u64().unwrap_or(0) as u32).min((polygon_xz.len().saturating_sub(1)) as u32)
                }
                _ => 2_u32.min((polygon_xz.len().saturating_sub(1)) as u32),
            };
            let locked = item.get("locked").and_then(Value::as_bool).unwrap_or(false);
            let locked_elevation_m = item
                .get("lockedElevationM")
                .and_then(Value::as_f64)
                .or_else(|| {
                    if locked {
                        item.get("targetElevationYM")
                            .and_then(Value::as_f64)
                            .or(Some(0.5 * (height_range_m[0] + height_range_m[1])))
                    } else {
                        None
                    }
                });
            let foundation_rule = parse_foundation_rule_v05(item.get("foundationRule"));
            let min_side_gap_m = item
                .get("sideGapM")
                .or_else(|| item.get("minSideGapM"))
                .and_then(Value::as_f64)
                .unwrap_or(1.5);
            let setback_m = item.get("setbackM").and_then(Value::as_f64).unwrap_or(0.75);
            let block_id = item
                .get("blockId")
                .and_then(Value::as_str)
                .map(ToOwned::to_owned);
            parcels.push(ParcelSpec {
                id,
                polygon_xz,
                tier,
                height_range_m,
                frontage_edge,
                foundation_rule,
                locked_elevation_m,
                setback_m,
                min_side_gap_m,
                block_id,
            });
        }
    }

    // 8. buildingBindings
    let mut building_bindings = Vec::new();
    if let Some(arr) = root.get("buildingBindings").and_then(Value::as_array) {
        for item in arr {
            let placement_id = str_field(item, "placementId")?;
            let entry_id = str_field(item, "entryId")?;
            let parcel_id = str_field(item, "parcelId")?;
            let entrance_socket = item
                .get("entranceSocket")
                .and_then(Value::as_str)
                .unwrap_or("front_door")
                .to_string();
            let rotation_deg = item
                .get("rotationDeg")
                .and_then(Value::as_f64)
                .unwrap_or(0.0);
            let locked = item.get("locked").and_then(Value::as_bool).unwrap_or(false);
            let footprint_xz_m = parse_f64_array2(item.get("footprintXZM")).or_else(|| {
                parse_f64_array3(item.get("footprintSizeM")).map(|s| [s[0], s[2]])
            });
            building_bindings.push(BuildingBindingSpec {
                placement_id,
                entry_id,
                parcel_id,
                entrance_socket,
                rotation_deg,
                locked,
                footprint_xz_m,
            });
        }
    }

    // 9. viewCorridors
    let mut view_corridors = Vec::new();
    if let Some(arr) = root.get("viewCorridors").and_then(Value::as_array) {
        for item in arr {
            let id = str_field(item, "id")?;
            let camera = match item.get("camera") {
                Some(Value::Array(_)) => parse_f64_array3(item.get("camera")),
                Some(Value::Object(map)) => {
                    parse_f64_array3(map.get("posXYZ").or_else(|| map.get("positionXYZ")))
                }
                _ => None,
            }
            .ok_or_else(|| ReliefError::InvalidSitePlan {
                reason: format!("viewCorridor '{id}' invalid camera"),
            })?;
            let target_id = str_field(item, "targetId")?;
            let target_peak_xyz = parse_f64_array3(item.get("targetPeakXYZ"));
            let half_angle_deg = item
                .get("halfAngleDeg")
                .and_then(Value::as_f64)
                .unwrap_or(12.0);
            let clearance_m = item
                .get("clearanceM")
                .and_then(Value::as_f64)
                .unwrap_or(2.0);
            view_corridors.push(ViewCorridorSpec {
                id,
                camera,
                target_id,
                target_peak_xyz,
                half_angle_deg,
                clearance_m,
            });
        }
    }

    // 10. habitatZones (losslessly preserving speciesPool, understoryPool, groundcoverPool,
    //     boulderPool, dominantSpecies, dominantRatio/dominantShare01, flowerCapPct, seasonId,
    //     layerDensities, exclusions, and canopy height ceilings — zero silent drops!)
    let mut habitat_zones = Vec::new();
    if let Some(arr) = root.get("habitatZones").and_then(Value::as_array) {
        for item in arr {
            let id = str_field(item, "id")?;
            let polygon_xz = parse_vec2_array(item.get("polygonXZ"))?;
            let biome = item
                .get("biome")
                .and_then(Value::as_str)
                .unwrap_or("mixed_hillside_forest")
                .to_string();
            let canopy_target_01 = item
                .get("canopyCoverageTarget")
                .or_else(|| item.get("canopyTarget01"))
                .and_then(Value::as_f64)
                .unwrap_or(0.65) as f32;
            let density_scale = item
                .get("densityScale")
                .and_then(Value::as_f64)
                .unwrap_or(1.0) as f32;
            let exclude_trees = item
                .get("excludeTrees")
                .and_then(Value::as_bool)
                .unwrap_or(false);

            let mut species_pool: Vec<String> = Vec::new();
            let mut understory_pool: Vec<String> = Vec::new();
            let mut groundcover_pool: Vec<String> = Vec::new();
            let mut boulder_pool: Vec<String> = Vec::new();
            let mut dominant_species: Option<String> = None;

            if let Some(sp) = item.get("speciesPool") {
                if let Some(obj) = sp.as_object() {
                    extend_unique_strings(
                        &mut species_pool,
                        parse_string_array_opt(
                            obj.get("canopyTrees")
                                .or_else(|| obj.get("canopy"))
                                .or_else(|| obj.get("trees")),
                        ),
                    );
                    extend_unique_strings(
                        &mut understory_pool,
                        parse_string_array_opt(
                            obj.get("shrubs")
                                .or_else(|| obj.get("understory"))
                                .or_else(|| obj.get("understoryPool")),
                        ),
                    );
                    extend_unique_strings(
                        &mut groundcover_pool,
                        parse_string_array_opt(
                            obj.get("groundcover")
                                .or_else(|| obj.get("grass"))
                                .or_else(|| obj.get("ferns")),
                        ),
                    );
                    extend_unique_strings(
                        &mut boulder_pool,
                        parse_string_array_opt(
                            obj.get("boulders")
                                .or_else(|| obj.get("rocks"))
                                .or_else(|| obj.get("boulderPool")),
                        ),
                    );
                    if let Some(dom) = obj.get("dominantSpecies").and_then(Value::as_str) {
                        dominant_species = Some(dom.to_string());
                    }
                } else {
                    extend_unique_strings(&mut species_pool, parse_string_array_opt(Some(sp)));
                }
            }

            extend_unique_strings(
                &mut understory_pool,
                parse_string_array_opt(
                    item.get("understoryPool").or_else(|| item.get("shrubPool")),
                ),
            );
            extend_unique_strings(
                &mut groundcover_pool,
                parse_string_array_opt(
                    item.get("groundcoverPool").or_else(|| item.get("grassPool")),
                ),
            );
            extend_unique_strings(
                &mut boulder_pool,
                parse_string_array_opt(item.get("boulderPool").or_else(|| item.get("rockPool"))),
            );

            if let Some(dom) = item.get("dominantSpecies").and_then(Value::as_str) {
                dominant_species = Some(dom.to_string());
            }

            let dominant_share_01 = item
                .get("dominantShare01")
                .or_else(|| item.get("dominantRatio"))
                .and_then(Value::as_f64)
                .map(|v| v as f32)
                .unwrap_or(0.75);

            let flower_cap_pct = item
                .get("flowerCapPct")
                .and_then(Value::as_f64)
                .map(|v| v as f32)
                .unwrap_or(3.0);

            let season_id = item
                .get("seasonId")
                .or_else(|| item.get("season"))
                .and_then(Value::as_str)
                .map(ToOwned::to_owned);

            let ld_obj = item.get("layerDensities");
            let layer_densities = HabitatLayerDensities {
                tree_density_per_ha: read_opt_f32(item, ld_obj, "treeDensityPerHa"),
                sapling_density_per_ha: read_opt_f32(item, ld_obj, "saplingDensityPerHa"),
                shrub_density_per_m2: read_opt_f32(item, ld_obj, "shrubDensityPerM2"),
                grass_density_per_m2: read_opt_f32(item, ld_obj, "grassDensityPerM2"),
                boulder_density_per_ha: read_opt_f32(item, ld_obj, "boulderDensityPerHa"),
                wildflower_density_per_m2: read_opt_f32(item, ld_obj, "wildflowerDensityPerM2"),
            };

            let exclude_protected_volume_ids =
                parse_string_array_opt(item.get("excludeProtectedVolumeIds"));
            let exclude_corridor_ids = parse_string_array_opt(item.get("excludeCorridorIds"));
            let max_canopy_elevation_y_m = item
                .get("maxCanopyElevationYM")
                .and_then(Value::as_f64);

            habitat_zones.push(HabitatZoneSpec {
                id,
                polygon_xz,
                biome,
                canopy_target_01,
                density_scale,
                exclude_trees,
                species_pool,
                understory_pool,
                groundcover_pool,
                boulder_pool,
                dominant_species,
                dominant_share_01,
                flower_cap_pct,
                season_id,
                layer_densities,
                exclude_protected_volume_ids,
                exclude_corridor_ids,
                max_canopy_elevation_y_m,
            });
        }
    }

    let plan = ReliefSitePlan {
        schema_version,
        generator_version,
        coordinate_space,
        base_plan,
        region_id,
        bounds_xz,
        legacy_terrace_cuts,
        protected_volumes,
        ridge_splines,
        watershed_outlets,
        cliff_edges,
        road_graph: RoadGraphPlan {
            nodes: road_nodes,
            edges: road_edges,
        },
        parcels,
        building_bindings,
        view_corridors,
        habitat_zones,
    };
    plan.validate()?;
    Ok(plan)
}

fn parse_protected_geometry_v05(
    id: &str,
    val: &Value,
) -> Result<ProtectedGeometry, ReliefError> {
    let shape = val
        .get("shape")
        .or_else(|| val.get("type"))
        .and_then(Value::as_str)
        .unwrap_or("");
    match shape.to_ascii_lowercase().as_str() {
        "aabb_xz" | "aabb" | "box" => {
            if let Some(b) = parse_f64_array4(val.get("boundsXZ")) {
                return Ok(ProtectedGeometry::aabb(b[0], b[1], b[2], b[3]));
            }
            let min_xz = parse_f64_array2(val.get("minXZ")).ok_or_else(|| {
                ReliefError::InvalidPolygon {
                    id: id.to_string(),
                    reason: "aabb_xz missing minXZ".to_string(),
                }
            })?;
            let max_xz = parse_f64_array2(val.get("maxXZ")).ok_or_else(|| {
                ReliefError::InvalidPolygon {
                    id: id.to_string(),
                    reason: "aabb_xz missing maxXZ".to_string(),
                }
            })?;
            Ok(ProtectedGeometry::aabb(
                min_xz[0], min_xz[1], max_xz[0], max_xz[1],
            ))
        }
        "cylinder_xz" | "cylinder" => {
            let center = parse_f64_array2(val.get("centerXZ")).ok_or_else(|| {
                ReliefError::InvalidPolygon {
                    id: id.to_string(),
                    reason: "cylinder_xz missing centerXZ".to_string(),
                }
            })?;
            let radius = val
                .get("radiusM")
                .and_then(Value::as_f64)
                .ok_or_else(|| ReliefError::InvalidPolygon {
                    id: id.to_string(),
                    reason: "cylinder_xz missing radiusM".to_string(),
                })?;
            Ok(ProtectedGeometry::cylinder(center[0], center[1], radius))
        }
        "polygon_xz" | "polygon" => {
            let poly = parse_vec2_array(val.get("polygonXZ"))?;
            Ok(ProtectedGeometry::polygon(poly))
        }
        "corridor_xz" => {
            let pts = parse_vec2_array(val.get("polylineXZ"))?;
            let hw = val
                .get("halfWidthM")
                .and_then(Value::as_f64)
                .unwrap_or(2.0)
                .max(0.25);
            if pts.len() == 2 {
                return Ok(ProtectedGeometry::capsule(pts[0], pts[1], hw));
            }
            let ribbon = build_corridor_ribbon_polygon(&pts, hw);
            if ribbon.len() >= 3
                && polygon_signed_area_xz(&ribbon).abs() > 1e-4
                && !polygon_is_self_intersecting(&ribbon)
            {
                Ok(ProtectedGeometry::polygon(ribbon))
            } else {
                // Safe convex AABB fallback if an authored corridor folds tightly on itself.
                let mut min_x = f64::INFINITY;
                let mut min_z = f64::INFINITY;
                let mut max_x = f64::NEG_INFINITY;
                let mut max_z = f64::NEG_INFINITY;
                for p in &pts {
                    min_x = min_x.min(p[0] - hw);
                    min_z = min_z.min(p[1] - hw);
                    max_x = max_x.max(p[0] + hw);
                    max_z = max_z.max(p[1] + hw);
                }
                Ok(ProtectedGeometry::aabb(min_x, min_z, max_x, max_z))
            }
        }
        "capsule" => {
            let a = parse_f64_array2(val.get("fromXZ")).ok_or_else(|| {
                ReliefError::InvalidPolygon {
                    id: id.to_string(),
                    reason: "capsule missing fromXZ".to_string(),
                }
            })?;
            let b = parse_f64_array2(val.get("toXZ")).ok_or_else(|| {
                ReliefError::InvalidPolygon {
                    id: id.to_string(),
                    reason: "capsule missing toXZ".to_string(),
                }
            })?;
            let r = val.get("radiusM").and_then(Value::as_f64).unwrap_or(2.0);
            Ok(ProtectedGeometry::capsule(a, b, r))
        }
        other => Err(ReliefError::InvalidPolygon {
            id: id.to_string(),
            reason: format!("unsupported protectedGeometry shape '{other}'"),
        }),
    }
}

fn build_corridor_ribbon_polygon(pts: &[[f64; 2]], half_width: f64) -> Vec<[f64; 2]> {
    let n = pts.len();
    if n < 2 {
        return Vec::new();
    }
    let mut left_side = Vec::with_capacity(n);
    let mut right_side = Vec::with_capacity(n);

    for i in 0..n {
        let (nx, nz) = if i == 0 {
            seg_left_normal(pts[0], pts[1])
        } else if i + 1 == n {
            seg_left_normal(pts[n - 2], pts[n - 1])
        } else {
            let (n1x, n1z) = seg_left_normal(pts[i - 1], pts[i]);
            let (n2x, n2z) = seg_left_normal(pts[i], pts[i + 1]);
            let bx = n1x + n2x;
            let bz = n1z + n2z;
            let blen = (bx * bx + bz * bz).sqrt();
            if blen > 1e-6 {
                let ux = bx / blen;
                let uz = bz / blen;
                let cos_half = (ux * n1x + uz * n1z).max(0.55);
                let scale = (1.0 / cos_half).min(1.6);
                (ux * scale, uz * scale)
            } else {
                (n1x, n1z)
            }
        };
        left_side.push([pts[i][0] + nx * half_width, pts[i][1] + nz * half_width]);
        right_side.push([pts[i][0] - nx * half_width, pts[i][1] - nz * half_width]);
    }

    let mut poly = Vec::with_capacity(n * 2);
    poly.extend(left_side);
    for p in right_side.into_iter().rev() {
        poly.push(p);
    }
    poly
}

#[inline]
fn seg_left_normal(a: [f64; 2], b: [f64; 2]) -> (f64, f64) {
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    let len = (dx * dx + dz * dz).sqrt().max(1e-9);
    (-dz / len, dx / len)
}

fn extract_profile_elevation(val: Option<&Value>) -> Option<f64> {
    let v = val?;
    if let Some(num) = v.as_f64() {
        return Some(num);
    }
    if let Some(e) = v.get("elevationM").and_then(Value::as_f64) {
        return Some(e);
    }
    if let Some(arr) = v.get("elevationsM").and_then(Value::as_array) {
        let nums: Vec<f64> = arr.iter().filter_map(Value::as_f64).collect();
        if !nums.is_empty() {
            return Some(nums.iter().sum::<f64>() / (nums.len() as f64));
        }
    }
    None
}

fn map_lithology_key(raw: &str) -> LithologyId {
    let lower = raw.trim().to_ascii_lowercase();
    if lower.contains("basalt") {
        LithologyId::Basalt
    } else if lower.contains("granite") || lower.contains("gneiss") {
        LithologyId::Granite
    } else if lower.contains("shale") {
        LithologyId::Shale
    } else if lower.contains("sandstone") {
        LithologyId::Sandstone
    } else if lower.contains("scree") || lower.contains("talus") {
        LithologyId::Scree
    } else if lower.contains("alluv") || lower.contains("silt") {
        LithologyId::Alluvium
    } else if lower.contains("coastal") || lower.contains("chalk") {
        LithologyId::CoastalCliff
    } else {
        LithologyId::Limestone
    }
}

fn normalize_cliff_material_key(raw: &str) -> String {
    let lower = raw.trim().to_ascii_lowercase();
    if lower.contains("basalt") {
        "columnar_basalt".to_string()
    } else if lower.contains("limestone") || lower.contains("chalk") {
        "coastal_limestone".to_string()
    } else if lower.contains("blind_arcade") || lower.contains("retaining") {
        "retaining_masonry".to_string()
    } else if lower.contains("turf") || lower.contains("grass") {
        "grass_meadow".to_string()
    } else {
        raw.to_string()
    }
}

fn map_street_kind_v05(raw: &str) -> StreetKind {
    match raw.trim().to_ascii_lowercase().as_str() {
        "main_spine" | "main_axis" => StreetKind::MainAxis,
        "steep_street" => StreetKind::SteepStreet,
        "pedestrian_stair" | "switchback_stair" | "stair_street" => StreetKind::StairStreet,
        "bridge" | "switchback_bridge" => StreetKind::SwitchbackBridge,
        _ => StreetKind::NormalStreet,
    }
}

fn infer_tier_from_y(y: f64) -> u8 {
    if y < 8.0 {
        0
    } else if y < 28.0 {
        1
    } else if y < 65.0 {
        2
    } else if y < 120.0 {
        3
    } else if y < 146.0 {
        4
    } else {
        5
    }
}

fn parse_foundation_rule_v05(val: Option<&Value>) -> FoundationRuleSpec {
    let mut rule = FoundationRuleSpec::default();
    let Some(v) = val else {
        return rule;
    };
    if let Some(m) = v.get("maxDepthM").and_then(Value::as_f64) {
        rule.max_depth_m = m.clamp(0.5, 25.0);
    }
    if let Some(g) = v.get("maxGapMm").and_then(Value::as_f64) {
        rule.max_ground_gap_mm = (g.round() as u16).clamp(1, 25);
    }
    if let Some(mode) = v.get("mode").and_then(Value::as_str) {
        rule.preset = Some(mode.to_string());
        let l = mode.to_ascii_lowercase();
        if l.contains("cliff") || l.contains("bridge") || l.contains("vault") {
            rule.explicit_cliff_design = true;
            rule.allow_vaulted_piers = true;
        }
    }
    rule
}

fn str_field(obj: &Value, key: &str) -> Result<String, ReliefError> {
    obj.get(key)
        .and_then(Value::as_str)
        .map(ToOwned::to_owned)
        .ok_or_else(|| ReliefError::InvalidSitePlan {
            reason: format!("missing string field '{key}'"),
        })
}

fn f64_field(obj: &Value, key: &str) -> Result<f64, ReliefError> {
    obj.get(key)
        .and_then(Value::as_f64)
        .ok_or_else(|| ReliefError::InvalidSitePlan {
            reason: format!("missing numeric field '{key}'"),
        })
}

fn parse_f64_array2(val: Option<&Value>) -> Option<[f64; 2]> {
    let arr = val?.as_array()?;
    if arr.len() < 2 {
        return None;
    }
    Some([arr[0].as_f64()?, arr[1].as_f64()?])
}

fn parse_f64_array3(val: Option<&Value>) -> Option<[f64; 3]> {
    let arr = val?.as_array()?;
    if arr.len() < 3 {
        return None;
    }
    Some([arr[0].as_f64()?, arr[1].as_f64()?, arr[2].as_f64()?])
}

fn parse_f64_array4(val: Option<&Value>) -> Option<[f64; 4]> {
    let arr = val?.as_array()?;
    if arr.len() < 4 {
        return None;
    }
    Some([
        arr[0].as_f64()?,
        arr[1].as_f64()?,
        arr[2].as_f64()?,
        arr[3].as_f64()?,
    ])
}

fn parse_vec2_array(val: Option<&Value>) -> Result<Vec<[f64; 2]>, ReliefError> {
    let arr = val
        .and_then(Value::as_array)
        .ok_or_else(|| ReliefError::InvalidSitePlan {
            reason: "expected array of [x, z] points".to_string(),
        })?;
    let mut out = Vec::with_capacity(arr.len());
    for p in arr {
        let pt = parse_f64_array2(Some(p)).ok_or_else(|| ReliefError::InvalidSitePlan {
            reason: "invalid [x, z] point".to_string(),
        })?;
        out.push(pt);
    }
    Ok(out)
}

fn parse_vec3_array(val: Option<&Value>) -> Result<Vec<[f64; 3]>, ReliefError> {
    let arr = val
        .and_then(Value::as_array)
        .ok_or_else(|| ReliefError::InvalidSitePlan {
            reason: "expected array of [x, y, z] points".to_string(),
        })?;
    let mut out = Vec::with_capacity(arr.len());
    for p in arr {
        let pt = parse_f64_array3(Some(p)).ok_or_else(|| ReliefError::InvalidSitePlan {
            reason: "invalid [x, y, z] point".to_string(),
        })?;
        out.push(pt);
    }
    Ok(out)
}

fn uses_v05_sidecar_extensions(root: &Value) -> bool {
    if let Some(cliffs) = root.get("cliffEdges").and_then(Value::as_array) {
        for c in cliffs {
            if c.get("passageways").is_some()
                || c.get("topProfile")
                    .and_then(|p| p.get("elevationsM"))
                    .is_some()
            {
                return true;
            }
        }
    }
    if let Some(zones) = root.get("habitatZones").and_then(Value::as_array) {
        for z in zones {
            if z.get("speciesPool").map(Value::is_object).unwrap_or(false)
                || z.get("treeDensityPerHa").is_some()
                || z.get("saplingDensityPerHa").is_some()
                || z.get("shrubDensityPerM2").is_some()
                || z.get("grassDensityPerM2").is_some()
                || z.get("boulderDensityPerHa").is_some()
                || z.get("wildflowerDensityPerM2").is_some()
                || z.get("shrubPool").is_some()
                || z.get("grassPool").is_some()
                || z.get("rockPool").is_some()
                || z.get("season").is_some()
            {
                return true;
            }
        }
    }
    false
}

fn parse_string_array_opt(val: Option<&Value>) -> Vec<String> {
    let Some(arr) = val.and_then(Value::as_array) else {
        return Vec::new();
    };
    arr.iter()
        .filter_map(Value::as_str)
        .map(ToOwned::to_owned)
        .collect()
}

fn extend_unique_strings(dst: &mut Vec<String>, src: Vec<String>) {
    for s in src {
        if !dst.iter().any(|existing| existing == &s) {
            dst.push(s);
        }
    }
}

fn read_opt_f32(item: &Value, nested: Option<&Value>, key: &str) -> Option<f32> {
    nested
        .and_then(|obj| obj.get(key))
        .or_else(|| item.get(key))
        .and_then(Value::as_f64)
        .map(|v| v as f32)
}
