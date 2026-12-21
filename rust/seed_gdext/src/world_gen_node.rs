//! Godot `Node` wrapper exposing the unified 5-channel Multi-Noise Spline Terrain Engine,
//! wired `city_grading` + `terrain_blend` seamless capital embankments, 3D stratified cliff /
//! overhang chunk meshing (`1.0m` near + `2.0m` mid LOD), and 4-ring continuous far horizon
//! mesh construction directly from `seed_core::world_gen`.
//! Never acts as a second authoritative world ledger.

use godot::prelude::*;
use seed_core::relief::columns::{EditShape, TerrainEditKind, TerrainEditOp};
use seed_core::relief::pipeline::{
    CitySolutionSummary, HorizonRingOptions, NeighborLods, ReliefWorldPipeline, TileBuildOutput,
    TileBuildRequest, parse_relief_site_plan_json,
};
use seed_core::relief::{
    MeshPacket, ReliefMaterialId, SpanFlags, TerrainRevision, digest_to_hex,
};
use seed_core::serde_json::{self, Map, Value};
use seed_core::terrain_blend::GroundMaterial;
use seed_core::world_gen::{
    BiomeKind, CapitalGradingField, CapitalTerraceMask, MultiBiomeId, TerrainEditStamp,
    WATER_LEVEL_Y, WorldGen, evaluate_multi_noise_terrain, hash_2d_u32, sample_graded_chunk_grid,
    sample_overhang_spec,
};
use std::collections::BTreeMap;
use std::sync::{Arc, Mutex, mpsc};
use std::thread::JoinHandle;
use std::time::Instant;

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedWorldGenNode {
    base: Base<Node>,
    world_gen: WorldGen,
    grading: CapitalGradingField,
    bound_epoch: u64,
    bound_revision: u64,
    relief_v5: Option<ReliefV5Runtime>,
}

