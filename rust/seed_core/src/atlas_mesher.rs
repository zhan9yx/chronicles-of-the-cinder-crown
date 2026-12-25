//! Deterministic runtime voxel chunk atlas mesher (M1 single-page compatible + Blueprint §1.3 multi-page engine).
//!
//! Performs pure-geometry 2D greedy merging across all 6 axial face directions
//! grouped strictly by `RenderBucket` (ignoring per-voxel albedo and material
//! differences within the same bucket), bakes 26-neighborhood 4-corner ambient
//! occlusion, encodes full 16-bit semantic material IDs in RG8 + PBR channels
//! + independent coverage/emission maps, and packs face tiles into deterministic
//! power-of-two atlas pages (up to `2048x2048`) with 1px clamped gutter and
//! exact content-boundary UVs (no fixed `0.001` UV inset in `mesh_pages`).

use crate::material::SemanticMaterialTable;
use crate::voxel_field::{BRICK_SIZE, BrickHalo, FieldView, VoxelCell, VoxelField, brick_origin};
use std::collections::BTreeMap;
use thiserror::Error;

/// Minimum power-of-two atlas dimension along each axis.
const MIN_ATLAS_DIM: u32 = 16;
/// Legacy single-page upper bound for `build_chunk_atlas_mesh`.
const MAX_ATLAS_DIM: u32 = 16_384;
/// Legacy sub-texel UV inset retained strictly for M1 `build_chunk_atlas_mesh` compatibility.
const LEGACY_UV_TEXEL_INSET: f32 = 0.001;

/// Blueprint §1.3 maximum atlas page dimension (`2048x2048`).
pub const MAX_ATLAS_PAGE_DIM: u32 = 2_048;
/// Blueprint §1.3 1-texel clamped gutter around every packed content rect.
pub const ATLAS_GUTTER_PX: u32 = 1;
/// Hard safety cap on pages emitted by a single `mesh_pages` batch.
pub const MAX_ATLAS_PAGES: usize = 256;

/// Errors returned by fallible single-page and multi-page meshing APIs.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum MeshError {
    #[error("invalid brick range: min {min:?} exceeds max {max:?}")]
    InvalidBrickRange { min: [i32; 3], max: [i32; 3] },
    #[error("unsupported LOD level {0} (supported: 0..=4)")]
    UnsupportedLod(u8),
    #[error("invalid atlas page dimension {0} (must be power of two in 16..=2048)")]
    InvalidPageDimension(u32),
    #[error("single-page atlas overflow: {quad_count} quads cannot fit within {max_page_dim}x{max_page_dim}")]
    SinglePageOverflow { quad_count: usize, max_page_dim: u32 },
    #[error("atlas pagination exceeded maximum page limit ({max_pages})")]
    PageLimitExceeded { max_pages: usize },
    #[error("u32 vertex index {index} exceeds i32::MAX (vertex_count={vertex_count})")]
    IndexOverflowI32 { index: u32, vertex_count: usize },
    #[error("integer overflow while computing atlas or mesh dimensions")]
    DimensionOverflow,
}

/// Render pass bucket used to partition greedy face merging.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum RenderBucket {
    Opaque,
    Translucent,
    Emissive,
}

/// Inclusive brick coordinate range `[min, max]` for `mesh_pages`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BrickRange {
    pub min: [i32; 3],
    pub max: [i32; 3],
}

impl BrickRange {
    pub const fn new(min: [i32; 3], max: [i32; 3]) -> Self {
        Self { min, max }
    }

    pub const fn single(brick: [i32; 3]) -> Self {
        Self {
            min: brick,
            max: brick,
        }
    }

    /// Derive the minimal inclusive brick range covering all occupied bricks in `view`.
    pub fn from_field(view: &FieldView<'_>) -> Option<Self> {
        let coords = view.sorted_brick_coords();
        let first = *coords.first()?;
        let mut min = [first.0, first.1, first.2];
        let mut max = [first.0, first.1, first.2];
        for (bx, by, bz) in coords {
            min[0] = min[0].min(bx);
            min[1] = min[1].min(by);
            min[2] = min[2].min(bz);
            max[0] = max[0].max(bx);
            max[1] = max[1].max(by);
            max[2] = max[2].max(bz);
        }
        Some(Self { min, max })
    }

    #[inline]
    pub const fn is_valid(&self) -> bool {
        self.min[0] <= self.max[0] && self.min[1] <= self.max[1] && self.min[2] <= self.max[2]
    }

    #[inline]
    pub const fn contains(&self, brick: (i32, i32, i32)) -> bool {
        brick.0 >= self.min[0]
            && brick.0 <= self.max[0]
            && brick.1 >= self.min[1]
            && brick.1 <= self.max[1]
            && brick.2 >= self.min[2]
            && brick.2 <= self.max[2]
    }
}

/// Axis-aligned world-space bounding box in meters.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct MeshBounds {
    pub min: [f32; 3],
    pub max: [f32; 3],
}

impl Default for MeshBounds {
    fn default() -> Self {
        Self {
            min: [0.0; 3],
            max: [0.0; 3],
        }
    }
}

/// Single packed atlas page (`<= 2048x2048`) with 1px clamped gutter and separate semantic/coverage channels.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AtlasPage {
    pub page_index: u32,
    pub width: u32,
    pub height: u32,
    pub gutter_px: u32,
    /// RGBA8: RGB = sRGB voxel albedo, A = baked 26-neighborhood AO (never translucent opacity).
    pub albedo_ao_rgba: Vec<u8>,
    /// RGBA8: R = `semantic_material_id` low byte, G = high byte (`0..=65535`), B = roughness, A = metallic.
    pub mat_rg8_ba_rgba: Vec<u8>,
    /// R8: independent coverage/opacity (`255` opaque, `<255` translucent).
    pub coverage_a: Vec<u8>,
    /// R8: independent emission intensity (`0..=255`).
    pub emissive_a: Vec<u8>,
    /// Number of packed texels (including 1px gutters) written into this page.
    pub used_texels: u64,
    /// Total resident byte footprint across all page texture buffers.
    pub resident_bytes: usize,
}

impl AtlasPage {
    #[inline]
    fn texel_index(&self, tx: u32, ty: u32) -> Option<usize> {
        if tx >= self.width || ty >= self.height {
            return None;
        }
        (ty as usize)
            .checked_mul(self.width as usize)?
            .checked_add(tx as usize)
    }

    pub fn sample_albedo_ao(&self, tx: u32, ty: u32) -> Option<[u8; 4]> {
        let base = self.texel_index(tx, ty)?.checked_mul(4)?;
        let s = self.albedo_ao_rgba.get(base..base + 4)?;
        Some([s[0], s[1], s[2], s[3]])
    }

    pub fn sample_mat_rg8_ba(&self, tx: u32, ty: u32) -> Option<[u8; 4]> {
        let base = self.texel_index(tx, ty)?.checked_mul(4)?;
        let s = self.mat_rg8_ba_rgba.get(base..base + 4)?;
        Some([s[0], s[1], s[2], s[3]])
    }

    /// Reconstruct the full 16-bit `semantic_material_id` (`0..=65535`) from RG8 bytes at `(tx, ty)`.
    pub fn decode_material_id_at(&self, tx: u32, ty: u32) -> Option<u16> {
        let px = self.sample_mat_rg8_ba(tx, ty)?;
        Some(decode_material_id_rg8(px[0], px[1]))
    }

    pub fn sample_coverage(&self, tx: u32, ty: u32) -> Option<u8> {
        let idx = self.texel_index(tx, ty)?;
        self.coverage_a.get(idx).copied()
    }

    pub fn sample_emissive(&self, tx: u32, ty: u32) -> Option<u8> {
        let idx = self.texel_index(tx, ty)?;
        self.emissive_a.get(idx).copied()
    }

    pub fn utilization(&self) -> f32 {
        let total = (self.width as u64).saturating_mul(self.height as u64);
        if total == 0 {
            0.0
        } else {
            (self.used_texels as f32) / (total as f32)
        }
    }
}

/// Contiguous draw surface slice within `MeshBatch::indices` bound to one `(page, bucket, part)`.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MeshSurface {
    pub page: u32,
    pub bucket: RenderBucket,
    pub part: u32,
    pub first_index: u32,
    pub index_count: u32,
}

/// Multi-page greedy-merged mesh batch returned by `mesh_pages`.
#[derive(Debug, Clone, Default)]
pub struct MeshBatch {
    pub pages: Vec<AtlasPage>,
    pub surfaces: Vec<MeshSurface>,
    pub positions: Vec<[f32; 3]>,
    pub normals: Vec<[f32; 3]>,
    pub uvs: Vec<[f32; 2]>,
    pub indices: Vec<u32>,
    /// Per-vertex 4-corner baked AO (`[c0, c1, c2, c3]` in `64..=255`).
    pub ao4: Vec<[u8; 4]>,
    pub bounds: MeshBounds,
    pub source_hash: u64,
    pub exposed_faces: u32,
    pub merged_quads: u32,
    pub material_table_revision: u64,
}

impl MeshBatch {
    /// Validate that every `u32` index fits in signed `i32` before handing off to Godot `PackedInt32Array`.
    pub fn checked_i32_indices(&self) -> Result<Vec<i32>, MeshError> {
        checked_i32_indices_from_slice(&self.indices, self.positions.len())
    }
}

/// Checked conversion from `u32` triangle indices to signed `i32` indices.
pub fn checked_i32_indices_from_slice(
    indices: &[u32],
    vertex_count: usize,
) -> Result<Vec<i32>, MeshError> {
    let mut out = Vec::with_capacity(indices.len());
    for &idx in indices {
        let signed = i32::try_from(idx).map_err(|_| MeshError::IndexOverflowI32 {
            index: idx,
            vertex_count,
        })?;
        out.push(signed);
    }
    Ok(out)
}

/// Output mesh and packed runtime atlas textures for a single voxel chunk (M1 compatible).
#[derive(Debug, Clone, Default)]
pub struct AtlasChunkMesh {
    pub positions: Vec<[f32; 3]>,
    pub normals: Vec<[f32; 3]>,
    pub uvs: Vec<[f32; 2]>,
    pub indices: Vec<u32>,
    /// Packed RGBA8 albedo + baked AO texture (`4` bytes per texel: RGB voxel albedo, A baked AO).
    pub albedo_ao_rgba: Vec<u8>,
    /// Packed RGBA8 material texture (`4` bytes per texel: R semantic_material_id, G roughness, B metallic, A emission).
    pub mat_id_rgba: Vec<u8>,
    pub atlas_width: u32,
    pub atlas_height: u32,
    pub exposed_faces: u32,
    pub merged_quads: u32,
}

