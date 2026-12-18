//! Godot `Node3D` wrapper encapsulating `WorldGen`, `AtlasMesher` (M1 single-page
//! and Blueprint §1.3 multi-page `mesh_pages`), `.cvox` v1 direct byte decoding,
//! and 3D greedy collider generation for deterministic runtime voxel chunk rendering.

use godot::prelude::*;
use seed_core::atlas_mesher::{
    build_chunk_atlas_mesh, checked_i32_indices_from_slice, mesh_pages, BrickRange, MeshBatch,
    RenderBucket,
};
use seed_core::cvox::load_cvox_bytes;
use seed_core::material::SemanticMaterialTable;
use seed_core::serde_json::{Map, Value};
use seed_core::voxel_field::{ColliderBox, VoxelField};
use seed_core::world_gen::WorldGen;

#[derive(Debug, Clone)]
struct CachedAtlasPage {
    width: i32,
    height: i32,
    albedo_ao_rgba: Vec<u8>,
    mat_rg8_ba_rgba: Vec<u8>,
    coverage_emissive_rgba: Vec<u8>,
}

#[derive(GodotClass)]
#[class(base=Node3D)]
pub struct SeedVoxelChunkNode {
    base: Base<Node3D>,
    last_positions: Vec<f32>,
    last_normals: Vec<f32>,
    last_uvs: Vec<f32>,
    last_indices: Vec<i32>,
    last_ao4: Vec<u8>,
    last_albedo_rgba: Vec<u8>,
    last_atlas_width: i32,
    last_atlas_height: i32,
    last_collider_boxes: Vec<f32>,
    last_pages: Vec<CachedAtlasPage>,
    last_surfaces_json: String,
    last_revision: i64,
}

#[godot_api]
impl INode3D for SeedVoxelChunkNode {
    fn init(base: Base<Node3D>) -> Self {
        Self {
            base,
            last_positions: Vec::new(),
            last_normals: Vec::new(),
            last_uvs: Vec::new(),
            last_indices: Vec::new(),
            last_ao4: Vec::new(),
            last_albedo_rgba: Vec::new(),
            last_atlas_width: 0,
            last_atlas_height: 0,
            last_collider_boxes: Vec::new(),
            last_pages: Vec::new(),
            last_surfaces_json: "[]".to_string(),
            last_revision: 0,
        }
    }
}

fn error_json(code: &str, detail: &str, rev: i64) -> GString {
    let mut map = Map::new();
    map.insert("ok".to_string(), Value::Bool(false));
    map.insert("error_code".to_string(), Value::String(code.to_string()));
    map.insert("error".to_string(), Value::String(detail.to_string()));
    map.insert("rev".to_string(), Value::from(rev));
    let json = Value::Object(map).to_string();
    GString::from(json.as_str())
}

fn bucket_label(bucket: RenderBucket) -> &'static str {
    match bucket {
        RenderBucket::Opaque => "opaque",
        RenderBucket::Translucent => "translucent",
        RenderBucket::Emissive => "emissive",
    }
}

