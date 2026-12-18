extends SceneTree

## Headless verification harness for Seat 215A (M2 Wave 215).
## Verifies:
##   1. Async streaming initial load & active collision continuity.
##   2. Fast movement + sudden turnaround cancels stale jobs with 0 stale commits.
##   3. Neighbor edit invalidates in-flight job while old collision remains active until new ready.
##   4. Teleport epoch bump rejects all pre-teleport outputs (0 stale commits).
##   5. LRU eviction to budget frees excess resident chunks cleanly.
##   6. Clean shutdown() leaves 0 dangling jobs and 0 leaked nodes.
##   7. Direct SeedChunkJobsNode contract (when GDExtension is loaded).

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS wp_215a %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL wp_215a %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_all_cases() -> bool:
	var root_children_before: int = root.get_child_count()

	var streamer: TerrainStreamer = TerrainStreamer.new()
	streamer.name = "HeadlessTerrainStreamer215A"
	streamer.auto_stream = false
	streamer.view_radius_chunks = 1
	streamer.max_chunks_per_frame = 4
	streamer.max_resident_chunks = 16
	root.add_child(streamer)

	var ok: bool = true
	if ok:
		ok = _case_initial_stream_and_collision(streamer)
	if ok:
		ok = _case_fast_traversal_and_turnaround(streamer)
	if ok:
		ok = _case_neighbor_edit_and_collision_continuity(streamer)
	if ok:
		ok = _case_teleport_epoch_bump(streamer)
	if ok:
		ok = _case_lru_eviction(streamer)
	if ok:
		ok = _case_shutdown_zero_dangling_jobs(streamer)

	if streamer.get_parent() != null:
		streamer.get_parent().remove_child(streamer)
	streamer.free()

	if ok and ClassDB.class_exists(&"SeedChunkJobsNode"):
		ok = _case_rust_chunk_jobs_node_contract()

	if ok and root.get_child_count() != root_children_before:
		ok = _fail("root_node_leak_after_teardown")

	return ok


func _case_initial_stream_and_collision(streamer: TerrainStreamer) -> bool:
	var committed_total: int = 0
	for _step: int in range(4):
		committed_total += streamer.step_streaming(Vector3.ZERO, Vector3(0.0, 0.0, -1.0), 4)

	if committed_total < 9:
		return _fail("initial_stream_expected_9_chunks_got_%d" % committed_total)
	if not streamer.is_chunk_loaded(0, 0):
		return _fail("center_chunk_not_loaded")
	if not streamer.has_active_collision(Vector3i(0, 0, 0)):
		return _fail("center_chunk_missing_active_collision")
	if streamer.get_collision_revision(Vector3i(0, 0, 0)) != 1:
		return _fail("center_chunk_collision_rev_expected_1")

	_cases_passed += 1
	return true


func _case_fast_traversal_and_turnaround(streamer: TerrainStreamer) -> bool:
	var chunk_span: float = streamer.get_chunk_world_size()

	# Enqueue a far-ahead chunk in +X direction, then sprint & turn around to -X
	var stale_fwd_job: int = streamer.enqueue_chunk(Vector3i(8, 0, 0), 50, 0)
	var stale_behind_job: int = streamer.enqueue_chunk(Vector3i(6, 0, 0), 40, 0)

	# Sprint forward toward +X, then sudden 180-degree turnaround to -X
	streamer.step_streaming(Vector3(chunk_span * 2.0, 0.0, 0.0), Vector3(1.0, 0.0, 0.0), 2)
	streamer.step_streaming(Vector3(-chunk_span * 4.0, 0.0, 0.0), Vector3(-1.0, 0.0, 0.0), 4)

	var rejected_before: int = streamer.get_stale_rejected_count()
	var res_fwd: Dictionary = streamer.try_commit_job(stale_fwd_job)
	var res_behind: Dictionary = streamer.try_commit_job(stale_behind_job)

	if bool(res_fwd.get("ok", true)) or bool(res_behind.get("ok", true)):
		return _fail("turnaround_stale_job_unexpectedly_committed")
	if streamer.get_stale_rejected_count() < rejected_before + 2:
		return _fail("turnaround_stale_rejected_count_did_not_increment")
	if streamer.is_chunk_loaded(8, 0) or streamer.is_chunk_loaded(6, 0):
		return _fail("turnaround_stale_chunks_became_resident")

	_cases_passed += 1
	return true


