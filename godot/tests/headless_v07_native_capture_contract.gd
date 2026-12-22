extends SceneTree

## Strictly Headless WP-070-B Native Forward+ Visual Tour Capture Contract Test.
##
## Verifies:
##   1. `res://data/visual_tour_v07.json` parses cleanly, preserves original 4
##      benchmark cameras (H1, H2, H3, Market) verbatim from `relief_camera_probes.json`,
##      and defines `Overview` + `Walkthrough` (H1 -> Market -> H3) + settle criteria.
##   2. Under `--headless` Dummy backend, `SeedNativeVisualCapture` strictly fails
##      honestly with `ERR_UNAVAILABLE` and `{ ok: false, status: "native_renderer_unavailable",
##      proof_backend: "dummy_headless", native_godot_forward_plus: false }` (0 fake receipts).
##   3. Explicit state machine transitions:
##      `Idle -> StageCamera -> WaitStreaming -> WaitHistory -> Capture -> SaveReceipt -> NextCamera -> Restore -> Idle`
##      verified via an injected headless mock renderer hook (marked `is_mock_test = true`,
##      `native_godot_forward_plus = false`), confirming:
##      - `CAPTURE` waits strictly for post-draw before advancing,
##      - Same-frame binding of PNG bytes, SHA-256, live camera pose, lighting state,
##        frame_time_ms (median/p95), and scene_revision_digest,
##      - Clean restoration on completion, mid-tour `cancel_capture()`, and scene exit abort,
##      - Zero orphan nodes and zero leaked signal connections.
##   4. `DesktopMain` parses `--visual-tour=v07`, `--visual-tour-out=<dir>`, `--visual-tour-quit=1`,
##      wires `SeedNativeVisualCapture` cleanly when requested, leaves normal gameplay untouched
##      when absent, and `scripts/run-desktop.sh` forwards `-- --visual-tour=v07` cleanly.
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v07_native_capture_contract.gd

const TOUR_JSON_PATH: String = "res://data/visual_tour_v07.json"
const PROBES_JSON_PATH: String = "res://data/relief_camera_probes.json"
const DESKTOP_MAIN_SCENE_PATH: String = "res://scenes/desktop_main.tscn"
const CAPTURE_SCRIPT_PATH: String = "res://scripts/seed_native_visual_capture.gd"
const DESKTOP_MAIN_SCRIPT_PATH: String = "res://scripts/desktop_main.gd"

var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0
var _ran_tests: bool = false


class MockPlayer extends CharacterBody3D:
	var camera: Camera3D = null
	var spring_arm: SpringArm3D = null
	var _fp_viewmodel_root: Node3D = null
	var _arm_preset_index: int = 0
	var _yaw_rad: float = 0.25
	var _pitch_rad: float = -0.12
	var _eye_height: float = 1.62

	func _init() -> void:
		name = "Player"
		spring_arm = SpringArm3D.new()
		spring_arm.name = "SpringArm3D"
		spring_arm.spring_length = 0.0
		add_child(spring_arm)
		camera = Camera3D.new()
		camera.name = "Camera3D"
		camera.fov = 65.0
		camera.near = 0.05
		camera.far = 2500.0
		spring_arm.add_child(camera)
		_fp_viewmodel_root = Node3D.new()
		_fp_viewmodel_root.name = "FPViewmodelRoot"
		_fp_viewmodel_root.visible = true
		camera.add_child(_fp_viewmodel_root)

	func _process(_delta: float) -> void:
		pass

	func _physics_process(_delta: float) -> void:
		pass

	func get_eye_height() -> float:
		return _eye_height

	func _apply_camera_angles() -> void:
		if spring_arm != null:
			spring_arm.rotation = Vector3(_pitch_rad, _yaw_rad, 0.0)


class MockVisualWorld extends Node3D:
	var _world_seed: int = 20261221
	var _quality_tier: String = "High"
	var _world_minutes: float = 9.25 * 60.0
	var _world_day: int = 3
	var _weather_index: int = 2
	var _world_paused: bool = false
	var _player_input_enabled: bool = true

	var player: MockPlayer = null
	var hud: CanvasLayer = null
	var sun_light: DirectionalLight3D = null
	var world_env: WorldEnvironment = null

	var focus_requests: int = 0
	var pump_calls: int = 0
	var readiness_queries: int = 0
	var lighting_reads: int = 0
	var _pumps_for_current_focus: int = 0
	var _pumps_needed: int = 2

	func _init() -> void:
		name = "MockVisualWorld"
		player = MockPlayer.new()
		add_child(player)
		hud = CanvasLayer.new()
		hud.name = "SeedHud"
		hud.visible = true
		add_child(hud)
		sun_light = DirectionalLight3D.new()
		sun_light.name = "SunLight"
		sun_light.light_energy = 2.6
		sun_light.directional_shadow_max_distance = 600.0
		add_child(sun_light)
		world_env = WorldEnvironment.new()
		world_env.name = "WorldEnvironment"
		var env := Environment.new()
		env.tonemap_exposure = 1.05
		env.ambient_light_energy = 0.42
		env.ssao_enabled = true
		env.ssil_enabled = true
		env.sdfgi_enabled = false
		env.volumetric_fog_enabled = true
		env.volumetric_fog_density = 0.0028
		world_env.environment = env
		add_child(world_env)

	func get_world_seed() -> int:
		return _world_seed

	func get_quality_tier() -> String:
		return _quality_tier

	func set_quality_tier(tier: String) -> String:
		_quality_tier = tier
		return _quality_tier

	func set_world_paused(p: bool) -> void:
		_world_paused = p

	func get_generator_version() -> int:
		return 5

	func get_site_plan_version() -> int:
		return 2

	func get_terrain_plan_digest() -> String:
		return "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2"

	func get_terrain_edit_revision() -> int:
		return 7

	func get_city_layout_revision() -> int:
		return 3

	func get_v6_composition_status() -> Dictionary:
		return {"ok": true, "packet_hash": "comp_v07_hash_0123456789abcdef"}

	func get_site_revision_v7() -> Dictionary:
		return {"seed": _world_seed, "terrain_revision": 7, "composition_revision": 3, "schema_version": 7}

	func request_visual_focus(_camera_xform: Transform3D, _fov_y: float, _vp_size: Vector2i) -> void:
		focus_requests += 1
		_pumps_for_current_focus = 0

	func pump_visual_work(_max_commit_ms: float) -> Dictionary:
		pump_calls += 1
		_pumps_for_current_focus += 1
		return {"ok": true, "pumps": _pumps_for_current_focus}

	func has_pending_visual_work() -> bool:
		return _pumps_for_current_focus < _pumps_needed

	func get_visual_readiness() -> Dictionary:
		readiness_queries += 1
		var is_ready: bool = _pumps_for_current_focus >= _pumps_needed
		return {
			"ready": is_ready,
			"has_pending_work": not is_ready,
			"pumps_done": _pumps_for_current_focus,
			"refined_tiles": 14 if is_ready else 2,
		}

	func capture_effective_lighting_state() -> Dictionary:
		lighting_reads += 1
		return {
			"preset_id": "sundown_golden",
			"quality_tier": _quality_tier,
			"time_of_day_h": fposmod(_world_minutes / 60.0, 24.0),
			"sun_energy": 2.6,
			"ambient_energy": 0.42,
			"tonemap_exposure": 1.05,
			"ssao_enabled": true,
			"ssil_enabled": true,
			"sdfgi_enabled": _quality_tier == "Ultra",
			"shadow_atlas_size": 4096,
		}

	func get_active_lighting_frame() -> Dictionary:
		return capture_effective_lighting_state()


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v07_native_capture_contract: " + msg)