impl SeedVoxelChunkNode {
    fn commit_mesh_batch(
        &mut self,
        batch: &MeshBatch,
        colliders: &[ColliderBox],
        rev: i64,
    ) -> Result<Map<String, Value>, String> {
        let checked_indices = batch
            .checked_i32_indices()
            .map_err(|err| err.to_string())?;

        let mut next_positions = Vec::with_capacity(batch.positions.len().saturating_mul(3));
        for p in &batch.positions {
            next_positions.push(p[0]);
            next_positions.push(p[1]);
            next_positions.push(p[2]);
        }

        let mut next_normals = Vec::with_capacity(batch.normals.len().saturating_mul(3));
        for n in &batch.normals {
            next_normals.push(n[0]);
            next_normals.push(n[1]);
            next_normals.push(n[2]);
        }

        let mut next_uvs = Vec::with_capacity(batch.uvs.len().saturating_mul(2));
        for uv in &batch.uvs {
            next_uvs.push(uv[0]);
            next_uvs.push(uv[1]);
        }

        let mut next_ao4 = Vec::with_capacity(batch.ao4.len().saturating_mul(4));
        for ao in &batch.ao4 {
            next_ao4.push(ao[0]);
            next_ao4.push(ao[1]);
            next_ao4.push(ao[2]);
            next_ao4.push(ao[3]);
        }

        let mut next_pages = Vec::with_capacity(batch.pages.len());
        for page in &batch.pages {
            let width = i32::try_from(page.width)
                .map_err(|_| "atlas page width exceeds i32::MAX".to_string())?;
            let height = i32::try_from(page.height)
                .map_err(|_| "atlas page height exceeds i32::MAX".to_string())?;
            let texel_count = (page.width as usize)
                .checked_mul(page.height as usize)
                .ok_or_else(|| "atlas page texel count overflow".to_string())?;
            let rgba_len = texel_count
                .checked_mul(4)
                .ok_or_else(|| "atlas page RGBA byte length overflow".to_string())?;

            if page.albedo_ao_rgba.len() != rgba_len || page.mat_rg8_ba_rgba.len() != rgba_len {
                return Err("atlas page RGBA buffer length mismatch".to_string());
            }

            let mut coverage_emissive_rgba = Vec::with_capacity(rgba_len);
            for idx in 0..texel_count {
                let cov = match page.coverage_a.get(idx) {
                    Some(&val) => val,
                    None => 255,
                };
                let emi = match page.emissive_a.get(idx) {
                    Some(&val) => val,
                    None => 0,
                };
                coverage_emissive_rgba.push(cov);
                coverage_emissive_rgba.push(emi);
                coverage_emissive_rgba.push(0);
                coverage_emissive_rgba.push(255);
            }

            next_pages.push(CachedAtlasPage {
                width,
                height,
                albedo_ao_rgba: page.albedo_ao_rgba.clone(),
                mat_rg8_ba_rgba: page.mat_rg8_ba_rgba.clone(),
                coverage_emissive_rgba,
            });
        }

        let mut surface_values = Vec::with_capacity(batch.surfaces.len());
        for surface in &batch.surfaces {
            let mut smap = Map::new();
            smap.insert("page".to_string(), Value::from(surface.page));
            smap.insert(
                "bucket".to_string(),
                Value::String(bucket_label(surface.bucket).to_string()),
            );
            smap.insert("part".to_string(), Value::from(surface.part));
            smap.insert("first_index".to_string(), Value::from(surface.first_index));
            smap.insert("index_count".to_string(), Value::from(surface.index_count));
            surface_values.push(Value::Object(smap));
        }
        let next_surfaces_json = Value::Array(surface_values).to_string();

        let mut next_colliders = Vec::with_capacity(colliders.len().saturating_mul(6));
        for box_def in colliders {
            next_colliders.push(box_def.center_meters[0]);
            next_colliders.push(box_def.center_meters[1]);
            next_colliders.push(box_def.center_meters[2]);
            next_colliders.push(box_def.size_meters[0]);
            next_colliders.push(box_def.size_meters[1]);
            next_colliders.push(box_def.size_meters[2]);
        }

        // Commit all buffers atomically so a failed build never corrupts cached state.
        self.last_positions = next_positions;
        self.last_normals = next_normals;
        self.last_uvs = next_uvs;
        self.last_indices = checked_indices;
        self.last_ao4 = next_ao4;
        self.last_collider_boxes = next_colliders;
        self.last_surfaces_json = next_surfaces_json;
        self.last_revision = rev;

        if let Some(first_page) = next_pages.first() {
            self.last_albedo_rgba = first_page.albedo_ao_rgba.clone();
            self.last_atlas_width = first_page.width;
            self.last_atlas_height = first_page.height;
        } else {
            self.last_albedo_rgba.clear();
            self.last_atlas_width = 0;
            self.last_atlas_height = 0;
        }
        self.last_pages = next_pages;

        let mut map = Map::new();
        map.insert("ok".to_string(), Value::Bool(true));
        map.insert("rev".to_string(), Value::from(rev));
        map.insert(
            "page_count".to_string(),
            Value::from(self.last_pages.len() as u64),
        );
        map.insert(
            "surface_count".to_string(),
            Value::from(batch.surfaces.len() as u64),
        );
        map.insert(
            "vertex_count".to_string(),
            Value::from(batch.positions.len() as u64),
        );
        map.insert(
            "index_count".to_string(),
            Value::from(self.last_indices.len() as u64),
        );
        map.insert(
            "exposed_faces".to_string(),
            Value::from(batch.exposed_faces),
        );
        map.insert("merged_quads".to_string(), Value::from(batch.merged_quads));
        map.insert(
            "collider_count".to_string(),
            Value::from(colliders.len() as u64),
        );
        map.insert("source_hash".to_string(), Value::from(batch.source_hash));
        Ok(map)
    }
}

