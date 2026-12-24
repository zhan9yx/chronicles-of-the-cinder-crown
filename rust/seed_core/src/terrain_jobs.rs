//! Deterministic async terrain chunk streaming scheduler and safe-commit guard (`215A`).
//!
//! Coordinates chunk mesh/collision build jobs across `Unloaded -> Queued -> Meshing -> Ready ->
//! Committed -> Evicting` without holding any Godot `Node` or `RID` references. All build outputs
//! are plain `Send + Sync` data arrays, and commits are strictly guarded by epoch, chunk revision,
//! 6-neighbor revisions, and cancellation state.

use crate::voxel_edits::CollisionDirtyChunk;
use serde::{Deserialize, Serialize};
use std::cmp::Reverse;
use std::collections::{BTreeMap, BTreeSet};

/// Maximum number of edit rebuilds dispatched in one batch or held in flight.
pub const MAX_EDIT_REBUILD_BATCH: usize = 32;

/// Lifecycle state of a terrain chunk streaming job.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum ChunkJobState {
    Unloaded,
    Queued,
    Meshing,
    Ready,
    Committed,
    Evicting,
}

impl ChunkJobState {
    /// Stable lowercase identifier for serialization and bridge diagnostics.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Unloaded => "unloaded",
            Self::Queued => "queued",
            Self::Meshing => "meshing",
            Self::Ready => "ready",
            Self::Committed => "committed",
            Self::Evicting => "evicting",
        }
    }
}

/// Integer 3D coordinate identifying a terrain chunk.
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize,
)]
pub struct ChunkCoord {
    pub x: i32,
    pub y: i32,
    pub z: i32,
}

impl ChunkCoord {
    /// Construct a chunk coordinate.
    pub const fn new(x: i32, y: i32, z: i32) -> Self {
        Self { x, y, z }
    }

    /// Return the 6 face-adjacent neighbor coordinates in canonical order:
    /// `[+X, -X, +Y, -Y, +Z, -Z]`.
    pub const fn neighbors_6(self) -> [Self; 6] {
        [
            Self::new(self.x.saturating_add(1), self.y, self.z),
            Self::new(self.x.saturating_sub(1), self.y, self.z),
            Self::new(self.x, self.y.saturating_add(1), self.z),
            Self::new(self.x, self.y.saturating_sub(1), self.z),
            Self::new(self.x, self.y, self.z.saturating_add(1)),
            Self::new(self.x, self.y, self.z.saturating_sub(1)),
        ]
    }

    /// Chebyshev (L-infinity) distance in 3D chunk coordinates.
    pub fn chebyshev_distance(self, other: Self) -> i32 {
        let dx = (self.x as i64 - other.x as i64).abs();
        let dy = (self.y as i64 - other.y as i64).abs();
        let dz = (self.z as i64 - other.z as i64).abs();
        let max_d = dx.max(dy).max(dz);
        if max_d > i32::MAX as i64 {
            i32::MAX
        } else {
            max_d as i32
        }
    }

    /// Squared Euclidean distance in chunk coordinates.
    pub fn distance_sq(self, other: Self) -> i64 {
        let dx = self.x as i64 - other.x as i64;
        let dy = self.y as i64 - other.y as i64;
        let dz = self.z as i64 - other.z as i64;
        dx.saturating_mul(dx)
            .saturating_add(dy.saturating_mul(dy))
            .saturating_add(dz.saturating_mul(dz))
    }
}

/// Immutable specification for a single async chunk build job.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ChunkJobSpec {
    pub job_id: u64,
    pub coord: ChunkCoord,
    pub revision: u64,
    pub neighbor_revisions: [u64; 6],
    pub epoch: u64,
    pub priority: i32,
    pub lod: u8,
}

/// Pure plain-data chunk mesh and collision build output.
///
/// Strictly `Send + Sync` with zero Godot `Node` or `RID` references so worker threads
/// can produce outputs safely and hand them off to the main-thread commit guard.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ChunkBuildOutput {
    pub job_id: u64,
    pub coord: ChunkCoord,
    pub revision: u64,
    pub neighbor_revisions: [u64; 6],
    pub epoch: u64,
    pub lod: u8,
    pub positions: Vec<[f32; 3]>,
    pub normals: Vec<[f32; 3]>,
    pub uvs: Vec<[f32; 2]>,
    pub material_ids: Vec<u16>,
    pub indices: Vec<u32>,
    pub collision_vertices: Vec<[f32; 3]>,
    pub collision_indices: Vec<u32>,
    pub aabb_min: [f32; 3],
    pub aabb_max: [f32; 3],
}