func _process(_delta: float) -> bool:
	if _ran_tests:
		return false
	_ran_tests = true

	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must run strictly --headless (got '%s')" % disp)

	_test_character_hygiene()
	_test_tour_config_and_benchmark_preservation()
	_test_dummy_headless_honesty_guard()
	_test_full_state_machine_and_receipt_binding()
	_test_cancel_and_scene_exit_restore()
	_test_desktop_main_cli_and_wiring()
	_test_zero_orphans()

	if _failures.is_empty():
		print("PASS headless_v07_native_capture_contract checks=%d failures=0 orphans=0" % _checks)
		quit(0)
	else:
		printerr("FAIL headless_v07_native_capture_contract checks=%d failures=%d" % [_checks, _failures.size()])
		quit(1)
	return false


func _test_character_hygiene() -> void:
	var files: Array[String] = [
		TOUR_JSON_PATH,
		CAPTURE_SCRIPT_PATH,
		DESKTOP_MAIN_SCRIPT_PATH,
		"res://tests/headless_v07_native_capture_contract.gd",
	]
	var forbidden_middot: String = " " + String.chr(0x00B7) + " "
	for p: String in files:
		_check(FileAccess.file_exists(p), "Owned WP-070-B file exists: %s" % p)
		var txt: String = FileAccess.get_file_as_string(p)
		_check(not txt.contains(forbidden_middot), "Zero space-middot sequence in %s" % p)
		_check(not _contains_emoji(txt), "Zero emoji in %s" % p)