/// Pack 8-bit RGB channels into a `u32` (`0x00RRGGBB`) for `VoxelCell::palette_index`.
#[inline]
pub const fn pack_rgb(r: u8, g: u8, b: u8) -> u32 {
    ((r as u32) << 16) | ((g as u32) << 8) | (b as u32)
}

/// Unpack 8-bit RGB channels from a `u32` (`0x00RRGGBB`).
#[inline]
pub const fn unpack_rgb(packed: u32) -> [u8; 3] {
    [
        ((packed >> 16) & 0xFF) as u8,
        ((packed >> 8) & 0xFF) as u8,
        (packed & 0xFF) as u8,
    ]
}

/// Encode a 16-bit semantic material ID into `[low_byte, high_byte]` for RG8 storage.
#[inline]
pub const fn encode_material_id_rg8(semantic_material_id: u16) -> [u8; 2] {
    [
        (semantic_material_id & 0xFF) as u8,
        ((semantic_material_id >> 8) & 0xFF) as u8,
    ]
}

/// Decode a 16-bit semantic material ID (`0..=65535`) from RG8 `[low_byte, high_byte]`.
#[inline]
pub const fn decode_material_id_rg8(r: u8, g: u8) -> u16 {
    (r as u16) | ((g as u16) << 8)
}

/// Classify a semantic material ID into its `RenderBucket`.
pub fn classify_render_bucket(
    semantic_material_id: u16,
    materials: &SemanticMaterialTable,
) -> RenderBucket {
    let Some(mat) = materials.get_by_id(semantic_material_id) else {
        return RenderBucket::Opaque;
    };

    let key = mat.key.to_ascii_lowercase();
    if is_emissive_key(&key) {
        return RenderBucket::Emissive;
    }
    if is_translucent_key(&key) || mat.is_fluid_placeholder {
        return RenderBucket::Translucent;
    }
    RenderBucket::Opaque
}

/// Encode `[semantic_material_id_u8, roughness, metallic, emission]` for legacy M1 `mat_id_rgba`.
pub fn material_pbr_rgba(
    semantic_material_id: u16,
    materials: &SemanticMaterialTable,
) -> [u8; 4] {
    let id_u8 = if semantic_material_id > u8::MAX as u16 {
        u8::MAX
    } else {
        semantic_material_id as u8
    };

    let Some(mat) = materials.get_by_id(semantic_material_id) else {
        return [id_u8, 200, 0, 0];
    };

    let key = mat.key.to_ascii_lowercase();
    let sound = mat.sound_group.to_ascii_lowercase();

    let emission: u8 = if key.contains("emissive") || key == "lantern" || key == "glow" {
        255
    } else if key == "magma" || key == "lava" || key == "molten" {
        220
    } else {
        0
    };

    let is_metal = key == "metal"
        || key == "forged_metal"
        || key == "iron"
        || key == "brass"
        || key == "steel"
        || key == "copper"
        || key == "bronze"
        || key == "gold"
        || sound == "metal";

    let metallic: u8 = if is_metal { 230 } else { 0 };

    let roughness: u8 = if key == "water" {
        20
    } else if key.contains("glass") {
        28
    } else if key == "ice" {
        44
    } else if key == "glaze" || key == "ceramic" || key == "porcelain" {
        56
    } else if emission > 0 {
        if key == "magma" || key == "lava" || key == "molten" {
            110
        } else {
            64
        }
    } else if is_metal {
        72
    } else if key == "stone" || key == "ashlar" || key == "tile" {
        210
    } else if key == "timber" || key == "wood" || key == "endgrain" {
        195
    } else if key == "fabric"
        || key == "silk"
        || key == "fur"
        || key == "feather"
        || key == "foliage"
        || key == "thatch"
        || key == "soil"
        || key == "sand"
        || key == "snow"
        || key == "plaster"
        || key == "matte_voxel"
    {
        235
    } else {
        200
    };

    [id_u8, roughness, metallic, emission]
}

/// Encode Blueprint §1.3 v2 channels:
/// - `mat_rg8_ba`: `[id_lo, id_hi, roughness, metallic]`
/// - `coverage_a`: independent coverage/opacity (`255` opaque, `<255` translucent)
/// - `emissive_a`: independent emission intensity (`0..=255`)
pub fn material_rg8_ba_rgba(
    semantic_material_id: u16,
    materials: &SemanticMaterialTable,
) -> ([u8; 4], u8, u8) {
    let [id_lo, id_hi] = encode_material_id_rg8(semantic_material_id);
    let [_, roughness, metallic, emission] = material_pbr_rgba(semantic_material_id, materials);
    let bucket = classify_render_bucket(semantic_material_id, materials);

    let coverage_a = if bucket == RenderBucket::Translucent {
        if let Some(mat) = materials.get_by_id(semantic_material_id) {
            let key = mat.key.to_ascii_lowercase();
            if key == "water" {
                160
            } else if key == "ice" {
                196
            } else if key.contains("glass") {
                128
            } else {
                144
            }
        } else {
            128
        }
    } else {
        255
    };

    ([id_lo, id_hi, roughness, metallic], coverage_a, emission)
}

#[inline]
fn is_emissive_key(lowered_key: &str) -> bool {
    lowered_key.contains("emissive")
        || lowered_key == "magma"
        || lowered_key == "lava"
        || lowered_key == "molten"
        || lowered_key == "lantern"
        || lowered_key == "glow"
}

#[inline]
fn is_translucent_key(lowered_key: &str) -> bool {
    lowered_key == "glass"
        || lowered_key == "water"
        || lowered_key == "ice"
        || lowered_key == "oil"
        || lowered_key.contains("glass")
        || lowered_key.contains("translucent")
}

#[derive(Clone, Copy)]
struct FaceSpec {
    normal: [i32; 3],
    u_axis: [i32; 3],
    v_axis: [i32; 3],
    /// Index of the slice depth axis (`0 = X`, `1 = Y`, `2 = Z`).
    depth_axis: usize,
    /// Index of the 2D `u` axis (`0 = X`, `1 = Y`, `2 = Z`).
    u_axis_idx: usize,
    /// Index of the 2D `v` axis (`0 = X`, `1 = Y`, `2 = Z`).
    v_axis_idx: usize,
    /// Plane offset along `depth_axis` (`1` for positive faces, `0` for negative faces).
    plane_offset: i32,
    /// True when `u_axis x v_axis == normal` (CCW winding is `(0, 2, 1), (0, 3, 2)`).
    flip_winding: bool,
}

const FACE_SPECS: [FaceSpec; 6] = [
    // +Y (top)
    FaceSpec {
        normal: [0, 1, 0],
        u_axis: [1, 0, 0],
        v_axis: [0, 0, 1],
        depth_axis: 1,
        u_axis_idx: 0,
        v_axis_idx: 2,
        plane_offset: 1,
        flip_winding: true,
    },
    // -Y (bottom)
    FaceSpec {
        normal: [0, -1, 0],
        u_axis: [1, 0, 0],
        v_axis: [0, 0, 1],
        depth_axis: 1,
        u_axis_idx: 0,
        v_axis_idx: 2,
        plane_offset: 0,
        flip_winding: false,
    },
    // +X (right)
    FaceSpec {
        normal: [1, 0, 0],
        u_axis: [0, 0, 1],
        v_axis: [0, 1, 0],
        depth_axis: 0,
        u_axis_idx: 2,
        v_axis_idx: 1,
        plane_offset: 1,
        flip_winding: true,
    },
    // -X (left)
    FaceSpec {
        normal: [-1, 0, 0],
        u_axis: [0, 0, 1],
        v_axis: [0, 1, 0],
        depth_axis: 0,
        u_axis_idx: 2,
        v_axis_idx: 1,
        plane_offset: 0,
        flip_winding: false,
    },
    // +Z (front)
    FaceSpec {
        normal: [0, 0, 1],
        u_axis: [1, 0, 0],
        v_axis: [0, 1, 0],
        depth_axis: 2,
        u_axis_idx: 0,
        v_axis_idx: 1,
        plane_offset: 1,
        flip_winding: false,
    },
    // -Z (back)
    FaceSpec {
        normal: [0, 0, -1],
        u_axis: [1, 0, 0],
        v_axis: [0, 1, 0],
        depth_axis: 2,
        u_axis_idx: 0,
        v_axis_idx: 1,
        plane_offset: 0,
        flip_winding: true,
    },
];

// ============================================================================
// Blueprint §1.3 Multi-Page Engine (`mesh_pages`)
// ============================================================================

#[derive(Clone, Copy)]
struct PagedFaceCell {
    albedo_ao: [u8; 4],
    mat_rg8_ba: [u8; 4],
    coverage_a: u8,
    emissive_a: u8,
    ao4: [u8; 4],
}

#[derive(Clone, Copy)]
struct SliceCellEntry {
    d: i32,
    bucket: RenderBucket,
    v: i32,
    u: i32,
    cell: PagedFaceCell,
}

struct PagedQuad {
    bucket: RenderBucket,
    part: u32,
    corners: [[f32; 3]; 4],
    normal: [f32; 3],
    flip_winding: bool,
    width: u32,
    height: u32,
    corner_ao4: [[u8; 4]; 4],
    albedo_ao_texels: Vec<[u8; 4]>,
    mat_rg8_ba_texels: Vec<[u8; 4]>,
    coverage_texels: Vec<u8>,
    emissive_texels: Vec<u8>,
}

struct PagePlacement {
    quad_idx: usize,
    slot_x: u32,
    slot_y: u32,
}

struct PackedPageLayout {
    width: u32,
    height: u32,
    placements: Vec<PagePlacement>,
}

