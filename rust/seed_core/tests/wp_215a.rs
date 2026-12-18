//! Integration acceptance tests for Seat 215A (`seed_core::terrain_jobs`).
//!
//! Verifies:
//! 1. `ChunkBuildOutput` is strictly `Send + Sync` plain data (no Godot references).
//! 2. Fast traversal prioritizes nearby chunks and cancels out-of-radius jobs.
//! 3. Sudden turnaround cancels stale jobs in the old direction with 0 stale commits.
//! 4. Neighbor edit invalidates in-flight neighbor jobs (`RejectedNeighborMismatch`) and
//!    self-revision jobs (`RejectedStaleRevision`).
//! 5. Teleport epoch bump rejects all pre-teleport outputs (`RejectedStaleEpoch`, 0 stale commits).
//! 6. Old collision remains active until the new revision reaches `Committed`.
//! 7. LRU resident cache eviction evicts least-recently-used chunks deterministically.
//! 8. `shutdown()` cancels all pending/in-flight jobs so `pending_count() == 0`.

use seed_core::terrain_jobs::{
    ChunkBuildOutput, ChunkCoord, ChunkJobScheduler, ChunkJobState, CommitDecision,
};

fn assert_send_sync<T: Send + Sync>() {}

#[test]
fn chunk_build_output_is_send_and_plain_data() {
    assert_send_sync::<ChunkBuildOutput>();

    let mut sched = ChunkJobScheduler::new();
    let coord = ChunkCoord::new(1, 0, -2);
    let spec = sched.enqueue_job(coord, 50, 0);
    let output = ChunkBuildOutput::synthetic_for_spec(&spec);

    assert_eq!(output.positions.len(), 4);
    assert_eq!(output.normals.len(), 4);
    assert_eq!(output.uvs.len(), 4);
    assert_eq!(output.material_ids.len(), 4);
    assert_eq!(output.indices.len(), 6);
    assert_eq!(output.collision_vertices.len(), 4);
    assert_eq!(output.collision_indices.len(), 6);
    assert!(output.aabb_max[0] > output.aabb_min[0]);
    assert!(output.aabb_max[1] > output.aabb_min[1]);
    assert!(output.aabb_max[2] > output.aabb_min[2]);
    assert!(output.has_collision_geometry());
}

#[test]
fn fast_traversal_prioritizes_and_cancels_out_of_radius() {
    let mut sched = ChunkJobScheduler::new();

    // Enqueue chunks along +X with varying priorities
    let far_behind = sched.enqueue_job(ChunkCoord::new(-4, 0, 0), 10, 0);
    let near_mid = sched.enqueue_job(ChunkCoord::new(0, 0, 0), 100, 0);
    let far_ahead = sched.enqueue_job(ChunkCoord::new(5, 0, 0), 80, 0);

    // Deterministic priority ordering: highest priority pops first
    let first = sched.pop_next_job().expect("expected highest-priority job");
    assert_eq!(first.job_id, near_mid.job_id);
    assert_eq!(sched.chunk_state(near_mid.coord), ChunkJobState::Meshing);

    // Fast traversal advances center to (5, 0, 0) with radius 2:
    // both (-4, 0, 0) [Queued] and (0, 0, 0) [Meshing] fall outside radius 2.
    let cancelled = sched.cancel_outside_radius(ChunkCoord::new(5, 0, 0), 2);
    assert_eq!(cancelled, 2);
    assert_eq!(sched.pending_count(), 1);

    // Late completion of cancelled meshing job (0, 0, 0) must be rejected
    let stale_out = ChunkBuildOutput::synthetic_for_spec(&first);
    assert_eq!(
        sched.try_commit(stale_out),
        CommitDecision::RejectedCancelled
    );
    assert!(!sched.has_active_collision(near_mid.coord));

    // Late completion of cancelled queued job (-4, 0, 0) must also be rejected
    let behind_out = ChunkBuildOutput::synthetic_for_spec(&far_behind);
    assert_eq!(
        sched.try_commit(behind_out),
        CommitDecision::RejectedCancelled
    );
    assert_eq!(sched.stale_rejected_count(), 2);

    // Surviving in-radius job (5, 0, 0) commits cleanly
    let active = sched.pop_next_job().expect("expected surviving job");
    assert_eq!(active.job_id, far_ahead.job_id);
    let ok_out = ChunkBuildOutput::synthetic_for_spec(&active);
    assert!(sched.complete_job(ok_out));
    assert_eq!(sched.chunk_state(far_ahead.coord), ChunkJobState::Ready);
    assert_eq!(
        sched.try_commit_ready(active.job_id),
        Some(CommitDecision::Committed)
    );
    assert_eq!(sched.chunk_state(far_ahead.coord), ChunkJobState::Committed);
    assert!(sched.has_active_collision(far_ahead.coord));
}

