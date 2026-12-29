//! Godot `Node` wrapper exposing `seed_core::terrain_jobs::ChunkJobScheduler`
//! for M2 async terrain chunk streaming and safe commit (`215A`).
//!
//! M2-11 adds an off-thread build pool: `dispatch_background` hands popped job specs to
//! worker threads that sample the authoritative `world_gen` heightfield and return
//! plain-data `ChunkBuildOutput`s; the main thread only absorbs finished outputs through
//! the existing safe-commit guard (`poll_background` / `try_commit_job`).

use godot::prelude::*;
use seed_core::relief::orography::{
    WorkerPoolThreadGuard, chunk_jobs_worker_cap, unified_worker_budget,
};
use seed_core::serde_json::{self, json};
use seed_core::terrain_jobs::{
    ChunkBuildOutput, ChunkCoord, ChunkJobScheduler, ChunkJobSpec, ChunkJobState, CommitDecision,
};
use seed_core::world_gen::evaluate_multi_noise_terrain;
use std::collections::BTreeMap;
use std::sync::mpsc::{self, Receiver, RecvTimeoutError, Sender, TryRecvError};
use std::sync::{Arc, Mutex};
use std::thread::{self, JoinHandle};
use std::time::{Duration, Instant};

/// Default streamed tile edge (matches `SeedTerrainStreamer.CHUNK_SIZE_M`).
const DEFAULT_TILE_SPAN_M: f32 = 32.0;
/// Heightfield cells per tile edge at LOD 0; each coarser LOD halves it (minimum 2).
const LOD0_TILE_CELLS: u32 = 16;
/// Ring stride folded into the scheduler priority so lower rings always pop first.
const RING_PRIORITY_STRIDE: i32 = 1_000_000;

fn encode_json(value: serde_json::Value) -> GString {
    match serde_json::to_string(&value) {
        Ok(text) => GString::from(&text),
        Err(_) => GString::from("{\"ok\":false,\"code\":\"encode_error\"}"),
    }
}

fn u64_to_i64_sat(val: u64) -> i64 {
    val.min(i64::MAX as u64) as i64
}

fn usize_to_i32_sat(val: usize) -> i32 {
    val.min(i32::MAX as usize) as i32
}

/// One job handed to a background worker.
struct WorkItem {
    spec: ChunkJobSpec,
    seed: u64,
    tile_span_m: f32,
}

/// Finished plain-data build output plus its off-thread build time.
struct WorkResult {
    output: ChunkBuildOutput,
    build_us: u64,
}

/// Priority-ring bookkeeping for a job submitted through `enqueue_ring_job`.
#[derive(Clone, Copy)]
struct RingMeta {
    ring: i32,
    order: i32,
}

/// Main-thread view of a ready background output, sorted by priority ring.
#[derive(Clone, Copy)]
struct ReadyEntry {
    job_id: u64,
    ring: i32,
    order: i32,
    coord: ChunkCoord,
    lod: u8,
    vertex_count: usize,
    triangle_count: usize,
    build_us: u64,
}

/// Fixed pool of build threads sharing one job channel; joined on drop.
struct BackgroundWorkers {
    job_tx: Option<Sender<WorkItem>>,
    result_rx: Receiver<WorkResult>,
    handles: Vec<JoinHandle<()>>,
}

impl BackgroundWorkers {
    fn spawn(count: usize) -> Self {
        let (job_tx, job_rx) = mpsc::channel::<WorkItem>();
        let (result_tx, result_rx) = mpsc::channel::<WorkResult>();
        let shared_rx = Arc::new(Mutex::new(job_rx));
        let mut handles = Vec::with_capacity(count);
        for idx in 0..count {
            let rx = Arc::clone(&shared_rx);
            let tx = result_tx.clone();
            let spawned = thread::Builder::new()
                .name(format!("seed-chunk-jobs-{idx}"))
                .spawn(move || worker_loop(&rx, &tx));
            if let Ok(handle) = spawned {
                handles.push(handle);
            }
        }
        Self {
            job_tx: Some(job_tx),
            result_rx,
            handles,
        }
    }

    fn worker_count(&self) -> usize {
        self.handles.len()
    }

