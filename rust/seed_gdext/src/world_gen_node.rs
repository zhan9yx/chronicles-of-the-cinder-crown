//! Godot `Node` wrapper exposing the unified 5-channel Multi-Noise Spline Terrain Engine,
//! wired `city_grading` + `terrain_blend` seamless capital embankments, 3D stratified cliff /
//! overhang chunk meshing (`1.0m` near + `2.0m` mid LOD), and 4-ring continuous far horizon
//! mesh construction directly from `seed_core::world_gen`.
//! Never acts as a second authoritative world ledger.

use godot::prelude::*;
use seed_core::relief::columns::{EditShape, TerrainEditKind, TerrainEditOp};
use seed_core::relief::composition_spec::{
    CompositionSpec, RockFormationSpec, V06_GENERATOR_VERSION,
};
use seed_core::relief::mesher::refined_surface::MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M;
use seed_core::relief::mesher::{
    BoundaryFeatureKind, DistanceResolutionBand, FeatureEdgeHint, NeighborColumns,
    RefinementBudget, RefinementReport, SurfaceTopology, refine_surface_with_report,
};
use seed_core::relief::orography::{
    WorkerPoolThreadGuard, relief_pool_worker_cap, unified_worker_budget,
};
use seed_core::relief::parcels::urban_blocks::urban_visibility::ViewConstraint;
use seed_core::relief::parcels::urban_blocks::{SolvedBuildingEnvelope, UrbanBlocksSolution};
use seed_core::relief::pipeline::{HorizonExclusionZone, SolvedCitadelCluster};
use seed_core::relief::pipeline::{
    BearingQueryResultV7, CapitalCompositionResult, CitySolutionSummary, HorizonRingOptions,
    NeighborLods, ReliefWorldPipeline, SavedEntityAnchor, SavedWorldTerrainState, SiteOptions,
    SiteSolutionV7, SurfaceTileOptionsV7, SurfaceTilePacketV7, TerrainMigrationPolicy,
    TileBuildOutput, TileBuildRequest, V07_SITE_GENERATOR_VERSION, parse_relief_site_plan_json,
    site_error_code, solve_capital_composition, tile_bounds_xz,
};
use seed_core::relief::retaining::arcade::arcade_runs_digest;
use seed_core::relief::site_contract::{
    BearingProbe, BearingSourceKind, SiteError, SiteRevision, SurfaceClass, SurfaceLayer,
    V07_SITE_CONTRACT_SCHEMA_VERSION,
};
use seed_core::relief::streets::waterfront::{
    ShorelineSpec, SolvedWaterfront, WaterDomain, WaterDomainCellState, solve_waterfront,
};
use seed_core::relief::types::{ColumnTile, MacroField, SurfaceHit, SurfaceQuery};
use seed_core::relief::watershed::REFERENCE_CELL_AREA_M2;
use seed_core::relief::{
    MeshPacket, Q, ReliefMaterialId, Sha256, SpanFlags, TerrainRevision, digest_to_hex,
    meters_to_q, q_to_meters,
};
use seed_core::serde::{self, Serialize};
use seed_core::serde_json::{self, Map, Value};
use seed_core::terrain_blend::GroundMaterial;
use seed_core::world_gen::atlas::{self, Influence};
use seed_core::world_gen::landforms::WORLD_LANDFORM_VERSION;
use seed_core::world_gen::{
    BiomeKind, CapitalGradingField, CapitalTerraceMask, MultiBiomeId, MultiNoiseSample, TerrainEditStamp,
    WATER_LEVEL_Y, WorldGen, evaluate_multi_noise_terrain, hash_2d_u32, sample_graded_chunk_grid,
    sample_overhang_spec,
};
use std::collections::{BTreeMap, VecDeque};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, mpsc};
use std::thread::JoinHandle;
use std::time::Instant;

const EMBEDDED_CAPITAL_RELIEF_V05_JSON: &str =
    include_str!("../../../godot/data/capital_relief_v05.json");

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedWorldGenNode {
    base: Base<Node>,
    world_gen: WorldGen,
    grading: CapitalGradingField,
    bound_epoch: u64,
    bound_revision: u64,
    relief_v5: Option<ReliefV5Runtime>,
    horizon_job: Option<HorizonJob>,
    horizon_generation: i64,
    refinement_generation: i64,
    site_v7: Option<Arc<SiteSolutionV7>>,
    composition_rock_formations: Vec<RockFormationSpec>,
    composition_feature_hints: Vec<FeatureEdgeHint>,
    composition_bounds_xz: Option<[f64; 4]>,
    refinement_focus_xyz: Option<[f64; 3]>,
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
            horizon_job: None,
            horizon_generation: 0,
            refinement_generation: 0,
            site_v7: None,
            composition_rock_formations: Vec::new(),
            composition_feature_hints: Vec::new(),
            composition_bounds_xz: None,
            refinement_focus_xyz: None,
        }
    }
}

