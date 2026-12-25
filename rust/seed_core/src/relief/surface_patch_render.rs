//! Render packets for the near-field Phase 1 / M1-05 raster. Keep sampling,
//! meshing, and structural collision packing independent of Godot, including
//! the native MultiMesh transform layout.
//!
//! M1-05 upgrades:
//! - Lifts the legacy 1-14 mm `display_height()` squash: renders at true
//!   `cell.render_height_q()` = authoritative `structural_height_q()` (real
//!   100-150 mm curbs, -50..-100 mm gutters, -25..-75 mm ruts, 50-150 mm
//!   terraced banks) + bounded `cosmetic_delta_mm` (±12 mm).
//! - Emits versioned v2 vertex ABI (`SURFACE_LAYOUT_VERSION = 2`):
//!   `CUSTOM0`, `CUSTOM1`, `CUSTOM2` (`[roadS_m, roadD_m, zoneId, gradeId]`),
//!   `UV2` (`[kit_primary, kit_secondary]`), and `COLOR` (`[r, g, b, blend_01]`).
//! - Emits matching authoritative structural collision slabs from
//!   `street_collision::build_street_collision_patch`.

use std::collections::BTreeMap;
use std::sync::Arc;

use serde::{Deserialize, Serialize};

use super::columns::{RoadPointQ, RoadSection, RoadTransitionProfile};
use super::habitat::{hash_cell, u64_to_unit_f64};
use super::mesher::material_base_rgb;
use super::micro_surface::{
    MAX_COSMETIC_DELTA_MM, MAX_DELTA_MM, PATCH_SIDE, SurfaceBase, SurfaceCell, SurfaceField,
    SurfaceMasks, SurfacePatch,
};
use super::pipeline::{ReliefWorldPipeline, SiteSolutionV7, world_xz_to_tile};
use super::road_detail::{DetailedRoad, RoadGrade, noise};
use super::stamp_blend::StampPlacement;
use super::street_collision::{
    StreetCollisionReport, StreetCollisionSpanRect, build_street_collision_patch_with_overrides,
};
use super::street_section::{
    NATURAL_TERRAIN_OWNER_ID, RoadSurfaceField, RoadSurfaceSample, SurfaceOwnerAssignment,
    SurfaceOwnerKind, SurfaceZone, arbitrate_roads_with_world_gradient, resolve_surface_owner,
    road_sample_flags, surface_kits,
};
use super::surface_layout::{
    COLLISION_BOX_FLOATS, SURFACE_LAYOUT_VERSION, SurfaceMergeKey, default_kits_for_cell,
    pack_custom2, pack_uv2, pack_vertex_color, rebase_road_s_m, road_s_segment_origin_m,
    sanitize_kit_id, support_mode_to_u8,
};
use super::{
    ColumnTile, PointQ, Q, Q_PER_MM, ReliefMaterialId as Mat, SiteError, SpanFlags, StreetKind,
    meters_to_q, point_to_segment_distance_2d,
};
use crate::world_gen::atlas;

pub const PATCH_METERS: f64 = 8.0;
pub const INSTANCE_FLOATS: usize = 16;
pub const SURFACE_PATCH_COLLISION_OWNER_ID: u32 = 0x5350_0005;
const PITCH: f32 = 0.05;
/// Progressive (stride, elevation_quant_mm) ladder:
/// - `(1, 1)` preserves exact 1 mm `render_height_q()` at full 50 mm XZ resolution.
/// - `(1, 4)` and `(1, 10)` keep full 50 mm XZ resolution (`stride = 1`) on busy curved
///   urban, post, and rural tiles within the 18,000-triangle near-field budget.
/// - All border-ring cells (`x == 0`, `x == 159`, `z == 0`, `z == 159`) clamp their
///   quantization step to `<= 4 mm` regardless of interior tier, keeping cross-chunk
///   height seam discrepancy strictly `<= 5 mm`.
const MESH_TIERS: [(usize, i32); 7] = [(1, 1), (1, 4), (1, 10), (2, 10), (5, 10), (10, 10), (10, 25)];
const BORDER_MAX_QUANT_MM: i32 = 4;
const UP: [f32; 3] = [0., 1., 0.];

/// Explicit ownership and base-slab clipping diagnostics for a 160x160 `SurfacePatch`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct SurfaceOwnershipReport {
    pub total_cells: usize,
    pub owned_cells: usize,
    pub unowned_cells: usize,
    pub base_slab_clipped_cells: usize,
    pub unintended_base_exposure_cells: usize,
    pub junction_hub_cells: usize,
    pub owner_kind_counts: [usize; SurfaceOwnerKind::COUNT],
    pub max_cosmetic_delta_mm: i16,
}

/// Cardinal seam axis between two adjacent 8 m x 8 m `PatchFrame` tiles.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub enum PatchSeamAxis {
    /// Tile `a` is west of tile `b` (`a` east border `x = 159` meets `b` west border `x = 0`).
    EastWest,
    /// Tile `a` is north of tile `b` (`a` south border `z = 159` meets `b` north border `z = 0`).
    NorthSouth,
}

/// World-space base terrain slab triangle used for owner-mask clipping verification.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct BaseSlabTriangle {
    pub positions: [[f32; 3]; 3],
    pub normal: [f32; 3],
}

/// Result of clipping coarse base terrain slab triangles against an active 5 cm owner mask.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct BaseSlabClipResult {
    pub kept_triangles: Vec<BaseSlabTriangle>,
    pub clipped_count: usize,
    pub covered_exposed_count: usize,
}

/// Clip base terrain slab triangles covered by a `SurfacePatch`'s explicit owner mask.
///
/// Any upward-facing base terrain triangle whose centroid (or majority of sampled points)
/// falls inside a clipped patch cell (`clip_mask[idx] != 0`) within the covered surface
/// vertical band (`|tri_y - patch_y| <= 0.40 m`) is removed, eliminating coplanar
/// Z-fighting and preventing dark-green base slabs from poking through sunken gutters,
/// wheel ruts, or recessed tree pits. Multi-span bridges/overhangs outside the vertical
/// band remain untouched.
pub fn clip_base_slab_triangles(
    patch_origin_mm: [i64; 2],
    clip_mask: &[u8],
    render_heights_m: &[f32],
    base_triangles: &[BaseSlabTriangle],
) -> BaseSlabClipResult {
    let side = PATCH_SIDE as usize;
    let ox = patch_origin_mm[0] as f64 * 0.001;
    let oz = patch_origin_mm[1] as f64 * 0.001;
    let pitch_m = f64::from(PITCH);
    let mut kept_triangles = Vec::with_capacity(base_triangles.len());
    let mut clipped_count = 0usize;

    let is_covered = |wx: f64, wy: f32, wz: f64| -> bool {
        let lx = ((wx - ox) / pitch_m).floor() as i64;
        let lz = ((wz - oz) / pitch_m).floor() as i64;
        if !(0..PATCH_SIDE).contains(&lx) || !(0..PATCH_SIDE).contains(&lz) {
            return false;
        }
        let idx = lz as usize * side + lx as usize;
        if clip_mask.get(idx).copied().unwrap_or(0) == 0 {
            return false;
        }
        let patch_y = render_heights_m.get(idx).copied().unwrap_or(f32::NAN);
        patch_y.is_finite() && (wy - patch_y).abs() <= 0.40
    };

    for &tri in base_triangles {
        if tri.normal[1] < 0.35 {
            kept_triangles.push(tri);
            continue;
        }
        let cx = (f64::from(tri.positions[0][0])
            + f64::from(tri.positions[1][0])
            + f64::from(tri.positions[2][0]))
            / 3.0;
        let cy = (tri.positions[0][1] + tri.positions[1][1] + tri.positions[2][1]) / 3.0;
        let cz = (f64::from(tri.positions[0][2])
            + f64::from(tri.positions[1][2])
            + f64::from(tri.positions[2][2]))
            / 3.0;
        if is_covered(cx, cy, cz) {
            clipped_count += 1;
            continue;
        }
        // Also reject coplanar base slabs whose vertices all fall inside covered cells.
        let covered_verts = tri
            .positions
            .iter()
            .filter(|p| is_covered(f64::from(p[0]), p[1], f64::from(p[2])))
            .count();
        if covered_verts >= 2 {
            clipped_count += 1;
            continue;
        }
        kept_triangles.push(tri);
    }

    // Re-audit kept triangles to prove zero covered base-slab exposure survives clipping.
    let covered_exposed_count = kept_triangles
        .iter()
        .filter(|tri| {
            if tri.normal[1] < 0.35 {
                return false;
            }
            let cx = (f64::from(tri.positions[0][0])
                + f64::from(tri.positions[1][0])
                + f64::from(tri.positions[2][0]))
                / 3.0;
            let cy = (tri.positions[0][1] + tri.positions[1][1] + tri.positions[2][1]) / 3.0;
            let cz = (f64::from(tri.positions[0][2])
                + f64::from(tri.positions[1][2])
                + f64::from(tri.positions[2][2]))
                / 3.0;
            is_covered(cx, cy, cz)
        })
        .count();

    BaseSlabClipResult {
        kept_triangles,
        clipped_count,
        covered_exposed_count,
    }
}

/// Measure maximum rendered height seam discrepancy in millimeters across the shared
/// 160-cell border between two adjacent [`PatchFrame`] tiles.
///
/// Compares each tile's halo stitch elevation at the shared world border cell against the
/// neighbor's owned rendered elevation at that exact same world cell (`a.halo_east[k]` vs
/// `b.owned_west[k]` and `b.halo_west[k]` vs `a.owned_east[k]` for `EastWest`; south/north
/// for `NorthSouth`).
pub fn measure_cross_patch_seam_error_mm(
    a: &PatchFrame,
    b: &PatchFrame,
    axis: PatchSeamAxis,
) -> f32 {
    let side = PATCH_SIDE as usize;
    if a.resolved_render_heights_m.len() != side * side
        || b.resolved_render_heights_m.len() != side * side
    {
        return f32::INFINITY;
    }
    let (a_halo, b_halo) = match axis {
        PatchSeamAxis::EastWest => (&a.halo_east_heights_m, &b.halo_west_heights_m),
        PatchSeamAxis::NorthSouth => (&a.halo_south_heights_m, &b.halo_north_heights_m),
    };
    if a_halo.len() != side || b_halo.len() != side {
        return f32::INFINITY;
    }
    let mut max_err_mm = 0.0_f32;
    for k in 0..side {
        let (ia, ib) = match axis {
            PatchSeamAxis::EastWest => (k * side + (side - 1), k * side),
            PatchSeamAxis::NorthSouth => ((side - 1) * side + k, k),
        };
        let ya_owned = a.resolved_render_heights_m[ia];
        let yb_owned = b.resolved_render_heights_m[ib];
        let ya_halo_b = a_halo[k];
        let yb_halo_a = b_halo[k];
        if ya_owned.is_finite() && yb_halo_a.is_finite() {
            max_err_mm = max_err_mm.max((ya_owned - yb_halo_a).abs() * 1000.0);
        }
        if yb_owned.is_finite() && ya_halo_b.is_finite() {
            max_err_mm = max_err_mm.max((yb_owned - ya_halo_b).abs() * 1000.0);
        }
    }
    max_err_mm
}