    fn submit(&self, item: WorkItem) -> bool {
        match &self.job_tx {
            Some(tx) if !self.handles.is_empty() => tx.send(item).is_ok(),
            _ => false,
        }
    }

    fn join(&mut self) {
        self.job_tx = None;
        for handle in self.handles.drain(..) {
            let _ = handle.join();
        }
    }
}

impl Drop for BackgroundWorkers {
    fn drop(&mut self) {
        self.join();
    }
}

fn worker_loop(rx: &Arc<Mutex<Receiver<WorkItem>>>, tx: &Sender<WorkResult>) {
    let _pool_guard = WorkerPoolThreadGuard::enter();
    loop {
        let next = match rx.lock() {
            Ok(guard) => guard.recv(),
            Err(_) => return,
        };
        let Ok(item) = next else {
            return;
        };
        let started = Instant::now();
        let output = build_heightfield_output(&item);
        let build_us = u64::try_from(started.elapsed().as_micros()).unwrap_or(u64::MAX);
        if tx.send(WorkResult { output, build_us }).is_err() {
            return;
        }
    }
}

fn default_worker_count() -> usize {
    chunk_jobs_worker_cap(unified_worker_budget())
}

/// Samples the authoritative multi-noise heightfield over one tile and emits a stepped-free
/// grid surface with matching collision triangles (pure data; runs on worker threads).
fn build_heightfield_output(item: &WorkItem) -> ChunkBuildOutput {
    let spec = &item.spec;
    let cells = (LOD0_TILE_CELLS >> u32::from(spec.lod.min(3))).max(2);
    let side = cells + 1;
    let span = if item.tile_span_m.is_finite() && item.tile_span_m > 0.0 {
        item.tile_span_m
    } else {
        DEFAULT_TILE_SPAN_M
    };
    let step = span / cells as f32;
    let ox = spec.coord.x as f32 * span;
    let oz = spec.coord.z as f32 * span;

    let mut heights = Vec::with_capacity((side * side) as usize);
    for j in 0..side {
        for i in 0..side {
            let wx = f64::from(ox + i as f32 * step);
            let wz = f64::from(oz + j as f32 * step);
            heights.push(evaluate_multi_noise_terrain(item.seed, wx, wz).height_m);
        }
    }
    let at = |i: u32, j: u32| heights[(j.min(cells) * side + i.min(cells)) as usize];

    let mut positions = Vec::with_capacity(heights.len());
    let mut normals = Vec::with_capacity(heights.len());
    let mut uvs = Vec::with_capacity(heights.len());
    let mut aabb_min = [f32::MAX; 3];
    let mut aabb_max = [f32::MIN; 3];
    for j in 0..side {
        for i in 0..side {
            let h = at(i, j);
            let p = [ox + i as f32 * step, h, oz + j as f32 * step];
            for axis in 0..3 {
                aabb_min[axis] = aabb_min[axis].min(p[axis]);
                aabb_max[axis] = aabb_max[axis].max(p[axis]);
            }
            let dx = at(i + 1, j) - at(i.saturating_sub(1), j);
            let dz = at(i, j + 1) - at(i, j.saturating_sub(1));
            let n = [-dx, 2.0 * step, -dz];
            let len = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt().max(1e-6);
            positions.push(p);
            normals.push([n[0] / len, n[1] / len, n[2] / len]);
            uvs.push([i as f32 / cells as f32, j as f32 / cells as f32]);
        }
    }

    let mut indices = Vec::with_capacity((cells * cells * 6) as usize);
    for j in 0..cells {
        for i in 0..cells {
            let a = j * side + i;
            let b = a + 1;
            let c = a + side + 1;
            let d = a + side;
            indices.extend_from_slice(&[a, b, c, a, c, d]);
        }
    }

    ChunkBuildOutput {
        job_id: spec.job_id,
        coord: spec.coord,
        revision: spec.revision,
        neighbor_revisions: spec.neighbor_revisions,
        epoch: spec.epoch,
        lod: spec.lod,
        material_ids: vec![1_u16; positions.len()],
        collision_vertices: positions.clone(),
        collision_indices: indices.clone(),
        positions,
        normals,
        uvs,
        indices,
        aabb_min,
        aabb_max,
    }
}

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedChunkJobsNode {
    base: Base<Node>,
    scheduler: ChunkJobScheduler,
    known_specs: BTreeMap<u64, ChunkJobSpec>,
    staged_outputs: BTreeMap<u64, ChunkBuildOutput>,
    workers: Option<BackgroundWorkers>,
    worker_seed: u64,
    tile_span_m: f32,
    ring_meta: BTreeMap<u64, RingMeta>,
    in_flight: BTreeMap<u64, RingMeta>,
    ready_buffer: BTreeMap<u64, ReadyEntry>,
    bg_dispatched: u64,
    bg_completed: u64,
    bg_discarded: u64,
    last_build_us: u64,
    max_build_us: u64,
}

