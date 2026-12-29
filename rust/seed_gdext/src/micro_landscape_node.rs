//! Godot `Node` GDExtension bridge exposing `seed_core::micro_landscape` (v0.4)
//! and `seed_core::relief::habitat` (v0.5 multi-tier hillside forest & ecology):
//! - Deterministic causal placement of all 8 micro-landscape diorama archetypes
//! - Real-Catalog Biome Scatter Planner
//! - Continuous world-space terrain stamp delta evaluation (`sample_terrain_delta`)
//! - Canonical catalog ID inventory (`get_diorama_catalog_ids`)
//! - F5/F9 deterministic JSON serialization & digest verification
//! - v0.5.0 deterministic multi-tier habitat tile sampling (`configure_habitat_v5`,
//!   `sample_habitat_tile_v5`) directly backed by `OrographyField` & `ReliefSitePlan`

use std::cell::RefCell;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, mpsc};
use std::thread::{self, JoinHandle};

use godot::prelude::*;
use seed_core::micro_landscape::{
    BiomeScatterItem, CapitalMaskRect, DioramaFluidSource, DioramaInteractableAnchor,
    MicroLandscapeEngine, MicroLandscapeInstance, PropAnchor, StampPrimitive, TerrainDeltaSample,
    TerrainStamp, biome_code_to_str, canonical_landform_recipes, get_all_diorama_catalog_ids,
};
use seed_core::relief::columns::parse_relief_site_plan_v05;
use seed_core::relief::habitat::{
    CANOPY_MAX_SLOPE_DEG, HabitatSamplerConfig, crown_radius_m, estimate_bounds_canopy_coverage_01,
    instance_height_m, sample_habitat, sample_habitat_with_config,
};
use seed_core::relief::orography::{
    OrographyField, WorkerPoolThreadGuard, habitat_pool_worker_cap, unified_worker_budget,
};
use seed_core::relief::types::{
    BoundaryMode, HabitatLayer, HabitatTile, LithologyId, MacroField, ProtectedVolume, Q, ReliefMaterialId,
    ReliefSitePlan, SolidSpan, SpanFlags, SurfaceHit, SurfaceQuery, digest_to_hex, meters_to_q,
};
use seed_core::serde_json;

const HABITAT_OWNER_NATURAL_TERRAIN: u32 = 1;

struct HabitatV5Context {
    seed: u64,
    plan: ReliefSitePlan,
    plan_digest_hex: String,
    field: OrographyField,
}

#[derive(Clone, Copy)]
struct HabitatTileRequest {
    tile_x: i32,
    tile_z: i32,
    tile_size_m: f64,
    revision: i64,
}

struct HabitatTileResult {
    tile: HabitatTile,
    canopy_cov_01: f64,
}

struct HabitatWorkItem {
    job_id: u64,
    request: HabitatTileRequest,
    context: Arc<HabitatV5Context>,
    exclusions: Vec<ProtectedVolume>,
    complete: Arc<AtomicBool>,
}

struct HabitatWorkDone {
    job_id: u64,
    result: HabitatTileResult,
}

/// Bounded persistent worker pool (1..=2 threads) for habitat tile sampling,
/// eliminating per-tile OS thread spawning churn during streaming.
struct HabitatWorkerPool {
    tx: Option<mpsc::Sender<HabitatWorkItem>>,
    rx: mpsc::Receiver<HabitatWorkDone>,
    handles: Vec<JoinHandle<()>>,
}

impl HabitatWorkerPool {
    fn new(worker_count: usize) -> Self {
        let count = worker_count.clamp(1, 2);
        let (job_tx, job_rx) = mpsc::channel::<HabitatWorkItem>();
        let (res_tx, res_rx) = mpsc::channel::<HabitatWorkDone>();
        let shared_rx = Arc::new(Mutex::new(job_rx));
        let mut handles = Vec::with_capacity(count);
        for idx in 0..count {
            let rx = Arc::clone(&shared_rx);
            let tx = res_tx.clone();
            if let Ok(handle) = thread::Builder::new()
                .name(format!("seed-habitat-worker-{idx}"))
                .spawn(move || {
                    let _pool_guard = WorkerPoolThreadGuard::enter();
                    loop {
                        let next = match rx.lock() {
                            Ok(guard) => guard.recv(),
                            Err(_) => break,
                        };
                        let Ok(item) = next else {
                            break;
                        };
                        let result =
                            build_habitat_tile(&item.context, item.request, item.exclusions);
                        let _ = tx.send(HabitatWorkDone {
                            job_id: item.job_id,
                            result,
                        });
                        item.complete.store(true, Ordering::Release);
                    }
                })
            {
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

    fn submit(&self, item: HabitatWorkItem) -> bool {
        match &self.tx {
            Some(tx) if !self.handles.is_empty() => tx.send(item).is_ok(),
            _ => false,
        }
    }
}

impl Drop for HabitatWorkerPool {
    fn drop(&mut self) {
        self.tx = None;
        for handle in self.handles.drain(..) {
            let _ = handle.join();
        }
    }
}

struct HabitatTileJob {
    job_id: u64,
    request: HabitatTileRequest,
    context: Arc<HabitatV5Context>,
    exclusions: Vec<ProtectedVolume>,
    complete: Arc<AtomicBool>,
}

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedMicroLandscapeNode {
    base: Base<Node>,
    engine: MicroLandscapeEngine,
    habitat_v5: Option<Arc<HabitatV5Context>>,
    habitat_pool: Option<HabitatWorkerPool>,
    habitat_tile_job: Option<HabitatTileJob>,
    habitat_job_seq: u64,
    habitat_jobs_enqueued: u64,
    habitat_jobs_completed: u64,
}

#[godot_api]
impl INode for SeedMicroLandscapeNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            engine: MicroLandscapeEngine::new(),
            habitat_v5: None,
            habitat_pool: None,
            habitat_tile_job: None,
            habitat_job_seq: 0,
            habitat_jobs_enqueued: 0,
            habitat_jobs_completed: 0,
        }
    }
}