#[derive(Clone, Copy, Debug)]
pub struct PatchBudget {
    pub stride: usize,
    pub triangles: usize,
    pub grass: usize,
    pub gravel: usize,
    pub decal: bool,
}

#[derive(Debug)]
pub struct PatchMesh {
    pub layout_version: u32,
    pub positions: Vec<[f32; 3]>,
    pub normals: Vec<[f32; 3]>,
    pub colors: Vec<[f32; 4]>,
    pub custom0: Vec<f32>,
    pub custom1: Vec<f32>,
    pub custom2: Vec<f32>,
    pub uv2: Vec<[f32; 2]>,
    pub indices: Vec<i32>,
}

impl Default for PatchMesh {
    fn default() -> Self {
        Self {
            layout_version: SURFACE_LAYOUT_VERSION,
            positions: Vec::new(),
            normals: Vec::new(),
            colors: Vec::new(),
            custom0: Vec::new(),
            custom1: Vec::new(),
            custom2: Vec::new(),
            uv2: Vec::new(),
            indices: Vec::new(),
        }
    }
}

pub struct PatchFrame {
    pub material_layout_version: u32,
    pub pitch_mm: u16,
    pub mesh: PatchMesh,
    pub grass: Vec<f32>,
    pub gravel: Vec<f32>,
    pub decal_position: Option<[f32; 3]>,
    pub stride: usize,
    pub road_grade_mask: u8,
    pub road_cells: usize,
    pub paved_cells: usize,
    pub protected_cells: usize,
    pub stamp_cells: usize,
    pub zone_counts: [usize; SurfaceZone::COUNT],
    pub min_height_m: f32,
    pub max_height_m: f32,
    pub height_span_m: f32,
    pub min_structural_delta_mm: i16,
    pub max_structural_delta_mm: i16,
    pub structural_relief_span_mm: i32,
    pub collision_slabs: Vec<StreetCollisionSpanRect>,
    pub collision_boxes: Vec<f32>,
    pub collision_report: StreetCollisionReport,
    pub ownership_report: SurfaceOwnershipReport,
    pub base_slab_clip_mask: Vec<u8>,
    pub owner_kinds: Vec<u8>,
    pub resolved_render_heights_m: Vec<f32>,
    pub halo_west_heights_m: Vec<f32>,
    pub halo_east_heights_m: Vec<f32>,
    pub halo_north_heights_m: Vec<f32>,
    pub halo_south_heights_m: Vec<f32>,
}

/// Cancellation yields no packet. All geometry is sampled off the currently
/// installed columns, paired with authoritative structural collision slabs.
pub fn build_live_patch(
    world: &ReliefWorldPipeline,
    tile: [i64; 2],
    stamps: &[StampPlacement<'_>],
    budget: PatchBudget,
    cancelled: impl Fn() -> bool,
) -> Result<Option<PatchFrame>, SiteError> {
    let site = world.active_site_v7();
    let revision = world.revision();
    let seed = world.site_revision_v7().seed;
    let bounds = patch_bounds(tile);
    let legacy_roads;
    let road_sections = match active_grading(site.as_deref()) {
        Some(site) => &site.grading_plan.roads,
        None => {
            legacy_roads = world
                .city_solution()
                .streets
                .edges
                .iter()
                .filter(|edge| {
                    edge.layer == 0
                        && edge.kind != StreetKind::SwitchbackBridge
                        && edge.waypoints_q.windows(2).any(|p| {
                            overlap(
                                bounds,
                                [p[0][0].to_meters(), p[0][2].to_meters()],
                                [p[1][0].to_meters(), p[1][2].to_meters()],
                                edge.width_q.to_meters() * 0.5 + 2.5,
                            )
                        })
                })
                .map(RoadSection::from_street_edge)
                .collect::<Result<Vec<_>, _>>()?;
            &legacy_roads
        }
    };
    let (mut roads, mut road_grade_mask) = local_roads(road_sections, bounds)?;
    append_atlas_routes(bounds, &mut roads, &mut road_grade_mask)?;
    let field = SurfaceField {
        seed,
        roads: &roads,
        stamps,
        layer: 0,
    };
    let mut source = BaseSampler::new(world, site.as_deref(), bounds);
    let patch = SurfacePatch::generate(tile, &field, |p| {
        if cancelled() {
            // Stop before acquiring/building a possibly cold support tile.
            return Err(SiteError::OutOfBounds {
                field: "surface_patch".into(),
                reason: "cancelled".into(),
            });
        }
        Ok(source.sample(p))
    });
    if cancelled() || revision != world.revision() {
        return Ok(None);
    }
    let road_field = RoadSurfaceField {
        seed,
        layer: 0,
        moisture: 180,
        roads: &roads,
        special_zones: &[],
    };
    Ok(Some(render_surface_patch(
        &patch?,
        Some(&road_field),
        seed,
        budget,
        road_grade_mask,
    )))
}

fn active_grading(site: Option<&SiteSolutionV7>) -> Option<&SiteSolutionV7> {
    site.filter(|s| !s.migration_report.preserved_legacy_terrain)
}

fn patch_bounds([x, z]: [i64; 2]) -> [f64; 4] {
    let x = x as f64 * PATCH_METERS;
    let z = z as f64 * PATCH_METERS;
    [x, z, x + PATCH_METERS, z + PATCH_METERS]
}

fn overlap([x0, z0, x1, z1]: [f64; 4], a: [f64; 2], b: [f64; 2], pad: f64) -> bool {
    a[0].min(b[0]) - pad <= x1
        && a[0].max(b[0]) + pad >= x0
        && a[1].min(b[1]) - pad <= z1
        && a[1].max(b[1]) + pad >= z0
}

/// Legacy and v7 RoadSection data carry route kind and width. The legacy
/// route format has no wear class or traffic counts, so derive defaults
/// from carriageway widths. Road centerline, layer and width stay
/// authoritative even when the wear profile changes.
fn wear_profile(section: &RoadSection) -> (RoadGrade, u8) {
    let width_m = section.width_q.to_meters();
    match section.kind {
        StreetKind::MainAxis => (RoadGrade::Ceremonial, 220),
        _ if width_m >= 7.0 => (RoadGrade::Commercial, 224),
        _ if width_m >= 5.0 => (RoadGrade::Residential, 132),
        _ if width_m >= 3.5 => (RoadGrade::Post, 202),
        _ if width_m >= 2.0 => (RoadGrade::Rural, 147),
        _ => (RoadGrade::Trail, 69),
    }
}

fn local_roads(
    sections: &[RoadSection],
    bounds: [f64; 4],
) -> Result<(Vec<DetailedRoad>, u8), SiteError> {
    let mut roads = Vec::new();
    let mut grades = 0;
    for section in sections {
        if section.layer != 0 || section.is_elevated_deck() {
            continue;
        }
        // Include full urban cross-section (sidewalk + greenbelt + frontage) or shoulder + halo.
        let (grade, traffic) = wear_profile(section);
        let detailed = DetailedRoad::new(section, grade, traffic)?;
        let pad = detailed.total_half_width_m().max(section.width_q.to_meters() * 0.5 + 2.5) + 0.25;
        if !section
            .centerline
            .windows(2)
            .any(|w| overlap(bounds, w[0].xz().to_meters(), w[1].xz().to_meters(), pad))
        {
            continue;
        }
        roads.push(detailed);
        if section.kind != StreetKind::StairStreet {
            grades |= 1 << grade as u8;
        }
    }
    Ok((roads, grades))
}

fn append_atlas_routes(
    bounds: [f64; 4],
    roads: &mut Vec<DetailedRoad>,
    grades: &mut u8,
) -> Result<(), SiteError> {
    let cx = (bounds[0] + bounds[2]) * 0.5;
    let cz = (bounds[1] + bounds[3]) * 0.5;
    for route in &atlas::atlas().roads {
        let pad = route.width_m * 0.5 + 3.0;
        let active = route.points.windows(2).any(|pair| {
            let [a, b] = [pair[0], pair[1]];
            if !overlap(bounds, a, b, pad) {
                return false;
            }
            let [dx, dz] = [b[0] - a[0], b[1] - a[1]];
            let run = dx * dx + dz * dz;
            if run < 1e-9 {
                return false;
            }
            let t = (((cx - a[0]) * dx + (cz - a[1]) * dz) / run).clamp(0., 1.);
            // The atlas itself fades routes out at the edge of the pilot
            // capital. Avoid adding a detailed 5 cm road before its real
            // roadbed has taken over the base terrain.
            atlas::influence(a[0] + t * dx, a[1] + t * dz).road_weight >= 0.75
        });
        if !active {
            continue;
        }
        let centerline = route
            .points
            .iter()
            .zip(&route.elevations_m)
            .map(|(&[x, z], &y)| RoadPointQ::from_meters(x, y, z))
            .collect::<Result<Vec<_>, _>>()?;
        let section = RoadSection::new_surface(
            &route.id,
            centerline,
            meters_to_q(route.width_m)?,
            RoadTransitionProfile::GrassSlope,
        );
        let (grade, traffic) = match route.width_m {
            width if width >= 3.5 => (RoadGrade::Post, 180),
            width if width >= 2.0 => (RoadGrade::Rural, 135),
            _ => (RoadGrade::Trail, 70),
        };
        roads.push(DetailedRoad::new(&section, grade, traffic)?);
        *grades |= 1 << grade as u8;
    }
    Ok(())
}

struct EntranceSegment {
    a: [f64; 3],
    b: [f64; 3],
    radius: f64,
}

struct BaseSampler<'a> {
    world: &'a ReliefWorldPipeline,
    site: Option<&'a SiteSolutionV7>,
    columns: BTreeMap<(i32, i32), Arc<ColumnTile>>,
    bases: BTreeMap<(i32, i32, u32, u32), SurfaceBase>,
    entrances: Vec<EntranceSegment>,
}