#[godot_api]
impl INode for SeedChunkJobsNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            scheduler: ChunkJobScheduler::new(),
            known_specs: BTreeMap::new(),
            staged_outputs: BTreeMap::new(),
            workers: None,
            worker_seed: 0,
            tile_span_m: DEFAULT_TILE_SPAN_M,
            ring_meta: BTreeMap::new(),
            in_flight: BTreeMap::new(),
            ready_buffer: BTreeMap::new(),
            bg_dispatched: 0,
            bg_completed: 0,
            bg_discarded: 0,
            last_build_us: 0,
            max_build_us: 0,
        }
    }
}

impl SeedChunkJobsNode {
    fn ensure_workers(&mut self) -> bool {
        if self.workers.is_none() {
            self.workers = Some(BackgroundWorkers::spawn(default_worker_count()));
        }
        self.workers
            .as_ref()
            .is_some_and(|workers| workers.worker_count() > 0)
    }

    /// Record one finished background output through the scheduler's `Ready` transition
    /// and buffer it until the caller commits, cancels, or polls it.
    fn absorb_result(&mut self, result: WorkResult) {
        let job_id = result.output.job_id;
        let meta = self.in_flight.remove(&job_id);
        self.last_build_us = result.build_us;
        self.max_build_us = self.max_build_us.max(result.build_us);
        let vertex_count = result.output.positions.len();
        let triangle_count = result.output.indices.len() / 3;
        let coord = result.output.coord;
        let lod = result.output.lod;
        if meta.is_some() && self.scheduler.complete_job(result.output) {
            self.bg_completed = self.bg_completed.saturating_add(1);
            let meta = meta.unwrap_or(RingMeta { ring: 0, order: 0 });
            self.ready_buffer.insert(job_id, ReadyEntry {
                job_id,
                ring: meta.ring,
                order: meta.order,
                coord,
                lod,
                vertex_count,
                triangle_count,
                build_us: result.build_us,
            });
        } else {
            self.bg_discarded = self.bg_discarded.saturating_add(1);
            self.ring_meta.remove(&job_id);
        }
    }

    /// Buffered ready entries in (ring, order, job id) order.
    fn sorted_ready(&self) -> Vec<ReadyEntry> {
        let mut ready: Vec<ReadyEntry> = self.ready_buffer.values().copied().collect();
        ready.sort_by(|a, b| {
            a.ring
                .cmp(&b.ring)
                .then_with(|| a.order.cmp(&b.order))
                .then_with(|| a.job_id.cmp(&b.job_id))
        });
        ready
    }

    /// Drops buffered entries whose chunk no longer has a `Ready` job (cancelled by radius
    /// or invalidation).
    fn prune_ready_buffer(&mut self) {
        let scheduler = &self.scheduler;
        self.ready_buffer
            .retain(|_, entry| scheduler.chunk_state(entry.coord) == ChunkJobState::Ready);
    }

    fn ready_json(&self, ready: &[ReadyEntry]) -> GString {
        let items: Vec<serde_json::Value> = ready
            .iter()
            .map(|entry| {
                json!({
                    "job_id": u64_to_i64_sat(entry.job_id),
                    "ring": entry.ring,
                    "order": entry.order,
                    "coord": [entry.coord.x, entry.coord.y, entry.coord.z],
                    "lod": entry.lod,
                    "vertex_count": usize_to_i32_sat(entry.vertex_count),
                    "triangle_count": usize_to_i32_sat(entry.triangle_count),
                    "build_us": u64_to_i64_sat(entry.build_us)
                })
            })
            .collect();
        encode_json(json!({
            "ok": true,
            "ready": items,
            "in_flight": usize_to_i32_sat(self.in_flight.len()),
            "buffered": usize_to_i32_sat(self.ready_buffer.len()),
            "discarded": u64_to_i64_sat(self.bg_discarded)
        }))
    }