func _case_neighbor_edit_and_collision_continuity(streamer: TerrainStreamer) -> bool:
	var chunk_span: float = streamer.get_chunk_world_size()
	var focus_pos: Vector3 = Vector3(chunk_span * 0.5, 0.0, chunk_span * 0.5)
	for _i: int in range(4):
		streamer.step_streaming(focus_pos, Vector3(1.0, 0.0, 0.0), 4)

	var center: Vector3i = Vector3i(0, 0, 0)
	var east: Vector3i = Vector3i(1, 0, 0)
	if not streamer.has_active_collision(center) or not streamer.has_active_collision(east):
		return _fail("edit_precondition_chunks_not_active")

	var old_center_rev: int = streamer.get_collision_revision(center)
	var old_east_rev: int = streamer.get_collision_revision(east)

	# Start an in-flight rebuild job for center BEFORE east is edited
	var inflight_center_job: int = streamer.enqueue_chunk(center, 100, 0)

	# Edit east chunk -> invalidates east + its 6 neighbors (including center)
	var new_east_rev: int = streamer.on_chunk_edit(east)
	if new_east_rev <= old_east_rev:
		return _fail("on_chunk_edit_did_not_bump_revision")

	# CRITICAL: Old collision for east MUST remain active while new revision is still queued/building
	if not streamer.has_active_collision(east):
		return _fail("east_collision_dropped_during_rebuild")
	if streamer.get_collision_revision(east) != old_east_rev:
		return _fail("east_collision_rev_changed_before_commit")

	# Stale in-flight center job must be rejected (neighbor mismatch)
	var stale_res: Dictionary = streamer.try_commit_job(inflight_center_job)
	if bool(stale_res.get("ok", true)):
		return _fail("neighbor_edit_stale_inflight_job_committed")
	if str(stale_res.get("decision", "")) != "rejected_neighbor_mismatch":
		return _fail("expected_rejected_neighbor_mismatch_got_%s" % str(stale_res.get("decision", "")))
	if streamer.get_collision_revision(center) != old_center_rev:
		return _fail("stale_center_rejection_mutated_revision")

	# Step streaming to finish building and atomically committing east's new revision
	streamer.step_streaming(focus_pos, Vector3(1.0, 0.0, 0.0), 4)
	if not streamer.has_active_collision(east):
		return _fail("east_collision_missing_after_rebuild_commit")
	if streamer.get_collision_revision(east) != new_east_rev:
		return _fail("east_collision_rev_did_not_advance_to_%d" % new_east_rev)

	_cases_passed += 1
	return true


func _case_teleport_epoch_bump(streamer: TerrainStreamer) -> bool:
	var epoch_before: int = streamer.get_current_epoch()
	var pre_tp_job_a: int = streamer.enqueue_chunk(Vector3i(0, 0, 1), 80, 0)
	var pre_tp_job_b: int = streamer.enqueue_chunk(Vector3i(0, 0, -1), 70, 0)

	var chunk_span: float = streamer.get_chunk_world_size()
	var dest_pos: Vector3 = Vector3(chunk_span * 40.0, 0.0, -chunk_span * 30.0)
	var epoch_after: int = streamer.on_teleport(dest_pos)
	if epoch_after <= epoch_before:
		return _fail("teleport_did_not_bump_epoch")
	if streamer.get_pending_job_count() != 0:
		return _fail("teleport_left_pending_jobs_%d" % streamer.get_pending_job_count())

	var res_a: Dictionary = streamer.try_commit_job(pre_tp_job_a)
	var res_b: Dictionary = streamer.try_commit_job(pre_tp_job_b)
	if bool(res_a.get("ok", true)) or bool(res_b.get("ok", true)):
		return _fail("teleport_stale_epoch_job_committed")
	if str(res_a.get("decision", "")) != "rejected_stale_epoch":
		return _fail("teleport_expected_rejected_stale_epoch_got_%s" % str(res_a.get("decision", "")))

	# New destination chunks commit cleanly under the new epoch
	var committed_dest: int = streamer.step_streaming(dest_pos, Vector3(0.0, 0.0, -1.0), 4)
	if committed_dest <= 0:
		return _fail("teleport_destination_chunks_failed_to_commit")

	_cases_passed += 1
	return true


