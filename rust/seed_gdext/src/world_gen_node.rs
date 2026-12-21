//! Godot `Node` wrapper exposing deterministic procedural terrain height, biome
//! classification, chunk summaries via `WorldGen`, and read-only runtime epoch/revision
//! binding + command envelope construction targeting `SeedRuntimeNode.submit`.
//! Never acts as a second authoritative world ledger.

use godot::prelude::*;
use seed_core::serde_json::{self, Map, Value};
use seed_core::world_gen::{BiomeKind, WATER_LEVEL_Y, WorldGen};
use std::collections::BTreeMap;

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedWorldGenNode {
    base: Base<Node>,
    world_gen: WorldGen,
    bound_epoch: u64,
    bound_revision: u64,
}

#[godot_api]
impl INode for SeedWorldGenNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            world_gen: WorldGen::default(),
            bound_epoch: 0,
            bound_revision: 0,
        }
    }
}

#[godot_api]
impl SeedWorldGenNode {
    // -------------------------------------------------------------------------
    // Blueprint 3.1 / 204B Read-Only Binding & Command Envelope Forwarding
    // -------------------------------------------------------------------------

    /// Bind this procedural world query node to the authoritative runtime epoch and revision.
    #[func]
    pub fn bind_runtime_epoch(&mut self, epoch: i64, rev: i64) -> bool {
        if epoch < 0 || rev < 0 {
            return false;
        }
        self.bound_epoch = epoch as u64;
        self.bound_revision = rev as u64;
        true
    }

    /// Return the bound authoritative runtime epoch.
    #[func]
    pub fn get_bound_epoch(&self) -> i64 {
        self.bound_epoch as i64
    }

    /// Return the bound authoritative runtime revision.
    #[func]
    pub fn get_bound_revision(&self) -> i64 {
        self.bound_revision as i64
    }

    /// Explicitly declare that this node is not an authoritative world writer.
    #[func]
    pub fn is_authoritative_writer(&self) -> bool {
        false
    }

    /// Build a canonical Command JSON envelope to forward to `SeedRuntimeNode.submit`.
    #[func]
    pub fn build_command_envelope_json(
        &self,
        command_id: GString,
        kind: GString,
        body_json: GString,
    ) -> GString {
        build_envelope_json(
            "SeedWorldGenNode",
            self.bound_epoch,
            self.bound_revision,
            &command_id.to_string(),
            &kind.to_string(),
            &body_json.to_string(),
        )
    }

    // -------------------------------------------------------------------------
    // M1 Backwards-Compatible Terrain Query Helpers
    // -------------------------------------------------------------------------

    /// Reconfigure world seed and megacity terrace reserve center/radius.
    #[func]
    pub fn configure(&mut self, world_seed: i64, city_cx: i32, city_cz: i32, city_radius: i32) {
        self.world_gen = WorldGen::new(world_seed as u64, [city_cx, city_cz], city_radius);
    }

    /// Deterministically sample terrain surface height in voxel Y units at `(wx, wz)`.
    #[func]
    pub fn sample_height(&self, wx: i32, wz: i32) -> i32 {
        self.world_gen.sample_height(wx, wz)
    }

    /// Deterministically sample canonical biome name at `(wx, wz)`.
    #[func]
    pub fn sample_biome(&self, wx: i32, wz: i32) -> GString {
        GString::from(biome_label(self.world_gen.sample_biome(wx, wz)))
    }

    /// Compute a deterministic JSON summary of heights, water columns, and biome
    /// distribution for chunk `(cx, cz)` of width `chunk_size`.
    #[func]
    pub fn get_chunk_summary_json(&self, cx: i32, cz: i32, chunk_size: i32) -> GString {
        let size = chunk_size.max(1);
        let base_x = cx.saturating_mul(size);
        let base_z = cz.saturating_mul(size);

        let mut min_height = i32::MAX;
        let mut max_height = i32::MIN;
        let mut water_columns: u64 = 0;
        let mut biome_counts: BTreeMap<&'static str, u64> = BTreeMap::new();

        for lx in 0..size {
            let wx = base_x.saturating_add(lx);
            for lz in 0..size {
                let wz = base_z.saturating_add(lz);
                let h = self.world_gen.sample_height(wx, wz);
                if h < min_height {
                    min_height = h;
                }
                if h > max_height {
                    max_height = h;
                }
                if h < WATER_LEVEL_Y {
                    water_columns += 1;
                }
                let label = biome_label(self.world_gen.sample_biome(wx, wz));
                *biome_counts.entry(label).or_insert(0) += 1;
            }
        }

        let mut biomes_json = Map::new();
        for (k, v) in biome_counts {
            biomes_json.insert(k.to_string(), Value::from(v));
        }

        let mut map = Map::new();
        map.insert("ok".to_string(), Value::Bool(true));
        map.insert("epoch".to_string(), Value::from(self.bound_epoch));
        map.insert("rev".to_string(), Value::from(self.bound_revision));
        map.insert("world_seed".to_string(), Value::from(self.world_gen.world_seed));
        map.insert("cx".to_string(), Value::from(cx));
        map.insert("cz".to_string(), Value::from(cz));
        map.insert("chunk_size".to_string(), Value::from(size));
        map.insert("min_height".to_string(), Value::from(min_height));
        map.insert("max_height".to_string(), Value::from(max_height));
        map.insert("water_columns".to_string(), Value::from(water_columns));
        map.insert("biomes".to_string(), Value::Object(biomes_json));

        let json = Value::Object(map).to_string();
        GString::from(json.as_str())
    }