/// Build a deterministic, multi-page greedy-merged mesh batch over `range` at `lod` (`0..=4`).
///
/// Enforces Blueprint §1.3 contracts:
/// - `2048x2048` maximum page size with 1px clamped gutter and exact content-boundary UVs (no `0.001` inset).
/// - Full 16-bit `semantic_material_id` encoded in RG8 (`mat_rg8_ba_rgba`), separate `coverage_a` and `emissive_a`.
/// - `albedo_ao_rgba.a` stores baked AO only (never glass/water opacity).
/// - Strictly partitioned `RenderBucket` surfaces (`Opaque`, `Translucent`, `Emissive`).
/// - Cross-brick 1-cell halo sampling and 26-neighborhood 4-corner AO across negative/positive bricks.
/// - Deterministic scan order: identical output regardless of brick insertion order.
pub fn mesh_pages(
    view: &FieldView<'_>,
    range: BrickRange,
    lod: u8,
    table: &SemanticMaterialTable,
) -> Result<MeshBatch, MeshError> {
    mesh_pages_with_max_page_dim(view, range, lod, table, MAX_ATLAS_PAGE_DIM)
}

/// Multi-page mesher with a configurable maximum power-of-two page dimension (`16..=2048`).
pub fn mesh_pages_with_max_page_dim(
    view: &FieldView<'_>,
    range: BrickRange,
    lod: u8,
    table: &SemanticMaterialTable,
    max_page_dim: u32,
) -> Result<MeshBatch, MeshError> {
    if !range.is_valid() {
        return Err(MeshError::InvalidBrickRange {
            min: range.min,
            max: range.max,
        });
    }
    if lod > 4 {
        return Err(MeshError::UnsupportedLod(lod));
    }
    if max_page_dim < MIN_ATLAS_DIM
        || max_page_dim > MAX_ATLAS_PAGE_DIM
        || !max_page_dim.is_power_of_two()
    {
        return Err(MeshError::InvalidPageDimension(max_page_dim));
    }

    let lod_step: i32 = 1i32
        .checked_shl(lod as u32)
        .ok_or(MeshError::UnsupportedLod(lod))?;
    let max_content_dim: usize = (max_page_dim as usize)
        .checked_sub((ATLAS_GUTTER_PX as usize).saturating_mul(2))
        .ok_or(MeshError::InvalidPageDimension(max_page_dim))?;
    if max_content_dim == 0 {
        return Err(MeshError::InvalidPageDimension(max_page_dim));
    }

    let vs = view.voxel_size_meters();
    let cell_meters = (lod_step as f32) * vs;

    // Collect occupied bricks in deterministic sorted order `(by, bz, bx)`.
    let active_bricks: Vec<(i32, i32, i32)> = view
        .sorted_brick_coords()
        .into_iter()
        .filter(|&b| range.contains(b))
        .collect();

    let source_hash = compute_source_hash(view, range, lod, &active_bricks);

    if active_bricks.is_empty() {
        return Ok(MeshBatch {
            source_hash,
            material_table_revision: view.material_table_revision(),
            ..MeshBatch::default()
        });
    }

    // Collect exposed face cells into compact flat per-face buckets (zero nested BTreeMap nodes).
    let mut face_cells: [Vec<SliceCellEntry>; 6] = std::array::from_fn(|_| Vec::new());
    let mut exposed_faces: u32 = 0;

    if lod_step == 1 {
        for brick in active_bricks {
            let halo = view.sample_brick_halo(brick);
            let origin = brick_origin(brick);

            for ly in 0..BRICK_SIZE as i32 {
                let wy = origin[1].saturating_add(ly);
                for lz in 0..BRICK_SIZE as i32 {
                    let wz = origin[2].saturating_add(lz);
                    for lx in 0..BRICK_SIZE as i32 {
                        let Some(cell) = halo.sample_local(lx, ly, lz) else {
                            continue;
                        };
                        let wx = origin[0].saturating_add(lx);
                        let world_coord = [wx, wy, wz];
                        let bucket = classify_render_bucket(cell.semantic_material_id, table);
                        let rgb = unpack_rgb(cell.palette_index);
                        let (mat_rg8_ba, coverage_a, emissive_a) =
                            material_rg8_ba_rgba(cell.semantic_material_id, table);

                        for (face_idx, spec) in FACE_SPECS.iter().enumerate() {
                            let neighbor = halo.sample_local(
                                lx.saturating_add(spec.normal[0]),
                                ly.saturating_add(spec.normal[1]),
                                lz.saturating_add(spec.normal[2]),
                            );

                            if !is_face_exposed(cell, bucket, neighbor, spec, table) {
                                continue;
                            }

                            exposed_faces = exposed_faces.saturating_add(1);
                            let (ao4, scalar_ao) =
                                compute_halo_face_ao4(&halo, [lx, ly, lz], spec, table);
                            let d = world_coord[spec.depth_axis];
                            let u = world_coord[spec.u_axis_idx];
                            let v = world_coord[spec.v_axis_idx];

                            face_cells[face_idx].push(SliceCellEntry {
                                d,
                                bucket,
                                v,
                                u,
                                cell: PagedFaceCell {
                                    albedo_ao: [rgb[0], rgb[1], rgb[2], scalar_ao],
                                    mat_rg8_ba,
                                    coverage_a,
                                    emissive_a,
                                    ao4,
                                },
                            });
                        }
                    }
                }
            }
        }
    } else {
        // LOD > 0: sample discrete surface cells at `lod_step` stride (never averaging semantic IDs).
        let cells_per_brick = (BRICK_SIZE as i32) / lod_step;
        let per_brick_vol = (cells_per_brick.max(0) as usize).saturating_pow(3);
        let mut lod_coords: Vec<[i32; 3]> =
            Vec::with_capacity(active_bricks.len().saturating_mul(per_brick_vol));
        for brick in active_bricks {
            let origin = brick_origin(brick);
            for gy in 0..cells_per_brick {
                for gz in 0..cells_per_brick {
                    for gx in 0..cells_per_brick {
                        let cx = origin[0].div_euclid(lod_step).saturating_add(gx);
                        let cy = origin[1].div_euclid(lod_step).saturating_add(gy);
                        let cz = origin[2].div_euclid(lod_step).saturating_add(gz);
                        lod_coords.push([cx, cy, cz]);
                    }
                }
            }
        }
        lod_coords.sort_unstable();
        lod_coords.dedup();

        for gcoord in lod_coords {
            let Some(cell) = sample_lod_cell_view(view, lod_step, gcoord) else {
                continue;
            };
            let bucket = classify_render_bucket(cell.semantic_material_id, table);
            let rgb = unpack_rgb(cell.palette_index);
            let (mat_rg8_ba, coverage_a, emissive_a) =
                material_rg8_ba_rgba(cell.semantic_material_id, table);

            for (face_idx, spec) in FACE_SPECS.iter().enumerate() {
                let ncoord = [
                    gcoord[0].saturating_add(spec.normal[0]),
                    gcoord[1].saturating_add(spec.normal[1]),
                    gcoord[2].saturating_add(spec.normal[2]),
                ];
                let neighbor = sample_lod_cell_view(view, lod_step, ncoord);
                if !is_face_exposed(cell, bucket, neighbor, spec, table) {
                    continue;
                }

                exposed_faces = exposed_faces.saturating_add(1);
                let (ao4, scalar_ao) =
                    compute_view_face_ao4(view, lod_step, gcoord, spec, table);
                let d = gcoord[spec.depth_axis];
                let u = gcoord[spec.u_axis_idx];
                let v = gcoord[spec.v_axis_idx];

                face_cells[face_idx].push(SliceCellEntry {
                    d,
                    bucket,
                    v,
                    u,
                    cell: PagedFaceCell {
                        albedo_ao: [rgb[0], rgb[1], rgb[2], scalar_ao],
                        mat_rg8_ba,
                        coverage_a,
                        emissive_a,
                        ao4,
                    },
                });
            }
        }
    }

    // Pure-geometry 2D greedy merging per `(face_idx, d, bucket)` slice in exact canonical order,
    // using a reused flat 2D slice buffer (and sorted sparse fallback for ultra-wide disjoint ranges),
    // splitting rectangles cleanly at `max_content_dim` so every quad fits with its 1px gutter.
    const MAX_FLAT_SLICE_CELLS: usize = 65_536;
    let mut quads: Vec<PagedQuad> = Vec::new();
    let mut flat_grid: Vec<u32> = Vec::new();
    let mut sparse_visited: Vec<bool> = Vec::new();

    for (face_idx, entries) in face_cells.iter_mut().enumerate() {
        if entries.is_empty() {
            continue;
        }
        let Some(spec) = FACE_SPECS.get(face_idx) else {
            continue;
        };
        let normal_f32 = [
            spec.normal[0] as f32,
            spec.normal[1] as f32,
            spec.normal[2] as f32,
        ];

        // Stable sort by `(d, bucket, v, u)` preserves exact BTreeMap order and last-write semantics.
        entries.sort_by_key(|e| (e.d, e.bucket, e.v, e.u));
        // Compact any hypothetical duplicate `(d, bucket, v, u)` keeping the last entry.
        if entries.len() > 1 {
            let mut write = 0usize;
            for read in 1..entries.len() {
                let same_key = entries[write].d == entries[read].d
                    && entries[write].bucket == entries[read].bucket
                    && entries[write].v == entries[read].v
                    && entries[write].u == entries[read].u;
                if same_key {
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

        let mut slice_start = 0usize;
        while slice_start < entries.len() {
            let d = entries[slice_start].d;
            let bucket = entries[slice_start].bucket;
            let mut slice_end = slice_start + 1;
            while slice_end < entries.len()
                && entries[slice_end].d == d
                && entries[slice_end].bucket == bucket
            {
                slice_end += 1;
            }
            let slice = &entries[slice_start..slice_end];
            slice_start = slice_end;

            let min_v = slice[0].v;
            let max_v = slice[slice.len() - 1].v;
            let mut min_u = slice[0].u;
            let mut max_u = slice[0].u;
            for e in &slice[1..] {
                if e.u < min_u {
                    min_u = e.u;
                }
                if e.u > max_u {
                    max_u = e.u;
                }
            }

            let span_u_opt = usize::try_from((max_u as i64) - (min_u as i64) + 1).ok();
            let span_v_opt = usize::try_from((max_v as i64) - (min_v as i64) + 1).ok();
            let flat_dims = match (span_u_opt, span_v_opt) {
                (Some(su), Some(sv)) => su.checked_mul(sv).and_then(|area| {
                    if area <= MAX_FLAT_SLICE_CELLS && slice.len() < (u32::MAX as usize) {
                        Some((su, sv, area))
                    } else {
                        None
                    }
                }),
                _ => None,
            };

            if let Some((span_u, span_v, area)) = flat_dims {
                if flat_grid.len() < area {
                    flat_grid.resize(area, 0);
                }
                // Scatter cell indices (1-based; 0 = empty or visited).
                for (local_idx, entry) in slice.iter().enumerate() {
                    let ru = ((entry.u as i64) - (min_u as i64)) as usize;
                    let rv = ((entry.v as i64) - (min_v as i64)) as usize;
                    flat_grid[rv * span_u + ru] = (local_idx as u32) + 1;
                }

                // Scan cells in exact `(v0, u0)` ascending order; consuming cells resets `flat_grid`
                // slots back to `0`, leaving the entire buffer clean for the next slice without fill.
                for entry in slice {
                    let v0 = entry.v;
                    let u0 = entry.u;
                    let ru0 = ((u0 as i64) - (min_u as i64)) as usize;
                    let rv0 = ((v0 as i64) - (min_v as i64)) as usize;
                    let row0 = rv0 * span_u;
                    if flat_grid[row0 + ru0] == 0 {
                        continue;
                    }

                    // Expand width along +u up to `max_content_dim`.
                    let mut w: usize = 1;
                    while w < max_content_dim
                        && ru0 + w < span_u
                        && flat_grid[row0 + ru0 + w] != 0
                    {
                        w += 1;
                    }

                    // Expand height along +v up to `max_content_dim`.
                    let mut h: usize = 1;
                    'expand_v_flat: while h < max_content_dim && rv0 + h < span_v {
                        let row_h = (rv0 + h) * span_u + ru0;
                        for du in 0..w {
                            if flat_grid[row_h + du] == 0 {
                                break 'expand_v_flat;
                            }
                        }
                        h += 1;
                    }

                    let texel_count = w.checked_mul(h).ok_or(MeshError::DimensionOverflow)?;
                    let mut albedo_ao_texels = Vec::with_capacity(texel_count);
                    let mut mat_rg8_ba_texels = Vec::with_capacity(texel_count);
                    let mut coverage_texels = Vec::with_capacity(texel_count);
                    let mut emissive_texels = Vec::with_capacity(texel_count);

                    let mut ao_c0 = [255u8; 4];
                    let mut ao_c1 = [255u8; 4];
                    let mut ao_c2 = [255u8; 4];
                    let mut ao_c3 = [255u8; 4];

                    for dv in 0..h {
                        let row_dv = (rv0 + dv) * span_u + ru0;
                        for du in 0..w {
                            let slot = &mut flat_grid[row_dv + du];
                            let idx_plus_1 = *slot;
                            *slot = 0;
                            let sample = &slice[(idx_plus_1 - 1) as usize].cell;
                            albedo_ao_texels.push(sample.albedo_ao);
                            mat_rg8_ba_texels.push(sample.mat_rg8_ba);
                            coverage_texels.push(sample.coverage_a);
                            emissive_texels.push(sample.emissive_a);
                            if du == 0 && dv == 0 {
                                ao_c0 = sample.ao4;
                            }
                            if du + 1 == w && dv == 0 {
                                ao_c1 = sample.ao4;
                            }
                            if du + 1 == w && dv + 1 == h {
                                ao_c2 = sample.ao4;
                            }
                            if du == 0 && dv + 1 == h {
                                ao_c3 = sample.ao4;
                            }
                        }
                    }

                    let corners = build_world_quad_corners(
                        cell_meters,
                        spec,
                        d,
                        u0,
                        v0,
                        w as i32,
                        h as i32,
                    );

                    quads.push(PagedQuad {
                        bucket,
                        part: 0,
                        corners,
                        normal: normal_f32,
                        flip_winding: spec.flip_winding,
                        width: w as u32,
                        height: h as u32,
                        corner_ao4: [ao_c0, ao_c1, ao_c2, ao_c3],
                        albedo_ao_texels,
                        mat_rg8_ba_texels,
                        coverage_texels,
                        emissive_texels,
                    });
                }
            } else {
                // Sparse sorted-slice fallback for ultra-wide disjoint brick ranges.
                sparse_visited.clear();
                sparse_visited.resize(slice.len(), false);

                for start_idx in 0..slice.len() {
                    if sparse_visited[start_idx] {
                        continue;
                    }
                    let v0 = slice[start_idx].v;
                    let u0 = slice[start_idx].u;

                    // Expand width along +u directly along the sorted contiguous slice.
                    let mut w: usize = 1;
                    while w < max_content_dim {
                        let Some(next_u) = u0.checked_add(w as i32) else {
                            break;
                        };
                        let idx = start_idx + w;
                        if idx < slice.len()
                            && !sparse_visited[idx]
                            && slice[idx].v == v0
                            && slice[idx].u == next_u
                        {
                            w += 1;
                        } else {
                            break;
                        }
                    }

                    // Expand height along +v using one binary search per row + contiguous check.
                    let mut row_starts: Vec<usize> = vec![start_idx];
                    let mut h: usize = 1;
                    'expand_v_sparse: while h < max_content_dim {
                        let Some(next_v) = v0.checked_add(h as i32) else {
                            break;
                        };
                        let Ok(rs) = slice.binary_search_by_key(&(next_v, u0), |e| (e.v, e.u))
                        else {
                            break;
                        };
                        for du in 0..w {
                            let Some(cur_u) = u0.checked_add(du as i32) else {
                                break 'expand_v_sparse;
                            };
                            let idx = rs + du;
                            if idx >= slice.len()
                                || sparse_visited[idx]
                                || slice[idx].v != next_v
                                || slice[idx].u != cur_u
                            {
                                break 'expand_v_sparse;
                            }
                        }
                        row_starts.push(rs);
                        h += 1;
                    }

                    let texel_count = w.checked_mul(h).ok_or(MeshError::DimensionOverflow)?;
                    let mut albedo_ao_texels = Vec::with_capacity(texel_count);
                    let mut mat_rg8_ba_texels = Vec::with_capacity(texel_count);
                    let mut coverage_texels = Vec::with_capacity(texel_count);
                    let mut emissive_texels = Vec::with_capacity(texel_count);

                    let mut ao_c0 = [255u8; 4];
                    let mut ao_c1 = [255u8; 4];
                    let mut ao_c2 = [255u8; 4];
                    let mut ao_c3 = [255u8; 4];

                    for (dv, &rs) in row_starts.iter().enumerate() {
                        for du in 0..w {
                            let idx = rs + du;
                            sparse_visited[idx] = true;
                            let sample = &slice[idx].cell;
                            albedo_ao_texels.push(sample.albedo_ao);
                            mat_rg8_ba_texels.push(sample.mat_rg8_ba);
                            coverage_texels.push(sample.coverage_a);
                            emissive_texels.push(sample.emissive_a);
                            if du == 0 && dv == 0 {
                                ao_c0 = sample.ao4;
                            }
                            if du + 1 == w && dv == 0 {
                                ao_c1 = sample.ao4;
                            }
                            if du + 1 == w && dv + 1 == h {
                                ao_c2 = sample.ao4;
                            }
                            if du == 0 && dv + 1 == h {
                                ao_c3 = sample.ao4;
                            }
                        }
                    }

                    let corners = build_world_quad_corners(
                        cell_meters,
                        spec,
                        d,
                        u0,
                        v0,
                        w as i32,
                        h as i32,
                    );

                    quads.push(PagedQuad {
                        bucket,
                        part: 0,
                        corners,
                        normal: normal_f32,
                        flip_winding: spec.flip_winding,
                        width: w as u32,
                        height: h as u32,
                        corner_ao4: [ao_c0, ao_c1, ao_c2, ao_c3],
                        albedo_ao_texels,
                        mat_rg8_ba_texels,
                        coverage_texels,
                        emissive_texels,
                    });
                }
            }
        }
    }

    if quads.is_empty() {
        return Ok(MeshBatch {
            source_hash,
            material_table_revision: view.material_table_revision(),
            ..MeshBatch::default()
        });
    }

    let page_layouts = pack_quads_multipage(&quads, max_page_dim)?;
    let mut pages = Vec::with_capacity(page_layouts.len());

    // Map `(page_index, bucket, part)` -> list of `(quad_idx, rect_x, rect_y)` for contiguous surface emission.
    let mut surface_groups: BTreeMap<(u32, RenderBucket, u32), Vec<(usize, u32, u32)>> =
        BTreeMap::new();

    for (page_idx_usize, layout) in page_layouts.iter().enumerate() {
        let page_index = page_idx_usize as u32;
        let pw = layout.width;
        let ph = layout.height;
        let texel_total = (pw as usize)
            .checked_mul(ph as usize)
            .ok_or(MeshError::DimensionOverflow)?;
        let rgba_bytes = texel_total
            .checked_mul(4)
            .ok_or(MeshError::DimensionOverflow)?;

        let mut albedo_ao_rgba = vec![0u8; rgba_bytes];
        let mut mat_rg8_ba_rgba = vec![0u8; rgba_bytes];
        let mut coverage_a = vec![0u8; texel_total];
        let mut emissive_a = vec![0u8; texel_total];
        let mut used_texels: u64 = 0;

        for placement in &layout.placements {
            let Some(quad) = quads.get(placement.quad_idx) else {
                continue;
            };
            let rect_x = placement.slot_x.saturating_add(ATLAS_GUTTER_PX);
            let rect_y = placement.slot_y.saturating_add(ATLAS_GUTTER_PX);
            let qw = quad.width as i32;
            let qh = quad.height as i32;
            let gutter_i = ATLAS_GUTTER_PX as i32;

            let padded_w = (quad.width as u64).saturating_add((ATLAS_GUTTER_PX as u64) * 2);
            let padded_h = (quad.height as u64).saturating_add((ATLAS_GUTTER_PX as u64) * 2);
            used_texels = used_texels.saturating_add(padded_w.saturating_mul(padded_h));

            // Blit content rect plus 1px clamped edge/corner gutter.
            for dy in -gutter_i..(qh + gutter_i) {
                let src_v = dy.clamp(0, qh - 1) as usize;
                let dst_y = (rect_y as i32 + dy) as usize;
                let dst_row = dst_y * (pw as usize);
                for dx in -gutter_i..(qw + gutter_i) {
                    let src_u = dx.clamp(0, qw - 1) as usize;
                    let src_idx = src_v * (quad.width as usize) + src_u;
                    let dst_x = (rect_x as i32 + dx) as usize;
                    let dst_texel = dst_row + dst_x;
                    let dst_byte = dst_texel * 4;

                    if let Some(&albedo) = quad.albedo_ao_texels.get(src_idx) {
                        if let Some(slot) = albedo_ao_rgba.get_mut(dst_byte..dst_byte + 4) {
                            slot.copy_from_slice(&albedo);
                        }
                    }
                    if let Some(&mat_px) = quad.mat_rg8_ba_texels.get(src_idx) {
                        if let Some(slot) = mat_rg8_ba_rgba.get_mut(dst_byte..dst_byte + 4) {
                            slot.copy_from_slice(&mat_px);
                        }
                    }
                    if let Some(&cov) = quad.coverage_texels.get(src_idx) {
                        if let Some(slot) = coverage_a.get_mut(dst_texel) {
                            *slot = cov;
                        }
                    }
                    if let Some(&em) = quad.emissive_texels.get(src_idx) {
                        if let Some(slot) = emissive_a.get_mut(dst_texel) {
                            *slot = em;
                        }
                    }
                }
            }

            surface_groups
                .entry((page_index, quad.bucket, quad.part))
                .or_default()
                .push((placement.quad_idx, rect_x, rect_y));
        }

        let resident_bytes = albedo_ao_rgba.len()
            + mat_rg8_ba_rgba.len()
            + coverage_a.len()
            + emissive_a.len();

        pages.push(AtlasPage {
            page_index,
            width: pw,
            height: ph,
            gutter_px: ATLAS_GUTTER_PX,
            albedo_ao_rgba,
            mat_rg8_ba_rgba,
            coverage_a,
            emissive_a,
            used_texels,
            resident_bytes,
        });
    }

    let quad_count = quads.len();
    let mut positions = Vec::with_capacity(quad_count.saturating_mul(4));
    let mut normals = Vec::with_capacity(quad_count.saturating_mul(4));
    let mut uvs = Vec::with_capacity(quad_count.saturating_mul(4));
    let mut ao4 = Vec::with_capacity(quad_count.saturating_mul(4));
    let mut indices = Vec::with_capacity(quad_count.saturating_mul(6));
    let mut surfaces = Vec::with_capacity(surface_groups.len());

    let mut bmin = [f32::INFINITY; 3];
    let mut bmax = [f32::NEG_INFINITY; 3];

    for ((page_index, bucket, part), group) in surface_groups {
        let Some(page) = pages.get(page_index as usize) else {
            continue;
        };
        let inv_w = 1.0 / (page.width as f32);
        let inv_h = 1.0 / (page.height as f32);
        let first_index = u32::try_from(indices.len()).map_err(|_| MeshError::DimensionOverflow)?;

        for (quad_idx, rect_x, rect_y) in group {
            let Some(quad) = quads.get(quad_idx) else {
                continue;
            };
            let base_vertex =
                u32::try_from(positions.len()).map_err(|_| MeshError::DimensionOverflow)?;

            for p in &quad.corners {
                bmin[0] = bmin[0].min(p[0]);
                bmin[1] = bmin[1].min(p[1]);
                bmin[2] = bmin[2].min(p[2]);
                bmax[0] = bmax[0].max(p[0]);
                bmax[1] = bmax[1].max(p[1]);
                bmax[2] = bmax[2].max(p[2]);
            }

            // Exact content-boundary UVs protected by 1px clamped gutter (no 0.001 inset).
            let u_min = (rect_x as f32) * inv_w;
            let u_max = (rect_x.saturating_add(quad.width) as f32) * inv_w;
            let v_min = (rect_y as f32) * inv_h;
            let v_max = (rect_y.saturating_add(quad.height) as f32) * inv_h;

            positions.extend_from_slice(&quad.corners);
            normals.extend_from_slice(&[quad.normal; 4]);
            uvs.extend_from_slice(&[
                [u_min, v_min],
                [u_max, v_min],
                [u_max, v_max],
                [u_min, v_max],
            ]);
            ao4.extend_from_slice(&quad.corner_ao4);

            if quad.flip_winding {
                indices.extend_from_slice(&[
                    base_vertex,
                    base_vertex + 2,
                    base_vertex + 1,
                    base_vertex,
                    base_vertex + 3,
                    base_vertex + 2,
                ]);
            } else {
                indices.extend_from_slice(&[
                    base_vertex,
                    base_vertex + 1,
                    base_vertex + 2,
                    base_vertex,
                    base_vertex + 2,
                    base_vertex + 3,
                ]);
            }
        }

        let end_index = u32::try_from(indices.len()).map_err(|_| MeshError::DimensionOverflow)?;
        let index_count = end_index.saturating_sub(first_index);
        if index_count > 0 {
            surfaces.push(MeshSurface {
                page: page_index,
                bucket,
                part,
                first_index,
                index_count,
            });
        }
    }

    let bounds = if positions.is_empty() {
        MeshBounds::default()
    } else {
        MeshBounds {
            min: bmin,
            max: bmax,
        }
    };

    Ok(MeshBatch {
        pages,
        surfaces,
        positions,
        normals,
        uvs,
        indices,
        ao4,
        bounds,
        source_hash,
        exposed_faces,
        merged_quads: quads.len() as u32,
        material_table_revision: view.material_table_revision(),
    })
}

/// Determine whether a face between `cell` and `neighbor` should be emitted.
///
/// Translucent-to-translucent boundaries with identical semantic material ID are culled;
/// boundaries between two distinct translucent media emit once (on the lower semantic ID side).
#[inline]
fn is_face_exposed(
    cell: VoxelCell,
    bucket: RenderBucket,
    neighbor: Option<VoxelCell>,
    spec: &FaceSpec,
    table: &SemanticMaterialTable,
) -> bool {
    let Some(ncell) = neighbor else {
        return true;
    };
    let nbucket = classify_render_bucket(ncell.semantic_material_id, table);
    if bucket != RenderBucket::Translucent {
        return nbucket == RenderBucket::Translucent;
    }
    if nbucket != RenderBucket::Translucent {
        return false;
    }
    if cell.semantic_material_id == ncell.semantic_material_id {
        return false;
    }
    // Emit interface between two distinct translucent materials exactly once.
    if cell.semantic_material_id < ncell.semantic_material_id {
        true
    } else if cell.semantic_material_id > ncell.semantic_material_id {
        false
    } else {
        spec.plane_offset == 1
    }
}

/// Compute 4-corner AO (`[c0, c1, c2, c3]` in `64..=255`) and scalar texel AO using `BrickHalo`.
fn compute_halo_face_ao4(
    halo: &BrickHalo,
    local_coord: [i32; 3],
    spec: &FaceSpec,
    table: &SemanticMaterialTable,
) -> ([u8; 4], u8) {
    let front = [
        local_coord[0].saturating_add(spec.normal[0]),
        local_coord[1].saturating_add(spec.normal[1]),
        local_coord[2].saturating_add(spec.normal[2]),
    ];

    let is_occluder = |du: i32, dv: i32| -> bool {
        let px = front[0]
            .saturating_add(du * spec.u_axis[0])
            .saturating_add(dv * spec.v_axis[0]);
        let py = front[1]
            .saturating_add(du * spec.u_axis[1])
            .saturating_add(dv * spec.v_axis[1]);
        let pz = front[2]
            .saturating_add(du * spec.u_axis[2])
            .saturating_add(dv * spec.v_axis[2]);
        match halo.sample_local(px, py, pz) {
            Some(c) => classify_render_bucket(c.semantic_material_id, table) != RenderBucket::Translucent,
            None => false,
        }
    };

    evaluate_ao4(is_occluder)
}

/// Compute 4-corner AO and scalar texel AO for LOD > 0 directly from `FieldView`.
fn compute_view_face_ao4(
    view: &FieldView<'_>,
    lod_step: i32,
    gcoord: [i32; 3],
    spec: &FaceSpec,
    table: &SemanticMaterialTable,
) -> ([u8; 4], u8) {
    let front = [
        gcoord[0].saturating_add(spec.normal[0]),
        gcoord[1].saturating_add(spec.normal[1]),
        gcoord[2].saturating_add(spec.normal[2]),
    ];

    let is_occluder = |du: i32, dv: i32| -> bool {
        let p = [
            front[0]
                .saturating_add(du * spec.u_axis[0])
                .saturating_add(dv * spec.v_axis[0]),
            front[1]
                .saturating_add(du * spec.u_axis[1])
                .saturating_add(dv * spec.v_axis[1]),
            front[2]
                .saturating_add(du * spec.u_axis[2])
                .saturating_add(dv * spec.v_axis[2]),
        ];
        match sample_lod_cell_view(view, lod_step, p) {
            Some(c) => classify_render_bucket(c.semantic_material_id, table) != RenderBucket::Translucent,
            None => false,
        }
    };

    evaluate_ao4(is_occluder)
}

#[inline]
fn evaluate_ao4<F>(is_occluder: F) -> ([u8; 4], u8)
where
    F: Fn(i32, i32) -> bool,
{
    const CORNERS: [(i32, i32); 4] = [(-1, -1), (1, -1), (1, 1), (-1, 1)];
    const LEVEL_TO_U8: [u8; 4] = [64, 128, 192, 255];

    let mut ao4 = [255u8; 4];
    let mut ao_sum: u32 = 0;

    for (i, &(su, sv)) in CORNERS.iter().enumerate() {
        let side1 = is_occluder(su, 0);
        let side2 = is_occluder(0, sv);
        let corner = is_occluder(su, sv);
        let level = if side1 && side2 {
            0usize
        } else {
            3usize.saturating_sub(side1 as usize + side2 as usize + corner as usize)
        };
        ao4[i] = LEVEL_TO_U8[level];
        ao_sum += level as u32;
    }

    let scalar = (64 + (ao_sum * 191 + 6) / 12) as u8;
    (ao4, scalar)
}

fn sample_lod_cell_view(view: &FieldView<'_>, lod_step: i32, gcoord: [i32; 3]) -> Option<VoxelCell> {
    let wx0 = gcoord[0].checked_mul(lod_step)?;
    let wy0 = gcoord[1].checked_mul(lod_step)?;
    let wz0 = gcoord[2].checked_mul(lod_step)?;

    if lod_step == 1 {
        let cell = view.get_voxel(wx0, wy0, wz0)?;
        return if cell.solid { Some(cell) } else { None };
    }

    for dy in (0..lod_step).rev() {
        let wy = wy0.saturating_add(dy);
        for dz in 0..lod_step {
            let wz = wz0.saturating_add(dz);
            for dx in 0..lod_step {
                let wx = wx0.saturating_add(dx);
                if let Some(cell) = view.get_voxel(wx, wy, wz) {
                    if cell.solid {
                        return Some(cell);
                    }
                }
            }
        }
    }
    None
}

fn build_world_quad_corners(
    cell_meters: f32,
    spec: &FaceSpec,
    d: i32,
    u0: i32,
    v0: i32,
    w: i32,
    h: i32,
) -> [[f32; 3]; 4] {
    let mut base = [0i32; 3];
    base[spec.depth_axis] = d.saturating_add(spec.plane_offset);
    base[spec.u_axis_idx] = u0;
    base[spec.v_axis_idx] = v0;

    let origin = [
        (base[0] as f32) * cell_meters,
        (base[1] as f32) * cell_meters,
        (base[2] as f32) * cell_meters,
    ];
    let du = [
        (spec.u_axis[0] as f32) * (w as f32) * cell_meters,
        (spec.u_axis[1] as f32) * (w as f32) * cell_meters,
        (spec.u_axis[2] as f32) * (w as f32) * cell_meters,
    ];
    let dv = [
        (spec.v_axis[0] as f32) * (h as f32) * cell_meters,
        (spec.v_axis[1] as f32) * (h as f32) * cell_meters,
        (spec.v_axis[2] as f32) * (h as f32) * cell_meters,
    ];

    let p0 = origin;
    let p1 = [origin[0] + du[0], origin[1] + du[1], origin[2] + du[2]];
    let p2 = [
        origin[0] + du[0] + dv[0],
        origin[1] + du[1] + dv[1],
        origin[2] + du[2] + dv[2],
    ];
    let p3 = [origin[0] + dv[0], origin[1] + dv[1], origin[2] + dv[2]];
    [p0, p1, p2, p3]
}

/// Deterministic FNV-1a 64-bit hash over the active bricks, voxels, LOD, and material revision.
fn compute_source_hash(
    view: &FieldView<'_>,
    range: BrickRange,
    lod: u8,
    active_bricks: &[(i32, i32, i32)],
) -> u64 {
    const FNV_OFFSET: u64 = 0xcbf2_9ce4_8422_2325;
    const FNV_PRIME: u64 = 0x0100_0000_01b3;

    let mut hash = FNV_OFFSET;
    let mix = |h: &mut u64, bytes: &[u8]| {
        for &b in bytes {
            *h ^= b as u64;
            *h = h.wrapping_mul(FNV_PRIME);
        }
    };

    mix(&mut hash, &view.material_table_revision().to_le_bytes());
    mix(&mut hash, &view.voxel_size_meters().to_bits().to_le_bytes());
    mix(&mut hash, &[lod]);
    for v in range.min {
        mix(&mut hash, &v.to_le_bytes());
    }
    for v in range.max {
        mix(&mut hash, &v.to_le_bytes());
    }

    for &brick_coord in active_bricks {
        mix(&mut hash, &brick_coord.0.to_le_bytes());
        mix(&mut hash, &brick_coord.1.to_le_bytes());
        mix(&mut hash, &brick_coord.2.to_le_bytes());
        if let Some(brick) = view.get_brick(brick_coord) {
            for ly in 0..BRICK_SIZE {
                for lz in 0..BRICK_SIZE {
                    for lx in 0..BRICK_SIZE {
                        if let Some(cell) = brick.get(lx, ly, lz) {
                            if cell.solid {
                                mix(&mut hash, &[lx as u8, ly as u8, lz as u8]);
                                mix(&mut hash, &cell.palette_index.to_le_bytes());
                                mix(&mut hash, &cell.semantic_material_id.to_le_bytes());
                            }
                        }
                    }
                }
            }
        }
    }

    hash
}

/// Pack quads deterministically across one or more power-of-two atlas pages (`<= max_page_dim`).
fn pack_quads_multipage(
    quads: &[PagedQuad],
    max_page_dim: u32,
) -> Result<Vec<PackedPageLayout>, MeshError> {
    let gutter_two = ATLAS_GUTTER_PX.saturating_mul(2);
    let mut remaining: Vec<usize> = (0..quads.len()).collect();
    remaining.sort_by(|&a, &b| {
        let qa = quads.get(a);
        let qb = quads.get(b);
        match (qa, qb) {
            (Some(qa), Some(qb)) => qa
                .bucket
                .cmp(&qb.bucket)
                .then_with(|| qb.height.cmp(&qa.height))
                .then_with(|| qb.width.cmp(&qa.width))
                .then_with(|| a.cmp(&b)),
            _ => a.cmp(&b),
        }
    });

    let mut pages = Vec::new();

    while !remaining.is_empty() {
        if pages.len() >= MAX_ATLAS_PAGES {
            return Err(MeshError::PageLimitExceeded {
                max_pages: MAX_ATLAS_PAGES,
            });
        }

        // Fast path: if all remaining quads fit in a single tight power-of-two page <= max_page_dim, use it.
        if let Some(tight) = try_pack_subset_tight(quads, &remaining, max_page_dim, gutter_two) {
            pages.push(tight);
            break;
        }

        // Otherwise fill a full `max_page_dim x max_page_dim` page greedily and spill remainder to next page.
        let mut placed = Vec::new();
        let mut next_remaining = Vec::new();
        let mut cursor_x: u32 = 0;
        let mut cursor_y: u32 = 0;
        let mut shelf_h: u32 = 0;
        let mut max_used_x: u32 = 0;
        let mut max_used_y: u32 = 0;

        for &q_idx in &remaining {
            let Some(q) = quads.get(q_idx) else {
                continue;
            };
            let pw = q.width.saturating_add(gutter_two);
            let ph = q.height.saturating_add(gutter_two);

            let mut fits_here = true;
            if cursor_x.saturating_add(pw) > max_page_dim {
                let next_y = cursor_y.saturating_add(shelf_h);
                if next_y.saturating_add(ph) <= max_page_dim {
                    cursor_y = next_y;
                    cursor_x = 0;
                    shelf_h = 0;
                } else {
                    fits_here = false;
                }
            } else if cursor_y.saturating_add(ph) > max_page_dim {
                fits_here = false;
            }

            if fits_here {
                placed.push(PagePlacement {
                    quad_idx: q_idx,
                    slot_x: cursor_x,
                    slot_y: cursor_y,
                });
                cursor_x = cursor_x.saturating_add(pw);
                shelf_h = shelf_h.max(ph);
                max_used_x = max_used_x.max(cursor_x);
                max_used_y = max_used_y.max(cursor_y.saturating_add(shelf_h));
            } else {
                next_remaining.push(q_idx);
            }
        }

        if placed.is_empty() {
            return Err(MeshError::SinglePageOverflow {
                quad_count: remaining.len(),
                max_page_dim,
            });
        }

        let page_w = max_used_x
            .max(MIN_ATLAS_DIM)
            .checked_next_power_of_two()
            .unwrap_or(max_page_dim)
            .min(max_page_dim);
        let page_h = max_used_y
            .max(MIN_ATLAS_DIM)
            .checked_next_power_of_two()
            .unwrap_or(max_page_dim)
            .min(max_page_dim);

        pages.push(PackedPageLayout {
            width: page_w,
            height: page_h,
            placements: placed,
        });
        remaining = next_remaining;
    }

    Ok(pages)
}

fn try_pack_subset_tight(
    quads: &[PagedQuad],
    order: &[usize],
    max_page_dim: u32,
    gutter_two: u32,
) -> Option<PackedPageLayout> {
    let mut max_w = MIN_ATLAS_DIM;
    let mut max_h = MIN_ATLAS_DIM;
    for &idx in order {
        let q = quads.get(idx)?;
        let pw = q.width.checked_add(gutter_two)?;
        let ph = q.height.checked_add(gutter_two)?;
        if pw > max_page_dim || ph > max_page_dim {
            return None;
        }
        max_w = max_w.max(pw);
        max_h = max_h.max(ph);
    }

    let mut atlas_w = max_w.checked_next_power_of_two()?.max(MIN_ATLAS_DIM);
    let mut atlas_h = max_h.checked_next_power_of_two()?.max(MIN_ATLAS_DIM);

    loop {
        if atlas_w > max_page_dim || atlas_h > max_page_dim {
            return None;
        }

        let mut placements = Vec::with_capacity(order.len());
        let mut cursor_x: u32 = 0;
        let mut cursor_y: u32 = 0;
        let mut shelf_h: u32 = 0;
        let mut fits = true;

        for &idx in order {
            let Some(q) = quads.get(idx) else {
                fits = false;
                break;
            };
            let pw = q.width.saturating_add(gutter_two);
            let ph = q.height.saturating_add(gutter_two);
            if pw > atlas_w || ph > atlas_h {
                fits = false;
                break;
            }
            if cursor_x.saturating_add(pw) > atlas_w {
                cursor_y = cursor_y.saturating_add(shelf_h);
                cursor_x = 0;
                shelf_h = 0;
            }
            if cursor_y.saturating_add(ph) > atlas_h {
                fits = false;
                break;
            }
            placements.push(PagePlacement {
                quad_idx: idx,
                slot_x: cursor_x,
                slot_y: cursor_y,
            });
            cursor_x = cursor_x.saturating_add(pw);
            shelf_h = shelf_h.max(ph);
        }

        if fits {
            return Some(PackedPageLayout {
                width: atlas_w,
                height: atlas_h,
                placements,
            });
        }

        if atlas_w <= atlas_h {
            atlas_w = atlas_w.checked_mul(2)?;
        } else {
            atlas_h = atlas_h.checked_mul(2)?;
        }
    }
}

// ============================================================================
// Legacy M1 Single-Page Compatible Interface (`build_chunk_atlas_mesh`)
// ============================================================================

#[derive(Clone, Copy)]
struct FaceSample {
    bucket: RenderBucket,
    albedo_ao: [u8; 4],
    mat_rgba: [u8; 4],
}

struct MergedQuad {
    corners: [[f32; 3]; 4],
    normal: [f32; 3],
    flip_winding: bool,
    width: u32,
    height: u32,
    albedo_ao_texels: Vec<[u8; 4]>,
    mat_id_texels: Vec<[u8; 4]>,
}

struct PackedPlacement {
    x: u32,
    y: u32,
}

/// Build a pure-geometry greedy-merged chunk mesh and runtime texture atlas (M1 compatible).
///
/// For explicit single-page overflow error reporting, use [`try_build_chunk_atlas_mesh`].
/// For Blueprint §1.3 multi-page atlasing with 1px gutter and full u16 materials, use [`mesh_pages`].
pub fn build_chunk_atlas_mesh(
    field: &VoxelField,
    chunk_origin: [i32; 3],
    chunk_size: i32,
    lod_step: i32,
    materials: &SemanticMaterialTable,
) -> AtlasChunkMesh {
    match try_build_chunk_atlas_mesh_with_max_dim(
        field,
        chunk_origin,
        chunk_size,
        lod_step,
        materials,
        MAX_ATLAS_DIM,
    ) {
        Ok(mesh) => mesh,
        Err(_) => AtlasChunkMesh::default(),
    }
}

/// Fallible single-page chunk atlas mesher that returns `Err(MeshError::SinglePageOverflow)`
/// instead of silently discarding geometry when quads overflow a single `2048x2048` page.
pub fn try_build_chunk_atlas_mesh(
    field: &VoxelField,
    chunk_origin: [i32; 3],
    chunk_size: i32,
    lod_step: i32,
    materials: &SemanticMaterialTable,
) -> Result<AtlasChunkMesh, MeshError> {
    try_build_chunk_atlas_mesh_with_max_dim(
        field,
        chunk_origin,
        chunk_size,
        lod_step,
        materials,
        MAX_ATLAS_PAGE_DIM,
    )
}

/// Fallible single-page chunk atlas mesher with an explicit maximum single-page dimension.
pub fn try_build_chunk_atlas_mesh_with_max_dim(
    field: &VoxelField,
    chunk_origin: [i32; 3],
    chunk_size: i32,
    lod_step: i32,
    materials: &SemanticMaterialTable,
    max_dim: u32,
) -> Result<AtlasChunkMesh, MeshError> {
    if chunk_size <= 0 || lod_step <= 0 {
        return Ok(AtlasChunkMesh::default());
    }
    if max_dim < MIN_ATLAS_DIM || !max_dim.is_power_of_two() {
        return Err(MeshError::InvalidPageDimension(max_dim));
    }

    let grid_dim_i32 = chunk_size
        .checked_add(lod_step - 1)
        .map(|n| n / lod_step)
        .ok_or(MeshError::DimensionOverflow)?;
    if grid_dim_i32 <= 0 {
        return Ok(AtlasChunkMesh::default());
    }
    let grid_dim = grid_dim_i32 as usize;

    let grid_vol = grid_dim
        .checked_mul(grid_dim)
        .and_then(|v| v.checked_mul(grid_dim))
        .ok_or(MeshError::DimensionOverflow)?;

    let mut grid: Vec<Option<VoxelCell>> = vec![None; grid_vol];
    let mut any_solid = false;

    for gy in 0..grid_dim {
        for gz in 0..grid_dim {
            for gx in 0..grid_dim {
                let cell = sample_lod_cell(
                    field,
                    chunk_origin,
                    lod_step,
                    gx as i32,
                    gy as i32,
                    gz as i32,
                );
                if cell.is_some() {
                    any_solid = true;
                    let idx = (gy * grid_dim + gz) * grid_dim + gx;
                    if let Some(slot) = grid.get_mut(idx) {
                        *slot = cell;
                    }
                }
            }
        }
    }

    if !any_solid {
        return Ok(AtlasChunkMesh::default());
    }

    let vs = field.voxel_size_meters();
    let cell_meters = (lod_step as f32) * vs;

    let mut exposed_faces: u32 = 0;
    let mut quads: Vec<MergedQuad> = Vec::new();

    let slice_len = grid_dim
        .checked_mul(grid_dim)
        .ok_or(MeshError::DimensionOverflow)?;
    let mut mask: Vec<Option<FaceSample>> = vec![None; slice_len];
    let mut visited: Vec<bool> = vec![false; slice_len];

    for spec in &FACE_SPECS {
        let normal_f32 = [
            spec.normal[0] as f32,
            spec.normal[1] as f32,
            spec.normal[2] as f32,
        ];

        for d in 0..grid_dim {
            for slot in &mut mask {
                *slot = None;
            }
            for flag in &mut visited {
                *flag = false;
            }

            let mut slice_has_face = false;

            for sv in 0..grid_dim {
                for su in 0..grid_dim {
                    let mut coord = [0i32; 3];
                    coord[spec.depth_axis] = d as i32;
                    coord[spec.u_axis_idx] = su as i32;
                    coord[spec.v_axis_idx] = sv as i32;

                    let Some(cell) = get_cached_or_world(
                        &grid,
                        grid_dim,
                        field,
                        chunk_origin,
                        lod_step,
                        coord,
                    ) else {
                        continue;
                    };

                    let bucket = classify_render_bucket(cell.semantic_material_id, materials);

                    let neighbor_coord = [
                        coord[0].saturating_add(spec.normal[0]),
                        coord[1].saturating_add(spec.normal[1]),
                        coord[2].saturating_add(spec.normal[2]),
                    ];
                    let neighbor = get_cached_or_world(
                        &grid,
                        grid_dim,
                        field,
                        chunk_origin,
                        lod_step,
                        neighbor_coord,
                    );

                    let is_exposed = match neighbor {
                        None => true,
                        Some(ncell) => {
                            let nbucket =
                                classify_render_bucket(ncell.semantic_material_id, materials);
                            nbucket == RenderBucket::Translucent
                                && bucket != RenderBucket::Translucent
                        }
                    };

                    if !is_exposed {
                        continue;
                    }

                    exposed_faces = exposed_faces.saturating_add(1);
                    slice_has_face = true;

                    let rgb = unpack_rgb(cell.palette_index);
                    let ao = compute_face_ao(
                        &grid,
                        grid_dim,
                        field,
                        chunk_origin,
                        lod_step,
                        materials,
                        coord,
                        spec,
                    );
                    let mat_rgba = material_pbr_rgba(cell.semantic_material_id, materials);

                    let idx = sv * grid_dim + su;
                    if let Some(slot) = mask.get_mut(idx) {
                        *slot = Some(FaceSample {
                            bucket,
                            albedo_ao: [rgb[0], rgb[1], rgb[2], ao],
                            mat_rgba,
                        });
                    }
                }
            }

            if !slice_has_face {
                continue;
            }

            for v0 in 0..grid_dim {
                for u0 in 0..grid_dim {
                    let start_idx = v0 * grid_dim + u0;
                    if visited.get(start_idx).copied().unwrap_or(true) {
                        continue;
                    }
                    let Some(first) = mask.get(start_idx).copied().flatten() else {
                        continue;
                    };
                    let target_bucket = first.bucket;

                    let mut w = 1usize;
                    while u0 + w < grid_dim {
                        let idx = v0 * grid_dim + (u0 + w);
                        let is_vis = visited.get(idx).copied().unwrap_or(true);
                        let matches = mask
                            .get(idx)
                            .copied()
                            .flatten()
                            .map_or(false, |s| s.bucket == target_bucket);
                        if !is_vis && matches {
                            w += 1;
                        } else {
                            break;
                        }
                    }

                    let mut h = 1usize;
                    'expand_v: while v0 + h < grid_dim {
                        let row_base = (v0 + h) * grid_dim;
                        for du in 0..w {
                            let idx = row_base + (u0 + du);
                            let is_vis = visited.get(idx).copied().unwrap_or(true);
                            let matches = mask
                                .get(idx)
                                .copied()
                                .flatten()
                                .map_or(false, |s| s.bucket == target_bucket);
                            if is_vis || !matches {
                                break 'expand_v;
                            }
                        }
                        h += 1;
                    }

                    let texel_count = w.checked_mul(h).ok_or(MeshError::DimensionOverflow)?;
                    let mut albedo_ao_texels = Vec::with_capacity(texel_count);
                    let mut mat_id_texels = Vec::with_capacity(texel_count);

                    for dv in 0..h {
                        let row_base = (v0 + dv) * grid_dim;
                        for du in 0..w {
                            let idx = row_base + (u0 + du);
                            if let Some(flag) = visited.get_mut(idx) {
                                *flag = true;
                            }
                            if let Some(sample) = mask.get(idx).copied().flatten() {
                                albedo_ao_texels.push(sample.albedo_ao);
                                mat_id_texels.push(sample.mat_rgba);
                            } else {
                                albedo_ao_texels.push([0, 0, 0, 255]);
                                mat_id_texels.push([0, 200, 0, 0]);
                            }
                        }
                    }

                    let corners = build_quad_corners(
                        chunk_origin,
                        lod_step,
                        vs,
                        cell_meters,
                        spec,
                        d as i32,
                        u0 as i32,
                        v0 as i32,
                        w as i32,
                        h as i32,
                    );

                    quads.push(MergedQuad {
                        corners,
                        normal: normal_f32,
                        flip_winding: spec.flip_winding,
                        width: w as u32,
                        height: h as u32,
                        albedo_ao_texels,
                        mat_id_texels,
                    });
                }
            }
        }
    }

    if quads.is_empty() {
        return Ok(AtlasChunkMesh::default());
    }

    let (atlas_width, atlas_height, placements) = pack_quads_shelf(&quads, max_dim).ok_or(
        MeshError::SinglePageOverflow {
            quad_count: quads.len(),
            max_page_dim: max_dim,
        },
    )?;

    let pixel_bytes = (atlas_width as usize)
        .checked_mul(atlas_height as usize)
        .and_then(|n| n.checked_mul(4))
        .ok_or(MeshError::DimensionOverflow)?;

    let mut albedo_ao_rgba = vec![0u8; pixel_bytes];
    let mut mat_id_rgba = vec![0u8; pixel_bytes];

    let quad_count = quads.len();
    let mut positions = Vec::with_capacity(quad_count.saturating_mul(4));
    let mut normals = Vec::with_capacity(quad_count.saturating_mul(4));
    let mut uvs = Vec::with_capacity(quad_count.saturating_mul(4));
    let mut indices = Vec::with_capacity(quad_count.saturating_mul(6));

    let inv_atlas_w = 1.0 / (atlas_width as f32);
    let inv_atlas_h = 1.0 / (atlas_height as f32);

    for (q_idx, quad) in quads.iter().enumerate() {
        let Some(place) = placements.get(q_idx) else {
            continue;
        };

        let qw = quad.width as usize;
        let qh = quad.height as usize;
        for dv in 0..qh {
            let dst_y = (place.y as usize).saturating_add(dv);
            for du in 0..qw {
                let dst_x = (place.x as usize).saturating_add(du);
                let src_idx = dv * qw + du;
                let dst_byte = (dst_y * (atlas_width as usize) + dst_x) * 4;
                if let (Some(&albedo), Some(&mat_p)) = (
                    quad.albedo_ao_texels.get(src_idx),
                    quad.mat_id_texels.get(src_idx),
                ) {
                    if let Some(dst_slice) = albedo_ao_rgba.get_mut(dst_byte..dst_byte + 4) {
                        dst_slice.copy_from_slice(&albedo);
                    }
                    if let Some(dst_slice) = mat_id_rgba.get_mut(dst_byte..dst_byte + 4) {
                        dst_slice.copy_from_slice(&mat_p);
                    }
                }
            }
        }

        let u_min = (place.x as f32 + LEGACY_UV_TEXEL_INSET) * inv_atlas_w;
        let u_max = ((place.x + quad.width) as f32 - LEGACY_UV_TEXEL_INSET) * inv_atlas_w;
        let v_min = (place.y as f32 + LEGACY_UV_TEXEL_INSET) * inv_atlas_h;
        let v_max = ((place.y + quad.height) as f32 - LEGACY_UV_TEXEL_INSET) * inv_atlas_h;

        let base_vertex =
            u32::try_from(positions.len()).map_err(|_| MeshError::DimensionOverflow)?;
        positions.extend_from_slice(&quad.corners);
        normals.extend_from_slice(&[quad.normal; 4]);
        uvs.extend_from_slice(&[
            [u_min, v_min],
            [u_max, v_min],
            [u_max, v_max],
            [u_min, v_max],
        ]);

        if quad.flip_winding {
            indices.extend_from_slice(&[
                base_vertex,
                base_vertex + 2,
                base_vertex + 1,
                base_vertex,
                base_vertex + 3,
                base_vertex + 2,
            ]);
        } else {
            indices.extend_from_slice(&[
                base_vertex,
                base_vertex + 1,
                base_vertex + 2,
                base_vertex,
                base_vertex + 2,
                base_vertex + 3,
            ]);
        }
    }

    Ok(AtlasChunkMesh {
        positions,
        normals,
        uvs,
        indices,
        albedo_ao_rgba,
        mat_id_rgba,
        atlas_width,
        atlas_height,
        exposed_faces,
        merged_quads: quads.len() as u32,
    })
}