impl<'a> BaseSampler<'a> {
    fn new(
        world: &'a ReliefWorldPipeline,
        site: Option<&'a SiteSolutionV7>,
        bounds: [f64; 4],
    ) -> Self {
        let mut entrances = Vec::new();
        if let Some(site) = active_grading(site) {
            for approach in &site.entrance_approaches {
                let radius = approach.width_m * 0.5 + f64::from(PITCH);
                for points in approach.path_xyz.windows(2) {
                    let [a, b] = [points[0], points[1]];
                    if overlap(bounds, [a[0], a[2]], [b[0], b[2]], radius) {
                        entrances.push(EntranceSegment { a, b, radius });
                    }
                }
            }
        }
        Self {
            world,
            site,
            columns: BTreeMap::new(),
            bases: BTreeMap::new(),
            entrances,
        }
    }

    fn sample(&mut self, p: PointQ) -> SurfaceBase {
        let [x, z] = p.to_meters();
        let (tx, tz) = world_xz_to_tile(x, z);
        let column_tile = self.columns.entry((tx, tz)).or_insert_with(|| {
            self.world
                .get_column_tile(tx, tz, self.world.canonical_support_lod(tx, tz))
        });
        let Some((col_x, col_z)) = column_tile.world_to_local(x, z) else {
            return empty_base();
        };
        let key = (tx, tz, col_x, col_z);
        let mut base = *self.bases.entry(key).or_insert_with(|| {
            let Some(column) = column_tile.get_column(col_x, col_z) else {
                return empty_base();
            };
            // An open bearing surface is needed. Leave roofs, lower cave
            // floors and bridge stacks to the existing multi-span mesh.
            let [span] = column.spans() else {
                return empty_base();
            };
            if !span.is_walkable() {
                return empty_base();
            }
            let flags = SpanFlags::new(span.flags);
            let step = f64::from(column_tile.cell_size_m);
            let cx =
                (f64::from(tx) * f64::from(column_tile.tile_cells) + f64::from(col_x) + 0.5) * step;
            let cz =
                (f64::from(tz) * f64::from(column_tile.tile_cells) + f64::from(col_z) + 0.5) * step;
            let macro_sample = self.world.field().sample_macro_point(cx, cz);
            let water = self.site.and_then(|site| site.sample_water(cx, cz));
            let atlas = atlas::influence(cx, cz);
            let wetness = water.map_or(macro_sample.wetness, |w| {
                macro_sample.wetness.max(w.wetness_01)
            });
            SurfaceBase {
                y_q: span.hi_q,
                material: span.material,
                moisture: (wetness.clamp(0., 1.) * 255.).round() as u8,
                masks: SurfaceMasks {
                    bridge: flags.intersects(SpanFlags::BRIDGE_DECK),
                    stairs: flags.intersects(SpanFlags::STAIR_STEP),
                    water: flags.intersects(SpanFlags::WATER_CHANNEL)
                        || water.is_some_and(|w| {
                            w.connected_wet
                                && f64::from(w.water_surface_y_m) >= span.hi_q.to_meters()
                        })
                        || atlas.channel > 0.75
                        || matches!(span.material, Mat::WET_ROCK | Mat::ALLUVIAL_SILT),
                    protected: flags.intersects(
                        SpanFlags::PROTECTED
                            | SpanFlags::EDIT_LOCKED
                            | SpanFlags::MASONRY_PLINTH
                            | SpanFlags::RETAINING_WALL
                            | SpanFlags::OVERHANG_ROOF
                            | SpanFlags::CAVE_FLOOR
                            | SpanFlags::BASEMENT_FLOOR,
                    ) || (flags.intersects(SpanFlags::LOAD_BEARING)
                        && !flags.intersects(SpanFlags::NATURAL_TERRAIN | SpanFlags::STREET_DECK)),
                    doorway: false,
                },
            }
        });
        if !base.material.is_air() {
            let y = base.y_q.to_meters();
            base.masks.doorway = self.entrances.iter().any(|e| {
                (e.a[1].min(e.b[1]) - 0.35..=e.a[1].max(e.b[1]) + 0.35).contains(&y)
                    && point_to_segment_distance_2d([x, z], [e.a[0], e.a[2]], [e.b[0], e.b[2]])
                        < e.radius
            });
        }
        base
    }
}