impl SeedMicroLandscapeNode {
    fn ensure_habitat_pool(&mut self) -> bool {
        if self.habitat_pool.is_none() {
            let cap = habitat_pool_worker_cap(unified_worker_budget());
            self.habitat_pool = Some(HabitatWorkerPool::new(cap));
        }
        self.habitat_pool
            .as_ref()
            .is_some_and(|pool| pool.worker_count() > 0)
    }
}

#[godot_api]
impl SeedMicroLandscapeNode {
    /// Deterministically generate all causal micro-landscape dioramas inside
    /// `(center_x, center_z, radius_m)` strictly avoiding every `capital_rects` AABB.
    #[func]
    pub fn generate_region(
        &mut self,
        world_seed: i64,
        center_x: f32,
        center_z: f32,
        radius_m: f32,
        capital_rects: VarArray,
    ) -> Array<VarDictionary> {
        let masks = parse_capital_rects(&capital_rects);
        let instances =
            self.engine
                .generate_region(world_seed as u64, center_x, center_z, radius_m, masks);
        instances_to_godot_array(instances)
    }

    /// Deterministically plan biome-aware real-catalog scatter items across the region,
    /// avoiding Capital mask rects and diorama inner clearings.
    #[func]
    pub fn generate_biome_scatter(
        &mut self,
        world_seed: i64,
        center_x: f32,
        center_z: f32,
        radius_m: f32,
        capital_rects: VarArray,
        max_items: i32,
    ) -> Array<VarDictionary> {
        let masks = parse_capital_rects(&capital_rects);
        let cap = max_items.clamp(8, 512) as usize;
        let items = self.engine.generate_biome_scatter(
            world_seed as u64,
            center_x,
            center_z,
            radius_m,
            &masks,
            cap,
        );
        scatter_to_godot_array(items)
    }

    /// Evaluate combined terrain stamp elevation delta & material override at world `(x, z)`.
    #[func]
    pub fn sample_terrain_delta(&self, x: f32, z: f32) -> VarDictionary {
        let sample = self.engine.sample_terrain_delta(x, z);
        terrain_delta_to_dict(&sample)
    }

    /// Sample base procedural terrain elevation, biome, slope, stamp delta, and final stamped Y.
    #[func]
    pub fn sample_world_height_with_stamps(&self, x: f32, z: f32) -> VarDictionary {
        let (base, delta, final_y) = self.engine.sample_world_height_with_stamps(x, z);
        let mut dict = terrain_delta_to_dict(&delta);
        dict.set("base_height_m", base.height_m);
        dict.set("final_height_m", final_y);
        dict.set("biome_code", i32::from(base.biome_code));
        dict.set("biome", biome_code_to_str(base.biome_code));
        dict.set("slope_ratio", base.slope_ratio);
        dict
    }

    /// Return all unique canonical real catalog asset IDs referenced by the 8 archetypes & scatter.
    #[func]
    pub fn get_diorama_catalog_ids(&self) -> PackedStringArray {
        let ids = get_all_diorama_catalog_ids();
        let mut out = PackedStringArray::new();
        for id in ids {
            out.push(&GString::from(id.as_str()));
        }
        out
    }

    /// Return all 8 canonical `LandformRecipe` definitions encoded as JSON.
    #[func]
    pub fn get_archetype_recipes_json(&self) -> GString {
        let recipes = canonical_landform_recipes();
        match serde_json::to_string(&recipes) {
            Ok(text) => GString::from(text.as_str()),
            Err(_) => GString::from("[]"),
        }
    }

    /// Return the currently loaded/generated diorama instances as `Array[Dictionary]`.
    #[func]
    pub fn get_instances(&self) -> Array<VarDictionary> {
        instances_to_godot_array(&self.engine.instances)
    }

    /// Return the currently loaded/generated biome scatter items as `Array[Dictionary]`.
    #[func]
    pub fn get_scatter_items(&self) -> Array<VarDictionary> {
        scatter_to_godot_array(&self.engine.scatter_items)
    }

    /// Record deterministic interaction state on a diorama anchor (shrine/chest/ore/campfire/basin).
    #[func]
    pub fn record_anchor_interaction(
        &mut self,
        diorama_id: GString,
        anchor_id: GString,
        state_key: GString,
    ) -> bool {
        self.engine.record_anchor_interaction(
            &diorama_id.to_string(),
            &anchor_id.to_string(),
            &state_key.to_string(),
        )
    }

    /// Look up the latest recorded interaction state key for `(diorama_id, anchor_id)`.
    #[func]
    pub fn get_interaction_state(&self, diorama_id: GString, anchor_id: GString) -> GString {
        let key = format!("{}::{}", diorama_id.to_string().trim(), anchor_id.to_string().trim());
        match self.engine.interactions.get(&key) {
            Some(rec) => GString::from(rec.state_key.as_str()),
            None => GString::from(""),
        }
    }

    /// Serialize deterministic micro-landscape state to canonical JSON for F5 save fidelity.
    #[func]
    pub fn serialize_state_json(&self) -> GString {
        match self.engine.serialize_state_json() {
            Ok(json) => GString::from(json.as_str()),
            Err(_) => GString::from("{\"ok\":false,\"error\":\"serialize_failed\"}"),
        }
    }

    /// Restore deterministic micro-landscape state from an F5/F9 JSON snapshot.
    #[func]
    pub fn restore_state_json(&mut self, snapshot_json: GString) -> VarDictionary {
        let mut dict = VarDictionary::new();
        match self.engine.restore_state_json(&snapshot_json.to_string()) {
            Ok(digest) => {
                dict.set("ok", true);
                dict.set("world_seed", self.engine.world_seed as i64);
                dict.set("diorama_count", self.engine.instances.len() as i32);
                dict.set("scatter_count", self.engine.scatter_items.len() as i32);
                dict.set("interaction_count", self.engine.interactions.len() as i32);
                dict.set("state_digest", digest.as_str());
                dict.set("error", "");
            }
            Err(err) => {
                dict.set("ok", false);
                dict.set("diorama_count", 0_i32);
                dict.set("scatter_count", 0_i32);
                dict.set("interaction_count", 0_i32);
                dict.set("state_digest", "");
                dict.set("error", err.as_str());
            }
        }
        dict
    }

