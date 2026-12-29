extends SceneTree

## Headless Acceptance Gate for WP-RTX4060-3:
## Streaming Queue Deadlock Elimination, Teleport Pruning, Inflight Leak Fix,
## Governor Forward-Progress Floor, and Sync/Urgent Cross-LOD Seam Stitching.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_rtx4060_stream_convergence.gd

const QUEUE_SCRIPT = preload("res://scripts/seed_relief_tile_queue.gd")
const STREAMER_SCRIPT = preload("res://scripts/seed_terrain_streamer.gd")
const GOVERNOR_SCRIPT = preload("res://scripts/performance/streaming_governor.gd")

const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const TEST_SEED: int = 20261221

var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0


class MockStitchWorldGen extends Node:
	var supports_v7_sync: bool = true
	var sync_calls: Array[Dictionary] = []
	var v7_sync_calls: Array[Dictionary] = []
	var async_requests: Array[Dictionary] = []
	var _pending_responses: Array[Dictionary] = []
	var hero_tiles: Dictionary = {}

	func configure_relief_v5(_seed: int, _plan_json: String, _options: Dictionary) -> Dictionary:
		sync_calls.clear()
		v7_sync_calls.clear()
		async_requests.clear()
		_pending_responses.clear()
		return {"ok": true}

	func get_relief_revision_v5() -> Dictionary:
		return {"configured": true, "terrain_edit_revision": 0, "dropped_stale_count": 0}

	func get_relief_city_solution_v5() -> Dictionary:
		return {"ok": true, "sea_caves": []}

	func canonical_support_lod(tx: int, tz: int) -> int:
		return 0 if hero_tiles.has("%d,%d" % [tx, tz]) else 1

	func build_relief_tile_sync(tx: int, tz: int, lod: int) -> Dictionary:
		sync_calls.append({"tile_x": tx, "tile_z": tz, "lod": lod})
		return make_packet(tx, tz, lod, 0)

	func request_surface_tile_v7(tx: int, tz: int, options: Dictionary) -> Dictionary:
		if not supports_v7_sync:
			return {"ok": false, "error": "disabled_for_fallback_test"}
		var lod: int = int(options.get("lod", 1))
		var nl: Array = (options.get("neighbor_lods", [lod, lod, lod, lod]) as Array).duplicate()
		v7_sync_calls.append({
			"tile_x": tx,
			"tile_z": tz,
			"lod": lod,
			"neighbor_lods": nl,
			"refine": bool(options.get("refine", false)),
		})
		var pkt: Dictionary = make_packet(tx, tz, lod, 0)
		pkt["schema_version"] = 7
		pkt["refined"] = false
		return pkt

	func request_relief_tiles(requests: Array) -> int:
		for req_v: Variant in requests:
			if req_v is Dictionary:
				var req: Dictionary = (req_v as Dictionary).duplicate(true)
				async_requests.append(req)
				_pending_responses.append(req)
		return requests.size()

	func poll_relief_tiles(limit: int) -> Array:
		var out: Array = []
		var count: int = mini(limit, _pending_responses.size())
		for _i: int in range(count):
			var req: Dictionary = _pending_responses.pop_front()
			out.append(make_packet(int(req["tile_x"]), int(req["tile_z"]), int(req["lod"]), 0))
		return out

	static func make_packet(tx: int, tz: int, lod: int, rev: int = 0) -> Dictionary:
		var h: float = 12.0
		var verts := PackedVector3Array([
			Vector3(0.0, h, 0.0),
			Vector3(32.0, h, 0.0),
			Vector3(32.0, h, 32.0),
			Vector3(0.0, h, 32.0),
		])
		var norms := PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP])
		var uvs := PackedVector2Array([Vector2.ZERO, Vector2.RIGHT, Vector2.ONE, Vector2.DOWN])
		var cols := PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE])
		var idx := PackedInt32Array([0, 1, 2, 0, 2, 3])
		var ctris := PackedVector3Array([
			Vector3(0.0, h, 0.0), Vector3(32.0, h, 0.0), Vector3(32.0, h, 32.0),
			Vector3(0.0, h, 0.0), Vector3(32.0, h, 32.0), Vector3(0.0, h, 32.0),
		])
		return {
			"ok": true,
			"tile_x": tx,
			"tile_z": tz,
			"lod": lod,
			"revision": {"terrain_edit_revision": rev},
			"digest": "mock_%d_%d_l%d_r%d" % [tx, tz, lod, rev],
			"vertex_count": verts.size(),
			"triangle_count": 2,
			"positions": verts,
			"normals": norms,
			"uvs": uvs,
			"colors": cols,
			"indices": idx,
			"collider_tris": ctris,
		}


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_rtx4060_stream_convergence: " + msg)