impl ChunkBuildOutput {
    /// Construct a deterministic, valid plain-data build output for a given `ChunkJobSpec`.
    ///
    /// Produces a flat top-surface quad mesh with matching collision triangles and AABB.
    pub fn synthetic_for_spec(spec: &ChunkJobSpec) -> Self {
        let span = 8.0_f32;
        let ox = spec.coord.x as f32 * span;
        let oy = spec.coord.y as f32 * span;
        let oz = spec.coord.z as f32 * span;
        let y_top = oy + 1.0_f32 + (spec.revision.min(16) as f32) * 0.05_f32;

        let positions = vec![
            [ox, y_top, oz],
            [ox + span, y_top, oz],
            [ox + span, y_top, oz + span],
            [ox, y_top, oz + span],
        ];
        let normals = vec![[0.0, 1.0, 0.0]; 4];
        let uvs = vec![[0.0, 0.0], [1.0, 0.0], [1.0, 1.0], [0.0, 1.0]];
        let material_ids = vec![1_u16; 4];
        let indices = vec![0_u32, 1, 2, 0, 2, 3];
        let collision_vertices = positions.clone();
        let collision_indices = indices.clone();

        Self {
            job_id: spec.job_id,
            coord: spec.coord,
            revision: spec.revision,
            neighbor_revisions: spec.neighbor_revisions,
            epoch: spec.epoch,
            lod: spec.lod,
            positions,
            normals,
            uvs,
            material_ids,
            indices,
            collision_vertices,
            collision_indices,
            aabb_min: [ox, oy, oz],
            aabb_max: [ox + span, y_top, oz + span],
        }
    }

    /// Returns `true` when the build output carries valid collision geometry.
    pub fn has_collision_geometry(&self) -> bool {
        !self.collision_vertices.is_empty() && self.collision_indices.len() >= 3
    }
}

/// Result of attempting to commit a completed `ChunkBuildOutput`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum CommitDecision {
    Committed,
    RejectedStaleEpoch,
    RejectedStaleRevision,
    RejectedNeighborMismatch,
    RejectedCancelled,
}

impl CommitDecision {
    /// Stable lowercase identifier for serialization and diagnostics.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Committed => "committed",
            Self::RejectedStaleEpoch => "rejected_stale_epoch",
            Self::RejectedStaleRevision => "rejected_stale_revision",
            Self::RejectedNeighborMismatch => "rejected_neighbor_mismatch",
            Self::RejectedCancelled => "rejected_cancelled",
        }
    }
}

/// Active resident chunk metadata tracked by `ChunkJobScheduler`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ResidentChunkInfo {
    pub coord: ChunkCoord,
    pub revision: u64,
    pub epoch: u64,
    pub lod: u8,
    pub has_collision: bool,
    pub last_used_seq: u64,
    pub vertex_count: usize,
    pub collision_triangle_count: usize,
}

/// Deterministic chunk streaming job scheduler with strict safe-commit guard,
/// collision continuity tracking, and LRU resident cache eviction.
#[derive(Debug, Clone)]
pub struct ChunkJobScheduler {
    current_epoch: u64,
    next_job_id: u64,
    lru_clock: u64,
    stale_rejected_count: u64,
    expected_revisions: BTreeMap<ChunkCoord, u64>,
    applied_edit_revisions: BTreeMap<ChunkCoord, u64>,
    queued_jobs: BTreeMap<u64, ChunkJobSpec>,
    meshing_jobs: BTreeMap<u64, ChunkJobSpec>,
    ready_jobs: BTreeMap<u64, ChunkJobSpec>,
    ready_outputs: BTreeMap<u64, ChunkBuildOutput>,
    cancelled_jobs: BTreeSet<u64>,
    resident_chunks: BTreeMap<ChunkCoord, ResidentChunkInfo>,
    evicting_chunks: BTreeSet<ChunkCoord>,
}

impl Default for ChunkJobScheduler {
    fn default() -> Self {
        Self::new()
    }
}