/// Sample a single LOD cell at grid coordinates `(gx, gy, gz)` relative to `chunk_origin`.
fn sample_lod_cell(
    field: &VoxelField,
    chunk_origin: [i32; 3],
    lod_step: i32,
    gx: i32,
    gy: i32,
    gz: i32,
) -> Option<VoxelCell> {
    let wx0 = chunk_origin[0].checked_add(gx.checked_mul(lod_step)?)?;
    let wy0 = chunk_origin[1].checked_add(gy.checked_mul(lod_step)?)?;
    let wz0 = chunk_origin[2].checked_add(gz.checked_mul(lod_step)?)?;

    if lod_step == 1 {
        let cell = field.get_voxel(wx0, wy0, wz0)?;
        return if cell.solid { Some(cell) } else { None };
    }

    for dy in (0..lod_step).rev() {
        let wy = wy0.saturating_add(dy);
        for dz in 0..lod_step {
            let wz = wz0.saturating_add(dz);
            for dx in 0..lod_step {
                let wx = wx0.saturating_add(dx);
                if let Some(cell) = field.get_voxel(wx, wy, wz) {
                    if cell.solid {
                        return Some(cell);
                    }
                }
            }
        }
    }

    None
}

#[inline]
fn get_cached_or_world(
    grid: &[Option<VoxelCell>],
    grid_dim: usize,
    field: &VoxelField,
    chunk_origin: [i32; 3],
    lod_step: i32,
    coord: [i32; 3],
) -> Option<VoxelCell> {
    let dim_i32 = grid_dim as i32;
    if coord[0] >= 0
        && coord[0] < dim_i32
        && coord[1] >= 0
        && coord[1] < dim_i32
        && coord[2] >= 0
        && coord[2] < dim_i32
    {
        let idx = (coord[1] as usize * grid_dim + coord[2] as usize) * grid_dim + coord[0] as usize;
        return grid.get(idx).copied().flatten();
    }
    sample_lod_cell(field, chunk_origin, lod_step, coord[0], coord[1], coord[2])
}