    /// Compute canonical deterministic 128-bit digest of the current state.
    #[func]
    pub fn get_state_digest(&self) -> GString {
        let digest = self.engine.compute_state_digest();
        GString::from(digest.as_str())
    }

    /// Clear all generated dioramas, scatter items, and interaction records.
    #[func]
    pub fn clear_region(&mut self) {
        self.engine.clear();
    }

    // ------------------------------------------------------------------------
    // v0.5.0 Multi-Tier Hillside Habitat Sampler Bindings (WP-050-P)
    // ------------------------------------------------------------------------

    /// Configure the v0.5.0 multi-tier habitat sampler from a world seed and
    /// validated `ReliefSitePlan` JSON (`capital_relief_v05.json` or canonical Rust JSON).
    /// Consumes `seed_core::relief::orography::OrographyField` directly without inventing
    /// a separate terrain generator.
    #[func]
    pub fn configure_habitat_v5(&mut self, seed: i64, plan_json: GString) -> VarDictionary {
        let mut dict = VarDictionary::new();
        let raw = plan_json.to_string();
        match parse_relief_site_plan_v05(&raw) {
            Ok(plan) => {
                let seed_u64 = seed as u64;
                let digest_hex = digest_to_hex(&plan.canonical_digest());
                let field = OrographyField::new(seed_u64, plan.clone());

                dict.set("ok", true);
                dict.set("seed", seed);
                dict.set("region_id", plan.region_id.as_str());
                dict.set("schema_version", plan.schema_version as i32);
                dict.set("generator_version", plan.generator_version as i32);
                dict.set("plan_digest", digest_hex.as_str());
                dict.set("habitat_zone_count", plan.habitat_zones.len() as i32);
                dict.set("protected_volume_count", plan.protected_volumes.len() as i32);
                dict.set("view_corridor_count", plan.view_corridors.len() as i32);
                dict.set("error", "");

                self.habitat_v5 = Some(Arc::new(HabitatV5Context {
                    seed: seed_u64,
                    plan,
                    plan_digest_hex: digest_hex,
                    field,
                }));
            }
            Err(err) => {
                dict.set("ok", false);
                dict.set("seed", seed);
                dict.set("region_id", "");
                dict.set("schema_version", 0_i32);
                dict.set("generator_version", 0_i32);
                dict.set("plan_digest", "");
                dict.set("habitat_zone_count", 0_i32);
                dict.set("protected_volume_count", 0_i32);
                dict.set("view_corridor_count", 0_i32);
                dict.set("error", err.to_string().as_str());
            }
        }
        dict
    }

    /// Return `true` iff `configure_habitat_v5` has successfully bound a v0.5 relief plan.
    #[func]
    pub fn is_habitat_v5_configured(&self) -> bool {
        self.habitat_v5.is_some()
    }

    /// Clear the configured v0.5 habitat context and shut down the bounded habitat worker pool.
    #[func]
    pub fn clear_habitat_v5(&mut self) {
        self.habitat_v5 = None;
        self.habitat_tile_job = None;
        self.habitat_pool = None;
    }

    /// Return bounded habitat worker-pool telemetry for diagnostics and perf tests.
    #[func]
    pub fn get_habitat_worker_stats(&self) -> VarDictionary {
        let budget = unified_worker_budget();
        let cap = habitat_pool_worker_cap(budget);
        let mut d = VarDictionary::new();
        d.set("unified_budget", budget as i32);
        d.set("worker_cap", cap as i32);
        d.set(
            "worker_count",
            self.habitat_pool
                .as_ref()
                .map_or(0, HabitatWorkerPool::worker_count) as i32,
        );
        d.set("pooled", true);
        d.set("jobs_enqueued", self.habitat_jobs_enqueued as i64);
        d.set("jobs_completed", self.habitat_jobs_completed as i64);
        d.set("pending", self.habitat_tile_job.is_some());
        d
    }

    /// Query authoritative v0.5 ground support elevation and surface normal at `(x, z)`
    /// from the configured `OrographyField` and `ReliefSitePlan` (used for live root grounding).
    #[func]
    pub fn sample_habitat_ground_support_v5(&self, x: f64, z: f64) -> VarDictionary {
        let mut dict = VarDictionary::new();
        let Some(ctx) = self.habitat_v5.as_ref() else {
            dict.set("ok", false);
            dict.set("error", "habitat_v5_not_configured");
            return dict;
        };
        if !x.is_finite() || !z.is_finite() {
            dict.set("ok", false);
            dict.set("error", "non_finite_coordinates");
            return dict;
        }
        let extra_vols = self.engine.v05_diorama_exclusion_volumes();
        let query = OrographySurfaceQuery::new(&ctx.field, &ctx.plan, &extra_vols);
        let macro_s = ctx.field.sample_macro(x, z);
        if let Some(hit) = query.highest_walkable(x, z) {
            let y_m = hit.y_m();
            let ny = hit.normal_approx[1].clamp(-1.0, 1.0);
            let local_slope_rad = ny.acos();
            let macro_slope_rad = macro_s.slope_2m.max(macro_s.slope_6m).max(0.0).atan();
            let eff_slope_rad = local_slope_rad.max(macro_slope_rad);
            let eff_slope_deg = eff_slope_rad.to_degrees();
            let soil_m = estimate_orography_soil_depth_m(&macro_s, hit.material, eff_slope_rad);
            let is_prot = query.is_protected(x, y_m, z);
            let canopy_suitable = !is_prot
                && y_m > 0.4
                && y_m < 158.0
                && eff_slope_deg <= CANOPY_MAX_SLOPE_DEG
                && !(macro_s.boundary_mode == BoundaryMode::NaturalCliff
                    && macro_s.cliff_mask >= 0.65)
                && macro_s.lithology != LithologyId::Scree
                && soil_m >= 0.14;
            dict.set("ok", true);
            dict.set("y_m", y_m);
            dict.set(
                "normal",
                Vector3::new(hit.normal_approx[0], hit.normal_approx[1], hit.normal_approx[2]),
            );
            dict.set("slope_rad", eff_slope_rad);
            dict.set("macro_slope_deg", eff_slope_deg);
            dict.set("cliff_mask", macro_s.cliff_mask);
            dict.set("lithology", i32::from(macro_s.lithology.as_u8()));
            dict.set("soil_depth_m", soil_m);
            dict.set("material_id", i32::from(hit.material.raw()));
            dict.set("is_protected", is_prot);
            dict.set("canopy_suitable", canopy_suitable);
            dict.set("error", "");
        } else {
            dict.set("ok", false);
            dict.set("error", "no_walkable_support");
        }
        dict
    }