impl ChunkJobScheduler {
    /// Create a fresh scheduler at epoch `1`.
    pub fn new() -> Self {
        Self {
            current_epoch: 1,
            next_job_id: 1,
            lru_clock: 0,
            stale_rejected_count: 0,
            expected_revisions: BTreeMap::new(),
            applied_edit_revisions: BTreeMap::new(),
            queued_jobs: BTreeMap::new(),
            meshing_jobs: BTreeMap::new(),
            ready_jobs: BTreeMap::new(),
            ready_outputs: BTreeMap::new(),
            cancelled_jobs: BTreeSet::new(),
            resident_chunks: BTreeMap::new(),
            evicting_chunks: BTreeSet::new(),
        }
    }

    /// Current monotonic streaming epoch.
    pub const fn current_epoch(&self) -> u64 {
        self.current_epoch
    }

    /// Total number of stale or cancelled build outputs rejected by `try_commit`.
    pub const fn stale_rejected_count(&self) -> u64 {
        self.stale_rejected_count
    }

    /// Total number of currently pending/in-flight jobs (`Queued + Meshing + Ready`).
    pub fn pending_count(&self) -> usize {
        self.queued_jobs
            .len()
            .saturating_add(self.meshing_jobs.len())
            .saturating_add(self.ready_jobs.len())
    }

    /// Number of currently committed resident chunks.
    pub fn resident_count(&self) -> usize {
        self.resident_chunks.len()
    }

    /// Current expected authoritative revision for `coord` (`1` baseline for unedited chunks).
    pub fn expected_revision(&self, coord: ChunkCoord) -> u64 {
        self.expected_revisions.get(&coord).copied().unwrap_or(1)
    }

    /// Current 6-neighbor revisions for `coord` in canonical `[+X, -X, +Y, -Y, +Z, -Z]` order.
    pub fn current_neighbor_revisions(&self, coord: ChunkCoord) -> [u64; 6] {
        let neighbors = coord.neighbors_6();
        [
            self.expected_revision(neighbors[0]),
            self.expected_revision(neighbors[1]),
            self.expected_revision(neighbors[2]),
            self.expected_revision(neighbors[3]),
            self.expected_revision(neighbors[4]),
            self.expected_revision(neighbors[5]),
        ]
    }

    /// Returns `true` while `coord` has an active committed collision body.
    ///
    /// Remains `true` for the old committed revision while a newer revision is
    /// `Queued`, `Meshing`, or `Ready`, preventing void fall-through during rebuilds.
    pub fn has_active_collision(&self, coord: ChunkCoord) -> bool {
        self.resident_chunks
            .get(&coord)
            .map(|info| info.has_collision)
            .unwrap_or(false)
    }

    /// Returns the currently active collision revision for `coord`, if resident.
    pub fn active_collision_revision(&self, coord: ChunkCoord) -> Option<u64> {
        self.resident_chunks
            .get(&coord)
            .filter(|info| info.has_collision)
            .map(|info| info.revision)
    }

    /// Return resident chunk metadata for `coord`, if committed.
    pub fn resident_info(&self, coord: ChunkCoord) -> Option<&ResidentChunkInfo> {
        self.resident_chunks.get(&coord)
    }

    /// Query the current `ChunkJobState` of `coord`.
    pub fn chunk_state(&self, coord: ChunkCoord) -> ChunkJobState {
        if self.evicting_chunks.contains(&coord) {
            return ChunkJobState::Evicting;
        }
        if self.ready_jobs.values().any(|spec| spec.coord == coord) {
            return ChunkJobState::Ready;
        }
        if self.meshing_jobs.values().any(|spec| spec.coord == coord) {
            return ChunkJobState::Meshing;
        }
        if self.queued_jobs.values().any(|spec| spec.coord == coord) {
            return ChunkJobState::Queued;
        }
        if self.resident_chunks.contains_key(&coord) {
            return ChunkJobState::Committed;
        }
        ChunkJobState::Unloaded
    }

    /// Enqueue a chunk build job at the current epoch and expected revisions.
    ///
    /// If a `Queued` job already exists for `coord`, it is superseded (cancelled)
    /// so the queue stays bounded and free of duplicates.
    pub fn enqueue_job(&mut self, coord: ChunkCoord, priority: i32, lod: u8) -> ChunkJobSpec {
        let stale_queued_ids: Vec<u64> = self
            .queued_jobs
            .iter()
            .filter_map(|(&id, spec)| if spec.coord == coord { Some(id) } else { None })
            .collect();
        for old_id in stale_queued_ids {
            self.queued_jobs.remove(&old_id);
            self.cancelled_jobs.insert(old_id);
        }

        let revision = self.expected_revision(coord);
        let neighbor_revisions = self.current_neighbor_revisions(coord);
        let job_id = self.next_job_id;
        self.next_job_id = self.next_job_id.saturating_add(1);

        let spec = ChunkJobSpec {
            job_id,
            coord,
            revision,
            neighbor_revisions,
            epoch: self.current_epoch,
            priority,
            lod,
        };
        self.queued_jobs.insert(job_id, spec.clone());
        spec
    }

