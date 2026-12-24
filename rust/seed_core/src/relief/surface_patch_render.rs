//! Render packets for the near-field Phase 1 raster. Keep sampling and meshing
//! independent of Godot, including the native MultiMesh transform layout.

use std::collections::BTreeMap;
use std::sync::Arc;

use super::columns::{RoadPointQ, RoadSection, RoadTransitionProfile};
use super::habitat::{hash_cell, u64_to_unit_f64};
use super::mesher::material_base_rgb;
use super::micro_surface::{
    MAX_DELTA_MM, PATCH_SIDE, SurfaceBase, SurfaceCell, SurfaceField, SurfaceMasks, SurfacePatch,
};
use super::pipeline::{ReliefWorldPipeline, SiteSolutionV7, world_xz_to_tile};
use super::road_detail::{DetailedRoad, RoadGrade};
use super::stamp_blend::StampPlacement;
use super::{
    ColumnTile, PointQ, Q, ReliefMaterialId as Mat, SiteError, SpanFlags, StreetKind,
    V07_WALKABLE_VISUAL_ERROR_MAX_Q, meters_to_q, point_to_segment_distance_2d,
};
use crate::world_gen::atlas;

pub const PATCH_METERS: f64 = 8.0;
pub const INSTANCE_FLOATS: usize = 16;
const PITCH: f32 = 0.05;
const STRIDES: [usize; 4] = [1, 2, 5, 10];
const UP: [f32; 3] = [0., 1., 0.];

#[derive(Clone, Copy, Debug)]
pub struct PatchBudget {
    pub stride: usize,
    pub triangles: usize,
    pub grass: usize,
    pub gravel: usize,
    pub decal: bool,
}

#[derive(Default)]
pub struct PatchMesh {
    pub positions: Vec<[f32; 3]>,
    pub normals: Vec<[f32; 3]>,
    pub colors: Vec<[f32; 4]>,
    pub custom0: Vec<f32>,
    pub custom1: Vec<f32>,
    pub indices: Vec<i32>,
}

pub struct PatchFrame {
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
}

/// Cancellation yields no packet. All geometry is sampled off the currently
/// installed columns, with the same vertical datum as terrain collision.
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
    Ok(Some(render_patch(&patch?, seed, budget, road_grade_mask)))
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
        // Phase 1 limits the shoulder to 2 m; include erosion and the 5 cm halo.
        let pad = section.width_q.to_meters() * 0.5 + 2.5;
        if !section
            .centerline
            .windows(2)
            .any(|w| overlap(bounds, w[0].xz().to_meters(), w[1].xz().to_meters(), pad))
        {
            continue;
        }
        let (grade, traffic) = wear_profile(section);
        roads.push(DetailedRoad::new(section, grade, traffic)?);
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

#[derive(Clone, Copy, PartialEq, Eq)]
struct DrawCell {
    cell: SurfaceCell,
    y: Q,
}

fn usable(cell: SurfaceCell) -> bool {
    !cell.material.is_air() && cell.flags & SurfaceCell::PROTECTED == 0
}

fn allows_patch_grass(cell: SurfaceCell) -> bool {
    // A stamp can retain the grass material of its bed while supporting a
    // separate stone prop. Suppress grass over the stamped footprint.
    cell.grass_allowed() && cell.flags & SurfaceCell::STAMP == 0
}

/// Keep each steplet on the opaque legacy receiver: signed Phase 1 variation
/// has a bounded positive display bias so depressions remain below adjacent
/// high cells without placing vertices beneath the unchanged collider.
fn display_height(cell: SurfaceCell, edge_cells: usize) -> Q {
    let maximum = V07_WALKABLE_VISUAL_ERROR_MAX_Q.0 - 1;
    let signed = i64::from(cell.height_delta_mm);
    // Retain the 5 mm source quantization while fitting the full ±300 mm
    // Phase 1 range into the walkable visual envelope. Ordinary loose stone
    // and rut changes below 75 mm get the largest share of the range.
    let magnitude = signed.abs().min(i64::from(MAX_DELTA_MM));
    let relief =
        (magnitude.min(75) * 10 / 75 + (magnitude - 75).max(0) * 3 / 225) * signed.signum();
    let offset = (2 + (13 + relief) * edge_cells.min(5) as i64 / 5).clamp(1, maximum);
    cell.base_y_q.saturating_add(Q(offset))
}

fn reduced_cell(patch: &SurfacePatch, x: usize, z: usize, stride: usize) -> Option<DrawCell> {
    let mut cell = patch.cell((x + stride / 2) as i64, (z + stride / 2) as i64)?;
    if !usable(cell) {
        return None;
    }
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
    let edge = x
        .min(z)
        .min(PATCH_SIDE as usize - x - stride)
        .min(PATCH_SIDE as usize - z - stride);
    Some(DrawCell {
        cell,
        y: display_height(cell, edge),
    })
}

fn same_top(left: DrawCell, right: DrawCell) -> bool {
    left.y == right.y
        && left.cell.material == right.cell.material
        && left.cell.grass_allowed() == right.cell.grass_allowed()
}