#[test]
fn sudden_turnaround_cancels_stale_jobs() {
    let mut sched = ChunkJobScheduler::new();

    // Moving +Z: enqueue and start meshing forward chunks
    let fwd_a = sched.enqueue_job(ChunkCoord::new(0, 0, 4), 90, 0);
    let fwd_b = sched.enqueue_job(ChunkCoord::new(0, 0, 5), 80, 0);
    let popped_a = sched.pop_next_job().expect("expected fwd_a");
    assert_eq!(popped_a.job_id, fwd_a.job_id);

    // Sudden 180-degree turnaround toward -Z (center now (0, 0, -2), radius 2)
    let cancelled = sched.cancel_outside_radius(ChunkCoord::new(0, 0, -2), 2);
    assert_eq!(cancelled, 2);
    assert_eq!(sched.pending_count(), 0);

    // Enqueue new forward chunks in -Z direction
    let rev_a = sched.enqueue_job(ChunkCoord::new(0, 0, -3), 100, 0);
    let popped_rev = sched.pop_next_job().expect("expected rev_a");
    assert_eq!(popped_rev.job_id, rev_a.job_id);

    // Late outputs from the old +Z direction produce 0 commits
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&popped_a)),
        CommitDecision::RejectedCancelled
    );
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&fwd_b)),
        CommitDecision::RejectedCancelled
    );
    assert_eq!(sched.resident_count(), 0);
    assert_eq!(sched.stale_rejected_count(), 2);

    // New -Z chunk commits cleanly
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&popped_rev)),
        CommitDecision::Committed
    );
    assert_eq!(sched.resident_count(), 1);
    assert!(sched.has_active_collision(ChunkCoord::new(0, 0, -3)));
}

#[test]
fn neighbor_edit_invalidates_inflight_job() {
    let mut sched = ChunkJobScheduler::new();
    let center = ChunkCoord::new(0, 0, 0);
    let east = ChunkCoord::new(1, 0, 0);

    // Commit both chunks at revision 1
    let s_east = sched.enqueue_job(east, 10, 0);
    let _ = sched.pop_next_job();
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&s_east)),
        CommitDecision::Committed
    );

    let s_center = sched.enqueue_job(center, 10, 0);
    let _ = sched.pop_next_job();
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&s_center)),
        CommitDecision::Committed
    );

    // Start a new in-flight rebuild for center (captures east neighbor at rev 1)
    // and an in-flight rebuild for east (rev 1)
    let inflight_center = sched.enqueue_job(center, 20, 0);
    let popped_center = sched.pop_next_job().expect("expected inflight_center");
    assert_eq!(popped_center.job_id, inflight_center.job_id);
    assert_eq!(popped_center.neighbor_revisions[0], 1);

    let inflight_east = sched.enqueue_job(east, 15, 0);
    let popped_east = sched.pop_next_job().expect("expected inflight_east");
    assert_eq!(popped_east.job_id, inflight_east.job_id);

    // Edit east chunk -> bumps east revision to 2 and cancels in-flight jobs on east & its 6 neighbors
    let (new_rev, cancelled) = sched.invalidate_chunk_and_neighbors(east, 2);
    assert_eq!(new_rev, 2);
    assert_eq!(cancelled, 2);
    assert_eq!(sched.pending_count(), 0);

    // Stale center output fails with RejectedNeighborMismatch
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&popped_center)),
        CommitDecision::RejectedNeighborMismatch
    );
    // Stale east output fails with RejectedStaleRevision
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&popped_east)),
        CommitDecision::RejectedStaleRevision
    );
    assert_eq!(sched.stale_rejected_count(), 2);

    // Re-enqueuing center captures updated neighbor_revisions[0] == 2 and commits cleanly
    let refreshed_center = sched.enqueue_job(center, 30, 0);
    assert_eq!(refreshed_center.neighbor_revisions[0], 2);
    let _ = sched.pop_next_job();
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&refreshed_center)),
        CommitDecision::Committed
    );
}