func _is_non_uniform_nl(nl: Array, lod: int) -> bool:
	for v: Variant in nl:
		if int(v) > lod:
			return true
	return false


func _run() -> void:
	_check(DisplayServer.get_name().to_lower() == "headless", "Must execute strictly headless")
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_a_throttle_hard_forward_progress_and_deadlock_break()
	_test_b_teleport_2000m_prunes_ready_and_inflight()
	_test_c_stage_polled_packets_no_inflight_leak()
	_test_d_sync_urgent_real_neighbor_lods_and_restitch()
	await _test_e_live_rust_convergence_and_stitching()

	await process_frame
	await process_frame
	await process_frame
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - _baseline_orphans
	_check(orphan_delta == 0, "Zero orphan node leaks on teardown (orphan_delta=%d, baseline=%d, final=%d)" % [orphan_delta, _baseline_orphans, final_orphans])

	if _failures.is_empty():
		print("PASS headless_rtx4060_stream_convergence: checks=%d failures=0 orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_rtx4060_stream_convergence: checks=%d failures=%d" % [_checks, _failures.size()])
		quit(1)


# ============================================================================
# (a) THROTTLE_HARD (0.30 scale) with 15 non-urgent ready + 1 inflight = 16
#     must guarantee >= 1 commit/frame and drain ready_to_commit cleanly to 0
# ============================================================================