fn mesh_for_stride(
    patch: &SurfacePatch,
    stride: usize,
    budget: usize,
) -> Option<(PatchMesh, Vec<Option<DrawCell>>)> {
    let side = PATCH_SIDE as usize / stride;
    let mut cells = Vec::with_capacity(side * side);
    for z in 0..side {
        for x in 0..side {
            cells.push(reduced_cell(patch, x * stride, z * stride, stride));
        }
    }
    let mut visited = vec![false; cells.len()];
    let mut mesh = PatchMesh::default();
    let pitch = PITCH * stride as f32;

    // Merge only identical coplanar tops. Keep relief breaks, distinct paving
    // courses and hard turf boundaries in separate faces.
    for z in 0..side {
        for x in 0..side {
            let index = z * side + x;
            let Some(draw) = cells[index].filter(|_| !visited[index]) else {
                continue;
            };
            let matches = |x: usize, z: usize| {
                let i = z * side + x;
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
            mesh.quad(top, UP, draw.cell, budget)?;
        }
    }

    // Merge straight side runs along their plane. The edge positions stay
    // on the same 50 mm grid as the tops, including gaps and corners.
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
                cells[nz as usize * side + nx as usize].map(|c| c.y)
            } else {
                let px = (nx * stride as i64).clamp(-1, PATCH_SIDE);
                let pz = (nz * stride as i64).clamp(-1, PATCH_SIDE);
                patch
                    .cell(px, pz)
                    .filter(|c| usable(*c))
                    .map(|c| display_height(c, 0))
            };
            // Canonical terrain owns the large height changes. Emit only
            // the exposed relief above that backing surface.
            let bottom = neighbor
                .unwrap_or(draw.cell.base_y_q)
                .max(draw.cell.base_y_q);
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
                mesh.quad(points, [dx as f32, 0., dz as f32], draw.cell, budget)?;
                start = end;
            }
        }
    }
    Some((mesh, cells))
}

impl PatchMesh {
    fn quad(
        &mut self,
        points: [[f32; 3]; 4],
        normal: [f32; 3],
        cell: SurfaceCell,
        triangle_budget: usize,
    ) -> Option<()> {
        if self.indices.len() / 3 + 2 > triangle_budget {
            return None;
        }
        let start = self.positions.len() as i32;
        let [r, g, b] = material_base_rgb(cell.material, normal);
        let (c0, c1) = cell.channels(normal, 0.).as_tuple();
        for position in points {
            self.positions.push(position);
            self.normals.push(normal);
            self.colors.push([r, g, b, 1.]);
            self.custom0.extend(c0);
            self.custom1.extend(c1);
        }
        self.indices
            .extend([start, start + 1, start + 2, start, start + 2, start + 3]);
        Some(())
    }
}

fn render_patch(
    patch: &SurfacePatch,
    seed: u64,
    budget: PatchBudget,
    road_grade_mask: u8,
) -> PatchFrame {
    let (mesh, cells, stride) = STRIDES
        .into_iter()
        .filter(|stride| *stride >= budget.stride)
        .find_map(|stride| {
            mesh_for_stride(patch, stride, budget.triangles)
                .map(|(mesh, cells)| (mesh, cells, stride))
        })
        .unwrap_or_else(|| (PatchMesh::default(), Vec::new(), 10));
    let mut frame = PatchFrame {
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
    };
    for z in 0..PATCH_SIDE {
        for x in 0..PATCH_SIDE {
            if let Some(cell) = patch.cell(x, z) {
                frame.road_cells += usize::from(cell.flags & SurfaceCell::ROAD != 0);
                frame.paved_cells += usize::from(cell.flags & SurfaceCell::PAVED != 0);
                frame.protected_cells += usize::from(!usable(cell));
                frame.stamp_cells += usize::from(cell.flags & SurfaceCell::STAMP != 0);
            }
        }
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
    fn five_cm_mesh_is_bounded_and_grass_respects_paving_and_stamps() {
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
        let frame = render_patch(
            &patch,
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
        assert_eq!(frame.stride, 1);
        assert!(frame.mesh.indices.len() > 6 && frame.mesh.indices.len() / 3 <= 12_000);
        assert!(frame.mesh.normals.iter().any(|n| n[1] == 0.0));
        assert!(frame.paved_cells > 0 && frame.protected_cells > 0);
        assert!(frame.stamp_cells > 0);
        assert!(patch.cell(120, 60).unwrap().grass_allowed());
        let stamp_cell = reduced_cell(&patch, 120, 60, 1).unwrap();
        assert_eq!(stamp_cell.cell.channels(UP, 0.).custom1[0], 0.);
        assert!(!frame.grass.is_empty());
        for vertex in &frame.mesh.positions {
            assert!((18.0..=18.016).contains(&vertex[1]));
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
            assert!((18.0..=18.016).contains(&(grass[7] - grass[5] * 0.5)));
            let x = (grass[3] / PITCH).floor() as i64;
            let z = (grass[11] / PITCH).floor() as i64;
            for iz in z - 1..=z + 1 {
                for ix in x - 1..=x + 1 {
                    assert_eq!(patch.cell(ix, iz).unwrap().flags & SurfaceCell::STAMP, 0);
                }
            }
        }
        let tight = render_patch(
            &patch,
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