func _test_tour_config_and_benchmark_preservation() -> void:
	var cfg: Dictionary = SeedNativeVisualCapture.load_tour_config(TOUR_JSON_PATH)
	_check(bool(cfg.get("ok", false)), "visual_tour_v07.json loads and parses cleanly")
	_check(int(cfg.get("world_seed", 0)) == 20261221, "visual_tour_v07.json fixes world_seed == 20261221")
	_check(int(cfg.get("generator_version", 0)) == 5, "visual_tour_v07.json sets generator_version == 5")

	# Presets & settle criteria
	var presets: Dictionary = cfg.get("presets", {}) as Dictionary
	_check(presets.has("hero_sundown") and presets.has("day_clear") and presets.has("overcast_soft"), "Fixed weather/time presets defined")
	var settle: Dictionary = cfg.get("streaming_settle", {}) as Dictionary
	_check(int(settle.get("min_history_frames", 0)) >= 4, "streaming_settle.min_history_frames >= 4")
	_check(int(settle.get("max_wait_frames", 0)) >= 30, "streaming_settle.max_wait_frames >= 30")
	_check(not str(settle.get("output_dir_default", "")).is_empty(), "streaming_settle.output_dir_default non-empty")
	_check(int(cfg.get("min_history_frames", 0)) == int(settle.get("min_history_frames", -1)), "Top-level min_history_frames matches streaming_settle")
	_check(int(cfg.get("max_wait_frames", 0)) == int(settle.get("max_wait_frames", -1)), "Top-level max_wait_frames matches streaming_settle")
	_check(str(cfg.get("output_dir_default", "")) == str(settle.get("output_dir_default", "")), "Top-level output_dir_default matches streaming_settle")

	# Build map of cameras in visual_tour_v07.json
	var tour_cams: Dictionary = {}
	for c_v: Variant in (cfg.get("cameras", []) as Array):
		if c_v is Dictionary:
			var cid: String = str((c_v as Dictionary).get("id", ""))
			if not cid.is_empty():
				tour_cams[cid] = c_v as Dictionary

	var required_6: Array[String] = ["H1", "H2", "H3", "Market", "Overview", "Walkthrough"]
	for cid: String in required_6:
		_check(tour_cams.has(cid), "visual_tour_v07.json defines camera '%s'" % cid)

	# Verify exact verbatim preservation of H1, H2, H3, Market against relief_camera_probes.json
	var probes_raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(PROBES_JSON_PATH))
	_check(probes_raw is Dictionary, "relief_camera_probes.json parses cleanly")
	var probe_cams: Dictionary = {}
	if probes_raw is Dictionary:
		for pc_v: Variant in ((probes_raw as Dictionary).get("cameras", []) as Array):
			if pc_v is Dictionary:
				probe_cams[str((pc_v as Dictionary).get("id", ""))] = pc_v as Dictionary

	for bench_id: String in ["H1", "H2", "H3", "Market"]:
		_check(probe_cams.has(bench_id) and tour_cams.has(bench_id), "Benchmark camera present in both registries: %s" % bench_id)
		if not probe_cams.has(bench_id) or not tour_cams.has(bench_id):
			continue
		var p_cam: Dictionary = probe_cams[bench_id] as Dictionary
		var t_cam: Dictionary = tour_cams[bench_id] as Dictionary
		_check(bool(t_cam.get("benchmark_locked", false)), "%s marked benchmark_locked == true" % bench_id)
		for vec_key: String in ["pos", "look_at", "stream_focus_pos"]:
			var pv: Vector3 = _arr_to_vec3(p_cam.get(vec_key, []))
			var tv: Vector3 = _arr_to_vec3(t_cam.get(vec_key, []))
			_check(pv.distance_to(tv) <= 0.0001, "%s %s preserved verbatim (orig=%s, tour=%s)" % [bench_id, vec_key, str(pv), str(tv)])
		_check(absf(float(p_cam.get("fov_deg", 0.0)) - float(t_cam.get("fov_deg", -1.0))) <= 0.0001, "%s fov_deg preserved verbatim" % bench_id)
		_check(absf(float(p_cam.get("far_m", 0.0)) - float(t_cam.get("far_m", -1.0))) <= 0.0001, "%s far_m preserved verbatim" % bench_id)
		_check(str(p_cam.get("expected_tier", "")) == str(t_cam.get("expected_tier", "")), "%s expected_tier preserved verbatim" % bench_id)

	# Verify Overview macro camera
	if tour_cams.has("Overview"):
		var ov: Dictionary = tour_cams["Overview"] as Dictionary
		var ov_pos: Vector3 = _arr_to_vec3(ov.get("pos", []))
		_check(ov_pos.y >= 100.0, "Overview camera elevated above city macro view (y=%.1f >= 100m)" % ov_pos.y)
		_check(float(ov.get("far_m", 0.0)) >= 4500.0, "Overview far_m >= 4500m to include Alpine Horizon")
		var ov_lms: Array = ov.get("target_landmarks", []) as Array
		_check(ov_lms.has("L05") and ov_lms.has("L13") and ov_lms.has("L17") and ov_lms.has("L20"), "Overview spans Harbor -> Market -> Guild -> Citadel landmarks")

	# Verify Walkthrough sequence (H1 -> Market -> H3)
	if tour_cams.has("Walkthrough"):
		var wt: Dictionary = tour_cams["Walkthrough"] as Dictionary
		_check(str(wt.get("mode", "")) == "walkthrough_sequence", "Walkthrough has mode == walkthrough_sequence")
		var wps: Array = wt.get("waypoints", []) as Array
		_check(wps.size() >= 4, "Walkthrough defines >= 4 street-level waypoints (got %d)" % wps.size())
		if wps.size() >= 2:
			var first_pos: Vector3 = _arr_to_vec3((wps[0] as Dictionary).get("pos", []))
			var last_pos: Vector3 = _arr_to_vec3((wps[wps.size() - 1] as Dictionary).get("pos", []))
			var h1_pos: Vector3 = _arr_to_vec3((tour_cams["H1"] as Dictionary).get("pos", []))
			var h3_pos: Vector3 = _arr_to_vec3((tour_cams["H3"] as Dictionary).get("pos", []))
			_check(first_pos.distance_to(h1_pos) <= 0.01, "Walkthrough starts at H1 (%s)" % str(first_pos))
			_check(last_pos.distance_to(h3_pos) <= 0.01, "Walkthrough arrives at canonical H3 (%s)" % str(last_pos))
		for i: int in range(wps.size()):
			var wp: Dictionary = wps[i] as Dictionary
			_check(float(wp.get("verified_eye_clearance_m", 0.0)) >= 1.5, "Walkthrough waypoint %d has >= 1.5m eye clearance" % i)


