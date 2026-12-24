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

use super::columns::{RoadPointQ, RoadSection, RoadTransitionProfile};
use super::habitat::{hash_cell, u64_to_unit_f64};
use super::mesher::material_base_rgb;
use super::micro_surface::{
    MAX_COSMETIC_DELTA_MM, MAX_DELTA_MM, PATCH_SIDE, SurfaceBase, SurfaceCell, SurfaceField,
    SurfaceMasks, SurfacePatch,
};
use super::pipeline::{ReliefWorldPipeline, SiteSolutionV7, world_xz_to_tile};
use super::road_detail::{DetailedRoad, RoadGrade};
use super::stamp_blend::StampPlacement;
use super::street_collision::{
    StreetCollisionReport, StreetCollisionSpanRect, build_street_collision_patch,
};
use super::street_section::{RoadSurfaceField, RoadSurfaceSample, SurfaceZone, road_sample_flags};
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
/// - `(1, 5)` / `(1, 10)` keeps full 50 mm XZ resolution (`stride = 1`) on busy curved
///   urban tiles while preserving 100-150 mm curbs and -50..-100 mm gutters within budget.
/// - `(2, 5)`, `(2, 10)`, `(5, 10)`, `(10, 25)` provide bounded LOD fallback for outer/Low rings.
const MESH_TIERS: [(usize, i32); 7] = [(1, 1), (1, 5), (1, 10), (2, 5), (2, 10), (5, 10), (10, 25)];
const UP: [f32; 3] = [0., 1., 0.];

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
        let pad = detailed.total_half_width_m().max(section.width_q.to_meters() * 0.5 + 2.5) + 0.1;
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
        let pad = route.width_m * 0.5 + 2.5;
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

