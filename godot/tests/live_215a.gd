extends SceneTree

## Live SceneTree acceptance test harness for Seat 215A (M2 Wave 215).
## Supports `-- --case 215a`.
## Verifies:
##   1. Live TerrainStreamer async chunk streaming builds MeshInstance3D + StaticBody3D collision.
##   2. Fast movement + sudden turnaround cancels stale jobs with 0 stale commits.
##   3. Neighbor edit preserves active StaticBody3D collision until new revision commits.
##   4. Teleport bumps epoch and rejects pre-teleport jobs cleanly.
##   5. LRU eviction respects resident budget.
##   6. Clean shutdown() leaves 0 dangling jobs and 0 leaked nodes.

var _has_started: bool = false
var _case_name: String = "215a"
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_215a()
	if ok:
		print("PASS live_215a case=%s" % _case_name)
		quit(0)
	else:
		printerr("FAIL live_215a case=%s reason=%s" % [_case_name, _failure_reason])
		quit(1)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "215a"


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _node_has_collision_body(chunk_node: Node3D) -> bool:
	if chunk_node == null or not is_instance_valid(chunk_node):
		return false
	for child: Node in chunk_node.get_children():
		if child is StaticBody3D or child is CollisionObject3D:
			return true
		if child.get_child_count() > 0:
			for grand: Node in child.get_children():
				if grand is StaticBody3D or grand is CollisionObject3D:
					return true
	return false


func _run_live_215a() -> bool:
	var root_children_before: int = root.get_child_count()

	var streamer: TerrainStreamer = TerrainStreamer.new()
	streamer.name = "LiveTerrainStreamer215A"
	streamer.auto_stream = false
	streamer.view_radius_chunks = 1
	streamer.max_chunks_per_frame = 4
	streamer.max_resident_chunks = 16
	root.add_child(streamer)

	var ok: bool = true
	var chunk_span: float = streamer.get_chunk_world_size()

	# 1. Stream initial neighborhood and verify live StaticBody3D collision exists
	var initial_commits: int = 0
	for _i: int in range(4):
		initial_commits += streamer.step_streaming(Vector3.ZERO, Vector3(0.0, 0.0, -1.0), 4)
	if initial_commits < 9:
		ok = _fail("live_initial_commits_expected_9_got_%d" % initial_commits)
	else:
		var center_node: Node3D = streamer.get_chunk_node(0, 0)
		if not _node_has_collision_body(center_node):
			ok = _fail("live_center_chunk_missing_collision_body")

	# 2. Fast movement + sudden turnaround -> stale jobs rejected with 0 stale commits
	if ok:
		var far_job: int = streamer.enqueue_chunk(Vector3i(10, 0, 0), 60, 0)
		streamer.step_streaming(Vector3(chunk_span * 2.0, 0.0, 0.0), Vector3(1.0, 0.0, 0.0), 2)
		streamer.step_streaming(Vector3(-chunk_span * 3.0, 0.0, 0.0), Vector3(-1.0, 0.0, 0.0), 4)
		var stale_far: Dictionary = streamer.try_commit_job(far_job)
		if bool(stale_far.get("ok", true)):
			ok = _fail("live_turnaround_stale_job_committed")
		elif streamer.is_chunk_loaded(10, 0):
			ok = _fail("live_turnaround_stale_chunk_loaded")

	# 3. Neighbor edit & collision continuity during rebuild
	if ok:
		var origin_focus: Vector3 = Vector3(chunk_span * 0.5, 0.0, chunk_span * 0.5)
		for _i: int in range(4):
			streamer.step_streaming(origin_focus, Vector3(1.0, 0.0, 0.0), 4)
		var c0: Vector3i = Vector3i(0, 0, 0)
		var c1: Vector3i = Vector3i(1, 0, 0)
		var old_rev_c1: int = streamer.get_collision_revision(c1)
		var inflight_c0: int = streamer.enqueue_chunk(c0, 90, 0)

		var new_rev_c1: int = streamer.on_chunk_edit(c1)
		if not streamer.has_active_collision(c1) or not _node_has_collision_body(streamer.get_chunk_node(1, 0)):
			ok = _fail("live_collision_dropped_during_edit_rebuild")
		elif streamer.get_collision_revision(c1) != old_rev_c1:
			ok = _fail("live_collision_rev_changed_prematurely")
		else:
			var stale_c0: Dictionary = streamer.try_commit_job(inflight_c0)
			if bool(stale_c0.get("ok", true)):
				ok = _fail("live_neighbor_edit_stale_job_committed")
			else:
				streamer.step_streaming(origin_focus, Vector3(1.0, 0.0, 0.0), 4)
				if streamer.get_collision_revision(c1) != new_rev_c1 or not _node_has_collision_body(streamer.get_chunk_node(1, 0)):
					ok = _fail("live_collision_failed_atomic_swap")

	# 4. Teleport epoch bump -> 0 stale commits
	if ok:
		var ep_before: int = streamer.get_current_epoch()
		var pre_tp: int = streamer.enqueue_chunk(Vector3i(0, 0, 1), 50, 0)
		var tp_pos: Vector3 = Vector3(chunk_span * 50.0, 0.0, chunk_span * 50.0)
		var ep_after: int = streamer.on_teleport(tp_pos)
		if ep_after <= ep_before:
			ok = _fail("live_teleport_epoch_not_bumped")
		else:
			var tp_stale: Dictionary = streamer.try_commit_job(pre_tp)
			if bool(tp_stale.get("ok", true)) or str(tp_stale.get("decision", "")) != "rejected_stale_epoch":
				ok = _fail("live_teleport_stale_job_not_rejected")
			else:
				for _i: int in range(3):
					streamer.step_streaming(tp_pos, Vector3(0.0, 0.0, 1.0), 4)

	# 5. LRU eviction to budget
	if ok:
		var evicted: Array[Vector3i] = streamer.evict_to_budget(3)
		if evicted.is_empty() or streamer.loaded_chunk_count > 3:
			ok = _fail("live_lru_eviction_failed_loaded_%d" % streamer.loaded_chunk_count)

	# 6. Clean unload & teardown -> 0 dangling jobs, 0 leaked nodes
	streamer.shutdown()
	var pending_after: int = streamer.get_pending_job_count()
	var loaded_after: int = streamer.loaded_chunk_count
	var children_after: int = streamer.get_child_count()

	if streamer.get_parent() != null:
		streamer.get_parent().remove_child(streamer)
	streamer.free()

	if ok:
		if pending_after != 0:
			ok = _fail("live_dangling_jobs_after_shutdown_%d" % pending_after)
		elif loaded_after != 0:
			ok = _fail("live_loaded_chunks_after_shutdown_%d" % loaded_after)
		elif children_after != 0:
			ok = _fail("live_streamer_child_leak_%d" % children_after)
		elif root.get_child_count() != root_children_before:
			ok = _fail("live_root_node_leak")

	return ok