#[test]
fn teleport_epoch_bump_causes_zero_stale_commits() {
    let mut sched = ChunkJobScheduler::new();
    assert_eq!(sched.current_epoch(), 1);

    let j1 = sched.enqueue_job(ChunkCoord::new(0, 0, 0), 100, 0);
    let _j2 = sched.enqueue_job(ChunkCoord::new(1, 0, 0), 90, 0);
    let j3 = sched.enqueue_job(ChunkCoord::new(2, 0, 0), 80, 0);
    let p1 = sched.pop_next_job().expect("expected j1");
    let p2 = sched.pop_next_job().expect("expected j2");
    assert!(sched.complete_job(ChunkBuildOutput::synthetic_for_spec(&p1)));

    // Teleport bumps epoch to 2 and cancels all epoch-1 pending/in-flight jobs
    let new_epoch = sched.bump_epoch();
    assert_eq!(new_epoch, 2);
    assert_eq!(sched.pending_count(), 0);

    // Every epoch-1 output is rejected with RejectedStaleEpoch -> 0 stale commits
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&j1)),
        CommitDecision::RejectedStaleEpoch
    );
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&p2)),
        CommitDecision::RejectedStaleEpoch
    );
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&j3)),
        CommitDecision::RejectedStaleEpoch
    );
    assert_eq!(sched.resident_count(), 0);
    assert_eq!(sched.stale_rejected_count(), 3);

    // New epoch-2 chunk at teleport destination commits cleanly
    let dest = ChunkCoord::new(100, 0, -50);
    let j_dest = sched.enqueue_job(dest, 100, 0);
    assert_eq!(j_dest.epoch, 2);
    let _ = sched.pop_next_job();
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&j_dest)),
        CommitDecision::Committed
    );
    assert_eq!(sched.resident_count(), 1);
    assert!(sched.has_active_collision(dest));
}

