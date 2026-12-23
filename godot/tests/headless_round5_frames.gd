extends "res://tests/headless_round4_frame_budget.gd"

## godot --headless --path godot --fixed-fps 60 --log-file /tmp/seed-round5-frames.log --script res://tests/headless_round5_frames.gd
## Times the live world callbacks in a settled city and while its destination
## streams after fast travel. Arrival latency is reported separately.
## Headless samples cover synchronous CPU wall time within SeedWorldMain.

const DESTINATION := "wilds_camp"
const MIN_TRAVEL_DISTANCE_M := 300.0
const MAX_SETTLE_FRAMES := 1800


class StreamingWorld extends ProfiledWorld:
	var callback_pumps_usec: Array[int] = []
	var wild_waits := {}
	var _is_timing_process := false

	func _hydrate_single_wilderness_chunk(cx: int, cz: int, center_x: float, center_z: float,
			cap_masks_arr: Array, dio_clearings: Array, viewer_pos: Vector3, streamed: bool = false) -> Dictionary:
		var start := Time.get_ticks_usec()
		var result := super._hydrate_single_wilderness_chunk(cx, cz, center_x, center_z, cap_masks_arr,
			dio_clearings, viewer_pos, streamed)
		var stage := "wild_commit"
		if result.get("pending", false):
			stage = "wild_wait_" + str(result.get("wait_for", "bearing"))
			wild_waits[stage] = int(wild_waits.get(stage, 0)) + 1
		parts_usec[stage] = int(parts_usec.get(stage, 0)) + Time.get_ticks_usec() - start
		return result

	func _process(delta: float) -> void:
		_is_timing_process = sampling and process_usec.size() < SAMPLE_COUNT
		super._process(delta)
		_is_timing_process = false

	func pump_visual_work(max_commit_ms: float = 2.0) -> Dictionary:
		var start: int = Time.get_ticks_usec()
		var result: Dictionary = super.pump_visual_work(max_commit_ms)
		if _is_timing_process:
			callback_pumps_usec.append(Time.get_ticks_usec() - start)
			var streamer := _terrain_streamer as SeedTerrainStreamer
			if is_instance_valid(streamer):
				parts_usec.merge(streamer.visual_work_stage_usec, true)
		return result

	func begin_samples() -> void:
		process_usec.clear()
		physics_usec.clear()
		process_parts.clear()
		physics_parts.clear()
		callback_pumps_usec.clear()
		mismatched_deltas = 0
		sampling = true