fn empty_base() -> SurfaceBase {
    SurfaceBase {
        y_q: Q::ZERO,
        material: Mat::AIR,
        moisture: 0,
        masks: SurfaceMasks::default(),
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum CoordOwner {
    None,
    Road(usize),
    SpecialZone(usize),
}

impl CoordOwner {
    #[inline]
    const fn domain_id(self) -> u32 {
        match self {
            Self::None => 0,
            Self::Road(idx) => (idx as u32).saturating_add(1),
            Self::SpecialZone(idx) => 0x8000_0000 | (idx as u32).saturating_add(1),
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct CellMeta {
    zone: SurfaceZone,
    grade: Option<RoadGrade>,
    kit_primary: u16,
    kit_secondary: u16,
    blend: u8,
    s_m: f64,
    d_m: f64,
    coord_owner: CoordOwner,
    owner: SurfaceOwnerAssignment,
    drainage_bias: f32,
}

#[derive(Clone, Copy, Debug)]
struct DrawCell {
    cell: SurfaceCell,
    y: Q,
    meta: CellMeta,
}

impl DrawCell {
    #[inline]
    fn merge_key(self) -> SurfaceMergeKey {
        SurfaceMergeKey {
            render_y_q: self.y,
            material: self.cell.material,
            zone: self.meta.zone,
            grade: self.meta.grade,
            kit_primary: self.meta.kit_primary,
            kit_secondary: self.meta.kit_secondary,
            flags: self.cell.flags,
            coord_domain_id: self.meta.coord_owner.domain_id(),
        }
    }
}

fn usable(cell: SurfaceCell) -> bool {
    !cell.material.is_air() && cell.flags & SurfaceCell::PROTECTED == 0
}

fn allows_patch_grass(cell: SurfaceCell) -> bool {
    // A stamp can retain the grass material of its bed while supporting a
    // separate stone prop. Suppress grass over the stamped footprint and hardscape zones.
    cell.grass_allowed() && !cell.zone.is_hardscape() && cell.flags & SurfaceCell::STAMP == 0
}

#[inline]
fn round_to_step_i32(v: i32, step: i32) -> i32 {
    if step <= 1 {
        return v;
    }
    let half = step / 2;
    if v >= 0 {
        ((v + half) / step) * step
    } else {
        -(((-v) + half) / step) * step
    }
}

/// Authoritative M1-05 elevation without the legacy 1-14 mm squash:
/// uses true `cell.render_height_q()` (`structural_height_q() + cosmetic_offset_q()`),
/// preserving real 100-150 mm curbs, -50..-100 mm gutters, -25..-75 mm wagon ruts,
/// and 50-150 mm terraced banks. Covered gutter grates render at the walkable grate
/// bridge top (`base_y_q + cosmetic_offset_q()`) so visuals match collision spans.
fn render_cell_height(cell: SurfaceCell, quant_mm: i32) -> Q {
    let is_grate_gutter =
        cell.zone == SurfaceZone::Gutter && cell.flags & SurfaceCell::GUTTER_GRATE != 0;
    if quant_mm <= 1 {
        return if is_grate_gutter {
            cell.base_y_q.saturating_add(cell.cosmetic_offset_q())
        } else {
            cell.render_height_q()
        };
    }
    let cosmetic_mm = i32::from(
        cell.cosmetic_delta_mm
            .clamp(-MAX_COSMETIC_DELTA_MM, MAX_COSMETIC_DELTA_MM),
    );
    let total_mm = if is_grate_gutter {
        cosmetic_mm
    } else {
        i32::from(cell.structural_delta_mm) + cosmetic_mm
    };
    let rounded_mm = round_to_step_i32(total_mm, quant_mm);
    cell.base_y_q
        .saturating_add(Q(i64::from(rounded_mm) * Q_PER_MM))
}

struct ResolvedRoadHit {
    sample: RoadSurfaceSample,
    coord_owner: CoordOwner,
    owner_id: u64,
    is_junction_hub: bool,
    drainage_bias: f32,
    weight: f64,
    material: Mat,
}

fn cell_terrain_gradient(patch: &SurfacePatch, x: i64, z: i64) -> Option<[f64; 2]> {
    let center = patch.cell(x, z)?;
    if !usable(center) {
        return None;
    }
    let yc = center.base_y_q.to_meters();
    let pitch = f64::from(patch.pitch_mm) * 0.001;
    let axis_slope = |a: Option<SurfaceCell>, b: Option<SurfaceCell>| -> f64 {
        let ya = a.filter(|c| usable(*c)).map(|c| c.base_y_q.to_meters());
        let yb = b.filter(|c| usable(*c)).map(|c| c.base_y_q.to_meters());
        match (ya, yb) {
            (Some(lo), Some(hi)) => {
                let d_lo = yc - lo;
                let d_hi = hi - yc;
                // Reject discontinuous cliff or coarse-column terrace jumps (> 0.035 m over 5 cm)
                if d_lo.abs() > 0.035 || d_hi.abs() > 0.035 || (d_hi - d_lo).abs() > 0.025 {
                    0.0
                } else {
                    ((hi - lo) / (2.0 * pitch)).clamp(-0.35, 0.35)
                }
            }
            (Some(lo), None) => {
                let d = yc - lo;
                if d.abs() > 0.035 {
                    0.0
                } else {
                    (d / pitch).clamp(-0.35, 0.35)
                }
            }
            (None, Some(hi)) => {
                let d = hi - yc;
                if d.abs() > 0.035 {
                    0.0
                } else {
                    (d / pitch).clamp(-0.35, 0.35)
                }
            }
            (None, None) => 0.0,
        }
    };
    let dh_dx = axis_slope(patch.cell(x - 1, z), patch.cell(x + 1, z));
    let dh_dz = axis_slope(patch.cell(x, z - 1), patch.cell(x, z + 1));
    if dh_dx.abs() < 1e-6 && dh_dz.abs() < 1e-6 {
        None
    } else {
        Some([dh_dx, dh_dz])
    }
}

fn material_for_special_zone(zone: SurfaceZone, fallback: Mat) -> Mat {
    match zone {
        SurfaceZone::Plaza | SurfaceZone::Quay | SurfaceZone::Crossing | SurfaceZone::Stairs => {
            Mat::ASHLAR
        }
        SurfaceZone::Bridge => Mat::BRIDGE_MASONRY,
        _ => fallback,
    }
}

fn sample_road_with_owner_env(
    field: &RoadSurfaceField<'_>,
    point: PointQ,
    moisture: u8,
    world_grad: Option<[f64; 2]>,
) -> Option<ResolvedRoadHit> {
    let best_road = arbitrate_roads_with_world_gradient(
        field.roads,
        field.seed,
        point,
        field.layer,
        moisture,
        world_grad,
    )
    .map(|hit| ResolvedRoadHit {
        sample: hit.detail.into_surface_sample(),
        coord_owner: CoordOwner::Road(hit.road_idx),
        owner_id: hit.detail.owner,
        is_junction_hub: hit.is_junction_hub,
        drainage_bias: hit.detail.drainage_bias,
        weight: hit.detail.weight,
        material: hit.detail.material,
    });

    let best_special = field
        .special_zones
        .iter()
        .enumerate()
        .filter_map(|(idx, zone)| {
            let sample = zone.sample(field.seed, point, field.layer)?;
            Some((
                zone.priority,
                ResolvedRoadHit {
                    material: material_for_special_zone(sample.zone, Mat::ASHLAR),
                    sample,
                    coord_owner: CoordOwner::SpecialZone(idx),
                    owner_id: 0x501A_0000_u64 | (idx as u64 + 1),
                    is_junction_hub: zone.zone == SurfaceZone::Crossing,
                    drainage_bias: 0.0,
                    weight: 1.0,
                },
            ))
        })
        .max_by_key(|(priority, _)| *priority)
        .map(|(_, hit)| hit);

    match (best_road, best_special) {
        (Some(road), Some(special)) => {
            if road.sample.has_flag(road_sample_flags::PROTECTED) {
                Some(road)
            } else if special.sample.has_flag(road_sample_flags::PROTECTED)
                || matches!(
                    special.sample.zone,
                    SurfaceZone::Plaza | SurfaceZone::Quay | SurfaceZone::Crossing
                )
            {
                Some(special)
            } else {
                Some(road)
            }
        }
        (Some(road), None) => Some(road),
        (None, Some(special)) => Some(special),
        (None, None) => None,
    }
}

#[inline]
fn is_paved_material(material: Mat) -> bool {
    matches!(
        material,
        Mat::COBBLE | Mat::ASHLAR | Mat::TILE | Mat::BRIDGE_MASONRY
    )
}

#[inline]
fn fallback_urban_material(zone: SurfaceZone) -> Mat {
    match zone {
        SurfaceZone::Carriageway => Mat::COBBLE,
        SurfaceZone::Gutter => Mat::WATER_CHANNEL_STONE,
        SurfaceZone::Frontage => Mat::TILE,
        SurfaceZone::Bridge => Mat::BRIDGE_MASONRY,
        _ => Mat::ASHLAR,
    }
}

fn resolve_single_cell(
    patch: &SurfacePatch,
    road_field: Option<&RoadSurfaceField<'_>>,
    x: i64,
    z: i64,
) -> Option<(SurfaceCell, CellMeta)> {
    let mut cell = patch.cell(x, z)?;
    let pitch_q = i64::from(patch.pitch_mm) * Q_PER_MM;
    let half_pitch_q = pitch_q / 2;
    let px_q = patch.origin_mm[0] * Q_PER_MM + x * pitch_q + half_pitch_q;
    let pz_q = patch.origin_mm[1] * Q_PER_MM + z * pitch_q + half_pitch_q;
    let p = PointQ::from_raw(px_q, pz_q);

    let cell_usable = usable(cell);
    let clips_base_slab = cell_usable;
    let world_grad = if cell_usable && road_field.is_some() {
        cell_terrain_gradient(patch, x, z)
    } else {
        None
    };

    if let Some(rf) = road_field {
        let eff_moisture = rf.moisture;
        if let Some(hit) = sample_road_with_owner_env(rf, p, eff_moisture, world_grad) {
            let sample = hit.sample;
            let use_sample = cell.flags & SurfaceCell::ROAD != 0
                || sample.has_flag(road_sample_flags::LOCAL_COORD_DOMAIN)
                || hit.is_junction_hub
                || (cell_usable && hit.weight > 0.0);
            if use_sample {
                let is_stamped = cell.flags & SurfaceCell::STAMP != 0;
                let is_protected = !cell_usable || sample.has_flag(road_sample_flags::PROTECTED);
                let is_special = matches!(hit.coord_owner, CoordOwner::SpecialZone(_));
                let zone_overruled = sample.zone != cell.zone;
                let should_refine_cell = cell_usable
                    && !is_stamped
                    && !is_protected
                    && (hit.is_junction_hub
                        || is_special
                        || zone_overruled
                        || matches!(sample.grade, RoadGrade::Post | RoadGrade::Rural));

                if should_refine_cell {
                    cell.zone = sample.zone;
                    cell.flags |= SurfaceCell::ROAD;
                    if hit.is_junction_hub || is_special || hit.weight >= 0.999 {
                        cell.structural_delta_mm = sample
                            .structural_delta_mm
                            .clamp(-MAX_DELTA_MM, MAX_DELTA_MM);
                        cell.cosmetic_delta_mm = sample
                            .cosmetic_delta_mm
                            .clamp(-MAX_COSMETIC_DELTA_MM, MAX_COSMETIC_DELTA_MM);
                        cell.material = hit.material;
                    } else {
                        // Weighted shoulder transition: blend slope-driven delta without
                        // disturbing the natural terrain height baseline at weight -> 0.
                        if world_grad.is_some() {
                            if let Some(baseline) =
                                sample_road_with_owner_env(rf, p, eff_moisture, None)
                            {
                                let delta_shift = i32::from(sample.structural_delta_mm)
                                    - i32::from(baseline.sample.structural_delta_mm);
                                cell.structural_delta_mm =
                                    (i32::from(cell.structural_delta_mm) + delta_shift)
                                        .clamp(-i32::from(MAX_DELTA_MM), i32::from(MAX_DELTA_MM))
                                        as i16;
                            }
                        }
                        cell.cosmetic_delta_mm = ((f64::from(sample.cosmetic_delta_mm) * hit.weight)
                            .round()
                            .clamp(
                                -f64::from(MAX_COSMETIC_DELTA_MM),
                                f64::from(MAX_COSMETIC_DELTA_MM),
                            )) as i16;
                        if hit.weight >= 0.5 || hit.material == Mat::GRASS_MEADOW {
                            cell.material = hit.material;
                        }
                    }

                    // Sync structural flags cleanly so overruled curbs/gutters never leave stale flags.
                    if sample.has_flag(road_sample_flags::GUTTER_GRATE) {
                        cell.flags |= SurfaceCell::GUTTER_GRATE;
                    } else {
                        cell.flags &= !SurfaceCell::GUTTER_GRATE;
                    }
                    if sample.has_flag(road_sample_flags::CURB_EDGE) {
                        cell.flags |= SurfaceCell::CURB_STEP;
                    } else {
                        cell.flags &= !SurfaceCell::CURB_STEP;
                    }
                    if sample.has_flag(road_sample_flags::ZONE_BOUNDARY) {
                        cell.flags |= SurfaceCell::ZONE_SEAM;
                    } else {
                        cell.flags &= !SurfaceCell::ZONE_SEAM;
                    }
                    if sample.has_flag(road_sample_flags::PAVED)
                        || is_paved_material(cell.material)
                    {
                        cell.flags |= SurfaceCell::PAVED;
                    } else {
                        cell.flags &= !SurfaceCell::PAVED;
                    }
                    if sample.has_flag(road_sample_flags::NO_GRASS)
                        || cell.flags & SurfaceCell::PAVED != 0
                        || cell.zone.is_hardscape()
                    {
                        cell.flags |= SurfaceCell::NO_GRASS;
                    } else if matches!(
                        cell.material,
                        Mat::GRASS_MEADOW | Mat::SOIL | Mat::FOREST_DUFF | Mat::FOLIAGE
                    ) {
                        cell.flags &= !SurfaceCell::NO_GRASS;
                    }
                    cell.coverage = (255.0 * hit.weight).round().clamp(0.0, 255.0) as u8;
                }

                // Hard guard: urban hardscape / civic plaza corridors must never leak natural green slab.
                let resolved_zone = if cell.zone != SurfaceZone::Natural {
                    cell.zone
                } else {
                    sample.zone
                };
                if cell_usable
                    && !is_stamped
                    && resolved_zone.forbids_natural_base_exposure(Some(sample.grade))
                    && matches!(cell.material, Mat::GRASS_MEADOW | Mat::FOLIAGE)
                {
                    cell.material = fallback_urban_material(resolved_zone);
                    cell.flags |= SurfaceCell::NO_GRASS;
                    if is_paved_material(cell.material) {
                        cell.flags |= SurfaceCell::PAVED;
                    }
                }

                let mut kit_primary = sanitize_kit_id(sample.kit_primary);
                let kit_secondary = sanitize_kit_id(sample.kit_secondary);
                if resolved_zone.forbids_natural_base_exposure(Some(sample.grade))
                    && kit_primary == surface_kits::KIT_NATURAL_MEADOW
                {
                    kit_primary = surface_kits::KIT_COBBLE_COMMERCIAL;
                }

                let owner = resolve_surface_owner(
                    Some(&sample),
                    resolved_zone,
                    hit.owner_id,
                    is_protected,
                    clips_base_slab,
                    hit.is_junction_hub,
                );

                return Some((
                    cell,
                    CellMeta {
                        zone: resolved_zone,
                        grade: Some(sample.grade),
                        kit_primary,
                        kit_secondary,
                        blend: sample.blend,
                        s_m: sample.s_mm as f64 * 0.001,
                        d_m: sample.d_mm as f64 * 0.001,
                        coord_owner: hit.coord_owner,
                        owner,
                        drainage_bias: hit.drainage_bias,
                    },
                ));
            }
        }
    }

    let (kit_primary, kit_secondary, blend) = default_kits_for_cell(cell);
    let owner = resolve_surface_owner(
        None,
        cell.zone,
        NATURAL_TERRAIN_OWNER_ID,
        !cell_usable,
        clips_base_slab,
        false,
    );
    Some((
        cell,
        CellMeta {
            zone: cell.zone,
            grade: None,
            kit_primary: sanitize_kit_id(kit_primary),
            kit_secondary: sanitize_kit_id(kit_secondary),
            blend,
            s_m: 0.0,
            d_m: 0.0,
            coord_owner: CoordOwner::None,
            owner,
            drainage_bias: 0.0,
        },
    ))
}

struct ResolvedPatchGrid {
    meta_grid: Vec<CellMeta>,
    resolved_cells: Vec<SurfaceCell>,
    ownership_report: SurfaceOwnershipReport,
    base_slab_clip_mask: Vec<u8>,
    owner_kinds: Vec<u8>,
}

fn resolve_patch_grid(
    patch: &SurfacePatch,
    road_field: Option<&RoadSurfaceField<'_>>,
) -> ResolvedPatchGrid {
    let side = PATCH_SIDE as usize;
    let total = side * side;
    let mut meta_grid = Vec::with_capacity(total);
    let mut resolved_cells = Vec::with_capacity(total);
    let mut base_slab_clip_mask = Vec::with_capacity(total);
    let mut owner_kinds = Vec::with_capacity(total);
    let mut report = SurfaceOwnershipReport {
        total_cells: total,
        ..Default::default()
    };

    for z in 0..PATCH_SIDE {
        for x in 0..PATCH_SIDE {
            let (cell, meta) = resolve_single_cell(patch, road_field, x, z)
                .expect("owned cell within 0..PATCH_SIDE must exist");
            let owner = meta.owner;
            if owner.owner_id != 0 {
                report.owned_cells += 1;
            } else {
                report.unowned_cells += 1;
            }
            report.owner_kind_counts[owner.kind.as_u8() as usize] += 1;
            if owner.clips_base_slab {
                report.base_slab_clipped_cells += 1;
            }
            if owner.is_junction_hub {
                report.junction_hub_cells += 1;
            }
            report.max_cosmetic_delta_mm = report
                .max_cosmetic_delta_mm
                .max(cell.cosmetic_delta_mm.abs());

            let unintended_exposure = usable(cell)
                && owner.zone.forbids_natural_base_exposure(owner.grade)
                && (!owner.clips_base_slab
                    || matches!(cell.material, Mat::GRASS_MEADOW | Mat::FOLIAGE)
                    || meta.kit_primary == surface_kits::KIT_NATURAL_MEADOW);
            if unintended_exposure {
                report.unintended_base_exposure_cells += 1;
            }

            base_slab_clip_mask.push(u8::from(owner.clips_base_slab));
            owner_kinds.push(owner.kind.as_u8());
            meta_grid.push(meta);
            resolved_cells.push(cell);
        }
    }

    ResolvedPatchGrid {
        meta_grid,
        resolved_cells,
        ownership_report: report,
        base_slab_clip_mask,
        owner_kinds,
    }
}

fn project_corner_sd(
    patch: &SurfacePatch,
    road_field: Option<&RoadSurfaceField<'_>>,
    owner: CoordOwner,
    segment_origin_s_m: f64,
    local_pos: [f32; 3],
    fallback_s_m: f64,
    fallback_d_m: f64,
) -> [f32; 2] {
    let world_x = patch.origin_mm[0] as f64 * 0.001 + f64::from(local_pos[0]);
    let world_z = patch.origin_mm[1] as f64 * 0.001 + f64::from(local_pos[2]);
    match (owner, road_field) {
        (CoordOwner::Road(idx), Some(rf)) => {
            if let Some(road) = rf.roads.get(idx) {
                if let Ok(pt) = PointQ::from_meters(world_x, world_z) {
                    if let Some(proj) = road.project_xz(pt) {
                        return [
                            rebase_road_s_m(proj.s_m, segment_origin_s_m),
                            proj.d_m as f32,
                        ];
                    }
                }
            }
            [
                rebase_road_s_m(fallback_s_m, segment_origin_s_m),
                fallback_d_m as f32,
            ]
        }
        (CoordOwner::SpecialZone(idx), Some(rf)) => {
            if let Some(sz) = rf.special_zones.get(idx) {
                let dx = world_x - sz.origin_xz_m[0];
                let dz = world_z - sz.origin_xz_m[1];
                let [sx, sz_axis] = sz.axis_s;
                let u = dx * sx + dz * sz_axis;
                let v = -dx * sz_axis + dz * sx;
                return [rebase_road_s_m(u, segment_origin_s_m), v as f32];
            }
            [
                rebase_road_s_m(fallback_s_m, segment_origin_s_m),
                fallback_d_m as f32,
            ]
        }
        _ => [0.0, 0.0],
    }
}

#[inline]
fn is_patch_border_cell(x: usize, z: usize, stride: usize) -> bool {
    let side = PATCH_SIDE as usize;
    x == 0 || z == 0 || x + stride >= side || z + stride >= side
}

#[inline]
fn effective_quant_mm(x: usize, z: usize, stride: usize, quant_mm: i32) -> i32 {
    if is_patch_border_cell(x, z, stride) {
        quant_mm.min(BORDER_MAX_QUANT_MM)
    } else {
        quant_mm
    }
}

fn reduced_cell(
    resolved_cells: &[SurfaceCell],
    meta_grid: &[CellMeta],
    x: usize,
    z: usize,
    stride: usize,
    quant_mm: i32,
) -> Option<DrawCell> {
    let side = PATCH_SIDE as usize;
    let cx = x + stride / 2;
    let cz = z + stride / 2;
    let mut cell = *resolved_cells.get(cz * side + cx)?;
    if !usable(cell) {
        return None;
    }
    let meta = meta_grid[cz * side + cx];
    if meta.zone != SurfaceZone::Natural {
        cell.zone = meta.zone;
    }
    if meta.zone.is_hardscape() {
        cell.flags |= SurfaceCell::PAVED | SurfaceCell::NO_GRASS;
    }
    if !allows_patch_grass(cell) {
        cell.flags |= SurfaceCell::NO_GRASS;
    }
    if stride > 1 {
        for dz in 0..stride {
            for dx in 0..stride {
                let adjacent = *resolved_cells.get((z + dz) * side + (x + dx))?;
                // Never straddle a protected opening or a canonical height break.
                if !usable(adjacent) || adjacent.base_y_q != cell.base_y_q {
                    return None;
                }
                if !allows_patch_grass(adjacent) {
                    cell.flags |= SurfaceCell::NO_GRASS;
                }
            }
        }
    }
    Some(DrawCell {
        cell,
        y: render_cell_height(cell, effective_quant_mm(x, z, stride, quant_mm)),
        meta,
    })
}

#[inline]
fn same_top(left: DrawCell, right: DrawCell) -> bool {
    left.merge_key().can_merge_with(right.merge_key())
}

fn mesh_for_tier(
    patch: &SurfacePatch,
    resolved_cells: &[SurfaceCell],
    meta_grid: &[CellMeta],
    road_field: Option<&RoadSurfaceField<'_>>,
    stride: usize,
    quant_mm: i32,
    budget: usize,
) -> Option<(PatchMesh, Vec<Option<DrawCell>>)> {
    let side = PATCH_SIDE as usize / stride;
    let mut cells = Vec::with_capacity(side * side);
    for z in 0..side {
        for x in 0..side {
            cells.push(reduced_cell(
                resolved_cells,
                meta_grid,
                x * stride,
                z * stride,
                stride,
                quant_mm,
            ));
        }
    }
    let mut visited = vec![false; cells.len()];
    let mut mesh = PatchMesh::default();
    let pitch = PITCH * stride as f32;

    // Merge only identical coplanar tops sharing exact height, material, zone,
    // grade, kit_primary, kit_secondary, flags, and coordinate domain.
    for z in 0..side {
        for x in 0..side {
            let index = z * side + x;
            let Some(draw) = cells[index].filter(|_| !visited[index]) else {
                continue;
            };
            let matches = |cx: usize, cz: usize| {
                let i = cz * side + cx;
                !visited[i] && cells[i].is_some_and(|candidate| same_top(draw, candidate))
            };
            let mut end_x = x + 1;
            while end_x < side && matches(end_x, z) {
                end_x += 1;
            }
            let mut end_z = z + 1;
            while end_z < side && (x..end_x).all(|ix| matches(ix, end_z)) {
                end_z += 1;
            }
            for iz in z..end_z {
                visited[iz * side + x..iz * side + end_x].fill(true);
            }
            let [x0, z0, x1, z1] = [x, z, end_x, end_z].map(|i| i as f32 * pitch);
            let y = draw.y.to_meters() as f32;
            let top = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
            let max_x = end_x - 1;
            let max_z = end_z - 1;
            let corner_blends = [
                cells[z * side + x].map_or(draw.meta.blend, |c| c.meta.blend),
                cells[z * side + max_x].map_or(draw.meta.blend, |c| c.meta.blend),
                cells[max_z * side + max_x].map_or(draw.meta.blend, |c| c.meta.blend),
                cells[max_z * side + x].map_or(draw.meta.blend, |c| c.meta.blend),
            ];
            mesh.quad(
                patch,
                road_field,
                top,
                UP,
                draw,
                corner_blends,
                budget,
            )?;
        }
    }

    // Merge straight side runs along their plane, closing full curb risers,
    // gutter walls, wheel rut slopes, and terraced banks watertight.
    let max_drop_q = Q(i64::from(MAX_DELTA_MM + MAX_COSMETIC_DELTA_MM) * Q_PER_MM);
    for (dx, dz) in [(-1i64, 0), (1, 0), (0, -1), (0, 1)] {
        let at = |line, along| {
            if dx == 0 {
                (along, line)
            } else {
                (line, along)
            }
        };
        let exposed_side = |line, along| {
            let (x, z) = at(line, along);
            let draw: DrawCell = cells[z * side + x]?;
            let nx = x as i64 + dx;
            let nz = z as i64 + dz;
            let neighbor = if (0..side as i64).contains(&nx) && (0..side as i64).contains(&nz) {
                cells[nz as usize * side + nx as usize].map(|c| (c.y, c.cell.base_y_q))
            } else {
                let px = (nx * stride as i64).clamp(-1, PATCH_SIDE);
                let pz = (nz * stride as i64).clamp(-1, PATCH_SIDE);
                resolve_single_cell(patch, road_field, px, pz)
                    .filter(|(c, _)| usable(*c))
                    .map(|(c, _)| {
                        (
                            render_cell_height(c, quant_mm.min(BORDER_MAX_QUANT_MM)),
                            c.base_y_q,
                        )
                    })
            };
            let bottom = match neighbor {
                Some((ny, n_base)) if n_base == draw.cell.base_y_q => ny,
                Some((ny, _)) => ny.max(draw.cell.base_y_q.saturating_sub(max_drop_q)),
                None => draw.cell.base_y_q,
            };
            (bottom < draw.y).then_some((draw, bottom))
        };
        for line in 0..side {
            let mut start = 0;
            while start < side {
                let Some((draw, bottom)) = exposed_side(line, start) else {
                    start += 1;
                    continue;
                };
                let mut end = start + 1;
                while end < side
                    && exposed_side(line, end).is_some_and(|(next, next_bottom)| {
                        bottom == next_bottom && same_top(draw, next)
                    })
                {
                    end += 1;
                }
                let (x0, z0) = at(line, start);
                let (x1, z1) = at(line + 1, end);
                let [x0, z0, x1, z1] = [x0, z0, x1, z1].map(|i| i as f32 * pitch);
                let lo = bottom.to_meters() as f32;
                let hi = draw.y.to_meters() as f32;
                let points = match (dx, dz) {
                    (-1, _) => [[x0, lo, z0], [x0, hi, z0], [x0, hi, z1], [x0, lo, z1]],
                    (1, _) => [[x1, lo, z1], [x1, hi, z1], [x1, hi, z0], [x1, lo, z0]],
                    (_, -1) => [[x0, lo, z0], [x1, lo, z0], [x1, hi, z0], [x0, hi, z0]],
                    _ => [[x1, lo, z1], [x0, lo, z1], [x0, hi, z1], [x1, hi, z1]],
                };
                let corner_blends = [draw.meta.blend; 4];
                mesh.quad(
                    patch,
                    road_field,
                    points,
                    [dx as f32, 0., dz as f32],
                    draw,
                    corner_blends,
                    budget,
                )?;
                start = end;
            }
        }
    }
    Some((mesh, cells))
}

impl PatchMesh {
    #[allow(clippy::too_many_arguments)]
    fn quad(
        &mut self,
        patch: &SurfacePatch,
        road_field: Option<&RoadSurfaceField<'_>>,
        points: [[f32; 3]; 4],
        normal: [f32; 3],
        draw: DrawCell,
        corner_blends: [u8; 4],
        triangle_budget: usize,
    ) -> Option<()> {
        if self.indices.len() / 3 + 2 > triangle_budget {
            return None;
        }
        let start = self.positions.len() as i32;
        let rgb = material_base_rgb(draw.cell.material, normal);
        let (c0, c1) = draw.cell.channels(normal, 0.).as_tuple();
        let uv2 = pack_uv2(draw.meta.kit_primary, draw.meta.kit_secondary);
        let seg_origin_s_m = road_s_segment_origin_m(draw.meta.s_m);
        for (idx, position) in points.into_iter().enumerate() {
            let [s_m, d_m] = project_corner_sd(
                patch,
                road_field,
                draw.meta.coord_owner,
                seg_origin_s_m,
                position,
                draw.meta.s_m,
                draw.meta.d_m,
            );
            let c2 = pack_custom2(s_m, d_m, draw.meta.zone, draw.meta.grade);
            self.positions.push(position);
            self.normals.push(normal);
            self.colors.push(pack_vertex_color(rgb, corner_blends[idx]));
            self.custom0.extend(c0);
            self.custom1.extend(c1);
            self.custom2.extend(c2);
            self.uv2.push(uv2);
        }
        self.indices
            .extend([start, start + 1, start + 2, start, start + 2, start + 3]);
        Some(())
    }
}

fn pack_collision_boxes(
    origin_mm: [i64; 2],
    slabs: &[StreetCollisionSpanRect],
) -> Vec<f32> {
    let mut out = Vec::with_capacity(slabs.len() * COLLISION_BOX_FLOATS);
    for slab in slabs {
        let x0_m = (slab.min_world_mm[0] - origin_mm[0]) as f32 * 0.001;
        let x1_m = (slab.max_world_mm[0] - origin_mm[0]) as f32 * 0.001;
        let z0_m = (slab.min_world_mm[1] - origin_mm[1]) as f32 * 0.001;
        let z1_m = (slab.max_world_mm[1] - origin_mm[1]) as f32 * 0.001;
        let lo_m = slab.lo_q.to_meters() as f32;
        let hi_m = slab.hi_q.to_meters() as f32;
        out.extend([
            0.5 * (x0_m + x1_m),
            0.5 * (lo_m + hi_m),
            0.5 * (z0_m + z1_m),
            (x1_m - x0_m).max(0.01),
            (hi_m - lo_m).max(0.01),
            (z1_m - z0_m).max(0.01),
            f32::from(slab.zone.as_u8()),
            f32::from(support_mode_to_u8(slab.mode)),
        ]);
    }
    out
}

/// Render a [`SurfacePatch`] into a versioned M1-05 [`PatchFrame`] with `CUSTOM2`/`UV2`
/// vertex ABI, true un-squashed elevation, scatter instances, and matching authoritative
/// structural collision slabs.
pub fn render_surface_patch(
    patch: &SurfacePatch,
    road_field: Option<&RoadSurfaceField<'_>>,
    seed: u64,
    budget: PatchBudget,
    road_grade_mask: u8,
) -> PatchFrame {
    let grid = resolve_patch_grid(patch, road_field);
    let (mesh, cells, stride, chosen_quant_mm) = MESH_TIERS
        .into_iter()
        .filter(|(stride, _)| *stride >= budget.stride)
        .find_map(|(stride, quant_mm)| {
            mesh_for_tier(
                patch,
                &grid.resolved_cells,
                &grid.meta_grid,
                road_field,
                stride,
                quant_mm,
                budget.triangles,
            )
            .map(|(mesh, cells)| (mesh, cells, stride, quant_mm))
        })
        .unwrap_or_else(|| (PatchMesh::default(), Vec::new(), 10, 4));

    let side = PATCH_SIDE as usize;
    let mut resolved_render_heights_m = Vec::with_capacity(side * side);
    for z in 0..side {
        for x in 0..side {
            let cell = grid.resolved_cells[z * side + x];
            if usable(cell) {
                let q = effective_quant_mm(x, z, stride, chosen_quant_mm);
                resolved_render_heights_m.push(render_cell_height(cell, q).to_meters() as f32);
            } else {
                resolved_render_heights_m.push(f32::NAN);
            }
        }
    }

    let border_quant = chosen_quant_mm.min(BORDER_MAX_QUANT_MM);
    let sample_halo_height_m = |hx: i64, hz: i64| -> f32 {
        resolve_single_cell(patch, road_field, hx, hz)
            .filter(|(c, _)| usable(*c))
            .map_or(f32::NAN, |(c, _)| {
                render_cell_height(c, border_quant).to_meters() as f32
            })
    };
    let mut halo_west_heights_m = Vec::with_capacity(side);
    let mut halo_east_heights_m = Vec::with_capacity(side);
    let mut halo_north_heights_m = Vec::with_capacity(side);
    let mut halo_south_heights_m = Vec::with_capacity(side);
    for k in 0..PATCH_SIDE {
        halo_west_heights_m.push(sample_halo_height_m(-1, k));
        halo_east_heights_m.push(sample_halo_height_m(PATCH_SIDE, k));
        halo_north_heights_m.push(sample_halo_height_m(k, -1));
        halo_south_heights_m.push(sample_halo_height_m(k, PATCH_SIDE));
    }

    let (min_height_m, max_height_m, height_span_m) = if mesh.positions.is_empty() {
        (0.0, 0.0, 0.0)
    } else {
        let mut min_y = f32::INFINITY;
        let mut max_y = f32::NEG_INFINITY;
        for pos in &mesh.positions {
            min_y = min_y.min(pos[1]);
            max_y = max_y.max(pos[1]);
        }
        (min_y, max_y, (max_y - min_y).max(0.0))
    };

    let (collision_slabs, collision_report) = match build_street_collision_patch_with_overrides(
        patch,
        Some(&grid.resolved_cells),
        SURFACE_PATCH_COLLISION_OWNER_ID,
    ) {
        Ok(col_patch) => {
            let slabs: Vec<StreetCollisionSpanRect> = col_patch
                .merged_colliders
                .into_iter()
                .filter(|s| !s.material.is_air() && s.hi_q > s.lo_q)
                .collect();
            (slabs, col_patch.report)
        }
        Err(_) => (Vec::new(), StreetCollisionReport::default()),
    };
    let collision_boxes = pack_collision_boxes(patch.origin_mm, &collision_slabs);

    let mut frame = PatchFrame {
        material_layout_version: SURFACE_LAYOUT_VERSION,
        pitch_mm: patch.pitch_mm,
        mesh,
        stride,
        road_grade_mask,
        grass: Vec::new(),
        gravel: Vec::new(),
        decal_position: None,
        road_cells: 0,
        paved_cells: 0,
        protected_cells: 0,
        stamp_cells: 0,
        zone_counts: [0; SurfaceZone::COUNT],
        min_height_m,
        max_height_m,
        height_span_m,
        min_structural_delta_mm: i16::MAX,
        max_structural_delta_mm: i16::MIN,
        structural_relief_span_mm: 0,
        collision_slabs,
        collision_boxes,
        collision_report,
        ownership_report: grid.ownership_report,
        base_slab_clip_mask: grid.base_slab_clip_mask,
        owner_kinds: grid.owner_kinds,
        resolved_render_heights_m,
        halo_west_heights_m,
        halo_east_heights_m,
        halo_north_heights_m,
        halo_south_heights_m,
    };

    let mut saw_usable = false;
    for z in 0..side {
        for x in 0..side {
            let idx = z * side + x;
            let cell = grid.resolved_cells[idx];
            let meta = grid.meta_grid[idx];
            frame.zone_counts[meta.zone.as_u8() as usize] += 1;
            frame.road_cells += usize::from(cell.flags & SurfaceCell::ROAD != 0);
            frame.paved_cells += usize::from(cell.flags & SurfaceCell::PAVED != 0);
            frame.protected_cells += usize::from(!usable(cell));
            frame.stamp_cells += usize::from(cell.flags & SurfaceCell::STAMP != 0);
            if usable(cell) {
                saw_usable = true;
                frame.min_structural_delta_mm =
                    frame.min_structural_delta_mm.min(cell.structural_delta_mm);
                frame.max_structural_delta_mm =
                    frame.max_structural_delta_mm.max(cell.structural_delta_mm);
            }
        }
    }
    if saw_usable {
        frame.structural_relief_span_mm =
            i32::from(frame.max_structural_delta_mm) - i32::from(frame.min_structural_delta_mm);
    } else {
        frame.min_structural_delta_mm = 0;
        frame.max_structural_delta_mm = 0;
        frame.structural_relief_span_mm = 0;
    }

    if !cells.is_empty() {
        scatter(patch, &grid.resolved_cells, &cells, seed, budget, &mut frame);
    }
    frame
}

#[inline]
fn gravel_eligible(cell: SurfaceCell, draw: DrawCell) -> bool {
    if !usable(cell)
        || cell.flags & (SurfaceCell::PAVED | SurfaceCell::STAMP) != 0
        || draw.meta.zone.is_hardscape()
    {
        return false;
    }
    // Never sprinkle loose gravel on urban commercial/ceremonial corridors, plazas, or greenbelts.
    if !matches!(
        draw.meta.owner.kind,
        SurfaceOwnerKind::WildernessRoad | SurfaceOwnerKind::NaturalTerrain
    ) {
        return false;
    }
    if matches!(
        draw.meta.grade,
        Some(RoadGrade::Ceremonial | RoadGrade::Commercial | RoadGrade::Residential)
    ) {
        return false;
    }
    matches!(cell.material, Mat::SCREE | Mat::SOIL)
        && (draw.meta.zone == SurfaceZone::Shoulder
            || cell.material == Mat::SCREE
            || (cell.flags & SurfaceCell::ROAD != 0 && draw.meta.drainage_bias > 0.05))
}

fn scatter(
    patch: &SurfacePatch,
    resolved_cells: &[SurfaceCell],
    cells: &[Option<DrawCell>],
    seed: u64,
    budget: PatchBudget,
    frame: &mut PatchFrame,
) {
    let stride = frame.stride;
    let side = PATCH_SIDE as usize / stride;
    let full_side = PATCH_SIDE as usize;
    let [origin_x, origin_z] = patch.origin_mm.map(|v| v / i64::from(patch.pitch_mm));
    let cell_at = |ix: i64, iz: i64| -> Option<SurfaceCell> {
        if (0..PATCH_SIDE).contains(&ix) && (0..PATCH_SIDE).contains(&iz) {
            Some(resolved_cells[iz as usize * full_side + ix as usize])
        } else {
            patch.cell(ix, iz)
        }
    };

    let mut grass_candidates: Vec<(u64, [f32; 3])> = Vec::new();
    let mut gravel_candidates: Vec<(u64, [f32; 3], u8)> = Vec::new();
    let mut decal = None;

    // 1. Grass tufts (organic verge encroachment on natural/greenbelt/outer shoulder) + road decal.
    for bz in (0..PATCH_SIDE).step_by(8) {
        for bx in (0..PATCH_SIDE).step_by(8) {
            let key = hash_cell(seed, 0x6048, origin_x + bx, origin_z + bz, 0);
            let x = bx + 1 + ((key >> 8) & 3) as i64;
            let z = bz + 1 + ((key >> 11) & 3) as i64;
            let Some(cell) = cell_at(x, z).filter(|c| usable(*c)) else {
                continue;
            };
            let Some(draw) = cells[(z as usize / stride) * side + x as usize / stride] else {
                continue;
            };
            let y = draw.y.to_meters() as f32;
            let position = [(x as f32 + 0.5) * PITCH, y, (z as f32 + 0.5) * PITCH];
            let verge_soil_ok = draw.meta.zone == SurfaceZone::Shoulder
                && cell.material == Mat::SOIL
                && draw.meta.blend >= 135;
            let grass = draw.cell.grass_allowed()
                && !draw.meta.zone.is_hardscape()
                && (matches!(
                    cell.material,
                    Mat::GRASS_MEADOW | Mat::FOREST_DUFF | Mat::FOLIAGE
                ) || verge_soil_ok)
                && (z - 1..=z + 1).all(|iz| {
                    (x - 1..=x + 1).all(|ix| {
                        cell_at(ix, iz).is_some_and(|c| {
                            // Reject cliffs/retaining drops (> 30 mm across 50 mm cell) while
                            // allowing natural grass verge encroachment on sloped hillsides.
                            usable(c)
                                && allows_patch_grass(c)
                                && c.base_y_q.abs_diff(cell.base_y_q) <= 60
                        })
                    })
                });
            if grass {
                grass_candidates.push((key, position));
            }

            let can_mark = budget.decal
                && cell.flags & SurfaceCell::ROAD != 0
                && cell.coverage == 255
                && (7..PATCH_SIDE - 7).contains(&x)
                && (7..PATCH_SIDE - 7).contains(&z)
                && (z - 5..=z + 5).all(|iz| {
                    (x - 5..=x + 5).all(|ix| {
                        cell_at(ix, iz).is_some_and(|c| {
                            usable(c) && c.coverage >= 180 && c.base_y_q == cell.base_y_q
                        })
                    })
                });
            if can_mark && decal.is_none_or(|(old, _)| key < old) {
                decal = Some((key, position));
            }
        }
    }

    // 2. Cause-driven clustered & partially embedded shoulder gravel wash pockets
    //    (1.2 m macro pocket grid -> 3..5 tightly clustered multi-scale pebbles per active pocket,
    //    eliminating uniform grid scatter cubes!).
    let patch_ox_m = patch.origin_mm[0] as f64 * 0.001;
    let patch_oz_m = patch.origin_mm[1] as f64 * 0.001;
    for pz in (0..PATCH_SIDE).step_by(24) {
        for px in (0..PATCH_SIDE).step_by(24) {
            let pkey = hash_cell(seed, 0x71c3, origin_x + px, origin_z + pz, 0);
            let ax = (px + 4 + ((pkey >> 6) % 16) as i64).min(PATCH_SIDE - 1);
            let az = (pz + 4 + ((pkey >> 14) % 16) as i64).min(PATCH_SIDE - 1);
            let Some(anchor_cell) = cell_at(ax, az) else {
                continue;
            };
            let Some(anchor_draw) = cells[(az as usize / stride) * side + ax as usize / stride]
            else {
                continue;
            };
            if !gravel_eligible(anchor_cell, anchor_draw) {
                continue;
            }
            let wx = patch_ox_m + (ax as f64 + 0.5) * f64::from(PITCH);
            let wz = patch_oz_m + (az as f64 + 0.5) * f64::from(PITCH);
            let pocket_field = noise(seed ^ 0x90a1, wx * 0.55, wz * 0.55);
            let wash_bonus = if anchor_cell.material == Mat::SCREE {
                0.28
            } else {
                0.0
            } + if anchor_draw.meta.zone == SurfaceZone::Shoulder {
                0.14
            } else {
                -0.12
            } + 0.20 * f64::from(anchor_draw.meta.drainage_bias);
            let activation_prob = (0.34 + 0.24 * pocket_field + wash_bonus).clamp(0.08, 0.78);
            if u64_to_unit_f64(pkey.rotate_right(17)) > activation_prob {
                continue;
            }

            let cluster_size: usize = 3 + ((pkey >> 24) % 3) as usize; // 3..=5 pebbles per pocket
            let anchor_lx = (ax as f32 + 0.5) * PITCH;
            let anchor_lz = (az as f32 + 0.5) * PITCH;
            for sub in 0..cluster_size {
                let skey = hash_cell(
                    seed,
                    0x71c5,
                    origin_x + ax,
                    origin_z + az,
                    sub as u64 + 1,
                );
                let (ox, oz, tier) = if sub == 0 {
                    (0.0_f32, 0.0_f32, 0_u8) // Larger anchor pebble at pocket core
                } else {
                    let angle = std::f32::consts::TAU
                        * u64_to_unit_f64(skey.rotate_left(9)) as f32;
                    let radius = 0.055 + 0.145 * u64_to_unit_f64(skey.rotate_right(13)) as f32;
                    (angle.cos() * radius, angle.sin() * radius, 1_u8)
                };
                let lx = (anchor_lx + ox).clamp(0.02, (PATCH_METERS as f32) - 0.02);
                let lz = (anchor_lz + oz).clamp(0.02, (PATCH_METERS as f32) - 0.02);
                let gx = ((lx / PITCH).floor() as i64).clamp(0, PATCH_SIDE - 1);
                let gz = ((lz / PITCH).floor() as i64).clamp(0, PATCH_SIDE - 1);
                let Some(gcell) = cell_at(gx, gz) else {
                    continue;
                };
                let Some(gdraw) = cells[(gz as usize / stride) * side + gx as usize / stride]
                else {
                    continue;
                };
                if !gravel_eligible(gcell, gdraw) {
                    continue;
                }
                let gy = gdraw.y.to_meters() as f32;
                gravel_candidates.push((pkey ^ (sub as u64), [lx, gy, lz], tier));
            }
        }
    }

    grass_candidates.sort_unstable_by_key(|(key, _)| *key);
    for (key, pos) in grass_candidates {
        if frame.grass.len() / INSTANCE_FLOATS < budget.grass {
            write_grass_instance(&mut frame.grass, key, pos);
        }
    }
    gravel_candidates.sort_unstable_by_key(|(key, _, _)| *key);
    for (key, pos, tier) in gravel_candidates {
        if frame.gravel.len() / INSTANCE_FLOATS < budget.gravel {
            write_pebble_instance(&mut frame.gravel, key, pos, tier);
        }
    }
    frame.decal_position = decal.map(|(_, position)| position);
}

fn write_grass_instance(output: &mut Vec<f32>, key: u64, [x, y, z]: [f32; 3]) {
    let scale = u64_to_unit_f64(key.rotate_right(21)) as f32;
    let sx = 0.038 + 0.028 * scale;
    let sy = 0.075 + 0.085 * scale;
    let sz = 0.032 + 0.024 * scale;
    let color = [0.27 + 0.08 * scale, 0.37 + 0.10 * scale, 0.18 + 0.04 * scale, 1.];
    let (sin, cos) =
        (std::f32::consts::TAU * u64_to_unit_f64(key.rotate_left(11)) as f32).sin_cos();
    // MultiMesh TRANSFORM_3D buffer: row-major Basis, translation in the
    // last column, followed by RGBA. Unit grass tuft is centred at Y=0 -> base at y.
    output.extend([
        cos * sx,
        0.,
        sin * sz,
        x,
        0.,
        sy,
        0.,
        y + sy * 0.5,
        -sin * sx,
        0.,
        cos * sz,
        z,
    ]);
    output.extend(color);
}

fn write_pebble_instance(output: &mut Vec<f32>, key: u64, [x, y, z]: [f32; 3], tier: u8) {
    let s1 = u64_to_unit_f64(key.rotate_right(21)) as f32;
    let s2 = u64_to_unit_f64(key.rotate_right(33)) as f32;
    let s3 = u64_to_unit_f64(key.rotate_left(19)) as f32;
    // Flattened multi-scale river/crushed pebbles (sy / min(sx, sz) strictly <= 0.50),
    // partially embedded ~34% into the shoulder earth (center_y = y + 0.16 * sy).
    let (sx, sz) = if tier == 0 {
        (0.044 + 0.032 * s1, 0.036 + 0.028 * s2)
    } else {
        (0.018 + 0.024 * s1, 0.016 + 0.020 * s2)
    };
    let sy = sx.min(sz) * (0.34 + 0.15 * s3);
    let shade = 0.38 + 0.16 * s1;
    let warmth = 0.04 * (s2 - 0.5);
    let color = [
        (shade + 0.05 + warmth).clamp(0.24, 0.64),
        (shade + 0.01).clamp(0.22, 0.58),
        (shade - 0.04 - warmth).clamp(0.18, 0.52),
        1.,
    ];

    let yaw = std::f32::consts::TAU * u64_to_unit_f64(key.rotate_left(11)) as f32;
    let pitch = 0.24 * (u64_to_unit_f64(key.rotate_right(7)) as f32 - 0.5);
    let roll = 0.24 * (u64_to_unit_f64(key.rotate_left(27)) as f32 - 0.5);
    let (syaw, cyaw) = yaw.sin_cos();
    let (sp, cp) = pitch.sin_cos();
    let (sr, cr) = roll.sin_cos();

    // Rotation R = Ry(yaw) * Rx(pitch) * Rz(roll), column-scaled by (sx, sy, sz).
    let m00 = (cyaw * cr + syaw * sp * sr) * sx;
    let m01 = (-cyaw * sr + syaw * sp * cr) * sy;
    let m02 = (syaw * cp) * sz;
    let m10 = (cp * sr) * sx;
    let m11 = (cp * cr) * sy;
    let m12 = (-sp) * sz;
    let m20 = (-syaw * cr + cyaw * sp * sr) * sx;
    let m21 = (syaw * sr + cyaw * sp * cr) * sy;
    let m22 = (cyaw * cp) * sz;

    // Unit pebble mesh spans [-0.5, +0.5] in Y; seating center at y + 0.16 * sy embeds
    // the lower ~34% into the shoulder earth and keeps exposed cap flush & grounded.
    let center_y = y + sy * 0.16;
    output.extend([
        m00, m01, m02, x,
        m10, m11, m12, center_y,
        m20, m21, m22, z,
    ]);
    output.extend(color);
}

#[cfg(test)]
mod tests {
    use super::super::columns::{RoadPointQ, RoadTransitionProfile};
    use super::super::surface_layout::verify_surface_mesh_abi;
    use super::*;

    #[test]
    fn six_wear_profiles_use_the_solved_carriageway_class() {
        for (width, kind, grade) in [
            (14., StreetKind::MainAxis, RoadGrade::Ceremonial),
            (8., StreetKind::NormalStreet, RoadGrade::Commercial),
            (5.5, StreetKind::NormalStreet, RoadGrade::Residential),
            (4., StreetKind::NormalStreet, RoadGrade::Post),
            (2.5, StreetKind::NormalStreet, RoadGrade::Rural),
            (1.2, StreetKind::NormalStreet, RoadGrade::Trail),
        ] {
            let mut road = RoadSection::new_surface(
                "surveyed",
                vec![
                    RoadPointQ::from_meters(-5., 10., 3.).unwrap(),
                    RoadPointQ::from_meters(15., 10., 3.).unwrap(),
                ],
                super::super::meters_to_q(width).unwrap(),
                RoadTransitionProfile::GrassSlope,
            );
            road.kind = kind;
            let (roads, bit) = local_roads(&[road], patch_bounds([0, 0])).unwrap();
            assert_eq!(bit, 1 << grade as u8);
            let field = SurfaceField {
                seed: 31,
                roads: &roads,
                ..Default::default()
            };
            let left = field.sample(
                PointQ::from_meters(4., 3.).unwrap(),
                SurfaceBase {
                    y_q: Q(20_000),
                    material: Mat::COBBLE,
                    moisture: 190,
                    masks: SurfaceMasks::default(),
                },
            );
            assert_eq!(left.coverage, 255);
            assert!(left.flags & SurfaceCell::ROAD != 0);
            if left.flags & SurfaceCell::PAVED != 0 {
                assert!(!left.grass_allowed());
                assert_eq!(left.channels(UP, 0.).custom1[0], 0.0);
            }
        }
    }

    #[test]
    fn atlas_apron_enables_the_surveyed_post_road_outside_the_pilot() {
        let mut roads = Vec::new();
        let mut mask = 0;
        append_atlas_routes([-176., -352., -168., -344.], &mut roads, &mut mask).unwrap();
        assert!(roads.is_empty());
        append_atlas_routes([-1664., -592., -1656., -584.], &mut roads, &mut mask).unwrap();
        assert_eq!(mask, 1 << RoadGrade::Post as u8);
        let field = SurfaceField {
            seed: 31,
            roads: &roads,
            ..Default::default()
        };
        let base = SurfaceBase {
            y_q: Q(64_000),
            material: Mat::GRASS_MEADOW,
            moisture: 190,
            masks: SurfaceMasks::default(),
        };
        let road_cell = field.sample(PointQ::from_meters(-1659.75, -590.25).unwrap(), base);
        let verge_cell = field.sample(PointQ::from_meters(-1659.75, -580.25).unwrap(), base);
        assert_eq!(road_cell.coverage, 255);
        assert!(road_cell.flags & SurfaceCell::ROAD != 0);
        assert_eq!(verge_cell.flags & SurfaceCell::ROAD, 0);
    }

    #[test]
    fn five_cm_mesh_preserves_real_relief_abi_and_grass_rules() {
        use super::super::stamp_blend::SurfaceStamp;

        let stamp = SurfaceStamp::from_json(
            &serde_json::json!({
                "schemaVersion": 1,
                "sourceAssetId": "grass_bed_under_stone",
                "scaleSemantic": "world_scale",
                "previewOnlyMesh": false,
                "axisXZ": [0, 1],
                "referenceYM": 0,
                "grid": {"originXM": -1, "originZM": -1, "cellSizeM": 0.05, "width": 40, "depth": 40},
                "heightDeltaMm": vec![55; 1600],
                "coverage": vec![1; 1600],
                "semanticMaterialIds": vec![Mat::FOLIAGE.raw(); 1600],
            })
            .to_string(),
        )
        .unwrap();
        let anchor = PointQ::from_meters(6., 3.).unwrap();
        let placements = [StampPlacement::new(&stamp, anchor, [0., 1.], 1, 0).unwrap()];
        let field = SurfaceField {
            seed: 81,
            stamps: &placements,
            ..Default::default()
        };
        let patch = SurfacePatch::generate([0, 0], &field, |p| {
            let [x, z] = p.to_meters();
            Ok(SurfaceBase {
                y_q: Q(36_000),
                material: if x < 4. { Mat::TILE } else { Mat::GRASS_MEADOW },
                moisture: 180,
                masks: SurfaceMasks {
                    water: z >= 7.,
                    ..Default::default()
                },
            })
        })
        .unwrap();
        let frame = render_surface_patch(
            &patch,
            None,
            81,
            PatchBudget {
                stride: 1,
                triangles: 12_000,
                grass: 192,
                gravel: 128,
                decal: false,
            },
            0,
        );
        assert_eq!(frame.material_layout_version, SURFACE_LAYOUT_VERSION);
        assert_eq!(frame.mesh.layout_version, SURFACE_LAYOUT_VERSION);
        assert_eq!(frame.stride, 1);
        assert!(frame.mesh.indices.len() > 6 && frame.mesh.indices.len() / 3 <= 12_000);
        assert!(frame.mesh.normals.iter().any(|n| n[1] == 0.0));
        assert!(frame.paved_cells > 0 && frame.protected_cells > 0);
        assert!(frame.stamp_cells > 0);
        assert!(!frame.collision_slabs.is_empty());
        assert_eq!(
            frame.collision_boxes.len(),
            frame.collision_slabs.len() * COLLISION_BOX_FLOATS
        );
        verify_surface_mesh_abi(
            frame.mesh.positions.len(),
            &frame.mesh.indices,
            &frame.mesh.colors,
            &frame.mesh.custom0,
            &frame.mesh.custom1,
            &frame.mesh.custom2,
            &frame.mesh.uv2,
        )
        .expect("v2 mesh ABI valid");

        // Real structural relief escapes the legacy 1-14 mm squash while staying within ±312 mm.
        assert!(
            frame.height_span_m >= 0.05,
            "real terraced + stamped relief span ({:.4} m) must not be squashed to 1-14 mm",
            frame.height_span_m
        );
        assert!(patch.cell(120, 60).unwrap().grass_allowed());
        let grid = resolve_patch_grid(&patch, None);
        let stamp_cell = reduced_cell(&grid.resolved_cells, &grid.meta_grid, 120, 60, 1, 1).unwrap();
        assert_eq!(stamp_cell.cell.channels(UP, 0.).custom1[0], 0.);
        assert!(!frame.grass.is_empty());
        for vertex in &frame.mesh.positions {
            assert!((17.68..=18.32).contains(&vertex[1]));
            assert!(vertex[2] <= 7.00001);
        }
        for (position, channels) in frame
            .mesh
            .positions
            .iter()
            .zip(frame.mesh.custom1.chunks_exact(4))
        {
            if position[0] < 3.9999 {
                assert_eq!(channels[0], 0.);
            }
        }
        for grass in frame.grass.chunks_exact(INSTANCE_FLOATS) {
            assert!(grass[3] >= 4.0 && grass[11] < 7.0);
            assert!((17.68..=18.32).contains(&(grass[7] - grass[5] * 0.5)));
            let x = (grass[3] / PITCH).floor() as i64;
            let z = (grass[11] / PITCH).floor() as i64;
            for iz in z - 1..=z + 1 {
                for ix in x - 1..=x + 1 {
                    assert_eq!(patch.cell(ix, iz).unwrap().flags & SurfaceCell::STAMP, 0);
                }
            }
        }
        let tight = render_surface_patch(
            &patch,
            None,
            81,
            PatchBudget {
                stride: 1,
                triangles: 1024,
                grass: 3,
                gravel: 3,
                decal: false,
            },
            0,
        );
        assert!(tight.stride > 1);
        assert!(!tight.mesh.positions.is_empty());
        assert!(tight.mesh.indices.len() / 3 <= 1024);
        assert!(tight.grass.len() / INSTANCE_FLOATS <= 3);
    }
}
