extends SceneTree

## V04-PERF-REGRESSION Headless Verification Matrix (Astra V03-X + V03-Z).
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_v04_perf_matrix.gd
##
## Verifies:
## 1. SeedPerfTelemetryV2 attaches cleanly to live world subsystems (WorldRoot, SeedWorldStream,
##    SeedTerrainStreamer + 4-Ring Horizon, SeedAtmosphereWeatherV2, Freeport SeedHud).
## 2. All 4 quality tiers (Low / Medium / High / Ultra) cycle cleanly at runtime via F2
##    with strictly monotonic visual budgets (shadows, horizon ring density, foliage draw
##    distance, water reflection detail, volumetric fog samples, prop visibility range, HLOD).
## 3. Stepping Rust SeedRuntimeNode + mill_step_physics across identical inputs under Low,
##    Medium, High, and Ultra yields BIT-IDENTICAL 64-char SHA-256 simulation digests,
##    state JSON, and atomic settlement receipts (100% physics invariance!).
## 4. Telemetry JSON snapshot validates cleanly across all 4 tiers with strict 0 orphan leaks.

const PERF_V2_SCRIPT: Script = preload("res://scripts/seed_perf_telemetry_v2.gd")
const WATER_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const HYDRO_MILL_CAM_POS: Vector3 = Vector3(-324.0, 35.62, -468.0)

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] ", msg)


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_run_matrix()
	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_v04_perf_matrix checks=%d orphan_delta=%d" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v04_perf_matrix passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)
	return false