func _check(condition: bool, detail: String) -> void:
	if not condition:
		_failures.append(detail)
		printerr("FAIL headless_round5_frames ", detail)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "Start with --headless.")
	_check(Engine.physics_ticks_per_second == FIXED_FPS, "The project must use 60 Hz physics.")
	_check(ClassDB.class_exists(&"SeedRuntimeNode") and ClassDB.class_exists(&"SeedWorldGenNode"),
		"The authoritative Rust runtime and world generator must be available.")
	if not _failures.is_empty():
		quit(1)
		return

	var scene := load(WORLD_PATH) as PackedScene
	if scene == null:
		_check(false, "Could not load " + WORLD_PATH)
		quit(1)
		return
	var baseline: Dictionary = _object_counts()
	var instance: Node = scene.instantiate()
	instance.set_script(StreamingWorld)
	var world := instance as StreamingWorld
	world.breakdown_enabled = true
	world.configure_launch({"world_seed": WORLD_SEED, "quality_tier": "High", "load_save": false})
	var boot_start: int = Time.get_ticks_usec()
	root.add_child(world)
	var boot_ms: float = _ms(Time.get_ticks_usec() - boot_start)

	var initial: Dictionary = world.get_runtime_status()
	var streamer := world._terrain_streamer as SeedTerrainStreamer
	if is_instance_valid(streamer):
		streamer.profile_visual_work = true
	for key: String in ["runtime_loaded", "track_a3_ecology", "track_b4_terrain", "track_b8_destruction",
			"v02_atmosphere_active", "v04_wardrobe_sync_active", "v04_combat_ecology_active",
			"v04_perf_telemetry_active", "v7_visual_site_active", "player_input_enabled"]:
		_check(bool(initial.get(key, false)), "Default live workload is active: " + key)
	_check(world.get_quality_tier() == "High" and initial.get("district") == "hydro_mill",
		"High tier at the default hydro mill spawn.")
	var warmup: Dictionary = await _wait_for_settle(world, WARMUP_MIN_FRAMES)
	_check(bool(warmup["ready"]), "The city reaches settled visual readiness.")

	var phases: Dictionary = {}
	phases["settled_city"] = await _measure_phase(world, "settled city")

	var pre_travel: Dictionary = world.get_visual_readiness()
	var from_pos: Vector3 = world.player.global_position
	var wild_before := world._wilderness_chunks_hydrated_total
	world.wild_waits.clear()
	var travel_start: int = Time.get_ticks_usec()
	var travel: Dictionary = world.fast_travel_to(DESTINATION)
	var travel_ms: float = _ms(Time.get_ticks_usec() - travel_start)
	var arrival_pos: Vector3 = world.player.global_position
	var distance_m: float = from_pos.distance_to(arrival_pos)
	_check(bool(travel.get("ok", false)) and world.get_active_district_id() == DESTINATION, "Live fast travel reaches wilderness camp.")
	_check(distance_m >= MIN_TRAVEL_DISTANCE_M, "Travel reaches a distinct stream window (%.1f m)." % distance_m)
	_check(world.has_pending_visual_work(), "The destination has work pending after arrival.")
	_check(is_instance_valid(streamer) and streamer.is_terrain_collision_ready(arrival_pos),
		"The destination collider is resident at arrival.")
	phases["destination_streaming"] = await _measure_phase(world, "destination streaming")
	var moving: Dictionary = phases["destination_streaming"]
	_check(int(moving["terrain_pump"].get("samples", 0)) > 0, "The live callbacks actually pumped destination work.")
	var destination_settle: Dictionary = await _wait_for_settle(world, 0)
	var final_readiness: Dictionary = world.get_visual_readiness()
	var wild_installed := world._wilderness_chunks_hydrated_total - wild_before
	var waits := world.wild_waits.duplicate()
	_check(wild_installed > 0, "The wilderness dresser actually publishes destination chunks.")
	var old_commits: Dictionary = pre_travel.get("staged_commits", {})
	var new_commits: Dictionary = final_readiness.get("staged_commits", {})
	var committed: int = int(new_commits.get("total_commits", 0)) - int(old_commits.get("total_commits", 0))
	_check(committed > 0, "The destination installs new relief tiles.")
	var old_refinement: Dictionary = pre_travel.get("refinement_candidates", {})
	var new_refinement: Dictionary = final_readiness.get("refinement_candidates", {})
	var worker_results: int = int(new_refinement.get("worker_results_accepted", 0)) - int(old_refinement.get("worker_results_accepted", 0))
	_check(worker_results > 0, "Destination refinement installs results from the Rust worker pool.")
	var old_foliage: Dictionary = pre_travel.get("foliage_stability", {})
	var new_foliage: Dictionary = final_readiness.get("foliage_stability", {})
	var habitat_results: int = int(new_foliage.get("worker_results_accepted", 0)) - int(old_foliage.get("worker_results_accepted", 0))
	_check(habitat_results > 0, "Destination habitat installs results from the Rust sampler.")
	_check(int(new_foliage.get("missing_habitat_tiles", -1)) == 0, "All expected destination habitat tiles are ready.")
	_check(bool(destination_settle["ready"]), "Destination streaming reaches settled visual readiness.")
	var collision: Dictionary = final_readiness.get("collision_handoff", {})
	var original_collision: Dictionary = pre_travel.get("collision_handoff", {})
	_check(int(collision.get("missing_collider_tiles", -1)) == 0, "All expected resident colliders are active.")
	for key: String in ["underfoot_missing_count", "collision_gap_frames"]:
		_check(int(collision.get(key, -1)) == int(original_collision.get(key, -2)), "Travel introduces no " + key + ".")

	world.cleanup()
	world.queue_free()
	for frame: int in range(3):
		await physics_frame
		await process_frame
	_check(not is_instance_valid(world), "The live scene was freed.")
	var after: Dictionary = _object_counts()
	var teardown: Dictionary = {}
	for key: String in baseline:
		var delta: int = int(after[key]) - int(baseline[key])
		teardown[key + "_delta"] = delta
		_check(delta == 0, "Teardown %s delta: %d." % [key, delta])

	print("ROUND5_FRAMES ", JSON.stringify({
		"passed": _failures.is_empty(),
		"scope": "headless_seed_world_callbacks_cpu_wall_time",
		"native_gpu_measured": false,
		"engine": Engine.get_version_info()["string"],
		"platform": OS.get_name(),
		"processor": OS.get_processor_name(),
		"fixed_fps": FIXED_FPS,
		"seed": WORLD_SEED,
		"tier": "High",
		"limits_ms": LIMITS_MS,
		"boot_ms": boot_ms,
		"warmup": warmup,
		"phases": phases,
		"travel": {
			"district": DESTINATION,
			"distance_m": snappedf(distance_m, 0.01),
			"arrival_ms": travel_ms,
			"tile_commits": committed,
			"wilderness_chunks_installed": wild_installed,
			"wilderness_waits": waits,
			"refinement_worker_results_accepted": worker_results,
			"habitat_worker_results_accepted": habitat_results,
			"staged_commit_p95_ms": float(new_commits.get("p95_commit_ms", 0.0)),
			"settle": destination_settle,
			"collision_handoff": collision,
		},
		"teardown": teardown,
		"failures": _failures,
	}))
	quit(0 if _failures.is_empty() else 1)