    /// Deterministically sample all 6 decoupled multi-tier habitat layers for tile
    /// `(tile_x, tile_z)` of width `tile_size_m` tagged with `revision`.
    ///
    /// Strictly deterministic and 100% independent of graphics quality tier or camera LOD.
    /// Automatically excludes any v0.4 diorama inner clearings placed in `self.engine`.
    #[func]
    pub fn sample_habitat_tile_v5(
        &self,
        tile_x: i32,
        tile_z: i32,
        tile_size_m: f64,
        revision: i64,
    ) -> VarDictionary {
        let request = HabitatTileRequest { tile_x, tile_z, tile_size_m, revision };
        let Some(ctx) = self.habitat_v5.as_ref() else {
            return habitat_tile_error(request, "habitat_v5_not_configured");
        };
        if !valid_habitat_tile_size(tile_size_m) {
            return habitat_tile_error(request, "invalid_tile_size_m");
        }
        let exclusions = self.engine.v05_diorama_exclusion_volumes();
        habitat_tile_to_dict(ctx, request, build_habitat_tile(ctx, request, exclusions))
    }

    /// Start sampling one immutable habitat tile on the bounded persistent habitat worker pool
    /// (`1..=2` threads). Godot data is marshaled strictly on the main thread during poll.
    #[func]
    pub fn enqueue_habitat_tile_v5(
        &mut self,
        tile_x: i32,
        tile_z: i32,
        tile_size_m: f64,
        revision: i64,
    ) -> bool {
        if self.habitat_v5.is_none()
            || self.habitat_tile_job.is_some()
            || !valid_habitat_tile_size(tile_size_m)
        {
            return false;
        }
        if !self.ensure_habitat_pool() {
            return false;
        }
        let Some(ctx) = self.habitat_v5.as_ref() else {
            return false;
        };
        let request = HabitatTileRequest { tile_x, tile_z, tile_size_m, revision };
        let exclusions = self.engine.v05_diorama_exclusion_volumes();
        let complete = Arc::new(AtomicBool::new(false));
        self.habitat_job_seq = self.habitat_job_seq.saturating_add(1);
        let job_id = self.habitat_job_seq;
        let item = HabitatWorkItem {
            job_id,
            request,
            context: Arc::clone(ctx),
            exclusions: exclusions.clone(),
            complete: Arc::clone(&complete),
        };
        let submitted = self
            .habitat_pool
            .as_ref()
            .is_some_and(|pool| pool.submit(item));
        if !submitted {
            return false;
        }
        self.habitat_jobs_enqueued = self.habitat_jobs_enqueued.saturating_add(1);
        self.habitat_tile_job = Some(HabitatTileJob {
            job_id,
            request,
            context: Arc::clone(ctx),
            exclusions,
            complete,
        });
        true
    }

    #[func]
    pub fn poll_habitat_tile_v5(&mut self) -> VarDictionary {
        let Some(job) = self.habitat_tile_job.as_ref() else {
            return VarDictionary::new();
        };
        if !job.complete.load(Ordering::Acquire) {
            let mut pending = VarDictionary::new();
            pending.set("pending", true);
            return pending;
        }
        let job = self.habitat_tile_job.take().expect("polled habitat job");
        let mut done_result: Option<HabitatTileResult> = None;
        if let Some(pool) = self.habitat_pool.as_ref() {
            while let Ok(done) = pool.rx.try_recv() {
                if done.job_id == job.job_id {
                    done_result = Some(done.result);
                    break;
                }
            }
        }
        if !self.habitat_v5.as_ref().is_some_and(|ctx| Arc::ptr_eq(ctx, &job.context))
            || self.engine.v05_diorama_exclusion_volumes() != job.exclusions
        {
            let mut stale = habitat_tile_error(job.request, "stale_habitat_tile");
            stale.set("stale", true);
            return stale;
        }
        match done_result {
            Some(tile) => {
                self.habitat_jobs_completed = self.habitat_jobs_completed.saturating_add(1);
                habitat_tile_to_dict(&job.context, job.request, tile)
            }
            None => habitat_tile_error(job.request, "habitat_worker_failed"),
        }
    }
}

// ============================================================================
// v0.5.0 OrographyField-Backed SurfaceQuery Adapter & Habitat Marshaling
// ============================================================================

fn valid_habitat_tile_size(tile_size_m: f64) -> bool {
    tile_size_m > 0.0 && tile_size_m <= 512.0
}

fn habitat_tile_error(request: HabitatTileRequest, error: &str) -> VarDictionary {
    let mut dict = VarDictionary::new();
    populate_empty_habitat_packet(
        &mut dict, request.tile_x, request.tile_z, request.tile_size_m, request.revision, error,
    );
    dict
}