#[godot_api]
impl SeedVoxelChunkNode {
    /// Procedurally generate a voxel chunk at `(cx, cz)`, run M1 single-page atlas-packed
    /// greedy meshing and 3D greedy collider extraction, cache all vertex/atlas/collider
    /// buffers, and return a JSON summary.
    #[func]
    pub fn build_chunk_mesh_json(
        &mut self,
        world_seed: i64,
        cx: i32,
        cz: i32,
        chunk_size: i32,
        voxel_size: f32,
    ) -> GString {
        let size = chunk_size.max(1);
        let safe_voxel_size = if voxel_size.is_finite() && voxel_size > 0.0 {
            voxel_size
        } else {
            0.125
        };

        let world_gen = WorldGen::new(world_seed as u64, [0, 0], 48);
        let field = world_gen.generate_chunk_voxels(cx, cz, size, safe_voxel_size);
        let materials = SemanticMaterialTable::builtin_defaults();
        let origin = [cx.saturating_mul(size), 0, cz.saturating_mul(size)];
        let mesh = build_chunk_atlas_mesh(&field, origin, size, 1, &materials);
        let colliders = field.build_greedy_colliders();

        let checked_indices =
            match checked_i32_indices_from_slice(&mesh.indices, mesh.positions.len()) {
                Ok(indices) => indices,
                Err(err) => return error_json("index_overflow_i32", &err.to_string(), self.last_revision),
            };
        let atlas_width = match i32::try_from(mesh.atlas_width) {
            Ok(w) => w,
            Err(_) => {
                return error_json(
                    "atlas_width_overflow",
                    "atlas width exceeds i32::MAX",
                    self.last_revision,
                )
            }
        };
        let atlas_height = match i32::try_from(mesh.atlas_height) {
            Ok(h) => h,
            Err(_) => {
                return error_json(
                    "atlas_height_overflow",
                    "atlas height exceeds i32::MAX",
                    self.last_revision,
                )
            }
        };

        self.last_positions.clear();
        self.last_positions
            .reserve(mesh.positions.len().saturating_mul(3));
        for p in &mesh.positions {
            self.last_positions.push(p[0]);
            self.last_positions.push(p[1]);
            self.last_positions.push(p[2]);
        }

        self.last_normals.clear();
        self.last_normals
            .reserve(mesh.normals.len().saturating_mul(3));
        for n in &mesh.normals {
            self.last_normals.push(n[0]);
            self.last_normals.push(n[1]);
            self.last_normals.push(n[2]);
        }

        self.last_uvs.clear();
        self.last_uvs.reserve(mesh.uvs.len().saturating_mul(2));
        for uv in &mesh.uvs {
            self.last_uvs.push(uv[0]);
            self.last_uvs.push(uv[1]);
        }

        self.last_indices = checked_indices;
        self.last_ao4.clear();

        self.last_albedo_rgba = mesh.albedo_ao_rgba;
        self.last_atlas_width = atlas_width;
        self.last_atlas_height = atlas_height;
        self.last_pages.clear();
        self.last_surfaces_json = "[]".to_string();

        self.last_collider_boxes.clear();
        self.last_collider_boxes
            .reserve(colliders.len().saturating_mul(6));
        for box_def in &colliders {
            self.last_collider_boxes.push(box_def.center_meters[0]);
            self.last_collider_boxes.push(box_def.center_meters[1]);
            self.last_collider_boxes.push(box_def.center_meters[2]);
            self.last_collider_boxes.push(box_def.size_meters[0]);
            self.last_collider_boxes.push(box_def.size_meters[1]);
            self.last_collider_boxes.push(box_def.size_meters[2]);
        }

        let mut map = Map::new();
        map.insert("ok".to_string(), Value::Bool(true));
        map.insert("cx".to_string(), Value::from(cx));
        map.insert("cz".to_string(), Value::from(cz));
        map.insert("chunk_size".to_string(), Value::from(size));
        map.insert(
            "vertex_count".to_string(),
            Value::from(mesh.positions.len() as u64),
        );
        map.insert(
            "index_count".to_string(),
            Value::from(self.last_indices.len() as u64),
        );
        map.insert(
            "exposed_faces".to_string(),
            Value::from(mesh.exposed_faces),
        );
        map.insert("merged_quads".to_string(), Value::from(mesh.merged_quads));
        map.insert(
            "atlas_width".to_string(),
            Value::from(self.last_atlas_width),
        );
        map.insert(
            "atlas_height".to_string(),
            Value::from(self.last_atlas_height),
        );
        map.insert(
            "collider_count".to_string(),
            Value::from(colliders.len() as u64),
        );
        let json = Value::Object(map).to_string();
        GString::from(json.as_str())
    }