#[test]
fn old_collision_retained_until_new_ready_and_committed() {
    let mut sched = ChunkJobScheduler::new();
    let coord = ChunkCoord::new(3, 0, 3);

    // Initial commit at revision 1
    let j1 = sched.enqueue_job(coord, 50, 0);
    let _ = sched.pop_next_job();
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&j1)),
        CommitDecision::Committed
    );
    assert!(sched.has_active_collision(coord));
    assert_eq!(sched.active_collision_revision(coord), Some(1));

    // Invalidate to revision 2 -> old rev 1 collision MUST remain active
    let (rev2, _) = sched.invalidate_chunk_and_neighbors(coord, 2);
    assert_eq!(rev2, 2);
    assert!(sched.has_active_collision(coord));
    assert_eq!(sched.active_collision_revision(coord), Some(1));

    // Enqueue rev 2 (Queued) -> old rev 1 collision still active
    let j2 = sched.enqueue_job(coord, 100, 0);
    assert_eq!(sched.chunk_state(coord), ChunkJobState::Queued);
    assert!(sched.has_active_collision(coord));
    assert_eq!(sched.active_collision_revision(coord), Some(1));

    // Pop rev 2 (Meshing) -> old rev 1 collision still active
    let p2 = sched.pop_next_job().expect("expected j2");
    assert_eq!(p2.job_id, j2.job_id);
    assert_eq!(sched.chunk_state(coord), ChunkJobState::Meshing);
    assert!(sched.has_active_collision(coord));
    assert_eq!(sched.active_collision_revision(coord), Some(1));

    // Complete rev 2 (Ready) -> old rev 1 collision still active until commit
    assert!(sched.complete_job(ChunkBuildOutput::synthetic_for_spec(&p2)));
    assert_eq!(sched.chunk_state(coord), ChunkJobState::Ready);
    assert!(sched.has_active_collision(coord));
    assert_eq!(sched.active_collision_revision(coord), Some(1));

    // Atomic commit swaps collision directly from rev 1 -> rev 2 (zero void frame)
    assert_eq!(
        sched.try_commit_ready(p2.job_id),
        Some(CommitDecision::Committed)
    );
    assert_eq!(sched.chunk_state(coord), ChunkJobState::Committed);
    assert!(sched.has_active_collision(coord));
    assert_eq!(sched.active_collision_revision(coord), Some(2));
}

#[test]
fn lru_cache_eviction_evicts_oldest_first() {
    let mut sched = ChunkJobScheduler::new();
    let coords = [
        ChunkCoord::new(0, 0, 0),
        ChunkCoord::new(1, 0, 0),
        ChunkCoord::new(2, 0, 0),
        ChunkCoord::new(3, 0, 0),
        ChunkCoord::new(4, 0, 0),
    ];

    for &c in &coords {
        let j = sched.enqueue_job(c, 10, 0);
        let _ = sched.pop_next_job();
        assert_eq!(
            sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&j)),
            CommitDecision::Committed
        );
    }
    assert_eq!(sched.resident_count(), 5);

    // Touch the two oldest chunks (0,0,0) and (1,0,0) so (2,0,0) and (3,0,0) become oldest
    assert!(sched.touch_resident(coords[0]));
    assert!(sched.touch_resident(coords[1]));

    let evicted = sched.evict_lru(3);
    assert_eq!(evicted, vec![coords[2], coords[3]]);
    assert_eq!(sched.resident_count(), 3);
    assert!(!sched.has_active_collision(coords[2]));
    assert!(!sched.has_active_collision(coords[3]));
    assert!(sched.has_active_collision(coords[0]));
    assert!(sched.has_active_collision(coords[1]));
    assert!(sched.has_active_collision(coords[4]));
}

#[test]
fn shutdown_leaves_zero_dangling_jobs() {
    let mut sched = ChunkJobScheduler::new();

    let j_ready = sched.enqueue_job(ChunkCoord::new(0, 0, 0), 30, 0);
    let _j_meshing = sched.enqueue_job(ChunkCoord::new(1, 0, 0), 20, 0);
    let _j_queued = sched.enqueue_job(ChunkCoord::new(2, 0, 0), 10, 0);

    let p_ready = sched.pop_next_job().expect("expected j_ready");
    assert!(sched.complete_job(ChunkBuildOutput::synthetic_for_spec(&p_ready)));
    let p_meshing = sched.pop_next_job().expect("expected j_meshing");
    assert_eq!(sched.pending_count(), 3);

    sched.shutdown();
    assert_eq!(sched.pending_count(), 0);
    assert_eq!(sched.resident_count(), 0);

    // Any late output arriving after shutdown is cleanly rejected
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&j_ready)),
        CommitDecision::RejectedCancelled
    );
    assert_eq!(
        sched.try_commit(ChunkBuildOutput::synthetic_for_spec(&p_meshing)),
        CommitDecision::RejectedCancelled
    );
    assert_eq!(sched.pending_count(), 0);
    assert_eq!(sched.resident_count(), 0);
}