impl SeedWorldGenNode {
    pub(crate) fn surface_patch_pipeline(&self) -> Option<Arc<ReliefWorldPipeline>> {
        self.relief_v5.as_ref().map(|rt| Arc::clone(&rt.pipeline))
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

    /// Read once on world activation; no tile or scene construction is required.
    #[func]
    pub fn get_world_atlas(&self) -> VarDictionary {
        let data = serde_json::from_str(atlas::ATLAS_JSON)
            .expect("invalid bundled world atlas");
        json_object_to_dict(&data)
    }

    /// Raw geographical sample. Use live support for the final edited or built surface.
    #[func]
    pub fn sample_world_atlas(&self, seed: i64, wx: f64, wz: f64) -> VarDictionary {
        let mut out = VarDictionary::new();
        if !wx.is_finite() || !wz.is_finite() {
            out.set("ok", false);
            return out;
        }
        let (f, s, region_seed) = atlas::sample(seed as u64, wx, wz);
        out.set("ok", true);
        out.set("site_id", f.site_id);
        out.set("road_id", f.road_id);
        out.set("river_id", f.river_id);
        out.set("belt_id", f.belt_id);
        out.set("biome_id", s.primary_biome.id_str());
        out.set("biome_code", i32::from(s.primary_biome.code()));
        out.set("secondary_biome_id", s.secondary_biome.id_str());
        out.set("secondary_weight", s.secondary_weight);
        out.set("height_m", s.height_m);
        out.set("water_surface_y_m", s.water_surface_y_m);
        out.set("river_factor", s.river_factor);
        set_atlas_ecology(&mut out, &f, &s);
        out.set("region_seed", region_seed as i64);
        out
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

        let (atlas_sample, s, _) = atlas::sample(u_seed, wx64, wz64);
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
        set_atlas_ecology(&mut dict, &atlas_sample, &s);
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

        let landforms_r6 = dict_bool(&options, "landforms_r6").unwrap_or(false);
        let pipeline = match ReliefWorldPipeline::new_with_world_landforms(seed as u64, plan, landforms_r6) {
            Ok(p) => Arc::new(p),
            Err(err) => {
                out.set("ok", false);
                out.set("error", &GString::from(err.to_string().as_str()));
                return out;
            }
        };

        let total_budget = unified_worker_budget();
        let relief_cap = relief_pool_worker_cap(total_budget);
        let worker_threads = dict_i64(&options, "worker_threads")
            .map(|n| (n.max(1) as usize).clamp(1, relief_cap))
            .unwrap_or_else(|| 2usize.min(relief_cap));

        // Drop previous runtime cleanly (joins old worker threads) before installing the new one.
        self.horizon_job = None;
        self.relief_v5 = None;
        self.site_v7 = None;
        let pool = ReliefWorkerPool::new(worker_threads);
        let actual_workers = pool.worker_count();
        let rev = pipeline.revision();
        let summary = pipeline.city_solution_summary();
        let region_id = pipeline.plan().region_id.clone();
        let legacy_terrain_plan_digest = digest_to_hex(&pipeline.legacy_terrain_plan_digest());

        self.relief_v5 = Some(ReliefV5Runtime {
            pipeline,
            pool,
            support_worker: None,
            habitat_support: None,
            pending_refinement: None,
            refinement_lookahead: VecDeque::new(),
            dropped_stale_count: 0,
        });

        let configure_ms = t0.elapsed().as_secs_f64() * 1000.0;
        out.set("ok", true);
        out.set("error", "");
        out.set("seed", seed);
        out.set("region_id", &GString::from(region_id.as_str()));
        out.set("landforms_r6", landforms_r6);
        out.set("legacy_terrain_plan_digest", &GString::from(legacy_terrain_plan_digest.as_str()));
        out.set("worker_threads", actual_workers as i32);
        out.set("unified_worker_budget", total_budget as i32);
        out.set("relief_worker_cap", relief_cap as i32);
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

    /// Return bounded Rust worker pool sizing and live status for diagnostics & perf gates.
    #[func]
    pub fn get_worker_pool_stats(&self) -> VarDictionary {
        let total_budget = unified_worker_budget();
        let relief_cap = relief_pool_worker_cap(total_budget);
        let (relief_workers, support_active) = match self.relief_v5.as_ref() {
            Some(rt) => (rt.pool.worker_count(), rt.support_worker.is_some()),
            None => (0, false),
        };
        let mut out = VarDictionary::new();
        out.set("unified_budget", total_budget as i32);
        out.set("relief_cap", relief_cap as i32);
        out.set("relief_workers", relief_workers as i32);
        out.set("support_worker_active", support_active);
        out.set("horizon_in_flight", self.horizon_job.is_some());
        out
    }

    /// Return the surveyed footprints that intersect a world-space X/Z rectangle.
    #[func]
    pub fn get_landforms_r6(&self, bounds_xz: Rect2) -> VarDictionary {
        let mut out = VarDictionary::new();
        out.set("ok", false);
        let Some(rt) = self.relief_v5.as_ref() else { return out };
        let Some(landforms) = rt.pipeline.field().landforms() else { return out };
        let min = bounds_xz.position;
        let max = min + bounds_xz.size;
        if !min.is_finite() || !max.is_finite() || min.x >= max.x || min.y >= max.y {
            return out;
        }
        let bounds = [f64::from(min.x), f64::from(min.y), f64::from(max.x), f64::from(max.y)];
        let mut records = VarArray::new();
        for form in landforms.instances().iter().filter(|form| form.intersects_xz(bounds)) {
            let mut record = VarDictionary::new();
            let [x, z] = form.center_xz_m();
            record.set("id", &GString::from(form.id()));
            record.set("generator", &GString::from(form.generator().id_str()));
            record.set("center_xz", Vector2::new(x as f32, z as f32));
            record.set("diameter_m", form.diameter_m());
            record.set("yaw_rad", form.yaw_rad());
            records.push(&record.to_variant());
        }
        out.set("ok", true);
        out.set("version", i64::from(WORLD_LANDFORM_VERSION));
        out.set("instances", &records);
        out
    }

    /// Lightweight continuous orography query shared by the near terrain and the Rust horizon.
    #[func]
    pub fn sample_relief_terrain_r6(&self, x: f64, z: f64) -> VarDictionary {
        let mut out = VarDictionary::new();
        out.set("ok", false);
        if !x.is_finite() || !z.is_finite() {
            return out;
        }
        let Some(rt) = self.relief_v5.as_ref() else { return out };
        let field = rt.pipeline.field();
        let sample = field.sample_macro(x, z);
        let form = field.landform_at(x, z);
        out.set("ok", true);
        out.set("landforms_enabled", field.landforms().is_some());
        out.set("present", form.is_some());
        out.set("height_m", sample.elevation);
        out.set("lithology", i32::from(sample.lithology.as_u8()));
        out.set("wetness", sample.wetness);
        out.set("is_open_sea", field.is_open_sea(x, z, sample.elevation));
        if let Some(form) = form {
            let base = field.sample_base_elevation(x, z);
            out.set("base_height_m", base);
            out.set("height_delta_m", sample.elevation - base);
            out.set("instance_id", &GString::from(form.instance_id));
            out.set("generator", &GString::from(form.feature.generator().id_str()));
            if let Ok(Value::String(feature)) = serde_json::to_value(form.feature) {
                out.set("feature", &GString::from(feature.as_str()));
            }
            if let Ok(Value::String(material)) = serde_json::to_value(form.material) {
                out.set("material", &GString::from(material.as_str()));
            }
            out.set("material_profile", &GString::from(form.material_profile));
            out.set("ecology_profile", &GString::from(form.ecology_profile));
            out.set("surface_weight", form.surface_weight);
            if let Some(cavity) = form.cavity {
                out.set("cave_ceiling_depth_m", cavity.ceiling_depth_m);
                out.set("cave_floor_depth_m", cavity.floor_depth_m);
            }
        }
        out
    }

    /// Read the landform and the actual solved basin cell at the same world point.
    #[func]
    pub fn sample_landform_r6(&self, x: f64, z: f64) -> VarDictionary {
        let mut out = self.sample_relief_terrain_r6(x, z);
        let Some(rt) = self.relief_v5.as_ref() else { return out };
        // Avoid allocating a distant basin for invalid debug/probe coordinates.
        let [min_x, min_z, max_x, max_z] = atlas::atlas().bounds;
        if !(min_x..=max_x).contains(&x) || !(min_z..=max_z).contains(&z) {
            return out;
        }
        let watershed = rt.pipeline.macro_watershed_for_world(x, z);
        if let Some(sample) = watershed.sample_world(x, z) {
            let cs = f64::from(watershed.tile.cell_size_m);
            let center = |v: f64| ((v / cs).floor() + 0.5) * cs;
            out.set("watershed_xz", Vector2::new(center(x) as f32, center(z) as f32));
            out.set("watershed_height_m", sample.raw_elevation_m);
            out.set("watershed_filled_height_m", sample.filled_elevation_m);
            out.set("watershed_carved_height_m", sample.carved_elevation_m);
            out.set("channel_depth_m", sample.cell.channel_depth_m);
            out.set("watershed_wetness", sample.cell.wetness);
            out.set("flow_direction", i32::from(sample.cell.flow_dir));
            out.set("upstream_area_m2", f64::from(sample.cell.flow_accum) * REFERENCE_CELL_AREA_M2);
        }
        out
    }

    /// Use the same arch, sea cave and overhang envelopes for streaming and
    /// contact sampling. This query never constructs a terrain column.
    #[func]
    pub fn canonical_support_lod(&self, tile_x: i32, tile_z: i32) -> i32 {
        self.relief_v5.as_ref().map_or(-1, |rt| {
            i32::from(rt.pipeline.canonical_support_lod(tile_x, tile_z))
        })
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
        d.set("landforms_r6", rt.pipeline.field().landforms().is_some());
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
        let submitted_site = rt.pipeline.active_site_v7().map(|s| s.digest);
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
            let job = ReliefWorkerJob::BaseTile {
                pipeline: Arc::clone(&rt.pipeline),
                request: TileBuildRequest {
                    tile_x: tile_x as i32,
                    tile_z: tile_z as i32,
                    lod,
                    neighbor_lods,
                },
                submitted_revision: rev,
                submitted_site,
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
        let current_site = rt.pipeline.active_site_v7().map(|s| s.digest);

        while out.len() < limit {
            match rt.pool.rx.try_recv() {
                Ok(res) => {
                    if res.submitted_revision != current_rev
                        || res.submitted_site != current_site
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

    /// Request exact resident-LOD columns off-thread and pin them while a habitat tile installs.
    /// A positive token identifies the prepared snapshot, `0` means retry, and `-1` is unavailable.
    #[func]
    pub fn prepare_habitat_support_lod(&mut self, tile_x: i32, tile_z: i32, lod: i32) -> i64 {
        let Some(rt) = self.relief_v5.as_mut() else { return -1 };
        if !(0..=3).contains(&lod) {
            return -1;
        }
        let key = SupportTileKey {
            tile_x,
            tile_z,
            lod: lod as u8,
            revision: rt.pipeline.revision(),
            site_digest: rt.pipeline.active_site_v7().map(|site| site.digest),
        };
        if let Some(prepared) = rt.habitat_support.as_ref().filter(|prepared| prepared.key == key) {
            return prepared.token;
        }
        let Some(worker) = rt.support_worker() else { return -1 };
        let Some(tile) = worker.request(key) else { return 0 };
        let token = rt.habitat_support.as_ref().map_or(1, |previous| previous.token + 1);
        rt.habitat_support = Some(PreparedHabitatSupport { key, tile, token });
        token
    }

    /// Root habitat against the actual resident collider LOD. The habitat generator's
    /// pre-grading height may now be inside a cut/fill, so retry from above if needed.
    #[func]
    pub fn sample_habitat_support_lod(&self, x: f64, y: f64, z: f64, lod: i32) -> VarDictionary {
        let mut d = VarDictionary::new();
        d.set("ok", false);
        let Some(ref rt) = self.relief_v5 else { return d };
        if !x.is_finite() || !y.is_finite() || !z.is_finite() || !(0..=3).contains(&lod) {
            return d;
        }
        let (tx, tz) = seed_core::relief::pipeline::world_xz_to_tile(x, z);
        let lod = lod as u8;
        let tile = match &rt.habitat_support {
            Some(prepared) if prepared.key.tile_x == tx && prepared.key.tile_z == tz
                && prepared.key.lod == lod && prepared.key.is_current(&rt.pipeline) =>
            {
                Arc::clone(&prepared.tile)
            }
            _ => rt.pipeline.get_column_tile(tx, tz, lod),
        };
        if let Some(hit) = tile.support_below(x, y, z, 12.0, 1.5)
            .or_else(|| tile.highest_walkable(x, z))
        {
            d.set("ok", true);
            d.set("y_m", hit.y_m());
            d.set("flags", i64::from(hit.flags));
            let [nx, ny, nz] = hit.normal_approx;
            d.set("normal", Vector3::new(nx, ny, nz));
        }
        d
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
        let Some(ref rt) = self.relief_v5 else {
            return relief_support_unavailable("relief_v5_not_configured");
        };
        let hit = rt.pipeline.sample_support(x, y, z, max_drop_m, clearance_m);
        relief_support_dict(rt, hit)
    }

    /// Use the same canonical columns as player bearing. Cold columns are resolved on a
    /// bounded Rust worker; `pending` asks the caller to retry the same world position.
    #[func]
    pub fn sample_support_v5_streamed(
        &mut self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        clearance_m: f64,
    ) -> VarDictionary {
        let Some(ref mut rt) = self.relief_v5 else {
            return relief_support_unavailable("relief_v5_not_configured");
        };
        if ![x, y, z, max_drop_m, clearance_m].iter().all(|v| v.is_finite())
            || max_drop_m < 0.0
            || clearance_m < 0.0
        {
            return relief_support_dict(rt, None);
        }
        let (tile_x, tile_z) = seed_core::relief::pipeline::world_xz_to_tile(x, z);
        let revision = rt.pipeline.revision();
        let site_digest = rt.pipeline.active_site_v7().map(|site| site.digest);
        if let Some(tile) = rt.pipeline.cached_canonical_support_tile(tile_x, tile_z, revision, site_digest) {
            return relief_support_dict(rt, tile.support_below(x, y, z, max_drop_m, clearance_m));
        }
        let lod = rt.pipeline.canonical_support_lod(tile_x, tile_z);
        let key = SupportTileKey { tile_x, tile_z, lod, revision, site_digest };
        let Some(worker) = rt.support_worker() else {
            return relief_support_unavailable("support_worker_unavailable");
        };
        if let Some(tile) = worker.request(key) {
            return relief_support_dict(rt, tile.support_below(x, y, z, max_drop_m, clearance_m));
        }
        let mut out = VarDictionary::new();
        out.set("ok", true);
        out.set("found", false);
        out.set("pending", true);
        out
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

        let city = rt.pipeline.city_solution();
        let mut dict = match to_godot_variant(city).try_to::<VarDictionary>() {
            Ok(d) => d,
            Err(_) => VarDictionary::new(),
        };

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
        let json_str = rt.pipeline.city_solution_json();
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

        horizon_packet_to_dict(&packet, clamped_ring, build_ms)
    }

    /// Single-flight background generation dispatched onto the bounded `ReliefWorkerPool`
    /// (zero ad-hoc OS thread spawns; no Godot values enter the worker).
    /// A cancelled request keeps its slot until the current ring has finished.
    #[func]
    pub fn request_relief_horizon(
        &mut self,
        ring_idx: i32,
        camera_pos: Vector3,
        options: VarDictionary,
    ) -> i64 {
        if let Some(job) = self.horizon_job.as_ref() {
            if !job.cancelled || !job.complete.load(Ordering::Acquire) {
                return 0;
            }
            self.horizon_job.take();
        }
        let Some(rt) = &self.relief_v5 else { return -1 };
        if !(1..=3).contains(&ring_idx) || !camera_pos.is_finite() {
            return -1;
        }
        let mut opts = parse_horizon_options(&options);
        // The streaming contract is bounded even if called by another script.
        opts.outer_radius_m = Some(opts.outer_radius_m.unwrap_or([640.0, 1600.0, 4500.0][ring_idx as usize - 1])
            .clamp(128.0, [640.0, 1600.0, 4500.0][ring_idx as usize - 1]));
        let xyz = [camera_pos.x as f64, camera_pos.y as f64, camera_pos.z as f64];
        let pipeline = Arc::clone(&rt.pipeline);
        let submission = pipeline.revision();
        let site = pipeline.active_site_v7().map(|s| s.digest);
        let complete = Arc::new(AtomicBool::new(false));
        let (tx, rx) = mpsc::channel::<(MeshPacket, f64)>();
        let enqueued = rt.pool.enqueue(ReliefWorkerJob::HorizonRing {
            complete: Arc::clone(&complete),
            pipeline,
            ring_idx: ring_idx as u8,
            xyz,
            opts,
            response: tx,
        });
        if !enqueued {
            return -1;
        }
        self.horizon_generation = self.horizon_generation.wrapping_add(1).max(1);
        self.horizon_job = Some(HorizonJob {
            complete,
            result: rx,
            submission,
            site,
            pipeline: Arc::downgrade(&rt.pipeline),
            cancelled: false,
        });
        self.horizon_generation
    }

    #[func]
    pub fn cancel_relief_horizon(&mut self, generation: i64) {
        if generation == self.horizon_generation {
            if let Some(job) = &mut self.horizon_job {
                job.cancelled = true;
            }
        }
    }

    /// Never join unfinished work from the frame pump. A replacement pipeline,
    /// terrain edit or changed site invalidates the completed packet.
    #[func]
    pub fn poll_relief_horizon(&mut self, generation: i64) -> VarDictionary {
        let mut result = VarDictionary::new();
        result.set("ok", false);
        let Some(job) = self.horizon_job.as_ref() else { return result };
        if generation != self.horizon_generation || job.cancelled {
            return result;
        }
        if !job.complete.load(Ordering::Acquire) {
            result.set("pending", true);
            return result;
        }
        let Some(job) = self.horizon_job.take() else { return result };
        let Some(rt) = &self.relief_v5 else { return result };
        if !job.pipeline.ptr_eq(&Arc::downgrade(&rt.pipeline))
            || job.submission != rt.pipeline.revision()
            || job.site != rt.pipeline.active_site_v7().map(|s| s.digest)
        {
            return result;
        }
        let Ok((packet, elapsed)) = job.result.try_recv() else { return result };
        if packet.revision != job.submission {
            return result;
        }
        horizon_packet_to_dict(&packet, packet.lod, elapsed)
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

    // -------------------------------------------------------------------------
    // v0.6.0 Native Capital Composition Packet & Near-Field Refined Tile Bridge (WP-060-S)
    // -------------------------------------------------------------------------

    /// Set the live world-space focus/camera position used by `request_refined_tile` to
    /// determine near-field refinement distance bands and graceful out-of-range fallback.
    #[func]
    pub fn set_refinement_focus_v6(&mut self, focus_pos: Vector3) {
        if focus_pos.x.is_finite() && focus_pos.y.is_finite() && focus_pos.z.is_finite() {
            self.refinement_focus_xyz = Some([
                f64::from(focus_pos.x),
                f64::from(focus_pos.y),
                f64::from(focus_pos.z),
            ]);
        }
    }

    /// Clear any explicit v0.6 near-field focus override (reverts to corridor-bounds near-field mode).
    #[func]
    pub fn clear_refinement_focus_v6(&mut self) {
        self.refinement_focus_xyz = None;
    }

    /// Solve a versioned v0.6.0 Capital Composition packet directly from a `CompositionSpec`
    /// JSON string or Godot `Dictionary` via the unified `WP-060-O` master pipeline
    /// `seed_core::relief::pipeline::solve_capital_composition`:
    /// - `rock_formation::RockFormationField` (strike/dip strata, conjugate joints, outcrops)
    /// - `streets` & `waterfront::solve_capital_waterfront` (climbing streets, non-constant bathymetry, quays, piers, bridges, steps)
    /// - `urban_blocks::solve_urban_blocks` (26 continuous terraced blocks & 294 roof-sea buildings)
    /// - `arcade::solve_composition_arcades` + Citadel vaulted plinths (11 runs, <= 18 m blank wall runs, 0 blocked arches)
    /// - `citadel::solve_citadel_plan` (52-structure 4-tier Aldermere + Nest hybrid crown preserving L17/L18/L20)
    /// - `habitat_community::generate_community_in_world` + geological outcrops (real-AABB exclusions, 0 road-boulder intrusions)
    /// - Dynamic site-plan legacy terrace reconciliation (superseded corridor slabs & horizon exclusions)
    /// - Deterministic block-level & Citadel HLOD clusters for zero-duplication MultiMesh batching.
    #[func]
    pub fn build_composition_packet(
        &mut self,
        spec_json_or_dict: Variant,
        seed: i64,
    ) -> VarDictionary {
        let t0 = Instant::now();
        let comp = match parse_composition_spec_variant(&spec_json_or_dict) {
            Ok(c) => c.canonicalized(),
            Err(reason) => {
                let mut err = VarDictionary::new();
                err.set("ok", false);
                err.set("schema_version", i64::from(V06_GENERATOR_VERSION));
                err.set("generator_version", i64::from(V06_GENERATOR_VERSION));
                err.set("fallback_v5_ready", true);
                err.set("relief_v5_configured", self.relief_v5.is_some());
                err.set("error", &GString::from(reason.as_str()));
                return err;
            }
        };

        let u_seed = seed as u64;
        let solved = match solve_composition_v6_internal(&comp, u_seed) {
            Ok(s) => s,
            Err(reason) => {
                let mut err = VarDictionary::new();
                err.set("ok", false);
                err.set("schema_version", i64::from(V06_GENERATOR_VERSION));
                err.set("generator_version", i64::from(V06_GENERATOR_VERSION));
                err.set("fallback_v5_ready", true);
                err.set("relief_v5_configured", self.relief_v5.is_some());
                err.set("error", &GString::from(reason.as_str()));
                return err;
            }
        };

        // Cache geological formations & curb/cliff feature hints for subsequent near-field
        // `request_refined_tile` calls without mutating any v0.5 authoritative state.
        self.composition_rock_formations = comp.rock_formations.clone();
        self.composition_bounds_xz = Some(comp.corridor_bounds_xz);
        self.composition_feature_hints = build_feature_hints_from_composition(&comp);

        let build_ms = t0.elapsed().as_secs_f64() * 1000.0;
        composition_packet_to_dict(&comp, &solved, seed, self.relief_v5.is_some(), build_ms)
    }

    /// Request a near-field `0.125-0.25 m` hard-edged voxel-refined `MeshPacket` for tile
    /// `(cx, cz)` within `budget_tris` and `quality_tier` using Wave-2 `refined_surface::refine_surface_with_report`.
    ///
    /// Guarantees `<= 0.02 m` authoritative walkable collision parity (`collider_tris` preserved
    /// bit-for-bit from authoritative multi-span columns) and graceful fallback to base v0.5 tiles
    /// when outside near-field or when triangle budget is exhausted.
    #[func]
    pub fn request_refined_tile(
        &self,
        cx: i32,
        cz: i32,
        budget_tris: i32,
        quality_tier: GString,
    ) -> VarDictionary {
        let t0 = Instant::now();
        let norm_tier = normalize_quality_tier(&quality_tier.to_string());

        let Some(ref rt) = self.relief_v5 else {
            let mut err = VarDictionary::new();
            err.set("ok", false);
            err.set("schema_version", i64::from(V06_GENERATOR_VERSION));
            err.set("tile_x", cx);
            err.set("tile_z", cz);
            err.set("quality_tier", norm_tier);
            err.set("refined", false);
            err.set("fallback_used", true);
            err.set("fallback_reason", "relief_v5_not_configured");
            err.set("budget_tris", budget_tris.max(0));
            err.set("collider_parity_ok", true);
            err.set("max_walkable_deviation_m", 0.0_f64);
            err.set("error", "relief_v5_not_configured");
            return err;
        };

        let tile_aabb = tile_bounds_xz(cx, cz);
        let near_radius_m = near_field_radius_for_tier(norm_tier);
        let in_near_field = match self.refinement_focus_xyz {
            Some(focus) => {
                point_to_aabb_distance_xz(focus[0], focus[2], tile_aabb) <= near_radius_m
            }
            None => {
                let mut bounds = rt.pipeline.plan().bounds_xz;
                bounds[0] -= 32.0;
                bounds[1] -= 32.0;
                bounds[2] += 32.0;
                bounds[3] += 32.0;
                let overlaps_v5 = aabbs_overlap_xz(tile_aabb, bounds);
                let overlaps_v6 = self
                    .composition_bounds_xz
                    .is_some_and(|cb| aabbs_overlap_xz(tile_aabb, cb));
                overlaps_v5 || overlaps_v6
            }
        };

        // Graceful fallback when requested tile lies outside near-field refinement band.
        if !in_near_field {
            let fallback_lod = 2_u8;
            let base_out = rt.pipeline.build_tile_packet_with_timing(
                cx,
                cz,
                fallback_lod,
                NeighborLods::same(fallback_lod),
            );
            let input_tris = base_out.packet.indices.len() / 3;
            let build_ms = t0.elapsed().as_secs_f64() * 1000.0;
            let mut d = mesh_packet_to_dict(&base_out.packet, cx, cz, build_ms);
            let empty_report = RefinementReport {
                input_visual_triangles: input_tris,
                output_visual_triangles: input_tris,
                input_collider_triangles: base_out.packet.collider_tris.len() / 3,
                output_collider_triangles: base_out.packet.collider_tris.len() / 3,
                finest_voxel_size_m: 2.0,
                ..RefinementReport::default()
            };
            attach_v6_refinement_metadata(
                &mut d,
                norm_tier,
                budget_tris,
                false,
                true,
                "outside_near_field",
                true,
                &empty_report,
            );
            return d;
        }

        // Inside near-field: fetch cached authoritative multi-span column tile + cardinal halo
        // and base MeshPacket, then run adaptive hard-edged voxel refinement under budget.
        let base_lod = rt.pipeline.canonical_support_lod(cx, cz);
        let center = rt.pipeline.get_column_tile(cx, cz, base_lod);
        let west = rt.pipeline.get_column_tile(cx - 1, cz, base_lod);
        let east = rt.pipeline.get_column_tile(cx + 1, cz, base_lod);
        let north = rt.pipeline.get_column_tile(cx, cz - 1, base_lod);
        let south = rt.pipeline.get_column_tile(cx, cz + 1, base_lod);
        let neighbors = NeighborColumns::cardinal(
            Some(west.as_ref()),
            Some(east.as_ref()),
            Some(north.as_ref()),
            Some(south.as_ref()),
        );
        let base_pkt = rt
            .pipeline
            .build_tile_packet(cx, cz, base_lod, NeighborLods::same(base_lod));

        let budget = build_refinement_budget(budget_tris, norm_tier, near_radius_m);
        let mut topology = SurfaceTopology::new(center.as_ref())
            .with_neighbors(neighbors)
            .with_rock_formations(&self.composition_rock_formations)
            .with_feature_hints(&self.composition_feature_hints)
            .with_seed(rt.pipeline.seed());
        if let Some(focus) = self.refinement_focus_xyz {
            topology = topology.with_camera(focus, None);
        }

        let (refined_pkt, report) = refine_surface_with_report(&base_pkt, &budget, &topology);
        let build_ms = t0.elapsed().as_secs_f64() * 1000.0;

        let collider_parity_ok = report.max_walkable_deviation_m
            <= MAX_AUTHORITATIVE_WALKABLE_DEVIATION_M + 1e-6
            && refined_pkt.collider_tris.len() == base_pkt.collider_tris.len();
        let refined = report.refined_cells > 0;
        let (fallback_used, fallback_reason) = if refined {
            (false, "")
        } else if budget_tris <= 0
            || report.budget_capped_cells > 0
            || report.input_visual_triangles >= budget.max_triangles
        {
            (true, "budget_exhausted")
        } else {
            (true, "low_error_interior")
        };

        let mut d = mesh_packet_to_dict(&refined_pkt, cx, cz, build_ms);
        attach_v6_refinement_metadata(
            &mut d,
            norm_tier,
            budget_tris,
            refined,
            fallback_used,
            fallback_reason,
            collider_parity_ok,
            &report,
        );
        d
    }

    // -------------------------------------------------------------------------
    // v0.7.0 Unified Master World Pipeline & GDExtension Bridge (WP-070-S)
    // -------------------------------------------------------------------------

    /// Solve the complete unified v0.7.0 Capital site under ONE single immutable `SiteRevision`
    /// combining Wave 0..3 subsystems (`WP-070-H..R`), forbidding mixed-revision assembly, and
    /// preserving legacy (`v0.5`/`v0.6`) save terrain revisions unless explicit migration is
    /// requested in `options`.
    #[func]
    pub fn solve_capital_site_v7(
        &mut self,
        plan_json: GString,
        options: VarDictionary,
    ) -> VarDictionary {
        let t0 = Instant::now();
        let raw_plan = plan_json.to_string();
        if raw_plan.trim().is_empty() {
            return v7_error_dict(
                "invalid_plan_json",
                "plan_json must be a non-empty CompositionSpec JSON string",
                None,
            );
        }

        let spec = match CompositionSpec::from_json_str(&raw_plan) {
            Ok(s) => s.canonicalized(),
            Err(err) => {
                return v7_error_dict(
                    "invalid_plan_json",
                    &format!("invalid CompositionSpec JSON: {err}"),
                    None,
                );
            }
        };

        let site_opts = match parse_site_options_dict(&options) {
            Ok(o) => o,
            Err(reason) => {
                return v7_error_dict("invalid_options", &reason, None);
            }
        };

        // Ensure an authoritative ReliefWorldPipeline is initialized; bootstrap cleanly from
        // `options["relief_plan_json"]` or the embedded canonical capital relief plan if absent.
        let force_reconfigure = dict_bool(&options, "reconfigure_relief").unwrap_or(false);
        let custom_relief_json = dict_string(&options, "relief_plan_json");
        let current_landforms = self.relief_v5.as_ref().is_some_and(|rt| rt.pipeline.field().landforms().is_some());
        let landforms_r6 = dict_bool(&options, "landforms_r6").unwrap_or(current_landforms);
        if self.relief_v5.is_none() || force_reconfigure || custom_relief_json.is_some() {
            let boot_seed = site_opts
                .seed_override
                .or_else(|| {
                    dict_i64(&options, "seed").map(|s| s as u64)
                })
                .unwrap_or(if self.world_gen.world_seed != 0 {
                    self.world_gen.world_seed
                } else {
                    42
                });
            let relief_src = custom_relief_json
                .as_deref()
                .filter(|s| !s.trim().is_empty())
                .unwrap_or(EMBEDDED_CAPITAL_RELIEF_V05_JSON);
            let relief_plan = match parse_relief_site_plan_json(relief_src) {
                Ok(p) => p,
                Err(err) => {
                    return v7_error_dict(
                        "invalid_relief_plan",
                        &format!("failed to parse relief site plan: {err}"),
                        None,
                    );
                }
            };
            let pipeline = match ReliefWorldPipeline::new_with_world_landforms(boot_seed, relief_plan, landforms_r6) {
                Ok(p) => Arc::new(p),
                Err(err) => {
                    return v7_error_dict(
                        "pipeline_init_failed",
                        &format!("failed to initialize ReliefWorldPipeline: {err}"),
                        None,
                    );
                }
            };
            let relief_cap = relief_pool_worker_cap(unified_worker_budget());
            let worker_threads = dict_i64(&options, "worker_threads")
                .map(|n| (n.max(1) as usize).clamp(1, relief_cap))
                .unwrap_or_else(|| 2usize.min(relief_cap));
            self.horizon_job = None;
            self.relief_v5 = None;
            self.site_v7 = None;
            self.relief_v5 = Some(ReliefV5Runtime {
                pipeline,
                pool: ReliefWorkerPool::new(worker_threads),
                support_worker: None,
                habitat_support: None,
                pending_refinement: None,
                refinement_lookahead: VecDeque::new(),
                dropped_stale_count: 0,
            });
        } else if landforms_r6 != current_landforms {
            return v7_error_dict("landform_mode_mismatch", "landforms_r6 differs from the configured relief world", None);
        }

        let pipeline = match self.relief_v5.as_ref() {
            Some(rt) => Arc::clone(&rt.pipeline),
            None => {
                return v7_error_dict(
                    "not_configured",
                    "ReliefWorldPipeline failed to initialize",
                    None,
                );
            }
        };

        let solved = match pipeline.solve_site_v7(&spec, &site_opts) {
            Ok(s) => Arc::new(s),
            Err(err) => {
                return site_error_to_dict(&err, Some(pipeline.site_revision_v7()));
            }
        };

        if let Err(err) = pipeline.install_site_v7(Arc::clone(&solved)) {
            return site_error_to_dict(&err, Some(pipeline.site_revision_v7()));
        }

        self.site_v7 = Some(Arc::clone(&solved));
        self.composition_rock_formations = spec.rock_formations.clone();
        self.composition_bounds_xz = Some(spec.corridor_bounds_xz);
        self.composition_feature_hints = build_feature_hints_from_composition(&spec);

        let build_ms = sanitize_f64(t0.elapsed().as_secs_f64() * 1000.0);
        site_solution_v7_to_dict(&spec, &solved, build_ms)
    }

    /// Build or refine a single v0.7.0 surface tile packet `(cx, cz)` under the active single
    /// `SiteRevision`, enforcing canonical `WP-070-H` surface channels, cross-LOD stitch lock,
    /// `0.0625 m` hero focus band support, and mixed-revision rejection.
    #[func]
    pub fn request_surface_tile_v7(
        &self,
        cx: i32,
        cz: i32,
        options: VarDictionary,
    ) -> VarDictionary {
        let Some(ref rt) = self.relief_v5 else {
            return v7_error_dict(
                "not_configured",
                "relief_v5_not_configured: call configure_relief_v5 or solve_capital_site_v7 first",
                None,
            );
        };

        let tile_opts = parse_surface_tile_options_v7(&options, self.refinement_focus_xyz);
        match rt.pipeline.build_surface_tile_v7(cx, cz, &tile_opts) {
            Ok(pkt) => surface_tile_packet_v7_to_dict(&pkt, &tile_opts),
            Err(err) => site_error_to_dict(&err, Some(rt.pipeline.site_revision_v7())),
        }
    }

    /// Duck-typed `WP-070-D` (`SeedTerrainStreamer`) v0.7.0 view-error-driven refined tile bridge
    /// supporting `0.0625 m` hero focus bands, cross-LOD border stitch lock, and `SiteRevision`
    /// verification.
    #[func]
    pub fn request_refined_tile_v7(
        &self,
        cx: i32,
        cz: i32,
        budget_tris: i32,
        quality_tier: GString,
        focus_spec: VarDictionary,
    ) -> VarDictionary {
        let norm_tier = normalize_quality_tier(&quality_tier.to_string());
        let Some(ref rt) = self.relief_v5 else {
            let mut err = v7_error_dict(
                "not_configured",
                "relief_v5_not_configured",
                None,
            );
            err.set("tile_x", cx);
            err.set("tile_z", cz);
            err.set("quality_tier", norm_tier);
            err.set("refined", false);
            err.set("fallback_used", true);
            err.set("fallback_reason", "relief_v5_not_configured");
            err.set("budget_tris", budget_tris.max(0));
            err.set("collider_parity_ok", true);
            err.set("max_walkable_deviation_m", 0.0_f64);
            return err;
        };

        let (tile_opts, outside_near) = refined_tile_options_v7(
            [cx, cz],
            budget_tris,
            norm_tier,
            &focus_spec,
            self.refinement_focus_xyz,
        );

        match build_refined_tile_v7(&rt.pipeline, [cx, cz], &tile_opts, outside_near) {
            Ok(pkt) => surface_tile_packet_v7_to_dict(&pkt, &tile_opts),
            Err(err) => {
                let mut d = site_error_to_dict(&err, Some(rt.pipeline.site_revision_v7()));
                d.set("tile_x", cx);
                d.set("tile_z", cz);
                d.set("quality_tier", norm_tier);
                d.set("refined", false);
                d.set("fallback_used", true);
                d.set("fallback_reason", site_error_code(&err));
                d.set("budget_tris", budget_tris.max(0));
                d.set("collider_parity_ok", false);
                d
            }
        }
    }

    /// Queue one near-field refinement per runtime. Zero means busy, and -1 means unavailable.
    #[func]
    pub fn enqueue_refined_tile_v7(
        &mut self,
        cx: i32,
        cz: i32,
        budget_tris: i32,
        quality_tier: GString,
        focus_spec: VarDictionary,
    ) -> i64 {
        let Some(rt) = self.relief_v5.as_mut() else {
            return -1;
        };
        // Only the foreground request can be polled. Lookahead reuses the same
        // bounded pool and cannot publish out of order or reserve triangles.
        let prefetch = focus_spec.get("prefetch").and_then(|v| v.try_to::<bool>().ok()).unwrap_or(false);
        if rt.pending_refinement.is_some() && !prefetch {
            return 0;
        }
        let tier = normalize_quality_tier(&quality_tier.to_string());
        let (mut options, outside_near) =
            refined_tile_options_v7([cx, cz], budget_tris, tier, &focus_spec, self.refinement_focus_xyz);
        let site_revision = options
            .expected_site_revision
            .unwrap_or_else(|| rt.pipeline.site_revision_v7());
        options.expected_site_revision = Some(site_revision);
        let revision = rt.pipeline.revision();
        let site = rt.pipeline.active_site_v7().map(|active| active.digest);
        let hit = rt.refinement_lookahead.iter().position(|job| {
            job.tile == [cx, cz] && job.revision == revision && job.site == site
                && job.options == options && job.outside_near == outside_near
        });
        if let Some(index) = hit {
            if prefetch {
                return rt.refinement_lookahead[index].request_id;
            }
            rt.pending_refinement = rt.refinement_lookahead.remove(index);
            self.refinement_generation = self.refinement_generation.saturating_add(1);
            rt.pending_refinement.as_mut().expect("promoted job").request_id = self.refinement_generation;
            return self.refinement_generation;
        }
        if prefetch && rt.refinement_lookahead.len() >= 3 {
            // Never drop an unfinished job and grow a backlog on camera movement.
            let Some(i) = rt.refinement_lookahead.iter().position(|j| j.complete.load(Ordering::Acquire)) else {
                return 0;
            };
            rt.refinement_lookahead.remove(i);
        }
        let (response, result) = mpsc::channel();
        let complete = Arc::new(AtomicBool::new(false));
        if !rt.pool.enqueue(ReliefWorkerJob::RefinedTile {
            pipeline: Arc::clone(&rt.pipeline),
            tile: [cx, cz],
            options: options.clone(),
            outside_near,
            complete: Arc::clone(&complete),
            response,
        }) {
            return -1;
        }
        self.refinement_generation = self.refinement_generation.saturating_add(1);
        let request_id = self.refinement_generation;
        let job = PendingReliefRefinement {
            tile: [cx, cz],
            outside_near,
            complete,
            request_id,
            revision,
            site,
            options,
            result,
        };
        if prefetch {
            rt.refinement_lookahead.push_back(job);
        } else {
            rt.pending_refinement = Some(job);
        }
        request_id
    }

    /// Consume one finished refinement, after checking the terrain and active site are still current.
    #[func]
    pub fn poll_refined_tile_v7(&mut self) -> VarDictionary {
        let Some(rt) = self.relief_v5.as_mut() else {
            return VarDictionary::new();
        };
        let Some(pending) = rt.pending_refinement.as_ref() else {
            return VarDictionary::new();
        };
        let result = match pending.result.try_recv() {
            Ok(result) => Some(result),
            Err(mpsc::TryRecvError::Empty) => return VarDictionary::new(),
            Err(mpsc::TryRecvError::Disconnected) => None,
        };
        let pending = rt.pending_refinement.take().expect("polled pending refinement");
        let site = rt.pipeline.active_site_v7().map(|active| active.digest);
        let site_revision = rt.pipeline.site_revision_v7();
        let mut reply = if pending.revision != rt.pipeline.revision()
            || pending.site != site
            || pending.options.expected_site_revision != Some(site_revision)
        {
            let mut error = v7_error_dict("stale_refinement", "terrain or site changed", Some(site_revision));
            error.set("stale", true);
            error
        } else {
            match result {
                Some(Ok(packet)) if packet.packet.revision == pending.revision => {
                    surface_tile_packet_v7_to_dict(&packet, &pending.options)
                }
                Some(Ok(_)) => {
                    let mut error = v7_error_dict("stale_refinement", "terrain changed during refinement", Some(site_revision));
                    error.set("stale", true);
                    error
                }
                Some(Err(error)) => site_error_to_dict(&error, Some(site_revision)),
                None => v7_error_dict("refinement_worker_unavailable", "refinement worker disconnected", Some(site_revision)),
            }
        };
        reply.set("request_id", pending.request_id);
        reply
    }

    /// Batch structural bearing query under the active v0.7.0 `SiteRevision`.
    ///
    /// Rejects `SurfaceLayer::Visual` probes and revision mismatches with structured error codes,
    /// and reports truthful `bearing_source` provenance (NEVER spoofing `MacroFallback` as
    /// `authoritative_verified = true`).
    #[func]
    pub fn query_bearing_v7(&self, probes: VarArray) -> VarDictionary {
        let Some(ref rt) = self.relief_v5 else {
            return v7_error_dict(
                "not_configured",
                "relief_v5_not_configured: call configure_relief_v5 or solve_capital_site_v7 first",
                None,
            );
        };

        let active_sol = rt.pipeline.active_site_v7().or_else(|| self.site_v7.clone());
        if let Some(ref sol) = active_sol {
            if let Err(err) = rt.pipeline.verify_site_revision(sol) {
                return site_error_to_dict(&err, Some(rt.pipeline.site_revision_v7()));
            }
        }

        let site_rev = rt.pipeline.site_revision_v7();
        let mut results_arr = VarArray::new();
        let mut verified_count: i64 = 0;
        let mut macro_fallback_count: i64 = 0;
        let mut rejected_count: i64 = 0;

        for (idx, item) in probes.iter_shared().enumerate() {
            let probe_id_default = format!("probe_{idx}");
            let Ok(pdict) = item.try_to::<VarDictionary>() else {
                rejected_count += 1;
                let mut rd = VarDictionary::new();
                rd.set("probe_index", idx as i64);
                rd.set("probe_id", &GString::from(probe_id_default.as_str()));
                rd.set("found", false);
                rd.set("authoritative_verified", false);
                rd.set("is_macro_fallback", false);
                rd.set("bearing_source", "none");
                rd.set("hit_source", "none");
                rd.set("ok", false);
                rd.set("error_code", "invalid_probe");
                rd.set("error", "probe entry must be a Dictionary");
                results_arr.push(&rd.to_variant());
                continue;
            };

            let probe_id = dict_string(&pdict, "probe_id")
                .or_else(|| dict_string(&pdict, "id"))
                .filter(|s| !s.trim().is_empty())
                .unwrap_or(probe_id_default);
            let require_authoritative = dict_bool(&pdict, "require_authoritative").unwrap_or(true);

            let res = match parse_bearing_probe_dict(&pdict, &probe_id) {
                Ok(probe) => rt.pipeline.query_single_bearing_v7(
                    probe,
                    &probe_id,
                    require_authoritative,
                    active_sol.as_deref(),
                ),
                Err(err) => BearingQueryResultV7 {
                    found: false,
                    authoritative_verified: false,
                    hit: None,
                    error: Some(err),
                },
            };

            if res.authoritative_verified {
                verified_count += 1;
            }
            if res
                .hit
                .is_some_and(|h| h.hit_source == BearingSourceKind::MacroFallback)
            {
                macro_fallback_count += 1;
            }
            if res.error.is_some() || !res.found {
                rejected_count += 1;
            }

            let rd = bearing_result_v7_to_dict(idx, &probe_id, &res);
            results_arr.push(&rd.to_variant());
        }

        let probe_count = probes.len() as i64;
        let mut out = VarDictionary::new();
        out.set("ok", true);
        out.set("error", "");
        out.set("error_code", "");
        out.set("site_revision", &site_revision_to_dict(site_rev));
        out.set("site_revision_v7", &site_revision_to_dict(site_rev));
        out.set("combined_revision", site_rev.combined_revision_u64() as i64);
        out.set("probe_count", probe_count);
        out.set("verified_count", verified_count);
        out.set("macro_fallback_count", macro_fallback_count);
        out.set("rejected_count", rejected_count);
        out.set(
            "all_verified",
            probe_count > 0 && verified_count == probe_count && rejected_count == 0,
        );
        out.set("results", &results_arr);
        out
    }

    /// Return the active authoritative v0.7.0 `SiteRevision` metadata envelope for snapshot
    /// exporters, visual capture verification, and Godot stream revision lock checks.
    #[func]
    pub fn get_site_revision_v7(&self) -> VarDictionary {
        let Some(ref rt) = self.relief_v5 else {
            let mut d = VarDictionary::new();
            d.set("ok", false);
            d.set("configured", false);
            d.set("v7_solved", false);
            d.set("seed", self.world_gen.world_seed as i64);
            d.set("terrain_revision", 0_i64);
            d.set("composition_revision", 0_i64);
            d.set("schema_version", i64::from(V07_SITE_CONTRACT_SCHEMA_VERSION));
            d.set("generator_version", i64::from(V07_SITE_GENERATOR_VERSION));
            d.set("combined_revision", 0_i64);
            d.set("digest_hex", "");
            d.set("solution_digest_hex", "");
            d.set("terrain_edit_revision", 0_i64);
            d.set("preserved_legacy_terrain", false);
            d.set("migration_available", false);
            return d;
        };

        let site_rev = rt.pipeline.site_revision_v7();
        let active_sol = rt.pipeline.active_site_v7().or_else(|| self.site_v7.clone());
        let revision_stale = active_sol
            .as_ref()
            .is_some_and(|s| rt.pipeline.verify_site_revision(s).is_err());

        let mut d = site_revision_to_dict(site_rev);
        d.set("ok", !revision_stale);
        d.set("configured", true);
        d.set("v7_solved", active_sol.is_some());
        d.set("revision_stale", revision_stale);
        d.set("generator_version", i64::from(V07_SITE_GENERATOR_VERSION));
        d.set(
            "terrain_edit_revision",
            rt.pipeline.revision().terrain_edit_revision as i64,
        );
        d.set(
            "solution_digest_hex",
            &GString::from(
                active_sol
                    .as_ref()
                    .map(|s| s.digest_hex.as_str())
                    .unwrap_or(""),
            ),
        );
        d.set(
            "preserved_legacy_terrain",
            active_sol
                .as_ref()
                .is_some_and(|s| s.migration_report.preserved_legacy_terrain),
        );
        d.set(
            "migration_available",
            active_sol
                .as_ref()
                .is_some_and(|s| s.migration_report.migration_available),
        );
        d.set("site_revision_v7", &site_revision_to_dict(site_rev));
        d
    }

    /// Report active Wave 5 Rust kernel capabilities linked into `libseed_gdext`.
    #[func]
    pub fn get_v5_parity_capabilities(&self) -> VarDictionary {
        let mut d = VarDictionary::new();
        let configured = self.relief_v5.is_some();
        d.set("ok", true);
        d.set("schema", "seed_v5_rust_capabilities_v1");
        d.set("relief_v5_configured", configured);
        d.set("horizon_atomic_3ring_refiner", true);
        d.set("urban_streetwall_solver", true);
        d.set("greyharbor_plaza_materializer", true);
        d.set("retaining_articulation_auditor", true);
        d.set("surface_ownership_clipping", true);
        d.set("volcanic_rim_morphology_guard", true);
        d.set("coherent_macro_cordillera", true);
        let market_policy = seed_core::urban_grammar::streetwall_policy_for(
            seed_core::urban_grammar::DistrictArchetype::Market,
        );
        d.set(
            "commercial_coverage_floor_01",
            market_policy.min_frontage_coverage_01,
        );
        d.set(
            "max_unplanned_frontage_gap_m",
            market_policy.max_unplanned_gap_m,
        );
        let plaza_plan = seed_core::urban_grammar::greyharbor_market_plaza_materialization(
            self.world_gen.world_seed,
        );
        d.set(
            "greyharbor_plaza_paving_rings",
            plaza_plan.paving_surfaces.len() as i64,
        );
        d.set(
            "greyharbor_plaza_frontage_bays",
            plaza_plan.frontage_bays.len() as i64,
        );
        d.set(
            "greyharbor_plaza_life_clusters",
            plaza_plan.life_clusters.len() as i64,
        );
        d
    }
}

// =============================================================================
// v0.5.0 Pure-Rust Background Worker Pool & Main-Thread Godot Marshal Helpers
// =============================================================================

struct HorizonJob {
    complete: Arc<AtomicBool>,
    result: mpsc::Receiver<(MeshPacket, f64)>,
    submission: TerrainRevision,
    site: Option<[u8; 32]>,
    pipeline: std::sync::Weak<ReliefWorldPipeline>,
    cancelled: bool,
}

// Clear pending horizon receiver and drop ReliefWorkerPool cleanly (joins pool threads)
// before unloading the extension.
impl Drop for SeedWorldGenNode {
    fn drop(&mut self) {
        self.horizon_job = None;
        self.relief_v5 = None;
    }
}

fn horizon_packet_to_dict(packet: &MeshPacket, clamped_ring: u8, build_ms: f64) -> VarDictionary {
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

    let mut dict = mesh_packet_to_dict(packet, 0, 0, build_ms);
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

enum ReliefWorkerJob {
    BaseTile {
        pipeline: Arc<ReliefWorldPipeline>,
        request: TileBuildRequest,
        submitted_revision: TerrainRevision,
        submitted_site: Option<[u8; 32]>,
    },
    RefinedTile {
        complete: Arc<AtomicBool>,
        pipeline: Arc<ReliefWorldPipeline>,
        tile: [i32; 2],
        options: SurfaceTileOptionsV7,
        outside_near: bool,
        response: mpsc::Sender<Result<SurfaceTilePacketV7, SiteError>>,
    },
    HorizonRing {
        complete: Arc<AtomicBool>,
        pipeline: Arc<ReliefWorldPipeline>,
        ring_idx: u8,
        xyz: [f64; 3],
        opts: HorizonRingOptions,
        response: mpsc::Sender<(MeshPacket, f64)>,
    },
}

struct PendingReliefRefinement {
    tile: [i32; 2],
    outside_near: bool,
    complete: Arc<AtomicBool>,
    request_id: i64,
    revision: TerrainRevision,
    site: Option<[u8; 32]>,
    options: SurfaceTileOptionsV7,
    result: mpsc::Receiver<Result<SurfaceTilePacketV7, SiteError>>,
}

struct ReliefWorkerResult {
    output: TileBuildOutput,
    submitted_revision: TerrainRevision,
    submitted_site: Option<[u8; 32]>,
}

struct ReliefWorkerPool {
    tx: Option<mpsc::Sender<ReliefWorkerJob>>,
    rx: mpsc::Receiver<ReliefWorkerResult>,
    handles: Vec<JoinHandle<()>>,
}

impl ReliefWorkerPool {
    fn new(worker_count: usize) -> Self {
        let cap = relief_pool_worker_cap(unified_worker_budget());
        let count = worker_count.clamp(1, cap);
        let (job_tx, job_rx) = mpsc::channel::<ReliefWorkerJob>();
        let (res_tx, res_rx) = mpsc::channel::<ReliefWorkerResult>();
        let shared_rx = Arc::new(Mutex::new(job_rx));
        let mut handles = Vec::with_capacity(count);

        for idx in 0..count {
            let rx_clone = Arc::clone(&shared_rx);
            let tx_clone = res_tx.clone();
            let builder = std::thread::Builder::new().name(format!("seed-relief-v5-{idx}"));
            if let Ok(handle) = builder.spawn(move || {
                // Pure Rust worker loop: touches ZERO Godot objects and prevents nested scope fan-out!
                let _pool_guard = WorkerPoolThreadGuard::enter();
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
                    match job {
                        ReliefWorkerJob::BaseTile {
                            pipeline,
                            request,
                            submitted_revision,
                            submitted_site,
                        } => {
                            if pipeline.revision() != submitted_revision {
                                continue;
                            }
                            let output = pipeline.build_tile_packet_with_timing(
                                request.tile_x,
                                request.tile_z,
                                request.lod,
                                request.neighbor_lods,
                            );
                            if tx_clone
                                .send(ReliefWorkerResult { output, submitted_revision, submitted_site })
                                .is_err()
                            {
                                break;
                            }
                        }
                        ReliefWorkerJob::RefinedTile { pipeline, tile, options, outside_near, response, complete } => {
                            let result = build_refined_tile_v7(&pipeline, tile, &options, outside_near);
                            let _ = response.send(result);
                            complete.store(true, Ordering::Release);
                        }
                        ReliefWorkerJob::HorizonRing { complete, pipeline, ring_idx, xyz, opts, response } => {
                            let start = Instant::now();
                            let packet = pipeline.build_horizon_ring_with_options(ring_idx, xyz, &opts);
                            let elapsed_ms = start.elapsed().as_secs_f64() * 1000.0;
                            let _ = response.send((packet, elapsed_ms));
                            complete.store(true, Ordering::Release);
                        }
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

    fn worker_count(&self) -> usize {
        self.handles.len()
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
    support_worker: Option<SupportTileWorker>,
    habitat_support: Option<PreparedHabitatSupport>,
    pending_refinement: Option<PendingReliefRefinement>,
    refinement_lookahead: VecDeque<PendingReliefRefinement>,
    dropped_stale_count: u64,
}

impl ReliefV5Runtime {
    fn support_worker(&mut self) -> Option<&mut SupportTileWorker> {
        if self.support_worker.is_none() {
            self.support_worker = SupportTileWorker::spawn(Arc::clone(&self.pipeline));
        }
        self.support_worker.as_mut()
    }
}

fn refined_tile_options_v7(
    [cx, cz]: [i32; 2],
    budget_tris: i32,
    tier: &str,
    focus_spec: &VarDictionary,
    fallback_focus: Option<[f64; 3]>,
) -> (SurfaceTileOptionsV7, bool) {
    let mut options = parse_surface_tile_options_v7(focus_spec, fallback_focus);
    options.refine = true;
    options.budget_tris = budget_tris.max(0) as usize;
    options.quality_tier = tier.to_string();

    let bounds = tile_bounds_xz(cx, cz);
    let radius = near_field_radius_for_tier(tier);
    let distance = dict_f64(focus_spec, "distance_m")
        .filter(|d| d.is_finite() && *d >= 0.0)
        .or_else(|| options.focus_pos.map(|fp| point_to_aabb_distance_xz(fp[0], fp[2], bounds)));
    let outside_near = distance.is_some_and(|d| d > radius && !options.in_focus_band);
    if outside_near {
        options.refine = false;
        options.lod = Some(2);
        options.neighbor_lods = NeighborLods::same(2);
    }
    (options, outside_near)
}

fn build_refined_tile_v7(
    pipeline: &ReliefWorldPipeline,
    [cx, cz]: [i32; 2],
    options: &SurfaceTileOptionsV7,
    outside_near: bool,
) -> Result<SurfaceTilePacketV7, SiteError> {
    let mut packet = pipeline.build_surface_tile_v7(cx, cz, options)?;
    if outside_near {
        packet.refined = false;
        packet.fallback_used = true;
        packet.fallback_reason = "outside_near_field".to_string();
    }
    Ok(packet)
}

const SUPPORT_REQUEST_LIMIT: usize = 4;
const SUPPORT_TILE_RETAIN: usize = 12;

#[derive(Clone, Copy, PartialEq, Eq)]
struct SupportTileKey {
    tile_x: i32,
    tile_z: i32,
    lod: u8,
    revision: TerrainRevision,
    site_digest: Option<[u8; 32]>,
}

impl SupportTileKey {
    fn is_current(self, pipeline: &ReliefWorldPipeline) -> bool {
        pipeline.revision() == self.revision
            && pipeline.active_site_v7().map(|site| site.digest) == self.site_digest
    }

    fn matches_revision(self, other: Self) -> bool {
        self.revision == other.revision && self.site_digest == other.site_digest
    }
}

struct PreparedHabitatSupport {
    key: SupportTileKey,
    tile: Arc<ColumnTile>,
    token: i64,
}

struct SupportTileWorker {
    tx: Option<mpsc::SyncSender<SupportTileKey>>,
    rx: mpsc::Receiver<(SupportTileKey, Option<Arc<ColumnTile>>)>,
    pending: Vec<SupportTileKey>,
    // Retain recently returned support tiles even if display streaming evicts
    // them from the shared column cache between a request and its retry.
    ready: VecDeque<(SupportTileKey, Arc<ColumnTile>)>,
    stop: Arc<AtomicBool>,
    handle: Option<JoinHandle<()>>,
}

impl SupportTileWorker {
    fn spawn(pipeline: Arc<ReliefWorldPipeline>) -> Option<Self> {
        let (tx, jobs) = mpsc::sync_channel::<SupportTileKey>(SUPPORT_REQUEST_LIMIT);
        let (done, rx) = mpsc::channel();
        let stop = Arc::new(AtomicBool::new(false));
        let stop_worker = Arc::clone(&stop);
        let handle = std::thread::Builder::new()
            .name("seed-regional-support".into())
            .spawn(move || {
                let _pool_guard = WorkerPoolThreadGuard::enter();
                while let Ok(key) = jobs.recv() {
                    if stop_worker.load(Ordering::Relaxed) {
                        break;
                    }
                    let site = pipeline.active_site_v7();
                    let tile = if pipeline.revision() == key.revision
                        && site.as_ref().map(|site| site.digest) == key.site_digest {
                        let tile = pipeline.get_column_tile(key.tile_x, key.tile_z, key.lod);
                        let same_site = match (site, pipeline.active_site_v7()) {
                            (Some(before), Some(after)) => Arc::ptr_eq(&before, &after),
                            (None, None) => true,
                            _ => false,
                        };
                        (same_site && tile.revision == key.revision).then_some(tile)
                    } else {
                        None
                    };
                    if done.send((key, tile)).is_err() {
                        break;
                    }
                }
            })
            .ok()?;
        Some(Self { tx: Some(tx), rx, pending: Vec::new(), ready: VecDeque::new(), stop, handle: Some(handle) })
    }

    fn request(&mut self, key: SupportTileKey) -> Option<Arc<ColumnTile>> {
        self.ready.retain(|(recent, _)| recent.matches_revision(key));
        while let Ok((finished, result)) = self.rx.try_recv() {
            self.pending.retain(|pending| *pending != finished);
            if finished.matches_revision(key) {
                if let Some(tile) = result.filter(|tile| tile.revision == key.revision) {
                    if self.ready.len() == SUPPORT_TILE_RETAIN {
                        self.ready.pop_front();
                    }
                    self.ready.push_back((finished, tile));
                }
            }
        }
        if let Some((_, tile)) = self.ready.iter().find(|(recent, _)| *recent == key) {
            return Some(Arc::clone(tile));
        }
        if self.pending.len() < SUPPORT_REQUEST_LIMIT && !self.pending.contains(&key) {
            if self.tx.as_ref().is_some_and(|tx| tx.try_send(key).is_ok()) {
                self.pending.push(key);
            }
        }
        None
    }
}

impl Drop for SupportTileWorker {
    fn drop(&mut self) {
        self.stop.store(true, Ordering::Relaxed);
        self.tx.take();
        if let Some(handle) = self.handle.take() {
            let _ = handle.join();
        }
    }
}

fn relief_support_unavailable(reason: &str) -> VarDictionary {
    let mut out = VarDictionary::new();
    out.set("ok", false);
    out.set("found", false);
    out.set("error", reason);
    out
}

fn relief_support_dict(rt: &ReliefV5Runtime, hit: Option<SurfaceHit>) -> VarDictionary {
    let mut out = VarDictionary::new();
    out.set("ok", true);
    out.set("revision", &revision_to_dict(rt.pipeline.revision(), rt.dropped_stale_count));
    if let Some(hit) = hit {
        out.set("found", true);
        out.set("y_m", hit.y_m());
        out.set("y_q", hit.y_q.0);
        out.set("span_index", i32::from(hit.span_index));
        out.set("material_id", i32::from(hit.material.0));
        out.set("owner_id", i64::from(hit.owner_id));
        out.set("flags", i64::from(hit.flags));
        let clear_m = if hit.clearance_above_q.0 == i64::MAX {
            1_000_000.0_f64
        } else {
            hit.clearance_above_q.to_meters()
        };
        out.set("clearance_above_m", clear_m);
        out.set("clearance_above_q", hit.clearance_above_q.0);
        let [nx, ny, nz] = hit.normal_approx;
        out.set("normal", Vector3::new(nx, ny, nz));
        out.set("is_protected", hit.is_protected());
    } else {
        out.set("found", false);
        out.set("y_m", 0.0_f64);
        out.set("y_q", 0_i64);
        out.set("span_index", -1_i32);
        out.set("material_id", 0_i32);
        out.set("owner_id", 0_i64);
        out.set("flags", 0_i64);
        out.set("clearance_above_m", 0.0_f64);
        out.set("clearance_above_q", 0_i64);
        out.set("normal", Vector3::UP);
        out.set("is_protected", false);
    }
    out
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

/// Zero-intermediate-JSON direct `serde::Serialize -> Godot Variant` serializer.
/// Eliminates massive temporary `serde_json::Value` heap allocations when marshaling
/// large solved packets (`foundation_plans`, `arcade_runs`, `CitySolution`, etc.).
fn to_godot_variant<T: Serialize + ?Sized>(value: &T) -> Variant {
    value
        .serialize(VariantSerializer)
        .unwrap_or_else(|_| Variant::nil())
}

#[derive(Debug)]
struct VariantSerError(String);

impl std::fmt::Display for VariantSerError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(&self.0)
    }
}

impl std::error::Error for VariantSerError {}

impl serde::ser::Error for VariantSerError {
    fn custom<T: std::fmt::Display>(msg: T) -> Self {
        Self(msg.to_string())
    }
}

struct VariantSerializer;
struct VariantSeqSer {
    arr: VarArray,
}
struct VariantMapSer {
    dict: VarDictionary,
    next_key: Option<Variant>,
}
struct VariantStructVariantSer {
    variant_name: &'static str,
    dict: VarDictionary,
}
struct VariantTupleVariantSer {
    variant_name: &'static str,
    arr: VarArray,
}

impl serde::Serializer for VariantSerializer {
    type Ok = Variant;
    type Error = VariantSerError;
    type SerializeSeq = VariantSeqSer;
    type SerializeTuple = VariantSeqSer;
    type SerializeTupleStruct = VariantSeqSer;
    type SerializeTupleVariant = VariantTupleVariantSer;
    type SerializeMap = VariantMapSer;
    type SerializeStruct = VariantMapSer;
    type SerializeStructVariant = VariantStructVariantSer;

    fn serialize_bool(self, v: bool) -> Result<Variant, VariantSerError> {
        Ok(v.to_variant())
    }
    fn serialize_i8(self, v: i8) -> Result<Variant, VariantSerError> {
        Ok(i64::from(v).to_variant())
    }
    fn serialize_i16(self, v: i16) -> Result<Variant, VariantSerError> {
        Ok(i64::from(v).to_variant())
    }
    fn serialize_i32(self, v: i32) -> Result<Variant, VariantSerError> {
        Ok(i64::from(v).to_variant())
    }
    fn serialize_i64(self, v: i64) -> Result<Variant, VariantSerError> {
        Ok(v.to_variant())
    }
    fn serialize_u8(self, v: u8) -> Result<Variant, VariantSerError> {
        Ok(i64::from(v).to_variant())
    }
    fn serialize_u16(self, v: u16) -> Result<Variant, VariantSerError> {
        Ok(i64::from(v).to_variant())
    }
    fn serialize_u32(self, v: u32) -> Result<Variant, VariantSerError> {
        Ok(i64::from(v).to_variant())
    }
    fn serialize_u64(self, v: u64) -> Result<Variant, VariantSerError> {
        Ok((v as i64).to_variant())
    }
    fn serialize_f32(self, v: f32) -> Result<Variant, VariantSerError> {
        Ok(f64::from(v).to_variant())
    }
    fn serialize_f64(self, v: f64) -> Result<Variant, VariantSerError> {
        Ok(v.to_variant())
    }
    fn serialize_char(self, v: char) -> Result<Variant, VariantSerError> {
        let mut buf = [0u8; 4];
        Ok(GString::from(v.encode_utf8(&mut buf) as &str).to_variant())
    }
    fn serialize_str(self, v: &str) -> Result<Variant, VariantSerError> {
        Ok(GString::from(v).to_variant())
    }
    fn serialize_bytes(self, v: &[u8]) -> Result<Variant, VariantSerError> {
        let mut arr = VarArray::new();
        for &b in v {
            arr.push(&i64::from(b).to_variant());
        }
        Ok(arr.to_variant())
    }
    fn serialize_none(self) -> Result<Variant, VariantSerError> {
        Ok(Variant::nil())
    }
    fn serialize_some<T: ?Sized + Serialize>(self, value: &T) -> Result<Variant, VariantSerError> {
        value.serialize(self)
    }
    fn serialize_unit(self) -> Result<Variant, VariantSerError> {
        Ok(Variant::nil())
    }
    fn serialize_unit_struct(self, _name: &'static str) -> Result<Variant, VariantSerError> {
        Ok(Variant::nil())
    }
    fn serialize_unit_variant(
        self,
        _name: &'static str,
        _variant_index: u32,
        variant: &'static str,
    ) -> Result<Variant, VariantSerError> {
        Ok(GString::from(variant).to_variant())
    }
    fn serialize_newtype_struct<T: ?Sized + Serialize>(
        self,
        _name: &'static str,
        value: &T,
    ) -> Result<Variant, VariantSerError> {
        value.serialize(self)
    }
    fn serialize_newtype_variant<T: ?Sized + Serialize>(
        self,
        _name: &'static str,
        _variant_index: u32,
        variant: &'static str,
        value: &T,
    ) -> Result<Variant, VariantSerError> {
        let mut d = VarDictionary::new();
        d.set(variant, &value.serialize(VariantSerializer)?);
        Ok(d.to_variant())
    }
    fn serialize_seq(self, _len: Option<usize>) -> Result<VariantSeqSer, VariantSerError> {
        Ok(VariantSeqSer {
            arr: VarArray::new(),
        })
    }
    fn serialize_tuple(self, _len: usize) -> Result<VariantSeqSer, VariantSerError> {
        Ok(VariantSeqSer {
            arr: VarArray::new(),
        })
    }
    fn serialize_tuple_struct(
        self,
        _name: &'static str,
        _len: usize,
    ) -> Result<VariantSeqSer, VariantSerError> {
        Ok(VariantSeqSer {
            arr: VarArray::new(),
        })
    }
    fn serialize_tuple_variant(
        self,
        _name: &'static str,
        _variant_index: u32,
        variant: &'static str,
        _len: usize,
    ) -> Result<VariantTupleVariantSer, VariantSerError> {
        Ok(VariantTupleVariantSer {
            variant_name: variant,
            arr: VarArray::new(),
        })
    }
    fn serialize_map(self, _len: Option<usize>) -> Result<VariantMapSer, VariantSerError> {
        Ok(VariantMapSer {
            dict: VarDictionary::new(),
            next_key: None,
        })
    }
    fn serialize_struct(
        self,
        _name: &'static str,
        _len: usize,
    ) -> Result<VariantMapSer, VariantSerError> {
        Ok(VariantMapSer {
            dict: VarDictionary::new(),
            next_key: None,
        })
    }
    fn serialize_struct_variant(
        self,
        _name: &'static str,
        _variant_index: u32,
        variant: &'static str,
        _len: usize,
    ) -> Result<VariantStructVariantSer, VariantSerError> {
        Ok(VariantStructVariantSer {
            variant_name: variant,
            dict: VarDictionary::new(),
        })
    }
}

impl serde::ser::SerializeSeq for VariantSeqSer {
    type Ok = Variant;
    type Error = VariantSerError;
    fn serialize_element<T: ?Sized + Serialize>(&mut self, value: &T) -> Result<(), VariantSerError> {
        let v = value.serialize(VariantSerializer)?;
        self.arr.push(&v);
        Ok(())
    }
    fn end(self) -> Result<Variant, VariantSerError> {
        Ok(self.arr.to_variant())
    }
}

impl serde::ser::SerializeTuple for VariantSeqSer {
    type Ok = Variant;
    type Error = VariantSerError;
    fn serialize_element<T: ?Sized + Serialize>(&mut self, value: &T) -> Result<(), VariantSerError> {
        let v = value.serialize(VariantSerializer)?;
        self.arr.push(&v);
        Ok(())
    }
    fn end(self) -> Result<Variant, VariantSerError> {
        Ok(self.arr.to_variant())
    }
}

impl serde::ser::SerializeTupleStruct for VariantSeqSer {
    type Ok = Variant;
    type Error = VariantSerError;
    fn serialize_field<T: ?Sized + Serialize>(&mut self, value: &T) -> Result<(), VariantSerError> {
        let v = value.serialize(VariantSerializer)?;
        self.arr.push(&v);
        Ok(())
    }
    fn end(self) -> Result<Variant, VariantSerError> {
        Ok(self.arr.to_variant())
    }
}

impl serde::ser::SerializeTupleVariant for VariantTupleVariantSer {
    type Ok = Variant;
    type Error = VariantSerError;
    fn serialize_field<T: ?Sized + Serialize>(&mut self, value: &T) -> Result<(), VariantSerError> {
        let v = value.serialize(VariantSerializer)?;
        self.arr.push(&v);
        Ok(())
    }
    fn end(self) -> Result<Variant, VariantSerError> {
        let mut d = VarDictionary::new();
        d.set(self.variant_name, &self.arr.to_variant());
        Ok(d.to_variant())
    }
}

impl serde::ser::SerializeMap for VariantMapSer {
    type Ok = Variant;
    type Error = VariantSerError;
    fn serialize_key<T: ?Sized + Serialize>(&mut self, key: &T) -> Result<(), VariantSerError> {
        self.next_key = Some(key.serialize(VariantSerializer)?);
        Ok(())
    }
    fn serialize_value<T: ?Sized + Serialize>(&mut self, value: &T) -> Result<(), VariantSerError> {
        let k = self
            .next_key
            .take()
            .unwrap_or_else(|| Variant::nil());
        let v = value.serialize(VariantSerializer)?;
        self.dict.set(&k, &v);
        Ok(())
    }
    fn end(self) -> Result<Variant, VariantSerError> {
        Ok(self.dict.to_variant())
    }
}

impl serde::ser::SerializeStruct for VariantMapSer {
    type Ok = Variant;
    type Error = VariantSerError;
    fn serialize_field<T: ?Sized + Serialize>(
        &mut self,
        key: &'static str,
        value: &T,
    ) -> Result<(), VariantSerError> {
        let v = value.serialize(VariantSerializer)?;
        self.dict.set(key, &v);
        Ok(())
    }
    fn end(self) -> Result<Variant, VariantSerError> {
        Ok(self.dict.to_variant())
    }
}

impl serde::ser::SerializeStructVariant for VariantStructVariantSer {
    type Ok = Variant;
    type Error = VariantSerError;
    fn serialize_field<T: ?Sized + Serialize>(
        &mut self,
        key: &'static str,
        value: &T,
    ) -> Result<(), VariantSerError> {
        let v = value.serialize(VariantSerializer)?;
        self.dict.set(key, &v);
        Ok(())
    }
    fn end(self) -> Result<Variant, VariantSerError> {
        let mut outer = VarDictionary::new();
        outer.set(self.variant_name, &self.dict.to_variant());
        Ok(outer.to_variant())
    }
}

// =============================================================================
// v0.6.0 Composition Packet Solver & Near-Field Refinement Helpers (WP-060-O + WP-060-S)
// =============================================================================

struct SolvedCompositionV6 {
    composition: CapitalCompositionResult,
    waterfronts: Vec<SolvedWaterfront>,
    arcade_digest_hex: String,
    habitat_exclusions_xz: Vec<[f64; 4]>,
    hlod_clusters: Vec<HlodClusterV6>,
    packet_hash: String,
}

#[derive(Debug, Clone)]
struct HlodAssetBatchV6 {
    entry_id: String,
    placement_ids: Vec<String>,
}

#[derive(Debug, Clone)]
struct HlodClusterV6 {
    cluster_id: String,
    kind: String,
    block_id: String,
    district_id: String,
    bounds_xz: [f64; 4],
    center_xyz: [f64; 3],
    radius_m: f64,
    elevation_band_m: [f64; 2],
    roof_palette: String,
    wall_palette: String,
    building_count: usize,
    unique_asset_ids: Vec<String>,
    asset_batches: Vec<HlodAssetBatchV6>,
    lod_distances_m: [f64; 4],
    skyline_protected: bool,
}

/// Unified pure-Rust v0.6.0 composition assembly powered directly by `WP-060-O`'s
/// `seed_core::relief::pipeline::solve_capital_composition`.
fn solve_composition_v6_internal(
    comp: &CompositionSpec,
    seed: u64,
) -> Result<SolvedCompositionV6, String> {
    // 1. Authoritative master v0.6.0 capital composition solve (`WP-060-O`):
    //    RockFormationField -> Climbing Streets & Waterfront -> 26 Urban Blocks / 294 Roof-Sea
    //    Buildings -> 11 Vaulted Arcade Runs -> 52-Structure Citadel Crown (L17/L18/L20 locked) ->
    //    Ecological Habitat Communities & Outcrops (0 road-boulder intrusions) -> Dynamic Horizon
    //    Exclusions & Superseded Legacy Terraces.
    let composition = solve_capital_composition(comp, seed)
        .map_err(|e| format!("solve_capital_composition failed: {e}"))?;

    // 2. Preserve primary capital waterfront first; solve any secondary waterfront domains if present.
    let mut waterfronts: Vec<SolvedWaterfront> = Vec::with_capacity(comp.waterfronts.len().max(1));
    waterfronts.push(composition.waterfront.clone());
    let mut extra_waterfronts: Vec<SolvedWaterfront> = Vec::new();
    for wf in &comp.waterfronts {
        if wf.id == composition.waterfront.waterfront_id {
            continue;
        }
        let mut shoreline = ShorelineSpec::from_waterfront_domain(wf);
        shoreline.protected_volumes = comp.protected_volumes.clone();
        let solved_wf = solve_waterfront(wf, &shoreline, &composition.climbing_streets)
            .map_err(|e| format!("waterfront '{}' solve failed: {e}", wf.id))?;
        extra_waterfronts.push(solved_wf);
    }
    extra_waterfronts.sort_by(|a, b| a.waterfront_id.cmp(&b.waterfront_id));
    waterfronts.extend(extra_waterfronts);

    // 3. Authoritative arcade digest across corridor + Citadel vaulted plinth runs.
    let arcade_digest = arcade_runs_digest(&composition.arcade_runs);
    let arcade_digest_hex = digest_to_hex(&arcade_digest);

    // 4. Unified canonical real-AABB habitat exclusions (blocks, buildings, citadel, quays,
    //    protected volumes, plus any authored habitat-zone explicit exclusions).
    let mut habitat_exclusions_xz: Vec<[f64; 4]> =
        Vec::with_capacity(composition.habitat_exclusions.len() + comp.habitat_communities.len());
    for reg in &composition.habitat_exclusions {
        habitat_exclusions_xz.push(reg.bounds_xz);
    }
    for zone in &comp.habitat_communities {
        habitat_exclusions_xz.extend_from_slice(&zone.aabb_exclusions_xz);
    }
    canonicalize_aabb_list(&mut habitat_exclusions_xz);

    // 5. Block-level & 52-structure Citadel HLOD clusters with deduplicated MultiMesh batches.
    let hlod_clusters = build_hlod_clusters(
        comp, &composition.urban_blocks, &composition.horizon_exclusions, &composition.citadel,
    );

    // 6. Canonical order-invariant SHA-256 packet hash over the unified WP-060-O composition
    //    digest, waterfronts, exclusions, and HLOD clusters.
    let packet_hash = compute_v6_composition_packet_hash(
        seed,
        comp,
        &composition,
        &waterfronts,
        &habitat_exclusions_xz,
        &hlod_clusters,
    );

    Ok(SolvedCompositionV6 {
        composition,
        waterfronts,
        arcade_digest_hex,
        habitat_exclusions_xz,
        hlod_clusters,
        packet_hash,
    })
}

fn parse_composition_spec_variant(v: &Variant) -> Result<CompositionSpec, String> {
    if let Ok(gs) = v.try_to::<GString>() {
        let raw = gs.to_string();
        if raw.trim().is_empty() {
            return Err("composition spec JSON string is empty".to_string());
        }
        return CompositionSpec::from_json_str(&raw)
            .map_err(|e| format!("invalid v6 CompositionSpec JSON: {e}"));
    }
    if let Ok(dict) = v.try_to::<VarDictionary>() {
        let json_val = dict_to_json_value(&dict);
        let spec: CompositionSpec = serde_json::from_value(json_val)
            .map_err(|e| format!("invalid v6 CompositionSpec Dictionary: {e}"))?;
        spec.validate()
            .map_err(|e| format!("v6 CompositionSpec validation failed: {e}"))?;
        return Ok(spec);
    }
    Err("build_composition_packet expects a CompositionSpec JSON String or Dictionary".to_string())
}

fn variant_to_json_value(val: &Variant) -> Value {
    match val.get_type() {
        VariantType::NIL => Value::Null,
        VariantType::BOOL => Value::Bool(val.try_to::<bool>().unwrap_or(false)),
        VariantType::INT => Value::from(val.try_to::<i64>().unwrap_or(0)),
        VariantType::FLOAT => {
            let f = val.try_to::<f64>().unwrap_or(0.0);
            // Godot's `JSON.parse_string()` parses all JSON numbers as `FLOAT` (e.g. `2.0`).
            // Emit exact integral floats as JSON integers so `serde_json` accepts them for
            // both integer (`u8`/`u32`/`i64`) and floating-point (`f32`/`f64`) schema fields.
            if f.is_finite()
                && f.fract() == 0.0
                && f >= (i64::MIN as f64)
                && f <= ((i64::MAX - 1024) as f64)
            {
                Value::from(f as i64)
            } else {
                serde_json::Number::from_f64(f)
                    .map(Value::Number)
                    .unwrap_or(Value::Null)
            }
        }
        VariantType::STRING | VariantType::STRING_NAME => {
            Value::String(val.try_to::<GString>().map(|s| s.to_string()).unwrap_or_default())
        }
        VariantType::VECTOR2 => {
            let v2 = val.try_to::<Vector2>().unwrap_or(Vector2::ZERO);
            Value::Array(vec![
                Value::from(f64::from(v2.x)),
                Value::from(f64::from(v2.y)),
            ])
        }
        VariantType::VECTOR3 => {
            let v3 = val.try_to::<Vector3>().unwrap_or(Vector3::ZERO);
            Value::Array(vec![
                Value::from(f64::from(v3.x)),
                Value::from(f64::from(v3.y)),
                Value::from(f64::from(v3.z)),
            ])
        }
        VariantType::ARRAY => {
            let arr = val.try_to::<VarArray>().unwrap_or_default();
            let mut out = Vec::with_capacity(arr.len());
            for item in arr.iter_shared() {
                out.push(variant_to_json_value(&item));
            }
            Value::Array(out)
        }
        VariantType::DICTIONARY => {
            let d = val.try_to::<VarDictionary>().unwrap_or_default();
            dict_to_json_value(&d)
        }
        VariantType::PACKED_FLOAT32_ARRAY => {
            let arr = val.try_to::<PackedFloat32Array>().unwrap_or_default();
            Value::Array(arr.as_slice().iter().map(|&f| Value::from(f64::from(f))).collect())
        }
        VariantType::PACKED_FLOAT64_ARRAY => {
            let arr = val.try_to::<PackedFloat64Array>().unwrap_or_default();
            Value::Array(arr.as_slice().iter().map(|&f| Value::from(f)).collect())
        }
        VariantType::PACKED_INT32_ARRAY => {
            let arr = val.try_to::<PackedInt32Array>().unwrap_or_default();
            Value::Array(arr.as_slice().iter().map(|&i| Value::from(i)).collect())
        }
        VariantType::PACKED_STRING_ARRAY => {
            let arr = val.try_to::<PackedStringArray>().unwrap_or_default();
            Value::Array(arr.as_slice().iter().map(|s| Value::String(s.to_string())).collect())
        }
        _ => Value::String(val.to_string()),
    }
}

fn dict_to_json_value(dict: &VarDictionary) -> Value {
    let mut map = Map::new();
    for (k, v) in dict.iter_shared() {
        let key_str = k
            .try_to::<GString>()
            .map(|s| s.to_string())
            .unwrap_or_else(|_| k.to_string());
        map.insert(key_str, variant_to_json_value(&v));
    }
    Value::Object(map)
}

fn build_hlod_clusters(
    comp: &CompositionSpec,
    urban: &UrbanBlocksSolution,
    exclusions: &[HorizonExclusionZone],
    crown: &SolvedCitadelCluster,
) -> Vec<HlodClusterV6> {
    let mut clusters: Vec<HlodClusterV6> = Vec::with_capacity(
        urban.blocks.len() + comp.citadel_clusters.len().max(1),
    );
    let block_poly_by_id: BTreeMap<&str, &Vec<[f64; 2]>> = comp
        .urban_blocks
        .iter()
        .map(|b| (b.id.as_str(), &b.polygon_xz))
        .collect();
    let block_bounds_by_id: BTreeMap<&str, [f64; 4]> = exclusions
        .iter()
        .filter_map(|ez| {
            ez.id
                .strip_prefix("v06_blk_")
                .map(|bid| (bid, ez.bounds_xz))
        })
        .collect();

    for blk in &urban.blocks {
        let mut min_x = f64::INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        let mut min_y = blk.elevation_band_m[0];
        let mut max_y = blk.elevation_band_m[1];

        if let Some(poly) = block_poly_by_id.get(blk.block_id.as_str()) {
            for p in *poly {
                min_x = min_x.min(p[0]);
                min_z = min_z.min(p[1]);
                max_x = max_x.max(p[0]);
                max_z = max_z.max(p[1]);
            }
        } else if let Some(&b) = block_bounds_by_id.get(blk.block_id.as_str()) {
            min_x = min_x.min(b[0]);
            min_z = min_z.min(b[1]);
            max_x = max_x.max(b[2]);
            max_z = max_z.max(b[3]);
        }

        let mut grouped: BTreeMap<String, Vec<String>> = BTreeMap::new();
        for bld in &blk.buildings {
            for fp in &bld.envelope.footprint_xz {
                min_x = min_x.min(fp[0]);
                min_z = min_z.min(fp[1]);
                max_x = max_x.max(fp[0]);
                max_z = max_z.max(fp[1]);
            }
            min_y = min_y.min(bld.envelope.floor_y_m);
            max_y = max_y.max(bld.envelope.ridge_y_m);
            grouped
                .entry(bld.envelope.entry_id.clone())
                .or_default()
                .push(bld.envelope.placement_id.clone());
        }
        if !min_x.is_finite() {
            min_x = 0.0;
            max_x = 16.0;
            min_z = 0.0;
            max_z = 16.0;
        }
        let cx = 0.5 * (min_x + max_x);
        let cy = 0.5 * (min_y + max_y);
        let cz = 0.5 * (min_z + max_z);
        let radius_m = (0.5 * (max_x - min_x)).hypot(0.5 * (max_z - min_z)).max(4.0);

        let mut unique_asset_ids: Vec<String> = Vec::with_capacity(grouped.len());
        let mut asset_batches: Vec<HlodAssetBatchV6> = Vec::with_capacity(grouped.len());
        for (entry_id, mut pids) in grouped {
            pids.sort();
            unique_asset_ids.push(entry_id.clone());
            asset_batches.push(HlodAssetBatchV6 {
                entry_id,
                placement_ids: pids,
            });
        }

        clusters.push(HlodClusterV6 {
            cluster_id: format!("hlod_block_{}", blk.block_id),
            kind: "urban_block".to_string(),
            block_id: blk.block_id.clone(),
            district_id: blk.district_id.clone(),
            bounds_xz: [min_x, min_z, max_x, max_z],
            center_xyz: [cx, cy, cz],
            radius_m,
            elevation_band_m: [min_y, max_y],
            roof_palette: blk.roof_palette.clone(),
            wall_palette: blk.wall_palette.clone(),
            building_count: blk.buildings.len(),
            unique_asset_ids,
            asset_batches,
            lod_distances_m: [60.0, 180.0, 600.0, 2500.0],
            skyline_protected: blk.district_id.contains("acropolis")
                || blk.district_id.contains("citadel"),
        });
    }

    // Primary solved Citadel Crown cluster (`WP-060-O`, all 52 structures across 4 tiers).
    {
        let cit = crown;
        let mut min_x = cit.bounds_xz[0];
        let mut min_z = cit.bounds_xz[1];
        let mut max_x = cit.bounds_xz[2];
        let mut max_z = cit.bounds_xz[3];
        let mut min_y = f64::INFINITY;
        let mut max_y = cit
            .crown_height_target_m
            .max(cit.frustum_audit.crown_peak_y_m);
        let mut grouped: BTreeMap<String, Vec<String>> = BTreeMap::new();
        for st in &cit.structures {
            min_x = min_x.min(st.aabb_min_xyz[0]);
            min_z = min_z.min(st.aabb_min_xyz[2]);
            max_x = max_x.max(st.aabb_max_xyz[0]);
            max_z = max_z.max(st.aabb_max_xyz[2]);
            min_y = min_y.min(st.base_y_m);
            max_y = max_y.max(st.peak_y_m);
            grouped
                .entry(st.asset_id.clone())
                .or_default()
                .push(st.id.clone());
        }
        if !min_y.is_finite() {
            min_y = 56.0;
        }
        let cx = 0.5 * (min_x + max_x);
        let cy = 0.5 * (min_y + max_y);
        let cz = 0.5 * (min_z + max_z);
        let radius_m = (0.5 * (max_x - min_x)).hypot(0.5 * (max_z - min_z)).max(16.0);
        let mut unique_asset_ids: Vec<String> = Vec::with_capacity(grouped.len());
        let mut asset_batches: Vec<HlodAssetBatchV6> = Vec::with_capacity(grouped.len());
        for (entry_id, mut pids) in grouped {
            pids.sort();
            unique_asset_ids.push(entry_id.clone());
            asset_batches.push(HlodAssetBatchV6 {
                entry_id,
                placement_ids: pids,
            });
        }
        clusters.push(HlodClusterV6 {
            cluster_id: format!("hlod_citadel_{}", cit.cluster_id),
            kind: "citadel_cluster".to_string(),
            block_id: cit.cluster_id.clone(),
            district_id: "dist_acropolis_citadel".to_string(),
            bounds_xz: [min_x, min_z, max_x, max_z],
            center_xyz: [cx, cy, cz],
            radius_m,
            elevation_band_m: [min_y, max_y],
            roof_palette: cit.spire_palette.clone(),
            wall_palette: cit.stone_palette.clone(),
            building_count: cit.structures.len(),
            unique_asset_ids,
            asset_batches,
            lod_distances_m: [60.0, 180.0, 600.0, 2600.0],
            skyline_protected: true,
        });
    }

    // Any secondary non-primary citadel clusters authored in custom specs.
    for cit in &comp.citadel_clusters {
        if cit.id == crown.cluster_id {
            continue;
        }
        let mut min_x = f64::INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        let mut min_y = f64::INFINITY;
        let mut max_y = cit.crown_height_target_m;
        let mut grouped: BTreeMap<String, Vec<String>> = BTreeMap::new();
        let mut count = 0usize;

        for lm in &cit.locked_landmarks {
            min_x = min_x.min(lm.position_xyz[0] - 0.5 * lm.envelope_m[0]);
            max_x = max_x.max(lm.position_xyz[0] + 0.5 * lm.envelope_m[0]);
            min_z = min_z.min(lm.position_xyz[2] - 0.5 * lm.envelope_m[2]);
            max_z = max_z.max(lm.position_xyz[2] + 0.5 * lm.envelope_m[2]);
            min_y = min_y.min(lm.position_xyz[1]);
            max_y = max_y.max(lm.position_xyz[1] + lm.envelope_m[1]);
            grouped
                .entry(lm.entry_id.clone())
                .or_default()
                .push(lm.landmark_id.clone());
            count += 1;
        }
        for w in &cit.wings {
            min_x = min_x.min(w.position_xyz[0] - 0.5 * w.size_m[0]);
            max_x = max_x.max(w.position_xyz[0] + 0.5 * w.size_m[0]);
            min_z = min_z.min(w.position_xyz[2] - 0.5 * w.size_m[2]);
            max_z = max_z.max(w.position_xyz[2] + 0.5 * w.size_m[2]);
            min_y = min_y.min(w.position_xyz[1]);
            max_y = max_y.max(w.position_xyz[1] + w.size_m[1]);
            grouped
                .entry(w.asset_id.clone())
                .or_default()
                .push(w.id.clone());
            count += 1;
        }
        for tw in &cit.secondary_towers {
            min_x = min_x.min(tw.position_xyz[0] - tw.base_radius_m);
            max_x = max_x.max(tw.position_xyz[0] + tw.base_radius_m);
            min_z = min_z.min(tw.position_xyz[2] - tw.base_radius_m);
            max_z = max_z.max(tw.position_xyz[2] + tw.base_radius_m);
            min_y = min_y.min(tw.position_xyz[1]);
            max_y = max_y.max(tw.position_xyz[1] + tw.height_m);
            grouped
                .entry(tw.asset_id.clone())
                .or_default()
                .push(tw.id.clone());
            count += 1;
        }

        if !min_x.is_finite() {
            min_x = 120.0;
            max_x = 600.0;
            min_z = -1260.0;
            max_z = -1030.0;
            min_y = 136.0;
        }
        let cx = 0.5 * (min_x + max_x);
        let cy = 0.5 * (min_y + max_y);
        let cz = 0.5 * (min_z + max_z);
        let radius_m = (0.5 * (max_x - min_x)).hypot(0.5 * (max_z - min_z)).max(16.0);
        let mut unique_asset_ids: Vec<String> = Vec::with_capacity(grouped.len());
        let mut asset_batches: Vec<HlodAssetBatchV6> = Vec::with_capacity(grouped.len());
        for (entry_id, mut pids) in grouped {
            pids.sort();
            unique_asset_ids.push(entry_id.clone());
            asset_batches.push(HlodAssetBatchV6 {
                entry_id,
                placement_ids: pids,
            });
        }

        clusters.push(HlodClusterV6 {
            cluster_id: format!("hlod_citadel_{}", cit.id),
            kind: "citadel_cluster".to_string(),
            block_id: cit.id.clone(),
            district_id: "dist_acropolis_citadel".to_string(),
            bounds_xz: [min_x, min_z, max_x, max_z],
            center_xyz: [cx, cy, cz],
            radius_m,
            elevation_band_m: [min_y, max_y],
            roof_palette: cit.spire_palette.clone(),
            wall_palette: cit.stone_palette.clone(),
            building_count: count,
            unique_asset_ids,
            asset_batches,
            lod_distances_m: [60.0, 180.0, 600.0, 2600.0],
            skyline_protected: true,
        });
    }

    clusters.sort_by(|a, b| a.cluster_id.cmp(&b.cluster_id));
    clusters
}

fn compute_v6_composition_packet_hash(
    seed: u64,
    comp: &CompositionSpec,
    cap: &CapitalCompositionResult,
    waterfronts: &[SolvedWaterfront],
    habitat_exclusions_xz: &[[f64; 4]],
    hlod_clusters: &[HlodClusterV6],
) -> String {
    let mut h = Sha256::new();
    h.update(b"SEED_COMPOSITION_PACKET_V6\0");
    h.update(&V06_GENERATOR_VERSION.to_le_bytes());
    h.update(&seed.to_le_bytes());
    h.update(&comp.canonical_digest());
    h.update(&cap.digest);
    h.update(&(waterfronts.len() as u32).to_le_bytes());
    for wf in waterfronts {
        h.update(&wf.canonical_digest());
    }
    h.update(&(habitat_exclusions_xz.len() as u32).to_le_bytes());
    for ex in habitat_exclusions_xz {
        for &c in ex {
            h.update(&((c * 1000.0).round() as i64).to_le_bytes());
        }
    }
    h.update(&(hlod_clusters.len() as u32).to_le_bytes());
    for cl in hlod_clusters {
        h.update(&(cl.cluster_id.len() as u32).to_le_bytes());
        h.update(cl.cluster_id.as_bytes());
        h.update(&(cl.building_count as u32).to_le_bytes());
        h.update(&(cl.unique_asset_ids.len() as u32).to_le_bytes());
        for aid in &cl.unique_asset_ids {
            h.update(&(aid.len() as u32).to_le_bytes());
            h.update(aid.as_bytes());
        }
    }
    digest_to_hex(&h.finalize())
}

fn hash_habitat_instances(instances: &[seed_core::relief::HabitatInstance]) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(b"SEED_HAB_COMM_V6\0");
    h.update(&(instances.len() as u64).to_le_bytes());
    for inst in instances {
        h.update(&inst.instance_id.to_le_bytes());
        h.update(&inst.position_q[0].0.to_le_bytes());
        h.update(&inst.position_q[1].0.to_le_bytes());
        h.update(&inst.position_q[2].0.to_le_bytes());
        h.update(&(inst.entry_id.len() as u32).to_le_bytes());
        h.update(inst.entry_id.as_bytes());
    }
    h.finalize()
}

fn build_feature_hints_from_composition(comp: &CompositionSpec) -> Vec<FeatureEdgeHint> {
    let mut hints = Vec::with_capacity(comp.street_frontages.len() + comp.arcade_walls.len());
    for st in &comp.street_frontages {
        if st.polyline_xz.len() >= 2 {
            hints.push(FeatureEdgeHint {
                kind: BoundaryFeatureKind::StreetCurb,
                polyline_xz: st.polyline_xz.clone(),
                influence_radius_m: (st.width_m as f32 * 0.6).clamp(2.5, 10.0),
                salience_boost_m: 0.35,
            });
        }
    }
    for wall in &comp.arcade_walls {
        if wall.polyline_xz.len() >= 2 {
            hints.push(FeatureEdgeHint {
                kind: BoundaryFeatureKind::CliffEdge,
                polyline_xz: wall.polyline_xz.clone(),
                influence_radius_m: 4.5,
                salience_boost_m: 0.55,
            });
        }
    }
    hints
}

// Both solvers must use the same draw contract. Never pair v7 bearing data with
// centers, catalogue IDs or batch bounds taken from a second v6 solve.
fn write_urban_geometry(
    d: &mut VarDictionary,
    comp: &CompositionSpec,
    urban: &UrbanBlocksSolution,
    buildings: &[SolvedBuildingEnvelope],
    exclusions: &[HorizonExclusionZone],
) {
    // Solved urban blocks (26 terraced blocks enriched with source polygon_xz or resolved bounds)
    let block_poly_by_id: BTreeMap<&str, &Vec<[f64; 2]>> = comp
        .urban_blocks
        .iter()
        .map(|b| (b.id.as_str(), &b.polygon_xz))
        .collect();
    let block_bounds_by_id: BTreeMap<&str, [f64; 4]> = exclusions
        .iter()
        .filter_map(|ez| {
            ez.id
                .strip_prefix("v06_blk_")
                .map(|bid| (bid, ez.bounds_xz))
        })
        .collect();
    let mut blocks_arr = VarArray::new();
    for blk in &urban.blocks {
        let mut bd = VarDictionary::new();
        bd.set("block_id", &GString::from(blk.block_id.as_str()));
        bd.set("district_id", &GString::from(blk.district_id.as_str()));
        bd.set("is_rowhouse_block", blk.is_rowhouse_block);
        bd.set("side_gap_m", blk.side_gap_m);
        bd.set("elevation_band_m", &f64_slice_to_var_array(&blk.elevation_band_m));
        bd.set("roof_palette", &GString::from(blk.roof_palette.as_str()));
        bd.set("wall_palette", &GString::from(blk.wall_palette.as_str()));
        bd.set("block_frontage_coverage_01", f64::from(blk.block_frontage_coverage_01));
        bd.set("roof_coverage_01", f64::from(blk.roof_coverage_01));
        bd.set("courtyard_area_m2", blk.courtyard_area_m2);
        bd.set("unassigned_void_area_m2", blk.unassigned_void_area_m2);
        bd.set("building_count", blk.buildings.len() as i64);
        bd.set("winning_j", blk.winning_score.total_j);
        bd.set("hlod_cluster_id", &GString::from(format!("hlod_block_{}", blk.block_id).as_str()));
        if let Some(poly) = block_poly_by_id.get(blk.block_id.as_str()) {
            bd.set("polygon_xz", &poly_xz_to_var_array(poly));
        } else if let Some(&b) = block_bounds_by_id.get(blk.block_id.as_str()) {
            let rect = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
            bd.set("polygon_xz", &poly_xz_to_var_array(&rect));
        }
        if let Some(ref cpoly) = blk.courtyard_polygon_xz {
            bd.set("courtyard_polygon_xz", &poly_xz_to_var_array(cpoly));
        }
        let mut pids = VarArray::new();
        for b in &blk.buildings {
            pids.push(&GString::from(b.envelope.placement_id.as_str()).to_variant());
        }
        bd.set("building_ids", &pids);
        blocks_arr.push(&bd.to_variant());
    }
    d.set("blocks", &blocks_arr);

    // Keep centers, uniform scales, and catalogue bounds on both render paths.
    let mut buildings_arr = VarArray::new();
    for bld in buildings {
        let mut bd = VarDictionary::new();
        bd.set("placement_id", &GString::from(bld.envelope.placement_id.as_str()));
        bd.set("block_id", &GString::from(bld.envelope.block_id.as_str()));
        bd.set("district_id", &GString::from(bld.district_id.as_str()));
        bd.set("entry_id", &GString::from(bld.envelope.entry_id.as_str()));
        bd.set("street_edge_id", &GString::from(bld.envelope.street_edge_id.as_str()));
        bd.set("typology", &GString::from(format!("{:?}", bld.typology).to_ascii_lowercase().as_str()));
        bd.set("roof_form", &GString::from(format!("{:?}", bld.roof_form).to_ascii_lowercase().as_str()));
        bd.set("footprint_xz", &poly_xz_to_var_array(&bld.envelope.footprint_xz));
        let ctr = polygon_centroid_xz(&bld.envelope.footprint_xz);
        bd.set("center_xz", &f64_slice_to_var_array(&ctr));
        bd.set("floor_y_m", bld.envelope.floor_y_m);
        bd.set("eave_y_m", bld.envelope.eave_y_m);
        bd.set("ridge_y_m", bld.envelope.ridge_y_m);
        bd.set("entrance_xyz", &f64_slice_to_var_array(&bld.envelope.entrance_xyz));
        bd.set("yaw_deg", bld.yaw_deg);
        bd.set("ridge_direction_xz", &f64_slice_to_var_array(&bld.ridge_direction_xz));
        bd.set("catalog_bounds_m", &f64_slice_to_var_array(&bld.catalog_bounds_m));
        bd.set("uniform_scale", bld.uniform_scale);
        bd.set("facade_width_m", bld.facade_width_m);
        bd.set("depth_m", bld.depth_m);
        bd.set("storeys", i64::from(bld.storeys));
        bd.set("terrace_step_index", i64::from(bld.terrace_step_index));
        bd.set("foundation_depth_m", bld.foundation_depth_m);
        bd.set("roof_palette", &GString::from(bld.roof_palette.as_str()));
        bd.set("wall_palette", &GString::from(bld.wall_palette.as_str()));
        bd.set("lod_group", i64::from(bld.envelope.lod_group));
        buildings_arr.push(&bd.to_variant());
    }
    d.set("buildings", &buildings_arr);
}

fn write_hlod_clusters(d: &mut VarDictionary, clusters: &[HlodClusterV6]) {
    // HLOD clusters (block-level & 52-structure Citadel MultiMesh batches)
    let mut hlod_arr = VarArray::new();
    for cl in clusters {
        let mut cd = VarDictionary::new();
        cd.set("cluster_id", &GString::from(cl.cluster_id.as_str()));
        cd.set("kind", &GString::from(cl.kind.as_str()));
        cd.set("block_id", &GString::from(cl.block_id.as_str()));
        cd.set("district_id", &GString::from(cl.district_id.as_str()));
        cd.set("bounds_xz", &f64_slice_to_var_array(&cl.bounds_xz));
        cd.set("center_xyz", &f64_slice_to_var_array(&cl.center_xyz));
        cd.set("radius_m", cl.radius_m);
        cd.set("elevation_band_m", &f64_slice_to_var_array(&cl.elevation_band_m));
        cd.set("roof_palette", &GString::from(cl.roof_palette.as_str()));
        cd.set("wall_palette", &GString::from(cl.wall_palette.as_str()));
        cd.set("building_count", cl.building_count as i64);
        cd.set("lod_distances_m", &f64_slice_to_var_array(&cl.lod_distances_m));
        cd.set("skyline_protected", cl.skyline_protected);

        let mut u_assets = VarArray::new();
        for aid in &cl.unique_asset_ids {
            u_assets.push(&GString::from(aid.as_str()).to_variant());
        }
        cd.set("unique_asset_ids", &u_assets);

        let mut batches = VarArray::new();
        for batch in &cl.asset_batches {
            let mut bd = VarDictionary::new();
            bd.set("entry_id", &GString::from(batch.entry_id.as_str()));
            bd.set("instance_count", batch.placement_ids.len() as i64);
            let mut pids = VarArray::new();
            for pid in &batch.placement_ids {
                pids.push(&GString::from(pid.as_str()).to_variant());
            }
            bd.set("placement_ids", &pids);
            batches.push(&bd.to_variant());
        }
        cd.set("asset_batches", &batches);
        hlod_arr.push(&cd.to_variant());
    }
    d.set("hlod_clusters", &hlod_arr);
}

fn composition_packet_to_dict(
    comp: &CompositionSpec,
    solved: &SolvedCompositionV6,
    seed: i64,
    relief_v5_configured: bool,
    build_ms: f64,
) -> VarDictionary {
    let cap = &solved.composition;
    let mut d = VarDictionary::new();
    d.set("ok", true);
    d.set("error", "");
    d.set("schema_version", i64::from(V06_GENERATOR_VERSION));
    d.set("generator_version", i64::from(V06_GENERATOR_VERSION));
    d.set("base_generator_version", i64::from(comp.base_generator_version));
    d.set("region_id", &GString::from(comp.region_id.as_str()));
    d.set("seed", seed);
    d.set("packet_hash", &GString::from(solved.packet_hash.as_str()));
    d.set("composition_digest", &GString::from(cap.digest_hex.as_str()));
    d.set("fallback_v5_ready", true);
    d.set("relief_v5_configured", relief_v5_configured);
    d.set("corridor_bounds_xz", &f64_slice_to_var_array(&comp.corridor_bounds_xz));

    // Districts
    if let Ok(val) = serde_json::to_value(&comp.districts) {
        d.set("districts", &json_value_to_variant(&val));
    }

    write_urban_geometry(
        &mut d, comp, &cap.urban_blocks, &cap.roof_sea_buildings, &cap.horizon_exclusions,
    );

    // Streets (frontages + solved A* climbing StreetGraph nodes/edges + coverage metrics)
    let mut streets_dict = VarDictionary::new();
    if let Ok(val) = serde_json::to_value(&comp.street_frontages) {
        streets_dict.set("frontages", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&cap.climbing_streets.nodes) {
        streets_dict.set("nodes", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&cap.climbing_streets.edges) {
        streets_dict.set("edges", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&cap.urban_blocks.metrics.per_street_coverage) {
        streets_dict.set("coverage", &json_value_to_variant(&val));
    }
    streets_dict.set(
        "core_street_frontage_coverage_01",
        f64::from(cap.urban_blocks.metrics.core_street_frontage_coverage_01),
    );
    d.set("streets", &streets_dict);

    // Waterfront domains + primary capital waterfront convenience mirrors
    let mut wf_dict = VarDictionary::new();
    let mut wf_domains = VarArray::new();
    for wf in &solved.waterfronts {
        let one = solved_waterfront_to_dict(wf);
        wf_domains.push(&one.to_variant());
    }
    wf_dict.set("domains", &wf_domains);
    wf_dict.set("domain_count", solved.waterfronts.len() as i64);
    if let Some(primary) = solved.waterfronts.first() {
        let pdict = solved_waterfront_to_dict(primary);
        for (k, v) in pdict.iter_shared() {
            wf_dict.set(&k, &v);
        }
    }
    d.set("waterfront", &wf_dict);

    // Vaulted arcade retaining wall runs (merged 4 corridor + 7 citadel vaulted plinth runs)
    let mut arcades_arr = VarArray::new();
    let mut max_blank_run_m = 0.0_f64;
    let mut total_arcade_bays = 0_usize;
    let mut total_passable_arches = 0_usize;
    for run in &cap.arcade_runs {
        max_blank_run_m = max_blank_run_m.max(run.metrics.max_contiguous_blank_run_m);
        total_arcade_bays += run.bays.len();
        total_passable_arches += run.metrics.passable_arch_count;
        if let Ok(val) = serde_json::to_value(run) {
            arcades_arr.push(&json_value_to_variant(&val));
        }
    }
    d.set("arcades", &arcades_arr);
    if let Ok(val) = serde_json::to_value(&cap.corridor_arcade_runs) {
        d.set("corridor_arcades", &json_value_to_variant(&val));
    }
    d.set("arcade_digest", &GString::from(solved.arcade_digest_hex.as_str()));

    // Habitat communities, geological outcrops & unified real-AABB exclusions (0 road-boulder intrusions)
    let mut hab_dict = VarDictionary::new();
    let mut excl_arr = VarArray::new();
    for ex in &solved.habitat_exclusions_xz {
        excl_arr.push(&f64_slice_to_var_array(ex).to_variant());
    }
    hab_dict.set("aabb_exclusions_xz", &excl_arr);
    if let Ok(val) = serde_json::to_value(&cap.habitat_exclusions) {
        hab_dict.set("regions", &json_value_to_variant(&val));
    }
    let mut pv_ids = VarArray::new();
    for pv in &comp.protected_volumes {
        pv_ids.push(&GString::from(pv.id.as_str()).to_variant());
    }
    hab_dict.set("protected_volume_ids", &pv_ids);
    let mut corr_ids = VarArray::new();
    for corr in &comp.visual_corridors {
        corr_ids.push(&GString::from(corr.id.as_str()).to_variant());
    }
    hab_dict.set("corridor_ids", &corr_ids);

    let mut comm_arr = VarArray::new();
    let mut total_hab_instances: usize = 0;
    let mut total_rejected_boulders: usize = 0;
    let zone_by_id: BTreeMap<&str, &seed_core::relief::HabitatCommunitySpec> = comp
        .habitat_communities
        .iter()
        .map(|z| (z.id.as_str(), z))
        .collect();
    for hc in &cap.habitat_communities {
        total_hab_instances += hc.instances.len();
        total_rejected_boulders += hc.metrics.rejected_oversized_boulders;
        let mut cd = VarDictionary::new();
        cd.set("community_id", &GString::from(hc.community_id.as_str()));
        cd.set("biome", &GString::from(hc.biome.as_str()));
        cd.set("season_id", &GString::from(hc.season_id.as_str()));
        cd.set("is_garden", hc.is_garden);
        cd.set("instance_count", hc.instances.len() as i64);
        cd.set(
            "instances_digest",
            &GString::from(digest_to_hex(&hash_habitat_instances(&hc.instances)).as_str()),
        );
        if let Some(zspec) = zone_by_id.get(hc.community_id.as_str()) {
            cd.set("dominant_species", &GString::from(zspec.dominant_species.as_str()));
            cd.set("polygon_xz", &poly_xz_to_var_array(&zspec.polygon_xz));
        }
        if let Ok(mval) = serde_json::to_value(&hc.metrics) {
            cd.set("metrics", &json_value_to_variant(&mval));
        }
        comm_arr.push(&cd.to_variant());
    }
    hab_dict.set("communities", &comm_arr);
    hab_dict.set("community_count", cap.habitat_communities.len() as i64);
    hab_dict.set("exclusion_count", solved.habitat_exclusions_xz.len() as i64);
    hab_dict.set("total_habitat_instances", total_hab_instances as i64);
    hab_dict.set("total_rejected_oversized_boulders", total_rejected_boulders as i64);
    hab_dict.set("geological_outcrop_count", cap.geological_outcrops.len() as i64);
    hab_dict.set("road_boulder_intrusions", cap.summary.road_boulder_intrusions as i64);
    d.set("habitat_exclusions", &hab_dict);

    if let Ok(val) = serde_json::to_value(&cap.geological_outcrops) {
        d.set("geological_outcrops", &json_value_to_variant(&val));
    }

    // Geological rock formations & bound outcrop sites
    let mut rf_dict = VarDictionary::new();
    rf_dict.set(
        "digest_hex",
        &GString::from(cap.rock_formations.canonical_digest_hex().as_str()),
    );
    rf_dict.set("formation_count", cap.rock_formations.len() as i64);
    if let Ok(val) = serde_json::to_value(cap.rock_formations.formations()) {
        rf_dict.set("formations", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&cap.outcrop_bindings) {
        rf_dict.set("outcrop_sites", &json_value_to_variant(&val));
    }
    d.set("rock_formations", &rf_dict);

    write_hlod_clusters(&mut d, &solved.hlod_clusters);

    // Solved 52-structure Citadel crown (L17/L18/L20 locked), reconciled Horizon exclusions,
    // superseded legacy terraces, and backwards-compatible spec fields.
    if let Ok(val) = serde_json::to_value(&cap.citadel) {
        d.set("citadel", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&comp.citadel_clusters) {
        d.set("citadel_clusters", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&cap.horizon_exclusions) {
        d.set("horizon_exclusions", &json_value_to_variant(&val));
    }
    let mut superseded_arr = VarArray::new();
    for tid in &cap.superseded_legacy_terraces {
        superseded_arr.push(&GString::from(tid.as_str()).to_variant());
    }
    d.set("superseded_legacy_terraces", &superseded_arr);
    if let Ok(val) = serde_json::to_value(&comp.legacy_terrace_cuts) {
        d.set("legacy_terrace_cuts", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&comp.protected_volumes) {
        d.set("protected_volumes", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&comp.visual_corridors) {
        d.set("visual_corridors", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&comp.asset_envelopes) {
        d.set("asset_envelopes", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&cap.summary) {
        d.set("composition_summary", &json_value_to_variant(&val));
    }

    // Summary metrics (all WP-060-S + WP-060-O acceptance diagnostics)
    let mut summary = VarDictionary::new();
    summary.set("schema_version", i64::from(V06_GENERATOR_VERSION));
    summary.set("block_count", cap.urban_blocks.blocks.len() as i64);
    summary.set("building_count", cap.roof_sea_buildings.len() as i64);
    summary.set("street_count", comp.street_frontages.len() as i64);
    summary.set("street_edge_count", cap.climbing_streets.edges.len() as i64);
    summary.set("waterfront_count", solved.waterfronts.len() as i64);
    summary.set("harbor_to_acropolis_pedestrian_ok", cap.summary.harbor_to_acropolis_pedestrian_ok);
    summary.set("harbor_to_acropolis_cart_ok", cap.summary.harbor_to_acropolis_cart_ok);
    summary.set("hydraulic_ports_preserved", cap.summary.hydraulic_ports_preserved);
    summary.set("corridor_arcade_run_count", cap.summary.corridor_arcade_run_count as i64);
    summary.set("citadel_arcade_plinth_count", cap.summary.citadel_arcade_plinth_count as i64);
    summary.set("arcade_run_count", cap.arcade_runs.len() as i64);
    summary.set("arcade_bay_count", total_arcade_bays as i64);
    summary.set("passable_arch_count", total_passable_arches as i64);
    summary.set("max_arcade_blank_run_m", max_blank_run_m);
    summary.set("habitat_community_count", cap.habitat_communities.len() as i64);
    summary.set("habitat_exclusion_count", solved.habitat_exclusions_xz.len() as i64);
    summary.set("geological_outcrop_instance_count", cap.summary.geological_outcrop_instance_count as i64);
    summary.set("road_boulder_intrusions", cap.summary.road_boulder_intrusions as i64);
    summary.set("rock_formation_count", cap.rock_formations.len() as i64);
    summary.set("outcrop_site_count", cap.outcrop_bindings.len() as i64);
    summary.set("hlod_cluster_count", solved.hlod_clusters.len() as i64);
    summary.set("citadel_cluster_count", comp.citadel_clusters.len() as i64);
    summary.set("citadel_structure_count", cap.summary.citadel_structure_count as i64);
    summary.set("citadel_visible_tier_count", cap.summary.citadel_visible_tier_count as i64);
    summary.set("citadel_h3_vertical_frame_fraction", cap.summary.citadel_h3_vertical_frame_fraction);
    summary.set("citadel_crown_peak_y_m", cap.summary.citadel_crown_peak_y_m);
    summary.set("citadel_l17_visibility_01", cap.summary.citadel_l17_visibility_01);
    summary.set("citadel_l18_crown_visibility_01", cap.summary.citadel_l18_crown_visibility_01);
    summary.set("citadel_l20_crown_visibility_01", cap.summary.citadel_l20_crown_visibility_01);
    summary.set("horizon_exclusion_count", cap.summary.horizon_exclusion_count as i64);
    summary.set("superseded_legacy_terrace_count", cap.summary.superseded_legacy_terrace_count as i64);
    summary.set("duplicate_legacy_terrace_clashes", cap.summary.duplicate_legacy_terrace_clashes as i64);
    summary.set(
        "core_street_frontage_coverage_01",
        f64::from(cap.urban_blocks.metrics.core_street_frontage_coverage_01),
    );
    summary.set(
        "stacked_roof_depth_tiers",
        cap.urban_blocks.metrics.stacked_roof_depth_tiers as i64,
    );
    summary.set(
        "building_overlap_count",
        cap.urban_blocks.metrics.building_overlap_count as i64,
    );
    summary.set("build_ms", build_ms);
    d.set("summary", &summary);
    d.set("build_ms", build_ms);
    d
}

fn solved_waterfront_to_dict(wf: &SolvedWaterfront) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("waterfront_id", &GString::from(wf.waterfront_id.as_str()));
    d.set("water_datum_y_m", wf.water_datum_y_m);
    d.set("digest_hex", &GString::from(wf.canonical_digest_hex().as_str()));
    d.set("harbor_to_acropolis_pedestrian_ok", wf.harbor_to_acropolis_pedestrian_ok);
    d.set("harbor_to_acropolis_cart_ok", wf.harbor_to_acropolis_cart_ok);

    let mut bath = VarDictionary::new();
    bath.set("bounds_xz", &f64_slice_to_var_array(&wf.bathymetry.bounds_xz));
    bath.set("cell_size_m", wf.bathymetry.cell_size_m);
    bath.set("width", i64::from(wf.bathymetry.width));
    bath.set("height", i64::from(wf.bathymetry.height));
    bath.set("water_datum_y_m", wf.bathymetry.water_datum_y_m);
    bath.set("seabed_y_m", &PackedFloat32Array::from(wf.bathymetry.seabed_y_m.as_slice()));
    bath.set("water_depth_m", &PackedFloat32Array::from(wf.bathymetry.water_depth_m.as_slice()));
    bath.set("velocity_x_mps", &PackedFloat32Array::from(wf.bathymetry.velocity_x_mps.as_slice()));
    bath.set("velocity_z_mps", &PackedFloat32Array::from(wf.bathymetry.velocity_z_mps.as_slice()));
    bath.set("foam_01", &PackedFloat32Array::from(wf.bathymetry.foam_01.as_slice()));
    if let Ok(val) = serde_json::to_value(&wf.bathymetry.stats) {
        bath.set("stats", &json_value_to_variant(&val));
    }
    d.set("bathymetry", &bath);

    if let Ok(val) = serde_json::to_value(&wf.quays) {
        d.set("quays", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&wf.stone_piers) {
        d.set("stone_piers", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&wf.bridges) {
        d.set("bridges", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&wf.boat_launch_steps) {
        d.set("boat_launch_steps", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&wf.hydraulic_report) {
        d.set("hydraulic_report", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&wf.reflection_foam) {
        d.set("reflection_foam", &json_value_to_variant(&val));
    }
    d
}

fn normalize_quality_tier(raw: &str) -> &'static str {
    match raw.trim().to_ascii_lowercase().as_str() {
        "low" => "Low",
        "medium" | "med" => "Medium",
        "ultra" => "Ultra",
        _ => "High",
    }
}

fn near_field_radius_for_tier(tier: &str) -> f64 {
    match tier {
        "Low" => 48.0,
        "Medium" => 64.0,
        "Ultra" => 128.0,
        _ => 96.0,
    }
}

fn build_refinement_budget(
    budget_tris: i32,
    tier: &str,
    near_radius_m: f64,
) -> RefinementBudget {
    if budget_tris <= 0 {
        return RefinementBudget::zero_budget();
    }
    let min_voxel = match tier {
        "Low" | "Medium" => 0.25_f32,
        _ => 0.125_f32,
    };
    let hero_r = (near_radius_m as f32 * 0.45).clamp(20.0, 56.0);
    let mid_r = (near_radius_m as f32).clamp(48.0, 128.0);
    RefinementBudget {
        max_triangles: budget_tris as usize,
        min_voxel_size_m: min_voxel,
        max_refined_voxel_size_m: 0.25,
        max_walkable_deviation_m: 0.016,
        distance_bands: vec![
            DistanceResolutionBand {
                max_distance_m: hero_r,
                target_cell_size_m: min_voxel,
            },
            DistanceResolutionBand {
                max_distance_m: mid_r,
                target_cell_size_m: 0.25,
            },
            DistanceResolutionBand {
                max_distance_m: 160.0,
                target_cell_size_m: 0.50,
            },
            DistanceResolutionBand {
                max_distance_m: 300.0,
                target_cell_size_m: 1.00,
            },
        ],
        ..RefinementBudget::default()
    }
}

#[allow(clippy::too_many_arguments)]
fn attach_v6_refinement_metadata(
    d: &mut VarDictionary,
    quality_tier: &str,
    budget_tris: i32,
    refined: bool,
    fallback_used: bool,
    fallback_reason: &str,
    collider_parity_ok: bool,
    report: &RefinementReport,
) {
    let safe_budget = budget_tris.max(0);
    let out_tris = report.output_visual_triangles as i32;
    let in_tris = report.input_visual_triangles as i32;
    let added_tris = (out_tris - in_tris).max(0);
    let remaining_tris = (safe_budget - out_tris).max(0);

    d.set("schema_version", i64::from(V06_GENERATOR_VERSION));
    d.set("quality_tier", quality_tier);
    d.set("refined", refined);
    d.set("fallback_used", fallback_used);
    d.set("fallback_reason", fallback_reason);
    d.set("budget_tris", safe_budget);
    d.set("remaining_budget_tris", remaining_tris);
    d.set("input_visual_triangles", in_tris);
    d.set("output_visual_triangles", out_tris);
    d.set("added_triangles", added_tris);
    d.set("refined_cells", report.refined_cells as i64);
    d.set("refined_cliff_cells", report.refined_cliff_cells as i64);
    d.set("refined_terrace_cells", report.refined_terrace_cells as i64);
    d.set("refined_curb_cells", report.refined_curb_cells as i64);
    d.set("refined_ledge_cells", report.refined_ledge_cells as i64);
    d.set("budget_capped_cells", report.budget_capped_cells as i64);
    d.set("finest_voxel_size_m", f64::from(report.finest_voxel_size_m));
    d.set("max_walkable_deviation_m", f64::from(report.max_walkable_deviation_m));
    d.set("collider_parity_ok", collider_parity_ok);
    d.set("p95_screen_error_before_px", f64::from(report.p95_screen_error_before_px));
    d.set("p95_screen_error_after_px", f64::from(report.p95_screen_error_after_px));

    if let Ok(val) = serde_json::to_value(report) {
        d.set("refinement_report", &json_value_to_variant(&val));
    }
}

fn point_to_aabb_distance_xz(px: f64, pz: f64, aabb: [f64; 4]) -> f64 {
    let dx = if px < aabb[0] {
        aabb[0] - px
    } else if px > aabb[2] {
        px - aabb[2]
    } else {
        0.0
    };
    let dz = if pz < aabb[1] {
        aabb[1] - pz
    } else if pz > aabb[3] {
        pz - aabb[3]
    } else {
        0.0
    };
    dx.hypot(dz)
}

fn aabbs_overlap_xz(a: [f64; 4], b: [f64; 4]) -> bool {
    a[2] >= b[0] && a[0] <= b[2] && a[3] >= b[1] && a[1] <= b[3]
}

fn polygon_centroid_xz(poly: &[[f64; 2]]) -> [f64; 2] {
    if poly.is_empty() {
        return [0.0, 0.0];
    }
    let mut sx = 0.0;
    let mut sz = 0.0;
    for p in poly {
        sx += p[0];
        sz += p[1];
    }
    let inv = 1.0 / (poly.len() as f64);
    [sx * inv, sz * inv]
}

fn canonicalize_aabb_list(list: &mut Vec<[f64; 4]>) {
    list.sort_by(|a, b| {
        a[0].total_cmp(&b[0])
            .then_with(|| a[1].total_cmp(&b[1]))
            .then_with(|| a[2].total_cmp(&b[2]))
            .then_with(|| a[3].total_cmp(&b[3]))
    });
    list.dedup_by(|a, b| {
        (a[0] - b[0]).abs() < 1e-4
            && (a[1] - b[1]).abs() < 1e-4
            && (a[2] - b[2]).abs() < 1e-4
            && (a[3] - b[3]).abs() < 1e-4
    });
}

fn f64_slice_to_var_array(vals: &[f64]) -> VarArray {
    let mut arr = VarArray::new();
    for &v in vals {
        arr.push(&v.to_variant());
    }
    arr
}

fn poly_xz_to_var_array(poly: &[[f64; 2]]) -> VarArray {
    let mut arr = VarArray::new();
    for p in poly {
        arr.push(&f64_slice_to_var_array(p).to_variant());
    }
    arr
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

fn set_atlas_ecology(out: &mut VarDictionary, influence: &Influence, sample: &MultiNoiseSample) {
    let mut biome_weights = VarDictionary::new();
    for biome in MultiBiomeId::ALL {
        biome_weights.set(biome.id_str(), sample.biome_weights[usize::from(biome.code())]);
    }
    out.set("biome_weights", &biome_weights);
    out.set("road_weight", influence.road_weight);
    out.set("scatter_scale", influence.scatter_scale);
    out.set("atlas_wetness", influence.wetness(0.5 * (sample.channels.humidity + 1.0)));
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

// =============================================================================
// v0.7.0 GDExtension Marshaling, Revision Guards & Provenance Helpers (WP-070-S)
// =============================================================================

#[inline]
fn sanitize_f64(v: f64) -> f64 {
    if v.is_finite() { v } else { 0.0 }
}

#[inline]
fn sanitize_f32(v: f32) -> f32 {
    if v.is_finite() { v } else { 0.0 }
}

fn sanitize_f32_slice(vals: &[f32]) -> Vec<f32> {
    vals.iter().map(|&v| sanitize_f32(v)).collect()
}

fn site_revision_to_dict(rev: SiteRevision) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("seed", rev.seed as i64);
    d.set("terrain_revision", rev.terrain_revision as i64);
    d.set("composition_revision", rev.composition_revision as i64);
    d.set("schema_version", i64::from(rev.schema_version));
    d.set("combined_revision", rev.combined_revision_u64() as i64);
    d.set("digest_hex", &GString::from(rev.digest_hex().as_str()));
    d
}

fn v7_error_dict(code: &str, message: &str, site_rev: Option<SiteRevision>) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("ok", false);
    d.set("error_code", &GString::from(code));
    d.set("error", &GString::from(message));
    if let Some(rev) = site_rev {
        d.set("site_revision", &site_revision_to_dict(rev));
        d.set("site_revision_v7", &site_revision_to_dict(rev));
    }
    d
}

fn site_error_to_dict(err: &SiteError, site_rev: Option<SiteRevision>) -> VarDictionary {
    let mut d = v7_error_dict(site_error_code(err), &err.to_string(), site_rev);
    if let SiteError::RevisionMismatch { expected, actual } = err {
        d.set("expected_revision", &site_revision_to_dict(*expected));
        d.set("actual_revision", &site_revision_to_dict(*actual));
    }
    d
}

fn parse_site_revision_dict(dict: &VarDictionary) -> Result<SiteRevision, String> {
    let seed = dict_i64(dict, "seed")
        .ok_or_else(|| "site_revision missing 'seed'".to_string())? as u64;
    let terrain_revision = dict_i64(dict, "terrain_revision")
        .ok_or_else(|| "site_revision missing 'terrain_revision'".to_string())?
        .max(0) as u64;
    let composition_revision = dict_i64(dict, "composition_revision")
        .ok_or_else(|| "site_revision missing 'composition_revision'".to_string())?
        .max(0) as u64;
    let schema_version = dict_i64(dict, "schema_version")
        .unwrap_or(i64::from(V07_SITE_CONTRACT_SCHEMA_VERSION))
        .clamp(0, i64::from(u16::MAX)) as u16;
    let rev = SiteRevision {
        seed,
        terrain_revision,
        composition_revision,
        schema_version,
    };
    rev.validate().map_err(|e| e.to_string())?;
    Ok(rev)
}

fn parse_migration_policy_str(raw: &str) -> TerrainMigrationPolicy {
    match raw.trim().to_ascii_lowercase().as_str() {
        "explicit_migrate" | "explicit_migrate_to_v7" | "migrate" | "migrate_to_v7" => {
            TerrainMigrationPolicy::ExplicitMigrateToV7
        }
        "require_exact" | "require_exact_revision" | "exact" | "strict" => {
            TerrainMigrationPolicy::RequireExactRevision
        }
        _ => TerrainMigrationPolicy::PreserveLegacyRevision,
    }
}

fn parse_saved_world_dict(dict: &VarDictionary) -> Result<SavedWorldTerrainState, String> {
    let json_val = dict_to_json_value(dict);
    if let Ok(parsed) = serde_json::from_value::<SavedWorldTerrainState>(json_val) {
        parsed.validate().map_err(|e| e.to_string())?;
        return Ok(parsed);
    }

    let saved_generator_version = dict_i64(dict, "saved_generator_version")
        .or_else(|| dict_i64(dict, "generator_version"))
        .unwrap_or(6)
        .clamp(1, i64::from(u32::MAX)) as u32;

    let saved_site_revision = dict
        .get("saved_site_revision")
        .or_else(|| dict.get("site_revision"))
        .and_then(|v| v.try_to::<VarDictionary>().ok())
        .map(|d| parse_site_revision_dict(&d))
        .transpose()?;

    let mut plan_digest = [0u8; 32];
    if let Some(hex) = dict_string(dict, "terrain_plan_digest")
        .or_else(|| dict_string(dict, "saved_plan_digest_hex"))
    {
        let bytes = hex.trim().as_bytes();
        if bytes.len() == 64 {
            for i in 0..32 {
                if let Ok(b) = u8::from_str_radix(&hex[i * 2..i * 2 + 2], 16) {
                    plan_digest[i] = b;
                }
            }
        }
    }

    let saved_terrain_revision = if let Some(tr_d) = dict
        .get("saved_terrain_revision")
        .and_then(|v| v.try_to::<VarDictionary>().ok())
    {
        let gen_v = dict_i64(&tr_d, "generator_version")
            .unwrap_or(i64::from(saved_generator_version))
            .clamp(1, i64::from(u32::MAX)) as u32;
        let sp_v = dict_i64(&tr_d, "site_plan_version")
            .unwrap_or(1)
            .clamp(0, i64::from(u32::MAX)) as u32;
        let edit_r = dict_i64(&tr_d, "terrain_edit_revision").unwrap_or(0).max(0) as u64;
        let city_r = dict_i64(&tr_d, "city_layout_revision").unwrap_or(1).max(0) as u64;
        TerrainRevision {
            generator_version: gen_v,
            site_plan_version: sp_v,
            terrain_plan_digest: plan_digest,
            terrain_edit_revision: edit_r,
            city_layout_revision: city_r,
        }
    } else {
        let edit_r = dict_i64(dict, "terrain_edit_revision").unwrap_or(0).max(0) as u64;
        let city_r = dict_i64(dict, "city_layout_revision").unwrap_or(1).max(0) as u64;
        TerrainRevision {
            generator_version: saved_generator_version,
            site_plan_version: 1,
            terrain_plan_digest: plan_digest,
            terrain_edit_revision: edit_r,
            city_layout_revision: city_r,
        }
    };

    let mut preserved_edits: Vec<TerrainEditOp> = Vec::new();
    if let Some(ev) = dict.get("preserved_edits") {
        for ed in parse_dict_list(&ev) {
            if let Ok(op) = parse_terrain_edit_dict(&ed) {
                preserved_edits.push(op);
            }
        }
    }

    let mut entity_anchors: Vec<SavedEntityAnchor> = Vec::new();
    if let Some(arr_v) = dict.get("entity_anchors") {
        for ad in parse_dict_list(&arr_v) {
            let entity_id = dict_string(&ad, "entity_id")
                .or_else(|| dict_string(&ad, "id"))
                .unwrap_or_else(|| format!("entity_{}", entity_anchors.len()));
            let role = dict_string(&ad, "role").unwrap_or_else(|| "npc".to_string());
            let pos = ad
                .get("position_xyz")
                .or_else(|| ad.get("position"))
                .and_then(|v| variant_to_f64_3(&v))
                .unwrap_or([0.0, 0.0, 0.0]);
            let required_clearance_m = dict_f64(&ad, "required_clearance_m")
                .or_else(|| dict_f64(&ad, "clearance_m"))
                .filter(|v| v.is_finite() && *v >= 0.0)
                .unwrap_or(2.0);
            let max_relocation_radius_m = dict_f64(&ad, "max_relocation_radius_m")
                .filter(|v| v.is_finite() && *v >= 0.0)
                .unwrap_or(24.0);
            entity_anchors.push(SavedEntityAnchor {
                entity_id,
                role,
                position_xyz: pos,
                required_clearance_m,
                max_relocation_radius_m,
            });
        }
    }

    let state = SavedWorldTerrainState {
        saved_generator_version,
        saved_terrain_revision,
        saved_site_revision,
        preserved_edits,
        entity_anchors,
    };
    state.validate().map_err(|e| e.to_string())?;
    Ok(state)
}

fn parse_site_options_dict(options: &VarDictionary) -> Result<SiteOptions, String> {
    let mut opts = SiteOptions::default();

    if let Some(seed) = dict_i64(options, "seed").or_else(|| dict_i64(options, "seed_override")) {
        opts.seed_override = Some(seed as u64);
    }
    if let Some(ep) = dict_i64(options, "composition_epoch") {
        opts.composition_epoch = ep.max(0) as u64;
    }
    if let Some(exp_v) = options
        .get("expected_site_revision")
        .or_else(|| options.get("expectedSiteRevision"))
    {
        if let Ok(exp_d) = exp_v.try_to::<VarDictionary>() {
            opts.expected_site_revision = Some(parse_site_revision_dict(&exp_d)?);
        }
    }
    if let Some(et) = dict_i64(options, "expected_terrain_revision") {
        if et > 0 {
            opts.expected_terrain_revision = Some(et as u64);
        }
    }
    if let Some(ec) = dict_i64(options, "expected_composition_revision") {
        if ec > 0 {
            opts.expected_composition_revision = Some(ec as u64);
        }
    }
    if let Some(sw_v) = options
        .get("saved_world")
        .or_else(|| options.get("savedWorld"))
    {
        if let Ok(sw_d) = sw_v.try_to::<VarDictionary>() {
            opts.saved_world = Some(parse_saved_world_dict(&sw_d)?);
        }
    }
    if let Some(mp) = dict_string(options, "migration_policy")
        .or_else(|| dict_string(options, "migrationPolicy"))
    {
        opts.migration_policy = parse_migration_policy_str(&mp);
    }
    if let Some(step_m) = dict_f64(options, "grading_sample_step_m") {
        if !step_m.is_finite() || step_m <= 0.0 {
            return Err("grading_sample_step_m must be finite and > 0".to_string());
        }
        opts.grading_sample_step_q =
            Some(meters_to_q(step_m).map_err(|e| format!("invalid grading_sample_step_m: {e}"))?);
    }
    if let Some(expand) = dict_bool(options, "expand_h3_neighborhood") {
        opts.expand_h3_neighborhood = expand;
    }
    if let Some(strict_seats) = dict_bool(options, "strict_all_building_seats") {
        opts.strict_all_building_seats = strict_seats;
    }
    if let Some(max_seats) = dict_i64(options, "max_building_seats") {
        if max_seats >= 0 {
            opts.max_building_seats = Some(max_seats as usize);
        }
    }
    if let Some(sluice) = dict_f64(options, "sluice_open_fraction")
        .or_else(|| dict_f64(options, "sluice_open_fraction_override"))
    {
        if !sluice.is_finite() || !(0.0..=1.0).contains(&sluice) {
            return Err("sluice_open_fraction must be finite and in [0.0, 1.0]".to_string());
        }
        opts.sluice_open_fraction_override = Some(sluice as f32);
    }
    if let Some(vc_v) = options.get("view_constraints") {
        let jval = variant_to_json_value(&vc_v);
        if let Ok(vcs) = serde_json::from_value::<Vec<ViewConstraint>>(jval) {
            opts.view_constraints = vcs;
        }
    }

    opts.validate().map_err(|e| e.to_string())?;
    Ok(opts)
}

fn parse_surface_tile_options_v7(
    options: &VarDictionary,
    fallback_focus_xyz: Option<[f64; 3]>,
) -> SurfaceTileOptionsV7 {
    let mut opts = SurfaceTileOptionsV7::default();

    if let Some(lod) = dict_i64(options, "lod") {
        opts.lod = Some(lod.clamp(0, 3) as u8);
    }
    if options.contains_key("neighbor_lods") {
        let default_lod = opts.lod.unwrap_or(1);
        opts.neighbor_lods = parse_neighbor_lods_dict(options, default_lod);
    } else {
        opts.neighbor_lods = NeighborLods::default();
    }

    if let Some(exp_v) = options
        .get("expected_site_revision")
        .or_else(|| options.get("expectedSiteRevision"))
    {
        if let Ok(exp_d) = exp_v.try_to::<VarDictionary>() {
            if let Ok(rev) = parse_site_revision_dict(&exp_d) {
                opts.expected_site_revision = Some(rev);
            }
        }
    }

    if let Some(refine) = dict_bool(options, "refine") {
        opts.refine = refine;
    }
    if let Some(budget) = dict_i64(options, "budget_tris") {
        opts.budget_tris = budget.max(0) as usize;
    }
    if let Some(tier) = dict_string(options, "quality_tier") {
        opts.quality_tier = normalize_quality_tier(&tier).to_string();
    }
    opts.focus_pos = options
        .get("focus_pos")
        .or_else(|| options.get("camera_pos"))
        .and_then(|v| variant_to_f64_3(&v))
        .filter(|p| p.iter().all(|c| c.is_finite()))
        .or(fallback_focus_xyz);

    opts.camera_forward = options
        .get("camera_forward")
        .and_then(|v| variant_to_f64_3(&v))
        .filter(|p| p.iter().all(|c| c.is_finite()))
        .map(|p| [p[0] as f32, p[1] as f32, p[2] as f32]);

    if let Some(fov) = dict_f64(options, "fov_y_deg") {
        if fov.is_finite() && (20.0..=120.0).contains(&fov) {
            opts.fov_y_deg = fov as f32;
        }
    }
    if let Some(vh) = dict_f64(options, "viewport_height_px") {
        if vh.is_finite() && vh >= 240.0 {
            opts.viewport_height_px = vh as f32;
        }
    } else if let Some(vs_v) = options.get("viewport_size") {
        if let Ok(v2i) = vs_v.try_to::<Vector2i>() {
            if v2i.y >= 240 {
                opts.viewport_height_px = v2i.y as f32;
            }
        } else if let Some(v2) = variant_to_f64_2(&vs_v) {
            if v2[1].is_finite() && v2[1] >= 240.0 {
                opts.viewport_height_px = v2[1] as f32;
            }
        }
    }

    if let Some(tv) = dict_f64(options, "target_voxel_size_m") {
        if tv.is_finite() && tv >= 0.0625 && tv <= 2.0 {
            opts.target_voxel_size_m = Some(tv as f32);
        }
    }
    if let Some(in_fb) = dict_bool(options, "in_focus_band") {
        opts.in_focus_band = in_fb;
    }
    if let Some(pt) = dict_i64(options, "projected_total_tris") {
        opts.projected_total_tris = pt.max(0) as usize;
    }
    if let Some(ot) = dict_i64(options, "old_tile_tris") {
        opts.old_tile_tris = ot.max(0) as usize;
    }
    opts
}

fn parse_surface_layer_str(raw: &str) -> SurfaceLayer {
    match raw.trim().to_ascii_lowercase().as_str() {
        "natural" | "s0" => SurfaceLayer::Natural,
        "engineered" | "s1" => SurfaceLayer::Engineered,
        "visual" | "s2" => SurfaceLayer::Visual,
        _ => SurfaceLayer::Bearing,
    }
}

fn parse_bearing_probe_dict(dict: &VarDictionary, probe_id: &str) -> Result<BearingProbe, SiteError> {
    let pos_from_vec = dict
        .get("position")
        .or_else(|| dict.get("pos"))
        .and_then(|v| variant_to_f64_3(&v));
    let x_m = dict_f64(dict, "x")
        .or_else(|| dict_f64(dict, "x_m"))
        .or_else(|| pos_from_vec.map(|p| p[0]))
        .ok_or_else(|| SiteError::NonFiniteValue {
            field: format!("{probe_id}.x"),
        })?;
    let z_m = dict_f64(dict, "z")
        .or_else(|| dict_f64(dict, "z_m"))
        .or_else(|| pos_from_vec.map(|p| p[2]))
        .ok_or_else(|| SiteError::NonFiniteValue {
            field: format!("{probe_id}.z"),
        })?;
    let start_y_m = dict_f64(dict, "start_y")
        .or_else(|| dict_f64(dict, "start_y_m"))
        .or_else(|| dict_f64(dict, "y"))
        .or_else(|| pos_from_vec.map(|p| p[1]))
        .ok_or_else(|| SiteError::NonFiniteValue {
            field: format!("{probe_id}.start_y"),
        })?;
    let max_drop_m = dict_f64(dict, "max_drop_m")
        .or_else(|| dict_f64(dict, "max_drop"))
        .unwrap_or(64.0);
    let min_clearance_m = dict_f64(dict, "min_clearance_m")
        .or_else(|| dict_f64(dict, "min_clearance"))
        .unwrap_or(0.0);

    if !x_m.is_finite()
        || !z_m.is_finite()
        || !start_y_m.is_finite()
        || !max_drop_m.is_finite()
        || !min_clearance_m.is_finite()
    {
        return Err(SiteError::NonFiniteValue {
            field: format!("{probe_id}.coords"),
        });
    }

    let layer = dict_string(dict, "layer")
        .map(|s| parse_surface_layer_str(&s))
        .unwrap_or(SurfaceLayer::Bearing);
    let exclude_owner_id = dict_i64(dict, "exclude_owner_id").unwrap_or(0).max(0) as u64;
    let expected_revision = dict_i64(dict, "expected_revision")
        .or_else(|| dict_i64(dict, "combined_revision"))
        .unwrap_or(0)
        .max(0) as u64;

    let x_q = meters_to_q(x_m).map_err(|_| SiteError::NonFiniteValue {
        field: format!("{probe_id}.x"),
    })?;
    let z_q = meters_to_q(z_m).map_err(|_| SiteError::NonFiniteValue {
        field: format!("{probe_id}.z"),
    })?;
    let start_y_q = meters_to_q(start_y_m).map_err(|_| SiteError::NonFiniteValue {
        field: format!("{probe_id}.start_y"),
    })?;
    let max_drop_q = meters_to_q(max_drop_m).map_err(|_| SiteError::NonFiniteValue {
        field: format!("{probe_id}.max_drop_m"),
    })?;
    let min_clearance_q = meters_to_q(min_clearance_m).map_err(|_| SiteError::NonFiniteValue {
        field: format!("{probe_id}.min_clearance_m"),
    })?;

    Ok(BearingProbe {
        x_q,
        z_q,
        start_y_q,
        max_drop_q,
        min_clearance_q,
        layer,
        exclude_owner_id,
        expected_revision,
    })
}

fn bearing_source_label(src: BearingSourceKind) -> &'static str {
    match src {
        BearingSourceKind::NaturalColumn => "natural_column",
        BearingSourceKind::EngineeredColumn => "engineered_column",
        BearingSourceKind::MasonryPlinth => "masonry_plinth",
        BearingSourceKind::ArcadeDeck => "arcade_deck",
        BearingSourceKind::BridgeStructure => "bridge_structure",
        BearingSourceKind::StructuralDeck => "structural_deck",
        BearingSourceKind::MacroFallback => "macro_fallback",
    }
}

fn surface_layer_label(layer: SurfaceLayer) -> &'static str {
    match layer {
        SurfaceLayer::Natural => "natural",
        SurfaceLayer::Engineered => "engineered",
        SurfaceLayer::Bearing => "bearing",
        SurfaceLayer::Visual => "visual",
    }
}

fn surface_class_label(sc: SurfaceClass) -> &'static str {
    match sc {
        SurfaceClass::Bedrock => "bedrock",
        SurfaceClass::Limestone => "limestone",
        SurfaceClass::Basalt => "basalt",
        SurfaceClass::Granite => "granite",
        SurfaceClass::Sandstone => "sandstone",
        SurfaceClass::Shale => "shale",
        SurfaceClass::Scree => "scree",
        SurfaceClass::Soil => "soil",
        SurfaceClass::MeadowGrass => "meadow_grass",
        SurfaceClass::ForestDuff => "forest_duff",
        SurfaceClass::MossRock => "moss_rock",
        SurfaceClass::WetRock => "wet_rock",
        SurfaceClass::Sand => "sand",
        SurfaceClass::AlluvialSilt => "alluvial_silt",
        SurfaceClass::Snow => "snow",
        SurfaceClass::Ice => "ice",
        SurfaceClass::CobblePaving => "cobble_paving",
        SurfaceClass::AshlarMasonry => "ashlar_masonry",
        SurfaceClass::RetainingMasonry => "retaining_masonry",
        SurfaceClass::BridgeMasonry => "bridge_masonry",
        SurfaceClass::PlinthMasonry => "plinth_masonry",
        SurfaceClass::TimberDeck => "timber_deck",
        SurfaceClass::WaterChannelStone => "water_channel_stone",
        SurfaceClass::WaterSurface => "water_surface",
        SurfaceClass::Unknown => "unknown",
    }
}

fn bearing_result_v7_to_dict(
    idx: usize,
    probe_id: &str,
    res: &BearingQueryResultV7,
) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("probe_index", idx as i64);
    d.set("probe_id", &GString::from(probe_id));
    d.set("ok", res.found && res.error.is_none());
    d.set("found", res.found);
    d.set("authoritative_verified", res.authoritative_verified);

    if let Some(hit) = res.hit {
        let is_macro = hit.hit_source == BearingSourceKind::MacroFallback;
        let clear_m = if hit.clearance_above_q == Q::MAX {
            1_000_000.0_f64
        } else {
            sanitize_f64(q_to_meters(hit.clearance_above_q))
        };
        let src_label = bearing_source_label(hit.hit_source);
        d.set("is_macro_fallback", is_macro);
        d.set("bearing_source", src_label);
        d.set("hit_source", src_label);
        d.set("y_m", sanitize_f64(q_to_meters(hit.y_q)));
        d.set("y_q", hit.y_q.0);
        d.set(
            "normal",
            Vector3::new(
                sanitize_f32(hit.normal[0]),
                sanitize_f32(hit.normal[1]),
                sanitize_f32(hit.normal[2]),
            ),
        );
        d.set("material", surface_class_label(hit.material));
        d.set("material_code", i64::from(hit.material.as_u8()));
        d.set("layer", surface_layer_label(hit.layer));
        d.set("owner_id", hit.owner_id as i64);
        d.set("span_index", i32::from(hit.span_index));
        d.set(
            "solid_thickness_m",
            sanitize_f64(q_to_meters(hit.solid_thickness_q)),
        );
        d.set("clearance_above_m", clear_m);
        d.set("revision", hit.revision as i64);
    } else {
        d.set("is_macro_fallback", false);
        d.set("bearing_source", "none");
        d.set("hit_source", "none");
        d.set("y_m", 0.0_f64);
        d.set("y_q", 0_i64);
        d.set("normal", Vector3::UP);
        d.set("material", "unknown");
        d.set("material_code", 0_i64);
        d.set("layer", "bearing");
        d.set("owner_id", 0_i64);
        d.set("span_index", -1_i32);
        d.set("solid_thickness_m", 0.0_f64);
        d.set("clearance_above_m", 0.0_f64);
        d.set("revision", 0_i64);
    }

    if let Some(ref err) = res.error {
        d.set("error_code", site_error_code(err));
        d.set("error", &GString::from(err.to_string().as_str()));
    } else {
        d.set("error_code", "");
        d.set("error", "");
    }
    d
}

fn water_domain_to_dict(wd: &WaterDomain) -> VarDictionary {
    let mut d = VarDictionary::new();
    let bounds = wd.bounds.to_meters();
    let wet_bytes: Vec<u8> = wd.connected_wet_mask.iter().map(|&b| u8::from(b)).collect();
    let blocked_bytes: Vec<u8> = wd
        .cell_states
        .iter()
        .map(|s| u8::from(*s == WaterDomainCellState::StructureBlocked))
        .collect();
    let protected_bytes: Vec<u8> = wd
        .cell_states
        .iter()
        .map(|s| u8::from(*s == WaterDomainCellState::ProtectedFluid))
        .collect();
    let state_bytes: Vec<u8> = wd.cell_states.iter().map(|s| s.as_u8()).collect();

    d.set("domain_id", &GString::from(wd.domain_id.as_str()));
    d.set("schema_version", i64::from(wd.schema_version));
    d.set("site_revision", wd.site_revision as i64);
    d.set("sample_layer", surface_layer_label(wd.sample_layer));
    d.set("bounds_xz", &f64_slice_to_var_array(&bounds));
    d.set("cell_size_m", sanitize_f64(wd.cell_size_m));
    d.set("width", i64::from(wd.width));
    d.set("height", i64::from(wd.height));
    d.set("water_datum_y_m", sanitize_f64(wd.water_datum_y_m));
    d.set("min_water_depth_m", 0.02_f64);
    d.set("wetness_band_width_m", sanitize_f64(f64::from(wd.wetness_band_width_m)));
    d.set("wetness_rise_m", sanitize_f64(f64::from(wd.wetness_rise_m)));
    d.set("shore_foam_width_m", sanitize_f64(f64::from(wd.shore_foam_width_m)));
    d.set(
        "near_shore_refinement_band_m",
        sanitize_f64(f64::from(wd.near_shore_refinement_band_m)),
    );
    d.set(
        "max_absorption_depth_m",
        sanitize_f64(f64::from(wd.max_absorption_depth_m)),
    );
    d.set(
        "domain_digest",
        &GString::from(wd.canonical_digest_hex().as_str()),
    );
    d.set(
        "seabed_y_m",
        &PackedFloat32Array::from(sanitize_f32_slice(&wd.seabed_y_m).as_slice()),
    );
    d.set(
        "water_depth_m",
        &PackedFloat32Array::from(sanitize_f32_slice(&wd.water_depth_m).as_slice()),
    );
    d.set(
        "signed_shore_distance_m",
        &PackedFloat32Array::from(sanitize_f32_slice(&wd.signed_shore_distance_m).as_slice()),
    );
    d.set(
        "wetness_01",
        &PackedFloat32Array::from(sanitize_f32_slice(&wd.wetness_01).as_slice()),
    );
    d.set(
        "shore_foam_01",
        &PackedFloat32Array::from(sanitize_f32_slice(&wd.shore_foam_01).as_slice()),
    );
    d.set(
        "pier_foam_01",
        &PackedFloat32Array::from(sanitize_f32_slice(&wd.pier_foam_01).as_slice()),
    );
    d.set(
        "velocity_x_mps",
        &PackedFloat32Array::from(sanitize_f32_slice(&wd.velocity_x_mps).as_slice()),
    );
    d.set(
        "velocity_z_mps",
        &PackedFloat32Array::from(sanitize_f32_slice(&wd.velocity_z_mps).as_slice()),
    );
    d.set(
        "connected_wet_mask",
        &PackedByteArray::from(wet_bytes.as_slice()),
    );
    d.set(
        "blocked_mask",
        &PackedByteArray::from(blocked_bytes.as_slice()),
    );
    d.set(
        "protected_mask",
        &PackedByteArray::from(protected_bytes.as_slice()),
    );
    d.set("cell_states", &PackedByteArray::from(state_bytes.as_slice()));
    d.set("all_structures_grounded", wd.all_structures_grounded);
    d.set("contour_segment_count", wd.contour_segments.len() as i64);
    if let Ok(val) = serde_json::to_value(&wd.structure_contacts) {
        d.set("structure_contacts", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&wd.stats) {
        d.set("stats", &json_value_to_variant(&val));
    }
    d
}

fn surface_tile_packet_v7_to_dict(
    pkt: &SurfaceTilePacketV7,
    opts: &SurfaceTileOptionsV7,
) -> VarDictionary {
    let mut d = mesh_packet_to_dict(
        &pkt.packet,
        pkt.tile_x,
        pkt.tile_z,
        sanitize_f64(pkt.build_ms),
    );
    attach_v6_refinement_metadata(
        &mut d,
        &opts.quality_tier,
        opts.budget_tris as i32,
        pkt.refined,
        pkt.fallback_used,
        &pkt.fallback_reason,
        pkt.collider_parity_ok,
        &pkt.refinement_report,
    );
    // Upgrade schema_version (5 -> 6 -> 7) & attach unified v0.7 revision, layer, ground cover, and ridge data.
    d.set("schema_version", i64::from(V07_SITE_GENERATOR_VERSION));
    d.set(
        "site_contract_schema_version",
        i64::from(pkt.site_revision.schema_version),
    );
    d.set("generator_version", i64::from(V07_SITE_GENERATOR_VERSION));
    d.set("site_revision", &site_revision_to_dict(pkt.site_revision));
    d.set("site_revision_v7", &site_revision_to_dict(pkt.site_revision));
    d.set(
        "combined_revision",
        pkt.site_revision.combined_revision_u64() as i64,
    );
    d.set("surface_layer", surface_layer_label(pkt.surface_layer));
    d.set(
        "channels_canonicalized_count",
        pkt.channels_canonicalized_count as i64,
    );
    if let Ok(val) = serde_json::to_value(&pkt.center_priority) {
        d.set("refinement_priority", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&pkt.center_ground_cover) {
        d.set("ground_cover_center", &json_value_to_variant(&val));
    }
    if let Ok(val) = serde_json::to_value(&pkt.center_ridge_sample) {
        d.set("ridge_sample_center", &json_value_to_variant(&val));
    }
    let mut stitch_arr = VarArray::new();
    let edge_names = ["west", "east", "north", "south"];
    for (idx, sr) in pkt.stitch_reports.iter().enumerate() {
        let mut sd = VarDictionary::new();
        sd.set("edge", edge_names[idx]);
        sd.set("t_junction_splits", sr.t_junction_splits as i64);
        sd.set(
            "neighbor_border_vertices",
            sr.neighbor_border_vertices as i64,
        );
        sd.set("split_triangles", sr.lod_report.split_triangles as i64);
        sd.set("clamped_vertices", sr.lod_report.clamped_vertices as i64);
        sd.set("skirt_quads", sr.lod_report.skirt_quads as i64);
        sd.set("closure_triangles", sr.lod_report.closure_triangles as i64);
        sd.set(
            "removed_degenerate_triangles",
            sr.lod_report.removed_degenerate_triangles as i64,
        );
        stitch_arr.push(&sd.to_variant());
    }
    d.set("stitch_reports", &stitch_arr);
    d
}

fn site_solution_v7_to_dict(
    spec: &CompositionSpec,
    sol: &SiteSolutionV7,
    build_ms: f64,
) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("ok", true);
    d.set("error", "");
    d.set("error_code", "");
    d.set("schema_version", i64::from(sol.schema_version));
    d.set("generator_version", i64::from(sol.generator_version));
    d.set("region_id", &GString::from(sol.region_id.as_str()));
    d.set("seed", sol.revision.seed as i64);
    d.set("site_revision", &site_revision_to_dict(sol.revision));
    d.set("site_revision_v7", &site_revision_to_dict(sol.revision));
    d.set("combined_revision", sol.combined_revision_u64() as i64);
    d.set("digest", &GString::from(sol.digest_hex.as_str()));
    d.set("digest_hex", &GString::from(sol.digest_hex.as_str()));
    d.set("packet_hash", &GString::from(sol.digest_hex.as_str()));
    d.set(
        "corridor_bounds_xz",
        &f64_slice_to_var_array(&spec.corridor_bounds_xz),
    );
    d.set("build_ms", sanitize_f64(build_ms));

    // Grading plan summary (WP-070-I)
    let mut grading_d = VarDictionary::new();
    grading_d.set(
        "bounds_xz",
        &f64_slice_to_var_array(&sol.grading_plan.bounds.to_meters()),
    );
    grading_d.set(
        "sample_step_m",
        sanitize_f64(sol.grading_plan.config.sample_step_q.to_meters()),
    );
    grading_d.set("node_count", sol.grading_plan.nodes.len() as i64);
    grading_d.set("road_count", sol.grading_plan.roads.len() as i64);
    grading_d.set("parcel_count", sol.grading_plan.parcels.len() as i64);
    grading_d.set(
        "protected_yield_count",
        sol.grading_plan.diagnostics.protected_yields.len() as i64,
    );
    grading_d.set(
        "digest_hex",
        &GString::from(digest_to_hex(&sol.grading_plan.canonical_digest()).as_str()),
    );
    d.set("grading_summary", &grading_d);

    // Export only surveyed frontages and structural decks. Access paths are
    // separate so a renderer never has to guess which block owns an entrance.
    d.set("entrance_approaches", &to_godot_variant(&sol.entrance_approaches));
    let mut streets = VarArray::new();
    for road in &sol.grading_plan.roads {
        if road.layer <= 0 && !road.id.starts_with("st_") && spec.street_frontage_for(&road.id).is_none() {
            continue;
        }
        let mut points = Vec::new();
        let mut ground = Vec::new();
        let mut piers = Vec::new();
        for p in &road.centerline {
            let xyz = p.to_meters();
            points.push(xyz);
            let foot_y = |z| {
                let column = sol.grading_plan.column_spans_at_xz_q(
                    p.x_q, z, SurfaceLayer::Bearing,
                ).ok()?;
                column.as_slice().iter().rev()
                    .find(|s| s.hi_q < p.y_q.saturating_sub(road.deck_thickness_q))
                    .map(|s| s.hi_q.to_meters())
            };
            ground.push(foot_y(p.z_q));
            // The guild walk straddles a lower lane. Seat the columns on its
            // north shoulder at surveyed elevations, clear of the carriageway.
            if road.id == "e_guild_overlook_walk" {
                if let Ok(z) = meters_to_q(xyz[2] - 1.55) {
                    if let Some(y) = foot_y(z) {
                        piers.push([xyz[0], y, z.to_meters()]);
                    }
                }
            }
        }
        let mut rd = VarDictionary::new();
        rd.set("id", &GString::from(road.id.as_str()));
        rd.set("pathXyz", &to_godot_variant(&points));
        rd.set("widthM", road.width_q.to_meters());
        rd.set("deckThicknessM", road.deck_thickness_q.to_meters());
        rd.set("layer", i64::from(road.layer));
        rd.set("kind", &to_godot_variant(&road.kind));
        rd.set("bearingYM", &to_godot_variant(&ground));
        rd.set("pierXyz", &to_godot_variant(&piers));
        streets.push(&rd.to_variant());
    }
    d.set("authored_roads", &streets);

    // The site schema and the desktop rendering protocol evolve separately.
    write_urban_geometry(
        &mut d, spec, &sol.urban_blocks, &sol.urban_blocks.buildings, &sol.horizon_exclusions,
    );
    let clusters = build_hlod_clusters(
        spec, &sol.urban_blocks, &sol.horizon_exclusions, &sol.citadel,
    );
    write_hlod_clusters(&mut d, &clusters);
    d.set("urban_render_version", 7_i64);
    let mut rocks = VarDictionary::new();
    rocks.set("formations", &to_godot_variant(sol.rock_formations.formations()));
    d.set("rock_formations", &rocks);
    d.set("legacy_terrace_cuts", &to_godot_variant(&spec.legacy_terrace_cuts));

    // Streets
    let mut streets_d = VarDictionary::new();
    streets_d.set("nodes", &to_godot_variant(&sol.climbing_streets.nodes));
    streets_d.set("edges", &to_godot_variant(&sol.climbing_streets.edges));
    d.set("streets", &streets_d);

    // Building seats, foundations, shared-wall merges, & bearing graph (WP-070-J)
    d.set("building_seats", &to_godot_variant(&sol.building_seats));
    d.set("foundations", &to_godot_variant(&sol.foundation_plans));
    d.set("rejected_building_seats", &to_godot_variant(&sol.rejected_building_seats));
    d.set("shared_wall_merges", &to_godot_variant(&sol.shared_wall_merges));
    d.set("bearing_graph_report", &to_godot_variant(&sol.bearing_graph_report));
    let mut bg_d = VarDictionary::new();
    bg_d.set("link_count", sol.bearing_graph.links.len() as i64);
    bg_d.set(
        "all_sources_authoritative",
        sol.bearing_graph_report.all_sources_authoritative,
    );
    bg_d.set(
        "digest_hex",
        &GString::from(digest_to_hex(&sol.bearing_graph_report.digest).as_str()),
    );
    d.set("bearing_graph", &bg_d);

    // H3 visibility report (WP-070-K)
    d.set("visibility_report", &to_godot_variant(&sol.visibility_report));

    // Citadel crown & vaulted arcade support (WP-070-L)
    d.set("citadel", &to_godot_variant(&sol.citadel));
    d.set("citadel_support_report", &to_godot_variant(&sol.citadel_support_report));
    d.set("arcade_plinth_report", &to_godot_variant(&sol.arcade_plinth_report));
    d.set("arcades", &to_godot_variant(&sol.arcade_runs));

    // Connected water domain (WP-070-R) & v0.6 waterfront
    d.set("water_domain", &water_domain_to_dict(&sol.water_domain));
    d.set("waterfront", &solved_waterfront_to_dict(&sol.waterfront_v06));

    // Canopy patches, 5-band habitat communities & spatial exclusions (WP-070-N)
    d.set("canopy_patches", &to_godot_variant(&sol.canopy_patches));
    d.set("habitat_exclusions", &to_godot_variant(&sol.habitat_exclusions));
    d.set("geological_outcrops", &to_godot_variant(&sol.geological_outcrops));
    let mut hab_v7_arr = VarArray::new();
    for hc in &sol.habitat_communities_v07 {
        let mut hcd = VarDictionary::new();
        hcd.set("community_id", &GString::from(hc.base.community_id.as_str()));
        hcd.set("biome", &GString::from(hc.base.biome.as_str()));
        hcd.set("strata_instance_count", hc.strata_instances.len() as i64);
        hcd.set("canopy_patch", &to_godot_variant(&hc.canopy_patch));
        hcd.set("metrics", &to_godot_variant(&hc.base.metrics));
        hab_v7_arr.push(&hcd.to_variant());
    }
    d.set("habitat_communities_v07", &hab_v7_arr);

    // Geological ridge anchors (WP-070-Q), surface channels (WP-070-H), refinement profile (WP-070-O)
    d.set("ridge_anchors", &to_godot_variant(&sol.ridge_anchors));
    d.set("surface_channel_probes", &to_godot_variant(&sol.surface_channel_probes));
    d.set("refinement_profile", &to_godot_variant(&sol.refinement_profile));
    d.set("horizon_exclusions", &to_godot_variant(&sol.horizon_exclusions));
    let mut sup_arr = VarArray::new();
    for tid in &sol.superseded_legacy_terraces {
        sup_arr.push(&GString::from(tid.as_str()).to_variant());
    }
    d.set("superseded_legacy_terraces", &sup_arr);

    // Save-compatibility & terrain-revision migration report
    d.set("migration", &to_godot_variant(&sol.migration_report));
    d.set("summary", &to_godot_variant(&sol.summary));
    d
}