fn build_habitat_tile(
    ctx: &HabitatV5Context,
    request: HabitatTileRequest,
    exclusions: Vec<ProtectedVolume>,
) -> HabitatTileResult {
    let HabitatTileRequest { tile_x, tile_z, tile_size_m, .. } = request;
    let query = OrographySurfaceQuery::new(&ctx.field, &ctx.plan, &exclusions);
    let tile = if exclusions.is_empty() {
        sample_habitat(tile_x, tile_z, tile_size_m, &query, &ctx.field, &ctx.plan, ctx.seed)
    } else {
        let config = HabitatSamplerConfig {
            extra_protected_volumes: exclusions.clone(),
            ..Default::default()
        };
        sample_habitat_with_config(tile_x, tile_z, tile_size_m, &query, &ctx.field, &ctx.plan, ctx.seed, &config)
    };
    let min_x = f64::from(tile_x) * tile_size_m;
    let max_x = (f64::from(tile_x) + 1.0) * tile_size_m;
    let min_z = f64::from(tile_z) * tile_size_m;
    let max_z = (f64::from(tile_z) + 1.0) * tile_size_m;
    let canopy_cov_01 =
        estimate_bounds_canopy_coverage_01(&tile.instances, [min_x, min_z, max_x, max_z], 1.0);

    HabitatTileResult { tile, canopy_cov_01 }
}

fn habitat_tile_to_dict(ctx: &HabitatV5Context, request: HabitatTileRequest, result: HabitatTileResult) -> VarDictionary {
    let HabitatTileRequest { tile_x, tile_z, tile_size_m, revision } = request;
    let HabitatTileResult { tile, canopy_cov_01 } = result;
    let mut dict = VarDictionary::new();
    let n = tile.instances.len();
    let mut instance_ids: Vec<i64> = Vec::with_capacity(n);
    let mut species_ids = PackedStringArray::new();
    let mut layers: Vec<i32> = Vec::with_capacity(n);
    let mut positions: Vec<Vector3> = Vec::with_capacity(n);
    let mut rotations_y: Vec<f32> = Vec::with_capacity(n);
    let mut scales: Vec<f32> = Vec::with_capacity(n);
    let mut crown_radii: Vec<f32> = Vec::with_capacity(n);
    let mut span_ids: Vec<i64> = Vec::with_capacity(n);
    let mut ground_slopes_rad: Vec<f32> = Vec::with_capacity(n);
    let mut soil_depths_m: Vec<f32> = Vec::with_capacity(n);
    let mut instance_heights: Vec<f32> = Vec::with_capacity(n);

    let mut layer_counts = [0_i32; 6];

    for inst in &tile.instances {
        let layer_code = habitat_layer_to_i32(inst.layer);
        if (0..6).contains(&layer_code) {
            layer_counts[layer_code as usize] += 1;
        }
        instance_ids.push(inst.instance_id as i64);
        species_ids.push(&GString::from(inst.entry_id.as_str()));
        layers.push(layer_code);
        positions.push(Vector3::new(
            inst.position_q[0].to_meters_f32(),
            inst.position_q[1].to_meters_f32(),
            inst.position_q[2].to_meters_f32(),
        ));
        rotations_y.push(inst.yaw_rad);
        scales.push(inst.scale);
        crown_radii.push(habitat_crown_radius_f32(inst.layer, &inst.entry_id, inst.scale));
        span_ids.push(inst.span_id as i64);
        ground_slopes_rad.push(inst.ground_slope_rad);
        soil_depths_m.push(inst.soil_depth_m);
        instance_heights.push(instance_height_m(inst.layer, &inst.entry_id, inst.scale) as f32);
    }

    dict.set("ok", true);
    dict.set("error", "");
    dict.set("tile_x", tile_x);
    dict.set("tile_z", tile_z);
    dict.set("tile_size_m", tile_size_m);
    dict.set("revision", revision);
    dict.set("plan_digest", ctx.plan_digest_hex.as_str());
    dict.set("instance_count", n as i32);
    dict.set("instance_ids", &PackedInt64Array::from(instance_ids.as_slice()));
    dict.set("species_ids", &species_ids);
    dict.set("layers", &PackedInt32Array::from(layers.as_slice()));
    dict.set("positions", &PackedVector3Array::from(positions.as_slice()));
    dict.set("rotations_y", &PackedFloat32Array::from(rotations_y.as_slice()));
    dict.set("scales", &PackedFloat32Array::from(scales.as_slice()));
    dict.set("crown_radii", &PackedFloat32Array::from(crown_radii.as_slice()));
    dict.set("span_ids", &PackedInt64Array::from(span_ids.as_slice()));
    dict.set(
        "ground_slopes_rad",
        &PackedFloat32Array::from(ground_slopes_rad.as_slice()),
    );
    dict.set(
        "soil_depths_m",
        &PackedFloat32Array::from(soil_depths_m.as_slice()),
    );
    dict.set(
        "instance_heights",
        &PackedFloat32Array::from(instance_heights.as_slice()),
    );
    dict.set("canopy_coverage_pct", canopy_cov_01 * 100.0);
    dict.set("canopy_count", layer_counts[0]);
    dict.set("sapling_count", layer_counts[1]);
    dict.set("shrub_count", layer_counts[2]);
    dict.set("grass_count", layer_counts[3]);
    dict.set("boulder_count", layer_counts[4]);
    dict.set("wildflower_count", layer_counts[5]);
    dict
}

struct OrographySurfaceQuery<'a> {
    field: &'a OrographyField,
    plan: &'a ReliefSitePlan,
    extra_protected: &'a [ProtectedVolume],
    last_hit: RefCell<Option<(u64, u64, SurfaceHit)>>,
}

impl<'a> OrographySurfaceQuery<'a> {
    fn new(
        field: &'a OrographyField,
        plan: &'a ReliefSitePlan,
        extra_protected: &'a [ProtectedVolume],
    ) -> Self {
        Self {
            field,
            plan,
            extra_protected,
            last_hit: RefCell::new(None),
        }
    }

