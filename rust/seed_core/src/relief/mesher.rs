//! Multi-span greedy voxel-terrace mesher and single-source-of-truth collider generator (`WP-050-J`).
//!
//! Consumes [`ColumnTile`] multi-span occupancy (`[lo_q, hi_q)` half-open intervals) and emits:
//! - Top faces (`+Y`) on every exposed walkable/solid span roof.
//! - Underside ceiling faces (`-Y`) for natural rock arches, overhangs, caves, basements, and bridge soffits.
//! - Vertical cliff/pillar/wall faces (`-X`, `+X`, `-Z`, `+Z`) exclusively across exact exposed vertical
//!   intervals computed via [`ColumnSpans::exposed_face_intervals`].
//! - 2D greedy quad merging on coplanar top/bottom faces + 1D horizontal run merging on coplanar
//!   side faces sharing material, normal, AO constancy, and quantized semantic surface channels.
//! - Hard face normals with 4-corner voxel contact ambient occlusion and anisotropic quad-diagonal
//!   flipping to eliminate interpolation banding.
//! - Packed semantic surface channels in `custom0` (`[lithology_norm, wetness, macro_slope_norm,
//!   soil_depth_norm]`) and `custom1` (`[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`)
//!   encoded exclusively via [`super::surface::encode_surface`] for the triplanar PBR shader.
//! - Single-source-of-truth `collider_tris` emitted directly from the exact same solid span geometry
//!   (never a separate heightfield collider, never visual-only skirts).
//! - Deterministic Godot 4 clockwise front-face winding (`dot(cross(v1 - v0, v2 - v0), normal) < 0`)
//!   and canonical SHA-256 [`MeshPacket`] digest sealing.

#[path = "refined_surface.rs"]
pub mod refined_surface;

pub use refined_surface::{
    BoundaryFeatureKind, CellErrorSample, DistanceResolutionBand, FeatureEdgeHint,
    RefinementBudget, RefinementCamera, RefinementReport, SurfaceTopology,
    evaluate_surface_error_field, refine_surface, refine_surface_with_report,
};

use super::orography::OrographyField;
use super::orography::rock_formation::RockFormationField;
use super::surface::{
    canonicalize_packed_channels, default_surface_sample, encode_surface, sample_basin_wetness,
    sample_surface, sample_surface_with_rock_formations,
};
use super::types::{
    BasinTile, ColumnSpans, ColumnTile, MacroSample, MeshPacket, Q, ReliefError, ReliefMaterialId,
    SolidSpan, SpanFlags, SparseColumnWorld, SurfaceMaterialSample,
};

/// Number of quantization buckets per `[0, 1]` semantic channel used in greedy merge keys.
const SEMANTIC_QUANT_STEPS: f32 = 16.0;

/// Ambient occlusion factors indexed by occlusion count (`0` = fully open, `3` = deeply occluded).
pub(super) const AO_LEVEL_FACTOR: [f32; 4] = [1.0, 0.84, 0.68, 0.52];

/// Borrowed adjacent neighbor tiles providing a 1-cell halo around a [`ColumnTile`]
/// for seamless cross-tile exposed-interval culling and 4-corner ambient occlusion.
#[derive(Debug, Clone, Copy, Default)]
pub struct NeighborColumns<'a> {
    /// `-X` (West) neighbor tile `(tile_x - 1, tile_z)`.
    pub west: Option<&'a ColumnTile>,
    /// `+X` (East) neighbor tile `(tile_x + 1, tile_z)`.
    pub east: Option<&'a ColumnTile>,
    /// `-Z` (North) neighbor tile `(tile_x, tile_z - 1)`.
    pub north: Option<&'a ColumnTile>,
    /// `+Z` (South) neighbor tile `(tile_x, tile_z + 1)`.
    pub south: Option<&'a ColumnTile>,
    /// `-X, -Z` (North-West) diagonal neighbor tile for border corner AO.
    pub north_west: Option<&'a ColumnTile>,
    /// `+X, -Z` (North-East) diagonal neighbor tile for border corner AO.
    pub north_east: Option<&'a ColumnTile>,
    /// `-X, +Z` (South-West) diagonal neighbor tile for border corner AO.
    pub south_west: Option<&'a ColumnTile>,
    /// `+X, +Z` (South-East) diagonal neighbor tile for border corner AO.
    pub south_east: Option<&'a ColumnTile>,
}

impl<'a> NeighborColumns<'a> {
    /// Empty neighbor set (standalone tile with no adjacent tiles supplied).
    #[inline]
    pub const fn none() -> Self {
        Self {
            west: None,
            east: None,
            north: None,
            south: None,
            north_west: None,
            north_east: None,
            south_west: None,
            south_east: None,
        }
    }

    /// Construct a cardinal-only neighbor halo (`west`, `east`, `north`, `south`).
    #[inline]
    pub const fn cardinal(
        west: Option<&'a ColumnTile>,
        east: Option<&'a ColumnTile>,
        north: Option<&'a ColumnTile>,
        south: Option<&'a ColumnTile>,
    ) -> Self {
        Self {
            west,
            east,
            north,
            south,
            north_west: None,
            north_east: None,
            south_west: None,
            south_east: None,
        }
    }

    /// Gather all available cardinal and diagonal neighbors around `(tile_x, tile_z)` from a
    /// [`SparseColumnWorld`].
    pub fn from_world(world: &'a SparseColumnWorld, tile_x: i64, tile_z: i64) -> Self {
        Self {
            west: world.tiles.get(&(tile_x - 1, tile_z)),
            east: world.tiles.get(&(tile_x + 1, tile_z)),
            north: world.tiles.get(&(tile_x, tile_z - 1)),
            south: world.tiles.get(&(tile_x, tile_z + 1)),
            north_west: world.tiles.get(&(tile_x - 1, tile_z - 1)),
            north_east: world.tiles.get(&(tile_x + 1, tile_z - 1)),
            south_west: world.tiles.get(&(tile_x - 1, tile_z + 1)),
            south_east: world.tiles.get(&(tile_x + 1, tile_z + 1)),
        }
    }
}

/// Meshing configuration controlling greedy merging and optional diagnostic emission.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MesherOptions {
    /// Enable 2D greedy quad merging on top/bottom faces and 1D horizontal merging on side faces.
    pub greedy_merge: bool,
    /// Enable 4-corner voxel contact ambient occlusion baking.
    pub bake_ao: bool,
}

impl Default for MesherOptions {
    fn default() -> Self {
        Self {
            greedy_merge: true,
            bake_ao: true,
        }
    }
}

/// Diagnostic statistics collected during [`mesh_tile_with_options`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct MesherStats {
    pub raw_top_faces: usize,
    pub raw_bottom_faces: usize,
    pub raw_side_faces: usize,
    pub merged_top_quads: usize,
    pub merged_bottom_quads: usize,
    pub merged_side_quads: usize,
    pub visual_triangles: usize,
    pub collider_triangles: usize,
}

impl MesherStats {
    #[inline]
    pub const fn raw_quad_count(&self) -> usize {
        self.raw_top_faces + self.raw_bottom_faces + self.raw_side_faces
    }

    #[inline]
    pub const fn merged_quad_count(&self) -> usize {
        self.merged_top_quads + self.merged_bottom_quads + self.merged_side_quads
    }

    /// Fraction of triangles saved by greedy merging in `[0.0, 1.0]`.
    pub fn reduction_ratio(&self) -> f64 {
        let raw = self.raw_quad_count();
        if raw == 0 {
            return 0.0;
        }
        let merged = self.merged_quad_count();
        1.0 - (merged as f64) / (raw as f64)
    }
}

/// Pack a [`SurfaceMaterialSample`] into shader-ready `(custom0, custom1)` vertex attributes
/// via the single authoritative [`super::surface::encode_surface`] channel constructor.
///
/// - `custom0 = [lithology_norm, wetness, macro_slope_norm, soil_depth_norm]` (all in `[0, 1]`).
/// - `custom1 = [grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`
///   (non-negative, finite, strictly summing to `1.0` with error `< 1e-5`).
#[inline]
pub fn pack_surface_material_channels(sample: &SurfaceMaterialSample) -> ([f32; 4], [f32; 4]) {
    encode_surface(sample).as_tuple()
}