#[godot_api]
impl INode for SeedWorldGenNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            world_gen: WorldGen::default(),
            grading: CapitalGradingField::from_pilot_defaults(),
            bound_epoch: 0,
            bound_revision: 0,
            relief_v5: None,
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

    /// Deterministically sample terrain surface height in M1 voxel Y units at `(wx, wz)`.
    #[func]
    pub fn sample_height(&self, wx: i32, wz: i32) -> i32 {
        self.world_gen.sample_height(wx, wz)
    }

    /// Deterministically sample canonical M1 biome name at `(wx, wz)`.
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
    // WP-V02-A Capital Grading Configuration (`city_grading` + `terrain_blend`)
    // -------------------------------------------------------------------------

    /// Upload capital terrace footprint rectangles to the wired Rust `CapitalGradingField`.
    /// Passing an empty array restores the canonical 6-tier pilot Capital defaults.
    #[func]
    pub fn set_capital_masks(&mut self, masks: Variant) -> i32 {
        let mask_dicts = parse_dict_list(&masks);
        if mask_dicts.is_empty() {
            self.grading = CapitalGradingField::from_pilot_defaults();
            return self.grading.masks().len() as i32;
        }

        let mut parsed: Vec<CapitalTerraceMask> = Vec::with_capacity(mask_dicts.len());
        let mut saw_pilot_mask = false;
        for m in mask_dicts {
            if let Some(zone_v) = m.get("zone_id") {
                if zone_v.to_string() == "Zone W" {
                    continue;
                }
            }
            let x0 = dict_f64(&m, "min_x").or_else(|| dict_f64(&m, "x_min"));
            let x1 = dict_f64(&m, "max_x").or_else(|| dict_f64(&m, "x_max"));
            let z0 = dict_f64(&m, "min_z").or_else(|| dict_f64(&m, "z_min"));
            let z1 = dict_f64(&m, "max_z").or_else(|| dict_f64(&m, "z_max"));
            let (Some(x0), Some(x1), Some(z0), Some(z1)) = (x0, x1, z0, z1) else {
                continue;
            };
            let y = dict_f64(&m, "y")
                .or_else(|| dict_f64(&m, "top_y"))
                .unwrap_or(0.0);
            let id = m
                .get("id")
                .map(|v| v.to_string())
                .unwrap_or_else(|| "mask".to_string());
            if id == "seabed_harbor_basin" || id.starts_with("t1_") || id.starts_with("t4_") {
                saw_pilot_mask = true;
            }
            let is_water_basin = m
                .get("is_water_basin")
                .and_then(|v| v.try_to::<bool>().ok())
                .unwrap_or_else(|| id == "seabed_harbor_basin" || id == "t2_hydro_canal_bed");
            let blend_margin_m = dict_f64(&m, "blend_margin_m")
                .unwrap_or(if is_water_basin { 60.0 } else { 48.0 })
                .max(24.0);

            parsed.push(CapitalTerraceMask {
                id,
                min_x: x0.min(x1),
                max_x: x0.max(x1),
                min_z: z0.min(z1),
                max_z: z0.max(z1),
                y,
                is_water_basin,
                blend_margin_m,
            });
        }

        if parsed.is_empty() {
            self.grading = CapitalGradingField::from_pilot_defaults();
        } else {
            self.grading = CapitalGradingField::with_masks(parsed, saw_pilot_mask);
        }
        self.grading.masks().len() as i32
    }

    // -------------------------------------------------------------------------
    // Unified Multi-Noise Spline Chunk Grid & Point Queries
    // -------------------------------------------------------------------------

    /// Fast batched deterministic raw multi-noise chunk height & biome grid sampler.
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
        let total_padded = padded_stride * padded_stride;
        let mut heights = Vec::with_capacity(cells_usize * cells_usize);
        let mut biome_ids = Vec::with_capacity(cells_usize * cells_usize);
        let mut padded_heights = Vec::with_capacity(total_padded);
        let mut padded_biome_ids = Vec::with_capacity(total_padded);
        let mut padded_secondary_biome_ids = Vec::with_capacity(total_padded);
        let mut padded_biome_blends = Vec::with_capacity(total_padded);
        let mut padded_erosion = Vec::with_capacity(total_padded);

        let mut min_h = f32::INFINITY;
        let mut max_h = f32::NEG_INFINITY;

        for pz in 0..padded_stride {
            let lz = pz as i32 - 1;
            let wz = base_z + (f64::from(lz) + 0.5) * step_m;
            for px in 0..padded_stride {
                let lx = px as i32 - 1;
                let wx = base_x + (f64::from(lx) + 0.5) * step_m;
                let s = evaluate_multi_noise_terrain(u_seed, wx, wz);
                let h = s.height_m;
                let b_id = s.primary_biome.code();
                padded_heights.push(h);
                padded_biome_ids.push(b_id);
                padded_secondary_biome_ids.push(s.secondary_biome.code());
                padded_biome_blends.push(s.secondary_weight);
                padded_erosion.push(s.channels.erosion as f32);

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
        dict.set(
            "padded_secondary_biome_ids",
            &PackedByteArray::from(padded_secondary_biome_ids.as_slice()),
        );
        dict.set(
            "padded_biome_blends",
            &PackedFloat32Array::from(padded_biome_blends.as_slice()),
        );
        dict.set(
            "padded_erosion",
            &PackedFloat32Array::from(padded_erosion.as_slice()),
        );
        dict.set("min_height", if min_h.is_finite() { min_h } else { 0.0_f32 });
        dict.set("max_height", if max_h.is_finite() { max_h } else { 0.0_f32 });
        dict.set("region_id", hook.region_id.as_str());
        dict.set("region_seed", hook.region_seed as i64);
        dict
    }

    /// Ultra-fast batched graded chunk sampler combining 5-channel multi-noise splines,
    /// `CapitalGradingField` (`city_grading` + `terrain_blend`), live crater/mound edits,
    /// and stepped quantization for both `1.0m` near (`cells=32`) and `2.0m` mid (`cells=16`) chunks.
    #[func]
    pub fn sample_graded_chunk_grid(
        &self,
        seed: i64,
        cx: i32,
        cz: i32,
        cells: i32,
        cell_size_m: f32,
        edits: Variant,
    ) -> VarDictionary {
        let parsed_edits = parse_edits_variant(&edits);

        let u_seed = seed as u64;
        let grid = sample_graded_chunk_grid(
            u_seed,
            &self.grading,
            cx,
            cz,
            cells,
            cell_size_m,
            &parsed_edits,
        );
        let wg = WorldGen::new(u_seed, self.world_gen.city_center, self.world_gen.city_radius_voxels);
        let hook = wg.region_boundary_hook(cx, cz, grid.cells as i32);

        let mut dict = VarDictionary::new();
        dict.set("ok", true);
        dict.set("seed", seed);
        dict.set("cx", cx);
        dict.set("cz", cz);
        dict.set("cells", grid.cells as i32);
        dict.set("cell_size_m", grid.cell_size_m);
        dict.set("padded_stride", grid.padded_stride as i32);
        dict.set("heights", &PackedFloat32Array::from(grid.heights.as_slice()));
        dict.set("biome_ids", &PackedByteArray::from(grid.biome_ids.as_slice()));
        dict.set(
            "padded_heights",
            &PackedFloat32Array::from(grid.padded_heights.as_slice()),
        );
        dict.set(
            "padded_raw_heights",
            &PackedFloat32Array::from(grid.padded_raw_heights.as_slice()),
        );
        dict.set(
            "padded_biome_ids",
            &PackedByteArray::from(grid.padded_biome_ids.as_slice()),
        );
        dict.set(
            "padded_secondary_biome_ids",
            &PackedByteArray::from(grid.padded_secondary_biome_ids.as_slice()),
        );
        dict.set(
            "padded_biome_blends",
            &PackedFloat32Array::from(grid.padded_biome_blends.as_slice()),
        );
        dict.set(
            "padded_urban_weights",
            &PackedFloat32Array::from(grid.padded_urban_weights.as_slice()),
        );
        dict.set(
            "padded_road_weights",
            &PackedFloat32Array::from(grid.padded_road_weights.as_slice()),
        );
        dict.set(
            "padded_quay_weights",
            &PackedFloat32Array::from(grid.padded_quay_weights.as_slice()),
        );
        dict.set(
            "padded_erosion",
            &PackedFloat32Array::from(grid.padded_erosion.as_slice()),
        );
        dict.set("min_height", grid.min_height);
        dict.set("max_height", grid.max_height);
        dict.set("region_id", hook.region_id.as_str());
        dict.set("region_seed", hook.region_seed as i64);
        dict
    }

    /// Deterministically sample a single continuous raw multi-noise terrain point `(wx, wz)`.
    #[func]
    pub fn sample_terrain_point(&self, seed: i64, wx: f32, wz: f32) -> VarDictionary {
        let s = evaluate_multi_noise_terrain(seed as u64, f64::from(wx), f64::from(wz));
        let mut dict = VarDictionary::new();
        dict.set("ok", true);
        dict.set("height_m", s.height_m);
        dict.set("water_surface_y_m", s.water_surface_y_m);
        dict.set("river_factor", s.river_factor);
        dict.set("cliff_factor", s.cliff_factor);
        dict.set("biome_id", i32::from(s.primary_biome.code()));
        dict.set("biome_name", s.primary_biome.id_str());
        dict.set("biome_name_cn", s.primary_biome.name_cn());
        dict.set("secondary_biome_id", i32::from(s.secondary_biome.code()));
        dict.set("secondary_biome_name", s.secondary_biome.id_str());
        dict.set("secondary_weight", s.secondary_weight);
        dict.set("continentalness", s.channels.continentalness as f32);
        dict.set("erosion", s.channels.erosion as f32);
        dict.set("peaks_and_valleys", s.channels.peaks_and_valleys as f32);
        dict.set("temperature", s.channels.temperature as f32);
        dict.set("humidity", s.channels.humidity as f32);
        dict.set("temperature_c", s.temperature_c);
        dict
    }

    /// Deterministically sample a single capital-graded multi-noise terrain point `(wx, wz)`.
    #[func]
    pub fn sample_graded_point(
        &self,
        seed: i64,
        wx: f32,
        wz: f32,
        cell_size_m: f32,
        edits: Variant,
    ) -> VarDictionary {
        let cs = if cell_size_m.is_finite() && cell_size_m > 0.05 {
            f64::from(cell_size_m)
        } else {
            1.0
        };
        let u_seed = seed as u64;
        let wx64 = f64::from(wx);
        let wz64 = f64::from(wz);

        let s = evaluate_multi_noise_terrain(u_seed, wx64, wz64);
        let h_w = f64::from(evaluate_multi_noise_terrain(u_seed, wx64 - cs, wz64).height_m);
        let h_e = f64::from(evaluate_multi_noise_terrain(u_seed, wx64 + cs, wz64).height_m);
        let h_n = f64::from(evaluate_multi_noise_terrain(u_seed, wx64, wz64 - cs).height_m);
        let h_s = f64::from(evaluate_multi_noise_terrain(u_seed, wx64, wz64 + cs).height_m);
        let gx = (h_e - h_w) / (2.0 * cs);
        let gz = (h_s - h_n) / (2.0 * cs);
        let raw_slope = (gx * gx + gz * gz).sqrt();

        let parsed_edits = parse_edits_variant(&edits);

        let graded = self
            .grading
            .grade_point(wx64, wz64, f64::from(s.height_m), raw_slope, cs * 0.5);
        let quantized = self.grading.apply_edits_and_quantize(
            wx64,
            wz64,
            &graded,
            s.primary_biome,
            raw_slope,
            &parsed_edits,
        );

        let g_w = self.grading.grade_point(wx64 - cs, wz64, h_w, raw_slope, cs * 0.5);
        let g_e = self.grading.grade_point(wx64 + cs, wz64, h_e, raw_slope, cs * 0.5);
        let g_n = self.grading.grade_point(wx64, wz64 - cs, h_n, raw_slope, cs * 0.5);
        let g_s = self.grading.grade_point(wx64, wz64 + cs, h_s, raw_slope, cs * 0.5);
        let q_w = self
            .grading
            .apply_edits_and_quantize(wx64 - cs, wz64, &g_w, s.primary_biome, raw_slope, &parsed_edits);
        let q_e = self
            .grading
            .apply_edits_and_quantize(wx64 + cs, wz64, &g_e, s.primary_biome, raw_slope, &parsed_edits);
        let q_n = self
            .grading
            .apply_edits_and_quantize(wx64, wz64 - cs, &g_n, s.primary_biome, raw_slope, &parsed_edits);
        let q_s = self
            .grading
            .apply_edits_and_quantize(wx64, wz64 + cs, &g_s, s.primary_biome, raw_slope, &parsed_edits);
        let fgx = f64::from(q_e - q_w) / (2.0 * cs);
        let fgz = f64::from(q_s - q_n) / (2.0 * cs);
        let slope_deg = (fgx * fgx + fgz * fgz).sqrt().atan().to_degrees() as f32;

        let mut dict = VarDictionary::new();
        dict.set("ok", true);
        dict.set("height_m", quantized);
        dict.set("continuous_graded_height_m", graded.height_m);
        dict.set("raw_height_m", graded.raw_height_m);
        dict.set("water_surface_y_m", s.water_surface_y_m);
        dict.set("river_factor", s.river_factor);
        dict.set("slope_deg", slope_deg);
        dict.set("in_capital_bounds", graded.in_capital_bounds);
        dict.set("apron_blend", graded.apron_blend);
        dict.set("terrace_blend", graded.terrace_blend);
        dict.set("road_blend", graded.road_blend);
        dict.set("quay_blend", graded.quay_blend);
        dict.set("dominant_ground", ground_material_label(graded.dominant_ground));
        dict.set("biome_id", s.primary_biome.id_str());
        dict.set("biome_name_cn", s.primary_biome.name_cn());
        dict.set("biome_code", i32::from(s.primary_biome.code()));
        dict.set("secondary_biome_id", s.secondary_biome.id_str());
        dict.set("secondary_weight", s.secondary_weight);
        dict.set("continentalness", s.channels.continentalness as f32);
        dict.set("erosion", s.channels.erosion as f32);
        dict.set("peaks_and_valleys", s.channels.peaks_and_valleys as f32);
        dict.set("temperature", s.channels.temperature as f32);
        dict.set("humidity", s.channels.humidity as f32);
        dict.set("temperature_c", s.temperature_c);
        dict
    }

    // -------------------------------------------------------------------------
    // Stepped 3D Micro-Voxel Chunk Mesher (with 3D Overhangs & LOD Skirts)
    // -------------------------------------------------------------------------

    /// Backwards-compatible stepped micro-voxel 3D chunk mesher.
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
        let empty_u8 = PackedByteArray::new();
        let empty_f32 = PackedFloat32Array::new();
        self.build_stepped_chunk_mesh_v2(
            padded_heights,
            padded_biomes,
            empty_u8,
            empty_f32.clone(),
            empty_f32.clone(),
            empty_f32.clone(),
            empty_f32.clone(),
            empty_f32,
            cells,
            cell_size_m,
            origin_x,
            origin_z,
            seed,
            1.25,
        )
    }

    /// Upgraded stepped 3D chunk mesher featuring smooth 8-biome vertex color blending,
    /// `terrain_blend` ashlar/cobble/quay capital apron feathering, true 3D stratified cliff
    /// overhangs (cantilevered caprock lip + shadowed underside soffit + recessed strata face),
    /// and watertight perimeter LOD transition skirts.
    #[allow(clippy::too_many_arguments)]
    #[func]
    pub fn build_stepped_chunk_mesh_v2(
        &self,
        padded_heights: PackedFloat32Array,
        padded_biomes: PackedByteArray,
        padded_secondary_biomes: PackedByteArray,
        padded_biome_blends: PackedFloat32Array,
        padded_urban_weights: PackedFloat32Array,
        padded_road_weights: PackedFloat32Array,
        padded_quay_weights: PackedFloat32Array,
        padded_erosion: PackedFloat32Array,
        cells: i32,
        cell_size_m: f32,
        origin_x: f32,
        origin_z: f32,
        seed: i64,
        skirt_drop_m: f32,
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

        let sec_slice = padded_secondary_biomes.as_slice();
        let blend_slice = padded_biome_blends.as_slice();
        let urban_slice = padded_urban_weights.as_slice();
        let road_slice = padded_road_weights.as_slice();
        let quay_slice = padded_quay_weights.as_slice();
        let eros_slice = padded_erosion.as_slice();
        let has_sec = sec_slice.len() == expected_len && blend_slice.len() == expected_len;
        let has_urban = urban_slice.len() == expected_len;
        let has_road = road_slice.len() == expected_len;
        let has_quay = quay_slice.len() == expected_len;
        let has_eros = eros_slice.len() == expected_len;

        let cs = if cell_size_m.is_finite() && cell_size_m > 0.05 {
            cell_size_m
        } else {
            2.0
        };
        let safe_skirt = if skirt_drop_m.is_finite() && skirt_drop_m > 0.0 {
            skirt_drop_m.min(8.0)
        } else {
            0.0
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
        let mut overhang_count: i32 = 0;

        for lz in 0..safe_cells {
            let pz = lz + 1;
            let z0 = (lz as f32) * cs;
            let z1 = z0 + cs;
            let wz_mid = f64::from(origin_z + z0 + cs * 0.5);
            let wz_cell = ((origin_z + z0) / cs).floor() as i32;

            for lx in 0..safe_cells {
                let px = lx + 1;
                let idx = pz * stride + px;
                let y_top = h_slice[idx];
                let biome = MultiBiomeId::from_code(b_slice[idx]);
                let sec_biome = if has_sec {
                    MultiBiomeId::from_code(sec_slice[idx])
                } else {
                    biome
                };
                let sec_w = if has_sec {
                    blend_slice[idx].clamp(0.0, 0.5)
                } else {
                    0.0
                };
                let urban_w = if has_urban { urban_slice[idx].clamp(0.0, 1.0) } else { 0.0 };
                let road_w = if has_road { road_slice[idx].clamp(0.0, 1.0) } else { 0.0 };
                let quay_w = if has_quay { quay_slice[idx].clamp(0.0, 1.0) } else { 0.0 };
                let erosion = if has_eros { f64::from(eros_slice[idx]) } else { 0.0 };

                let x0 = (lx as f32) * cs;
                let x1 = x0 + cs;
                let wx_mid = f64::from(origin_x + x0 + cs * 0.5);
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
                let jitter = hash_2d_u32(s_lo, s_hi, wx_cell, wz_cell, 71) as f32;

                let base_a = sample_top_color(biome, y_top, max_step, jitter);
                let blended_biome_col = if sec_w > 0.02 && sec_biome != biome {
                    let base_b = sample_top_color(sec_biome, y_top, max_step, jitter);
                    lerp_color(base_a, base_b, sec_w)
                } else {
                    base_a
                };
                let top_base = apply_urban_surface_tint(
                    blended_biome_col,
                    urban_w,
                    road_w,
                    quay_w,
                    jitter,
                );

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

                // Visual-only perimeter skirt extension seals 1.0m <-> 2.0m <-> 4.0m LOD borders
                let west_border = lx == 0;
                let east_border = lx + 1 == safe_cells;
                let north_border = lz == 0;
                let south_border = lz + 1 == safe_cells;

                let h_w_vis = if west_border && safe_skirt > 0.0 {
                    h_w.min(y_top - safe_skirt)
                } else {
                    h_w
                };
                let h_e_vis = if east_border && safe_skirt > 0.0 {
                    h_e.min(y_top - safe_skirt)
                } else {
                    h_e
                };
                let h_n_vis = if north_border && safe_skirt > 0.0 {
                    h_n.min(y_top - safe_skirt)
                } else {
                    h_n
                };
                let h_s_vis = if south_border && safe_skirt > 0.0 {
                    h_s.min(y_top - safe_skirt)
                } else {
                    h_s
                };

                // -X (West)
                if y_top > h_w_vis + 0.03 {
                    let oh = emit_stratified_riser_v2(
                        &mut positions,
                        &mut normals,
                        &mut colors,
                        &mut indices,
                        &mut collider_faces,
                        Vector3::new(x0, 0.0, z0),
                        Vector3::new(x0, 0.0, z1),
                        y_top,
                        h_w_vis,
                        h_w,
                        Vector3::new(-1.0, 0.0, 0.0),
                        biome,
                        top_base,
                        urban_w,
                        jitter,
                        u_seed,
                        wx_mid,
                        wz_mid,
                        erosion,
                        cs,
                        !west_border,
                    );
                    overhang_count += oh;
                    if h_w_vis < min_y {
                        min_y = h_w_vis;
                    }
                }
                // +X (East)
                if y_top > h_e_vis + 0.03 {
                    let oh = emit_stratified_riser_v2(
                        &mut positions,
                        &mut normals,
                        &mut colors,
                        &mut indices,
                        &mut collider_faces,
                        Vector3::new(x1, 0.0, z1),
                        Vector3::new(x1, 0.0, z0),
                        y_top,
                        h_e_vis,
                        h_e,
                        Vector3::new(1.0, 0.0, 0.0),
                        biome,
                        top_base,
                        urban_w,
                        jitter,
                        u_seed,
                        wx_mid,
                        wz_mid,
                        erosion,
                        cs,
                        !east_border,
                    );
                    overhang_count += oh;
                    if h_e_vis < min_y {
                        min_y = h_e_vis;
                    }
                }
                // -Z (North)
                if y_top > h_n_vis + 0.03 {
                    let oh = emit_stratified_riser_v2(
                        &mut positions,
                        &mut normals,
                        &mut colors,
                        &mut indices,
                        &mut collider_faces,
                        Vector3::new(x1, 0.0, z0),
                        Vector3::new(x0, 0.0, z0),
                        y_top,
                        h_n_vis,
                        h_n,
                        Vector3::new(0.0, 0.0, -1.0),
                        biome,
                        top_base,
                        urban_w,
                        jitter,
                        u_seed,
                        wx_mid,
                        wz_mid,
                        erosion,
                        cs,
                        !north_border,
                    );
                    overhang_count += oh;
                    if h_n_vis < min_y {
                        min_y = h_n_vis;
                    }
                }
                // +Z (South)
                if y_top > h_s_vis + 0.03 {
                    let oh = emit_stratified_riser_v2(
                        &mut positions,
                        &mut normals,
                        &mut colors,
                        &mut indices,
                        &mut collider_faces,
                        Vector3::new(x0, 0.0, z1),
                        Vector3::new(x1, 0.0, z1),
                        y_top,
                        h_s_vis,
                        h_s,
                        Vector3::new(0.0, 0.0, 1.0),
                        biome,
                        top_base,
                        urban_w,
                        jitter,
                        u_seed,
                        wx_mid,
                        wz_mid,
                        erosion,
                        cs,
                        !south_border,
                    );
                    overhang_count += oh;
                    if h_s_vis < min_y {
                        min_y = h_s_vis;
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
        dict.set("overhang_count", overhang_count);
        dict
    }

    // -------------------------------------------------------------------------
    // WP-V02-A 4-Ring Continuous Far Horizon Mesh Builder (Rings 1..3 -> 4500m)
    // -------------------------------------------------------------------------

    /// Build one annular distance-LOD horizon terrain ring + continuous bay/sea horizon water
    /// sheet sampled from the EXACT same unified Rust multi-noise + capital grading heightfield.
    ///
    /// - Ring 1 (`256..640m`, `step_m = 4.0`)
    /// - Ring 2 (`640..1600m`, `step_m = 16.0`)
    /// - Ring 3 (`1600..4500m`, `step_m = 48.0`)
    ///
    /// Includes inner/outer downward vertical stitch skirts so adjacent rings connect with
    /// zero void gaps, and zero physics colliders (strictly visual horizon).
    #[allow(clippy::too_many_arguments)]
    #[func]
    pub fn build_horizon_ring_mesh(
        &self,
        seed: i64,
        anchor_x: f32,
        anchor_z: f32,
        inner_radius_m: f32,
        outer_radius_m: f32,
        step_m: f32,
        ring_index: i32,
        inner_overlap_m: f32,
    ) -> VarDictionary {
        let mut dict = VarDictionary::new();
        let step = f64::from(if step_m.is_finite() && step_m >= 1.0 {
            step_m
        } else {
            16.0
        });
        let outer_r = f64::from(outer_radius_m.max(step_m * 4.0));
        let inner_r = f64::from(inner_radius_m.max(0.0)).min(outer_r - step * 2.0);
        let overlap = f64::from(inner_overlap_m.max(0.0)).min(inner_r * 0.5);
        let hole_r = (inner_r - overlap).max(0.0);

        let half_n = ((outer_r / step).ceil() as i32).clamp(4, 240);
        let grid_w = (half_n * 2 + 1) as usize;
        let total_pts = grid_w * grid_w;
        let u_seed = seed as u64;
        let s_lo = (u_seed & 0xFFFF_FFFF) as u32;
        let s_hi = ((u_seed >> 32) & 0xFFFF_FFFF) as u32;

        // Snap anchor to integer multiple of step so world-space samples stay rock-steady
        let ax = (f64::from(anchor_x) / step).round() * step;
        let az = (f64::from(anchor_z) / step).round() * step;

        let hole_cells = if hole_r > 0.0 {
            ((hole_r / step).floor() as i32).max(0)
        } else {
            -1
        };

        // Determine which grid cells are active (outside inner cutout square, with 1-ring halo for normals)
        let mut heights = vec![0.0_f32; total_pts];
        let mut biomes = vec![0_u8; total_pts];
        let mut sec_biomes = vec![0_u8; total_pts];
        let mut sec_weights = vec![0.0_f32; total_pts];
        let mut urban_w_arr = vec![0.0_f32; total_pts];
        let mut road_w_arr = vec![0.0_f32; total_pts];
        let mut quay_w_arr = vec![0.0_f32; total_pts];
        let mut sampled = vec![false; total_pts];

        let mut min_y = f32::INFINITY;
        let mut max_y = f32::NEG_INFINITY;

        for gz in 0..grid_w {
            let iz = gz as i32 - half_n;
            let local_z = (iz as f64) * step;
            let wz = az + local_z;
            let abs_iz = iz.abs();

            for gx in 0..grid_w {
                let ix = gx as i32 - half_n;
                let abs_ix = ix.abs();
                // Skip strictly interior cutout points (leave 2-cell border for normals & skirts)
                if hole_cells >= 3 && abs_ix < hole_cells - 2 && abs_iz < hole_cells - 2 {
                    continue;
                }
                let local_x = (ix as f64) * step;
                let wx = ax + local_x;
                let idx = gz * grid_w + gx;

                let s = evaluate_multi_noise_terrain(u_seed, wx, wz);
                let g = self
                    .grading
                    .grade_point(wx, wz, f64::from(s.height_m), 0.12, step * 0.5);
                let mut h = g.height_m;

                // Subtle tuck inside the overlap band so Ring k slides cleanly beneath Ring k-1
                let cheb_d = local_x.abs().max(local_z.abs());
                if overlap > 0.5 && cheb_d < inner_r {
                    let t = ((cheb_d - hole_r) / overlap).clamp(0.0, 1.0);
                    let tuck = (1.0 - t) * (0.35 + f64::from(ring_index.max(1) - 1) * 0.25);
                    h -= tuck as f32;
                }

                heights[idx] = h;
                biomes[idx] = s.primary_biome.code();
                sec_biomes[idx] = s.secondary_biome.code();
                sec_weights[idx] = s.secondary_weight;
                urban_w_arr[idx] = g.terrace_blend;
                road_w_arr[idx] = g.road_blend;
                quay_w_arr[idx] = g.quay_blend;
                sampled[idx] = true;

                if h < min_y {
                    min_y = h;
                }
                if h > max_y {
                    max_y = h;
                }
            }
        }

        // Build compact vertex map for sampled points that belong to emitted quads
        let mut vert_remap = vec![-1_i32; total_pts];
        let mut positions: Vec<Vector3> = Vec::with_capacity(total_pts / 2);
        let mut normals: Vec<Vector3> = Vec::with_capacity(total_pts / 2);
        let mut colors: Vec<Color> = Vec::with_capacity(total_pts / 2);
        let mut indices: Vec<i32> = Vec::with_capacity(total_pts * 3);

        // Separate ocean/bay continuous horizon water surface mesh (y = -0.06m)
        let mut water_remap = vec![-1_i32; total_pts];
        let mut water_positions: Vec<Vector3> = Vec::with_capacity(total_pts / 4);
        let mut water_normals: Vec<Vector3> = Vec::with_capacity(total_pts / 4);
        let mut water_colors: Vec<Color> = Vec::with_capacity(total_pts / 4);
        let mut water_indices: Vec<i32> = Vec::with_capacity(total_pts);

        let horizon_haze_col = Color::from_rgba(0.68, 0.77, 0.87, 1.0);

        let ensure_terrain_vert = |gx: usize,
                                   gz: usize,
                                   vert_remap: &mut [i32],
                                   positions: &mut Vec<Vector3>,
                                   normals: &mut Vec<Vector3>,
                                   colors: &mut Vec<Color>|
         -> i32 {
            let idx = gz * grid_w + gx;
            if vert_remap[idx] >= 0 {
                return vert_remap[idx];
            }
            let ix = gx as i32 - half_n;
            let iz = gz as i32 - half_n;
            let lx = (ix as f64) * step;
            let lz = (iz as f64) * step;
            let y = heights[idx];

            let h_l = if gx > 0 && sampled[idx - 1] {
                heights[idx - 1]
            } else {
                y
            };
            let h_r = if gx + 1 < grid_w && sampled[idx + 1] {
                heights[idx + 1]
            } else {
                y
            };
            let h_u = if gz > 0 && sampled[idx - grid_w] {
                heights[idx - grid_w]
            } else {
                y
            };
            let h_d = if gz + 1 < grid_w && sampled[idx + grid_w] {
                heights[idx + grid_w]
            } else {
                y
            };

            let dx_slope = (h_r - h_l) / (2.0 * step as f32);
            let dz_slope = (h_d - h_u) / (2.0 * step as f32);
            let n = Vector3::new(-dx_slope, 1.0, -dz_slope).normalized();
            let max_step = (y - h_l)
                .abs()
                .max((y - h_r).abs())
                .max((y - h_u).abs())
                .max((y - h_d).abs())
                / (step as f32 * 0.5).max(1.0);

            let jitter = hash_2d_u32(
                s_lo,
                s_hi,
                ((ax + lx) / step).round() as i32,
                ((az + lz) / step).round() as i32,
                71,
            ) as f32;
            let b_pri = MultiBiomeId::from_code(biomes[idx]);
            let b_sec = MultiBiomeId::from_code(sec_biomes[idx]);
            let sw = sec_weights[idx];
            let mut col = sample_top_color(b_pri, y, max_step * 2.2, jitter);
            if sw > 0.02 && b_sec != b_pri {
                let col_b = sample_top_color(b_sec, y, max_step * 2.2, jitter);
                col = lerp_color(col, col_b, sw);
            }
            col = apply_urban_surface_tint(
                col,
                urban_w_arr[idx],
                road_w_arr[idx],
                quay_w_arr[idx],
                jitter,
            );

            // Subtle rock exposure on steep horizon mountain flanks
            let slope_mag = (dx_slope * dx_slope + dz_slope * dz_slope).sqrt();
            if slope_mag > 0.45 && y < 165.0 && y > 3.0 {
                let rock_col = sample_rock_strata_color(b_pri, y, jitter);
                let rock_t = ((slope_mag - 0.45) / 0.55).clamp(0.0, 0.85);
                col = lerp_color(col, rock_col, rock_t);
            }

            // Gentle aerial perspective atmospheric blend at far distances (1000m..4500m)
            let dist_m = (lx * lx + lz * lz).sqrt() as f32;
            if dist_m > 950.0 {
                let haze_t = ((dist_m - 950.0) / 3800.0).clamp(0.0, 1.0);
                let haze_smooth = haze_t * haze_t * (3.0 - 2.0 * haze_t) * 0.52;
                col = lerp_color(col, horizon_haze_col, haze_smooth);
            }

            let vid = positions.len() as i32;
            positions.push(Vector3::new(lx as f32, y, lz as f32));
            normals.push(n);
            colors.push(col);
            vert_remap[idx] = vid;
            vid
        };

        let ensure_water_vert = |gx: usize,
                                 gz: usize,
                                 water_remap: &mut [i32],
                                 water_positions: &mut Vec<Vector3>,
                                 water_normals: &mut Vec<Vector3>,
                                 water_colors: &mut Vec<Color>|
         -> i32 {
            let idx = gz * grid_w + gx;
            if water_remap[idx] >= 0 {
                return water_remap[idx];
            }
            let ix = gx as i32 - half_n;
            let iz = gz as i32 - half_n;
            let lx = (ix as f64) * step;
            let lz = (iz as f64) * step;
            let depth = (-heights[idx]).clamp(0.0, 24.0);
            let depth_t = (depth / 18.0).clamp(0.0, 1.0);
            let shallow = Color::from_rgba(0.14, 0.44, 0.54, 1.0);
            let deep = Color::from_rgba(0.07, 0.22, 0.36, 1.0);
            let mut wcol = lerp_color(shallow, deep, depth_t);
            let dist_m = (lx * lx + lz * lz).sqrt() as f32;
            if dist_m > 900.0 {
                let haze_t = ((dist_m - 900.0) / 3600.0).clamp(0.0, 1.0);
                wcol = lerp_color(wcol, Color::from_rgba(0.56, 0.69, 0.81, 1.0), haze_t * 0.58);
            }

            let vid = water_positions.len() as i32;
            water_positions.push(Vector3::new(lx as f32, -0.06, lz as f32));
            water_normals.push(Vector3::UP);
            water_colors.push(wcol);
            water_remap[idx] = vid;
            vid
        };

        let quad_w = grid_w - 1;
        let mut active_quads = vec![false; quad_w * quad_w];

        for qz in 0..quad_w {
            let cz_m = ((qz as i32 - half_n) as f64 + 0.5) * step;
            for qx in 0..quad_w {
                let cx_m = ((qx as i32 - half_n) as f64 + 0.5) * step;
                let cheb = cx_m.abs().max(cz_m.abs());
                if hole_r > 0.0 && cheb < hole_r {
                    continue;
                }
                let i00 = qz * grid_w + qx;
                let i10 = i00 + 1;
                let i01 = i00 + grid_w;
                let i11 = i01 + 1;
                if !sampled[i00] || !sampled[i10] || !sampled[i01] || !sampled[i11] {
                    continue;
                }

                active_quads[qz * quad_w + qx] = true;

                let v00 = ensure_terrain_vert(qx, qz, &mut vert_remap, &mut positions, &mut normals, &mut colors);
                let v10 = ensure_terrain_vert(qx + 1, qz, &mut vert_remap, &mut positions, &mut normals, &mut colors);
                let v11 = ensure_terrain_vert(qx + 1, qz + 1, &mut vert_remap, &mut positions, &mut normals, &mut colors);
                let v01 = ensure_terrain_vert(qx, qz + 1, &mut vert_remap, &mut positions, &mut normals, &mut colors);

                // Consistent CCW winding facing +Y
                indices.push(v00);
                indices.push(v10);
                indices.push(v11);
                indices.push(v00);
                indices.push(v11);
                indices.push(v01);

                // Emit continuous bay/sea horizon water sheet wherever seabed/coast dips below sea level
                let min_qh = heights[i00]
                    .min(heights[i10])
                    .min(heights[i01])
                    .min(heights[i11]);
                if min_qh < 1.2 {
                    let w00 = ensure_water_vert(qx, qz, &mut water_remap, &mut water_positions, &mut water_normals, &mut water_colors);
                    let w10 = ensure_water_vert(qx + 1, qz, &mut water_remap, &mut water_positions, &mut water_normals, &mut water_colors);
                    let w11 = ensure_water_vert(qx + 1, qz + 1, &mut water_remap, &mut water_positions, &mut water_normals, &mut water_colors);
                    let w01 = ensure_water_vert(qx, qz + 1, &mut water_remap, &mut water_positions, &mut water_normals, &mut water_colors);
                    water_indices.push(w00);
                    water_indices.push(w10);
                    water_indices.push(w11);
                    water_indices.push(w00);
                    water_indices.push(w11);
                    water_indices.push(w01);
                }
            }
        }

        // Emit downward stitch skirts along every exposed inner hole edge & outer rim edge
        let skirt_drop = match ring_index {
            1 => 18.0_f32,
            2 => 36.0_f32,
            _ => 72.0_f32,
        };
        let push_skirt_edge = |va_idx: i32,
                               vb_idx: i32,
                               n_dir: Vector3,
                               positions: &mut Vec<Vector3>,
                               normals: &mut Vec<Vector3>,
                               colors: &mut Vec<Color>,
                               indices: &mut Vec<i32>| {
            if va_idx < 0 || vb_idx < 0 {
                return;
            }
            let pa = positions[va_idx as usize];
            let pb = positions[vb_idx as usize];
            let ca = scale_color(colors[va_idx as usize], 0.86);
            let cb = scale_color(colors[vb_idx as usize], 0.86);
            let ca_bot = scale_color(ca, 0.78);
            let cb_bot = scale_color(cb, 0.78);
            push_quad_vc(
                positions,
                normals,
                colors,
                indices,
                pa,
                pb,
                Vector3::new(pb.x, pb.y - skirt_drop, pb.z),
                Vector3::new(pa.x, pa.y - skirt_drop, pa.z),
                n_dir,
                ca,
                cb,
                cb_bot,
                ca_bot,
            );
        };

        for qz in 0..quad_w {
            for qx in 0..quad_w {
                if !active_quads[qz * quad_w + qx] {
                    continue;
                }
                let v00 = vert_remap[qz * grid_w + qx];
                let v10 = vert_remap[qz * grid_w + qx + 1];
                let v01 = vert_remap[(qz + 1) * grid_w + qx];
                let v11 = vert_remap[(qz + 1) * grid_w + qx + 1];

                // North edge (-Z)
                if qz == 0 || !active_quads[(qz - 1) * quad_w + qx] {
                    push_skirt_edge(v10, v00, Vector3::new(0.0, 0.0, -1.0), &mut positions, &mut normals, &mut colors, &mut indices);
                }
                // South edge (+Z)
                if qz + 1 == quad_w || !active_quads[(qz + 1) * quad_w + qx] {
                    push_skirt_edge(v01, v11, Vector3::new(0.0, 0.0, 1.0), &mut positions, &mut normals, &mut colors, &mut indices);
                }
                // West edge (-X)
                if qx == 0 || !active_quads[qz * quad_w + (qx - 1)] {
                    push_skirt_edge(v00, v01, Vector3::new(-1.0, 0.0, 0.0), &mut positions, &mut normals, &mut colors, &mut indices);
                }
                // East edge (+X)
                if qx + 1 == quad_w || !active_quads[qz * quad_w + (qx + 1)] {
                    push_skirt_edge(v11, v10, Vector3::new(1.0, 0.0, 0.0), &mut positions, &mut normals, &mut colors, &mut indices);
                }
            }
        }

        let vertex_count = positions.len() as i32;
        let triangle_count = (indices.len() / 3) as i32;
        let water_triangle_count = (water_indices.len() / 3) as i32;

        dict.set("ok", true);
        dict.set("ring_index", ring_index);
        dict.set("snapped_anchor_x", ax as f32);
        dict.set("snapped_anchor_z", az as f32);
        dict.set("inner_radius_m", inner_r as f32);
        dict.set("outer_radius_m", (f64::from(half_n) * step) as f32);
        dict.set("step_m", step as f32);
        dict.set("positions", &PackedVector3Array::from(positions.as_slice()));
        dict.set("normals", &PackedVector3Array::from(normals.as_slice()));
        dict.set("colors", &PackedColorArray::from(colors.as_slice()));
        dict.set("indices", &PackedInt32Array::from(indices.as_slice()));
        dict.set(
            "water_positions",
            &PackedVector3Array::from(water_positions.as_slice()),
        );
        dict.set(
            "water_normals",
            &PackedVector3Array::from(water_normals.as_slice()),
        );
        dict.set(
            "water_colors",
            &PackedColorArray::from(water_colors.as_slice()),
        );
        dict.set(
            "water_indices",
            &PackedInt32Array::from(water_indices.as_slice()),
        );
        dict.set("min_y", if min_y.is_finite() { min_y } else { 0.0_f32 });
        dict.set("max_y", if max_y.is_finite() { max_y } else { 0.0_f32 });
        dict.set("vertex_count", vertex_count);
        dict.set("triangle_count", triangle_count);
        dict.set("water_triangle_count", water_triangle_count);
        dict
    }

    // -------------------------------------------------------------------------
    // v0.5.0 3D Relief Terrain, Hillside City & Adaptive Horizon Bindings (WP-050-M)
    // -------------------------------------------------------------------------

    /// Configure the unified v0.5.0 Rust relief pipeline (`Orography -> Watershed -> Streets ->
    /// Parcels -> Plinths & Retaining -> DensityContext`) and start pure-Rust background tile
    /// worker thread(s) touching ZERO Godot objects.
    #[func]
    pub fn configure_relief_v5(
        &mut self,
        seed: i64,
        plan_json: GString,
        options: VarDictionary,
    ) -> VarDictionary {
        let t0 = Instant::now();
        let mut out = VarDictionary::new();
        let raw_json = plan_json.to_string();

        let plan = match parse_relief_site_plan_json(&raw_json) {
            Ok(p) => p,
            Err(err) => {
                out.set("ok", false);
                out.set("error", &GString::from(err.to_string().as_str()));
                return out;
            }
        };

        let pipeline = match ReliefWorldPipeline::new(seed as u64, plan) {
            Ok(p) => Arc::new(p),
            Err(err) => {
                out.set("ok", false);
                out.set("error", &GString::from(err.to_string().as_str()));
                return out;
            }
        };

        let worker_threads = dict_i64(&options, "worker_threads")
            .map(|n| n.clamp(1, 4) as usize)
            .unwrap_or(2);

        // Drop previous runtime cleanly (joins old worker threads) before installing the new one.
        self.relief_v5 = None;
        let pool = ReliefWorkerPool::new(worker_threads);
        let rev = pipeline.revision();
        let summary = pipeline.city_solution_summary();
        let region_id = pipeline.plan().region_id.clone();

        self.relief_v5 = Some(ReliefV5Runtime {
            pipeline,
            pool,
            dropped_stale_count: 0,
        });

        let configure_ms = t0.elapsed().as_secs_f64() * 1000.0;
        out.set("ok", true);
        out.set("error", "");
        out.set("seed", seed);
        out.set("region_id", &GString::from(region_id.as_str()));
        out.set("worker_threads", worker_threads as i32);
        out.set("configure_ms", configure_ms);
        out.set("revision", &revision_to_dict(rev, 0));
        out.set("summary", &city_summary_to_dict(&summary));
        out
    }

    /// Return `true` iff the v0.5.0 relief pipeline has been configured.
    #[func]
    pub fn is_relief_v5_configured(&self) -> bool {
        self.relief_v5.is_some()
    }

    /// Return the live authoritative v0.5.0 [`TerrainRevision`] envelope and queue stats.
    #[func]
    pub fn get_relief_revision_v5(&self) -> VarDictionary {
        let Some(ref rt) = self.relief_v5 else {
            let mut d = VarDictionary::new();
            d.set("configured", false);
            return d;
        };
        let mut d = revision_to_dict(rt.pipeline.revision(), rt.dropped_stale_count);
        d.set("configured", true);
        d.set("edit_count", rt.pipeline.edit_count() as i64);
        d
    }

    /// Enqueue asynchronous background Rust multi-span tile builds tagged with the current
    /// authoritative [`TerrainRevision`].
    ///
    /// Each element of `tile_requests` is a Dictionary:
    /// `{ tile_x: int, tile_z: int, lod: int, neighbor_lods?: [w, e, n, s] | {west, east, north, south} }`.
    #[func]
    pub fn request_relief_tiles(&mut self, tile_requests: VarArray) -> i32 {
        let Some(ref rt) = self.relief_v5 else {
            return 0;
        };
        let rev = rt.pipeline.revision();
        let mut enqueued: i32 = 0;

        for item in tile_requests.iter_shared() {
            let Ok(req_dict) = item.try_to::<VarDictionary>() else {
                continue;
            };
            let (Some(tile_x), Some(tile_z)) =
                (dict_i64(&req_dict, "tile_x"), dict_i64(&req_dict, "tile_z"))
            else {
                continue;
            };
            let lod = dict_i64(&req_dict, "lod").unwrap_or(1).clamp(0, 3) as u8;
            let neighbor_lods = parse_neighbor_lods_dict(&req_dict, lod);
            let job = ReliefWorkerJob {
                pipeline: Arc::clone(&rt.pipeline),
                request: TileBuildRequest {
                    tile_x: tile_x as i32,
                    tile_z: tile_z as i32,
                    lod,
                    neighbor_lods,
                },
                submitted_revision: rev,
            };
            if rt.pool.enqueue(job) {
                enqueued += 1;
            }
        }
        enqueued
    }

    /// Drain up to `max_results` finished tile builds from background Rust worker thread(s),
    /// strictly rejecting any stale-revision packets and converting `MeshPacket` -> Godot
    /// `Packed*Array` buffers strictly on the main thread.
    #[func]
    pub fn poll_relief_tiles(&mut self, max_results: i32) -> VarArray {
        let mut out = VarArray::new();
        let Some(ref mut rt) = self.relief_v5 else {
            return out;
        };
        let limit = if max_results <= 0 {
            64_usize
        } else {
            (max_results as usize).min(256)
        };
        let current_rev = rt.pipeline.revision();

        while out.len() < limit {
            match rt.pool.rx.try_recv() {
                Ok(res) => {
                    if res.submitted_revision != current_rev
                        || res.output.packet.revision != current_rev
                    {
                        rt.dropped_stale_count = rt.dropped_stale_count.saturating_add(1);
                        continue;
                    }
                    let pkt_dict = mesh_packet_to_dict(
                        &res.output.packet,
                        res.output.tile_x,
                        res.output.tile_z,
                        res.output.build_ms,
                    );
                    out.push(&pkt_dict.to_variant());
                }
                Err(_) => break,
            }
        }
        out
    }

    /// Synchronously build a single deterministic v0.5.0 chunk `MeshPacket` Dictionary for
    /// spawn frames or deterministic tests.
    #[func]
    pub fn build_relief_tile_sync(&self, tile_x: i32, tile_z: i32, lod: i32) -> VarDictionary {
        let Some(ref rt) = self.relief_v5 else {
            let mut err = VarDictionary::new();
            err.set("ok", false);
            err.set("error", "relief_v5_not_configured");
            return err;
        };
        let clamped_lod = lod.clamp(0, 3) as u8;
        let output = rt.pipeline.build_tile_packet_with_timing(
            tile_x,
            tile_z,
            clamped_lod,
            NeighborLods::same(clamped_lod),
        );
        mesh_packet_to_dict(&output.packet, output.tile_x, output.tile_z, output.build_ms)
    }

    /// Query authoritative multi-span walkable support directly beneath `(x, y, z)` within
    /// `max_drop_m` requiring at least `clearance_m` of headroom (never snaps upward across
    /// arch roofs or bridge decks).
    #[func]
    pub fn sample_support_v5(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        clearance_m: f64,
    ) -> VarDictionary {
        let mut dict = VarDictionary::new();
        let Some(ref rt) = self.relief_v5 else {
            dict.set("ok", false);
            dict.set("found", false);
            dict.set("error", "relief_v5_not_configured");
            return dict;
        };
        let rev = rt.pipeline.revision();
        dict.set("ok", true);
        dict.set("revision", &revision_to_dict(rev, rt.dropped_stale_count));

        if let Some(hit) = rt.pipeline.sample_support(x, y, z, max_drop_m, clearance_m) {
            dict.set("found", true);
            dict.set("y_m", hit.y_m());
            dict.set("y_q", hit.y_q.0);
            dict.set("span_index", i32::from(hit.span_index));
            dict.set("material_id", i32::from(hit.material.0));
            dict.set("owner_id", i64::from(hit.owner_id));
            dict.set("flags", i64::from(hit.flags));
            let clear_m = if hit.clearance_above_q.0 == i64::MAX {
                1_000_000.0_f64
            } else {
                hit.clearance_above_q.to_meters()
            };
            dict.set("clearance_above_m", clear_m);
            dict.set("clearance_above_q", hit.clearance_above_q.0);
            dict.set(
                "normal",
                Vector3::new(
                    hit.normal_approx[0],
                    hit.normal_approx[1],
                    hit.normal_approx[2],
                ),
            );
            dict.set("is_protected", hit.is_protected());
        } else {
            dict.set("found", false);
            dict.set("y_m", 0.0_f64);
            dict.set("y_q", 0_i64);
            dict.set("span_index", -1_i32);
            dict.set("material_id", 0_i32);
            dict.set("owner_id", 0_i64);
            dict.set("flags", 0_i64);
            dict.set("clearance_above_m", 0.0_f64);
            dict.set("clearance_above_q", 0_i64);
            dict.set("normal", Vector3::UP);
            dict.set("is_protected", false);
        }
        dict
    }

    /// Export the complete solved hillside city solution (`parcels`, `streets`, stairs, `plinths`,
    /// `plinth_geometries`, `arches`, `sea_caves`, `retaining_runs`, `retaining_details`,
    /// `legacyTerraceCuts`, `protectedVolumes`, `summary`, `revision`, `digest`, `solution_json`)
    /// for `WP-050-N` and `WP-050-R`.
    #[func]
    pub fn get_relief_city_solution_v5(&self) -> VarDictionary {
        let Some(ref rt) = self.relief_v5 else {
            let mut err = VarDictionary::new();
            err.set("ok", false);
            err.set("error", "relief_v5_not_configured");
            return err;
        };

        let json_str = rt.pipeline.city_solution_json();
        let mut dict = match serde_json::from_str::<Value>(json_str) {
            Ok(Value::Object(map)) => json_object_to_dict(&map),
            _ => VarDictionary::new(),
        };

        let city = rt.pipeline.city_solution();
        let live_rev = rt.pipeline.revision();

        // Provide both snake_case (from serde) and camelCase aliases matching SitePlan schema.
        if let Some(cuts) = dict.get("legacy_terrace_cuts") {
            dict.set("legacyTerraceCuts", &cuts);
        }
        if let Some(vols) = dict.get("protected_volumes") {
            dict.set("protectedVolumes", &vols);
        }
        if let Some(corrs) = dict.get("view_corridors") {
            dict.set("viewCorridors", &corrs);
        }
        if let Some(habs) = dict.get("habitat_zones") {
            dict.set("habitatZones", &habs);
        }
        if let Some(binds) = dict.get("building_bindings") {
            dict.set("buildingBindings", &binds);
        }

        dict.set("ok", true);
        dict.set("digest", &GString::from(city.digest_hex.as_str()));
        dict.set("revision", &revision_to_dict(live_rev, rt.dropped_stale_count));
        dict.set(
            "summary",
            &city_summary_to_dict(&rt.pipeline.city_solution_summary()),
        );
        dict.set("solution_json", &GString::from(json_str));
        dict
    }

    /// Build an adaptive screen-error quadtree v0.5.0 Horizon ring mesh (`ring_idx` in `1..=3`)
    /// strictly from `OrographyField` with ZERO vertex fog color baking and Ring 1 city trimming.
    #[func]
    pub fn build_relief_horizon(
        &self,
        ring_idx: i32,
        camera_pos: Vector3,
        options: VarDictionary,
    ) -> VarDictionary {
        let Some(ref rt) = self.relief_v5 else {
            let mut err = VarDictionary::new();
            err.set("ok", false);
            err.set("error", "relief_v5_not_configured");
            return err;
        };

        let t0 = Instant::now();
        let clamped_ring = ring_idx.clamp(1, 3) as u8;
        let opts = parse_horizon_options(&options);
        let packet = rt.pipeline.build_horizon_ring_with_options(
            clamped_ring,
            [
                f64::from(camera_pos.x),
                f64::from(camera_pos.y),
                f64::from(camera_pos.z),
            ],
            &opts,
        );
        let build_ms = t0.elapsed().as_secs_f64() * 1000.0;

        let mut min_y = f32::INFINITY;
        let mut max_y = f32::NEG_INFINITY;
        for p in &packet.positions {
            if p[1] < min_y {
                min_y = p[1];
            }
            if p[1] > max_y {
                max_y = p[1];
            }
        }

        let mut dict = mesh_packet_to_dict(&packet, 0, 0, build_ms);
        dict.set("ring_index", i32::from(clamped_ring));
        dict.set("anchor_x", 0.0_f32);
        dict.set("anchor_z", 0.0_f32);
        dict.set("ring_center_x", packet.tile_coords[0] as f32);
        dict.set("ring_center_z", packet.tile_coords[1] as f32);
        dict.set("world_space", true);
        dict.set("vertex_fog_baked", false);
        dict.set("physics_activated", false);
        dict.set("min_y", if min_y.is_finite() { min_y } else { 0.0_f32 });
        dict.set("max_y", if max_y.is_finite() { max_y } else { 0.0_f32 });
        dict
    }

    /// Validate and apply a volumetric v0.5.0 terrain edit (`carve` / `fill` / `paint`),
    /// refusing any intrusion into locked `ProtectedVolume`s, bumping `terrain_edit_revision`,
    /// invalidating affected cached tiles, and invalidating any stale in-flight async tile builds.
    #[func]
    pub fn apply_relief_edit_v5(&mut self, edit_dict: VarDictionary) -> VarDictionary {
        let mut out = VarDictionary::new();
        let Some(ref rt) = self.relief_v5 else {
            out.set("ok", false);
            out.set("rejected", true);
            out.set("error", "relief_v5_not_configured");
            return out;
        };

        let op = match parse_terrain_edit_dict(&edit_dict) {
            Ok(op) => op,
            Err(reason) => {
                out.set("ok", false);
                out.set("rejected", true);
                out.set("error", &GString::from(reason.as_str()));
                out.set(
                    "revision",
                    &revision_to_dict(rt.pipeline.revision(), rt.dropped_stale_count),
                );
                out.set("affected_tiles", &VarArray::new());
                return out;
            }
        };

        let affected = rt.pipeline.affected_tiles_for_edit(&op);
        match rt.pipeline.apply_edit(op) {
            Ok(new_rev) => {
                let mut tiles_arr = VarArray::new();
                for (tx, tz) in affected {
                    let mut td = VarDictionary::new();
                    td.set("tile_x", tx);
                    td.set("tile_z", tz);
                    tiles_arr.push(&td.to_variant());
                }
                out.set("ok", true);
                out.set("rejected", false);
                out.set("error", "");
                out.set("revision", &revision_to_dict(new_rev, rt.dropped_stale_count));
                out.set("affected_tiles", &tiles_arr);
            }
            Err(err) => {
                out.set("ok", false);
                out.set("rejected", true);
                out.set("error", &GString::from(err.to_string().as_str()));
                out.set(
                    "revision",
                    &revision_to_dict(rt.pipeline.revision(), rt.dropped_stale_count),
                );
                out.set("affected_tiles", &VarArray::new());
            }
        }
        out
    }
}

// =============================================================================
// v0.5.0 Pure-Rust Background Worker Pool & Main-Thread Godot Marshal Helpers
// =============================================================================

struct ReliefWorkerJob {
    pipeline: Arc<ReliefWorldPipeline>,
    request: TileBuildRequest,
    submitted_revision: TerrainRevision,
}

struct ReliefWorkerResult {
    output: TileBuildOutput,
    submitted_revision: TerrainRevision,
}

struct ReliefWorkerPool {
    tx: Option<mpsc::Sender<ReliefWorkerJob>>,
    rx: mpsc::Receiver<ReliefWorkerResult>,
    handles: Vec<JoinHandle<()>>,
}

impl ReliefWorkerPool {
    fn new(worker_count: usize) -> Self {
        let count = worker_count.clamp(1, 4);
        let (job_tx, job_rx) = mpsc::channel::<ReliefWorkerJob>();
        let (res_tx, res_rx) = mpsc::channel::<ReliefWorkerResult>();
        let shared_rx = Arc::new(Mutex::new(job_rx));
        let mut handles = Vec::with_capacity(count);

        for idx in 0..count {
            let rx_clone = Arc::clone(&shared_rx);
            let tx_clone = res_tx.clone();
            let builder = std::thread::Builder::new().name(format!("seed-relief-v5-{idx}"));
            if let Ok(handle) = builder.spawn(move || {
                // Pure Rust worker loop: touches ZERO Godot objects!
                loop {
                    let job = {
                        let Ok(guard) = rx_clone.lock() else {
                            break;
                        };
                        match guard.recv() {
                            Ok(j) => j,
                            Err(_) => break,
                        }
                    };
                    if job.pipeline.revision() != job.submitted_revision {
                        continue;
                    }
                    let output = job.pipeline.build_tile_packet_with_timing(
                        job.request.tile_x,
                        job.request.tile_z,
                        job.request.lod,
                        job.request.neighbor_lods,
                    );
                    if tx_clone
                        .send(ReliefWorkerResult {
                            output,
                            submitted_revision: job.submitted_revision,
                        })
                        .is_err()
                    {
                        break;
                    }
                }
            }) {
                handles.push(handle);
            }
        }

        Self {
            tx: Some(job_tx),
            rx: res_rx,
            handles,
        }
    }

    fn enqueue(&self, job: ReliefWorkerJob) -> bool {
        self.tx.as_ref().is_some_and(|tx| tx.send(job).is_ok())
    }
}

impl Drop for ReliefWorkerPool {
    fn drop(&mut self) {
        self.tx.take();
        for handle in self.handles.drain(..) {
            let _ = handle.join();
        }
    }
}

struct ReliefV5Runtime {
    pipeline: Arc<ReliefWorldPipeline>,
    pool: ReliefWorkerPool,
    dropped_stale_count: u64,
}

#[inline]
fn dict_i64(dict: &VarDictionary, key: &str) -> Option<i64> {
    let v = dict.get(key)?;
    if let Ok(i) = v.try_to::<i64>() {
        return Some(i);
    }
    if let Ok(f) = v.try_to::<f64>() {
        if f.is_finite() {
            return Some(f.round() as i64);
        }
    }
    None
}

#[inline]
fn dict_bool(dict: &VarDictionary, key: &str) -> Option<bool> {
    dict.get(key)?.try_to::<bool>().ok()
}

#[inline]
fn dict_string(dict: &VarDictionary, key: &str) -> Option<String> {
    dict.get(key)?.try_to::<GString>().ok().map(|s| s.to_string())
}

fn variant_to_f64_3(val: &Variant) -> Option<[f64; 3]> {
    if let Ok(v3) = val.try_to::<Vector3>() {
        return Some([f64::from(v3.x), f64::from(v3.y), f64::from(v3.z)]);
    }
    if let Ok(arr) = val.try_to::<VarArray>() {
        if arr.len() >= 3 {
            let x = arr.at(0).try_to::<f64>().or_else(|_| arr.at(0).try_to::<i64>().map(|i| i as f64)).ok()?;
            let y = arr.at(1).try_to::<f64>().or_else(|_| arr.at(1).try_to::<i64>().map(|i| i as f64)).ok()?;
            let z = arr.at(2).try_to::<f64>().or_else(|_| arr.at(2).try_to::<i64>().map(|i| i as f64)).ok()?;
            return Some([x, y, z]);
        }
    }
    None
}

fn variant_to_f64_2(val: &Variant) -> Option<[f64; 2]> {
    if let Ok(v2) = val.try_to::<Vector2>() {
        return Some([f64::from(v2.x), f64::from(v2.y)]);
    }
    if let Ok(arr) = val.try_to::<VarArray>() {
        if arr.len() >= 2 {
            let x = arr.at(0).try_to::<f64>().or_else(|_| arr.at(0).try_to::<i64>().map(|i| i as f64)).ok()?;
            let z = arr.at(1).try_to::<f64>().or_else(|_| arr.at(1).try_to::<i64>().map(|i| i as f64)).ok()?;
            return Some([x, z]);
        }
    }
    None
}

fn variant_to_f64_4(val: &Variant) -> Option<[f64; 4]> {
    let arr = val.try_to::<VarArray>().ok()?;
    if arr.len() < 4 {
        return None;
    }
    let get = |idx: usize| -> Option<f64> {
        arr.at(idx)
            .try_to::<f64>()
            .or_else(|_| arr.at(idx).try_to::<i64>().map(|i| i as f64))
            .ok()
    };
    Some([get(0)?, get(1)?, get(2)?, get(3)?])
}

fn parse_neighbor_lods_dict(req: &VarDictionary, default_lod: u8) -> NeighborLods {
    let Some(nl_var) = req.get("neighbor_lods") else {
        return NeighborLods::same(default_lod);
    };
    if let Ok(arr) = nl_var.try_to::<VarArray>() {
        if arr.len() >= 4 {
            let g = |i: usize| -> i32 {
                arr.at(i)
                    .try_to::<i64>()
                    .map(|v| v as i32)
                    .unwrap_or(i32::from(default_lod))
            };
            return NeighborLods::from_i32_array([g(0), g(1), g(2), g(3)]);
        }
    }
    if let Ok(d) = nl_var.try_to::<VarDictionary>() {
        let g = |k: &str| -> Option<u8> {
            dict_i64(&d, k).and_then(|v| {
                if v < 0 {
                    None
                } else {
                    Some(v.min(3) as u8)
                }
            })
        };
        return NeighborLods {
            west: g("west"),
            east: g("east"),
            north: g("north"),
            south: g("south"),
        };
    }
    NeighborLods::same(default_lod)
}

fn parse_horizon_options(options: &VarDictionary) -> HorizonRingOptions {
    let mut opts = HorizonRingOptions::default();
    if let Some(ex) = options
        .get("city_exclusion_bounds")
        .or_else(|| options.get("cityExclusionBounds"))
        .and_then(|v| variant_to_f64_4(&v))
    {
        if ex.iter().all(|c| c.is_finite()) && ex[0] < ex[2] && ex[1] < ex[3] {
            opts.city_exclusion_bounds = Some(ex);
        }
    }
    if let Some(v) = dict_f64(options, "inner_radius_m") {
        if v.is_finite() && v >= 0.0 {
            opts.inner_radius_m = Some(v);
        }
    }
    if let Some(v) = dict_f64(options, "outer_radius_m") {
        if v.is_finite() && v > 0.0 {
            opts.outer_radius_m = Some(v);
        }
    }
    if let Some(v) = dict_f64(options, "inner_overlap_m") {
        if v.is_finite() && v >= 0.0 {
            opts.inner_overlap_m = Some(v);
        }
    }
    if let Some(v) = dict_f64(options, "screen_height_px") {
        if v.is_finite() && v >= 360.0 {
            opts.screen_height_px = v;
        }
    }
    if let Some(v) = dict_f64(options, "fov_y_deg") {
        if v.is_finite() && (25.0..=120.0).contains(&v) {
            opts.fov_y_deg = v;
        }
    }
    if let Some(v) = dict_f64(options, "error_threshold_px") {
        if v.is_finite() && v > 0.1 {
            opts.error_threshold_px = v;
        }
    }
    if let Some(b) = dict_bool(options, "include_skirts") {
        opts.include_skirts = b;
    }
    if let Some(b) = dict_bool(options, "trim_city_sightline") {
        opts.trim_city_sightline = b;
    }
    opts
}

fn parse_material_id_dict(dict: &VarDictionary, default_mat: ReliefMaterialId) -> ReliefMaterialId {
    if let Some(id) = dict_i64(dict, "material_id") {
        return ReliefMaterialId(id.clamp(0, i64::from(u16::MAX)) as u16);
    }
    if let Some(name) = dict_string(dict, "material") {
        let lower = name.trim().to_ascii_lowercase();
        return match lower.as_str() {
            "air" => ReliefMaterialId::AIR,
            "soil" | "dirt" => ReliefMaterialId::SOIL,
            "grass" | "grass_meadow" => ReliefMaterialId::GRASS_MEADOW,
            "stone" => ReliefMaterialId::STONE,
            "limestone" => ReliefMaterialId::LIMESTONE,
            "basalt" => ReliefMaterialId::BASALT,
            "granite" => ReliefMaterialId::GRANITE,
            "shale" => ReliefMaterialId::SHALE,
            "sandstone" => ReliefMaterialId::SANDSTONE,
            "scree" => ReliefMaterialId::SCREE,
            "mossy_rock" => ReliefMaterialId::MOSSY_ROCK,
            "wet_rock" => ReliefMaterialId::WET_ROCK,
            "sand" => ReliefMaterialId::SAND,
            "snow" => ReliefMaterialId::SNOW,
            "cobble" => ReliefMaterialId::COBBLE,
            "ashlar" => ReliefMaterialId::ASHLAR,
            "retaining_masonry" => ReliefMaterialId::RETAINING_MASONRY,
            "bridge_masonry" => ReliefMaterialId::BRIDGE_MASONRY,
            "plinth_masonry" => ReliefMaterialId::PLINTH_MASONRY,
            _ => default_mat,
        };
    }
    default_mat
}

fn parse_terrain_edit_dict(dict: &VarDictionary) -> Result<TerrainEditOp, String> {
    let op_id = dict_i64(dict, "op_id").unwrap_or(0).max(0) as u64;
    let kind_str = dict_string(dict, "kind")
        .unwrap_or_else(|| "carve".to_string())
        .to_ascii_lowercase();
    let kind = match kind_str.as_str() {
        "carve" | "dig" | "excavate" => TerrainEditKind::Carve,
        "fill" | "add" | "build" => TerrainEditKind::Fill,
        "paint" | "repaint" => TerrainEditKind::Paint,
        other => return Err(format!("unsupported edit kind '{other}'")),
    };

    let shape_dict_owned = dict
        .get("shape")
        .and_then(|v| v.try_to::<VarDictionary>().ok());
    let shape_src = shape_dict_owned.as_ref().unwrap_or(dict);
    let shape_name = dict_string(shape_src, "shape")
        .or_else(|| dict_string(shape_src, "type"))
        .or_else(|| dict_string(dict, "shape"))
        .unwrap_or_else(|| "sphere".to_string())
        .to_ascii_lowercase();

    let shape = match shape_name.as_str() {
        "aabb" | "box" => {
            let min_xyz = shape_src
                .get("min_xyz")
                .or_else(|| shape_src.get("min"))
                .and_then(|v| variant_to_f64_3(&v))
                .ok_or_else(|| "aabb edit missing min_xyz".to_string())?;
            let max_xyz = shape_src
                .get("max_xyz")
                .or_else(|| shape_src.get("max"))
                .and_then(|v| variant_to_f64_3(&v))
                .ok_or_else(|| "aabb edit missing max_xyz".to_string())?;
            EditShape::Aabb { min_xyz, max_xyz }
        }
        "sphere" => {
            let center_xyz = shape_src
                .get("center_xyz")
                .or_else(|| shape_src.get("center"))
                .and_then(|v| variant_to_f64_3(&v))
                .ok_or_else(|| "sphere edit missing center_xyz".to_string())?;
            let radius_m = dict_f64(shape_src, "radius_m")
                .or_else(|| dict_f64(shape_src, "radius"))
                .ok_or_else(|| "sphere edit missing radius_m".to_string())?;
            EditShape::Sphere {
                center_xyz,
                radius_m,
            }
        }
        "cylinder" => {
            let center_xz = shape_src
                .get("center_xz")
                .and_then(|v| variant_to_f64_2(&v))
                .ok_or_else(|| "cylinder edit missing center_xz".to_string())?;
            let radius_m = dict_f64(shape_src, "radius_m")
                .ok_or_else(|| "cylinder edit missing radius_m".to_string())?;
            let min_y = dict_f64(shape_src, "min_y")
                .ok_or_else(|| "cylinder edit missing min_y".to_string())?;
            let max_y = dict_f64(shape_src, "max_y")
                .ok_or_else(|| "cylinder edit missing max_y".to_string())?;
            EditShape::Cylinder {
                center_xz,
                radius_m,
                min_y,
                max_y,
            }
        }
        "capsule" => {
            let from_xyz = shape_src
                .get("from_xyz")
                .and_then(|v| variant_to_f64_3(&v))
                .ok_or_else(|| "capsule edit missing from_xyz".to_string())?;
            let to_xyz = shape_src
                .get("to_xyz")
                .and_then(|v| variant_to_f64_3(&v))
                .ok_or_else(|| "capsule edit missing to_xyz".to_string())?;
            let radius_m = dict_f64(shape_src, "radius_m")
                .ok_or_else(|| "capsule edit missing radius_m".to_string())?;
            EditShape::Capsule {
                from_xyz,
                to_xyz,
                radius_m,
            }
        }
        other => return Err(format!("unsupported edit shape '{other}'")),
    };

    let default_mat = match kind {
        TerrainEditKind::Carve => ReliefMaterialId::AIR,
        TerrainEditKind::Fill | TerrainEditKind::Paint => ReliefMaterialId::LIMESTONE,
    };
    let material = parse_material_id_dict(dict, default_mat);
    let default_flags = match kind {
        TerrainEditKind::Fill => SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING,
        TerrainEditKind::Carve | TerrainEditKind::Paint => SpanFlags::NONE,
    };
    let flags = dict_i64(dict, "flags")
        .map(|v| v.max(0) as u32)
        .unwrap_or(default_flags);
    let owner_id = dict_i64(dict, "owner_id")
        .map(|v| v.max(0) as u32)
        .unwrap_or_else(|| 90_000_u32.saturating_add(op_id as u32));

    Ok(TerrainEditOp {
        op_id,
        kind,
        shape,
        material,
        flags,
        owner_id,
    })
}

fn revision_to_dict(rev: TerrainRevision, dropped_stale_count: u64) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("generator_version", i64::from(rev.generator_version));
    d.set("site_plan_version", i64::from(rev.site_plan_version));
    d.set(
        "terrain_plan_digest",
        &GString::from(rev.plan_digest_hex().as_str()),
    );
    d.set("terrain_edit_revision", rev.terrain_edit_revision as i64);
    d.set("city_layout_revision", rev.city_layout_revision as i64);
    d.set(
        "revision_digest",
        &GString::from(digest_to_hex(&rev.canonical_digest()).as_str()),
    );
    d.set("dropped_stale_count", dropped_stale_count as i64);
    d
}

fn city_summary_to_dict(s: &CitySolutionSummary) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("region_id", &GString::from(s.region_id.as_str()));
    d.set("parcel_count", s.parcel_count as i64);
    d.set("rejected_parcel_count", s.rejected_parcel_count as i64);
    d.set("street_node_count", s.street_node_count as i64);
    d.set("street_edge_count", s.street_edge_count as i64);
    d.set("stair_edge_count", s.stair_edge_count as i64);
    d.set("bridge_edge_count", s.bridge_edge_count as i64);
    d.set("plinth_count", s.plinth_count as i64);
    d.set("rejected_plinth_count", s.rejected_plinth_count as i64);
    d.set("plinth_low_count", s.plinth_low_count as i64);
    d.set("plinth_skirt_count", s.plinth_skirt_count as i64);
    d.set("plinth_semi_basement_count", s.plinth_semi_basement_count as i64);
    d.set("plinth_vaulted_piers_count", s.plinth_vaulted_piers_count as i64);
    d.set("retaining_run_count", s.retaining_run_count as i64);
    d.set("arch_count", s.arch_count as i64);
    d.set("sea_cave_count", s.sea_cave_count as i64);
    d.set("legacy_terrace_cut_count", s.legacy_terrace_cut_count as i64);
    d.set("protected_volume_count", s.protected_volume_count as i64);
    d.set("view_corridor_count", s.view_corridor_count as i64);
    d.set("habitat_zone_count", s.habitat_zone_count as i64);
    d.set("total_cut_m3", s.total_cut_m3);
    d.set("total_fill_m3", s.total_fill_m3);
    d.set("frontage_coverage_01", f64::from(s.frontage_coverage_01));
    d.set("digest", &GString::from(s.digest_hex.as_str()));
    d
}

/// Convert a pure-Rust [`MeshPacket`] into Godot PackedArrays strictly on the main thread.
fn mesh_packet_to_dict(
    packet: &MeshPacket,
    tile_x: i32,
    tile_z: i32,
    build_ms: f64,
) -> VarDictionary {
    let vcount = packet.positions.len();
    let mut positions: Vec<Vector3> = Vec::with_capacity(vcount);
    let mut normals: Vec<Vector3> = Vec::with_capacity(vcount);
    let mut uvs: Vec<Vector2> = Vec::with_capacity(vcount);
    let mut colors: Vec<Color> = Vec::with_capacity(vcount);
    let mut custom0: Vec<f32> = Vec::with_capacity(vcount * 4);
    let mut custom1: Vec<f32> = Vec::with_capacity(vcount * 4);

    for i in 0..vcount {
        let p = packet.positions[i];
        let n = packet.normals[i];
        let u = packet.uvs[i];
        let c = packet.colors[i];
        let c0 = packet.custom0[i];
        let c1 = packet.custom1[i];
        positions.push(Vector3::new(p[0], p[1], p[2]));
        normals.push(Vector3::new(n[0], n[1], n[2]));
        uvs.push(Vector2::new(u[0], u[1]));
        colors.push(Color::from_rgba(c[0], c[1], c[2], c[3]));
        custom0.extend_from_slice(&c0);
        custom1.extend_from_slice(&c1);
    }

    let indices: Vec<i32> = packet.indices.iter().map(|&idx| idx as i32).collect();
    let collider_tris: Vec<Vector3> = packet
        .collider_tris
        .iter()
        .map(|p| Vector3::new(p[0], p[1], p[2]))
        .collect();

    let mut d = VarDictionary::new();
    d.set("ok", true);
    d.set("tile_x", tile_x);
    d.set("tile_z", tile_z);
    d.set("lod", i32::from(packet.lod));
    d.set("positions", &PackedVector3Array::from(positions.as_slice()));
    d.set("normals", &PackedVector3Array::from(normals.as_slice()));
    d.set("uvs", &PackedVector2Array::from(uvs.as_slice()));
    d.set("colors", &PackedColorArray::from(colors.as_slice()));
    d.set("custom0", &PackedFloat32Array::from(custom0.as_slice()));
    d.set("custom1", &PackedFloat32Array::from(custom1.as_slice()));
    d.set("indices", &PackedInt32Array::from(indices.as_slice()));
    d.set(
        "collider_tris",
        &PackedVector3Array::from(collider_tris.as_slice()),
    );
    d.set("vertex_count", vcount as i32);
    d.set("triangle_count", (indices.len() / 3) as i32);
    d.set("collider_triangle_count", (collider_tris.len() / 3) as i32);
    d.set("revision", &revision_to_dict(packet.revision, 0));
    d.set("digest", &GString::from(packet.digest_hex().as_str()));
    d.set("build_ms", build_ms);
    d
}

fn json_value_to_variant(val: &Value) -> Variant {
    match val {
        Value::Null => Variant::nil(),
        Value::Bool(b) => (*b).to_variant(),
        Value::Number(n) => {
            if let Some(i) = n.as_i64() {
                i.to_variant()
            } else if let Some(u) = n.as_u64() {
                (u as i64).to_variant()
            } else {
                n.as_f64().unwrap_or(0.0).to_variant()
            }
        }
        Value::String(s) => GString::from(s.as_str()).to_variant(),
        Value::Array(arr) => {
            let mut va = VarArray::new();
            for item in arr {
                va.push(&json_value_to_variant(item));
            }
            va.to_variant()
        }
        Value::Object(map) => json_object_to_dict(map).to_variant(),
    }
}

fn json_object_to_dict(map: &Map<String, Value>) -> VarDictionary {
    let mut d = VarDictionary::new();
    for (k, v) in map {
        d.set(k.as_str(), &json_value_to_variant(v));
    }
    d
}

// =============================================================================
// 8-Biome Palette, Urban Apron Material Blending & 3D Overhang Riser Meshing
// =============================================================================

#[inline]
fn dict_f64(dict: &VarDictionary, key: &str) -> Option<f64> {
    let v = dict.get(key)?;
    if let Ok(f) = v.try_to::<f64>() {
        return Some(f);
    }
    if let Ok(i) = v.try_to::<i64>() {
        return Some(i as f64);
    }
    None
}

fn parse_dict_list(v: &Variant) -> Vec<VarDictionary> {
    if let Ok(typed) = v.try_to::<Array<VarDictionary>>() {
        return typed.iter_shared().collect();
    }
    if let Ok(untyped) = v.try_to::<VarArray>() {
        return untyped
            .iter_shared()
            .filter_map(|e| e.try_to::<VarDictionary>().ok())
            .collect();
    }
    Vec::new()
}

fn parse_edits_variant(edits: &Variant) -> Vec<TerrainEditStamp> {
    let dicts = parse_dict_list(edits);
    let mut parsed: Vec<TerrainEditStamp> = Vec::with_capacity(dicts.len());
    for e in dicts {
        let (Some(x), Some(z), Some(r), Some(dy)) = (
            dict_f64(&e, "x"),
            dict_f64(&e, "z"),
            dict_f64(&e, "radius_m"),
            dict_f64(&e, "delta_y"),
        ) else {
            continue;
        };
        if x.is_finite() && z.is_finite() && r.is_finite() && r > 0.0 && dy.is_finite() {
            parsed.push(TerrainEditStamp {
                x,
                z,
                radius_m: r.clamp(0.5, 96.0),
                delta_y: dy.clamp(-64.0, 64.0),
            });
        }
    }
    parsed
}

#[inline]
fn corner_ao(y_self: f32, y_a: f32, y_b: f32, y_diag: f32) -> f32 {
    let mut occ = 0.0_f32;
    if y_a > y_self + 0.30 {
        occ += 0.10;
    }
    if y_b > y_self + 0.30 {
        occ += 0.10;
    }
    if y_diag > y_self + 0.30 {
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
fn lerp_color(a: Color, b: Color, t: f32) -> Color {
    let k = t.clamp(0.0, 1.0);
    Color::from_rgba(
        a.r + (b.r - a.r) * k,
        a.g + (b.g - a.g) * k,
        a.b + (b.b - a.b) * k,
        1.0,
    )
}

#[inline]
fn apply_urban_surface_tint(
    base: Color,
    urban_w: f32,
    road_w: f32,
    quay_w: f32,
    jitter: f32,
) -> Color {
    let tj = (jitter - 0.5) * 0.05;
    let mut col = base;
    if urban_w > 0.03 {
        let ashlar = Color::from_rgba(
            (0.57 + tj).clamp(0.0, 1.0),
            (0.54 + tj).clamp(0.0, 1.0),
            (0.48 + tj).clamp(0.0, 1.0),
            1.0,
        );
        col = lerp_color(col, ashlar, (urban_w * 0.78).clamp(0.0, 0.85));
    }
    if road_w > 0.03 {
        let cobble = Color::from_rgba(
            (0.47 + tj).clamp(0.0, 1.0),
            (0.45 + tj).clamp(0.0, 1.0),
            (0.42 + tj).clamp(0.0, 1.0),
            1.0,
        );
        col = lerp_color(col, cobble, (road_w * 0.82).clamp(0.0, 0.88));
    }
    if quay_w > 0.03 {
        let quay = Color::from_rgba(
            (0.39 + tj).clamp(0.0, 1.0),
            (0.42 + tj).clamp(0.0, 1.0),
            (0.45 + tj).clamp(0.0, 1.0),
            1.0,
        );
        col = lerp_color(col, quay, (quay_w * 0.80).clamp(0.0, 0.86));
    }
    col
}

#[inline]
fn sample_top_color(biome: MultiBiomeId, y: f32, max_step: f32, jitter: f32) -> Color {
    let tj = (jitter - 0.5) * 0.07;
    // Alpine snow caps above y >= 158m
    if y >= 158.0 {
        let snow_tint = ((y - 158.0) / 30.0).clamp(0.0, 1.0);
        return Color::from_rgba(
            (0.86 + snow_tint * 0.09 + tj * 0.4).clamp(0.0, 1.0),
            (0.90 + snow_tint * 0.07 + tj * 0.4).clamp(0.0, 1.0),
            (0.95 + snow_tint * 0.04 + tj * 0.3).clamp(0.0, 1.0),
            1.0,
        );
    }
    // Submerged seabed / wet silt
    if y <= 0.2 {
        return Color::from_rgba(
            (0.22 + tj * 0.5).clamp(0.0, 1.0),
            (0.27 + tj * 0.5).clamp(0.0, 1.0),
            (0.31 + tj * 0.5).clamp(0.0, 1.0),
            1.0,
        );
    }
    // Sandy beaches & coastal coves near sea level
    if y <= 2.8 && biome != MultiBiomeId::BasaltGorge && biome != MultiBiomeId::MarshFen {
        let pebble = if jitter > 0.72 { -0.08 } else { 0.0 };
        return Color::from_rgba(
            (0.76 + tj + pebble).clamp(0.0, 1.0),
            (0.69 + tj + pebble).clamp(0.0, 1.0),
            (0.51 + tj + pebble * 0.7).clamp(0.0, 1.0),
            1.0,
        );
    }

    // Exposed rock cap on very steep ledges
    if max_step >= 2.2 && biome != MultiBiomeId::TerracottaCanyon {
        return sample_rock_strata_color(biome, y, jitter);
    }

    match biome {
        MultiBiomeId::CoastalBay => {
            if max_step >= 1.3 || y >= 12.0 {
                Color::from_rgba(
                    (0.28 + tj).clamp(0.0, 1.0),
                    (0.32 + tj).clamp(0.0, 1.0),
                    (0.35 + tj).clamp(0.0, 1.0),
                    1.0,
                )
            } else {
                Color::from_rgba(
                    (0.45 + tj).clamp(0.0, 1.0),
                    (0.52 + tj).clamp(0.0, 1.0),
                    (0.35 + tj).clamp(0.0, 1.0),
                    1.0,
                )
            }
        }
        MultiBiomeId::WildflowerMeadow => {
            if jitter > 0.90 {
                Color::from_rgba(0.86, 0.77, 0.34, 1.0)
            } else if jitter < 0.06 {
                Color::from_rgba(0.79, 0.56, 0.74, 1.0)
            } else {
                Color::from_rgba(
                    (0.31 + tj).clamp(0.0, 1.0),
                    (0.55 + tj * 1.2).clamp(0.0, 1.0),
                    (0.26 + tj * 0.7).clamp(0.0, 1.0),
                    1.0,
                )
            }
        }
        MultiBiomeId::WhisperingForest => Color::from_rgba(
            (0.19 + tj * 0.8).clamp(0.0, 1.0),
            (0.38 + tj * 1.0).clamp(0.0, 1.0),
            (0.22 + tj * 0.7).clamp(0.0, 1.0),
            1.0,
        ),
        MultiBiomeId::TerracottaCanyon => {
            let band = (((y * 0.5).floor() as i32).rem_euclid(4)) as f32 * 0.038;
            Color::from_rgba(
                (0.76 - band + tj).clamp(0.0, 1.0),
                (0.43 - band * 0.7 + tj * 0.8).clamp(0.0, 1.0),
                (0.25 - band * 0.4 + tj * 0.6).clamp(0.0, 1.0),
                1.0,
            )
        }
        MultiBiomeId::HighlandSteppe => {
            if y >= 134.0 {
                return sample_rock_strata_color(biome, y, jitter);
            }
            Color::from_rgba(
                (0.46 + tj).clamp(0.0, 1.0),
                (0.50 + tj).clamp(0.0, 1.0),
                (0.30 + tj * 0.7).clamp(0.0, 1.0),
                1.0,
            )
        }
        MultiBiomeId::BasaltGorge => {
            if jitter > 0.65 {
                Color::from_rgba(
                    (0.27 + tj).clamp(0.0, 1.0),
                    (0.31 + tj).clamp(0.0, 1.0),
                    (0.34 + tj).clamp(0.0, 1.0),
                    1.0,
                )
            } else {
                Color::from_rgba(
                    (0.25 + tj).clamp(0.0, 1.0),
                    (0.39 + tj).clamp(0.0, 1.0),
                    (0.30 + tj).clamp(0.0, 1.0),
                    1.0,
                )
            }
        }
        MultiBiomeId::AlpineSnowpeak => {
            if y >= 136.0 {
                Color::from_rgba(
                    (0.78 + tj * 0.5).clamp(0.0, 1.0),
                    (0.83 + tj * 0.5).clamp(0.0, 1.0),
                    (0.88 + tj * 0.4).clamp(0.0, 1.0),
                    1.0,
                )
            } else {
                sample_rock_strata_color(biome, y, jitter)
            }
        }
        MultiBiomeId::MarshFen => Color::from_rgba(
            (0.24 + tj * 0.8).clamp(0.0, 1.0),
            (0.41 + tj * 0.9).clamp(0.0, 1.0),
            (0.29 + tj * 0.8).clamp(0.0, 1.0),
            1.0,
        ),
    }
}

#[inline]
fn sample_subsoil_color(biome: MultiBiomeId, jitter: f32) -> Color {
    let tj = (jitter - 0.5) * 0.05;
    match biome {
        MultiBiomeId::WhisperingForest | MultiBiomeId::MarshFen => Color::from_rgba(
            (0.29 + tj).clamp(0.0, 1.0),
            (0.25 + tj).clamp(0.0, 1.0),
            (0.19 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        MultiBiomeId::TerracottaCanyon => Color::from_rgba(
            (0.64 + tj).clamp(0.0, 1.0),
            (0.35 + tj).clamp(0.0, 1.0),
            (0.20 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        MultiBiomeId::BasaltGorge => Color::from_rgba(
            (0.26 + tj).clamp(0.0, 1.0),
            (0.28 + tj).clamp(0.0, 1.0),
            (0.29 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        MultiBiomeId::CoastalBay => Color::from_rgba(
            (0.45 + tj).clamp(0.0, 1.0),
            (0.41 + tj).clamp(0.0, 1.0),
            (0.34 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        MultiBiomeId::AlpineSnowpeak => Color::from_rgba(
            (0.48 + tj).clamp(0.0, 1.0),
            (0.50 + tj).clamp(0.0, 1.0),
            (0.53 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        _ => Color::from_rgba(
            (0.42 + tj).clamp(0.0, 1.0),
            (0.32 + tj).clamp(0.0, 1.0),
            (0.22 + tj).clamp(0.0, 1.0),
            1.0,
        ),
    }
}

#[inline]
fn sample_rock_strata_color(biome: MultiBiomeId, y: f32, jitter: f32) -> Color {
    let tj = (jitter - 0.5) * 0.05;
    let strata = (((y * 0.5).floor() as i32).rem_euclid(4)) as f32 * 0.042;
    match biome {
        MultiBiomeId::TerracottaCanyon => Color::from_rgba(
            (0.60 - strata + tj).clamp(0.0, 1.0),
            (0.32 - strata * 0.6 + tj).clamp(0.0, 1.0),
            (0.19 - strata * 0.4 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        MultiBiomeId::CoastalBay | MultiBiomeId::BasaltGorge => Color::from_rgba(
            (0.22 + strata * 0.6 + tj).clamp(0.0, 1.0),
            (0.24 + strata * 0.6 + tj).clamp(0.0, 1.0),
            (0.28 + strata * 0.7 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        MultiBiomeId::AlpineSnowpeak | MultiBiomeId::HighlandSteppe => Color::from_rgba(
            (0.46 - strata * 0.65 + tj).clamp(0.0, 1.0),
            (0.47 - strata * 0.65 + tj).clamp(0.0, 1.0),
            (0.50 - strata * 0.55 + tj).clamp(0.0, 1.0),
            1.0,
        ),
        _ => Color::from_rgba(
            (0.43 - strata * 0.55 + tj).clamp(0.0, 1.0),
            (0.42 - strata * 0.55 + tj).clamp(0.0, 1.0),
            (0.39 - strata * 0.55 + tj).clamp(0.0, 1.0),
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
fn emit_stratified_riser_v2(
    positions: &mut Vec<Vector3>,
    normals: &mut Vec<Vector3>,
    colors: &mut Vec<Color>,
    indices: &mut Vec<i32>,
    collider_faces: &mut Vec<Vector3>,
    p_a: Vector3,
    p_b: Vector3,
    y_hi: f32,
    y_lo_vis: f32,
    y_lo_phys: f32,
    normal: Vector3,
    biome: MultiBiomeId,
    top_col: Color,
    urban_w: f32,
    jitter: f32,
    seed: u64,
    wx: f64,
    wz: f64,
    erosion: f64,
    cell_size_m: f32,
    allow_overhang: bool,
) -> i32 {
    // Emit clean physics collider quad only down to real neighbor height (never visual skirt!)
    if y_hi > y_lo_phys + 0.04 {
        push_collider_quad(
            collider_faces,
            Vector3::new(p_a.x, y_hi, p_a.z),
            Vector3::new(p_b.x, y_hi, p_b.z),
            Vector3::new(p_b.x, y_lo_phys, p_b.z),
            Vector3::new(p_a.x, y_lo_phys, p_a.z),
        );
    }

    let y_lo = y_lo_vis;
    let total_drop = y_hi - y_lo;
    let directional_shade = if normal.x.abs() > 0.5 { 0.90 } else { 0.96 };

    // On steep natural cliffs (>= 2.4m drop), evaluate 3D stratified overhang carving
    if allow_overhang && total_drop >= 2.4 && urban_w < 0.25 {
        let spec = sample_overhang_spec(seed, wx, wz, y_hi, y_lo, erosion, biome);
        if spec.has_overhang {
            let recess = spec.recess_m.min(cell_size_m * 0.42);
            let inward = Vector3::new(-normal.x * recess, 0.0, -normal.z * recess);
            let pa_in = p_a + inward;
            let pb_in = p_b + inward;

            // 1. Projecting caprock lip (y_hi .. undercut_top_y)
            let cap_top = scale_color(top_col, 0.90 * directional_shade);
            let cap_bot = scale_color(sample_rock_strata_color(biome, spec.undercut_top_y, jitter), directional_shade);
            push_quad_vc(
                positions,
                normals,
                colors,
                indices,
                Vector3::new(p_a.x, y_hi, p_a.z),
                Vector3::new(p_b.x, y_hi, p_b.z),
                Vector3::new(p_b.x, spec.undercut_top_y, p_b.z),
                Vector3::new(p_a.x, spec.undercut_top_y, p_a.z),
                normal,
                cap_top,
                cap_top,
                cap_bot,
                cap_bot,
            );

            // 2. Shadowed overhang underside soffit (Vector3::DOWN)
            let soffit_col = scale_color(sample_rock_strata_color(biome, spec.undercut_top_y, jitter), 0.62);
            push_quad_vc(
                positions,
                normals,
                colors,
                indices,
                Vector3::new(p_a.x, spec.undercut_top_y, p_a.z),
                Vector3::new(p_b.x, spec.undercut_top_y, p_b.z),
                Vector3::new(pb_in.x, spec.undercut_top_y, pb_in.z),
                Vector3::new(pa_in.x, spec.undercut_top_y, pa_in.z),
                Vector3::DOWN,
                soffit_col,
                soffit_col,
                scale_color(soffit_col, 0.85),
                scale_color(soffit_col, 0.85),
            );

            // 3. Recessed stratified cliff face (undercut_top_y .. undercut_bottom_y)
            let rec_top = scale_color(sample_rock_strata_color(biome, spec.undercut_top_y, jitter), directional_shade * 0.74);
            let rec_bot = scale_color(sample_rock_strata_color(biome, spec.undercut_bottom_y, jitter), directional_shade * 0.80);
            push_quad_vc(
                positions,
                normals,
                colors,
                indices,
                Vector3::new(pa_in.x, spec.undercut_top_y, pa_in.z),
                Vector3::new(pb_in.x, spec.undercut_top_y, pb_in.z),
                Vector3::new(pb_in.x, spec.undercut_bottom_y, pb_in.z),
                Vector3::new(pa_in.x, spec.undercut_bottom_y, pa_in.z),
                normal,
                rec_top,
                rec_top,
                rec_bot,
                rec_bot,
            );

            // 4. Lower talus ledge (Vector3::UP) + base rock apron down to y_lo
            let ledge_col = scale_color(sample_rock_strata_color(biome, spec.undercut_bottom_y, jitter), 0.88);
            push_quad_vc(
                positions,
                normals,
                colors,
                indices,
                Vector3::new(pa_in.x, spec.undercut_bottom_y, pa_in.z),
                Vector3::new(pb_in.x, spec.undercut_bottom_y, pb_in.z),
                Vector3::new(p_b.x, spec.undercut_bottom_y, p_b.z),
                Vector3::new(p_a.x, spec.undercut_bottom_y, p_a.z),
                Vector3::UP,
                scale_color(ledge_col, 0.82),
                scale_color(ledge_col, 0.82),
                ledge_col,
                ledge_col,
            );

            if spec.undercut_bottom_y > y_lo + 0.02 {
                let base_top = scale_color(sample_rock_strata_color(biome, spec.undercut_bottom_y, jitter), directional_shade);
                let base_bot = scale_color(sample_rock_strata_color(biome, y_lo, jitter), directional_shade * 0.82);
                push_quad_vc(
                    positions,
                    normals,
                    colors,
                    indices,
                    Vector3::new(p_a.x, spec.undercut_bottom_y, p_a.z),
                    Vector3::new(p_b.x, spec.undercut_bottom_y, p_b.z),
                    Vector3::new(p_b.x, y_lo, p_b.z),
                    Vector3::new(p_a.x, y_lo, p_a.z),
                    normal,
                    base_top,
                    base_top,
                    base_bot,
                    base_bot,
                );
            }
            return 1;
        }
    }

    // Standard stratified / terraced stone retaining-wall riser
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
        return 0;
    }

    // Dressed stone retaining-wall face along graded Capital embankments
    if urban_w >= 0.30 {
        let masonry_top = Color::from_rgba(0.54, 0.51, 0.46, 1.0);
        let masonry_bot = Color::from_rgba(0.41, 0.39, 0.35, 1.0);
        let c_hi = scale_color(masonry_top, directional_shade);
        let c_lo = scale_color(masonry_bot, directional_shade);
        push_quad_vc(
            positions,
            normals,
            colors,
            indices,
            Vector3::new(p_a.x, rim_y, p_a.z),
            Vector3::new(p_b.x, rim_y, p_b.z),
            Vector3::new(p_b.x, y_lo, p_b.z),
            Vector3::new(p_a.x, y_lo, p_a.z),
            normal,
            c_hi,
            c_hi,
            c_lo,
            c_lo,
        );
        return 0;
    }

    // Band 2: Subsoil / sediment layer (0.5m .. 1.5m below top)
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
        return 0;
    }

    // Band 3+: Stratified multi-band rock cliff face (band height ~2.5m)
    let mut cur_y = soil_y;
    let max_bands = 4;
    let band_h = ((soil_y - y_lo) / (max_bands as f32)).max(2.2);
    for _ in 0..max_bands {
        if cur_y <= y_lo + 0.02 {
            break;
        }
        let next_y = (cur_y - band_h).max(y_lo);
        let rock_top = scale_color(sample_rock_strata_color(biome, cur_y, jitter), directional_shade);
        let rock_bot = scale_color(
            sample_rock_strata_color(biome, next_y, jitter),
            directional_shade * 0.84,
        );
        push_quad_vc(
            positions,
            normals,
            colors,
            indices,
            Vector3::new(p_a.x, cur_y, p_a.z),
            Vector3::new(p_b.x, cur_y, p_b.z),
            Vector3::new(p_b.x, next_y, p_b.z),
            Vector3::new(p_a.x, next_y, p_a.z),
            normal,
            rock_top,
            rock_top,
            rock_bot,
            rock_bot,
        );
        cur_y = next_y;
    }
    0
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

fn ground_material_label(mat: GroundMaterial) -> &'static str {
    match mat {
        GroundMaterial::StoneCobble => "stone_cobble",
        GroundMaterial::AshlarPlaza => "ashlar_plaza",
        GroundMaterial::HarborQuayStone => "harbor_quay_stone",
        GroundMaterial::CliffRock => "cliff_rock",
        GroundMaterial::GrassMeadow => "grass_meadow",
        GroundMaterial::ShoreSand => "shore_sand",
        GroundMaterial::WetSilt => "wet_silt",
    }
}