func _test_dummy_headless_honesty_guard() -> void:
	var probe: Dictionary = SeedNativeVisualCapture.probe_native_renderer()
	_check(not bool(probe.get("available", true)), "probe_native_renderer reports available=false under headless Dummy")
	_check(str(probe.get("status", "")) == "native_renderer_unavailable", "probe_native_renderer status == native_renderer_unavailable")
	_check(str(probe.get("proof_backend", "")) == "dummy_headless", "probe_native_renderer proof_backend == dummy_headless")
	_check(bool(probe.get("native_godot_forward_plus", true)) == false, "probe_native_renderer native_godot_forward_plus == false")

	var world := MockVisualWorld.new()
	root.add_child(world)
	world.player.global_position = Vector3(11.0, 3.0, -19.0)
	var orig_minutes: float = world._world_minutes

	var cap := SeedNativeVisualCapture.new()
	var err: Error = cap.begin_capture(world, {})
	_check(err == ERR_UNAVAILABLE, "begin_capture under Dummy returns ERR_UNAVAILABLE (got %d)" % int(err))
	_check(not cap.is_active(), "Capture stays inactive after Dummy refusal")
	_check(cap.get_state_name() == "Idle", "Capture stays in Idle after Dummy refusal")

	var poll_res: Dictionary = cap.poll_capture()
	_check(bool(poll_res.get("ok", true)) == false, "poll_capture returns ok=false under Dummy")
	_check(str(poll_res.get("status", "")) == "native_renderer_unavailable", "poll_capture status == native_renderer_unavailable")
	_check(str(poll_res.get("proof_backend", "")) == "dummy_headless", "poll_capture proof_backend == dummy_headless")
	_check(bool(poll_res.get("native_godot_forward_plus", true)) == false, "poll_capture native_godot_forward_plus == false")

	var rec: Dictionary = cap.build_receipt()
	_check(bool(rec.get("ok", true)) == false, "build_receipt ok=false under Dummy")
	_check(str(rec.get("status", "")) == "native_renderer_unavailable", "build_receipt status == native_renderer_unavailable")
	_check(str(rec.get("proof_backend", "")) == "dummy_headless", "build_receipt proof_backend == dummy_headless")
	_check(bool(rec.get("native_godot_forward_plus", true)) == false, "build_receipt native_godot_forward_plus == false")
	var gates: Dictionary = rec.get("release_gates", {}) as Dictionary
	_check(bool(gates.get("native_visual_pending", false)) == true, "Dummy receipt keeps native_visual_pending=true")
	_check(bool(gates.get("native_gpu_performance_pending", false)) == true, "Dummy receipt keeps native_gpu_performance_pending=true")

	# Confirm zero mutation of world under Dummy refusal
	_check(world.player.global_position.distance_to(Vector3(11.0, 3.0, -19.0)) <= 0.001, "Dummy refusal does not move player")
	_check(absf(world._world_minutes - orig_minutes) <= 0.001, "Dummy refusal does not alter world clock")
	_check(world.hud.visible == true, "Dummy refusal leaves HUD untouched")
	_check(world.get_node_or_null(SeedNativeVisualCapture.TEMP_CAPTURE_CAMERA_NAME) == null, "Dummy refusal creates zero capture cameras")

	root.remove_child(world)
	world.free()