    fn stop_workers(&mut self) {
        if let Some(mut workers) = self.workers.take() {
            workers.join();
        }
        self.in_flight.clear();
        self.ready_buffer.clear();
    }
}

#[godot_api]
impl SeedChunkJobsNode {
    /// Enqueue a chunk streaming build job and return its spec as JSON.
    #[func]
    pub fn enqueue_chunk_job(
        &mut self,
        cx: i32,
        cy: i32,
        cz: i32,
        priority: i32,
        lod: i32,
    ) -> GString {
        let clamped_lod = lod.clamp(0, u8::MAX as i32) as u8;
        let coord = ChunkCoord::new(cx, cy, cz);
        let spec = self.scheduler.enqueue_job(coord, priority, clamped_lod);
        self.known_specs.insert(spec.job_id, spec.clone());

        encode_json(json!({
            "ok": true,
            "job_id": u64_to_i64_sat(spec.job_id),
            "coord": [spec.coord.x, spec.coord.y, spec.coord.z],
            "revision": u64_to_i64_sat(spec.revision),
            "neighbor_revisions": spec.neighbor_revisions,
            "epoch": u64_to_i64_sat(spec.epoch),
            "priority": spec.priority,
            "lod": spec.lod,
            "state": self.scheduler.chunk_state(coord).as_str()
        }))
    }

    /// Pop the highest-priority queued job into `Meshing` state and return its spec as JSON.
    #[func]
    pub fn pop_next_job(&mut self) -> GString {
        let Some(spec) = self.scheduler.pop_next_job() else {
            return encode_json(json!({
                "ok": false,
                "code": "empty_queue",
                "job_id": 0
            }));
        };
        self.known_specs.insert(spec.job_id, spec.clone());
        encode_json(json!({
            "ok": true,
            "job_id": u64_to_i64_sat(spec.job_id),
            "coord": [spec.coord.x, spec.coord.y, spec.coord.z],
            "revision": u64_to_i64_sat(spec.revision),
            "neighbor_revisions": spec.neighbor_revisions,
            "epoch": u64_to_i64_sat(spec.epoch),
            "priority": spec.priority,
            "lod": spec.lod,
            "state": "meshing"
        }))
    }

    /// Bump the streaming epoch (e.g., on teleport) and cancel all pending/in-flight jobs.
    #[func]
    pub fn bump_epoch(&mut self) -> i64 {
        let epoch = self.scheduler.bump_epoch();
        self.ready_buffer.clear();
        u64_to_i64_sat(epoch)
    }

    /// Invalidate `coord` and its 6 face-adjacent neighbors without dropping active collision.
    #[func]
    pub fn invalidate_chunk(
        &mut self,
        cx: i32,
        cy: i32,
        cz: i32,
        new_revision: i64,
    ) -> GString {
        let coord = ChunkCoord::new(cx, cy, cz);
        let requested_rev = if new_revision > 0 {
            new_revision as u64
        } else {
            0
        };
        let (applied_rev, cancelled_count) = self
            .scheduler
            .invalidate_chunk_and_neighbors(coord, requested_rev);
        self.prune_ready_buffer();

        encode_json(json!({
            "ok": true,
            "coord": [cx, cy, cz],
            "revision": u64_to_i64_sat(applied_rev),
            "cancelled_count": usize_to_i32_sat(cancelled_count),
            "has_active_collision": self.scheduler.has_active_collision(coord)
        }))
    }