    fn surface_hit_at(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        let kx = x.to_bits();
        let kz = z.to_bits();
        if let Some((cx, cz, cached)) = *self.last_hit.borrow() {
            if cx == kx && cz == kz {
                return Some(cached);
            }
        }
        let s = self.field.sample_macro(x, z);
        let y_q = meters_to_q(s.elevation).ok()?;
        let eps = 0.5_f64;
        let h_l = self.field.sample_elevation_only(x - eps, z);
        let h_r = self.field.sample_elevation_only(x + eps, z);
        let h_d = self.field.sample_elevation_only(x, z - eps);
        let h_u = self.field.sample_elevation_only(x, z + eps);
        let gx = (h_r - h_l) / (2.0 * eps);
        let gz = (h_u - h_d) / (2.0 * eps);
        let len = (gx * gx + 1.0 + gz * gz).sqrt();
        let normal = if len > 1e-9 && len.is_finite() {
            [(-gx / len) as f32, (1.0 / len) as f32, (-gz / len) as f32]
        } else {
            [0.0, 1.0, 0.0]
        };
        let material = if s.lithology == LithologyId::Scree {
            ReliefMaterialId::SCREE
        } else if s.cliff_mask >= 0.65 {
            s.lithology.default_material()
        } else if s.wetness >= 0.60 {
            ReliefMaterialId::ALLUVIAL_SILT
        } else {
            ReliefMaterialId::FOREST_DUFF
        };
        let hit = SurfaceHit {
            y_q,
            span_index: 0,
            material,
            owner_id: HABITAT_OWNER_NATURAL_TERRAIN,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            clearance_above_q: Q::MAX,
            normal_approx: normal,
        };
        *self.last_hit.borrow_mut() = Some((kx, kz, hit));
        Some(hit)
    }

    /// Fast elevation-only probe matching `surface_hit_at`'s exact `y_q` for neighbor
    /// slope & perimeter root-drop queries without redundant 9-tap macro finite differences.
    fn elevation_only_hit_at(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        let elev = self.field.sample_elevation_only(x, z);
        let y_q = meters_to_q(elev).ok()?;
        Some(SurfaceHit {
            y_q,
            span_index: 0,
            material: ReliefMaterialId::FOREST_DUFF,
            owner_id: HABITAT_OWNER_NATURAL_TERRAIN,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
            clearance_above_q: Q::MAX,
            normal_approx: [0.0, 1.0, 0.0],
        })
    }
}

impl<'a> SurfaceQuery for OrographySurfaceQuery<'a> {
    fn support_below(
        &self,
        x: f64,
        y: f64,
        z: f64,
        max_drop_m: f64,
        required_clearance_m: f64,
    ) -> Option<SurfaceHit> {
        if !x.is_finite()
            || !y.is_finite()
            || !z.is_finite()
            || max_drop_m < 0.0
            || required_clearance_m < 0.0
        {
            return None;
        }
        let is_cached_center = self
            .last_hit
            .borrow()
            .map(|(cx, cz, _)| cx == x.to_bits() && cz == z.to_bits())
            .unwrap_or(false);
        let hit = if !is_cached_center && required_clearance_m <= 0.55 {
            self.elevation_only_hit_at(x, z)?
        } else {
            self.surface_hit_at(x, z)?
        };
        let sy = hit.y_m();
        if sy > y + 1e-6 || (y - sy) > max_drop_m + 1e-6 {
            return None;
        }
        Some(hit)
    }

    fn highest_walkable(&self, x: f64, z: f64) -> Option<SurfaceHit> {
        if !x.is_finite() || !z.is_finite() {
            return None;
        }
        self.surface_hit_at(x, z)
    }

    fn spans_at(&self, x: f64, z: f64) -> Vec<SolidSpan> {
        let Some(hit) = self.surface_hit_at(x, z) else {
            return Vec::new();
        };
        match SolidSpan::new(
            Q(hit.y_q.0.saturating_sub(20_000)),
            hit.y_q,
            hit.material,
            hit.owner_id,
            hit.flags,
        ) {
            Ok(span) => vec![span],
            Err(_) => Vec::new(),
        }
    }

    fn is_protected(&self, x: f64, y: f64, z: f64) -> bool {
        self.plan
            .protected_volumes
            .iter()
            .chain(self.extra_protected.iter())
            .any(|v| v.contains_point(x, y, z))
    }
}

fn estimate_orography_soil_depth_m(
    macro_sample: &seed_core::relief::types::MacroSample,
    surface_material: ReliefMaterialId,
    slope_rad: f32,
) -> f32 {
    let base_from_mat = match surface_material {
        ReliefMaterialId::FOREST_DUFF => 0.95_f32,
        ReliefMaterialId::GRASS_MEADOW | ReliefMaterialId::ALLUVIAL_SILT | ReliefMaterialId::SOIL => {
            0.85
        }
        ReliefMaterialId::LIMESTONE | ReliefMaterialId::SANDSTONE | ReliefMaterialId::SHALE => 0.68,
        ReliefMaterialId::GRANITE | ReliefMaterialId::BASALT | ReliefMaterialId::STONE => 0.46,
        ReliefMaterialId::MOSSY_ROCK => 0.32,
        ReliefMaterialId::SCREE => 0.14,
        ReliefMaterialId::WET_ROCK | ReliefMaterialId::SAND => 0.12,
        ReliefMaterialId::SNOW | ReliefMaterialId::ICE => 0.06,
        _ => 0.55,
    };
    let slope_deg = slope_rad.to_degrees();
    let t = ((slope_deg - 18.0) / (44.0 - 18.0)).clamp(0.0, 1.0);
    let slope_retention = 1.0 - (t * t * (3.0 - 2.0 * t));
    let cliff_retention = 1.0 - 0.85 * macro_sample.cliff_mask.clamp(0.0, 1.0);
    (base_from_mat * (0.20 + 0.80 * slope_retention) * cliff_retention).clamp(0.0, 1.5)
}