/// Synthesize a default deterministic [`SurfaceMaterialSample`] when no external `material_fn`
/// callback is supplied, honoring `ReliefMaterialId`, face orientation, and macro terrain slope.
///
/// Delegates to [`super::surface::default_surface_sample`] so coarse base meshes, fallback paths,
/// LOD transition skirts, and refined sub-voxel faces share the exact same canonical channel order
/// `[grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]`.
#[inline]
pub fn default_surface_material_sample(
    material: ReliefMaterialId,
    face_normal: [f32; 3],
    macro_slope_rad: f32,
) -> SurfaceMaterialSample {
    default_surface_sample(material, face_normal, macro_slope_rad)
}

/// Re-canonicalize every vertex's `(custom0, custom1)` channels in `packet` through
/// [`super::surface::canonicalize_packed_channels`] (backed by [`super::surface::encode_surface`])
/// so inherited and T-junction-interpolated vertices strictly uphold the canonical layout and
/// `< 1e-5` weight-sum invariant. Re-seals `packet.digest` whenever any vertex attribute changes.
pub fn canonicalize_packet_surface_channels(packet: &mut MeshPacket) -> usize {
    let mut updated = 0usize;
    let n = packet.custom0.len().min(packet.custom1.len());
    for i in 0..n {
        let orig_c0 = packet.custom0[i];
        let orig_c1 = packet.custom1[i];
        let packed = canonicalize_packed_channels(orig_c0, orig_c1);
        if packed.custom0 != orig_c0 || packed.custom1 != orig_c1 {
            packet.custom0[i] = packed.custom0;
            packet.custom1[i] = packed.custom1;
            updated += 1;
        }
    }
    if updated > 0 {
        packet.seal();
    }
    updated
}

/// Deterministic base RGB albedo per [`ReliefMaterialId`] and face orientation.
///
/// Vertex colors carry artistic tint multiplied by baked per-vertex AO (`color.a = ao`),
/// while semantic material classification is conveyed independently via `custom0`/`custom1`.
pub(super) fn material_base_rgb(material: ReliefMaterialId, face_normal: [f32; 3]) -> [f32; 3] {
    let is_wall = face_normal[1].abs() < 0.5;
    let is_underside = face_normal[1] < -0.5;
    let mut rgb = match material {
        ReliefMaterialId::LIMESTONE => [0.58, 0.56, 0.51],
        ReliefMaterialId::BASALT => [0.29, 0.31, 0.34],
        ReliefMaterialId::GRANITE => [0.52, 0.52, 0.55],
        ReliefMaterialId::SHALE => [0.43, 0.41, 0.39],
        ReliefMaterialId::SANDSTONE => [0.68, 0.56, 0.40],
        ReliefMaterialId::SCREE => [0.48, 0.46, 0.43],
        ReliefMaterialId::MOSSY_ROCK => [0.38, 0.47, 0.34],
        ReliefMaterialId::WET_ROCK => [0.33, 0.36, 0.38],
        ReliefMaterialId::FOREST_DUFF => {
            if is_wall || is_underside {
                [0.44, 0.40, 0.35]
            } else {
                [0.34, 0.33, 0.24]
            }
        }
        ReliefMaterialId::GRASS_MEADOW | ReliefMaterialId::FOLIAGE => {
            if is_wall || is_underside {
                [0.52, 0.50, 0.45]
            } else {
                [0.36, 0.49, 0.28]
            }
        }
        ReliefMaterialId::SOIL => [0.42, 0.34, 0.26],
        ReliefMaterialId::ALLUVIAL_SILT => [0.49, 0.44, 0.36],
        ReliefMaterialId::SAND => [0.74, 0.67, 0.52],
        ReliefMaterialId::SNOW => [0.88, 0.90, 0.94],
        ReliefMaterialId::ICE => [0.72, 0.84, 0.92],
        ReliefMaterialId::COBBLE => [0.50, 0.49, 0.47],
        ReliefMaterialId::ASHLAR | ReliefMaterialId::PLINTH_MASONRY => [0.60, 0.58, 0.54],
        ReliefMaterialId::RETAINING_MASONRY => [0.54, 0.52, 0.48],
        ReliefMaterialId::BRIDGE_MASONRY => [0.57, 0.55, 0.51],
        ReliefMaterialId::WATER_CHANNEL_STONE => [0.38, 0.42, 0.45],
        ReliefMaterialId::TIMBER => [0.48, 0.35, 0.22],
        ReliefMaterialId::PLASTER => [0.78, 0.75, 0.69],
        ReliefMaterialId::TILE => [0.62, 0.34, 0.25],
        _ => [0.50, 0.49, 0.46],
    };

    if is_underside {
        rgb = [rgb[0] * 0.72, rgb[1] * 0.72, rgb[2] * 0.75];
    } else if is_wall {
        let dir_tint = if face_normal[0].abs() > 0.5 { 0.91 } else { 0.96 };
        rgb = [rgb[0] * dir_tint, rgb[1] * dir_tint, rgb[2] * dir_tint];
    }
    rgb
}

/// Downsample a fine [`ColumnTile`] by an integer power-of-two factor (`2`, `4`, ...) while
/// preserving multi-span vertical openings (arches, bridges, caves) so LOD tests and pipelines
/// can derive coarse neighbor tiles deterministically from authoritative columns.
pub fn downsample_column_tile(
    fine: &ColumnTile,
    factor: u32,
    target_lod: u8,
) -> Result<ColumnTile, ReliefError> {
    if factor == 0 || !fine.tile_cells.is_multiple_of(factor) {
        return Err(ReliefError::InvalidTileSize {
            tile_cells: fine.tile_cells,
        });
    }
    let coarse_cells = fine.tile_cells / factor;
    let coarse_cs = fine.cell_size_m * (factor as f32);
    let mut coarse = ColumnTile::new(
        fine.tile_x,
        fine.tile_z,
        coarse_cells,
        coarse_cs,
        target_lod,
        fine.revision,
    )?;

    for cz in 0..coarse_cells {
        for cx in 0..coarse_cells {
            // Collect all non-empty fine columns in the `factor x factor` footprint.
            let mut cols: Vec<&ColumnSpans> = Vec::with_capacity((factor * factor) as usize);
            for dz in 0..factor {
                for dx in 0..factor {
                    if let Some(c) = fine.get_column(cx * factor + dx, cz * factor + dz) {
                        if !c.is_empty() {
                            cols.push(c);
                        }
                    }
                }
            }
            if cols.is_empty() {
                continue;
            }
            // Select the canonical median-top column if all spans align in count, or build
            // average-bound spans per vertical layer to preserve overhangs and bridges cleanly.
            let max_layers = cols.iter().map(|c| c.len()).max().unwrap_or(0);
            if max_layers == 1 {
                let mut sum_lo: i128 = 0;
                let mut sum_hi: i128 = 0;
                for c in &cols {
                    let s = c.spans()[0];
                    sum_lo += i128::from(s.lo_q.0);
                    sum_hi += i128::from(s.hi_q.0);
                }
                let n = cols.len() as i128;
                let lo_q = Q((sum_lo / n) as i64);
                let hi_q = Q((sum_hi / n) as i64);
                let rep = cols[0].spans()[0];
                if lo_q < hi_q {
                    let span = SolidSpan::new(lo_q, hi_q, rep.material, rep.owner_id, rep.flags)?;
                    coarse.set_column(cx, cz, ColumnSpans::single(span)?)?;
                }
            } else {
                // Multi-layer footprint: choose the representative multi-span column closest to
                // the footprint center so open arch/bridge air clearances are preserved intact.
                let center_dx = factor / 2;
                let center_dz = factor / 2;
                let chosen = fine
                    .get_column(cx * factor + center_dx, cz * factor + center_dz)
                    .filter(|c| !c.is_empty())
                    .unwrap_or(cols[0]);
                coarse.set_column(cx, cz, chosen.clone())?;
            }
        }
    }

    Ok(coarse)
}

