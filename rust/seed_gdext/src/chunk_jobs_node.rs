//! Godot `Node` wrapper exposing `seed_core::terrain_jobs::ChunkJobScheduler`
//! for M2 async terrain chunk streaming and safe commit (`215A`).

use godot::prelude::*;
use seed_core::serde_json::{self, json};
use seed_core::terrain_jobs::{
    ChunkBuildOutput, ChunkCoord, ChunkJobScheduler, ChunkJobSpec, CommitDecision,
};
use std::collections::BTreeMap;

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

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedChunkJobsNode {
    base: Base<Node>,
    scheduler: ChunkJobScheduler,
    known_specs: BTreeMap<u64, ChunkJobSpec>,
    staged_outputs: BTreeMap<u64, ChunkBuildOutput>,
}

#[godot_api]
impl INode for SeedChunkJobsNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            scheduler: ChunkJobScheduler::new(),
            known_specs: BTreeMap::new(),
            staged_outputs: BTreeMap::new(),
        }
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

    /// Cancel all pending/in-flight jobs and clear staged/resident state cleanly.
    #[func]
    pub fn shutdown(&mut self) {
        self.scheduler.shutdown();
        self.staged_outputs.clear();
    }
}