func _case_lru_eviction(streamer: TerrainStreamer) -> bool:
	var chunk_span: float = streamer.get_chunk_world_size()
	var dest_pos: Vector3 = Vector3(chunk_span * 40.0, 0.0, -chunk_span * 30.0)
	for _i: int in range(3):
		streamer.step_streaming(dest_pos, Vector3(0.0, 0.0, -1.0), 4)

	if streamer.loaded_chunk_count <= 2:
		return _fail("lru_precondition_expected_gt_2_loaded_got_%d" % streamer.loaded_chunk_count)

	var evicted: Array[Vector3i] = streamer.evict_to_budget(2)
	if evicted.is_empty():
		return _fail("lru_eviction_returned_empty")
	if streamer.loaded_chunk_count > 2:
		return _fail("lru_eviction_exceeded_budget_%d" % streamer.loaded_chunk_count)

	_cases_passed += 1
	return true


func _case_shutdown_zero_dangling_jobs(streamer: TerrainStreamer) -> bool:
	streamer.enqueue_chunk(Vector3i(41, 0, -30), 10, 0)
	streamer.enqueue_chunk(Vector3i(42, 0, -30), 20, 0)
	if streamer.get_pending_job_count() < 2:
		return _fail("shutdown_precondition_pending_jobs_missing")

	streamer.shutdown()
	if streamer.get_pending_job_count() != 0:
		return _fail("shutdown_left_dangling_jobs_%d" % streamer.get_pending_job_count())
	if streamer.loaded_chunk_count != 0:
		return _fail("shutdown_left_loaded_chunks_%d" % streamer.loaded_chunk_count)
	if streamer.get_child_count() != 0:
		return _fail("shutdown_left_child_nodes_%d" % streamer.get_child_count())

	_cases_passed += 1
	return true


func _case_rust_chunk_jobs_node_contract() -> bool:
	var obj: Variant = ClassDB.instantiate(&"SeedChunkJobsNode")
	if not (obj is Node):
		if obj != null and not (obj is RefCounted):
			(obj as Object).free()
		return _fail("rust_chunk_jobs_node_not_node")
	var jobs_node: Node = obj as Node
	root.add_child(jobs_node)

	var j1_parsed: Variant = JSON.parse_string(str(jobs_node.call("enqueue_chunk_job", 0, 0, 0, 100, 0)))
	var ok: bool = j1_parsed is Dictionary and bool((j1_parsed as Dictionary).get("ok", false))
	if ok:
		var j1_id: int = int((j1_parsed as Dictionary).get("job_id", 0))
		jobs_node.call("complete_synthetic_job", j1_id)
		var c1_parsed: Variant = JSON.parse_string(str(jobs_node.call("try_commit_job", j1_id)))
		if not (c1_parsed is Dictionary) or not bool((c1_parsed as Dictionary).get("ok", false)):
			ok = _fail("rust_chunk_jobs_commit_failed")
		elif not bool(jobs_node.call("has_active_collision", 0, 0, 0)):
			ok = _fail("rust_chunk_jobs_missing_collision")

	if ok:
		var j2_parsed: Variant = JSON.parse_string(str(jobs_node.call("enqueue_chunk_job", 1, 0, 0, 50, 0)))
		var j2_id: int = int((j2_parsed as Dictionary).get("job_id", 0))
		var new_ep: int = int(jobs_node.call("bump_epoch"))
		if new_ep < 2:
			ok = _fail("rust_chunk_jobs_bump_epoch_failed")
		else:
			var stale_parsed: Variant = JSON.parse_string(str(jobs_node.call("try_commit_job", j2_id)))
			if not (stale_parsed is Dictionary) or bool((stale_parsed as Dictionary).get("ok", true)):
				ok = _fail("rust_chunk_jobs_committed_stale_epoch")

	jobs_node.call("shutdown")
	if ok and int(jobs_node.call("pending_job_count")) != 0:
		ok = _fail("rust_chunk_jobs_shutdown_pending_nonzero")

	if jobs_node.get_parent() != null:
		jobs_node.get_parent().remove_child(jobs_node)
	jobs_node.free()

	if ok:
		_cases_passed += 1
	return ok