func _run_matrix() -> void:
	# 0. Static monotonicity check across all 4 visual tier profiles
	var mono_res: Dictionary = PERF_V2_SCRIPT.call("verify_tier_budget_monotonicity") as Dictionary
	_expect(bool(mono_res.get("ok", false)), "All 4 tier profiles must be strictly monotonic: %s" % str(mono_res.get("violations", [])))

	# 1. Assemble live headless world subsystems (WorldRoot, WorldStream, TerrainStreamer, AtmosphereV2, HUD)
	var world_root: Node3D = Node3D.new()
	world_root.name = "V04PerfMatrixWorldRoot"
	root.add_child(world_root)

	var sun_light: DirectionalLight3D = DirectionalLight3D.new()
	sun_light.name = "SunLight"
	world_root.add_child(sun_light)

	var world_env: WorldEnvironment = WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	world_env.environment = Environment.new()
	world_root.add_child(world_env)

	var cam: Camera3D = Camera3D.new()
	cam.name = "MainCamera"
	cam.position = HYDRO_MILL_CAM_POS
	cam.current = true
	world_root.add_child(cam)

	# Water surface material to prove visual-only water detail scaling
	var water_mat: ShaderMaterial = null
	if ResourceLoader.exists(WATER_SHADER_PATH):
		var w_shader: Resource = load(WATER_SHADER_PATH)
		if w_shader is Shader:
			water_mat = ShaderMaterial.new()
			water_mat.shader = w_shader as Shader
			water_mat.set_shader_parameter("caustic_strength", 0.85)
			water_mat.set_shader_parameter("refraction_strength", 0.032)

	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
	var world_stream: SeedWorldStream = SeedWorldStream.new()
	world_stream.name = "SeedWorldStream"
	world_root.add_child(world_stream)
	var stream_layout: Dictionary = world_stream.build_true_scale_world(hydrator, null, "High")
	_expect(bool(stream_layout.get("ok", false)), "SeedWorldStream built true-scale capital world")

	var terrain_streamer: SeedTerrainStreamer = SeedTerrainStreamer.new()
	terrain_streamer.name = "SeedTerrainStreamer"
	world_root.add_child(terrain_streamer)
	var terrain_init: Dictionary = terrain_streamer.init_terrain(20261221, world_stream.get_capital_mask_rects(), "High")
	_expect(bool(terrain_init.get("ok", false)), "SeedTerrainStreamer initialized cleanly with 4-ring horizon")

	var atmo_v2: SeedAtmosphereWeatherV2 = SeedAtmosphereWeatherV2.new()
	atmo_v2.name = "SeedAtmosphereWeatherV2"
	var water_mats_arr: Array = [water_mat] if water_mat != null else []
	var atmo_res: Dictionary = atmo_v2.attach_to_world(world_root, sun_light, world_env, [], water_mats_arr, [])
	_expect(bool(atmo_res.get("ok", false)), "SeedAtmosphereWeatherV2 attached cleanly")

	# SubViewport-hosted Freeport SeedHud (UPDATE_DISABLED, strictly headless)
	var hud_vp: SubViewport = SubViewport.new()
	hud_vp.name = "V04HudViewport"
	hud_vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	hud_vp.size = Vector2i(1920, 1080)
	world_root.add_child(hud_vp)

	var hud: SeedHud = SeedHud.new()
	hud.name = "SeedHud"
	hud_vp.add_child(hud)

	# 2. Attach SeedPerfTelemetryV2
	var telemetry: Node = PERF_V2_SCRIPT.new() as Node
	telemetry.name = "SeedPerfTelemetryV2"
	var attach_res: Dictionary = telemetry.call("attach_to_world", world_root, world_stream, terrain_streamer, atmo_v2, hud, "Low") as Dictionary
	_expect(bool(attach_res.get("ok", false)), "SeedPerfTelemetryV2.attach_to_world() returned ok == true")
	_expect(str(attach_res.get("quality_tier", "")) == "Low", "Initial attached tier == Low")
	if water_mat != null:
		telemetry.call("register_water_material", water_mat)

	# 3. Verify runtime F2 cycling across all 4 tiers (Low -> Medium -> High -> Ultra -> Low)
	var expected_cycle: Array[String] = ["Low", "Medium", "High", "Ultra"]
	var tier_snapshots: Dictionary = {}
	var tier_live_metrics: Dictionary = {}

	for idx: int in range(expected_cycle.size()):
		var expected_tier: String = expected_cycle[idx]
		if idx > 0:
			var handled_f2: bool = bool(telemetry.call("handle_hotkey", KEY_F2))
			_expect(handled_f2, "Runtime F2 hotkey handled for transition to %s" % expected_tier)
		var current_tier: String = str(telemetry.call("get_quality_tier"))
		_expect(current_tier == expected_tier, "Active tier after F2 step %d == %s (got %s)" % [idx, expected_tier, current_tier])

		# Exercise live streaming & sample realistic wall-clock frame timings (zero fabrication)
		telemetry.call("reset_frame_samples")
		for _f: int in range(24):
			var t0_us: int = Time.get_ticks_usec()
			world_stream.update_streaming(HYDRO_MILL_CAM_POS, current_tier, 0.016)
			atmo_v2.step_atmosphere(0.016, HYDRO_MILL_CAM_POS)
			var elapsed_s: float = maxf(float(Time.get_ticks_usec() - t0_us) / 1000000.0, 0.0005)
			telemetry.call("record_frame_sample", elapsed_s)

		var hud_push: Dictionary = telemetry.call("push_to_hud", "Rust SeedRuntimeNode", "Hydro-Mill 60Hz", 0.0) as Dictionary
		_expect(bool(hud_push.get("pushed", false)), "Telemetry pushed to SeedHud on tier %s" % current_tier)
		var hud_snap: Dictionary = hud.get_hud_snapshot()
		var hud_minimap: Dictionary = hud_snap.get("minimap", {}) as Dictionary
		_expect(str(hud_minimap.get("quality_tier", "")) == current_tier, "SeedHud minimap readout matches tier %s (got %s)" % [current_tier, str(hud_minimap.get("quality_tier", ""))])
		_expect(int(hud_minimap.get("fps", 0)) > 0, "SeedHud minimap FPS readout > 0 on tier %s" % current_tier)

		var export_res: Dictionary = telemetry.call("export_telemetry_json", "", {"pretty": false}) as Dictionary
		_expect(bool(export_res.get("ok", false)), "export_telemetry_json ok on tier %s" % current_tier)
		var json_str: String = str(export_res.get("json", ""))
		var parsed: Variant = JSON.parse_string(json_str)
		_expect(parsed is Dictionary, "Telemetry JSON round-trip parsed cleanly on tier %s" % current_tier)
		var snap: Dictionary = parsed as Dictionary

		# Validate every required structured telemetry field
		var required_fields: Array[String] = [
			"fps_est",
			"frame_ms_p50",
			"frame_ms_p95",
			"draw_calls",
			"active_triangles",
			"active_chunks",
			"hydrated_glbs",
			"multimesh_instances",
			"orphan_nodes",
			"quality_tier",
			"budget_pass",
		]
		for rf: String in required_fields:
			_expect(snap.has(rf), "Telemetry snapshot on %s exposes '%s'" % [current_tier, rf])

		_expect(str(snap.get("quality_tier", "")) == current_tier, "Snapshot quality_tier == %s" % current_tier)
		_expect(float(snap.get("fps_est", 0.0)) > 0.0, "Snapshot fps_est > 0 on %s" % current_tier)
		_expect(float(snap.get("frame_ms_p50", 0.0)) > 0.0, "Snapshot frame_ms_p50 > 0 on %s" % current_tier)
		_expect(float(snap.get("frame_ms_p95", 0.0)) >= float(snap.get("frame_ms_p50", 0.0)), "Snapshot frame_ms_p95 >= p50 on %s" % current_tier)
		_expect(int(snap.get("draw_calls", 0)) > 0, "Snapshot draw_calls > 0 on %s" % current_tier)
		_expect(int(snap.get("active_triangles", 0)) > 0, "Snapshot active_triangles > 0 on %s" % current_tier)
		_expect(int(snap.get("active_chunks", 0)) > 0, "Snapshot active_chunks > 0 on %s" % current_tier)
		_expect(int(snap.get("multimesh_instances", 0)) > 0, "Snapshot multimesh_instances > 0 on %s" % current_tier)
		_expect(bool(snap.get("budget_pass", false)), "Snapshot budget_pass == true on %s (checks=%s)" % [current_tier, str(snap.get("budget_checks", {}))])

		# Record live mutated scene visual parameters to prove real engine propagation
		var hlod: MegacityHlod = world_stream.get_hlod()
		var sample_foliage_vis: float = _find_max_visibility_range(terrain_streamer)
		var sample_prop_vis: float = _find_max_visibility_range(world_stream.get_city_dresser())
		var caustic_val: float = float(water_mat.get_shader_parameter("caustic_strength")) if water_mat != null else 0.0
		var refract_val: float = float(water_mat.get_shader_parameter("refraction_strength")) if water_mat != null else 0.0
		tier_snapshots[current_tier] = snap
		tier_live_metrics[current_tier] = {
			"shadow_dist": sun_light.directional_shadow_max_distance,
			"camera_far": cam.far,
			"hlod0": hlod.lod0_max_distance if hlod != null else 0.0,
			"hlod1": hlod.lod1_max_distance if hlod != null else 0.0,
			"hlod2": hlod.lod2_max_distance if hlod != null else 0.0,
			"monumental_far": hlod.monumental_lod2_max_distance if hlod != null else 0.0,
			"vol_fog_enabled": world_env.environment.volumetric_fog_enabled,
			"vol_fog_length": world_env.environment.volumetric_fog_length if world_env.environment.volumetric_fog_enabled else 0.0,
			"foliage_vis_end": sample_foliage_vis,
			"prop_vis_end": sample_prop_vis,
			"water_caustic": caustic_val,
			"water_refract": refract_val,
			"active_chunks": int(snap.get("active_chunks", 0)),
		}

	# Wrap-around F2 check: Ultra -> Low
	telemetry.call("handle_hotkey", KEY_F2)
	_expect(str(telemetry.call("get_quality_tier")) == "Low", "F2 wraps cleanly from Ultra -> Low")

	# 4. Assert strict live scene monotonicity across Low -> Medium -> High -> Ultra
	for i: int in range(expected_cycle.size() - 1):
		var ta: String = expected_cycle[i]
		var tb: String = expected_cycle[i + 1]
		var ma: Dictionary = tier_live_metrics[ta] as Dictionary
		var mb: Dictionary = tier_live_metrics[tb] as Dictionary
		_expect(float(mb["shadow_dist"]) > float(ma["shadow_dist"]), "Live shadow distance monotonic: %s(%.1f) < %s(%.1f)" % [ta, float(ma["shadow_dist"]), tb, float(mb["shadow_dist"])])
		_expect(float(mb["camera_far"]) > float(ma["camera_far"]), "Live camera.far monotonic: %s(%.1f) < %s(%.1f)" % [ta, float(ma["camera_far"]), tb, float(mb["camera_far"])])
		_expect(float(mb["hlod0"]) > float(ma["hlod0"]), "Live HLOD0 distance monotonic: %s(%.1f) < %s(%.1f)" % [ta, float(ma["hlod0"]), tb, float(mb["hlod0"])])
		_expect(float(mb["hlod2"]) > float(ma["hlod2"]), "Live HLOD2 distance monotonic: %s(%.1f) < %s(%.1f)" % [ta, float(ma["hlod2"]), tb, float(mb["hlod2"])])
		_expect(float(mb["foliage_vis_end"]) > float(ma["foliage_vis_end"]), "Live foliage draw distance monotonic: %s(%.1f) < %s(%.1f)" % [ta, float(ma["foliage_vis_end"]), tb, float(mb["foliage_vis_end"])])
		_expect(float(mb["prop_vis_end"]) > float(ma["prop_vis_end"]), "Live prop visibility range monotonic: %s(%.1f) < %s(%.1f)" % [ta, float(ma["prop_vis_end"]), tb, float(mb["prop_vis_end"])])
		_expect(float(mb["vol_fog_length"]) > float(ma["vol_fog_length"]), "Live volumetric fog length monotonic: %s(%.1f) < %s(%.1f)" % [ta, float(ma["vol_fog_length"]), tb, float(mb["vol_fog_length"])])
		if water_mat != null:
			_expect(float(mb["water_caustic"]) > float(ma["water_caustic"]), "Live water caustic scale monotonic: %s(%.3f) < %s(%.3f)" % [ta, float(ma["water_caustic"]), tb, float(mb["water_caustic"])])
		_expect(int(mb["active_chunks"]) >= int(ma["active_chunks"]), "Active terrain chunks non-decreasing: %s(%d) <= %s(%d)" % [ta, int(ma["active_chunks"]), tb, int(mb["active_chunks"])])
		var sa: Dictionary = tier_snapshots[ta] as Dictionary
		var sb: Dictionary = tier_snapshots[tb] as Dictionary
		_expect(int(sb.get("draw_calls", 0)) > int(sa.get("draw_calls", 0)), "Live draw_calls strictly monotonic: %s(%d) < %s(%d)" % [ta, int(sa.get("draw_calls", 0)), tb, int(sb.get("draw_calls", 0))])
		_expect(int(sb.get("active_triangles", 0)) > int(sa.get("active_triangles", 0)), "Live active_triangles strictly monotonic: %s(%d) < %s(%d)" % [ta, int(sa.get("active_triangles", 0)), tb, int(sb.get("active_triangles", 0))])
		_expect(int(sb.get("multimesh_instances", 0)) > int(sa.get("multimesh_instances", 0)), "Live multimesh_instances strictly monotonic: %s(%d) < %s(%d)" % [ta, int(sa.get("multimesh_instances", 0)), tb, int(sb.get("multimesh_instances", 0))])

	_expect(not bool((tier_live_metrics["Low"] as Dictionary)["vol_fog_enabled"]), "Low tier disables volumetric fog")
	_expect(bool((tier_live_metrics["High"] as Dictionary)["vol_fog_enabled"]), "High tier enables volumetric fog")
	_expect(int((tier_live_metrics["Ultra"] as Dictionary)["active_chunks"]) > int((tier_live_metrics["Low"] as Dictionary)["active_chunks"]), "Ultra active chunks > Low active chunks")

	# 5. Rust Physics-Invariance Proof across ALL 4 Tiers (Low vs Medium vs High vs Ultra)
	_expect(ClassDB.class_exists(&"SeedRuntimeNode"), "Rust SeedRuntimeNode GDExtension class must be loaded")
	var physics_digests: Dictionary = {}
	var physics_states: Dictionary = {}
	var physics_receipts: Dictionary = {}
	var physics_traces: Dictionary = {}

	if ClassDB.class_exists(&"SeedRuntimeNode"):
		for tier_name: String in expected_cycle:
			telemetry.call("apply_quality_tier", tier_name, false)
			var sim_res: Dictionary = _run_deterministic_rust_mill_run()
			_expect(bool(sim_res.get("ok", false)), "Rust hydro-mill deterministic run succeeded under tier %s" % tier_name)
			_expect(str(sim_res.get("digest", "")).length() == 64, "64-hex SHA-256 mill digest under tier %s" % tier_name)
			_expect(int(sim_res.get("flour_produced", 0)) >= 2, "Real Rust hydro-mill produced >= 2 flour under tier %s" % tier_name)
			_expect(int(sim_res.get("power_error_j", -1)) == 0, "PowerLedger conservation error == 0 J under tier %s" % tier_name)
			_expect(int(sim_res.get("quest_stage", -1)) == 3, "Authoritative quest reached Stage 3 (Settled) under tier %s" % tier_name)
			physics_digests[tier_name] = str(sim_res.get("digest", ""))
			physics_states[tier_name] = str(sim_res.get("state_json", ""))
			physics_receipts[tier_name] = str(sim_res.get("receipt_digest", ""))
			physics_traces[tier_name] = str(sim_res.get("trace_digest", ""))

		var digest_low: String = str(physics_digests.get("Low", ""))
		var digest_ultra: String = str(physics_digests.get("Ultra", ""))
		_expect(digest_low == digest_ultra and digest_low.length() == 64, "Low vs Ultra Rust mill SHA-256 digest BIT-IDENTICAL (%s vs %s)" % [digest_low, digest_ultra])
		_expect(str(physics_states.get("Low", "")) == str(physics_states.get("Ultra", "")), "Low vs Ultra serialized Rust mill state JSON BIT-IDENTICAL")
		_expect(str(physics_receipts.get("Low", "")) == str(physics_receipts.get("Ultra", "")), "Low vs Ultra atomic settlement receipt SHA-256 BIT-IDENTICAL")
		_expect(str(physics_traces.get("Low", "")) == str(physics_traces.get("Ultra", "")), "Low vs Ultra per-step hydraulic trace SHA-256 BIT-IDENTICAL")

		for tier_name: String in ["Medium", "High"]:
			_expect(str(physics_digests.get(tier_name, "")) == digest_low, "%s vs Low Rust mill SHA-256 digest BIT-IDENTICAL" % tier_name)
			_expect(str(physics_traces.get(tier_name, "")) == str(physics_traces.get("Low", "")), "%s vs Low per-step trace SHA-256 BIT-IDENTICAL" % tier_name)

	# Print structured 4-tier telemetry matrix summary for build/CI logs
	print("=== V04 4-TIER 1080p60 TELEMETRY MATRIX ===")
	for t: String in expected_cycle:
		var s: Dictionary = tier_snapshots[t] as Dictionary
		var m: Dictionary = tier_live_metrics[t] as Dictionary
		print(
			"TIER=%-6s fps_est=%7.2f p50=%6.3fms p95=%6.3fms draws=%4d tris=%8d chunks=%3d glbs=%3d mm_inst=%5d shadow=%.0fm foliage=%.0fm prop=%.0fm budget_pass=%s"
			% [
				t,
				float(s.get("fps_est", 0.0)),
				float(s.get("frame_ms_p50", 0.0)),
				float(s.get("frame_ms_p95", 0.0)),
				int(s.get("draw_calls", 0)),
				int(s.get("active_triangles", 0)),
				int(s.get("active_chunks", 0)),
				int(s.get("hydrated_glbs", 0)),
				int(s.get("multimesh_instances", 0)),
				float(m.get("shadow_dist", 0.0)),
				float(m.get("foliage_vis_end", 0.0)),
				float(m.get("prop_vis_end", 0.0)),
				str(s.get("budget_pass", false)),
			]
		)
	print("PHYSICS_INVARIANCE_SHA256 Low=%s" % str(physics_digests.get("Low", "")))
	print("PHYSICS_INVARIANCE_SHA256 Ultra=%s" % str(physics_digests.get("Ultra", "")))
	print("PHYSICS_TRACE_SHA256 Low=Ultra=%s" % str(physics_traces.get("Low", "")))

	# 6. Strict zero-orphan teardown
	telemetry.call("detach_and_cleanup")
	atmo_v2.shutdown()
	terrain_streamer.clear_terrain()
	world_stream.clear_world()
	hydrator.clear_cache()
	if water_mat != null:
		water_mat.shader = null
		water_mat = null
	world_env.environment = null

	root.remove_child(world_root)
	world_root.free()