    // -------------------------------------------------------------------------
    // Track B4 Fast Batched Procedural Chunk Grid & Stepped Voxel Mesher APIs
    // -------------------------------------------------------------------------

    /// Fast batched deterministic chunk height & biome grid sampler.
    ///
    /// Returns a `Dictionary` with:
    /// - `ok`: `bool`
    /// - `seed`, `cx`, `cz`, `cells`, `cell_size_m`, `padded_stride`
    /// - `heights`: `PackedFloat32Array` (`cells * cells`, row-major `lz * cells + lx`)
    /// - `biome_ids`: `PackedByteArray` (`cells * cells`, values `0..=4`)
    /// - `padded_heights`: `PackedFloat32Array` (`(cells + 2) * (cells + 2)` with 1-cell border halo)
    /// - `padded_biome_ids`: `PackedByteArray` (`(cells + 2) * (cells + 2)` with 1-cell border halo)
    /// - `min_height`, `max_height`, `region_id`, `region_seed`
    #[func]
    pub fn sample_chunk_grid(
        &self,
        seed: i64,
        cx: i32,
        cz: i32,
        cells: i32,
        cell_size_m: f32,
    ) -> VarDictionary {
        let safe_cells = cells.clamp(1, 128);
        let safe_cell_size = if cell_size_m.is_finite() && cell_size_m > 0.05 {
            cell_size_m
        } else {
            2.0
        };
        let u_seed = seed as u64;
        let chunk_span_m = f64::from(safe_cells) * f64::from(safe_cell_size);
        let base_x = f64::from(cx) * chunk_span_m;
        let base_z = f64::from(cz) * chunk_span_m;
        let step_m = f64::from(safe_cell_size);

        let cells_usize = safe_cells as usize;
        let padded_stride = cells_usize + 2;
        let mut heights = Vec::with_capacity(cells_usize * cells_usize);
        let mut biome_ids = Vec::with_capacity(cells_usize * cells_usize);
        let mut padded_heights = Vec::with_capacity(padded_stride * padded_stride);
        let mut padded_biome_ids = Vec::with_capacity(padded_stride * padded_stride);

        let mut min_h = f32::INFINITY;
        let mut max_h = f32::NEG_INFINITY;

        for pz in 0..padded_stride {
            let lz = pz as i32 - 1;
            let wz = base_z + (f64::from(lz) + 0.5) * step_m;
            for px in 0..padded_stride {
                let lx = px as i32 - 1;
                let wx = base_x + (f64::from(lx) + 0.5) * step_m;
                let (h, b_id) = evaluate_procedural_terrain(u_seed, wx, wz);
                padded_heights.push(h);
                padded_biome_ids.push(b_id);

                if lx >= 0 && lx < safe_cells && lz >= 0 && lz < safe_cells {
                    heights.push(h);
                    biome_ids.push(b_id);
                    if h < min_h {
                        min_h = h;
                    }
                    if h > max_h {
                        max_h = h;
                    }
                }
            }
        }

        let wg = WorldGen::new(u_seed, self.world_gen.city_center, self.world_gen.city_radius_voxels);
        let hook = wg.region_boundary_hook(cx, cz, safe_cells);

        let mut dict = VarDictionary::new();
        dict.set("ok", true);
        dict.set("seed", seed);
        dict.set("cx", cx);
        dict.set("cz", cz);
        dict.set("cells", safe_cells);
        dict.set("cell_size_m", safe_cell_size);
        dict.set("padded_stride", padded_stride as i32);
        dict.set("heights", &PackedFloat32Array::from(heights.as_slice()));
        dict.set("biome_ids", &PackedByteArray::from(biome_ids.as_slice()));
        dict.set(
            "padded_heights",
            &PackedFloat32Array::from(padded_heights.as_slice()),
        );
        dict.set(
            "padded_biome_ids",
            &PackedByteArray::from(padded_biome_ids.as_slice()),
        );
        dict.set("min_height", if min_h.is_finite() { min_h } else { 0.0_f32 });
        dict.set("max_height", if max_h.is_finite() { max_h } else { 0.0_f32 });
        dict.set("region_id", hook.region_id.as_str());
        dict.set("region_seed", hook.region_seed as i64);
        dict
    }

    /// Deterministically sample a single continuous terrain point `(wx, wz)` for a seed,
    /// returning `{ ok, height_m, biome_id, biome_name }`.
    #[func]
    pub fn sample_terrain_point(&self, seed: i64, wx: f32, wz: f32) -> VarDictionary {
        let (h, b_id) = evaluate_procedural_terrain(seed as u64, f64::from(wx), f64::from(wz));
        let mut dict = VarDictionary::new();
        dict.set("ok", true);
        dict.set("height_m", h);
        dict.set("biome_id", i32::from(b_id));
        dict.set("biome_name", terrain_biome_id(b_id));
        dict
    }