func _test_a_throttle_hard_forward_progress_and_deadlock_break() -> void:
	var gov: GOVERNOR_SCRIPT = GOVERNOR_SCRIPT.new()
	gov.configure("High", 4.0)
	var th: Dictionary = gov.observe_frame_load(42.0, 16.0)
	_check(int(th["throttle_level"]) == GOVERNOR_SCRIPT.THROTTLE_HARD, "42ms spike engages THROTTLE_HARD")
	_check(is_equal_approx(float(th["budget_scale"]), 0.30), "THROTTLE_HARD preserves 0.30 protective scale")
	_check(int(th.get("min_commits_per_frame", 0)) >= 1, "Governor guarantees >= 1 commit/frame floor")
	var frame_st: Dictionary = gov.begin_frame(4.0)
	var hard_budget_ms: float = float(frame_st["effective_budget_ms"])
	_check(is_equal_approx(hard_budget_ms, 1.2), "THROTTLE_HARD scales 4.0ms budget to 1.2ms (got %.3f)" % hard_budget_ms)
	_check(gov.can_commit_ready_unit(0, 2.5), "Governor allows first commit unit (0) even under THROTTLE_HARD")
	_check(not gov.can_commit_ready_unit(1, hard_budget_ms + 0.1), "Governor still enforces throttle-scaled budget cap after 1st commit under THROTTLE_HARD")

	# Queue unit proof: 15 non-urgent ready packets (dist >= 3 tiles) + 1 inflight = 16
	var q: QUEUE_SCRIPT = QUEUE_SCRIPT.new()
	q.configure({"max_resident_tiles": 240, "max_memory_mib": 512.0, "max_inflight": 16, "initial_revision": 0})
	var focus := Vector2i(0, 0)
	var reqs: Array[Dictionary] = []
	for i: int in range(16):
		reqs.append({
			"tile_x": 3 + (i % 4),
			"tile_z": 3 + (i / 4),
			"lod": 2,
			"neighbor_lods": [2, 2, 2, 2],
			"urgent": false,
		})
	q.enqueue_requests(reqs, focus)
	var dispatched: Array = q.pop_dispatch_batch(16, focus)
	_check(dispatched.size() == 16, "Dispatched 16 non-urgent tiles to fill inflight cap")

	# Stage 15 of the 16 packets, leaving 1 inflight + 15 ready = 16 active jobs (the exact deadlock state!)
	var polled_15: Array = []
	for i: int in range(15):
		var d: Dictionary = dispatched[i] as Dictionary
		polled_15.append(MockStitchWorldGen.make_packet(int(d["tile_x"]), int(d["tile_z"]), int(d["lod"]), 0))
	q.stage_polled_packets(polled_15, focus)
	_check(q.peek_ready_count() == 15 and q.get_inflight_count() == 1,
		"Reproduced exact deadlock preconditions: ready_to_commit=15, inflight=1")

	# Simulate wall-clock already past the 1.2ms THROTTLE_HARD budget (5ms elapsed)
	var frames_taken: int = 0
	for _frame: int in range(25):
		if q.peek_ready_count() == 0:
			break
		var already_over_budget_start_usec: int = Time.get_ticks_usec() - 5000
		_check(q.should_continue_commit(already_over_budget_start_usec, hard_budget_ms, 0, false, 1.5),
			"should_continue_commit must allow first commit unit even when elapsed_ms >= 1.2ms budget")
		var popped: Dictionary = q.pop_next_budgeted_ready_packet(focus, already_over_budget_start_usec, hard_budget_ms, 0, 1300)
		_check(not popped.is_empty(), "pop_next_budgeted_ready_packet must make forward progress on frame %d" % frames_taken)
		# Second unit on the same over-budget frame must still be rejected to protect FPS
		_check(not q.should_continue_commit(already_over_budget_start_usec, hard_budget_ms, 1, false, 0.5),
			"should_continue_commit must stop after 1st unit when over budget")
		frames_taken += 1

	_check(q.peek_ready_count() == 0 and frames_taken == 15,
		"All 15 non-urgent ready packets drained cleanly to 0 under THROTTLE_HARD (rem=%d frames=%d)" % [q.peek_ready_count(), frames_taken])

	# Streamer end-to-end proof under THROTTLE_HARD with sync_built > 0 and ready backlog
	var stage := Node3D.new()
	root.add_child(stage)
	var mock_wg := MockStitchWorldGen.new()
	var streamer := STREAMER_SCRIPT.new()
	stage.add_child(mock_wg)
	stage.add_child(streamer)
	var cfg: Dictionary = streamer.configure_relief_v5(mock_wg, {"bounds_xz": [-512.0, -512.0, 512.0, 512.0]}, null, null, null, {
		"seed": TEST_SEED,
		"quality_tier": "High",
		"lod1_radius": 1,
		"lod2_radius": 2,
		"lod3_radius": 3,
		"max_inflight": 16,
		"max_habitat_tiles_per_frame": 0,
	})
	_check(bool(cfg.get("ok", false)), "Mock streamer configured cleanly for THROTTLE_HARD convergence test")

	# Force THROTTLE_HARD on streamer's governor and pre-populate 15 ready packets + 1 inflight
	streamer.get_streaming_governor().observe_frame_load(45.0, 16.0)
	var sq: QUEUE_SCRIPT = streamer._v5_queue
	var pre_reqs: Array[Dictionary] = []
	for dx: int in range(-3, 4):
		for dz: int in range(-3, 4):
			var d2: int = dx * dx + dz * dz
			if d2 >= 4 and d2 <= 9 and pre_reqs.size() < 16:
				pre_reqs.append({"tile_x": dx, "tile_z": dz, "lod": 2, "neighbor_lods": [2, 2, 2, 2], "urgent": false})
	sq.enqueue_requests(pre_reqs, Vector2i.ZERO)
	var pre_disp: Array = sq.pop_dispatch_batch(16, Vector2i.ZERO)
	var pre_polled: Array = []
	for i: int in range(15):
		var d: Dictionary = pre_disp[i] as Dictionary
		pre_polled.append(MockStitchWorldGen.make_packet(int(d["tile_x"]), int(d["tile_z"]), int(d["lod"]), 0))
	sq.stage_polled_packets(pre_polled, Vector2i.ZERO)
	# Also enqueue response for the 16th inflight tile in mock so it completes normally
	var last_d: Dictionary = pre_disp[15] as Dictionary
	mock_wg._pending_responses.append(last_d)

	# First call builds underfoot synchronously (sync_built > 0) AND MUST STILL commit ready packets!
	var first_res: Dictionary = streamer.stream_relief_around(Vector3(16.0, 12.0, 16.0), 0, 2.0)
	_check(int(first_res.get("sync_built", 0)) >= 1, "First frame built missing underfoot tile synchronously")
	_check(int(first_res.get("committed_this_call", 0)) >= 1,
		"Ready packets MUST still commit on frames where sync_built > 0 (committed=%d)" % int(first_res.get("committed_this_call", 0)))

	# Keep THROTTLE_HARD engaged every frame and verify full convergence well under 180 frames
	var converged_frame: int = -1
	for f: int in range(120):
		streamer.get_streaming_governor().observe_frame_load(45.0, 16.0)
		streamer.stream_relief_around(Vector3(16.0, 12.0, 16.0), 0, 2.0)
		var st: Dictionary = streamer.get_relief_streaming_stats()
		if int(st.get("pending_tiles", 1)) == 0 and int(st.get("ready_to_commit", 1)) == 0 and int(st.get("inflight_tiles", 1)) == 0:
			converged_frame = f + 1
			break
	var end_st: Dictionary = streamer.get_relief_streaming_stats()
	_check(converged_frame > 0 and converged_frame < 120,
		"Streamer converged cleanly under persistent THROTTLE_HARD (frame=%d ready=%d inflight=%d pending=%d)" % [
			converged_frame, int(end_st.get("ready_to_commit", -1)), int(end_st.get("inflight_tiles", -1)), int(end_st.get("pending_tiles", -1))
		])

	streamer.clear_terrain(true)
	root.remove_child(stage)
	stage.free()