func _run_deterministic_rust_mill_run() -> Dictionary:
	var rt: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
	if rt == null:
		return {"ok": false}

	var trace: Array = []
	var accept_r: Dictionary = rt.call("mill_accept_contract") as Dictionary
	var sluice_r: Dictionary = rt.call("mill_set_sluice", 1.0) as Dictionary
	var ok_all: bool = bool(accept_r.get("ok", false)) and bool(sluice_r.get("ok", false))

	for i: int in range(20):
		var st: Dictionary = rt.call("mill_step_physics", 0.1) as Dictionary
		ok_all = ok_all and bool(st.get("ok", false))
		trace.append({
			"step": i,
			"rpm": snappedf(float(st.get("wheel_rpm", 0.0)), 0.0001),
			"power_w": snappedf(float(st.get("mechanical_power_w", 0.0)), 0.0001),
			"acc_j": snappedf(float(st.get("accumulated_j", 0.0)), 0.0001),
			"flour": int(st.get("flour_sacks", 0)),
		})

	var sc1: Dictionary = rt.call("mill_bucket_scoop", 6.0) as Dictionary
	var pr1: Dictionary = rt.call("mill_bucket_pour_trough", 6.0) as Dictionary
	ok_all = ok_all and bool(sc1.get("ok", false)) and bool(pr1.get("ok", false))

	for j: int in range(10):
		var st2: Dictionary = rt.call("mill_step_physics", 0.05) as Dictionary
		ok_all = ok_all and bool(st2.get("ok", false))
		trace.append({
			"step": 20 + j,
			"rpm": snappedf(float(st2.get("wheel_rpm", 0.0)), 0.0001),
			"acc_j": snappedf(float(st2.get("accumulated_j", 0.0)), 0.0001),
			"trough_l": snappedf(float(st2.get("trough_liters", 0.0)), 0.0001),
		})

	var sc2: Dictionary = rt.call("mill_bucket_scoop", 6.0) as Dictionary
	var pr2: Dictionary = rt.call("mill_bucket_pour_trough", 6.0) as Dictionary
	var settle_r: Dictionary = rt.call("mill_settle_contract") as Dictionary
	ok_all = ok_all and bool(sc2.get("ok", false)) and bool(pr2.get("ok", false)) and bool(settle_r.get("ok", false))

	var final_step: Dictionary = {}
	for k: int in range(5):
		final_step = rt.call("mill_step_physics", 0.1) as Dictionary
		ok_all = ok_all and bool(final_step.get("ok", false))

	var final_q: Dictionary = rt.call("mill_query_state") as Dictionary
	var digest: String = str(rt.call("mill_get_digest"))
	var state_json: String = str(rt.call("mill_get_state_json"))
	var receipt_digest: String = str(settle_r.get("receipt_digest_sha256", ""))
	var trace_digest: String = str(PERF_V2_SCRIPT.call("compute_simulation_digest", trace))

	rt.free()
	return {
		"ok": ok_all,
		"digest": digest,
		"state_json": state_json,
		"receipt_digest": receipt_digest,
		"trace_digest": trace_digest,
		"flour_produced": int(final_q.get("total_flour_produced", 0)),
		"power_error_j": int(final_q.get("power_conservation_error_j", -1)),
		"quest_stage": int(final_q.get("quest_stage", -1)),
	}


func _find_max_visibility_range(root_node: Node) -> float:
	if root_node == null or not is_instance_valid(root_node):
		return 0.0
	var max_v: float = 0.0
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MultiMeshInstance3D:
			var ve: float = (cur as MultiMeshInstance3D).visibility_range_end
			if ve > max_v:
				max_v = ve
		for child: Node in cur.get_children():
			stack.append(child)
	return max_v
