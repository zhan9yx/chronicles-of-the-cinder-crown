//! Bounded asynchronous surface patch queue. The worker uses the live
//! WorldGen pipeline and builds mesh and MultiMesh buffers entirely in Rust.

use godot::prelude::*;
use seed_core::relief::pipeline::ReliefWorldPipeline;
use seed_core::relief::stamp_blend::{StampPlacement, SurfaceStamp};
use seed_core::relief::surface_layout::{COLLISION_BOX_FLOATS, SURFACE_LAYOUT_VERSION};
use seed_core::relief::surface_patch_render::{
    INSTANCE_FLOATS, PatchBudget, PatchFrame, build_live_patch,
};
use seed_core::relief::{PointQ, TerrainRevision, meters_to_q};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, mpsc};
use std::thread::{self, JoinHandle};
use std::time::Instant;

use crate::world_gen_node::SeedWorldGenNode;

const MAX_STAMPS: usize = 128;
const MAX_STAMP_JSON_BYTES: usize = 8 * 1024 * 1024;

#[derive(Clone, Copy, PartialEq, Eq)]
struct Snapshot {
    terrain: TerrainRevision,
    site: Option<[u8; 32]>,
}

impl Snapshot {
    fn read(pipeline: &ReliefWorldPipeline) -> Self {
        Self {
            terrain: pipeline.revision(),
            site: pipeline.active_site_v7().map(|s| s.digest),
        }
    }
}

#[derive(PartialEq)]
struct StampInput {
    json: String,
    origin: PointQ,
    tangent: [f64; 2],
    priority: u8,
    layer: i8,
}

impl StampInput {
    fn parse(dict: &VarDictionary) -> Option<Self> {
        let json = dict
            .get("stamp_json")?
            .try_to::<GString>()
            .ok()?
            .to_string();
        let origin = dict.get("origin_xz")?.try_to::<Vector2>().ok()?;
        let tangent = match dict.get("tangent_xz") {
            Some(v) => v.try_to::<Vector2>().ok()?,
            None => Vector2::DOWN,
        };
        if !origin.is_finite()
            || !tangent.is_finite()
            || tangent.length_squared() < 1e-12
            || json.is_empty()
        {
            return None;
        }
        let integer = |key: &str, default| match dict.get(key) {
            Some(v) => v.try_to::<i64>().ok(),
            None => Some(default),
        };
        Some(Self {
            json,
            origin: PointQ::new(
                meters_to_q(f64::from(origin.x)).ok()?,
                meters_to_q(f64::from(origin.y)).ok()?,
            ),
            tangent: [f64::from(tangent.x), f64::from(tangent.y)],
            priority: u8::try_from(integer("priority", 1)?).ok()?,
            layer: i8::try_from(integer("layer", 0)?).ok()?,
        })
    }
}

struct PreparedStamp {
    stamp: SurfaceStamp,
    origin: PointQ,
    tangent: [f64; 2],
    priority: u8,
    layer: i8,
}

impl PreparedStamp {
    fn new(input: &StampInput) -> Result<Self, String> {
        let stamp = SurfaceStamp::from_json(&input.json).map_err(|e| e.to_string())?;
        StampPlacement::new(
            &stamp,
            input.origin,
            input.tangent,
            input.priority,
            input.layer,
        )
        .map_err(|e| e.to_string())?;
        Ok(Self {
            stamp,
            origin: input.origin,
            tangent: input.tangent,
            priority: input.priority,
            layer: input.layer,
        })
    }

    fn as_placement(&self) -> Option<StampPlacement<'_>> {
        StampPlacement::new(
            &self.stamp,
            self.origin,
            self.tangent,
            self.priority,
            self.layer,
        )
        .ok()
    }
}

struct Job {
    source_epoch: u64,
    snapshot: Snapshot,
    world: Arc<ReliefWorldPipeline>,
    stamps: Arc<Vec<StampInput>>,
    tile: Vector2i,
    budget: PatchBudget,
}

/// Transfer raw, typed engine element arrays across the channel. Owned Godot
/// PackedArrays are !Send in gdext 0.5, so poll only performs the engine copy.
/// The worker does all per-element conversion, indexing, and scatter.
struct Upload {
    frame: PatchFrame,
    positions: Vec<Vector3>,
    normals: Vec<Vector3>,
    colors: Vec<Color>,
    uv2: Vec<Vector2>,
}