    /// Build stepped micro-voxel 3D chunk surface mesh buffers and simplified Jolt
    /// `ConcavePolygonShape3D` faces from a `(cells + 2) x (cells + 2)` halo-padded grid
    /// of quantized heights and biome IDs.
    #[func]
    pub fn build_stepped_chunk_mesh(
        &self,
        padded_heights: PackedFloat32Array,
        padded_biomes: PackedByteArray,
        cells: i32,
        cell_size_m: f32,
        origin_x: f32,
        origin_z: f32,
        seed: i64,
    ) -> VarDictionary {
        let mut dict = VarDictionary::new();
        let safe_cells = cells.clamp(1, 128) as usize;
        let stride = safe_cells + 2;
        let expected_len = stride * stride;
        let h_slice = padded_heights.as_slice();
        let b_slice = padded_biomes.as_slice();

        if h_slice.len() != expected_len || b_slice.len() != expected_len {
            dict.set("ok", false);
            dict.set("error", "padded grid length mismatch");
            return dict;
        }

        let cs = if cell_size_m.is_finite() && cell_size_m > 0.05 {
            cell_size_m
        } else {
            2.0
        };
        let u_seed = seed as u64;
        let s_lo = (u_seed & 0xFFFF_FFFF) as u32;
        let s_hi = ((u_seed >> 32) & 0xFFFF_FFFF) as u32;

        let est_quads = safe_cells * safe_cells * 3;
        let mut positions: Vec<Vector3> = Vec::with_capacity(est_quads * 4);
        let mut normals: Vec<Vector3> = Vec::with_capacity(est_quads * 4);
        let mut colors: Vec<Color> = Vec::with_capacity(est_quads * 4);
        let mut indices: Vec<i32> = Vec::with_capacity(est_quads * 6);
        let mut collider_faces: Vec<Vector3> = Vec::with_capacity(est_quads * 6);

        let mut min_y = f32::INFINITY;
        let mut max_y = f32::NEG_INFINITY;

        for lz in 0..safe_cells {
            let pz = lz + 1;
            let z0 = (lz as f32) * cs;
            let z1 = z0 + cs;
            let wz_cell = ((origin_z + z0) / cs).floor() as i32;

            for lx in 0..safe_cells {
                let px = lx + 1;
                let idx = pz * stride + px;
                let y_top = h_slice[idx];
                let biome = b_slice[idx];
                let x0 = (lx as f32) * cs;
                let x1 = x0 + cs;
                let wx_cell = ((origin_x + x0) / cs).floor() as i32;

                if y_top < min_y {
                    min_y = y_top;
                }
                if y_top > max_y {
                    max_y = y_top;
                }

                // Cardinal & diagonal neighbor heights for crisp stepped AO and vertical risers
                let h_w = h_slice[pz * stride + (px - 1)];
                let h_e = h_slice[pz * stride + (px + 1)];
                let h_n = h_slice[(pz - 1) * stride + px];
                let h_s = h_slice[(pz + 1) * stride + px];
                let h_nw = h_slice[(pz - 1) * stride + (px - 1)];
                let h_ne = h_slice[(pz - 1) * stride + (px + 1)];
                let h_sw = h_slice[(pz + 1) * stride + (px - 1)];
                let h_se = h_slice[(pz + 1) * stride + (px + 1)];

                let max_step = (y_top - h_w)
                    .abs()
                    .max((y_top - h_e).abs())
                    .max((y_top - h_n).abs())
                    .max((y_top - h_s).abs());
                let jitter = hash_2d(s_lo, s_hi, wx_cell, wz_cell, 71) as f32;
                let top_base = sample_top_color(biome, y_top, max_step, jitter);

                let ao0 = corner_ao(y_top, h_w, h_n, h_nw);
                let ao1 = corner_ao(y_top, h_e, h_n, h_ne);
                let ao2 = corner_ao(y_top, h_e, h_s, h_se);
                let ao3 = corner_ao(y_top, h_w, h_s, h_sw);

                let v0 = Vector3::new(x0, y_top, z0);
                let v1 = Vector3::new(x1, y_top, z0);
                let v2 = Vector3::new(x1, y_top, z1);
                let v3 = Vector3::new(x0, y_top, z1);

                push_quad_vc(
                    &mut positions,
                    &mut normals,
                    &mut colors,
                    &mut indices,
                    v0,
                    v1,
                    v2,
                    v3,
                    Vector3::UP,
                    scale_color(top_base, ao0),
                    scale_color(top_base, ao1),
                    scale_color(top_base, ao2),
                    scale_color(top_base, ao3),
                );
                push_collider_quad(&mut collider_faces, v0, v1, v2, v3);

                // Emit stratified vertical risers only where this column rises above its neighbor
                // -X (West)
                if y_top > h_w + 0.04 {
                    emit_stratified_riser(
                        &mut positions,
                        &mut normals,
                        &mut colors,
                        &mut indices,
                        &mut collider_faces,
                        Vector3::new(x0, 0.0, z0),
                        Vector3::new(x0, 0.0, z1),
                        y_top,
                        h_w,
                        Vector3::new(-1.0, 0.0, 0.0),
                        biome,
                        top_base,
                        jitter,
                    );
                    if h_w < min_y {
                        min_y = h_w;
                    }
                }
                // +X (East)
                if y_top > h_e + 0.04 {
                    emit_stratified_riser(
                        &mut positions,
                        &mut normals,
                        &mut colors,
                        &mut indices,
                        &mut collider_faces,
                        Vector3::new(x1, 0.0, z1),
                        Vector3::new(x1, 0.0, z0),
                        y_top,
                        h_e,
                        Vector3::new(1.0, 0.0, 0.0),
                        biome,
                        top_base,
                        jitter,
                    );
                    if h_e < min_y {
                        min_y = h_e;
                    }
                }
                // -Z (North)
                if y_top > h_n + 0.04 {
                    emit_stratified_riser(
                        &mut positions,
                        &mut normals,
                        &mut colors,
                        &mut indices,
                        &mut collider_faces,
                        Vector3::new(x1, 0.0, z0),
                        Vector3::new(x0, 0.0, z0),
                        y_top,
                        h_n,
                        Vector3::new(0.0, 0.0, -1.0),
                        biome,
                        top_base,
                        jitter,
                    );
                    if h_n < min_y {
                        min_y = h_n;
                    }
                }
                // +Z (South)
                if y_top > h_s + 0.04 {
                    emit_stratified_riser(
                        &mut positions,
                        &mut normals,
                        &mut colors,
                        &mut indices,
                        &mut collider_faces,
                        Vector3::new(x0, 0.0, z1),
                        Vector3::new(x1, 0.0, z1),
                        y_top,
                        h_s,
                        Vector3::new(0.0, 0.0, 1.0),
                        biome,
                        top_base,
                        jitter,
                    );
                    if h_s < min_y {
                        min_y = h_s;
                    }
                }
            }
        }

        let vertex_count = positions.len() as i32;
        let triangle_count = (indices.len() / 3) as i32;

        dict.set("ok", true);
        dict.set("positions", &PackedVector3Array::from(positions.as_slice()));
        dict.set("normals", &PackedVector3Array::from(normals.as_slice()));
        dict.set("colors", &PackedColorArray::from(colors.as_slice()));
        dict.set("indices", &PackedInt32Array::from(indices.as_slice()));
        dict.set(
            "collider_faces",
            &PackedVector3Array::from(collider_faces.as_slice()),
        );
        dict.set("min_y", if min_y.is_finite() { min_y } else { 0.0_f32 });
        dict.set("max_y", if max_y.is_finite() { max_y } else { 0.0_f32 });
        dict.set("vertex_count", vertex_count);
        dict.set("triangle_count", triangle_count);
        dict
    }
}