# ============================================================================
# (b) Teleporting 2,000m away prunes stale pending, ready & inflight immediately
# ============================================================================

func _test_b_teleport_2000m_prunes_ready_and_inflight() -> void:
	var q: QUEUE_SCRIPT = QUEUE_SCRIPT.new()
	q.configure({"max_resident_tiles": 240, "max_memory_mib": 512.0, "max_inflight": 16, "initial_revision": 0})

	var origin_tile := Vector2i(0, 0)
	var dest_tile := Vector2i(62, 0) # ~2,000m east (62 * 32 = 1984m)
	var protected_key: String = QUEUE_SCRIPT.tile_key(dest_tile.x, dest_tile.y)

	# Populate origin pending (including urgent inner tiles), ready, and inflight
	var origin_reqs: Array[Dictionary] = []
	for i: int in range(12):
		origin_reqs.append({
			"tile_x": (i % 4) - 1,
			"tile_z": (i / 4) - 1,
			"lod": 1,
			"neighbor_lods": [1, 1, 1, 1],
			"urgent": i < 4,
		})
	q.enqueue_requests(origin_reqs, origin_tile)
	var disp: Array = q.pop_dispatch_batch(8, origin_tile)
	var polled: Array = []
	for i: int in range(5):
		var d: Dictionary = disp[i] as Dictionary
		polled.append(MockStitchWorldGen.make_packet(int(d["tile_x"]), int(d["tile_z"]), int(d["lod"]), 0))
	q.stage_polled_packets(polled, origin_tile)
	# Also enqueue the protected destination tile at 2,000m away
	q.enqueue_urgent_tile(dest_tile.x, dest_tile.y, 1, [1, 1, 1, 1], origin_tile)

	_check(q.get_queued_count() == 5 and q.peek_ready_count() == 5 and q.get_inflight_count() == 3,
		"Pre-teleport queue populated (queued=%d ready=%d inflight=%d)" % [q.get_queued_count(), q.peek_ready_count(), q.get_inflight_count()])

	# Teleport 2,000m away -> prune outside radius 8 around dest_tile while protecting dest_tile
	var pruned: int = q.prune_pending_outside(dest_tile, 8, protected_key)
	_check(pruned == 12, "Teleport pruned all 12 stale origin tiles across pending/ready/inflight (pruned=%d)" % pruned)
	_check(q.peek_ready_count() == 0, "Stale _ready_by_tile pruned immediately to 0 (got %d)" % q.peek_ready_count())
	_check(q.get_inflight_count() == 0, "Stale _inflight_by_tile pruned immediately to 0 (got %d)" % q.get_inflight_count())
	_check(q.get_queued_count() == 1, "Protected destination tile preserved in queue (queued=%d)" % q.get_queued_count())
	_check(q.has_unpolled_pruned_inflight(), "Tracks unpolled pruned inflight work so Rust rx channel still drains")

	# Late-arriving Rust packets from old origin (2,000m away) must be dropped instead of re-entering _ready_by_tile
	var late_origin_pkts: Array = [
		MockStitchWorldGen.make_packet(0, 0, 1, 0),
		MockStitchWorldGen.make_packet(1, 0, 1, 0),
		MockStitchWorldGen.make_packet(-1, 0, 1, 0),
	]
	var late_res: Dictionary = q.stage_polled_packets(late_origin_pkts, dest_tile, 8, protected_key)
	_check(int(late_res["staged"]) == 0 and int(late_res["dropped_stale"]) == 3 and q.peek_ready_count() == 0,
		"Late pre-teleport packets from 2,000m away are dropped cleanly and never re-enter _ready_by_tile")
	_check(not q.has_unpolled_pruned_inflight(), "Unpolled pruned inflight counter decrements cleanly once drained")

	# End-to-end streamer teleport via request_visual_focus
	var stage := Node3D.new()
	root.add_child(stage)
	var mock_wg := MockStitchWorldGen.new()
	var streamer := STREAMER_SCRIPT.new()
	stage.add_child(mock_wg)
	stage.add_child(streamer)
	streamer.configure_relief_v5(mock_wg, {"bounds_xz": [-512.0, -512.0, 512.0, 512.0]}, null, null, null, {
		"seed": TEST_SEED, "quality_tier": "High", "lod3_radius": 4, "max_habitat_tiles_per_frame": 0,
	})
	streamer.stream_relief_around(Vector3(16.0, 12.0, 16.0), 0, 2.0)
	var before_tp: Dictionary = streamer.get_relief_streaming_stats()
	_check(int(before_tp["inflight_tiles"]) > 0, "Origin streaming dispatched inflight tiles before teleport")

	# Teleport 2,000m east via request_visual_focus -> immediate prune!
	var far_pos := Vector3(2016.0, 12.0, 16.0)
	streamer.request_visual_focus(Transform3D(Basis.IDENTITY, far_pos), 70.0, Vector2i(1280, 720))
	var after_tp: Dictionary = streamer.get_relief_streaming_stats()
	_check(int(after_tp["ready_to_commit"]) == 0 and int(after_tp["inflight_tiles"]) == 0 and int(after_tp["queued_tiles"]) == 0,
		"2,000m request_visual_focus teleport immediately pruned stale origin queue entries (q=%d inf=%d rdy=%d)" % [
			int(after_tp["queued_tiles"]), int(after_tp["inflight_tiles"]), int(after_tp["ready_to_commit"])
		])

	streamer.clear_terrain(true)
	root.remove_child(stage)
	stage.free()