impl Upload {
    fn new(mut frame: PatchFrame) -> Self {
        let vec3 = |[x, y, z]: [f32; 3]| Vector3::new(x, y, z);
        let positions = std::mem::take(&mut frame.mesh.positions)
            .into_iter()
            .map(vec3)
            .collect();
        let normals = std::mem::take(&mut frame.mesh.normals)
            .into_iter()
            .map(vec3)
            .collect();
        let colors = std::mem::take(&mut frame.mesh.colors)
            .into_iter()
            .map(|[r, g, b, a]| Color::from_rgba(r, g, b, a))
            .collect();
        let uv2 = std::mem::take(&mut frame.mesh.uv2)
            .into_iter()
            .map(|[u, v]| Vector2::new(u, v))
            .collect();
        Self {
            frame,
            positions,
            normals,
            colors,
            uv2,
        }
    }
}

struct Output {
    source_epoch: u64,
    tile: Vector2i,
    snapshot: Snapshot,
    result: Result<Option<Upload>, String>,
    worker_usec: u64,
    stamp_error: String,
}

struct Worker {
    queue: Option<mpsc::SyncSender<Job>>,
    results: mpsc::Receiver<Output>,
    thread: Option<JoinHandle<()>>,
    epoch: Arc<AtomicU64>,
}

impl Worker {
    fn start(epoch: u64) -> Option<Self> {
        let (queue, jobs) = mpsc::sync_channel::<Job>(1);
        let (output, results) = mpsc::channel();
        let epoch = Arc::new(AtomicU64::new(epoch));
        let live_epoch = Arc::clone(&epoch);
        let thread = thread::Builder::new()
            .name("seed-surface-patch".into())
            .spawn(move || {
                let mut checked_stamps: Option<Arc<Vec<StampInput>>> = None;
                let mut prepared = Vec::new();
                let mut stamp_error = String::new();
                while let Ok(job) = jobs.recv() {
                    let t0 = Instant::now();
                    let stale = || live_epoch.load(Ordering::Acquire) != job.source_epoch;
                    let result = if stale() {
                        Ok(None)
                    } else {
                        if !checked_stamps
                            .as_ref()
                            .is_some_and(|last| Arc::ptr_eq(last, &job.stamps))
                        {
                            match job
                                .stamps
                                .iter()
                                .map(PreparedStamp::new)
                                .collect::<Result<Vec<_>, _>>()
                            {
                                Ok(stamps) => {
                                    prepared = stamps;
                                    stamp_error.clear();
                                }
                                Err(error) => stamp_error = error,
                            }
                            checked_stamps = Some(Arc::clone(&job.stamps));
                        }
                        let placements: Vec<_> = prepared
                            .iter()
                            .filter_map(PreparedStamp::as_placement)
                            .collect();
                        let tile = [i64::from(job.tile.x), i64::from(job.tile.y)];
                        build_live_patch(&job.world, tile, &placements, job.budget, stale)
                            .map(|frame| frame.map(Upload::new))
                            .map_err(|e| e.to_string())
                    };
                    let message = Output {
                        source_epoch: job.source_epoch,
                        tile: job.tile,
                        snapshot: job.snapshot,
                        result,
                        worker_usec: t0.elapsed().as_micros() as u64,
                        stamp_error: stamp_error.clone(),
                    };
                    if output.send(message).is_err() {
                        break;
                    }
                }
            })
            .ok()?;
        Some(Self {
            queue: Some(queue),
            results,
            thread: Some(thread),
            epoch,
        })
    }
}

impl Drop for Worker {
    fn drop(&mut self) {
        self.epoch.fetch_add(1, Ordering::Release);
        self.queue.take();
        if let Some(thread) = self.thread.take() {
            let _ = thread.join();
        }
    }
}

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedSurfacePatchNode {
    base: Base<Node>,
    world_gen: Option<Gd<SeedWorldGenNode>>,
    pipeline: Option<Arc<ReliefWorldPipeline>>,
    snapshot: Option<Snapshot>,
    stamps: Arc<Vec<StampInput>>,
    worker: Option<Worker>,
    pending: bool,
    epoch: u64,
}

#[godot_api]
impl INode for SeedSurfacePatchNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            world_gen: None,
            pipeline: None,
            snapshot: None,
            stamps: Arc::new(Vec::new()),
            worker: None,
            pending: false,
            epoch: 1,
        }
    }
}