/// Build a deterministic visual + single-source-of-truth collision [`MeshPacket`] for one
/// multi-span [`ColumnTile`] using greedy merging, 4-corner contact AO, and semantic channels.
pub fn mesh_tile(
    columns: &ColumnTile,
    lod: u8,
    neighbors: &NeighborColumns<'_>,
    material_fn: Option<&dyn Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample>,
) -> MeshPacket {
    mesh_tile_with_options(columns, lod, neighbors, material_fn, MesherOptions::default()).0
}

/// Build a [`MeshPacket`] together with detailed [`MesherStats`] under explicit [`MesherOptions`].
pub fn mesh_tile_with_options(
    columns: &ColumnTile,
    lod: u8,
    neighbors: &NeighborColumns<'_>,
    material_fn: Option<&dyn Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample>,
    options: MesherOptions,
) -> (MeshPacket, MesherStats) {
    let mut stats = MesherStats::default();
    if columns.tile_cells == 0 || columns.columns.is_empty() {
        return (
            MeshPacket::empty([columns.tile_x, columns.tile_z], lod, columns.revision),
            stats,
        );
    }

    let n = columns.tile_cells;
    let cs = columns.cell_size_m;
    let cs_f64 = f64::from(cs);
    let cell_q = columns.cell_size_q().unwrap_or(Q(2_000));
    let (origin_x_q, origin_z_q) = columns.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let origin_x_m = origin_x_q.to_meters();
    let origin_z_m = origin_z_q.to_meters();

    let empty_col = ColumnSpans::new();
    let halo = TileHalo::build(columns, neighbors, origin_x_m, origin_z_m, cs_f64, &empty_col);
    let ao_probe_q = Q(cell_q.0.max(500));

    let (mut top_entries, mut bot_entries, mut side_entries, raw_top, raw_bot, raw_side) =
        extract_faces_band(
            &halo,
            0,
            n,
            n,
            origin_x_m,
            origin_z_m,
            cs_f64,
            ao_probe_q,
            options.bake_ao,
            material_fn.is_none(),
            |_lx, _lz, wx, wy, wz, mat, normal, slope| {
                eval_material(material_fn, wx, wy, wz, mat, normal, slope)
            },
        );
    stats.raw_top_faces = raw_top;
    stats.raw_bottom_faces = raw_bot;
    stats.raw_side_faces = raw_side;

    finish_mesh_packet(
        columns,
        lod,
        n,
        cs,
        options,
        &mut top_entries,
        &mut bot_entries,
        &mut side_entries,
        stats,
    )
}

/// High-throughput bit-exact equivalent of [`mesh_tile_with_options`] driven directly by
/// [`OrographyField`] + optional [`BasinTile`] + optional [`RockFormationField`] and an optional
/// precomputed row-major [`MacroSample`] grid (`lz * n + lx`).
///
/// Reuses the cell's `(MacroSample, basin_wetness)` across all faces of `(lx, lz)` and extracts
/// row bands in parallel across CPU cores while preserving bit-exact [`MeshPacket`] and SHA-256
/// digest identity to `make_mesher_material_callback[_with_rock_formations]` + `mesh_tile`.
#[allow(clippy::too_many_arguments)]
pub(crate) fn mesh_tile_with_surface_grid(
    columns: &ColumnTile,
    lod: u8,
    neighbors: &NeighborColumns<'_>,
    precomputed_macro: Option<&[MacroSample]>,
    field: &OrographyField,
    basin: Option<&BasinTile>,
    rock_formations: Option<&RockFormationField>,
    options: MesherOptions,
) -> (MeshPacket, MesherStats) {
    let mut stats = MesherStats::default();
    if columns.tile_cells == 0 || columns.columns.is_empty() {
        return (
            MeshPacket::empty([columns.tile_x, columns.tile_z], lod, columns.revision),
            stats,
        );
    }

    let n = columns.tile_cells;
    let n_usize = n as usize;
    let cs = columns.cell_size_m;
    let cs_f64 = f64::from(cs);
    let cell_q = columns.cell_size_q().unwrap_or(Q(2_000));
    let (origin_x_q, origin_z_q) = columns.origin_q().unwrap_or((Q::ZERO, Q::ZERO));
    let origin_x_m = origin_x_q.to_meters();
    let origin_z_m = origin_z_q.to_meters();

    let empty_col = ColumnSpans::new();
    let halo = TileHalo::build(columns, neighbors, origin_x_m, origin_z_m, cs_f64, &empty_col);
    let ao_probe_q = Q(cell_q.0.max(500));

    let owned_macro: Vec<MacroSample>;
    let macro_slice: &[MacroSample] = match precomputed_macro {
        Some(grid) if grid.len() == n_usize * n_usize => grid,
        _ => {
            owned_macro = field.sample_macro_grid(origin_x_m, origin_z_m, cs_f64, n, n >= 32);
            &owned_macro
        }
    };

    let workers = if n >= 32 {
        std::thread::available_parallelism()
            .map(|p| p.get())
            .unwrap_or(1)
            .min(12)
            .min(n_usize)
    } else {
        1
    };

    let (mut top_entries, mut bot_entries, mut side_entries) = if workers <= 1 {
        let (t, b, s, rt, rb, rs) = extract_faces_band_surface(
            &halo,
            0,
            n,
            n,
            origin_x_m,
            origin_z_m,
            cs_f64,
            ao_probe_q,
            options.bake_ao,
            macro_slice,
            basin,
            rock_formations,
        );
        stats.raw_top_faces = rt;
        stats.raw_bottom_faces = rb;
        stats.raw_side_faces = rs;
        (t, b, s)
    } else {
        let rows_per = n_usize.div_ceil(workers);
        let bands: Vec<(
            Vec<SparseHorizEntry>,
            Vec<SparseHorizEntry>,
            Vec<SparseSideEntry>,
            usize,
            usize,
            usize,
        )> = std::thread::scope(|s| {
            let mut handles = Vec::with_capacity(workers);
            let mut z_start = 0usize;
            while z_start < n_usize {
                let z_end = (z_start + rows_per).min(n_usize);
                let halo_ref = &halo;
                handles.push(s.spawn(move || {
                    extract_faces_band_surface(
                        halo_ref,
                        z_start as u32,
                        z_end as u32,
                        n,
                        origin_x_m,
                        origin_z_m,
                        cs_f64,
                        ao_probe_q,
                        options.bake_ao,
                        macro_slice,
                        basin,
                        rock_formations,
                    )
                }));
                z_start = z_end;
            }
            handles
                .into_iter()
                .map(|h| h.join().expect("mesh_tile_with_surface_grid worker panicked"))
                .collect()
        });

        let total_top: usize = bands.iter().map(|b| b.0.len()).sum();
        let total_bot: usize = bands.iter().map(|b| b.1.len()).sum();
        let total_side: usize = bands.iter().map(|b| b.2.len()).sum();
        let mut top = Vec::with_capacity(total_top);
        let mut bot = Vec::with_capacity(total_bot);
        let mut side = Vec::with_capacity(total_side);
        for (bt, bb, bs, rt, rb, rs) in bands {
            top.extend(bt);
            bot.extend(bb);
            side.extend(bs);
            stats.raw_top_faces += rt;
            stats.raw_bottom_faces += rb;
            stats.raw_side_faces += rs;
        }
        (top, bot, side)
    };

    finish_mesh_packet(
        columns,
        lod,
        n,
        cs,
        options,
        &mut top_entries,
        &mut bot_entries,
        &mut side_entries,
        stats,
    )
}