    /// Pop the highest-priority `Queued` job deterministically and transition it to `Meshing`.
    ///
    /// Tie-breaking: higher `priority` first, then lower `job_id` first (FIFO).
    pub fn pop_next_job(&mut self) -> Option<ChunkJobSpec> {
        let best_id = self
            .queued_jobs
            .values()
            .max_by(|a, b| {
                a.priority
                    .cmp(&b.priority)
                    .then_with(|| b.job_id.cmp(&a.job_id))
            })
            .map(|spec| spec.job_id)?;

        let spec = self.queued_jobs.remove(&best_id)?;
        self.meshing_jobs.insert(best_id, spec.clone());
        Some(spec)
    }

    /// Feed a region journal's dirty chunks into the normal mesh/collision workers.
    /// Streaming and journal revisions have independent sources. Coalesce journal
    /// revisions and advance the streaming stamps before capturing neighbor state.
    pub fn enqueue_edit_rebuilds(&mut self, dirty: &[CollisionDirtyChunk]) {
        let mut newest = BTreeMap::<ChunkCoord, u64>::new();
        for item in dirty {
            let [x, y, z] = item.brick;
            let revision = newest.entry(ChunkCoord::new(x, y, z)).or_default();
            *revision = (*revision).max(item.revision);
        }
        let mut changed = BTreeSet::new();
        for (coord, revision) in newest {
            let applied = self.applied_edit_revisions.entry(coord).or_default();
            if revision > *applied {
                *applied = revision;
                let streaming_revision = self.expected_revision(coord).saturating_add(1);
                self.expected_revisions.insert(coord, streaming_revision);
                changed.insert(coord);
            }
        }

        let mut rebuilds = BTreeMap::new();
        let mut affected = changed.clone();
        for &coord in &changed {
            affected.extend(coord.neighbors_6());
            rebuilds.insert(coord, (0, 0));
        }
        // Preserve requests for streaming neighbors whose halo just went stale.
        // If multiple versions are in flight the newest request wins.
        let active = self
            .queued_jobs
            .values()
            .chain(self.meshing_jobs.values())
            .chain(self.ready_jobs.values());
        let mut latest = BTreeMap::<ChunkCoord, &ChunkJobSpec>::new();
        for spec in active.filter(|spec| affected.contains(&spec.coord)) {
            if latest
                .get(&spec.coord)
                .is_none_or(|old| spec.job_id > old.job_id)
            {
                latest.insert(spec.coord, spec);
            }
        }
        for (coord, spec) in latest {
            rebuilds.insert(coord, (spec.priority, spec.lod));
        }
        self.cancel_jobs_matching(|spec| affected.contains(&spec.coord));
        for (coord, (priority, lod)) in rebuilds {
            self.enqueue_job(coord, priority, lod);
        }
    }

    /// Dispatch a bounded async batch. Re-evaluate visibility and distance at
    /// dispatch time, allowing player movement to reprioritize queued work.
    pub fn pop_visible_rebuild_batch(
        &mut self,
        player: ChunkCoord,
        visible: &BTreeSet<ChunkCoord>,
        limit: usize,
    ) -> Vec<ChunkJobSpec> {
        let in_flight = self
            .meshing_jobs
            .len()
            .saturating_add(self.ready_jobs.len());
        let limit = limit.min(MAX_EDIT_REBUILD_BATCH.saturating_sub(in_flight));
        if limit == 0 {
            return Vec::new();
        }
        let mut queue: Vec<_> = self.queued_jobs.values().collect();
        queue.sort_unstable_by_key(|spec| {
            (
                !visible.contains(&spec.coord),
                spec.coord.distance_sq(player),
                Reverse(spec.priority),
                spec.coord,
                spec.job_id,
            )
        });
        let ids: Vec<_> = queue
            .into_iter()
            .take(limit)
            .map(|spec| spec.job_id)
            .collect();
        ids.into_iter()
            .map(|id| {
                let spec = self.queued_jobs.remove(&id).unwrap();
                self.meshing_jobs.insert(id, spec.clone());
                spec
            })
            .collect()
    }