# ============================================================================
# (c) stage_polled_packets with mismatched LOD or revision NEVER leaks inflight
# ============================================================================

func _test_c_stage_polled_packets_no_inflight_leak() -> void:
	var q: QUEUE_SCRIPT = QUEUE_SCRIPT.new()
	q.configure({"max_resident_tiles": 240, "max_memory_mib": 512.0, "max_inflight": 16, "initial_revision": 2})
	var focus := Vector2i(0, 0)

	# 1. Mismatched LOD: inflight has lod=1, polled packet arrives with lod=2
	q.enqueue_requests([{"tile_x": 3, "tile_z": 3, "lod": 1, "neighbor_lods": [1, 1, 1, 1]}], focus)
	q.pop_dispatch_batch(4, focus)
	_check(q.get_inflight_count() == 1, "Tile (3,3) lod=1 is inflight")
	var mismatch_lod_pkt: Dictionary = MockStitchWorldGen.make_packet(3, 3, 2, 2)
	var res_lod: Dictionary = q.stage_polled_packets([mismatch_lod_pkt], focus)
	_check(q.get_inflight_count() == 0,
		"Mismatched LOD packet must erase _inflight_by_tile entry with 0 leak (inflight=%d)" % q.get_inflight_count())
	_check(int(res_lod["staged"]) == 1, "Valid-revision mismatched LOD packet staged cleanly without leaking inflight")

	# 2. Mismatched revision (inf.revision > pkt_rev): inflight rev=4, polled packet rev=2
	q.set_expected_revision(4)
	q.enqueue_requests([{"tile_x": 4, "tile_z": 4, "lod": 1, "neighbor_lods": [1, 1, 1, 1]}], focus)
	q.pop_dispatch_batch(4, focus)
	_check(q.get_inflight_count() == 1, "Tile (4,4) rev=4 is inflight")
	var stale_rev_pkt: Dictionary = MockStitchWorldGen.make_packet(4, 4, 1, 2)
	var res_rev: Dictionary = q.stage_polled_packets([stale_rev_pkt], focus)
	_check(q.get_inflight_count() == 0,
		"Older revision packet (inf.rev > pkt_rev) must erase _inflight_by_tile entry with 0 leak (inflight=%d)" % q.get_inflight_count())
	_check(int(res_rev["staged"]) == 0 and int(res_rev["dropped_stale"]) == 1,
		"Older revision packet is dropped as stale and NOT staged into _ready_by_tile")

	# 3. Error packet (ok=false) must also clear _inflight_by_tile
	q.enqueue_requests([{"tile_x": 5, "tile_z": 5, "lod": 1, "neighbor_lods": [1, 1, 1, 1]}], focus)
	q.pop_dispatch_batch(4, focus)
	_check(q.get_inflight_count() == 1, "Tile (5,5) is inflight before error packet")
	q.stage_polled_packets([{"ok": false, "tile_x": 5, "tile_z": 5, "error": "mock_worker_err"}], focus)
	_check(q.get_inflight_count() == 0, "Failed packet (ok=false) clears _inflight_by_tile entry cleanly")

	# 4. Staleness sweep for orphaned inflight entries that never return a packet
	q.enqueue_requests([{"tile_x": 6, "tile_z": 6, "lod": 1, "neighbor_lods": [1, 1, 1, 1]}], focus)
	q.pop_dispatch_batch(4, focus)
	q._inflight_by_tile["6,6"]["dispatched_usec"] = Time.get_ticks_usec() - 20_000_000 # 20s ago
	var swept: int = q.sweep_stale_inflight(15000.0)
	_check(swept == 1 and q.get_inflight_count() == 0,
		"sweep_stale_inflight clears orphaned inflight entries (swept=%d inflight=%d)" % [swept, q.get_inflight_count()])