#[allow(clippy::too_many_arguments)]
fn extract_faces_band<F>(
    halo: &TileHalo<'_>,
    z_start: u32,
    z_end: u32,
    n: u32,
    origin_x_m: f64,
    origin_z_m: f64,
    cs_f64: f64,
    ao_probe_q: Q,
    bake_ao: bool,
    need_local_slope: bool,
    mut sample_mat: F,
) -> (
    Vec<SparseHorizEntry>,
    Vec<SparseHorizEntry>,
    Vec<SparseSideEntry>,
    usize,
    usize,
    usize,
)
where
    F: FnMut(u32, u32, f64, f64, f64, ReliefMaterialId, [f32; 3], f32) -> SurfaceMaterialSample,
{
    let band_cells = ((z_end - z_start) as usize) * (n as usize);
    let mut top_entries: Vec<SparseHorizEntry> = Vec::with_capacity(band_cells);
    let mut bot_entries: Vec<SparseHorizEntry> = Vec::new();
    let mut side_entries: Vec<SparseSideEntry> = Vec::with_capacity(band_cells);
    let mut raw_top_faces = 0usize;
    let mut raw_bottom_faces = 0usize;
    let mut raw_side_faces = 0usize;

    for lz in z_start..z_end {
        let wz = origin_z_m + (f64::from(lz) + 0.5) * cs_f64;
        let iz = lz as i32;
        let row_idx = (lz as usize) * (n as usize);
        for lx in 0..n {
            let Some(col) = halo.interior_cell(lx, lz) else {
                continue;
            };
            let spans = col.spans();
            if spans.is_empty() {
                continue;
            }
            let wx = origin_x_m + (f64::from(lx) + 0.5) * cs_f64;
            let ix = lx as i32;
            let idx = row_idx + (lx as usize);

            // 1. Horizontal Top (+Y) and Underside (-Y) faces per span.
            for (s_idx, span) in spans.iter().enumerate() {
                let clearance_above = col.clearance_above(s_idx);
                if clearance_above > Q::ZERO {
                    raw_top_faces += 1;
                    let y_m = span.hi_q.to_meters();
                    let macro_slope = if need_local_slope {
                        halo.estimate_local_slope(ix, iz, span.hi_q)
                    } else {
                        0.0
                    };
                    let sample =
                        sample_mat(lx, lz, wx, y_m, wz, span.material, [0.0, 1.0, 0.0], macro_slope);
                    let (custom0, custom1) = pack_surface_material_channels(&sample);
                    let (ao_levels, ao_vals) = if bake_ao {
                        compute_top_ao(halo, ix, iz, span.hi_q, ao_probe_q, clearance_above)
                    } else {
                        ([0u8; 4], [1.0f32; 4])
                    };
                    let key = MergeKey::new(span.material, ao_levels, custom0, custom1);
                    top_entries.push(SparseHorizEntry {
                        y_raw: span.hi_q.0,
                        idx: idx as u32,
                        cell: HorizFaceCell {
                            key,
                            material: span.material,
                            ao_vals,
                            custom0,
                            custom1,
                        },
                    });
                }

                let underside_exposed = if s_idx > 0 {
                    span.lo_q > spans[s_idx - 1].hi_q
                } else {
                    is_bottom_span_underside_exposed(halo, ix, iz, span)
                };
                if underside_exposed {
                    raw_bottom_faces += 1;
                    let y_m = span.lo_q.to_meters();
                    let sample =
                        sample_mat(lx, lz, wx, y_m, wz, span.material, [0.0, -1.0, 0.0], 0.0);
                    let (custom0, custom1) = pack_surface_material_channels(&sample);
                    let (ao_levels, ao_vals) = if bake_ao {
                        compute_bottom_ao(halo, ix, iz, span.lo_q, ao_probe_q)
                    } else {
                        ([0u8; 4], [1.0f32; 4])
                    };
                    let key = MergeKey::new(span.material, ao_levels, custom0, custom1);
                    bot_entries.push(SparseHorizEntry {
                        y_raw: span.lo_q.0,
                        idx: idx as u32,
                        cell: HorizFaceCell {
                            key,
                            material: span.material,
                            ao_vals,
                            custom0,
                            custom1,
                        },
                    });
                }
            }

            // 2. Vertical Side Faces (-X, +X, -Z, +Z) using exact `exposed_face_intervals`.
            for dir in SideDir::ALL {
                let (dx, dz) = dir.offset();
                let Some(nbr_col) = halo.cardinal_neighbor_for_cull(ix + dx, iz + dz) else {
                    continue;
                };
                let exposed = col.exposed_face_intervals(nbr_col);
                if exposed.is_empty() {
                    continue;
                }
                let normal = dir.normal();
                let (plane_idx, run_idx) = match dir {
                    SideDir::West => (lx, lz),
                    SideDir::East => (lx + 1, lz),
                    SideDir::North => (lz, lx),
                    SideDir::South => (lz + 1, lx),
                };

                for exp in exposed {
                    raw_side_faces += 1;
                    let y_mid_m = 0.5 * (exp.lo_q.to_meters() + exp.hi_q.to_meters());
                    let sample = sample_mat(
                        lx,
                        lz,
                        wx,
                        y_mid_m,
                        wz,
                        exp.material,
                        normal,
                        std::f32::consts::FRAC_PI_2,
                    );
                    let (custom0, custom1) = pack_surface_material_channels(&sample);
                    let (ao_levels, ao_vals) = if bake_ao {
                        compute_side_ao(halo, ix, iz, dir, exp.lo_q, exp.hi_q, ao_probe_q)
                    } else {
                        ([0u8; 4], [1.0f32; 4])
                    };
                    let key = MergeKey::new(exp.material, ao_levels, custom0, custom1);
                    side_entries.push(SparseSideEntry {
                        dir,
                        plane_idx,
                        lo_raw: exp.lo_q.0,
                        hi_raw: exp.hi_q.0,
                        run_idx,
                        cell: SideFaceCell {
                            key,
                            material: exp.material,
                            ao_vals,
                            custom0,
                            custom1,
                        },
                    });
                }
            }
        }
    }

    (
        top_entries,
        bot_entries,
        side_entries,
        raw_top_faces,
        raw_bottom_faces,
        raw_side_faces,
    )
}

