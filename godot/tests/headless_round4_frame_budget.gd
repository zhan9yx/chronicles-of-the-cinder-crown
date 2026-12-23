extends SceneTree

## Live High-tier SeedWorldMain callback budget at the default Freeport spawn.
## godot --headless --path godot --fixed-fps 60 --log-file /tmp/seed-round4-frame-budget.log --script res://tests/headless_round4_frame_budget.gd
## Append `-- --breakdown` to time selected production stages within the slowest samples.
## Measures synchronous wall time inside the world's two callbacks. Rendering,
## child callbacks and the physics server's own step are outside this measurement.

const WORLD_PATH := "res://scenes/seed_world_main.tscn"
const WORLD_SEED := 20261221
const FIXED_FPS := 60
const FIXED_DELTA := 1.0 / FIXED_FPS
const RUST_LOGICAL_TICK_MS := 50
const WARMUP_MIN_FRAMES := 120
const WARMUP_MAX_FRAMES := 900
const SETTLED_FRAMES := 8
const SAMPLE_COUNT := 240
const LIMITS_MS := {
	"_process": {"mean_ms": 12.0, "p95_ms": 1000.0 / FIXED_FPS, "peak_ms": 2000.0 / FIXED_FPS},
	"_physics_process": {"mean_ms": 4.0, "p95_ms": 8.0, "peak_ms": 2000.0 / FIXED_FPS},
}


class TimedWorld extends SeedWorldMain:
	var sampling := false
	var breakdown_enabled := false
	var process_usec: Array[int] = []
	var physics_usec: Array[int] = []
	var process_parts: Array[Dictionary] = []
	var physics_parts: Array[Dictionary] = []
	var parts_usec: Dictionary = {}
	var mismatched_deltas := 0
	var first_physics_tick := 0
	var last_physics_tick := 0

	func _process(delta: float) -> void:
		if not sampling or process_usec.size() == SAMPLE_COUNT:
			super._process(delta)
			return
		if breakdown_enabled:
			parts_usec = {}
		var start := Time.get_ticks_usec()
		super._process(delta)
		process_usec.append(Time.get_ticks_usec() - start)
		if breakdown_enabled:
			process_parts.append(parts_usec.duplicate())
		if absf(delta - FIXED_DELTA) > 0.00001:
			mismatched_deltas += 1

	func _physics_process(delta: float) -> void:
		if not sampling or physics_usec.size() == SAMPLE_COUNT:
			super._physics_process(delta)
			return
		if breakdown_enabled:
			parts_usec = {}
		if physics_usec.is_empty():
			first_physics_tick = get_sim_tick()
		var start := Time.get_ticks_usec()
		super._physics_process(delta)
		physics_usec.append(Time.get_ticks_usec() - start)
		if physics_usec.size() == SAMPLE_COUNT:
			last_physics_tick = get_sim_tick()
		if breakdown_enabled:
			physics_parts.append(parts_usec.duplicate())
		if absf(delta - FIXED_DELTA) > 0.00001:
			mismatched_deltas += 1