#[allow(clippy::too_many_arguments)]
fn compute_face_ao(
    grid: &[Option<VoxelCell>],
    grid_dim: usize,
    field: &VoxelField,
    chunk_origin: [i32; 3],
    lod_step: i32,
    materials: &SemanticMaterialTable,
    coord: [i32; 3],
    spec: &FaceSpec,
) -> u8 {
    let front = [
        coord[0].saturating_add(spec.normal[0]),
        coord[1].saturating_add(spec.normal[1]),
        coord[2].saturating_add(spec.normal[2]),
    ];

    let is_occluder = |du: i32, dv: i32| -> bool {
        let p = [
            front[0]
                .saturating_add(du * spec.u_axis[0])
                .saturating_add(dv * spec.v_axis[0]),
            front[1]
                .saturating_add(du * spec.u_axis[1])
                .saturating_add(dv * spec.v_axis[1]),
            front[2]
                .saturating_add(du * spec.u_axis[2])
                .saturating_add(dv * spec.v_axis[2]),
        ];
        match get_cached_or_world(grid, grid_dim, field, chunk_origin, lod_step, p) {
            Some(c) => {
                classify_render_bucket(c.semantic_material_id, materials)
                    != RenderBucket::Translucent
            }
            None => false,
        }
    };

    let (_, scalar) = evaluate_ao4(is_occluder);
    scalar
}