    /// Procedurally generate a voxel chunk at `(cx, cz)` and build Blueprint §1.3 multi-page
    /// atlas geometry (`2048x2048` max pages, RG8 u16 material IDs, separate coverage/emissive,
    /// 4-corner AO) tagged with revision `rev`.
    #[func]
    pub fn build_pages_json(
        &mut self,
        world_seed: i64,
        cx: i32,
        cz: i32,
        chunk_size: i32,
        voxel_size: f32,
        rev: i64,
    ) -> GString {
        let size = chunk_size.max(1);
        let safe_voxel_size = if voxel_size.is_finite() && voxel_size > 0.0 {
            voxel_size
        } else {
            0.125
        };

        let world_gen = WorldGen::new(world_seed as u64, [0, 0], 48);
        let field = world_gen.generate_chunk_voxels(cx, cz, size, safe_voxel_size);
        let materials = SemanticMaterialTable::builtin_defaults();
        let view = field.view();
        let range = match BrickRange::from_field(&view) {
            Some(r) => r,
            None => BrickRange::single([0, 0, 0]),
        };

        let batch = match mesh_pages(&view, range, 0, &materials) {
            Ok(b) => b,
            Err(err) => return error_json("mesh_pages_failed", &err.to_string(), rev),
        };
        let colliders = field.build_greedy_colliders();

        match self.commit_mesh_batch(&batch, &colliders, rev) {
            Ok(mut summary) => {
                summary.insert("cx".to_string(), Value::from(cx));
                summary.insert("cz".to_string(), Value::from(cz));
                summary.insert("chunk_size".to_string(), Value::from(size));
                let json = Value::Object(summary).to_string();
                GString::from(json.as_str())
            }
            Err(detail) => error_json("commit_batch_failed", &detail, rev),
        }
    }

    /// Decode `.cvox` v1 binary bytes directly from PCK/memory via `load_cvox_bytes`, then
    /// run Blueprint §1.3 multi-page `mesh_pages`. On validation or CRC failure, preserves
    /// previously cached mesh/collider state and returns an error JSON object.
    #[func]
    pub fn load_cvox_bytes_json(&mut self, raw_bytes: PackedByteArray, rev: i64) -> GString {
        let slice = raw_bytes.as_slice();
        let volume = match load_cvox_bytes(slice) {
            Ok(v) => v,
            Err(err) => return error_json("invalid_cvox", &err.to_string(), rev),
        };

        let field = VoxelField::from_cvox_packed_rgb(&volume, 0);
        let materials = SemanticMaterialTable::builtin_defaults();
        let view = field.view();
        let range = match BrickRange::from_field(&view) {
            Some(r) => r,
            None => BrickRange::single([0, 0, 0]),
        };

        let batch = match mesh_pages(&view, range, 0, &materials) {
            Ok(b) => b,
            Err(err) => return error_json("mesh_pages_failed", &err.to_string(), rev),
        };
        let colliders = field.build_greedy_colliders();

        match self.commit_mesh_batch(&batch, &colliders, rev) {
            Ok(mut summary) => {
                summary.insert("dim_x".to_string(), Value::from(volume.dim_x));
                summary.insert("dim_y".to_string(), Value::from(volume.dim_y));
                summary.insert("dim_z".to_string(), Value::from(volume.dim_z));
                summary.insert(
                    "voxel_size_meters".to_string(),
                    Value::from(volume.voxel_size_meters),
                );
                let json = Value::Object(summary).to_string();
                GString::from(json.as_str())
            }
            Err(detail) => error_json("commit_batch_failed", &detail, rev),
        }
    }