# ============================================================================
# (d) Sync & urgent tile builds pass real _compute_v5_neighbor_lods across
#     LOD boundaries and re-queue/re-stitch border neighbors when LODs shift
# ============================================================================

func _test_d_sync_urgent_real_neighbor_lods_and_restitch() -> void:
	var stage := Node3D.new()
	root.add_child(stage)
	var mock_wg := MockStitchWorldGen.new()
	mock_wg.hero_tiles["0,0"] = true
	mock_wg.hero_tiles["10,0"] = true
	var streamer := STREAMER_SCRIPT.new()
	stage.add_child(mock_wg)
	stage.add_child(streamer)

	# Configure lod0_hero_radius=1, lod1_radius=1 so:
	# - tile (0,0) is LOD 0 bordering LOD 1 neighbors -> neighbor_lods = [1, 1, 1, 1] (non-uniform vs lod 0!)
	# - tile (1,0) is LOD 1 bordering LOD 2 east/north/south -> neighbor_lods = [0, 2, 2, 2] (effective [1, 2, 2, 2]!)
	streamer.configure_relief_v5(mock_wg, {"bounds_xz": [-512.0, -512.0, 512.0, 512.0]}, null, null, null, {
		"seed": TEST_SEED,
		"quality_tier": "High",
		"lod0_hero_radius": 1,
		"lod1_radius": 1,
		"lod2_radius": 2,
		"lod3_radius": 3,
		"max_habitat_tiles_per_frame": 0,
	})

	# 1. prepare_terrain_destination on hero tile (10,0) bordering non-hero LOD 1 tiles
	_check(streamer.prepare_terrain_destination(Vector3(336.0, 12.0, 16.0)), "prepare_terrain_destination accepted hero tile (10,0)")
	var dest_rec: Dictionary = streamer._v5_queue._pending_by_tile.get("10,0", {}) as Dictionary
	_check(not dest_rec.is_empty(), "Destination tile (10,0) queued as urgent")
	var dest_nl: Array = dest_rec.get("neighbor_lods", []) as Array
	_check(_is_non_uniform_nl(dest_nl, int(dest_rec.get("lod", 0))),
		"prepare_terrain_destination passes real non-uniform neighbor_lods across LOD boundary (lod=%d nl=%s)" % [
			int(dest_rec.get("lod", -1)), str(dest_nl)
		])

	# 2. Sync immediate ring build (imm_r=1) at (0,0) uses request_surface_tile_v7 with real neighbor_lods
	streamer.stream_relief_around(Vector3(16.0, 12.0, 16.0), 1, 2.0)
	var saw_non_uniform_sync: bool = false
	for call_rec: Dictionary in mock_wg.v7_sync_calls:
		if _is_non_uniform_nl(call_rec["neighbor_lods"] as Array, int(call_rec["lod"])):
			saw_non_uniform_sync = true
			_check(not bool(call_rec["refine"]), "Sync cross-LOD stitch build uses refine=false")
	_check(saw_non_uniform_sync and mock_wg.v7_sync_calls.size() >= 5,
		"Sync immediate ring tiles across LOD boundary invoked request_surface_tile_v7 with real neighbor_lods (v7_calls=%d)" % mock_wg.v7_sync_calls.size())

	# Check resident tile (0,0) and (1,0) have stitched neighbor_sig (NOT uniform same-LOD sig!)
	var res_00: Dictionary = streamer._resident_store.resident_tiles.get("0,0", {}) as Dictionary
	var res_10: Dictionary = streamer._resident_store.resident_tiles.get("1,0", {}) as Dictionary
	_check(str(res_00.get("neighbor_sig", "")) == "1,1,1,1" and int(res_00.get("lod", -1)) == 0,
		"Underfoot hero tile (0,0) LOD 0 installed stitched against LOD 1 neighbors (sig=%s)" % str(res_00.get("neighbor_sig", "")))
	_check(str(res_10.get("neighbor_sig", "")) == "1,2,2,2" and int(res_10.get("lod", -1)) == 1,
		"Boundary tile (1,0) LOD 1 installed stitched against LOD 2 outer neighbors (sig=%s)" % str(res_10.get("neighbor_sig", "")))

	# 3. Border neighbor re-stitching when focus shifts and adjacent LOD changes
	# Shift focus 1 tile east to (1,0): tile (0,0) is still LOD 0, while tile (1,0) now has (2,0) at LOD 1 instead of LOD 2.
	# Let's check tile (-1,0): previously at d2=1 (LOD 1, sig="2,1,2,2"), now at d2=4 (LOD 2).
	# And tile (2,0) installs at LOD 1 -> its west neighbor (1,0) had sig="1,2,2,2" and must be re-queued with updated sig="1,1,1,1"!
	streamer._v5_queue._pending_by_tile.clear()
	streamer._v5_queue._inflight_by_tile.clear()
	var qcfg: Dictionary = streamer._get_v5_quality_config()
	var requeued_n: int = streamer._requeue_border_neighbors_if_stitch_stale(2, 0, Vector2i(1, 0), qcfg)
	_check(requeued_n >= 1 and streamer._v5_queue._pending_by_tile.has("1,0"),
		"Border neighbor (1,0) re-queued cleanly when adjacent LOD boundary shifts (requeued=%d)" % requeued_n)

	# 4. Fallback mock WITHOUT request_surface_tile_v7 still enqueues urgent async stitch rebuild
	mock_wg.supports_v7_sync = false
	streamer.clear_terrain(true)
	streamer.configure_relief_v5(mock_wg, {"bounds_xz": [-512.0, -512.0, 512.0, 512.0]}, null, null, null, {
		"seed": TEST_SEED, "quality_tier": "High", "lod0_hero_radius": 1, "lod1_radius": 1, "lod2_radius": 2, "lod3_radius": 3,
		"max_habitat_tiles_per_frame": 0,
	})
	streamer.stream_relief_around(Vector3(16.0, 12.0, 16.0), 0, 2.0)
	var saw_urgent_stitch_async: bool = false
	for ar: Dictionary in mock_wg.async_requests:
		if int(ar.get("tile_x", -99)) == 0 and int(ar.get("tile_z", -99)) == 0:
			if _is_non_uniform_nl(ar.get("neighbor_lods", []) as Array, int(ar.get("lod", 0))):
				saw_urgent_stitch_async = true
	_check(saw_urgent_stitch_async,
		"Fallback build_relief_tile_sync immediately enqueues urgent async rebuild with real neighbor_lods")

	streamer.clear_terrain(true)
	root.remove_child(stage)
	stage.free()