#[allow(clippy::too_many_arguments)]
fn build_quad_corners(
    chunk_origin: [i32; 3],
    lod_step: i32,
    voxel_size_meters: f32,
    cell_meters: f32,
    spec: &FaceSpec,
    d: i32,
    u0: i32,
    v0: i32,
    w: i32,
    h: i32,
) -> [[f32; 3]; 4] {
    let mut base_grid = [0i32; 3];
    base_grid[spec.depth_axis] = d + spec.plane_offset;
    base_grid[spec.u_axis_idx] = u0;
    base_grid[spec.v_axis_idx] = v0;

    let origin = [
        (chunk_origin[0] + base_grid[0] * lod_step) as f32 * voxel_size_meters,
        (chunk_origin[1] + base_grid[1] * lod_step) as f32 * voxel_size_meters,
        (chunk_origin[2] + base_grid[2] * lod_step) as f32 * voxel_size_meters,
    ];

    let du = [
        spec.u_axis[0] as f32 * (w as f32) * cell_meters,
        spec.u_axis[1] as f32 * (w as f32) * cell_meters,
        spec.u_axis[2] as f32 * (w as f32) * cell_meters,
    ];
    let dv = [
        spec.v_axis[0] as f32 * (h as f32) * cell_meters,
        spec.v_axis[1] as f32 * (h as f32) * cell_meters,
        spec.v_axis[2] as f32 * (h as f32) * cell_meters,
    ];

    let p0 = origin;
    let p1 = [origin[0] + du[0], origin[1] + du[1], origin[2] + du[2]];
    let p2 = [
        origin[0] + du[0] + dv[0],
        origin[1] + du[1] + dv[1],
        origin[2] + du[2] + dv[2],
    ];
    let p3 = [origin[0] + dv[0], origin[1] + dv[1], origin[2] + dv[2]];

    [p0, p1, p2, p3]
}