func _test_full_state_machine_and_receipt_binding() -> void:
	var world := MockVisualWorld.new()
	root.add_child(world)

	var orig_player_pos := Vector3(12.5, 4.0, -22.5)
	var orig_vel := Vector3(1.2, 0.0, -0.5)
	world.player.global_position = orig_player_pos
	world.player.velocity = orig_vel
	world.player.camera.fov = 65.0
	world.player.camera.make_current()
	var orig_cam_xform: Transform3D = world.player.camera.global_transform
	var orig_minutes: float = world._world_minutes
	var orig_weather: int = world._weather_index

	var out_dir: String = "user://v07_native_capture_test_out/full_tour"
	var abs_out_dir: String = ProjectSettings.globalize_path(out_dir)
	_clean_dir_recursive(abs_out_dir)

	var mock_frame_base: int = 1000
	var mock_hook: Dictionary = {
		"allow_mock_for_headless_test": true,
		"available": true,
		"auto_fire_post_draw": false,
		"gpu_device": "Mock Apple M5 Pro Metal",
		"gpu_vendor": "MockApple",
		"rendering_method": "forward_plus",
		"rendering_driver": "mock_metal",
		"get_frame_id": func(_cam_id: String, idx: int) -> int:
			return mock_frame_base + idx * 100 + 7,
		"sample_frame_time_ms": func(_idx: int, step_i: int) -> float:
			return 10.0 + float(step_i) * 1.25,
		"capture_image": func(cam_id: String, idx: int, frame_id: int) -> Image:
			var img: Image = Image.create(48, 27, false, Image.FORMAT_RGBA8)
			var r: float = float((idx * 41 + 17) % 255) / 255.0
			var g: float = float((frame_id * 13 + 53) % 255) / 255.0
			var b: float = float((absi(cam_id.hash()) + 91) % 255) / 255.0
			img.fill(Color(r, g, b, 1.0))
			img.set_pixel(idx % 48, frame_id % 27, Color(0.95, 0.85, 0.25, 1.0))
			return img,
	}

	var cap := SeedNativeVisualCapture.new()
	var err: Error = cap.begin_capture(world, {
		"tour_config_path": TOUR_JSON_PATH,
		"output_dir": out_dir,
		"quality_tier": "High",
		"min_streaming_frames": 2,
		"stable_ready_frames": 2,
		"min_history_frames": 4,
		"max_wait_frames": 20,
		"mock_renderer_hook": mock_hook,
	})
	_check(err == OK, "Mock Forward+ begin_capture returns OK (got %d)" % int(err))
	_check(cap.is_active(), "Capture active after begin_capture")
	_check(cap.get_state_name() == "StageCamera", "Initial transition enters StageCamera (got %s)" % cap.get_state_name())
	_check(world.hud.visible == false, "HUD hidden during capture")
	_check(world.player._fp_viewmodel_root.visible == false, "1P viewmodel hidden during capture")
	_check(not world.player.is_physics_processing(), "Player physics disabled during capture")

	# Step the state machine and verify CAPTURE strictly waits for post-draw notification!
	var post_draw_hold_verified: bool = false
	var step_guard: int = 0
	var final_poll: Dictionary = {}
	while cap.is_active() and step_guard < 500:
		step_guard += 1
		if cap.get_state_name() == "Capture":
			# First poll in Capture BEFORE post-draw fires MUST stay in Capture!
			var wait_reply: Dictionary = cap.poll_capture()
			if not post_draw_hold_verified:
				_check(str(wait_reply.get("state", "")) == "Capture" and not bool(wait_reply.get("done", true)), "Capture state strictly waits for frame_post_draw before advancing")
				post_draw_hold_verified = true
			var fired: bool = cap.notify_mock_post_draw()
			_check(fired, "notify_mock_post_draw succeeds in Capture state")
		final_poll = cap.poll_capture()

	_check(post_draw_hold_verified, "Verified Capture post-draw wait gate")
	_check(step_guard < 500, "Full 6-camera (10-shot) visual tour completed cleanly within step bound (steps=%d)" % step_guard)
	_check(not cap.is_active(), "Capture inactive after completion")
	_check(cap.get_state_name() == "Idle", "Capture returned to Idle after Restore")
	_check(bool(final_poll.get("done", false)) and bool(final_poll.get("ok", false)), "Final poll reports done=true and ok=true")

	# Verify exact state sequence for first camera & final Restore -> Idle
	var hist: Array[String] = cap.get_state_history()
	var expected_prefix: Array[String] = ["Idle", "StageCamera", "WaitStreaming", "WaitHistory", "Capture", "SaveReceipt", "NextCamera", "StageCamera"]
	_check(hist.size() >= expected_prefix.size() + 2, "State history recorded all transitions (len=%d)" % hist.size())
	for i: int in range(expected_prefix.size()):
		if i < hist.size():
			_check(hist[i] == expected_prefix[i], "State transition[%d] == %s (got %s)" % [i, expected_prefix[i], hist[i]])
	_check(hist[hist.size() - 2] == "Restore" and hist[hist.size() - 1] == "Idle", "State history ends with Restore -> Idle (tail=%s)" % str(hist.slice(maxi(0, hist.size() - 3))))

	# Verify duck-typed hooks were called
	_check(world.focus_requests == 10, "WP-070-D request_visual_focus called once per shot (got %d)" % world.focus_requests)
	_check(world.pump_calls >= 20, "WP-070-D pump_visual_work called during WaitStreaming (got %d)" % world.pump_calls)
	_check(world.readiness_queries >= 20, "WP-070-D get_visual_readiness polled (got %d)" % world.readiness_queries)
	_check(world.lighting_reads == 10, "WP-070-M capture_effective_lighting_state called once per shot (got %d)" % world.lighting_reads)

	# Verify aggregate receipt schema & disk persistence
	var receipt: Dictionary = cap.build_receipt()
	_check(bool(receipt.get("ok", false)), "Aggregate receipt ok=true")
	_check(str(receipt.get("status", "")) == "completed", "Aggregate receipt status == completed")
	_check(bool(receipt.get("is_mock_test", false)) == true, "Mock receipt honestly tags is_mock_test=true")
	_check(bool(receipt.get("native_godot_forward_plus", true)) == false, "Mock receipt NEVER claims native_godot_forward_plus=true")
	_check(bool((receipt.get("release_gates", {}) as Dictionary).get("native_visual_pending", false)) == true, "Mock receipt keeps native_visual_pending=true")
	_check(int(receipt.get("captures_expected", 0)) == 10 and int(receipt.get("captures_completed", 0)) == 10, "Captured all 10 shots (H1/H2/H3/Market/Overview + 5 Walkthrough waypoints)")
	_check(str(receipt.get("tour_camera_ids", [])) == str(["H1", "H2", "H3", "Market", "Overview", "Walkthrough"]), "tour_camera_ids matches canonical 6-camera tour")
	_check(bool(receipt.get("restored", false)), "Receipt confirms restored=true")

	var tour_receipt_path: String = str(receipt.get("tour_receipt_path", ""))
	_check(FileAccess.file_exists(tour_receipt_path), "tour_receipt.json written to disk")
	var disk_tour_v: Variant = JSON.parse_string(FileAccess.get_file_as_string(tour_receipt_path))
	_check(disk_tour_v is Dictionary and int((disk_tour_v as Dictionary).get("captures_completed", 0)) == 10, "tour_receipt.json round-trips cleanly from disk")

	var by_id: Dictionary = receipt.get("cameras_by_id", {}) as Dictionary
	for cid: String in ["H1", "H2", "H3", "Market", "Overview", "Walkthrough"]:
		_check(by_id.has(cid), "cameras_by_id contains '%s'" % cid)
	if by_id.has("Walkthrough"):
		var wt_rec: Dictionary = by_id["Walkthrough"] as Dictionary
		_check((wt_rec.get("waypoints", []) as Array).size() == 5, "Walkthrough group holds all 5 waypoint receipts")

	# Verify EVERY captured shot's PNG, SHA-256, same-frame binding, and metadata
	var captures: Array = receipt.get("captures", []) as Array
	for idx: int in range(captures.size()):
		var c: Dictionary = captures[idx] as Dictionary
		var img_path: String = str(c.get("image_path", ""))
		var rec_path: String = str(c.get("receipt_path", ""))
		_check(FileAccess.file_exists(img_path), "[shot %d] PNG file exists on disk" % idx)
		_check(FileAccess.file_exists(rec_path), "[shot %d] per-camera receipt JSON exists on disk" % idx)

		var disk_bytes: PackedByteArray = FileAccess.get_file_as_bytes(img_path)
		_check(disk_bytes.size() > 64 and disk_bytes.size() == int(c.get("image_bytes", -1)), "[shot %d] PNG byte size matches receipt" % idx)
		var disk_sha: String = _sha256_bytes(disk_bytes)
		_check(disk_sha == str(c.get("image_sha256", "")), "[shot %d] PNG SHA-256 matches disk bytes verbatim" % idx)

		var exp_frame: int = mock_frame_base + idx * 100 + 7
		_check(int(c.get("captured_process_frame", -1)) == exp_frame and bool(c.get("post_draw_verified", false)), "[shot %d] captured_process_frame bound to exact post-draw frame %d" % [idx, exp_frame])
		var recomputed_bind: String = _sha256_str(JSON.stringify({
			"camera_id": str(c.get("camera_id", "")),
			"captured_process_frame": int(c.get("captured_process_frame", 0)),
			"captured_drawn_frame": int(c.get("captured_drawn_frame", 0)),
			"image_sha256": str(c.get("image_sha256", "")),
			"cam_pos": c.get("cam_pos", []),
			"cam_target": c.get("cam_target", []),
			"fov_deg": float(c.get("fov_deg", 0.0)),
			"time_hours": float(c.get("time_hours", 0.0)),
			"scene_revision_digest": str(c.get("scene_revision_digest", "")),
		}))
		_check(recomputed_bind == str(c.get("same_frame_binding_hash", "")), "[shot %d] same_frame_binding_hash cryptographically verified" % idx)

		_check(str(c.get("gpu_device", "")) == "Mock Apple M5 Pro Metal", "[shot %d] gpu_device recorded" % idx)
		_check(str(c.get("rendering_method", "")) == "forward_plus", "[shot %d] rendering_method recorded" % idx)
		_check(str(c.get("quality_tier", "")) == "High", "[shot %d] quality_tier recorded" % idx)
		_check(str(c.get("resolution", [])) == str([48, 27]), "[shot %d] resolution recorded" % idx)
		_check(absf(float(c.get("time_hours", -1.0)) - 16.5) <= 0.001, "[shot %d] time_hours pinned to 16.5" % idx)
		var ft: Dictionary = c.get("frame_time_ms", {}) as Dictionary
		_check(float(ft.get("median", 0.0)) > 0.0 and float(ft.get("p95", 0.0)) >= float(ft.get("median", 0.0)) and int(ft.get("sample_count", 0)) == 4, "[shot %d] frame_time_ms median/p95 computed" % idx)
		_check(str(c.get("scene_revision_digest", "")).length() == 64, "[shot %d] scene_revision_digest is 64-hex SHA-256" % idx)
		var ls: Dictionary = c.get("lighting_state", {}) as Dictionary
		_check(str(ls.get("preset_id", "")) == "sundown_golden" and str(ls.get("_source", "")) == "world.capture_effective_lighting_state", "[shot %d] lighting_state read via duck-typed capture_effective_lighting_state()" % idx)

	# Confirm H1/H2/H3/Market/Overview live captured cam_pos matches staged visual_tour_v07.json poses
	var tour_cfg_v: Dictionary = SeedNativeVisualCapture.load_tour_config(TOUR_JSON_PATH)
	var expected_pos_by_id: Dictionary = {}
	for tc_v: Variant in (tour_cfg_v.get("cameras", []) as Array):
		if tc_v is Dictionary:
			var tcd: Dictionary = tc_v as Dictionary
			expected_pos_by_id[str(tcd.get("id", ""))] = _arr_to_vec3(tcd.get("pos", []))
	for cid_chk: String in ["H1", "H2", "H3", "Market", "Overview"]:
		var shot_d: Dictionary = by_id.get(cid_chk, {}) as Dictionary
		var got_p: Vector3 = _arr_to_vec3(shot_d.get("cam_pos", []))
		var exp_p: Vector3 = expected_pos_by_id.get(cid_chk, Vector3.ZERO) as Vector3
		_check(got_p.distance_to(exp_p) <= 0.001, "[%s] captured live cam_pos matches tour config verbatim (got=%s exp=%s)" % [cid_chk, str(got_p), str(exp_p)])

	# Verify exact pre-tour state restoration
	_check(world.player.global_position.distance_to(orig_player_pos) <= 0.001, "Player position restored cleanly after tour")
	_check(world.player.velocity.distance_to(orig_vel) <= 0.001, "Player velocity restored cleanly after tour")
	_check(world.player.visible == true, "Player visibility restored cleanly after tour")
	_check(world.player.is_physics_processing() and world.player.is_processing(), "Player processing flags restored after tour")
	_check(world.player._fp_viewmodel_root.visible == true, "1P viewmodel visibility restored after tour")
	_check(world.player.camera.current == true, "Original Camera3D restored as current")
	_check(absf(world.player.camera.fov - 65.0) <= 0.001, "Original Camera3D FOV restored to 65.0")
	_check(world.player.camera.global_transform.origin.distance_to(orig_cam_xform.origin) <= 0.001, "Original Camera3D transform restored")
	_check(world.get_node_or_null(SeedNativeVisualCapture.TEMP_CAPTURE_CAMERA_NAME) == null, "Temporary capture camera removed and freed")
	_check(world.hud.visible == true, "SeedHud visibility restored cleanly after tour")
	_check(absf(world._world_minutes - orig_minutes) <= 0.001, "World clock _world_minutes restored cleanly")
	_check(world._weather_index == orig_weather, "World weather index restored cleanly")
	_check(world.tree_exiting.get_connections().is_empty(), "Zero leaked tree_exiting signal connections after completion")

	_clean_dir_recursive(abs_out_dir)
	root.remove_child(world)
	world.free()