fn sample_road_with_owner(
    field: &RoadSurfaceField<'_>,
    point: PointQ,
) -> Option<(RoadSurfaceSample, CoordOwner)> {
    let best_road = field
        .roads
        .iter()
        .enumerate()
        .filter_map(|(idx, road)| {
            Some((
                idx,
                road.sample(field.seed, point, field.layer, field.moisture)?,
            ))
        })
        .max_by(|(_, a), (_, b)| {
            a.protected
                .cmp(&b.protected)
                .then_with(|| a.weight.total_cmp(&b.weight))
                .then_with(|| b.grade.cmp(&a.grade))
                .then_with(|| a.owner.cmp(&b.owner))
        })
        .map(|(idx, detail)| (detail.into_surface_sample(), CoordOwner::Road(idx)));

    let best_special = field
        .special_zones
        .iter()
        .enumerate()
        .filter_map(|(idx, zone)| {
            Some((
                zone.priority,
                zone.sample(field.seed, point, field.layer)?,
                CoordOwner::SpecialZone(idx),
            ))
        })
        .max_by_key(|(priority, _, _)| *priority)
        .map(|(_, sample, owner)| (sample, owner));

    match (best_road, best_special) {
        (Some(road), Some(special)) => {
            if road.0.has_flag(road_sample_flags::PROTECTED) {
                Some(road)
            } else if special.0.has_flag(road_sample_flags::PROTECTED)
                || matches!(
                    special.0.zone,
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

fn build_cell_meta_grid(
    patch: &SurfacePatch,
    road_field: Option<&RoadSurfaceField<'_>>,
) -> Vec<CellMeta> {
    let side = PATCH_SIDE as usize;
    let mut out = Vec::with_capacity(side * side);
    let pitch_q = i64::from(patch.pitch_mm) * Q_PER_MM;
    let origin_x_q = patch.origin_mm[0] * Q_PER_MM;
    let origin_z_q = patch.origin_mm[1] * Q_PER_MM;
    let half_pitch_q = pitch_q / 2;

    for z in 0..PATCH_SIDE {
        let pz_q = origin_z_q + z * pitch_q + half_pitch_q;
        for x in 0..PATCH_SIDE {
            let cell = patch
                .cell(x, z)
                .expect("owned cell within 0..PATCH_SIDE must exist");
            let px_q = origin_x_q + x * pitch_q + half_pitch_q;
            let p = PointQ::from_raw(px_q, pz_q);

            if let Some(rf) = road_field {
                if let Some((sample, owner)) = sample_road_with_owner(rf, p) {
                    let use_sample = cell.flags & SurfaceCell::ROAD != 0
                        || sample.has_flag(road_sample_flags::LOCAL_COORD_DOMAIN);
                    if use_sample {
                        let zone = if cell.zone != SurfaceZone::Natural {
                            cell.zone
                        } else {
                            sample.zone
                        };
                        out.push(CellMeta {
                            zone,
                            grade: Some(sample.grade),
                            kit_primary: sanitize_kit_id(sample.kit_primary),
                            kit_secondary: sanitize_kit_id(sample.kit_secondary),
                            blend: sample.blend,
                            s_m: sample.s_mm as f64 * 0.001,
                            d_m: sample.d_mm as f64 * 0.001,
                            coord_owner: owner,
                        });
                        continue;
                    }
                }
            }

            let (kit_primary, kit_secondary, blend) = default_kits_for_cell(cell);
            out.push(CellMeta {
                zone: cell.zone,
                grade: None,
                kit_primary: sanitize_kit_id(kit_primary),
                kit_secondary: sanitize_kit_id(kit_secondary),
                blend,
                s_m: 0.0,
                d_m: 0.0,
                coord_owner: CoordOwner::None,
            });
        }
    }
    out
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

fn reduced_cell(
    patch: &SurfacePatch,
    meta_grid: &[CellMeta],
    x: usize,
    z: usize,
    stride: usize,
    quant_mm: i32,
) -> Option<DrawCell> {
    let side = PATCH_SIDE as usize;
    let cx = x + stride / 2;
    let cz = z + stride / 2;
    let mut cell = patch.cell(cx as i64, cz as i64)?;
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
                let adjacent = patch.cell((x + dx) as i64, (z + dz) as i64)?;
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
        y: render_cell_height(cell, quant_mm),
        meta,
    })
}

#[inline]
fn same_top(left: DrawCell, right: DrawCell) -> bool {
    left.merge_key().can_merge_with(right.merge_key())
}

fn mesh_for_tier(
    patch: &SurfacePatch,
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
                patch,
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
                patch
                    .cell(px, pz)
                    .filter(|c| usable(*c))
                    .map(|c| (render_cell_height(c, quant_mm), c.base_y_q))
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
    let meta_grid = build_cell_meta_grid(patch, road_field);
    let (mesh, cells, stride) = MESH_TIERS
        .into_iter()
        .filter(|(stride, _)| *stride >= budget.stride)
        .find_map(|(stride, quant_mm)| {
            mesh_for_tier(patch, &meta_grid, road_field, stride, quant_mm, budget.triangles)
                .map(|(mesh, cells)| (mesh, cells, stride))
        })
        .unwrap_or_else(|| (PatchMesh::default(), Vec::new(), 10));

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

    let (collision_slabs, collision_report) =
        match build_street_collision_patch(patch, SURFACE_PATCH_COLLISION_OWNER_ID) {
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
    };

    let side = PATCH_SIDE as usize;
    let mut saw_usable = false;
    for z in 0..PATCH_SIDE {
        for x in 0..PATCH_SIDE {
            if let Some(cell) = patch.cell(x, z) {
                let meta = meta_grid[z as usize * side + x as usize];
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
        scatter(patch, &cells, seed, budget, &mut frame);
    }
    frame
}

fn scatter(
    patch: &SurfacePatch,
    cells: &[Option<DrawCell>],
    seed: u64,
    budget: PatchBudget,
    frame: &mut PatchFrame,
) {
    let stride = frame.stride;
    let side = PATCH_SIDE as usize / stride;
    let [origin_x, origin_z] = patch.origin_mm.map(|v| v / i64::from(patch.pitch_mm));
    let mut candidates = Vec::new();
    let mut decal = None;
    // 0.4 m bins place at most one tuft or gravel fragment per bin.
    // World-space hashing preserves positions as neighboring tiles stream.
    for bz in (0..PATCH_SIDE).step_by(8) {
        for bx in (0..PATCH_SIDE).step_by(8) {
            let key = hash_cell(seed, 0x6048, origin_x + bx, origin_z + bz, 0);
            let x = bx + 1 + ((key >> 8) & 3) as i64;
            let z = bz + 1 + ((key >> 11) & 3) as i64;
            let Some(cell) = patch.cell(x, z).filter(|c| usable(*c)) else {
                continue;
            };
            let Some(draw) = cells[(z as usize / stride) * side + x as usize / stride] else {
                continue;
            };
            let y = draw.y.to_meters() as f32;
            let position = [(x as f32 + 0.5) * PITCH, y, (z as f32 + 0.5) * PITCH];
            let grass = draw.cell.grass_allowed()
                && !draw.meta.zone.is_hardscape()
                && matches!(
                    cell.material,
                    Mat::GRASS_MEADOW | Mat::FOREST_DUFF | Mat::FOLIAGE
                )
                && (z - 1..=z + 1).all(|iz| {
                    (x - 1..=x + 1).all(|ix| {
                        patch.cell(ix, iz).is_some_and(|c| {
                            usable(c) && allows_patch_grass(c) && c.base_y_q == cell.base_y_q
                        })
                    })
                });
            let gravel = matches!(cell.material, Mat::SCREE | Mat::SOIL | Mat::FOREST_DUFF)
                && (cell.flags & SurfaceCell::PAVED == 0)
                && (cell.flags & SurfaceCell::ROAD != 0 || cell.material == Mat::SCREE);
            if grass || gravel {
                candidates.push((key, grass, position));
            }
            let can_mark = budget.decal
                && cell.flags & SurfaceCell::ROAD != 0
                && cell.coverage == 255
                && (7..PATCH_SIDE - 7).contains(&x)
                && (7..PATCH_SIDE - 7).contains(&z)
                && (z - 5..=z + 5).all(|iz| {
                    (x - 5..=x + 5).all(|ix| {
                        patch.cell(ix, iz).is_some_and(|c| {
                            usable(c) && c.coverage >= 180 && c.base_y_q == cell.base_y_q
                        })
                    })
                });
            if can_mark && decal.is_none_or(|(old, _)| key < old) {
                decal = Some((key, position));
            }
        }
    }
    candidates.sort_unstable_by_key(|(key, _, _)| *key);
    for (key, grass, pos) in candidates {
        let (buffer, limit) = if grass {
            (&mut frame.grass, budget.grass)
        } else {
            (&mut frame.gravel, budget.gravel)
        };
        if buffer.len() / INSTANCE_FLOATS < limit {
            write_instance(buffer, key, pos, grass);
        }
    }
    frame.decal_position = decal.map(|(_, position)| position);
}

fn write_instance(output: &mut Vec<f32>, key: u64, [x, y, z]: [f32; 3], grass: bool) {
    let scale = u64_to_unit_f64(key.rotate_right(21)) as f32;
    let (sx, sy, sz, color) = if grass {
        (
            0.035 + 0.026 * scale,
            0.075 + 0.085 * scale,
            0.014 + 0.01 * scale,
            [0.28 + 0.08 * scale, 0.38 + 0.10 * scale, 0.19, 1.],
        )
    } else {
        (
            0.023 + 0.03 * scale,
            0.012 + 0.019 * scale,
            0.02 + 0.022 * scale,
            [
                0.45 + 0.13 * scale,
                0.40 + 0.14 * scale,
                0.34 + 0.14 * scale,
                1.,
            ],
        )
    };
    let (sin, cos) =
        (std::f32::consts::TAU * u64_to_unit_f64(key.rotate_left(11)) as f32).sin_cos();
    // MultiMesh TRANSFORM_3D buffer: row-major Basis, translation in the
    // last column, followed by RGBA. Unit primitives are centred at Y=0.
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
        let meta_grid = build_cell_meta_grid(&patch, None);
        let stamp_cell = reduced_cell(&patch, &meta_grid, 120, 60, 1, 1).unwrap();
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