    /// Synthesize a plain-data `ChunkBuildOutput` for `job_id` and mark it `Ready`.
    #[func]
    pub fn complete_synthetic_job(&mut self, job_id: i64) -> GString {
        if job_id <= 0 {
            return encode_json(json!({
                "ok": false,
                "code": "invalid_job_id",
                "job_id": job_id
            }));
        }
        let id = job_id as u64;
        let Some(spec) = self.known_specs.get(&id).cloned() else {
            return encode_json(json!({
                "ok": false,
                "code": "not_found",
                "job_id": job_id
            }));
        };

        let output = ChunkBuildOutput::synthetic_for_spec(&spec);
        let vertex_count = output.positions.len();
        let collision_triangle_count = output.collision_indices.len() / 3;
        let accepted_ready = self.scheduler.complete_job(output.clone());
        self.staged_outputs.insert(id, output);

        encode_json(json!({
            "ok": accepted_ready,
            "job_id": job_id,
            "coord": [spec.coord.x, spec.coord.y, spec.coord.z],
            "revision": u64_to_i64_sat(spec.revision),
            "epoch": u64_to_i64_sat(spec.epoch),
            "vertex_count": usize_to_i32_sat(vertex_count),
            "collision_triangle_count": usize_to_i32_sat(collision_triangle_count),
            "state": if accepted_ready { "ready" } else { "stale_or_cancelled" }
        }))
    }

    /// Run the strict safe-commit guard for `job_id` and return the `CommitDecision` as JSON.
    #[func]
    pub fn try_commit_job(&mut self, job_id: i64) -> GString {
        if job_id <= 0 {
            return encode_json(json!({
                "ok": false,
                "code": "invalid_job_id",
                "decision": "rejected_cancelled",
                "job_id": job_id
            }));
        }
        let id = job_id as u64;
        self.ready_buffer.remove(&id);
        self.ring_meta.remove(&id);
        let Some(spec) = self.known_specs.get(&id).cloned() else {
            return encode_json(json!({
                "ok": false,
                "code": "not_found",
                "decision": "rejected_cancelled",
                "job_id": job_id
            }));
        };

        let decision = match self.scheduler.try_commit_ready(id) {
            Some(dec) => {
                self.staged_outputs.remove(&id);
                dec
            }
            None => {
                let output = self
                    .staged_outputs
                    .remove(&id)
                    .unwrap_or_else(|| ChunkBuildOutput::synthetic_for_spec(&spec));
                self.scheduler.try_commit(output)
            }
        };

        let committed = decision == CommitDecision::Committed;
        encode_json(json!({
            "ok": committed,
            "job_id": job_id,
            "decision": decision.as_str(),
            "coord": [spec.coord.x, spec.coord.y, spec.coord.z],
            "revision": u64_to_i64_sat(spec.revision),
            "epoch": u64_to_i64_sat(spec.epoch),
            "has_active_collision": self.scheduler.has_active_collision(spec.coord),
            "stale_rejected_count": u64_to_i64_sat(self.scheduler.stale_rejected_count())
        }))
    }

    /// Cancel a specific pending/in-flight job by `job_id`.
    #[func]
    pub fn cancel_job(&mut self, job_id: i64) -> bool {
        if job_id <= 0 {
            return false;
        }
        let id = job_id as u64;
        self.staged_outputs.remove(&id);
        self.ready_buffer.remove(&id);
        self.ring_meta.remove(&id);
        self.scheduler.cancel_job(id)
    }

    /// Cancel all pending/in-flight jobs outside `max_radius` of `(center_x, center_y, center_z)`.
    #[func]
    pub fn cancel_outside_radius(
        &mut self,
        center_x: i32,
        center_y: i32,
        center_z: i32,
        max_radius: i32,
    ) -> i32 {
        let center = ChunkCoord::new(center_x, center_y, center_z);
        let cancelled = self.scheduler.cancel_outside_radius(center, max_radius);
        self.prune_ready_buffer();
        usize_to_i32_sat(cancelled)
    }

    /// Evict least-recently-used resident chunks down to `max_resident` and return evicted coords JSON.
    #[func]
    pub fn evict_lru(&mut self, max_resident: i32) -> GString {
        let cap = if max_resident > 0 {
            max_resident as usize
        } else {
            0
        };
        let evicted = self.scheduler.evict_lru(cap);
        let coords: Vec<[i32; 3]> = evicted.iter().map(|c| [c.x, c.y, c.z]).collect();
        encode_json(json!({
            "ok": true,
            "evicted_count": usize_to_i32_sat(evicted.len()),
            "evicted_coords": coords,
            "resident_count": usize_to_i32_sat(self.scheduler.resident_count())
        }))
    }