#[allow(clippy::too_many_arguments)]
fn extract_faces_band_surface(
    halo: &TileHalo<'_>,
    z_start: u32,
    z_end: u32,
    n: u32,
    origin_x_m: f64,
    origin_z_m: f64,
    cs_f64: f64,
    ao_probe_q: Q,
    bake_ao: bool,
    macro_grid: &[MacroSample],
    basin: Option<&BasinTile>,
    rock_formations: Option<&RockFormationField>,
) -> (
    Vec<SparseHorizEntry>,
    Vec<SparseHorizEntry>,
    Vec<SparseSideEntry>,
    usize,
    usize,
    usize,
) {
    let band_cells = ((z_end - z_start) as usize) * (n as usize);
    let mut top_entries: Vec<SparseHorizEntry> = Vec::with_capacity(band_cells);
    let mut bot_entries: Vec<SparseHorizEntry> = Vec::new();
    let mut side_entries: Vec<SparseSideEntry> = Vec::with_capacity(band_cells);
    let mut raw_top_faces = 0usize;
    let mut raw_bottom_faces = 0usize;
    let mut raw_side_faces = 0usize;

    let eval_cell_surface = |wx: f64,
                             wy: f64,
                             wz: f64,
                             mat: ReliefMaterialId,
                             macro_sample: &MacroSample,
                             basin_wetness: f32|
     -> SurfaceMaterialSample {
        if let Some(rf) = rock_formations {
            sample_surface_with_rock_formations(
                wx,
                wy,
                wz,
                mat,
                macro_sample,
                basin_wetness,
                [0.0, 1.0, 0.0],
                Some(rf),
            )
        } else {
            sample_surface(
                wx,
                wy,
                wz,
                mat,
                macro_sample,
                basin_wetness,
                [0.0, 1.0, 0.0],
            )
        }
    };

    for lz in z_start..z_end {
        let wz = origin_z_m + (f64::from(lz) + 0.5) * cs_f64;
        let iz = lz as i32;
        let row_idx = (lz as usize) * (n as usize);
        for lx in 0..n {
            let Some(col) = halo.interior_cell(lx, lz) else {
                continue;
            };
            let spans = col.spans();
            if spans.is_empty() {
                continue;
            }
            let wx = origin_x_m + (f64::from(lx) + 0.5) * cs_f64;
            let ix = lx as i32;
            let idx = row_idx + (lx as usize);
            let macro_sample = &macro_grid[idx];
            let basin_wetness = basin.map_or(0.0, |b| sample_basin_wetness(b, wx, wz));

            // 1. Horizontal Top (+Y) and Underside (-Y) faces per span.
            for (s_idx, span) in spans.iter().enumerate() {
                let clearance_above = col.clearance_above(s_idx);
                if clearance_above > Q::ZERO {
                    raw_top_faces += 1;
                    let y_m = span.hi_q.to_meters();
                    let sample =
                        eval_cell_surface(wx, y_m, wz, span.material, macro_sample, basin_wetness);
                    let (custom0, custom1) = pack_surface_material_channels(&sample);
                    let (ao_levels, ao_vals) = if bake_ao {
                        compute_top_ao(halo, ix, iz, span.hi_q, ao_probe_q, clearance_above)
                    } else {
                        ([0u8; 4], [1.0f32; 4])
                    };
                    let key = MergeKey::new(span.material, ao_levels, custom0, custom1);
                    top_entries.push(SparseHorizEntry {
                        y_raw: span.hi_q.0,
                        idx: idx as u32,
                        cell: HorizFaceCell {
                            key,
                            material: span.material,
                            ao_vals,
                            custom0,
                            custom1,
                        },
                    });
                }

                let underside_exposed = if s_idx > 0 {
                    span.lo_q > spans[s_idx - 1].hi_q
                } else {
                    is_bottom_span_underside_exposed(halo, ix, iz, span)
                };
                if underside_exposed {
                    raw_bottom_faces += 1;
                    let y_m = span.lo_q.to_meters();
                    let sample =
                        eval_cell_surface(wx, y_m, wz, span.material, macro_sample, basin_wetness);
                    let (custom0, custom1) = pack_surface_material_channels(&sample);
                    let (ao_levels, ao_vals) = if bake_ao {
                        compute_bottom_ao(halo, ix, iz, span.lo_q, ao_probe_q)
                    } else {
                        ([0u8; 4], [1.0f32; 4])
                    };
                    let key = MergeKey::new(span.material, ao_levels, custom0, custom1);
                    bot_entries.push(SparseHorizEntry {
                        y_raw: span.lo_q.0,
                        idx: idx as u32,
                        cell: HorizFaceCell {
                            key,
                            material: span.material,
                            ao_vals,
                            custom0,
                            custom1,
                        },
                    });
                }
            }

            // 2. Vertical Side Faces (-X, +X, -Z, +Z) using exact `exposed_face_intervals`.
            for dir in SideDir::ALL {
                let (dx, dz) = dir.offset();
                let Some(nbr_col) = halo.cardinal_neighbor_for_cull(ix + dx, iz + dz) else {
                    continue;
                };
                let exposed = col.exposed_face_intervals(nbr_col);
                if exposed.is_empty() {
                    continue;
                }
                let (plane_idx, run_idx) = match dir {
                    SideDir::West => (lx, lz),
                    SideDir::East => (lx + 1, lz),
                    SideDir::North => (lz, lx),
                    SideDir::South => (lz + 1, lx),
                };

                for exp in exposed {
                    raw_side_faces += 1;
                    let y_mid_m = 0.5 * (exp.lo_q.to_meters() + exp.hi_q.to_meters());
                    let sample = eval_cell_surface(
                        wx,
                        y_mid_m,
                        wz,
                        exp.material,
                        macro_sample,
                        basin_wetness,
                    );
                    let (custom0, custom1) = pack_surface_material_channels(&sample);
                    let (ao_levels, ao_vals) = if bake_ao {
                        compute_side_ao(halo, ix, iz, dir, exp.lo_q, exp.hi_q, ao_probe_q)
                    } else {
                        ([0u8; 4], [1.0f32; 4])
                    };
                    let key = MergeKey::new(exp.material, ao_levels, custom0, custom1);
                    side_entries.push(SparseSideEntry {
                        dir,
                        plane_idx,
                        lo_raw: exp.lo_q.0,
                        hi_raw: exp.hi_q.0,
                        run_idx,
                        cell: SideFaceCell {
                            key,
                            material: exp.material,
                            ao_vals,
                            custom0,
                            custom1,
                        },
                    });
                }
            }
        }
    }

    (
        top_entries,
        bot_entries,
        side_entries,
        raw_top_faces,
        raw_bottom_faces,
        raw_side_faces,
    )
}

#[allow(clippy::too_many_arguments)]
fn finish_mesh_packet(
    columns: &ColumnTile,
    lod: u8,
    n: u32,
    cs: f32,
    options: MesherOptions,
    top_entries: &mut Vec<SparseHorizEntry>,
    bot_entries: &mut Vec<SparseHorizEntry>,
    side_entries: &mut Vec<SparseSideEntry>,
    mut stats: MesherStats,
) -> (MeshPacket, MesherStats) {
    // Sort sparse slices in canonical deterministic order matching `BTreeMap` elevation / plane keys.
    sort_and_compact_horiz(top_entries);
    sort_and_compact_horiz(bot_entries);
    sort_and_compact_sides(side_entries);

    // Emit merged quads into visual buffers AND single-source-of-truth `collider_tris`.
    let est_quads = (stats.raw_quad_count() / 2).max(16);
    let mut builder = MeshBuilder::with_capacity(est_quads);
    // Single reusable horizontal slice scratch grid (allocated lazily only when a slice has >= 2 cells).
    let mut horiz_scratch: Vec<Option<HorizFaceCell>> = Vec::new();

    // Emit +Y top slices.
    let mut cursor = 0usize;
    while cursor < top_entries.len() {
        let y_raw = top_entries[cursor].y_raw;
        let mut end = cursor + 1;
        while end < top_entries.len() && top_entries[end].y_raw == y_raw {
            end += 1;
        }
        let y = Q(y_raw).to_meters_f32();
        let emitted = emit_horizontal_slice_sparse(
            &mut builder,
            &top_entries[cursor..end],
            &mut horiz_scratch,
            n,
            cs,
            y,
            true,
            options.greedy_merge,
        );
        stats.merged_top_quads += emitted;
        cursor = end;
    }

    // Emit -Y underside slices.
    cursor = 0;
    while cursor < bot_entries.len() {
        let y_raw = bot_entries[cursor].y_raw;
        let mut end = cursor + 1;
        while end < bot_entries.len() && bot_entries[end].y_raw == y_raw {
            end += 1;
        }
        let y = Q(y_raw).to_meters_f32();
        let emitted = emit_horizontal_slice_sparse(
            &mut builder,
            &bot_entries[cursor..end],
            &mut horiz_scratch,
            n,
            cs,
            y,
            false,
            options.greedy_merge,
        );
        stats.merged_bottom_quads += emitted;
        cursor = end;
    }

    // Emit ±X / ±Z side wall slices directly from compact sorted sparse runs.
    cursor = 0;
    while cursor < side_entries.len() {
        let head = side_entries[cursor];
        let mut end = cursor + 1;
        while end < side_entries.len()
            && side_entries[end].dir == head.dir
            && side_entries[end].plane_idx == head.plane_idx
            && side_entries[end].lo_raw == head.lo_raw
            && side_entries[end].hi_raw == head.hi_raw
        {
            end += 1;
        }
        let y_lo = Q(head.lo_raw).to_meters_f32();
        let y_hi = Q(head.hi_raw).to_meters_f32();
        let emitted = emit_side_row_sparse(
            &mut builder,
            &side_entries[cursor..end],
            head.dir,
            head.plane_idx,
            cs,
            y_lo,
            y_hi,
            options.greedy_merge,
        );
        stats.merged_side_quads += emitted;
        cursor = end;
    }

    stats.visual_triangles = builder.indices.len() / 3;
    stats.collider_triangles = builder.collider_tris.len() / 3;

    let mut packet = MeshPacket {
        positions: builder.positions,
        normals: builder.normals,
        uvs: builder.uvs,
        colors: builder.colors,
        custom0: builder.custom0,
        custom1: builder.custom1,
        indices: builder.indices,
        collider_tris: builder.collider_tris,
        revision: columns.revision,
        lod,
        tile_coords: [columns.tile_x, columns.tile_z],
        digest: [0u8; 32],
    };
    packet.seal();
    (packet, stats)
}