    #[func]
    pub fn get_page_count(&self) -> i32 {
        match i32::try_from(self.last_pages.len()) {
            Ok(n) => n,
            Err(_) => i32::MAX,
        }
    }

    #[func]
    pub fn get_page_albedo_rgba(&self, page_idx: i32) -> PackedByteArray {
        if page_idx < 0 {
            return PackedByteArray::new();
        }
        match self.last_pages.get(page_idx as usize) {
            Some(page) => PackedByteArray::from(page.albedo_ao_rgba.as_slice()),
            None => PackedByteArray::new(),
        }
    }

    #[func]
    pub fn get_page_mat_rgba(&self, page_idx: i32) -> PackedByteArray {
        if page_idx < 0 {
            return PackedByteArray::new();
        }
        match self.last_pages.get(page_idx as usize) {
            Some(page) => PackedByteArray::from(page.mat_rg8_ba_rgba.as_slice()),
            None => PackedByteArray::new(),
        }
    }

    #[func]
    pub fn get_page_coverage_rgba(&self, page_idx: i32) -> PackedByteArray {
        if page_idx < 0 {
            return PackedByteArray::new();
        }
        match self.last_pages.get(page_idx as usize) {
            Some(page) => PackedByteArray::from(page.coverage_emissive_rgba.as_slice()),
            None => PackedByteArray::new(),
        }
    }

    #[func]
    pub fn get_page_width(&self, page_idx: i32) -> i32 {
        if page_idx < 0 {
            return 0;
        }
        match self.last_pages.get(page_idx as usize) {
            Some(page) => page.width,
            None => 0,
        }
    }

    #[func]
    pub fn get_page_height(&self, page_idx: i32) -> i32 {
        if page_idx < 0 {
            return 0;
        }
        match self.last_pages.get(page_idx as usize) {
            Some(page) => page.height,
            None => 0,
        }
    }

    #[func]
    pub fn get_last_surfaces_json(&self) -> GString {
        GString::from(self.last_surfaces_json.as_str())
    }

    #[func]
    pub fn get_last_revision(&self) -> i64 {
        self.last_revision
    }

    /// Flat per-vertex 4-corner baked AO bytes (`[c0, c1, c2, c3]` per vertex).
    #[func]
    pub fn get_last_ao4(&self) -> PackedByteArray {
        PackedByteArray::from(self.last_ao4.as_slice())
    }

    #[func]
    pub fn get_last_positions(&self) -> PackedFloat32Array {
        PackedFloat32Array::from(self.last_positions.as_slice())
    }

    #[func]
    pub fn get_last_normals(&self) -> PackedFloat32Array {
        PackedFloat32Array::from(self.last_normals.as_slice())
    }

    #[func]
    pub fn get_last_uvs(&self) -> PackedFloat32Array {
        PackedFloat32Array::from(self.last_uvs.as_slice())
    }

    #[func]
    pub fn get_last_indices(&self) -> PackedInt32Array {
        PackedInt32Array::from(self.last_indices.as_slice())
    }

    #[func]
    pub fn get_last_albedo_rgba(&self) -> PackedByteArray {
        PackedByteArray::from(self.last_albedo_rgba.as_slice())
    }

    #[func]
    pub fn get_last_atlas_width(&self) -> i32 {
        self.last_atlas_width
    }

    #[func]
    pub fn get_last_atlas_height(&self) -> i32 {
        self.last_atlas_height
    }

    /// Flat array of greedy collider boxes encoded as `[cx, cy, cz, sx, sy, sz]` per box.
    #[func]
    pub fn get_last_collider_boxes(&self) -> PackedFloat32Array {
        PackedFloat32Array::from(self.last_collider_boxes.as_slice())
    }
}