    /// Record a completed `ChunkBuildOutput` for a job, transitioning it to `Ready`.
    ///
    /// Returns `true` if the job was active (`Meshing` or `Queued`) and transitioned to `Ready`,
    /// or `false` if the job was already cancelled or unknown.
    pub fn complete_job(&mut self, output: ChunkBuildOutput) -> bool {
        let job_id = output.job_id;
        let spec_opt = self
            .meshing_jobs
            .remove(&job_id)
            .or_else(|| self.queued_jobs.remove(&job_id));
        match spec_opt {
            Some(spec) => {
                self.ready_jobs.insert(job_id, spec);
                self.ready_outputs.insert(job_id, output);
                true
            }
            None => false,
        }
    }

    /// Commit a `Ready` job directly by `job_id` if its output is staged in `ready_outputs`.
    pub fn try_commit_ready(&mut self, job_id: u64) -> Option<CommitDecision> {
        let output = self.ready_outputs.remove(&job_id)?;
        Some(self.try_commit(output))
    }

    /// Attempt to commit a completed `ChunkBuildOutput` through the strict commit guard.
    ///
    /// Guard order:
    /// 1. `output.epoch == self.current_epoch` (else `RejectedStaleEpoch`)
    /// 2. `output.revision == expected_revision(coord)` (else `RejectedStaleRevision`)
    /// 3. `output.neighbor_revisions == current_neighbor_revisions(coord)` (else `RejectedNeighborMismatch`)
    /// 4. Job was not cancelled (else `RejectedCancelled`)
    ///
    /// Rejected outputs produce 0 mutations to resident chunk state and increment `stale_rejected_count`.
    pub fn try_commit(&mut self, output: ChunkBuildOutput) -> CommitDecision {
        let job_id = output.job_id;
        let was_active = self.ready_jobs.remove(&job_id).is_some()
            | self.meshing_jobs.remove(&job_id).is_some()
            | self.queued_jobs.remove(&job_id).is_some();
        self.ready_outputs.remove(&job_id);

        if output.epoch != self.current_epoch {
            self.stale_rejected_count = self.stale_rejected_count.saturating_add(1);
            return CommitDecision::RejectedStaleEpoch;
        }

        let expected_rev = self.expected_revision(output.coord);
        if expected_rev == 0 || output.revision != expected_rev {
            self.stale_rejected_count = self.stale_rejected_count.saturating_add(1);
            return CommitDecision::RejectedStaleRevision;
        }

        let expected_neighbors = self.current_neighbor_revisions(output.coord);
        if output.neighbor_revisions != expected_neighbors {
            self.stale_rejected_count = self.stale_rejected_count.saturating_add(1);
            return CommitDecision::RejectedNeighborMismatch;
        }

        if self.cancelled_jobs.contains(&job_id) || !was_active {
            self.stale_rejected_count = self.stale_rejected_count.saturating_add(1);
            return CommitDecision::RejectedCancelled;
        }

        self.lru_clock = self.lru_clock.saturating_add(1);
        let has_collision = output.has_collision_geometry();
        let collision_triangle_count = output.collision_indices.len() / 3;
        let info = ResidentChunkInfo {
            coord: output.coord,
            revision: output.revision,
            epoch: output.epoch,
            lod: output.lod,
            has_collision,
            last_used_seq: self.lru_clock,
            vertex_count: output.positions.len(),
            collision_triangle_count,
        };
        self.resident_chunks.insert(output.coord, info);
        CommitDecision::Committed
    }

    /// Bump the streaming epoch (e.g., on teleport) and cancel all pending/in-flight jobs.
    ///
    /// Returns the new epoch number.
    pub fn bump_epoch(&mut self) -> u64 {
        self.current_epoch = self.current_epoch.saturating_add(1);
        self.cancel_all_pending_jobs();
        self.current_epoch
    }