/// Convenience helper combining [`mesh_tile_with_options`] with `WP-060-K` adaptive near-field
/// `0.125-0.25 m` hard-edged voxel refinement ([`refine_surface_with_report`]).
#[allow(clippy::too_many_arguments)]
pub fn mesh_tile_refined(
    columns: &ColumnTile,
    lod: u8,
    neighbors: &NeighborColumns<'_>,
    material_fn: Option<&dyn Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample>,
    options: MesherOptions,
    budget: &RefinementBudget,
    camera: Option<RefinementCamera>,
) -> (MeshPacket, MesherStats, RefinementReport) {
    let (base_packet, stats) =
        mesh_tile_with_options(columns, lod, neighbors, material_fn, options);
    let mut topology = SurfaceTopology::new(columns).with_neighbors(*neighbors);
    if let Some(cam) = camera {
        topology = topology.with_camera(cam.position_xyz, cam.forward_xyz);
    }
    if let Some(mat_cb) = material_fn {
        topology = topology.with_material_fn(mat_cb);
    }
    let (mut refined_packet, report) = refine_surface_with_report(&base_packet, budget, &topology);
    canonicalize_packet_surface_channels(&mut refined_packet);
    (refined_packet, stats, report)
}

// ---------------------------------------------------------------------------
// Internal Halo Lookup, AO Computation, Greedy Merging & Quad Emission
// ---------------------------------------------------------------------------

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
    const fn normal(self) -> [f32; 3] {
        match self {
            Self::West => [-1.0, 0.0, 0.0],
            Self::East => [1.0, 0.0, 0.0],
            Self::North => [0.0, 0.0, -1.0],
            Self::South => [0.0, 0.0, 1.0],
        }
    }

    /// Horizontal tangent along the `(v0 -> v1)` top edge of the side quad.
    #[inline]
    const fn tangent_v0_to_v1(self) -> (i32, i32) {
        match self {
            // West: v0=(x0,hi,z0) -> v1=(x0,hi,z1) => +Z
            Self::West => (0, 1),
            // East: v0=(x1,hi,z1) -> v1=(x1,hi,z0) => -Z
            Self::East => (0, -1),
            // North: v0=(x1,hi,z0) -> v1=(x0,hi,z0) => -X
            Self::North => (-1, 0),
            // South: v0=(x0,hi,z1) -> v1=(x1,hi,z1) => +X
            Self::South => (1, 0),
        }
    }
}

struct TileHalo<'a> {
    /// Flat `(n + 2) x (n + 2)` column grid covering signed coordinates `[-1..=n, -1..=n]`,
    /// indexed as `(iz + 1) * stride + (ix + 1)`.
    grid: Vec<Option<&'a ColumnSpans>>,
    stride: usize,
    cs_f64: f64,
}

impl<'a> TileHalo<'a> {
    fn build(
        tile: &'a ColumnTile,
        neighbors: &NeighborColumns<'a>,
        origin_x_m: f64,
        origin_z_m: f64,
        cs_f64: f64,
        empty: &'a ColumnSpans,
    ) -> Self {
        let n = tile.tile_cells;
        let ni = n as i32;
        let stride = (n as usize) + 2;
        let mut grid: Vec<Option<&'a ColumnSpans>> = vec![None; stride * stride];

        // Fill interior [0..n, 0..n] with `&empty`, then overwrite present columns in one linear
        // BTreeMap scan (O(N), zero B-tree lookups during meshing!).
        for lz in 0..(n as usize) {
            let row = &mut grid[(lz + 1) * stride + 1..(lz + 1) * stride + 1 + (n as usize)];
            row.fill(Some(empty));
        }
        for (&(lx, lz), col) in &tile.columns {
            if lx < n && lz < n {
                grid[(lz as usize + 1) * stride + (lx as usize + 1)] = Some(col);
            }
        }

        let select_neighbor = |ix: i32, iz: i32| -> Option<&'a ColumnTile> {
            match (ix < 0, ix >= ni, iz < 0, iz >= ni) {
                (true, false, false, false) => neighbors.west,
                (false, true, false, false) => neighbors.east,
                (false, false, true, false) => neighbors.north,
                (false, false, false, true) => neighbors.south,
                (true, false, true, false) => neighbors.north_west,
                (false, true, true, false) => neighbors.north_east,
                (true, false, false, true) => neighbors.south_west,
                (false, true, false, true) => neighbors.south_east,
                _ => None,
            }
        };

        let sample_neighbor = |nbr: &'a ColumnTile, ix: i32, iz: i32| -> &'a ColumnSpans {
            if nbr.tile_cells == n && (nbr.cell_size_m - tile.cell_size_m).abs() <= 1e-6 {
                let nlx = ix.rem_euclid(ni) as u32;
                let nlz = iz.rem_euclid(ni) as u32;
                return nbr.get_column(nlx, nlz).unwrap_or(empty);
            }
            let wx = origin_x_m + (f64::from(ix) + 0.5) * cs_f64;
            let wz = origin_z_m + (f64::from(iz) + 0.5) * cs_f64;
            if let Some((nlx, nlz)) = nbr.world_to_local(wx, wz) {
                return nbr.get_column(nlx, nlz).unwrap_or(empty);
            }
            let fine_span = f64::from(n) * cs_f64;
            let nbr_n = nbr.tile_cells.max(1);
            let u_to_idx = |coord: i32| -> u32 {
                let u = ((f64::from(coord) + 0.5) * cs_f64 / fine_span).clamp(0.0, 0.999_999);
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
            nbr.get_column(nlx, nlz).unwrap_or(empty)
        };

        // Populate 1-cell border halo (-1 and n rows/cols + 4 diagonal corners).
        for iz in -1..=ni {
            if iz == -1 || iz == ni {
                for ix in -1..=ni {
                    if let Some(nbr) = select_neighbor(ix, iz) {
                        grid[((iz + 1) as usize) * stride + ((ix + 1) as usize)] =
                            Some(sample_neighbor(nbr, ix, iz));
                    }
                }
            } else {
                for ix in [-1, ni] {
                    if let Some(nbr) = select_neighbor(ix, iz) {
                        grid[((iz + 1) as usize) * stride + ((ix + 1) as usize)] =
                            Some(sample_neighbor(nbr, ix, iz));
                    }
                }
            }
        }

        Self {
            grid,
            stride,
            cs_f64,
        }
    }