const BIOME_EMERALD_MEADOW: u8 = 0;
const BIOME_PINE_HIGHLAND: u8 = 1;
const BIOME_REDSAND_RIDGE: u8 = 2;
const BIOME_RIVER_GORGE: u8 = 3;
const BIOME_COASTAL_CLIFFS: u8 = 4;

fn terrain_biome_id(code: u8) -> &'static str {
    match code {
        BIOME_PINE_HIGHLAND => "pine_highland",
        BIOME_REDSAND_RIDGE => "redsand_ridge",
        BIOME_RIVER_GORGE => "river_gorge",
        BIOME_COASTAL_CLIFFS => "coastal_cliffs",
        _ => "emerald_meadow",
    }
}

#[inline]
fn hash_2d(s_lo: u32, s_hi: u32, gx: i32, gz: i32, salt: u32) -> f64 {
    let mut h = (gx as u32) ^ s_lo.wrapping_add(salt);
    h = (h ^ (h >> 16)).wrapping_mul(0x27d4_eb2d);
    h ^= (gz as u32).wrapping_add(s_hi);
    h = (h ^ (h >> 15)).wrapping_mul(0x1656_67b1);
    h ^= salt.wrapping_mul(0x3261_39a5);
    h = (h ^ (h >> 16)).wrapping_mul(0x27d4_eb2d);
    h ^= h >> 13;
    f64::from(h & 0x00FF_FFFF) / 16_777_216.0
}