    /// Invalidate `coord` to `new_revision` and cancel pending/in-flight jobs for `coord`
    /// and all 6 of its face-adjacent neighbors.
    ///
    /// Does NOT remove existing resident collision for `coord` or its neighbors; old collision
    /// remains active until the newly built revision reaches `Committed`.
    /// Returns `(applied_revision, cancelled_job_count)`.
    pub fn invalidate_chunk_and_neighbors(
        &mut self,
        coord: ChunkCoord,
        new_revision: u64,
    ) -> (u64, usize) {
        let current = self.expected_revision(coord);
        let applied_rev = new_revision.max(current.saturating_add(1));
        self.expected_revisions.insert(coord, applied_rev);

        let mut affected = BTreeSet::new();
        affected.insert(coord);
        for neighbor in coord.neighbors_6() {
            affected.insert(neighbor);
        }

        let cancelled_count = self.cancel_jobs_matching(|spec| affected.contains(&spec.coord));
        (applied_rev, cancelled_count)
    }

    /// Cancel all pending/in-flight jobs whose coordinates lie strictly outside `max_radius`
    /// (Chebyshev distance) from `center`.
    ///
    /// Returns the number of cancelled jobs.
    pub fn cancel_outside_radius(&mut self, center: ChunkCoord, max_radius: i32) -> usize {
        let clamped_radius = max_radius.max(0);
        self.cancel_jobs_matching(|spec| spec.coord.chebyshev_distance(center) > clamped_radius)
    }

    /// Cancel a specific pending/in-flight job by `job_id`.
    ///
    /// Returns `true` if the job was active and cancelled.
    pub fn cancel_job(&mut self, job_id: u64) -> bool {
        let removed = self.queued_jobs.remove(&job_id).is_some()
            | self.meshing_jobs.remove(&job_id).is_some()
            | self.ready_jobs.remove(&job_id).is_some();
        self.ready_outputs.remove(&job_id);
        if removed {
            self.cancelled_jobs.insert(job_id);
        }
        removed
    }

    /// Refresh the LRU timestamp of a resident chunk so it is kept over older chunks.
    pub fn touch_resident(&mut self, coord: ChunkCoord) -> bool {
        if let Some(info) = self.resident_chunks.get_mut(&coord) {
            self.lru_clock = self.lru_clock.saturating_add(1);
            info.last_used_seq = self.lru_clock;
            true
        } else {
            false
        }
    }

    /// Evict least-recently-used resident chunks until `resident_count() <= max_resident`.
    ///
    /// Deterministic tie-breaking by `ChunkCoord` ascending order.
    pub fn evict_lru(&mut self, max_resident: usize) -> Vec<ChunkCoord> {
        let mut evicted = Vec::new();
        while self.resident_chunks.len() > max_resident {
            let victim_opt = self
                .resident_chunks
                .iter()
                .min_by(|(coord_a, info_a), (coord_b, info_b)| {
                    info_a
                        .last_used_seq
                        .cmp(&info_b.last_used_seq)
                        .then_with(|| coord_a.cmp(coord_b))
                })
                .map(|(&coord, _)| coord);

            let Some(victim) = victim_opt else {
                break;
            };
            self.evicting_chunks.insert(victim);
            self.resident_chunks.remove(&victim);
            self.evicting_chunks.remove(&victim);
            evicted.push(victim);
        }
        evicted
    }

    /// Cancel all pending/in-flight jobs and clear resident chunk state so
    /// `pending_count() == 0` and `resident_count() == 0`.
    pub fn shutdown(&mut self) {
        self.cancel_all_pending_jobs();
        self.resident_chunks.clear();
        self.evicting_chunks.clear();
    }

    fn cancel_all_pending_jobs(&mut self) -> usize {
        self.cancel_jobs_matching(|_| true)
    }

    fn cancel_jobs_matching<F>(&mut self, predicate: F) -> usize
    where
        F: Fn(&ChunkJobSpec) -> bool,
    {
        let mut to_cancel: Vec<u64> = Vec::new();
        for (&id, spec) in &self.queued_jobs {
            if predicate(spec) {
                to_cancel.push(id);
            }
        }
        for (&id, spec) in &self.meshing_jobs {
            if predicate(spec) {
                to_cancel.push(id);
            }
        }
        for (&id, spec) in &self.ready_jobs {
            if predicate(spec) {
                to_cancel.push(id);
            }
        }

        let mut count = 0_usize;
        for id in to_cancel {
            let removed = self.queued_jobs.remove(&id).is_some()
                | self.meshing_jobs.remove(&id).is_some()
                | self.ready_jobs.remove(&id).is_some();
            self.ready_outputs.remove(&id);
            if removed {
                self.cancelled_jobs.insert(id);
                count = count.saturating_add(1);
            }
        }
        count
    }
}