## Stage timings are opt-in so the default budget samples only the full callbacks.
## Some reported stages are nested, so these timings are inclusive.
class ProfiledWorld extends TimedWorld:
	func _update_night_glow(day_phase: float) -> void:
		var start := Time.get_ticks_usec()
		super._update_night_glow(day_phase)
		parts_usec["night_glow"] = Time.get_ticks_usec() - start

	func _step_v02_subsystems(delta: float, day_phase: float) -> void:
		var start := Time.get_ticks_usec()
		super._step_v02_subsystems(delta, day_phase)
		parts_usec["atmosphere_and_subsystems"] = Time.get_ticks_usec() - start

	func _sync_v5_aerial_atmosphere_runtime_fast() -> void:
		var start := Time.get_ticks_usec()
		super._sync_v5_aerial_atmosphere_runtime_fast()
		parts_usec["aerial_environment_sync"] = Time.get_ticks_usec() - start

	func _step_hero_animation_and_cloth(delta: float) -> void:
		var start := Time.get_ticks_usec()
		super._step_hero_animation_and_cloth(delta)
		parts_usec["hero_animation_and_cloth"] = Time.get_ticks_usec() - start

	func _step_track_a3_and_fallback_creatures(delta: float) -> void:
		var start := Time.get_ticks_usec()
		super._step_track_a3_and_fallback_creatures(delta)
		parts_usec["streaming_and_ecology"] = Time.get_ticks_usec() - start

	func pump_visual_work(max_commit_ms: float = 2.0) -> Dictionary:
		var start := Time.get_ticks_usec()
		var result := super.pump_visual_work(max_commit_ms)
		parts_usec["terrain_pump"] = Time.get_ticks_usec() - start
		return result

	func _query_runtime_state() -> Dictionary:
		var start := Time.get_ticks_usec()
		var result := super._query_runtime_state()
		parts_usec["world_state_json"] = Time.get_ticks_usec() - start
		return result

	func _step_society_schedules(delta: float) -> void:
		var start := Time.get_ticks_usec()
		super._step_society_schedules(delta)
		parts_usec["society_schedules"] = Time.get_ticks_usec() - start

	func _step_prop_dresser_and_wilderness(delta: float) -> void:
		var start := Time.get_ticks_usec()
		super._step_prop_dresser_and_wilderness(delta)
		parts_usec["props_and_wilderness"] = Time.get_ticks_usec() - start

	func _apply_micro_landscape_shadow_and_vis_budget(viewer_pos: Vector3) -> void:
		var start := Time.get_ticks_usec()
		super._apply_micro_landscape_shadow_and_vis_budget(viewer_pos)
		parts_usec["micro_landscape_visibility"] = Time.get_ticks_usec() - start

	func update_wilderness_chunk_dressing(viewer_pos: Vector3, max_new_chunks: int = 1) -> Dictionary:
		var start := Time.get_ticks_usec()
		var result := super.update_wilderness_chunk_dressing(viewer_pos, max_new_chunks)
		parts_usec["wilderness_chunk_dressing"] = Time.get_ticks_usec() - start
		return result

	func _update_hud_live() -> void:
		var start := Time.get_ticks_usec()
		super._update_hud_live()
		parts_usec["hud"] = Time.get_ticks_usec() - start

	func _step_hydro_mill_physics(delta: float) -> void:
		var start := Time.get_ticks_usec()
		super._step_hydro_mill_physics(delta)
		parts_usec["hydro_mill"] = Time.get_ticks_usec() - start