    #[inline]
    fn interior_cell(&self, lx: u32, lz: u32) -> Option<&'a ColumnSpans> {
        self.grid[(lz as usize + 1) * self.stride + (lx as usize + 1)]
    }

    /// Fetch column at signed local cell `(ix, iz)` for side-face culling.
    #[inline]
    fn cardinal_neighbor_for_cull(&self, ix: i32, iz: i32) -> Option<&'a ColumnSpans> {
        let gx = ix + 1;
        let gz = iz + 1;
        if gx < 0 || gz < 0 || (gx as usize) >= self.stride || (gz as usize) >= self.stride {
            return None;
        }
        self.grid[(gz as usize) * self.stride + (gx as usize)]
    }

    /// Fetch column at signed local cell `(ix, iz)` for AO / slope probing.
    #[inline]
    fn sample_for_probe(&self, ix: i32, iz: i32) -> Option<&'a ColumnSpans> {
        let gx = ix + 1;
        let gz = iz + 1;
        if gx < 0 || gz < 0 || (gx as usize) >= self.stride || (gz as usize) >= self.stride {
            return None;
        }
        self.grid[(gz as usize) * self.stride + (gx as usize)]
    }

    /// Returns `true` if column `(ix, iz)` contains any solid interval overlapping `[lo_q, hi_q)`.
    #[inline]
    fn has_solid_in_range(&self, ix: i32, iz: i32, lo_q: Q, hi_q: Q) -> bool {
        if lo_q >= hi_q {
            return false;
        }
        let Some(col) = self.sample_for_probe(ix, iz) else {
            return false;
        };
        col.spans()
            .iter()
            .any(|s| s.lo_q < hi_q && s.hi_q > lo_q)
    }

    /// Estimate local continuous macro slope in radians around `(ix, iz)` at surface `y_q`
    /// without blending across distinct multi-span layers (bridges vs ravine floors).
    fn estimate_local_slope(&self, ix: i32, iz: i32, y_q: Q) -> f32 {
        let probe_h = |px: i32, pz: i32| -> Option<f64> {
            let col = self.sample_for_probe(px, pz)?;
            let mut best: Option<(u64, Q)> = None;
            for (idx, span) in col.spans().iter().enumerate() {
                if col.clearance_above(idx) == Q::ZERO {
                    continue;
                }
                let diff = span.hi_q.abs_diff(y_q);
                // Keep within 3.5 m so bridges do not distort ravine floor slope.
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
        let grad = (gx * gx + gz * gz).sqrt();
        (grad.atan() as f32).clamp(0.0, std::f32::consts::FRAC_PI_2)
    }
}

/// Determine whether the lowest span (`s_idx == 0`) in a column has an exposed underside `-Y` face.
fn is_bottom_span_underside_exposed(
    halo: &TileHalo<'_>,
    ix: i32,
    iz: i32,
    span: &SolidSpan,
) -> bool {
    if SpanFlags::has(span.flags, SpanFlags::BRIDGE_DECK)
        || SpanFlags::has(span.flags, SpanFlags::OVERHANG_ROOF)
    {
        return true;
    }
    // Check if any adjacent loaded column exposes open air immediately beneath `span.lo_q`.
    let below_lo = Q(span.lo_q.0.saturating_sub(250));
    let below_hi = span.lo_q;
    for dir in SideDir::ALL {
        let (dx, dz) = dir.offset();
        let Some(nbr) = halo.cardinal_neighbor_for_cull(ix + dx, iz + dz) else {
            continue;
        };
        let nbr_has_solid_below = nbr
            .spans()
            .iter()
            .any(|s| s.lo_q < below_hi && s.hi_q > below_lo);
        if !nbr_has_solid_below {
            // Only treat as suspended overhang if neighbor actually has lower geometry or is an
            // explicit interior void (not merely identical bedrock floor level).
            let nbr_lowest = nbr.spans().first().map(|s| s.lo_q);
            if nbr.is_empty() || nbr_lowest.map(|l| l < span.lo_q).unwrap_or(false) {
                return true;
            }
        }
    }
    false
}

/// Compute 4-corner voxel contact AO for a `+Y` top face (`[v0=(x0,z0), v1=(x1,z0), v2=(x1,z1), v3=(x0,z1)]`).
fn compute_top_ao(
    halo: &TileHalo<'_>,
    ix: i32,
    iz: i32,
    y_q: Q,
    ao_probe_q: Q,
    clearance_above: Q,
) -> ([u8; 4], [f32; 4]) {
    const CORNERS: [(i32, i32); 4] = [(-1, -1), (1, -1), (1, 1), (-1, 1)];
    let lo = Q(y_q.0.saturating_add(1));
    let hi = Q(y_q.0.saturating_add(ao_probe_q.0));

    // Darken surfaces situated underneath a low arch, cave roof, or bridge deck.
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

/// Compute 4-corner voxel contact AO for a `-Y` underside ceiling face
/// (`[v0=(x0,z0), v1=(x0,z1), v2=(x1,z1), v3=(x1,z0)]`).
fn compute_bottom_ao(
    halo: &TileHalo<'_>,
    ix: i32,
    iz: i32,
    y_q: Q,
    ao_probe_q: Q,
) -> ([u8; 4], [f32; 4]) {
    const CORNERS: [(i32, i32); 4] = [(-1, -1), (-1, 1), (1, 1), (1, -1)];
    let lo = Q(y_q.0.saturating_sub(ao_probe_q.0));
    let hi = y_q;
    // Undersides face away from sky light, giving natural arch/overhang soffit depth.
    const UNDERSIDE_SKY_BASE: f32 = 0.86;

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

/// Compute 4-corner contact AO for a vertical side face (`[v0=top-start, v1=top-end, v2=bot-end, v3=bot-start]`).
fn compute_side_ao(
    halo: &TileHalo<'_>,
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

    // Mid-band vertical check for lateral concave walls meeting this face.
    let wall_top_band_lo = Q(hi_q.0.saturating_sub(ao_probe_q.0)).max(lo_q);
    let wall_bot_band_hi = Q(lo_q.0.saturating_add(ao_probe_q.0)).min(hi_q);

    // Check overhead overhang lip & cliff-foot ground directly in front of this face.
    let overhang_front = halo.has_solid_in_range(fx, fz, top_lo, top_hi);
    let ground_front = halo.has_solid_in_range(fx, fz, bot_lo, bot_hi);

    // Lateral wall occluders at start (-t) and end (+t) in the front air column.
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

#[inline]
fn eval_material(
    material_fn: Option<&dyn Fn(f64, f64, f64, ReliefMaterialId) -> SurfaceMaterialSample>,
    wx: f64,
    wy: f64,
    wz: f64,
    material: ReliefMaterialId,
    face_normal: [f32; 3],
    macro_slope_rad: f32,
) -> SurfaceMaterialSample {
    if let Some(f) = material_fn {
        f(wx, wy, wz, material)
    } else {
        default_surface_material_sample(material, face_normal, macro_slope_rad)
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
    #[inline]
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

    /// True if AO is invariant along the horizontal `+X` direction for a top face (`v0=v1, v3=v2`)
    /// or underside face (`v0=v3, v1=v2`).
    #[inline]
    const fn ao_const_along_x(self, is_top: bool) -> bool {
        if is_top {
            self.ao[0] == self.ao[1] && self.ao[3] == self.ao[2]
        } else {
            self.ao[0] == self.ao[3] && self.ao[1] == self.ao[2]
        }
    }

    /// True if AO is invariant along the horizontal `+Z` direction for a top face (`v0=v3, v1=v2`)
    /// or underside face (`v0=v1, v3=v2`).
    #[inline]
    const fn ao_const_along_z(self, is_top: bool) -> bool {
        if is_top {
            self.ao[0] == self.ao[3] && self.ao[1] == self.ao[2]
        } else {
            self.ao[0] == self.ao[1] && self.ao[3] == self.ao[2]
        }
    }

    /// True if side-face AO is constant along the horizontal run axis (`v0 == v1 && v3 == v2`).
    #[inline]
    const fn ao_const_along_side_run(self) -> bool {
        self.ao[0] == self.ao[1] && self.ao[3] == self.ao[2]
    }
}

#[derive(Clone, Copy)]
struct HorizFaceCell {
    key: MergeKey,
    material: ReliefMaterialId,
    ao_vals: [f32; 4],
    custom0: [f32; 4],
    custom1: [f32; 4],
}

#[derive(Clone, Copy)]
struct SparseHorizEntry {
    y_raw: i64,
    idx: u32,
    cell: HorizFaceCell,
}

#[derive(Clone, Copy)]
struct SideFaceCell {
    key: MergeKey,
    material: ReliefMaterialId,
    ao_vals: [f32; 4],
    custom0: [f32; 4],
    custom1: [f32; 4],
}

#[derive(Clone, Copy)]
struct SparseSideEntry {
    dir: SideDir,
    plane_idx: u32,
    lo_raw: i64,
    hi_raw: i64,
    run_idx: u32,
    cell: SideFaceCell,
}

fn sort_and_compact_horiz(entries: &mut Vec<SparseHorizEntry>) {
    if entries.len() <= 1 {
        return;
    }
    entries.sort_by_key(|e| (e.y_raw, e.idx));
    let mut write = 0usize;
    for read in 1..entries.len() {
        if entries[write].y_raw == entries[read].y_raw && entries[write].idx == entries[read].idx {
            entries[write] = entries[read];
        } else {
            write += 1;
            if write != read {
                entries[write] = entries[read];
            }
        }
    }
    entries.truncate(write + 1);
}

fn sort_and_compact_sides(entries: &mut Vec<SparseSideEntry>) {
    if entries.len() <= 1 {
        return;
    }
    entries.sort_by_key(|e| (e.dir, e.plane_idx, e.lo_raw, e.hi_raw, e.run_idx));
    let mut write = 0usize;
    for read in 1..entries.len() {
        let same = entries[write].dir == entries[read].dir
            && entries[write].plane_idx == entries[read].plane_idx
            && entries[write].lo_raw == entries[read].lo_raw
            && entries[write].hi_raw == entries[read].hi_raw
            && entries[write].run_idx == entries[read].run_idx;
        if same {
            entries[write] = entries[read];
        } else {
            write += 1;
            if write != read {
                entries[write] = entries[read];
            }
        }
    }
    entries.truncate(write + 1);
}

struct MeshBuilder {
    positions: Vec<[f32; 3]>,
    normals: Vec<[f32; 3]>,
    uvs: Vec<[f32; 2]>,
    colors: Vec<[f32; 4]>,
    custom0: Vec<[f32; 4]>,
    custom1: Vec<[f32; 4]>,
    indices: Vec<u32>,
    collider_tris: Vec<[f32; 3]>,
}

impl MeshBuilder {
    fn with_capacity(quad_cap: usize) -> Self {
        Self {
            positions: Vec::with_capacity(quad_cap * 4),
            normals: Vec::with_capacity(quad_cap * 4),
            uvs: Vec::with_capacity(quad_cap * 4),
            colors: Vec::with_capacity(quad_cap * 4),
            custom0: Vec::with_capacity(quad_cap * 4),
            custom1: Vec::with_capacity(quad_cap * 4),
            indices: Vec::with_capacity(quad_cap * 6),
            collider_tris: Vec::with_capacity(quad_cap * 6),
        }
    }

    /// Emit one CW-wound quad into visual buffers AND exact single-source-of-truth `collider_tris`,
    /// flipping the triangulation diagonal on AO anisotropy to prevent shading artifacts.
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
        let base = self.positions.len() as u32;
        for i in 0..4 {
            let ao = ao_vals[i].clamp(0.0, 1.0);
            self.positions.push(verts[i]);
            self.normals.push(normal);
            self.uvs.push(uvs[i]);
            self.colors
                .push([base_rgb[0] * ao, base_rgb[1] * ao, base_rgb[2] * ao, ao]);
            self.custom0.push(custom0);
            self.custom1.push(custom1);
        }

        // Flip diagonal when `ao0 + ao2 < ao1 + ao3` so dark corner occlusion never bleeds diagonally.
        let flip_diag = (ao_vals[0] + ao_vals[2]) + 1e-4 < (ao_vals[1] + ao_vals[3]);
        if flip_diag {
            self.indices
                .extend_from_slice(&[base, base + 1, base + 3, base + 1, base + 2, base + 3]);
            self.collider_tris.extend_from_slice(&[
                verts[0], verts[1], verts[3], verts[1], verts[2], verts[3],
            ]);
        } else {
            self.indices
                .extend_from_slice(&[base, base + 1, base + 2, base, base + 2, base + 3]);
            self.collider_tris.extend_from_slice(&[
                verts[0], verts[1], verts[2], verts[0], verts[2], verts[3],
            ]);
        }
    }
}

#[inline]
#[allow(clippy::too_many_arguments)]
fn push_horizontal_quad(
    builder: &mut MeshBuilder,
    cell: HorizFaceCell,
    normal: [f32; 3],
    x0: usize,
    z0: usize,
    w: usize,
    h: usize,
    cs: f32,
    y: f32,
    is_top: bool,
) {
    let px0 = (x0 as f32) * cs;
    let px1 = ((x0 + w) as f32) * cs;
    let pz0 = (z0 as f32) * cs;
    let pz1 = ((z0 + h) as f32) * cs;

    let (verts, uvs) = if is_top {
        (
            [
                [px0, y, pz0],
                [px1, y, pz0],
                [px1, y, pz1],
                [px0, y, pz1],
            ],
            [[px0, pz0], [px1, pz0], [px1, pz1], [px0, pz1]],
        )
    } else {
        // Underside (-Y) CW winding when viewed from below.
        (
            [
                [px0, y, pz0],
                [px0, y, pz1],
                [px1, y, pz1],
                [px1, y, pz0],
            ],
            [[px0, pz0], [px0, pz1], [px1, pz1], [px1, pz0]],
        )
    };

    let rgb = material_base_rgb(cell.material, normal);
    builder.push_quad(verts, normal, uvs, rgb, cell.ao_vals, cell.custom0, cell.custom1);
}

/// Perform lossless 2D greedy quad merging over one horizontal elevation slice (`+Y` or `-Y`)
/// using compact sparse entries and a single reused scratch grid (zero per-slice allocations).
#[allow(clippy::too_many_arguments)]
fn emit_horizontal_slice_sparse(
    builder: &mut MeshBuilder,
    group: &[SparseHorizEntry],
    scratch: &mut Vec<Option<HorizFaceCell>>,
    n: u32,
    cs: f32,
    y: f32,
    is_top: bool,
    greedy: bool,
) -> usize {
    let nu = n as usize;
    let normal = if is_top {
        [0.0, 1.0, 0.0]
    } else {
        [0.0, -1.0, 0.0]
    };

    // Fast path: single-cell slices (common on sloped terrain) or non-greedy mode emit directly
    // without touching the dense scratch grid.
    if group.len() == 1 || !greedy {
        for entry in group {
            let idx = entry.idx as usize;
            let z0 = idx / nu;
            let x0 = idx % nu;
            push_horizontal_quad(builder, entry.cell, normal, x0, z0, 1, 1, cs, y, is_top);
        }
        return group.len();
    }

    let slice_len = nu * nu;
    if scratch.len() < slice_len {
        scratch.resize(slice_len, None);
    }

    for entry in group {
        scratch[entry.idx as usize] = Some(entry.cell);
    }

    let mut quad_count = 0usize;
    for entry in group {
        let start_idx = entry.idx as usize;
        let Some(cell) = scratch[start_idx] else {
            continue;
        };
        let z0 = start_idx / nu;
        let x0 = start_idx % nu;

        let mut w = 1usize;
        let mut h = 1usize;

        if cell.key.ao_const_along_x(is_top) {
            while x0 + w < nu {
                let idx = z0 * nu + (x0 + w);
                if let Some(next) = scratch[idx] {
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
                    match scratch[idx] {
                        Some(next) if next.key == cell.key => {}
                        _ => break 'grow_z,
                    }
                }
                h += 1;
            }
        }

        // Clearing consumed slots marks them visited AND leaves `scratch` all-`None` for the next slice.
        for dz in 0..h {
            for dx in 0..w {
                scratch[(z0 + dz) * nu + (x0 + dx)] = None;
            }
        }

        push_horizontal_quad(builder, cell, normal, x0, z0, w, h, cs, y, is_top);
        quad_count += 1;
    }

    quad_count
}

/// Perform lossless 1D horizontal run merging along a coplanar vertical wall strip directly from
/// sorted sparse entries (zero dense `vec![None; n]` allocations).
#[allow(clippy::too_many_arguments)]
fn emit_side_row_sparse(
    builder: &mut MeshBuilder,
    group: &[SparseSideEntry],
    dir: SideDir,
    plane_idx: u32,
    cs: f32,
    y_lo: f32,
    y_hi: f32,
    greedy: bool,
) -> usize {
    let normal = dir.normal();
    let plane_coord = (plane_idx as f32) * cs;
    let mut quad_count = 0usize;
    let mut g = 0usize;

    while g < group.len() {
        let start_run = group[g].run_idx as usize;
        let cell = group[g].cell;

        let mut run = 1usize;
        if greedy && cell.key.ao_const_along_side_run() {
            while g + run < group.len() {
                let next = group[g + run];
                if next.run_idx as usize == start_run + run && next.cell.key == cell.key {
                    run += 1;
                } else {
                    break;
                }
            }
        }

        let r0 = (start_run as f32) * cs;
        let r1 = ((start_run + run) as f32) * cs;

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

        let rgb = material_base_rgb(cell.material, normal);
        builder.push_quad(verts, normal, uvs, rgb, cell.ao_vals, cell.custom0, cell.custom1);
        quad_count += 1;
        g += run;
    }

    quad_count
}