impl SeedSurfacePatchNode {
    fn invalidate(&mut self) {
        self.epoch = self.epoch.wrapping_add(1);
        if let Some(worker) = &self.worker {
            worker.epoch.store(self.epoch, Ordering::Release);
        }
    }

    fn refresh_source(&mut self) {
        let pipeline = self
            .world_gen
            .as_ref()
            .filter(|node| node.is_instance_valid())
            .and_then(|node| node.bind().surface_patch_pipeline());
        let snapshot = pipeline.as_deref().map(Snapshot::read);
        let same_source = match (&self.pipeline, &pipeline) {
            (Some(before), Some(now)) => Arc::ptr_eq(before, now),
            (None, None) => true,
            _ => false,
        };
        if !same_source || snapshot != self.snapshot {
            self.pipeline = pipeline;
            self.snapshot = snapshot;
            self.invalidate();
        }
    }
}

#[godot_api]
impl SeedSurfacePatchNode {
    #[func]
    pub fn configure(&mut self, world_gen: Gd<Node>) -> bool {
        let Ok(gen_node) = world_gen.try_cast::<SeedWorldGenNode>() else {
            return false;
        };
        self.world_gen = Some(gen_node);
        self.refresh_source();
        self.pipeline.is_some()
    }

    #[func]
    pub fn material_layout_version(&self) -> i32 {
        SURFACE_LAYOUT_VERSION as i32
    }

    #[func]
    pub fn source_epoch(&mut self) -> i64 {
        self.refresh_source();
        if self.pipeline.is_some() {
            self.epoch as i64
        } else {
            -1
        }
    }

    /// Paired with source_epoch so the renderer can reject an older resident
    /// collider while the terrain streamer is swapping in the edited tile.
    #[func]
    pub fn source_terrain_revision(&self) -> i64 {
        self.snapshot
            .map_or(-1, |s| s.terrain.terrain_edit_revision as i64)
    }

    /// Replace the local stamp set. Metadata is checked here. JSON raster
    /// validation runs on the worker and retains the last valid group on error.
    #[func]
    pub fn set_stamps(&mut self, records: VarArray) -> bool {
        if records.len() > MAX_STAMPS {
            return false;
        }
        let mut bytes = 0;
        let mut inputs = Vec::with_capacity(records.len());
        for item in records.iter_shared() {
            let Some(input) = item
                .try_to::<VarDictionary>()
                .ok()
                .and_then(|d| StampInput::parse(&d))
            else {
                return false;
            };
            bytes += input.json.len();
            if bytes > MAX_STAMP_JSON_BYTES {
                return false;
            }
            inputs.push(input);
        }
        if &inputs != self.stamps.as_ref() {
            self.stamps = Arc::new(inputs);
            self.invalidate();
        }
        true
    }

    #[func]
    pub fn request_tile(
        &mut self,
        tile: Vector2i,
        stride: i32,
        triangle_budget: i32,
        grass_budget: i32,
        gravel_budget: i32,
        decal: bool,
    ) -> bool {
        if self.pending
            || ![1, 2, 5].contains(&stride)
            || !(1..=18_000).contains(&triangle_budget)
            || !(0..=192).contains(&grass_budget)
            || !(0..=128).contains(&gravel_budget)
        {
            return false;
        }
        self.refresh_source();
        let (Some(world), Some(snapshot)) = (&self.pipeline, self.snapshot) else {
            return false;
        };
        if self.worker.is_none() {
            self.worker = Worker::start(self.epoch);
        }
        let Some(worker) = &self.worker else {
            return false;
        };
        let job = Job {
            tile,
            source_epoch: self.epoch,
            snapshot,
            world: Arc::clone(world),
            stamps: Arc::clone(&self.stamps),
            budget: PatchBudget {
                stride: stride as usize,
                triangles: triangle_budget as usize,
                grass: grass_budget as usize,
                gravel: gravel_budget as usize,
                decal,
            },
        };
        self.pending = worker
            .queue
            .as_ref()
            .is_some_and(|queue| queue.try_send(job).is_ok());
        self.pending
    }