var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(condition: bool, detail: String) -> void:
	if not condition:
		_failures.append(detail)
		printerr("FAIL headless_round4_frame_budget ", detail)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "Start this test with --headless.")
	_check(Engine.physics_ticks_per_second == FIXED_FPS, "The project must use 60 Hz physics.")
	_check(ClassDB.class_exists(&"SeedRuntimeNode") and ClassDB.class_exists(&"SeedWorldGenNode"),
		"The authoritative Rust runtime and world generator must be available.")
	if not _failures.is_empty():
		quit(1)
		return

	var baseline := _object_counts()
	var start := Time.get_ticks_usec()
	var scene := load(WORLD_PATH) as PackedScene
	if scene == null:
		_check(false, "Could not load " + WORLD_PATH)
		quit(1)
		return
	var breakdown := "--breakdown" in OS.get_cmdline_user_args()
	var node := scene.instantiate()
	node.set_script(ProfiledWorld if breakdown else TimedWorld)
	var world := node as TimedWorld
	world.breakdown_enabled = breakdown
	world.configure_launch({"world_seed": WORLD_SEED, "quality_tier": "High", "load_save": false})
	root.add_child(world)
	var boot_ms := _ms(Time.get_ticks_usec() - start)

	var runtime := world.get_runtime_status()
	var workload_flags := {}
	for key: String in ["runtime_loaded", "track_a3_ecology", "track_b4_terrain", "track_b8_destruction",
			"v02_atmosphere_active", "v04_wardrobe_sync_active", "v04_combat_ecology_active",
			"v04_perf_telemetry_active", "v7_visual_site_active", "player_input_enabled"]:
		workload_flags[key] = bool(runtime.get(key, false))
		_check(workload_flags[key], "Default live workload is active: %s" % key)
	_check(world.get_quality_tier() == "High" and runtime.get("district") == "hydro_mill",
		"High tier at the default hydro mill spawn.")
	_check(world.is_processing() and world.is_physics_processing(), "World callbacks are enabled.")

	start = Time.get_ticks_usec()
	var settled := 0
	var warmup_frames := 0
	while warmup_frames < WARMUP_MAX_FRAMES and settled < SETTLED_FRAMES:
		await process_frame
		warmup_frames += 1
		if warmup_frames >= WARMUP_MIN_FRAMES:
			settled = 0 if world.has_pending_visual_work() else settled + 1
	var warmup_ms := _ms(Time.get_ticks_usec() - start)
	_check(settled == SETTLED_FRAMES, "Visual streaming settles during warmup (frames=%d)." % warmup_frames)
	var ready := world.get_visual_readiness()
	_check(bool(ready.get("ready", false)) and bool(ready.get("visual_site_mounted", false)),
		"Visual readiness confirms a mounted, settled live site.")

	world.sampling = true
	for _frame: int in range(SAMPLE_COUNT + 4):
		await process_frame
		if world.process_usec.size() == SAMPLE_COUNT and world.physics_usec.size() == SAMPLE_COUNT:
			break
	world.sampling = false
	var sim_ticks := world.last_physics_tick - world.first_physics_tick
	# SeedWorldMain submits rounded milliseconds to the default 50 ms Rust clock.
	# A fractional remainder carried from warmup can mature one additional tick.
	var logical_ticks := float(SAMPLE_COUNT * roundi(FIXED_DELTA * 1000.0)) / RUST_LOGICAL_TICK_MS
	_check(sim_ticks >= floori(logical_ticks) and sim_ticks <= ceili(logical_ticks),
		"Live Rust ticks: expected %d to %d, observed %d." % [floori(logical_ticks), ceili(logical_ticks), sim_ticks])
	_check(world.mismatched_deltas == 0, "Use --fixed-fps 60 for a fixed 1/60 s callback delta.")

	var stages := {
		"_process": _summarize(world.process_usec, world.process_parts),
		"_physics_process": _summarize(world.physics_usec, world.physics_parts),
	}
	for callback: String in LIMITS_MS:
		var stats: Dictionary = stages[callback]
		_check(stats.get("samples", 0) == SAMPLE_COUNT, "%s collected %d samples." % [callback, SAMPLE_COUNT])
		for metric: String in LIMITS_MS[callback]:
			var actual := float(stats.get(metric, INF))
			var limit := float(LIMITS_MS[callback][metric])
			_check(actual <= limit, "%s %s %.3f exceeds %.3f." % [callback, metric, actual, limit])

	world.cleanup()
	world.queue_free()
	for _frame: int in range(3):
		await physics_frame
		await process_frame
	_check(not is_instance_valid(world), "The live scene was freed.")
	var after := _object_counts()
	var teardown := {}
	for key: String in baseline:
		teardown[key + "_delta"] = int(after[key]) - int(baseline[key])
		_check(teardown[key + "_delta"] == 0, "Teardown %s delta: %d." % [key, teardown[key + "_delta"]])

	print("ROUND4_FRAME_BUDGET ", JSON.stringify({
		"passed": _failures.is_empty(),
		"scope": "headless_seed_world_callbacks_cpu_wall_time",
		"engine": Engine.get_version_info()["string"],
		"platform": OS.get_name(),
		"processor": OS.get_processor_name(),
		"seed": WORLD_SEED,
		"tier": runtime.get("quality_tier", ""),
		"district": runtime.get("district", ""),
		"style_preset": runtime.get("v7_style_preset", ""),
		"workload_flags": workload_flags,
		"fixed_fps": FIXED_FPS,
		"stage_breakdown": breakdown,
		"boot_ms": boot_ms,
		"warmup_ms": warmup_ms,
		"warmup_frames": warmup_frames,
		"ready_after_warmup": settled == SETTLED_FRAMES and bool(ready.get("ready", false)),
		"sim_ticks_during_sampling": sim_ticks,
		"stages": stages,
		"limits_ms": LIMITS_MS,
		"teardown": teardown,
		"failures": _failures,
	}))
	quit(0 if _failures.is_empty() else 1)


func _object_counts() -> Dictionary:
	return {
		"orphan_nodes": int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)),
		"root_children": root.get_child_count(),
		"active_physics_objects": PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS),
	}


func _summarize(samples: Array[int], stage_samples: Array[Dictionary]) -> Dictionary:
	if samples.is_empty():
		return {"samples": 0}
	var ranked: Array[int] = []
	var sum_usec: int = 0
	for i: int in range(samples.size()):
		ranked.append(i)
		sum_usec += samples[i]
	ranked.sort_custom(func(a: int, b: int) -> bool:
		return samples[a] < samples[b] if samples[a] != samples[b] else a < b
	)
	var result := {
		"samples": samples.size(),
		"mean_ms": _ms(float(sum_usec) / samples.size()),
		"p50_ms": _ms(samples[ranked[ceili(samples.size() * 0.50) - 1]]),
		"p95_ms": _ms(samples[ranked[ceili(samples.size() * 0.95) - 1]]),
		"peak_ms": _ms(samples[ranked.back()]),
	}
	var peaks: Array[Dictionary] = []
	for i: int in range(mini(5, ranked.size())):
		var sample_index: int = ranked[ranked.size() - 1 - i]
		var row := {"sample": sample_index + 1, "ms": _ms(samples[sample_index])}
		if sample_index < stage_samples.size():
			var by_stage := {}
			for stage: String in stage_samples[sample_index]:
				by_stage[stage] = _ms(stage_samples[sample_index][stage])
			row["stages_ms"] = by_stage
		peaks.append(row)
	result["slowest"] = peaks
	return result


func _ms(usec: float) -> float:
	return snappedf(usec / 1000.0, 0.001)