func _wait_for_settle(world: StreamingWorld, min_frames: int) -> Dictionary:
	var start: int = Time.get_ticks_usec()
	var consecutive_ready: int = 0
	var frames: int = 0
	while frames < MAX_SETTLE_FRAMES and consecutive_ready < SETTLED_FRAMES:
		await process_frame
		frames += 1
		if frames % 150 == 0:
			var status := world.get_visual_readiness()
			print("ROUND5_STREAM_PROGRESS ", JSON.stringify({
				"frame": frames, "blocked": status.get("blocking_reasons"),
				"tiles": status.get("loaded_tiles"), "refined": status.get("refined_tiles_total"),
				"candidates": status.get("refinement_candidates", {}).get("pending_candidates"),
				"commits": status.get("staged_commits", {}).get("total_commits"),
				"missing_habitat": status.get("foliage_stability", {}).get("missing_habitat_tiles"),
			}))
		if frames >= min_frames:
			consecutive_ready = 0 if world.has_pending_visual_work() else consecutive_ready + 1
	var readiness: Dictionary = world.get_visual_readiness()
	return {
		"ready": consecutive_ready == SETTLED_FRAMES and bool(readiness.get("ready", false))
			and bool(readiness.get("visual_site_mounted", false)),
		"frames": frames,
		"elapsed_ms": _ms(Time.get_ticks_usec() - start),
	}


func _measure_phase(world: StreamingWorld, phase: String) -> Dictionary:
	world.begin_samples()
	for frame: int in range(SAMPLE_COUNT + 4):
		await process_frame
		if world.process_usec.size() == SAMPLE_COUNT and world.physics_usec.size() == SAMPLE_COUNT:
			break
	world.sampling = false
	var sim_ticks: int = world.last_physics_tick - world.first_physics_tick
	var expected: float = float(SAMPLE_COUNT * roundi(FIXED_DELTA * 1000.0)) / RUST_LOGICAL_TICK_MS
	_check(sim_ticks >= floori(expected) and sim_ticks <= ceili(expected), "%s advances Rust simulation (%d ticks)." % [phase, sim_ticks])
	_check(world.mismatched_deltas == 0, "%s uses 1/60 s callbacks. Run with --fixed-fps 60." % phase)
	var phases: Dictionary = {
		"_process": _summarize(world.process_usec, world.process_parts),
		"_physics_process": _summarize(world.physics_usec, world.physics_parts),
		"terrain_pump": _summarize(world.callback_pumps_usec, []),
		"sim_ticks": sim_ticks,
	}
	# Inclusive stage timings overlap (e.g. terrain_pump contains habitat).
	# Divide by all slow frames, including those where a given stage was idle.
	var slow_frames := 0
	var totals := {}
	for i: int in world.process_usec.size():
		if world.process_usec[i] * FIXED_FPS <= 1000000:
			continue
		slow_frames += 1
		for stage: String in world.process_parts[i]:
			totals[stage] = int(totals.get(stage, 0)) + int(world.process_parts[i][stage])
	for stage: String in totals:
		totals[stage] = _ms(float(totals[stage]) / slow_frames)
	phases["over_frame_budget"] = {"frames": slow_frames, "mean_stage_ms": totals}
	for callback: String in LIMITS_MS:
		var stats: Dictionary = phases[callback]
		_check(int(stats.get("samples", 0)) == SAMPLE_COUNT, "%s %s collects %d callbacks." % [phase, callback, SAMPLE_COUNT])
		for metric: String in LIMITS_MS[callback]:
			var actual: float = float(stats.get(metric, INF))
			var limit: float = LIMITS_MS[callback][metric]
			_check(actual <= limit, "%s %s %s %.3f exceeds %.3f." % [phase, callback, metric, actual, limit])
	return phases