fn pack_quads_shelf(quads: &[MergedQuad], max_dim: u32) -> Option<(u32, u32, Vec<PackedPlacement>)> {
    if quads.is_empty() {
        return None;
    }

    let mut order: Vec<usize> = (0..quads.len()).collect();
    order.sort_by(|&a, &b| {
        let qa = quads.get(a);
        let qb = quads.get(b);
        match (qa, qb) {
            (Some(qa), Some(qb)) => qb
                .height
                .cmp(&qa.height)
                .then_with(|| qb.width.cmp(&qa.width))
                .then_with(|| a.cmp(&b)),
            _ => a.cmp(&b),
        }
    });

    let mut max_w = MIN_ATLAS_DIM;
    let mut max_h = MIN_ATLAS_DIM;
    for q in quads {
        max_w = max_w.max(q.width);
        max_h = max_h.max(q.height);
    }

    let mut atlas_w = max_w.checked_next_power_of_two()?.max(MIN_ATLAS_DIM);
    let mut atlas_h = max_h.checked_next_power_of_two()?.max(MIN_ATLAS_DIM);

    loop {
        if atlas_w > max_dim || atlas_h > max_dim {
            return None;
        }

        let mut placements: Vec<PackedPlacement> = (0..quads.len())
            .map(|_| PackedPlacement { x: 0, y: 0 })
            .collect();

        let mut cursor_x: u32 = 0;
        let mut cursor_y: u32 = 0;
        let mut shelf_h: u32 = 0;
        let mut fits = true;

        for &idx in &order {
            let Some(q) = quads.get(idx) else {
                fits = false;
                break;
            };
            if q.width > atlas_w || q.height > atlas_h {
                fits = false;
                break;
            }
            if cursor_x.saturating_add(q.width) > atlas_w {
                cursor_y = cursor_y.saturating_add(shelf_h);
                cursor_x = 0;
                shelf_h = 0;
            }
            if cursor_y.saturating_add(q.height) > atlas_h {
                fits = false;
                break;
            }
            if let Some(slot) = placements.get_mut(idx) {
                *slot = PackedPlacement {
                    x: cursor_x,
                    y: cursor_y,
                };
            }
            cursor_x = cursor_x.saturating_add(q.width);
            shelf_h = shelf_h.max(q.height);
        }

        if fits {
            return Some((
                atlas_width_clamped(atlas_w),
                atlas_width_clamped(atlas_h),
                placements,
            ));
        }

        if atlas_w <= atlas_h {
            atlas_w = atlas_w.checked_mul(2)?;
        } else {
            atlas_h = atlas_h.checked_mul(2)?;
        }
    }
}

#[inline]
const fn atlas_width_clamped(dim: u32) -> u32 {
    if dim < MIN_ATLAS_DIM {
        MIN_ATLAS_DIM
    } else {
        dim
    }
}