    /// Touch a resident chunk to refresh its LRU priority.
    #[func]
    pub fn touch_resident(&mut self, cx: i32, cy: i32, cz: i32) -> bool {
        self.scheduler.touch_resident(ChunkCoord::new(cx, cy, cz))
    }

    /// Number of currently pending/in-flight jobs.
    #[func]
    pub fn pending_job_count(&self) -> i32 {
        usize_to_i32_sat(self.scheduler.pending_count())
    }

    /// Number of currently resident committed chunks.
    #[func]
    pub fn resident_count(&self) -> i32 {
        usize_to_i32_sat(self.scheduler.resident_count())
    }

    /// Cumulative count of stale or cancelled build outputs rejected by the commit guard.
    #[func]
    pub fn stale_rejected_count(&self) -> i64 {
        u64_to_i64_sat(self.scheduler.stale_rejected_count())
    }

    /// Current monotonic streaming epoch.
    #[func]
    pub fn current_epoch(&self) -> i64 {
        u64_to_i64_sat(self.scheduler.current_epoch())
    }

    /// Whether `coord` currently has active committed collision geometry.
    #[func]
    pub fn has_active_collision(&self, cx: i32, cy: i32, cz: i32) -> bool {
        self.scheduler
            .has_active_collision(ChunkCoord::new(cx, cy, cz))
    }

    /// Currently active committed collision revision for `coord` (`0` if none).
    #[func]
    pub fn active_collision_revision(&self, cx: i32, cy: i32, cz: i32) -> i64 {
        let rev = self
            .scheduler
            .active_collision_revision(ChunkCoord::new(cx, cy, cz))
            .unwrap_or(0);
        u64_to_i64_sat(rev)
    }

    /// Cancel all pending/in-flight jobs, join the background workers, and clear
    /// staged/resident state cleanly.
    #[func]
    pub fn shutdown(&mut self) {
        self.scheduler.shutdown();
        self.staged_outputs.clear();
        self.stop_workers();
        self.ring_meta.clear();
    }

    /// Bind the world seed and tile edge used by background heightfield builds and start
    /// the worker pool. Returns `true` when at least one worker thread is running.
    #[func]
    pub fn configure_background_worker(&mut self, world_seed: i64, tile_span_m: f32) -> bool {
        self.worker_seed = world_seed as u64;
        self.tile_span_m = if tile_span_m.is_finite() && tile_span_m > 0.0 {
            tile_span_m
        } else {
            DEFAULT_TILE_SPAN_M
        };
        self.ensure_workers()
    }

    /// Enqueue a tile job on priority `ring` (0 immediate, 1 frustum, 2 outer) with an
    /// in-ring `order` key (lower first) and return its spec as JSON.
    #[func]
    pub fn enqueue_ring_job(&mut self, cx: i32, cz: i32, ring: i32, order: i32, lod: i32) -> GString {
        let ring = ring.clamp(0, 1000);
        let order = order.clamp(0, RING_PRIORITY_STRIDE - 1);
        let priority = -(ring.saturating_mul(RING_PRIORITY_STRIDE).saturating_add(order));
        let clamped_lod = lod.clamp(0, u8::MAX as i32) as u8;
        let coord = ChunkCoord::new(cx, 0, cz);
        let spec = self.scheduler.enqueue_job(coord, priority, clamped_lod);
        self.known_specs.insert(spec.job_id, spec.clone());
        self.ring_meta.insert(spec.job_id, RingMeta { ring, order });
        encode_json(json!({
            "ok": true,
            "job_id": u64_to_i64_sat(spec.job_id),
            "coord": [spec.coord.x, spec.coord.y, spec.coord.z],
            "ring": ring,
            "order": order,
            "revision": u64_to_i64_sat(spec.revision),
            "epoch": u64_to_i64_sat(spec.epoch),
            "lod": spec.lod
        }))
    }