    #[func]
    pub fn poll_tile(&mut self) -> VarDictionary {
        self.refresh_source();
        let mut packet = VarDictionary::new();
        let Some(worker) = &self.worker else {
            return packet;
        };
        let result = match worker.results.try_recv() {
            Ok(result) => result,
            Err(mpsc::TryRecvError::Empty) => return packet,
            Err(mpsc::TryRecvError::Disconnected) => {
                self.worker = None;
                self.pending = false;
                packet.set("ok", false);
                packet.set("error", "surface patch worker disconnected");
                return packet;
            }
        };
        self.pending = false;
        packet.set("tile", result.tile);
        packet.set("source_epoch", result.source_epoch as i64);
        packet.set("worker_usec", result.worker_usec as i64);
        packet.set("stamp_error", &GString::from(result.stamp_error.as_str()));
        let current = result.source_epoch == self.epoch && Some(result.snapshot) == self.snapshot;
        let upload = match result.result {
            Ok(Some(upload)) if current => upload,
            Err(error) if current => {
                packet.set("ok", false);
                packet.set("error", &GString::from(error.as_str()));
                return packet;
            }
            _ => {
                packet.set("ok", false);
                packet.set("stale", true);
                return packet;
            }
        };
        packet.set("ok", true);
        packet.set(
            "material_layout_version",
            upload.frame.material_layout_version as i32,
        );
        packet.set("pitch_mm", 50);
        packet.set("stride", upload.frame.stride as i32);
        packet.set(
            "positions",
            &PackedVector3Array::from(upload.positions.as_slice()),
        );
        packet.set(
            "normals",
            &PackedVector3Array::from(upload.normals.as_slice()),
        );
        packet.set("colors", &PackedColorArray::from(upload.colors.as_slice()));
        packet.set(
            "indices",
            &PackedInt32Array::from(upload.frame.mesh.indices.as_slice()),
        );
        packet.set(
            "custom0",
            &PackedFloat32Array::from(upload.frame.mesh.custom0.as_slice()),
        );
        packet.set(
            "custom1",
            &PackedFloat32Array::from(upload.frame.mesh.custom1.as_slice()),
        );
        packet.set(
            "custom2",
            &PackedFloat32Array::from(upload.frame.mesh.custom2.as_slice()),
        );
        packet.set("uv2", &PackedVector2Array::from(upload.uv2.as_slice()));
        packet.set(
            "collision_boxes",
            &PackedFloat32Array::from(upload.frame.collision_boxes.as_slice()),
        );
        packet.set(
            "collision_box_count",
            upload.frame.collision_slabs.len() as i32,
        );
        packet.set("collision_box_stride", COLLISION_BOX_FLOATS as i32);
        let zone_counts: Vec<i32> = upload
            .frame
            .zone_counts
            .iter()
            .map(|&c| c as i32)
            .collect();
        packet.set("zone_counts", &PackedInt32Array::from(zone_counts.as_slice()));
        packet.set("min_height_m", upload.frame.min_height_m);
        packet.set("max_height_m", upload.frame.max_height_m);
        packet.set("height_span_m", upload.frame.height_span_m);
        packet.set(
            "min_structural_delta_mm",
            i32::from(upload.frame.min_structural_delta_mm),
        );
        packet.set(
            "max_structural_delta_mm",
            i32::from(upload.frame.max_structural_delta_mm),
        );
        packet.set(
            "structural_relief_span_mm",
            upload.frame.structural_relief_span_mm,
        );
        packet.set(
            "max_curb_step_up_mm",
            i32::from(upload.frame.collision_report.max_curb_step_up_mm),
        );
        packet.set(
            "all_curb_steps_walkable",
            upload.frame.collision_report.all_curb_steps_walkable,
        );
        packet.set(
            "grass",
            &PackedFloat32Array::from(upload.frame.grass.as_slice()),
        );
        packet.set(
            "gravel",
            &PackedFloat32Array::from(upload.frame.gravel.as_slice()),
        );
        packet.set(
            "grass_instances",
            (upload.frame.grass.len() / INSTANCE_FLOATS) as i32,
        );
        packet.set(
            "gravel_instances",
            (upload.frame.gravel.len() / INSTANCE_FLOATS) as i32,
        );
        packet.set("road_grade_mask", i32::from(upload.frame.road_grade_mask));
        packet.set("road_cells", upload.frame.road_cells as i32);
        packet.set("paved_cells", upload.frame.paved_cells as i32);
        packet.set("protected_cells", upload.frame.protected_cells as i32);
        packet.set("stamp_cells", upload.frame.stamp_cells as i32);
        if let Some([x, y, z]) = upload.frame.decal_position {
            packet.set("decal_position", Vector3::new(x, y, z));
        }
        packet
    }
}