func _test_cancel_and_scene_exit_restore() -> void:
	# Part A: Mid-tour cancel_capture() restoration
	var world := MockVisualWorld.new()
	root.add_child(world)
	var orig_pos := Vector3(-42.0, 12.0, -98.0)
	world.player.global_position = orig_pos
	world.player.camera.fov = 70.0
	world.player.camera.make_current()
	world._world_minutes = 11.0 * 60.0
	world._weather_index = 1

	var mock_hook: Dictionary = {
		"allow_mock_for_headless_test": true,
		"available": true,
		"auto_fire_post_draw": true,
		"gpu_device": "Mock Cancel Test GPU",
	}

	var cap := SeedNativeVisualCapture.new()
	var out_cancel: String = "user://v07_native_capture_test_out/cancel_test"
	var err: Error = cap.begin_capture(world, {
		"tour_config_path": TOUR_JSON_PATH,
		"output_dir": out_cancel,
		"camera_ids": ["H1", "H2"],
		"min_streaming_frames": 2,
		"stable_ready_frames": 1,
		"min_history_frames": 5,
		"mock_renderer_hook": mock_hook,
	})
	_check(err == OK, "Cancel-test begin_capture returns OK")

	# Advance into WaitHistory (camera staged, player moved, HUD hidden, clock pinned to 16.5)
	for _i: int in range(6):
		cap.poll_capture()
		if cap.get_state_name() == "WaitHistory":
			break
	_check(cap.get_state_name() == "WaitHistory", "Reached WaitHistory before mid-tour cancel (got %s)" % cap.get_state_name())
	_check(world.hud.visible == false, "HUD hidden prior to cancel")

	cap.cancel_capture()
	_check(not cap.is_active(), "cancel_capture deactivates tour")
	_check(cap.get_state_name() == "Idle", "cancel_capture transitions cleanly to Idle")
	var rec_c: Dictionary = cap.build_receipt()
	_check(str(rec_c.get("status", "")) == "cancelled" and bool(rec_c.get("restored", false)) and not bool(rec_c.get("ok", true)), "Cancelled receipt reports status=cancelled, restored=true, ok=false")
	_check(world.player.global_position.distance_to(orig_pos) <= 0.001, "Mid-tour cancel restores player position")
	_check(world.hud.visible == true, "Mid-tour cancel restores HUD visibility")
	_check(world.player.camera.current == true and absf(world.player.camera.fov - 70.0) <= 0.001, "Mid-tour cancel restores original Camera3D and FOV")
	_check(absf(world._world_minutes - 11.0 * 60.0) <= 0.001 and world._weather_index == 1, "Mid-tour cancel restores clock and weather")
	_check(world.get_node_or_null(SeedNativeVisualCapture.TEMP_CAPTURE_CAMERA_NAME) == null, "Mid-tour cancel removes and frees capture camera")
	_check(world.tree_exiting.get_connections().is_empty(), "Mid-tour cancel leaves 0 leaked tree_exiting signals")

	# Part B: Mid-tour scene exit abort (tree_exiting)
	var cap2 := SeedNativeVisualCapture.new()
	var err2: Error = cap2.begin_capture(world, {
		"tour_config_path": TOUR_JSON_PATH,
		"output_dir": out_cancel,
		"camera_ids": ["H1"],
		"min_streaming_frames": 1,
		"stable_ready_frames": 1,
		"min_history_frames": 1,
		"mock_renderer_hook": {
			"allow_mock_for_headless_test": true,
			"available": true,
			"auto_fire_post_draw": false,
		},
	})
	_check(err2 == OK, "Exit-abort test begin_capture returns OK")
	cap2.poll_capture()
	_check(cap2.is_active(), "Capture active before world tree exit")

	# Removing world triggers tree_exiting mid-tour!
	root.remove_child(world)
	_check(not cap2.is_active(), "tree_exiting immediately aborts active capture")
	_check(cap2.get_state_name() == "Idle", "tree_exiting transitions capture to Idle")
	var rec_e: Dictionary = cap2.build_receipt()
	_check(str(rec_e.get("status", "")) == "aborted_world_exited" and bool(rec_e.get("restored", false)), "tree_exiting receipt reports aborted_world_exited and restored=true")
	_check(world.get_node_or_null(SeedNativeVisualCapture.TEMP_CAPTURE_CAMERA_NAME) == null, "tree_exiting cleanly frees temporary capture camera")
	var post_exit_poll: Dictionary = cap2.poll_capture()
	_check(bool(post_exit_poll.get("done", false)) and not bool(post_exit_poll.get("ok", true)), "poll_capture after tree_exiting returns safely without crashing")

	world.free()
	_clean_dir_recursive(ProjectSettings.globalize_path(out_cancel))