#[inline]
fn habitat_layer_to_i32(layer: HabitatLayer) -> i32 {
    match layer {
        HabitatLayer::CanopyTree => 0,
        HabitatLayer::Sapling => 1,
        HabitatLayer::Shrub => 2,
        HabitatLayer::GrassClump => 3,
        HabitatLayer::Boulder => 4,
        HabitatLayer::Wildflower => 5,
    }
}

#[inline]
fn habitat_crown_radius_f32(layer: HabitatLayer, entry_id: &str, scale: f32) -> f32 {
    let sc = scale.max(0.1);
    match layer {
        HabitatLayer::CanopyTree => crown_radius_m(entry_id, sc) as f32,
        HabitatLayer::Sapling => (crown_radius_m(entry_id, sc) * 0.55) as f32,
        HabitatLayer::Shrub => 0.72 * sc,
        HabitatLayer::Boulder => 0.85 * sc,
        HabitatLayer::GrassClump => 0.34 * sc,
        HabitatLayer::Wildflower => 0.30 * sc,
    }
}

fn populate_empty_habitat_packet(
    dict: &mut VarDictionary,
    tile_x: i32,
    tile_z: i32,
    tile_size_m: f64,
    revision: i64,
    error: &str,
) {
    dict.set("ok", false);
    dict.set("error", error);
    dict.set("tile_x", tile_x);
    dict.set("tile_z", tile_z);
    dict.set("tile_size_m", tile_size_m);
    dict.set("revision", revision);
    dict.set("plan_digest", "");
    dict.set("instance_count", 0_i32);
    dict.set("instance_ids", &PackedInt64Array::new());
    dict.set("species_ids", &PackedStringArray::new());
    dict.set("layers", &PackedInt32Array::new());
    dict.set("positions", &PackedVector3Array::new());
    dict.set("rotations_y", &PackedFloat32Array::new());
    dict.set("scales", &PackedFloat32Array::new());
    dict.set("crown_radii", &PackedFloat32Array::new());
    dict.set("span_ids", &PackedInt64Array::new());
    dict.set("ground_slopes_rad", &PackedFloat32Array::new());
    dict.set("soil_depths_m", &PackedFloat32Array::new());
    dict.set("instance_heights", &PackedFloat32Array::new());
    dict.set("canopy_coverage_pct", 0.0_f64);
    dict.set("canopy_count", 0_i32);
    dict.set("sapling_count", 0_i32);
    dict.set("shrub_count", 0_i32);
    dict.set("grass_count", 0_i32);
    dict.set("boulder_count", 0_i32);
    dict.set("wildflower_count", 0_i32);
}

// ============================================================================
// Godot <-> SeedCore Marshaling Helpers
// ============================================================================

fn variant_to_f32(v: &Variant) -> Option<f32> {
    if let Ok(f) = v.try_to::<f64>() {
        if f.is_finite() {
            return Some(f as f32);
        }
    }
    if let Ok(f) = v.try_to::<f32>() {
        if f.is_finite() {
            return Some(f);
        }
    }
    if let Ok(i) = v.try_to::<i64>() {
        return Some(i as f32);
    }
    None
}

fn dict_f32(dict: &VarDictionary, keys: &[&str]) -> Option<f32> {
    for &k in keys {
        if let Some(val) = dict.get(k) {
            if let Some(num) = variant_to_f32(&val) {
                return Some(num);
            }
        }
    }
    None
}

fn parse_capital_rects(arr: &VarArray) -> Vec<CapitalMaskRect> {
    let mut out = Vec::with_capacity(arr.len());
    for idx in 0..arr.len() {
        let Some(item) = arr.get(idx) else {
            continue;
        };
        if let Ok(dict) = item.try_to::<VarDictionary>() {
            let min_x = dict_f32(&dict, &["min_x", "x_min", "x0"]);
            let max_x = dict_f32(&dict, &["max_x", "x_max", "x1"]);
            let min_z = dict_f32(&dict, &["min_z", "z_min", "z0"]);
            let max_z = dict_f32(&dict, &["max_z", "z_max", "z1"]);
            if let (Some(x0), Some(x1), Some(z0), Some(z1)) = (min_x, max_x, min_z, max_z) {
                let id = dict
                    .get("id")
                    .and_then(|v| v.try_to::<GString>().ok())
                    .map(|g| g.to_string())
                    .filter(|s| !s.trim().is_empty())
                    .unwrap_or_else(|| format!("capital_rect_{idx}"));
                let y = dict_f32(&dict, &["y", "top_y"]).unwrap_or(0.0);
                out.push(CapitalMaskRect::new(id, x0, x1, z0, z1, y));
            }
        } else if let Ok(rect) = item.try_to::<Rect2>() {
            let x0 = rect.position.x;
            let z0 = rect.position.y;
            let x1 = x0 + rect.size.x;
            let z1 = z0 + rect.size.y;
            out.push(CapitalMaskRect::new(
                format!("capital_rect_{idx}"),
                x0,
                x1,
                z0,
                z1,
                0.0,
            ));
        }
    }
    out
}

fn terrain_delta_to_dict(sample: &TerrainDeltaSample) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("ok", true);
    dict.set("has_stamp", sample.has_stamp);
    dict.set("delta_y_m", sample.delta_y_m);
    dict.set("flatten_weight", sample.flatten_weight);
    dict.set("flatten_target_y_m", sample.flatten_target_y_m);
    dict.set("blend_weight", sample.blend_weight);
    dict.set("semantic_material_id", i32::from(sample.semantic_material_id));
    dict.set("material_key", sample.material_key.as_str());
    dict.set("diorama_id", sample.diorama_id.as_str());
    dict.set("archetype", sample.archetype.as_str());
    dict.set("is_dry_basin", sample.is_dry_basin);
    dict
}

fn instances_to_godot_array(instances: &[MicroLandscapeInstance]) -> Array<VarDictionary> {
    let mut out = Array::<VarDictionary>::new();
    for inst in instances {
        out.push(&instance_to_dict(inst));
    }
    out
}