    /// Pop up to `max_jobs` queued jobs (lowest ring first) and build them on the worker
    /// pool. Returns the number of jobs handed off the main thread.
    #[func]
    pub fn dispatch_background(&mut self, max_jobs: i32) -> i32 {
        if max_jobs <= 0 || !self.ensure_workers() {
            return 0;
        }
        let mut dispatched = 0_i32;
        while dispatched < max_jobs {
            let Some(spec) = self.scheduler.pop_next_job() else {
                break;
            };
            let job_id = spec.job_id;
            let meta = self
                .ring_meta
                .get(&job_id)
                .copied()
                .unwrap_or(RingMeta { ring: 2, order: 0 });
            let item = WorkItem {
                spec,
                seed: self.worker_seed,
                tile_span_m: self.tile_span_m,
            };
            let submitted = self
                .workers
                .as_ref()
                .is_some_and(|workers| workers.submit(item));
            if !submitted {
                self.scheduler.cancel_job(job_id);
                break;
            }
            self.in_flight.insert(job_id, meta);
            self.bg_dispatched = self.bg_dispatched.saturating_add(1);
            dispatched += 1;
        }
        dispatched
    }

    /// Absorb up to `max_results` finished background outputs without blocking (`<= 0`
    /// absorbs everything available). Ready entries are sorted by (ring, order, job id).
    #[func]
    pub fn poll_background(&mut self, max_results: i32) -> GString {
        let limit = if max_results > 0 {
            max_results as usize
        } else {
            usize::MAX
        };
        loop {
            let next = match self.workers.as_ref() {
                Some(workers) => workers.result_rx.try_recv(),
                None => Err(TryRecvError::Disconnected),
            };
            let Ok(result) = next else {
                break;
            };
            self.absorb_result(result);
        }
        self.prune_ready_buffer();
        let mut ready = self.sorted_ready();
        ready.truncate(limit);
        for entry in &ready {
            self.ready_buffer.remove(&entry.job_id);
        }
        self.ready_json(&ready)
    }

    /// Block (up to `timeout_ms`) until every in-flight background job has returned and
    /// report every buffered ready output without consuming it (a later
    /// `poll_background` still delivers it). Used by deterministic tests and shutdown.
    #[func]
    pub fn drain_background_blocking(&mut self, timeout_ms: i32) -> GString {
        let deadline = Instant::now() + Duration::from_millis(timeout_ms.max(0) as u64);
        while !self.in_flight.is_empty() {
            let remaining = deadline.saturating_duration_since(Instant::now());
            if remaining.is_zero() {
                break;
            }
            let next = match self.workers.as_ref() {
                Some(workers) => workers.result_rx.recv_timeout(remaining),
                None => Err(RecvTimeoutError::Disconnected),
            };
            let Ok(result) = next else {
                break;
            };
            self.absorb_result(result);
        }
        self.prune_ready_buffer();
        let ready = self.sorted_ready();
        self.ready_json(&ready)
    }

    /// Number of jobs currently being built off the main thread.
    #[func]
    pub fn background_in_flight(&self) -> i32 {
        usize_to_i32_sat(self.in_flight.len())
    }

    /// Background pool counters and build timings as JSON.
    #[func]
    pub fn get_background_stats(&self) -> GString {
        let budget = unified_worker_budget();
        encode_json(json!({
            "ok": true,
            "workers": usize_to_i32_sat(self.workers.as_ref().map_or(0, BackgroundWorkers::worker_count)),
            "unified_budget": usize_to_i32_sat(budget),
            "worker_cap": usize_to_i32_sat(chunk_jobs_worker_cap(budget)),
            "dispatched": u64_to_i64_sat(self.bg_dispatched),
            "completed": u64_to_i64_sat(self.bg_completed),
            "discarded": u64_to_i64_sat(self.bg_discarded),
            "in_flight": usize_to_i32_sat(self.in_flight.len()),
            "pending": usize_to_i32_sat(self.scheduler.pending_count()),
            "last_build_us": u64_to_i64_sat(self.last_build_us),
            "max_build_us": u64_to_i64_sat(self.max_build_us),
            "tile_span_m": self.tile_span_m
        }))
    }
}