#[inline]
fn smootherstep_f64(edge0: f64, edge1: f64, x: f64) -> f64 {
    if (edge1 - edge0).abs() <= 1e-9 {
        return if x >= edge1 { 1.0 } else { 0.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}

#[inline]
fn vnoise_2d(s_lo: u32, s_hi: u32, wx: f64, wz: f64, scale: f64, salt: u32) -> f64 {
    let sx = wx / scale;
    let sz = wz / scale;
    let fx = sx.floor();
    let fz = sz.floor();
    let gx0 = fx as i32;
    let gz0 = fz as i32;
    let gx1 = gx0.wrapping_add(1);
    let gz1 = gz0.wrapping_add(1);

    let tx = sx - fx;
    let tz = sz - fz;
    let ux = tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0);
    let uz = tz * tz * tz * (tz * (tz * 6.0 - 15.0) + 10.0);

    let v00 = hash_2d(s_lo, s_hi, gx0, gz0, salt);
    let v10 = hash_2d(s_lo, s_hi, gx1, gz0, salt);
    let v01 = hash_2d(s_lo, s_hi, gx0, gz1, salt);
    let v11 = hash_2d(s_lo, s_hi, gx1, gz1, salt);

    let nx0 = v00 + (v10 - v00) * ux;
    let nx1 = v01 + (v11 - v01) * ux;
    nx0 + (nx1 - nx0) * uz
}

#[inline]
fn fbm_2d(s_lo: u32, s_hi: u32, wx: f64, wz: f64, base_scale: f64, octaves: u32, salt: u32) -> f64 {
    let mut sum = 0.0_f64;
    let mut amp = 1.0_f64;
    let mut norm = 0.0_f64;
    let mut scale = base_scale;
    for oct in 0..octaves {
        sum += vnoise_2d(s_lo, s_hi, wx, wz, scale, salt + oct * 13) * amp;
        norm += amp;
        amp *= 0.5;
        scale *= 0.5;
    }
    if norm > 0.0 {
        sum / norm
    } else {
        0.5
    }
}

/// Deterministic world height (meters) & 5-biome classifier matching the GDScript fallback identically.
fn evaluate_procedural_terrain(seed: u64, wx: f64, wz: f64) -> (f32, u8) {
    let s_lo = (seed & 0xFFFF_FFFF) as u32;
    let s_hi = ((seed >> 32) & 0xFFFF_FFFF) as u32;

    let continent = fbm_2d(s_lo, s_hi, wx, wz, 420.0, 2, 11);
    let hills = fbm_2d(s_lo, s_hi, wx, wz, 130.0, 3, 23);
    let ridge_raw = vnoise_2d(s_lo, s_hi, wx, wz, 190.0, 37);
    let ridge = 1.0 - (ridge_raw * 2.0 - 1.0).abs();
    let detail = vnoise_2d(s_lo, s_hi, wx, wz, 30.0, 53);
    let moisture = fbm_2d(s_lo, s_hi, wx, wz, 340.0, 2, 67);
    let heat = fbm_2d(s_lo, s_hi, wx, wz, 380.0, 2, 83);
    let river_warp = (vnoise_2d(s_lo, s_hi, wx, wz, 260.0, 97) - 0.5) * 180.0;

    // 1. Base infinite seed-driven wilderness height (meters)
    let mut h = 14.0 + continent * 38.0 + (hills - 0.5) * 32.0 + ridge * ridge * 28.0 + (detail - 0.5) * 5.0;

    // 2. Capital Coastal Shelf & Flanking Basalt Cliffs (south side z > -420 around the harbor)
    let coast_x_band = 1.0 - smootherstep_f64(760.0, 1280.0, wx.abs());
    let sea_slope_w = smootherstep_f64(-240.0, 40.0, wz) * coast_x_band;
    if sea_slope_w > 0.001 {
        let seabed_h = -6.5 + (detail - 0.5) * 2.0;
        h = h * (1.0 - sea_slope_w) + seabed_h * sea_slope_w;
    }

    // Flanking east/west coastal headlands & basalt sea stacks framing the harbor bay
    let flank_west = (1.0 - smootherstep_f64(80.0, 320.0, (wx + 830.0).abs()))
        * (1.0 - smootherstep_f64(90.0, 300.0, (wz + 190.0).abs()));
    let flank_east = (1.0 - smootherstep_f64(80.0, 320.0, (wx - 780.0).abs()))
        * (1.0 - smootherstep_f64(90.0, 300.0, (wz + 210.0).abs()));
    let coastal_cliff_w = flank_west.max(flank_east);
    if coastal_cliff_w > 0.001 {
        let cliff_h = 18.0 + ridge * 26.0 + detail * 6.0;
        h = h * (1.0 - coastal_cliff_w * 0.85) + cliff_h * (coastal_cliff_w * 0.85);
    }

    // 3. West-NW Capital River Gorge corridor + Infinite Meandering Rivers
    let gorge_active_z = (1.0 - smootherstep_f64(-320.0, -180.0, wz))
        * smootherstep_f64(-1520.0, -1240.0, wz);
    let gorge_center_x = -327.0 + (wz + 520.0) * 0.36 + (wz * 0.0085).sin() * 44.0;
    let dist_cap_gorge = (wx - gorge_center_x).abs();
    let cap_gorge_channel = (1.0 - smootherstep_f64(16.0, 48.0, dist_cap_gorge)) * gorge_active_z;
    let cap_gorge_wall = (smootherstep_f64(36.0, 72.0, dist_cap_gorge)
        * (1.0 - smootherstep_f64(84.0, 165.0, dist_cap_gorge)))
        * gorge_active_z;

    let inf_river_wave = ((wx + river_warp) * 0.0046).sin() + ((wz - river_warp * 0.55) * 0.0034).cos() * 0.42;
    let inf_river_dist = inf_river_wave.abs();
    let outer_wild_w = smootherstep_f64(750.0, 1250.0, ((wx * wx) + ((wz + 640.0) * (wz + 640.0))).sqrt());
    let inf_river_channel = (1.0 - smootherstep_f64(0.035, 0.115, inf_river_dist)) * outer_wild_w;

    let river_channel_w = cap_gorge_channel.max(inf_river_channel);
    if cap_gorge_wall > 0.001 {
        h += cap_gorge_wall * (18.0 + ridge * 14.0);
    }
    if river_channel_w > 0.001 {
        let bed_y = if cap_gorge_channel >= inf_river_channel {
            let t_up = ((-240.0 - wz) / 1100.0).clamp(0.0, 1.0);
            2.0 + t_up * 46.0
        } else {
            (h * 0.32).clamp(1.5, 22.0)
        };
        h = h * (1.0 - river_channel_w * 0.82) + bed_y * (river_channel_w * 0.82);
    }

    // 4. Dramatic Northern Mountain Backdrop Ridges (+190m..+260m behind Zone F Citadel!)
    let dx_massif = (wx - 350.0) / 560.0;
    let dz_massif = (wz + 1630.0) / 260.0;
    let massif_r = (dx_massif * dx_massif + dz_massif * dz_massif).sqrt();
    let massif_w = 1.0 - smootherstep_f64(0.28, 1.25, massif_r);
    if massif_w > 0.001 {
        let peak_target = 192.0 + ridge * 46.0 + hills * 24.0 + detail * 8.0;
        let alpine_blend = smootherstep_f64(0.0, 0.85, massif_w);
        h = h.max(h * (1.0 - alpine_blend) + peak_target * alpine_blend);
    }

    // Secondary eastern highland buttress framing Zone E/F cliffs
    let dx_east_ridge = (wx - 880.0) / 290.0;
    let dz_east_ridge = (wz + 1140.0) / 360.0;
    let east_ridge_w = 1.0 - smootherstep_f64(0.25, 1.15, (dx_east_ridge * dx_east_ridge + dz_east_ridge * dz_east_ridge).sqrt());
    if east_ridge_w > 0.001 {
        let east_h = 92.0 + ridge * 68.0 + hills * 22.0;
        h = h.max(h * (1.0 - east_ridge_w * 0.85) + east_h * (east_ridge_w * 0.85));
    }

    // 5. Gentle Zone W west-gate transition around wilds_camp (-740, -620)
    let dw_x = (wx + 740.0) / 220.0;
    let dw_z = (wz + 620.0) / 210.0;
    let wilds_gate_w = 1.0 - smootherstep_f64(0.35, 1.15, (dw_x * dw_x + dw_z * dw_z).sqrt());
    if wilds_gate_w > 0.001 {
        let meadow_h = 30.0 + (hills - 0.5) * 16.0 + (detail - 0.5) * 4.0;
        h = h * (1.0 - wilds_gate_w * 0.72) + meadow_h * (wilds_gate_w * 0.72);
    }

    // 6. Classify into 5 distinct seed-driven biomes
    let is_coastal = sea_slope_w > 0.12
        || coastal_cliff_w > 0.18
        || (outer_wild_w > 0.35 && continent < 0.25 && h < 22.0);
    let is_river = river_channel_w > 0.22 || cap_gorge_wall > 0.38;

    let biome_id = if is_coastal {
        BIOME_COASTAL_CLIFFS
    } else if is_river {
        BIOME_RIVER_GORGE
    } else if h >= 68.0 || massif_w > 0.18 || (moisture >= 0.50 && heat < 0.56 && h >= 40.0) {
        BIOME_PINE_HIGHLAND
    } else if heat > 0.53 && moisture < 0.50 && wilds_gate_w < 0.35 {
        BIOME_REDSAND_RIDGE
    } else {
        BIOME_EMERALD_MEADOW
    };

    // Subtle biome-specific sculpting (terraced sandstone mesas, coastal beach leveling)
    if biome_id == BIOME_REDSAND_RIDGE {
        h += (h * 0.34).sin() * 1.15;
    } else if biome_id == BIOME_COASTAL_CLIFFS && h < 4.5 && h > -1.5 && coastal_cliff_w < 0.25 {
        // Soften sandy coves near sea level
        h = h * 0.72 + 1.2 * 0.28;
    }

    (h as f32, biome_id)
}

#[inline]
fn corner_ao(y_self: f32, y_a: f32, y_b: f32, y_diag: f32) -> f32 {
    let mut occ = 0.0_f32;
    if y_a > y_self + 0.35 {
        occ += 0.10;
    }
    if y_b > y_self + 0.35 {
        occ += 0.10;
    }
    if y_diag > y_self + 0.35 {
        occ += 0.06;
    }
    (1.0 - occ).clamp(0.74, 1.0)
}

#[inline]
fn scale_color(c: Color, factor: f32) -> Color {
    Color::from_rgba(
        (c.r * factor).clamp(0.0, 1.0),
        (c.g * factor).clamp(0.0, 1.0),
        (c.b * factor).clamp(0.0, 1.0),
        1.0,
    )
}

#[inline]
fn sample_top_color(biome: u8, y: f32, max_step: f32, jitter: f32) -> Color {
    let tj = (jitter - 0.5) * 0.07;
    // Alpine snow caps above y >= 165m
    if y >= 165.0 {
        let snow_tint = ((y - 165.0) / 30.0).clamp(0.0, 1.0);
        return Color::from_rgba(
            (0.86 + snow_tint * 0.09 + tj * 0.4).clamp(0.0, 1.0),
            (0.90 + snow_tint * 0.07 + tj * 0.4).clamp(0.0, 1.0),
            (0.94 + snow_tint * 0.05 + tj * 0.3).clamp(0.0, 1.0),
            1.0,
        );
    }
    // Submerged seabed / wet pebbles
    if y <= 0.25 {
        return Color::from_rgba(
            (0.24 + tj * 0.5).clamp(0.0, 1.0),
            (0.28 + tj * 0.5).clamp(0.0, 1.0),
            (0.31 + tj * 0.5).clamp(0.0, 1.0),
            1.0,
        );
    }
    // Sand / pebble beaches near y <= 3.0m
    if y <= 3.0 {
        let pebble = if jitter > 0.72 { -0.09 } else { 0.0 };
        return Color::from_rgba(
            (0.76 + tj + pebble).clamp(0.0, 1.0),
            (0.69 + tj + pebble).clamp(0.0, 1.0),
            (0.51 + tj + pebble * 0.7).clamp(0.0, 1.0),
            1.0,
        );
    }

    // Exposed rock cap on very steep ledges
    if max_step >= 2.5 && biome != BIOME_REDSAND_RIDGE {
        return sample_rock_strata_color(biome, y, jitter);
    }

    match biome {
        BIOME_PINE_HIGHLAND => {
            // Mossy highland turf transitioning to granite stone near alpine treeline
            if y >= 132.0 {
                return sample_rock_strata_color(biome, y, jitter);
            }
            Color::from_rgba(
                (0.24 + tj).clamp(0.0, 1.0),
                (0.41 + tj * 1.1).clamp(0.0, 1.0),
                (0.25 + tj * 0.8).clamp(0.0, 1.0),
                1.0,
            )
        }
        BIOME_REDSAND_RIDGE => {
            let band = (((y * 0.5).floor() as i32).rem_euclid(4)) as f32 * 0.035;
            Color::from_rgba(
                (0.74 - band + tj).clamp(0.0, 1.0),
                (0.44 - band * 0.7 + tj * 0.8).clamp(0.0, 1.0),
                (0.26 - band * 0.4 + tj * 0.6).clamp(0.0, 1.0),
                1.0,
            )
        }
        BIOME_RIVER_GORGE => {
            if jitter > 0.68 {
                Color::from_rgba(
                    (0.30 + tj).clamp(0.0, 1.0),
                    (0.36 + tj).clamp(0.0, 1.0),
                    (0.37 + tj).clamp(0.0, 1.0),
                    1.0,
                )
            } else {
                Color::from_rgba(
                    (0.26 + tj).clamp(0.0, 1.0),
                    (0.40 + tj).clamp(0.0, 1.0),
                    (0.30 + tj).clamp(0.0, 1.0),
                    1.0,
                )
            }
        }
        BIOME_COASTAL_CLIFFS => {
            if max_step >= 1.5 || y >= 14.0 {
                Color::from_rgba(
                    (0.27 + tj).clamp(0.0, 1.0),
                    (0.31 + tj).clamp(0.0, 1.0),
                    (0.33 + tj).clamp(0.0, 1.0),
                    1.0,
                )
            } else {
                Color::from_rgba(
                    (0.42 + tj).clamp(0.0, 1.0),
                    (0.49 + tj).clamp(0.0, 1.0),
                    (0.33 + tj).clamp(0.0, 1.0),
                    1.0,
                )
            }
        }
        _ => {
            // Emerald Meadow with crisp wildflower flecks
            if jitter > 0.90 {
                Color::from_rgba(0.84, 0.76, 0.34, 1.0)
            } else if jitter < 0.06 {
                Color::from_rgba(0.78, 0.56, 0.72, 1.0)
            } else {
                Color::from_rgba(
                    (0.31 + tj).clamp(0.0, 1.0),
                    (0.54 + tj * 1.2).clamp(0.0, 1.0),
                    (0.26 + tj * 0.7).clamp(0.0, 1.0),
                    1.0,
                )
            }
        }
    }
}

#[inline]
fn sample_subsoil_color(biome: u8, jitter: f32) -> Color {
    let tj = (jitter - 0.5) * 0.05;
    match biome {
        BIOME_PINE_HIGHLAND => Color::from_rgba(
            (0.33 + tj).clamp(0.0, 1.0),
            (0.27 + tj).clamp(0.0, 1.0),
            (0.21 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        BIOME_REDSAND_RIDGE => Color::from_rgba(
            (0.62 + tj).clamp(0.0, 1.0),
            (0.34 + tj).clamp(0.0, 1.0),
            (0.20 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        BIOME_RIVER_GORGE => Color::from_rgba(
            (0.28 + tj).clamp(0.0, 1.0),
            (0.29 + tj).clamp(0.0, 1.0),
            (0.27 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        BIOME_COASTAL_CLIFFS => Color::from_rgba(
            (0.45 + tj).clamp(0.0, 1.0),
            (0.41 + tj).clamp(0.0, 1.0),
            (0.34 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        _ => Color::from_rgba(
            (0.42 + tj).clamp(0.0, 1.0),
            (0.31 + tj).clamp(0.0, 1.0),
            (0.21 + tj).clamp(0.0, 1.0),
            1.0,
        ),
    }
}

#[inline]
fn sample_rock_strata_color(biome: u8, y: f32, jitter: f32) -> Color {
    let tj = (jitter - 0.5) * 0.05;
    let strata = (((y * 0.5).floor() as i32).rem_euclid(3)) as f32 * 0.045;
    match biome {
        BIOME_REDSAND_RIDGE => Color::from_rgba(
            (0.56 - strata + tj).clamp(0.0, 1.0),
            (0.30 - strata * 0.6 + tj).clamp(0.0, 1.0),
            (0.19 - strata * 0.4 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        BIOME_COASTAL_CLIFFS => Color::from_rgba(
            (0.21 + strata * 0.6 + tj).clamp(0.0, 1.0),
            (0.23 + strata * 0.6 + tj).clamp(0.0, 1.0),
            (0.27 + strata * 0.7 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        BIOME_RIVER_GORGE => Color::from_rgba(
            (0.27 + strata * 0.6 + tj).clamp(0.0, 1.0),
            (0.30 + strata * 0.6 + tj).clamp(0.0, 1.0),
            (0.33 + strata * 0.6 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        BIOME_PINE_HIGHLAND => Color::from_rgba(
            (0.44 - strata * 0.7 + tj).clamp(0.0, 1.0),
            (0.45 - strata * 0.7 + tj).clamp(0.0, 1.0),
            (0.47 - strata * 0.6 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        _ => Color::from_rgba(
            (0.43 - strata * 0.6 + tj).clamp(0.0, 1.0),
            (0.42 - strata * 0.6 + tj).clamp(0.0, 1.0),
            (0.39 - strata * 0.6 + tj).clamp(0.0, 1.0),
            1.0,
        ),
    }
}

#[allow(clippy::too_many_arguments)]
fn push_quad_vc(
    positions: &mut Vec<Vector3>,
    normals: &mut Vec<Vector3>,
    colors: &mut Vec<Color>,
    indices: &mut Vec<i32>,
    v0: Vector3,
    v1: Vector3,
    v2: Vector3,
    v3: Vector3,
    n: Vector3,
    c0: Color,
    c1: Color,
    c2: Color,
    c3: Color,
) {
    let base = positions.len() as i32;
    positions.push(v0);
    positions.push(v1);
    positions.push(v2);
    positions.push(v3);
    normals.push(n);
    normals.push(n);
    normals.push(n);
    normals.push(n);
    colors.push(c0);
    colors.push(c1);
    colors.push(c2);
    colors.push(c3);
    indices.push(base);
    indices.push(base + 1);
    indices.push(base + 2);
    indices.push(base);
    indices.push(base + 2);
    indices.push(base + 3);
}

#[inline]
fn push_collider_quad(
    collider_faces: &mut Vec<Vector3>,
    v0: Vector3,
    v1: Vector3,
    v2: Vector3,
    v3: Vector3,
) {
    collider_faces.push(v0);
    collider_faces.push(v1);
    collider_faces.push(v2);
    collider_faces.push(v0);
    collider_faces.push(v2);
    collider_faces.push(v3);
}

#[allow(clippy::too_many_arguments)]
fn emit_stratified_riser(
    positions: &mut Vec<Vector3>,
    normals: &mut Vec<Vector3>,
    colors: &mut Vec<Color>,
    indices: &mut Vec<i32>,
    collider_faces: &mut Vec<Vector3>,
    p_a: Vector3,
    p_b: Vector3,
    y_hi: f32,
    y_lo: f32,
    normal: Vector3,
    biome: u8,
    top_col: Color,
    jitter: f32,
) {
    // Emit one clean quad for Jolt ConcavePolygonShape3D covering the full riser height
    push_collider_quad(
        collider_faces,
        Vector3::new(p_a.x, y_hi, p_a.z),
        Vector3::new(p_b.x, y_hi, p_b.z),
        Vector3::new(p_b.x, y_lo, p_b.z),
        Vector3::new(p_a.x, y_lo, p_a.z),
    );

    let total_drop = y_hi - y_lo;
    let directional_shade = if normal.x.abs() > 0.5 { 0.90 } else { 0.96 };

    // Band 1: Top turf / snow / rim lip (up to 0.5m)
    let rim_y = (y_hi - 0.5).max(y_lo);
    let rim_col = scale_color(top_col, 0.88 * directional_shade);
    let rim_bot = scale_color(rim_col, 0.92);
    push_quad_vc(
        positions,
        normals,
        colors,
        indices,
        Vector3::new(p_a.x, y_hi, p_a.z),
        Vector3::new(p_b.x, y_hi, p_b.z),
        Vector3::new(p_b.x, rim_y, p_b.z),
        Vector3::new(p_a.x, rim_y, p_a.z),
        normal,
        rim_col,
        rim_col,
        rim_bot,
        rim_bot,
    );

    if total_drop <= 0.52 {
        return;
    }

    // Band 2: Dirt / sediment / subsoil layer (0.5m .. 1.5m below top)
    let soil_y = (y_hi - 1.5).max(y_lo);
    let soil_col = scale_color(sample_subsoil_color(biome, jitter), directional_shade);
    let soil_bot = scale_color(soil_col, 0.88);
    push_quad_vc(
        positions,
        normals,
        colors,
        indices,
        Vector3::new(p_a.x, rim_y, p_a.z),
        Vector3::new(p_b.x, rim_y, p_b.z),
        Vector3::new(p_b.x, soil_y, p_b.z),
        Vector3::new(p_a.x, soil_y, p_a.z),
        normal,
        soil_col,
        soil_col,
        soil_bot,
        soil_bot,
    );

    if soil_y <= y_lo + 0.02 {
        return;
    }

    // Band 3: Exposed slate / granite / basalt / sandstone rock cliff face
    let rock_top = scale_color(sample_rock_strata_color(biome, soil_y, jitter), directional_shade);
    let rock_bot = scale_color(sample_rock_strata_color(biome, y_lo, jitter), directional_shade * 0.82);
    push_quad_vc(
        positions,
        normals,
        colors,
        indices,
        Vector3::new(p_a.x, soil_y, p_a.z),
        Vector3::new(p_b.x, soil_y, p_b.z),
        Vector3::new(p_b.x, y_lo, p_b.z),
        Vector3::new(p_a.x, y_lo, p_a.z),
        normal,
        rock_top,
        rock_top,
        rock_bot,
        rock_bot,
    );
}

fn build_envelope_json(
    source_node: &str,
    bound_epoch: u64,
    bound_rev: u64,
    command_id: &str,
    kind: &str,
    body_json: &str,
) -> GString {
    let cid = command_id.trim();
    let k = kind.trim();
    if cid.is_empty() || k.is_empty() {
        let mut err = Map::new();
        err.insert("ok".to_string(), Value::Bool(false));
        err.insert("code".to_string(), Value::String("invalid_schema".to_string()));
        err.insert(
            "error".to_string(),
            Value::String("command_id and kind must be non-empty".to_string()),
        );
        let json = Value::Object(err).to_string();
        return GString::from(json.as_str());
    }
    let body_val: Value = if body_json.trim().is_empty() {
        Value::Object(Map::new())
    } else {
        match serde_json::from_str(body_json) {
            Ok(v) => v,
            Err(parse_err) => {
                let mut err = Map::new();
                err.insert("ok".to_string(), Value::Bool(false));
                err.insert("code".to_string(), Value::String("invalid_schema".to_string()));
                err.insert(
                    "error".to_string(),
                    Value::String(format!("invalid body_json: {parse_err}")),
                );
                let json = Value::Object(err).to_string();
                return GString::from(json.as_str());
            }
        }
    };

    let mut scope = Map::new();
    scope.insert("epoch".to_string(), Value::from(bound_epoch));

    let mut env = Map::new();
    env.insert("v".to_string(), Value::from(1_u64));
    env.insert("scope".to_string(), Value::Object(scope));
    env.insert("commandId".to_string(), Value::String(cid.to_string()));
    env.insert("expectedRev".to_string(), Value::from(bound_rev));
    env.insert("kind".to_string(), Value::String(k.to_string()));
    env.insert(
        "sourceNode".to_string(),
        Value::String(source_node.to_string()),
    );
    env.insert("body".to_string(), body_val);

    let json = Value::Object(env).to_string();
    GString::from(json.as_str())
}

fn biome_label(biome: BiomeKind) -> &'static str {
    match biome {
        BiomeKind::Meadow => "meadow",
        BiomeKind::Forest => "forest",
        BiomeKind::Highlands => "highlands",
        BiomeKind::Riverbank => "riverbank",
        BiomeKind::MegacityTerrace => "megacity_terrace",
        BiomeKind::Ashlands => "ashlands",
    }
}