fn instance_to_dict(inst: &MicroLandscapeInstance) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("id", inst.id.as_str());
    dict.set("archetype", inst.archetype.as_str());
    dict.set("recipe_id", inst.recipe_id.as_str());
    dict.set("preview_asset_id", inst.preview_asset_id.as_str());
    dict.set("display_name_zh", inst.display_name_zh.as_str());
    dict.set("biome", inst.biome.as_str());
    dict.set(
        "world_pos",
        Vector3::new(inst.world_pos[0], inst.world_pos[1], inst.world_pos[2]),
    );
    dict.set("yaw", inst.yaw);
    dict.set("radius_m", inst.radius_m);
    dict.set("causal_score", inst.causal_score);
    dict.set("local_seed", inst.local_seed as i64);
    dict.set("terrain_stamp", &terrain_stamp_to_dict(&inst.terrain_stamp));

    let mut props = Array::<VarDictionary>::new();
    for p in &inst.prop_anchors {
        props.push(&prop_anchor_to_dict(p));
    }
    dict.set("prop_anchors", &props);

    let mut fluids = Array::<VarDictionary>::new();
    for f in &inst.fluid_sources {
        fluids.push(&fluid_source_to_dict(f));
    }
    dict.set("fluid_sources", &fluids);

    let mut interactables = Array::<VarDictionary>::new();
    for a in &inst.interactables {
        interactables.push(&interactable_to_dict(a));
    }
    dict.set("interactables", &interactables);

    let mut eco = PackedStringArray::new();
    for tag in &inst.ecology_spawn_tags {
        eco.push(&GString::from(tag.as_str()));
    }
    dict.set("ecology_spawn_tags", &eco);

    dict
}

fn terrain_stamp_to_dict(stamp: &TerrainStamp) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set(
        "center_xz",
        Vector2::new(stamp.center_xz[0], stamp.center_xz[1]),
    );
    dict.set("base_y", stamp.base_y);
    dict.set("yaw", stamp.yaw);
    dict.set("inner_radius_m", stamp.inner_radius_m);
    dict.set("outer_radius_m", stamp.outer_radius_m);
    dict.set("blend_feather_m", stamp.blend_feather_m);

    let mut ops = Array::<VarDictionary>::new();
    for op in &stamp.ops {
        ops.push(&stamp_primitive_to_dict(op));
    }
    dict.set("ops", &ops);
    dict
}

fn stamp_primitive_to_dict(prim: &StampPrimitive) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("op", prim.op.as_str());
    dict.set("shape", prim.shape.as_str());
    dict.set(
        "local_offset_xz",
        Vector2::new(prim.local_offset_xz[0], prim.local_offset_xz[1]),
    );
    dict.set(
        "half_extents_xz",
        Vector2::new(prim.half_extents_xz[0], prim.half_extents_xz[1]),
    );
    dict.set("amplitude_m", prim.amplitude_m);
    dict.set("target_rel_y_m", prim.target_rel_y_m);
    dict.set("step_height_m", prim.step_height_m);
    dict.set("semantic_material_id", i32::from(prim.semantic_material_id));
    dict.set("material_key", prim.material_key.as_str());
    dict.set("is_dry_basin", prim.is_dry_basin);
    dict
}

fn prop_anchor_to_dict(p: &PropAnchor) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("anchor_id", p.anchor_id.as_str());
    dict.set("asset_id", p.asset_id.as_str());
    dict.set("role", p.role.as_str());
    dict.set(
        "local_pos",
        Vector3::new(p.local_pos[0], p.local_pos[1], p.local_pos[2]),
    );
    dict.set("local_yaw", p.local_yaw);
    dict.set("scale", p.scale);
    dict.set("as_creature", p.as_creature);
    dict.set(
        "interact_kind",
        p.interact_kind.as_deref().unwrap_or(""),
    );
    dict.set("interact_label", p.interact_label.as_str());
    dict.set("interact_hint", p.interact_hint.as_str());
    dict
}

fn fluid_source_to_dict(f: &DioramaFluidSource) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("source_id", f.source_id.as_str());
    dict.set("fluid_kind", f.fluid_kind.as_str());
    dict.set(
        "local_pos",
        Vector3::new(f.local_pos[0], f.local_pos[1], f.local_pos[2]),
    );
    dict.set(
        "flow_dir",
        Vector3::new(f.flow_dir[0], f.flow_dir[1], f.flow_dir[2]),
    );
    dict.set("flow_rate_lps", f.flow_rate_lps);
    dict.set("basin_capacity_l", f.basin_capacity_l);
    dict
}

fn interactable_to_dict(a: &DioramaInteractableAnchor) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("anchor_id", a.anchor_id.as_str());
    dict.set("kind", a.kind.as_str());
    dict.set("label_zh", a.label_zh.as_str());
    dict.set("hint_zh", a.hint_zh.as_str());
    dict.set(
        "local_pos",
        Vector3::new(a.local_pos[0], a.local_pos[1], a.local_pos[2]),
    );
    dict.set("radius_m", a.radius_m);
    dict.set("default_state", a.default_state.as_str());
    dict
}

fn scatter_to_godot_array(items: &[BiomeScatterItem]) -> Array<VarDictionary> {
    let mut out = Array::<VarDictionary>::new();
    for item in items {
        let mut dict = VarDictionary::new();
        dict.set("id", item.id.as_str());
        dict.set("kind", item.kind.as_str());
        dict.set("biome", item.biome.as_str());
        dict.set("asset_id", item.asset_id.as_str());
        dict.set("has_real_glb", item.has_real_glb);
        dict.set(
            "world_pos",
            Vector3::new(item.world_pos[0], item.world_pos[1], item.world_pos[2]),
        );
        dict.set("yaw", item.yaw);
        dict.set("scale", item.scale);
        dict.set("semantic_material_id", i32::from(item.semantic_material_id));
        dict.set(
            "tint",
            Color::from_rgba(item.tint_rgb[0], item.tint_rgb[1], item.tint_rgb[2], 1.0),
        );
        out.push(&dict);
    }
    out
}