func _test_desktop_main_cli_and_wiring() -> void:
	var packed: PackedScene = ResourceLoader.load(DESKTOP_MAIN_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded desktop_main.tscn")
	if packed == null:
		return

	var dm: Node = packed.instantiate()
	_check(dm != null, "Instantiated DesktopMain")
	root.add_child(dm)

	# Normal gameplay CLI (no --visual-tour): zero processing overhead, empty visual_tour
	var cli_normal: Dictionary = dm.call("parse_launch_args_from", [PackedStringArray(), PackedStringArray()]) as Dictionary
	_check(str(cli_normal.get("visual_tour", "")) == "", "Normal launch args have empty visual_tour")
	_check(not dm.is_processing(), "DesktopMain keeps _process disabled during normal gameplay")

	# User args forwarding (-- --visual-tour=v07 --visual-tour-out=... --visual-tour-quit=1)
	var cli_tour: Dictionary = dm.call("parse_launch_args_from", [
		PackedStringArray(["--path", "godot"]),
		PackedStringArray(["--quality", "Ultra", "--visual-tour=v07", "--visual-tour-out=/tmp/v07_capture", "--visual-tour-quit=1", "--visual-tour-cameras=H1,Market"]),
	]) as Dictionary
	_check(str(cli_tour.get("visual_tour", "")) == "v07", "DesktopMain parses --visual-tour=v07 from user args")
	_check(str(cli_tour.get("visual_tour_out", "")) == "/tmp/v07_capture", "DesktopMain parses --visual-tour-out=<dir>")
	_check(bool(cli_tour.get("visual_tour_quit", false)) == true, "DesktopMain parses --visual-tour-quit=1")
	_check(str(cli_tour.get("quality", "")) == "Ultra", "DesktopMain preserves --quality parsing alongside visual tour")
	_check((cli_tour.get("visual_tour_cameras", []) as Array).size() == 2, "DesktopMain parses --visual-tour-cameras CSV")

	# Fallback OS.get_cmdline_args() parsing
	var cli_fallback: Dictionary = dm.call("parse_launch_args_from", [
		PackedStringArray(["--visual-tour=v07", "--visual-tour-quit=true"]),
		PackedStringArray(),
	]) as Dictionary
	_check(str(cli_fallback.get("visual_tour", "")) == "v07" and bool(cli_fallback.get("visual_tour_quit", false)), "DesktopMain fallback parses --visual-tour=v07 from cmdline args")

	# Honest refusal through DesktopMain.start_visual_tour under headless Dummy
	var world := MockVisualWorld.new()
	root.add_child(world)
	var dm_dummy: Dictionary = dm.call("start_visual_tour", {"world": world}) as Dictionary
	_check(bool(dm_dummy.get("ok", true)) == false, "DesktopMain.start_visual_tour refuses honestly under Dummy")
	_check(str(dm_dummy.get("status", "")) == "native_renderer_unavailable", "DesktopMain reports native_renderer_unavailable under Dummy")
	_check(str(dm_dummy.get("proof_backend", "")) == "dummy_headless", "DesktopMain reports dummy_headless under Dummy")
	_check(bool(dm_dummy.get("native_godot_forward_plus", true)) == false, "DesktopMain reports native_godot_forward_plus=false under Dummy")
	_check(not dm.is_processing(), "DesktopMain keeps _process disabled after Dummy refusal")

	# Drive 1-camera tour through DesktopMain._process with mock hook
	var dm_out: String = "user://v07_native_capture_test_out/desktop_main_wire"
	var dm_start: Dictionary = dm.call("start_visual_tour", {
		"world": world,
		"output_dir": dm_out,
		"camera_ids": ["H1"],
		"min_streaming_frames": 1,
		"stable_ready_frames": 1,
		"min_history_frames": 2,
		"mock_renderer_hook": {
			"allow_mock_for_headless_test": true,
			"available": true,
			"auto_fire_post_draw": true,
			"gpu_device": "Mock DesktopMain GPU",
		},
	}) as Dictionary
	_check(bool(dm_start.get("ok", false)) and dm.is_processing(), "DesktopMain.start_visual_tour enables _process loop when capture begins")

	var dm_steps: int = 0
	while dm.is_processing() and dm_steps < 60:
		dm_steps += 1
		dm.call("_process", 0.016)
	var dm_status: Dictionary = dm.call("get_visual_tour_status") as Dictionary
	var dm_receipt: Dictionary = dm.call("get_visual_tour_receipt") as Dictionary
	_check(not bool(dm_status.get("active", true)) and not dm.is_processing(), "DesktopMain disables _process cleanly upon tour completion")
	_check(bool(dm_receipt.get("ok", false)) and int(dm_receipt.get("captures_completed", 0)) == 1 and bool(dm_receipt.get("restored", false)), "DesktopMain records completed receipt and restores world")

	# Verify scripts/run-desktop.sh forwards `-- --visual-tour=v07` cleanly (read-only check!)
	var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	var run_desktop_abs: String = godot_abs.get_base_dir().path_join("scripts/run-desktop.sh")
	_check(FileAccess.file_exists(run_desktop_abs), "scripts/run-desktop.sh exists at repo root")
	var sh_txt: String = FileAccess.get_file_as_string(run_desktop_abs)
	_check(sh_txt.contains("PARSING_USER_ARGS=1") and sh_txt.contains("EXTRA_USER_ARGS+=(\"$1\")") and sh_txt.contains("CMD+=(-- \"${FINAL_USER_ARGS[@]}\")"), "run-desktop.sh forwards `-- --visual-tour=v07` into Godot user args")

	var sd: Dictionary = dm.call("shutdown_clean") as Dictionary
	_check(bool(sd.get("ok", false)), "DesktopMain.shutdown_clean succeeds cleanly")

	_clean_dir_recursive(ProjectSettings.globalize_path(dm_out))
	root.remove_child(world)
	world.free()
	root.remove_child(dm)
	dm.free()


func _test_zero_orphans() -> void:
	_clean_dir_recursive(ProjectSettings.globalize_path("user://v07_native_capture_test_out"))
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked_orphans: int = maxi(0, orphans_after - _baseline_orphans)
	var root_children_after: int = root.get_child_count()
	_check(leaked_orphans == 0, "Zero orphan node leaks (before=%d after=%d leaked=%d)" % [_baseline_orphans, orphans_after, leaked_orphans])
	_check(root_children_after == _baseline_root_children, "Zero lingering root children (before=%d after=%d)" % [_baseline_root_children, root_children_after])


static func _arr_to_vec3(raw: Variant) -> Vector3:
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


static func _sha256_bytes(data: PackedByteArray) -> String:
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(data)
	return ctx.finish().hex_encode()


static func _sha256_str(text: String) -> String:
	return _sha256_bytes(text.to_utf8_buffer())


static func _contains_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
			return true
	return false


static func _clean_dir_recursive(abs_dir: String) -> void:
	if not DirAccess.dir_exists_absolute(abs_dir):
		return
	var da: DirAccess = DirAccess.open(abs_dir)
	if da == null:
		return
	da.list_dir_begin()
	var fname: String = da.get_next()
	while not fname.is_empty():
		if fname != "." and fname != "..":
			var full: String = abs_dir.path_join(fname)
			if da.current_is_dir():
				_clean_dir_recursive(full)
			else:
				DirAccess.remove_absolute(full)
		fname = da.get_next()
	da.list_dir_end()
	DirAccess.remove_absolute(abs_dir)