# ============================================================================
# (e) Live Rust SeedWorldGenNode convergence under THROTTLE_HARD + 2,000m
#     teleport + real cross-LOD sync stitching (outskirts stepped slope)
# ============================================================================

func _test_e_live_rust_convergence_and_stitching() -> void:
	if not ClassDB.class_exists(&"SeedWorldGenNode"):
		_check(false, "Live SeedWorldGenNode GDExtension must be available")
		return

	var stage := Node3D.new()
	root.add_child(stage)
	var wg: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
	var streamer := STREAMER_SCRIPT.new()
	stage.add_child(wg)
	stage.add_child(streamer)

	var cfg: Dictionary = streamer.configure_relief_v5(wg, {}, null, null, null, {
		"seed": TEST_SEED,
		"quality_tier": "High",
		"plan_path": RELIEF_PLAN_PATH,
		"lod1_radius": 1,
		"lod2_radius": 2,
		"lod3_radius": 3,
		"max_habitat_tiles_per_frame": 0,
	})
	_check(bool(cfg.get("ok", false)), "Live Rust SeedWorldGenNode configured with capital_relief_v05.json")

	# Station 1: outskirts stepped slope area (with lod1_radius=1 so imm_r=1 sync builds straddle LOD 1 -> LOD 2!)
	var outskirts_pos := Vector3(-1659.75, 32.0, -590.25)
	var init_res: Dictionary = streamer.stream_relief_around(outskirts_pos, 1, 4.0)
	_check(bool(init_res.get("ok", false)) and bool(init_res.get("underfoot_ok", false)),
		"Live Rust outskirts immediate sync build succeeded with underfoot_ok=true")

	var focus_t: Vector2i = streamer.world_to_chunk(outskirts_pos)
	var east_key: String = QUEUE_SCRIPT.tile_key(focus_t.x + 1, focus_t.y)
	var east_res: Dictionary = streamer._resident_store.resident_tiles.get(east_key, {}) as Dictionary
	_check(not east_res.is_empty() and str(east_res.get("neighbor_sig", "")) == "1,2,2,2",
		"Live Rust outskirts sync boundary tile stitched via request_surface_tile_v7 (sig=%s)" % str(east_res.get("neighbor_sig", "")))

	# Engage persistent THROTTLE_HARD (4.0ms * 0.30 = 1.2ms effective budget) and prove convergence well under 180 frames
	var conv1: int = -1
	for f: int in range(180):
		streamer.get_streaming_governor().observe_frame_load(45.0, 16.0)
		streamer.stream_relief_around(outskirts_pos, 0, 4.0)
		var st: Dictionary = streamer.get_relief_streaming_stats()
		if int(st.get("pending_tiles", 1)) == 0 and int(st.get("ready_to_commit", 1)) == 0 and int(st.get("inflight_tiles", 1)) == 0:
			conv1 = f + 1
			break
		await process_frame
	var st1: Dictionary = streamer.get_relief_streaming_stats()
	_check(conv1 > 0 and conv1 <= 180,
		"Live Rust outskirts converged under persistent THROTTLE_HARD in %d frames (ready=%d inf=%d pend=%d)" % [
			conv1, int(st1.get("ready_to_commit", -1)), int(st1.get("inflight_tiles", -1)), int(st1.get("pending_tiles", -1))
		])

	# Teleport 2,000m away to Station 2 under persistent THROTTLE_HARD (1.2ms budget) and prove zero deadlock
	var station2_pos := outskirts_pos + Vector3(2000.0, 0.0, 0.0)
	streamer.request_visual_focus(Transform3D(Basis.IDENTITY, station2_pos), 70.0, Vector2i(1280, 720))
	var conv2: int = -1
	for f: int in range(180):
		streamer.get_streaming_governor().observe_frame_load(45.0, 16.0)
		streamer.stream_relief_around(station2_pos, 0, 4.0)
		var st: Dictionary = streamer.get_relief_streaming_stats()
		if int(st.get("pending_tiles", 1)) == 0 and int(st.get("ready_to_commit", 1)) == 0 and int(st.get("inflight_tiles", 1)) == 0:
			conv2 = f + 1
			break
		await process_frame
	var st2: Dictionary = streamer.get_relief_streaming_stats()
	_check(conv2 > 0 and conv2 <= 180,
		"Live Rust 2,000m teleport converged under persistent THROTTLE_HARD in %d frames (ready=%d inf=%d pend=%d)" % [
			conv2, int(st2.get("ready_to_commit", -1)), int(st2.get("inflight_tiles", -1)), int(st2.get("pending_tiles", -1))
		])
	_check(int(st2.get("underfoot_missing_count", -1)) == 0, "Zero missing underfoot frames across live teleport")

	streamer.clear_terrain(true)
	root.remove_child(stage)
	stage.free()
